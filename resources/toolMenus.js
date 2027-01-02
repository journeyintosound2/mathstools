/* ============================================================================
   Mills Maths Tools — MENU DATA for build-links.mjs (2026-12-10)
   ----------------------------------------------------------------------------
   Read at BUILD time by tools/build-links.mjs, which writes every tool's
   Practise and Explore more menus, every quiz's Explore more menu and every
   worksheet's Goes with line. No page loads this file at run time.
   After changing anything here run  node tools/build-pwa.mjs  (it runs
   build-links.mjs), then  node tools/build-links.mjs --check .

   The other two files it reads:
     toolLinks.js     every resource (title, kind, url, outcomes, ideas)
     toolFamilies.js  MMT_TOOL_FAMILIES: a tool's OWN worksheet, quizzes,
                      lesson plan and cards (Practise and Teach it come from here)

   MMT_SERIES  tools taught in order, shown as "In this series" ("Indices: 2 of 2").
     "<id>": { name, tools: [tool url, ...] }

   MMT_TOOL_RELATED  per tool url:
     related   up to 5 other tools, best first. Two-way: a tool that lists
               this one is added here too while there is room. Never a tool in
               the same series (that is "In this series"), at most 2 from one
               series. Chosen 10 Dec 2026 from the old hand-written menus plus
               the best content-statement matches; a later audit can refine.
     also      another tool's quizzes / worksheets, shown in Practise only while
               this tool has none of its own ("From related tools").
     practise  extra practice that belongs to this tool: { href, kind:"quiz"|
               "worksheet"|"practice", group?, label, small }.
     teach     extra Teach it rows (games, cards, PDFs): { href, label, small }.
               Not the suggested teaching orders: build-links.mjs adds those itself.
     links     Useful links outside the site: { href, label, small }.

   MMT_MENU_TEXT  "<url>": { label, small }  the words a menu shows for a page.
     Without an entry: the toolLinks title minus the tool's name, and the
     first sentence of its note.
   ============================================================================ */

window.MMT_SERIES = {
  "place-value": {
    "name": "Place value",
    "tools": [
      "/interactive-tools/stage-3/number/build-a-million/",
      "/interactive-tools/stage-3/number/same-number-new-name/",
      "/interactive-tools/stage-3/number/partition-splitter/",
      "/interactive-tools/stage-3/number/between-which-two/",
      "/interactive-tools/stage-3/number/cut-it-in-ten/",
      "/interactive-tools/stage-3/number/does-longer-mean-larger/",
      "/interactive-tools/stage-3/number/ten-times-as-large/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/",
      "/interactive-tools/stage-4/number/rounding-decimals/"
    ]
  },
  "add-sub-3": {
    "name": "Mental addition and subtraction",
    "tools": [
      "/interactive-tools/stage-3/number/addition-compensation/",
      "/interactive-tools/stage-3/number/constant-difference/"
    ]
  },
  "division-3": {
    "name": "Division strategies",
    "tools": [
      "/interactive-tools/stage-3/number/division-grouping-bubbles/",
      "/interactive-tools/stage-3/number/halve-and-halve-again/",
      "/interactive-tools/stage-3/number/ratio-table-division/",
      "/interactive-tools/stage-3/number/fraction-of-amount-division/"
    ]
  },
  "integers": {
    "name": "Integers",
    "tools": [
      "/interactive-tools/stage-4/number/how-far-which-way/",
      "/interactive-tools/stage-4/number/what-is-the-minus-doing/",
      "/interactive-tools/stage-4/number/why-is-it-positive/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-4/number/negatives-on-the-number-line/",
      "/interactive-tools/stage-4/number/integer-addition/",
      "/interactive-tools/stage-4/number/integer-combined-signs/"
    ]
  },
  "fractions-4": {
    "name": "Fractions, decimals and percentages",
    "tools": [
      "/interactive-tools/stage-4/number/fraction-bar-number-line/",
      "/interactive-tools/stage-4/number/fraction-grid-number-line/",
      "/interactive-tools/stage-4/number/which-is-bigger/",
      "/interactive-tools/stage-4/number/adding-fractions/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/",
      "/interactive-tools/stage-4/number/how-many-fit/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/",
      "/interactive-tools/stage-4/number/percent-of-what/"
    ]
  },
  "like-terms": {
    "name": "Algebraic techniques",
    "tools": [
      "/interactive-tools/stage-4/algebra/what-can-n-be/",
      "/interactive-tools/stage-4/algebra/how-would-you-say-it/",
      "/interactive-tools/stage-4/algebra/does-the-order-matter/",
      "/interactive-tools/stage-4/algebra/number-groups/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-4/algebra/groups-of-what/",
      "/interactive-tools/stage-4/algebra/what-goes-into-every-term/"
    ]
  },
  "equations": {
    "name": "Solving equations",
    "tools": [
      "/interactive-tools/stage-4/algebra/is-it-true/",
      "/interactive-tools/stage-4/algebra/keep-it-level/",
      "/interactive-tools/stage-4/algebra/whats-the-equation/",
      "/interactive-tools/stage-4/algebra/double-numberline/",
      "/interactive-tools/stage-4/algebra/multi-step-double-numberline/",
      "/interactive-tools/stage-4/algebra/two-ways-back/",
      "/interactive-tools/stage-5/algebra/keep-it-true/",
      "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/",
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-5/algebra/two-lines-one-point/"
    ]
  },
  "squares": {
    "name": "Squares and right-angled triangles",
    "tools": [
      "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-4/measurement-space/the-missing-square/",
      "/interactive-tools/stage-4/measurement-space/is-the-corner-right/",
      "/interactive-tools/stage-4/measurement-space/the-short-cut/"
    ]
  },
  "functions": {
    "name": "Functions and other graphs",
    "tools": [
      "/interactive-tools/stage-5/algebra/one-in-one-out/",
      "/interactive-tools/stage-5/algebra/move-the-graph/",
      "/interactive-tools/stage-5/algebra/which-side/"
    ]
  },
  "polynomials": {
    "name": "Polynomials",
    "tools": [
      "/interactive-tools/stage-5/algebra/any-number-for-ten/",
      "/interactive-tools/stage-5/algebra/whats-left-over/",
      "/interactive-tools/stage-5/algebra/cross-touch-bend/"
    ]
  },
  "networks": {
    "name": "Networks",
    "tools": [
      "/interactive-tools/stage-5/measurement-space/only-the-joins-matter/",
      "/interactive-tools/stage-5/measurement-space/every-bridge-once/",
      "/interactive-tools/stage-5/measurement-space/untangle-it/"
    ]
  },
  "logarithms": {
    "name": "Logarithms",
    "tools": [
      "/interactive-tools/stage-5/algebra/what-power/",
      "/interactive-tools/stage-5/algebra/add-the-steps/"
    ]
  },
  "linear-4": {
    "name": "Linear relationships",
    "tools": [
      "/interactive-tools/stage-4/algebra/whats-between/",
      "/interactive-tools/stage-4/algebra/visual-patterns/",
      "/interactive-tools/stage-4/algebra/what-is-figure-0/",
      "/interactive-tools/stage-4/algebra/counting-strategies-linear/",
      "/interactive-tools/stage-4/algebra/where-is-the-3/",
      "/interactive-tools/stage-4/algebra/room-for-one-more/",
      "/interactive-tools/stage-4/algebra/whos-in-front/"
    ]
  },
  "linear": {
    "name": "Linear and non-linear relationships",
    "tools": [
      "/interactive-tools/stage-5/algebra/walk-the-graph/",
      "/interactive-tools/stage-5/algebra/one-triangle-three-questions/",
      "/interactive-tools/stage-5/algebra/start-and-step/",
      "/interactive-tools/stage-5/algebra/add-or-multiply/",
      "/interactive-tools/stage-5/algebra/growing-steps/",
      "/interactive-tools/stage-5/algebra/outbreak/",
      "/interactive-tools/stage-5/algebra/same-graph-different-story/",
      "/interactive-tools/stage-5/algebra/any-point-any-form/",
      "/interactive-tools/stage-5/algebra/is-it-really/",
      "/interactive-tools/stage-5/algebra/slide-flip-turn/",
      "/interactive-tools/stage-5/algebra/read-it-sketch-it/",
      "/interactive-tools/stage-5/algebra/does-it-fit/"
    ]
  },
  "area": {
    "name": "Area",
    "tools": [
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/",
      "/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/",
      "/interactive-tools/stage-4/measurement-space/how-many-formulas/",
      "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/"
    ]
  },
  "perimeter": {
    "name": "Perimeter and circumference",
    "tools": [
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/",
      "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/",
      "/interactive-tools/stage-4/measurement-space/how-far-from-the-middle/",
      "/interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/",
      "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/how-many-turns/",
      "/interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/",
      "/interactive-tools/stage-4/measurement-space/what-is-on-the-edge/"
    ]
  },
  "angles": {
    "name": "Angles",
    "tools": [
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/"
    ]
  },
  "variation-rates": {
    "name": "Variation and rates of change",
    "tools": [
      "/interactive-tools/stage-5/algebra/one-line-two-units/",
      "/interactive-tools/stage-5/algebra/how-is-it-changing/"
    ]
  },
  "ratio": {
    "name": "Ratios and rates",
    "tools": [
      "/interactive-tools/stage-4/ratios-rates/how-many-times-as-much/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/",
      "/interactive-tools/stage-4/ratios-rates/can-you-stack-them/",
      "/interactive-tools/stage-4/ratios-rates/is-it-worth-it/"
    ]
  },
  "indices": {
    "name": "Indices",
    "tools": [
      "/interactive-tools/stage-4/number/what-is-the-little-number-doing/",
      "/interactive-tools/stage-4/number/what-is-it-made-of/",
      "/interactive-tools/stage-4/number/how-long-is-the-edge/",
      "/interactive-tools/stage-5/number/index-laws/numbers.html",
      "/interactive-tools/stage-5/number/powers-ladder/numbers.html",
      "/interactive-tools/stage-5/number/index-laws/",
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-5/number/real-numbers/",
      "/interactive-tools/stage-5/number/surds/"
    ]
  },
  "algebra-5": {
    "name": "Algebraic techniques",
    "tools": [
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-5/algebra/algebraic-fractions/",
      "/interactive-tools/stage-5/algebra/where-did-the-x-go/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/",
      "/interactive-tools/stage-5/algebra/special-products/",
      "/interactive-tools/stage-5/algebra/complete-the-square/"
    ]
  },
  "financial": {
    "name": "Financial mathematics",
    "tools": [
      "/interactive-tools/stage-5/number/earning-money/",
      "/interactive-tools/stage-5/number/commission-piecework-royalties/",
      "/interactive-tools/stage-5/number/leave-loading/",
      "/interactive-tools/stage-5/number/income-tax/",
      "/interactive-tools/stage-5/number/paying-over-time/",
      "/interactive-tools/stage-5/number/simple-interest/",
      "/interactive-tools/stage-5/number/compound-interest/"
    ]
  },
  "magnitude": {
    "name": "Numbers of any magnitude",
    "tools": [
      "/interactive-tools/stage-5/measurement-space/scientific-notation/",
      "/interactive-tools/stage-5/measurement-space/rounding-significant-figures/",
      "/interactive-tools/stage-5/measurement-space/absolute-percentage-error/"
    ]
  },
  "data": {
    "name": "Data analysis",
    "tools": [
      "/interactive-tools/stage-4/statistics-probability/what-kind-of-data/",
      "/interactive-tools/stage-4/statistics-probability/build-the-graph/",
      "/interactive-tools/stage-4/statistics-probability/what-does-the-graph-say/",
      "/interactive-tools/stage-4/statistics-probability/whats-typical/",
      "/interactive-tools/stage-4/statistics-probability/what-moves/",
      "/interactive-tools/stage-4/statistics-probability/what-can-we-conclude/",
      "/interactive-tools/stage-5/statistics-probability/standard-deviation/",
      "/interactive-tools/stage-5/statistics-probability/quartiles-box-plots/",
      "/interactive-tools/stage-5/statistics-probability/comparing-datasets/",
      "/interactive-tools/stage-5/statistics-probability/two-variables/",
      "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/"
    ]
  },
  "trigonometry": {
    "name": "Trigonometry",
    "tools": [
      "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/",
      "/interactive-tools/stage-5/measurement-space/look-up-look-down/",
      "/interactive-tools/stage-5/measurement-space/which-way-bearings/",
      "/interactive-tools/stage-5/measurement-space/inside-the-box/",
      "/interactive-tools/stage-5/measurement-space/any-triangle/",
      "/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/",
      "/interactive-tools/stage-5/measurement-space/one-ratio-two-angles/"
    ]
  },
  "geometrical-figures": {
    "name": "Properties of Geometrical Figures",
    "tools": [
      "/interactive-tools/stage-4/measurement-space/where-can-c-go/",
      "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/",
      "/interactive-tools/stage-4/measurement-space/must-it-be/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/",
      "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/",
      "/interactive-tools/stage-5/measurement-space/all-the-way-round/",
      "/interactive-tools/stage-5/measurement-space/prove-it/",
      "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/"
    ]
  },
  "area-volume": {
    "name": "Area, Surface Area and Volume",
    "tools": [
      "/interactive-tools/stage-5/measurement-space/cut-it-up/",
      "/interactive-tools/stage-5/measurement-space/open-it-out/",
      "/interactive-tools/stage-5/measurement-space/unroll-it/",
      "/interactive-tools/stage-4/measurement-space/stack-and-fill/",
      "/interactive-tools/stage-5/measurement-space/layer-by-layer/",
      "/interactive-tools/stage-5/measurement-space/slant-heights/",
      "/interactive-tools/stage-5/measurement-space/one-third/"
    ]
  },
  "circle-geometry": {
    "name": "Circle Geometry",
    "tools": [
      "/interactive-tools/stage-5/measurement-space/find-the-centre/",
      "/interactive-tools/stage-5/measurement-space/follow-the-arc/",
      "/interactive-tools/stage-5/measurement-space/just-touching/",
      "/interactive-tools/stage-5/measurement-space/same-product/",
      "/interactive-tools/stage-5/measurement-space/prove-it-in-circles/"
    ]
  },
  "chance": {
    "name": "Probability",
    "tools": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-4/statistics-probability/are-you-in/",
      "/interactive-tools/stage-4/statistics-probability/which-bag/",
      "/interactive-tools/stage-4/statistics-probability/everyone-else/",
      "/interactive-tools/stage-4/statistics-probability/count-it-or-try-it/",
      "/interactive-tools/stage-4/statistics-probability/fair-day/"
    ]
  },
  "multistage": {
    "name": "Multistage probability",
    "tools": [
      "/interactive-tools/stage-5/statistics-probability/two-shots/",
      "/interactive-tools/stage-5/statistics-probability/does-it-remember/",
      "/interactive-tools/stage-5/statistics-probability/at-least-one/",
      "/interactive-tools/stage-5/statistics-probability/stand-in/",
      "/interactive-tools/stage-5/statistics-probability/battle-royale/",
      "/interactive-tools/stage-5/statistics-probability/coin-flip/"
    ]
  },
  "venn-tables": {
    "name": "Venn diagrams and two-way tables",
    "tools": [
      "/interactive-tools/stage-5/statistics-probability/venn-diagrams/",
      "/interactive-tools/stage-5/statistics-probability/same-people-two-pictures/",
      "/interactive-tools/stage-5/statistics-probability/this-that-or-both/",
      "/interactive-tools/stage-5/statistics-probability/who-is-it/",
      "/interactive-tools/stage-5/statistics-probability/says-who/"
    ]
  }
};

window.MMT_TOOL_RELATED = {
  "/interactive-tools/stage-5/algebra/how-is-it-changing/": {
    "related": [
      "/interactive-tools/stage-5/algebra/walk-the-graph/",
      "/interactive-tools/stage-5/algebra/same-graph-different-story/",
      "/interactive-tools/stage-5/number/compound-interest/"
    ],
    "also": [
      {
        "href": "/online-quizzes/stage-5/algebra/linear-relationships/reading-graphs.html",
        "label": "Reading Graphs quiz",
        "small": "Medium and Spicy: speeds that change, and glasses filling"
      },
      {
        "href": "/worksheet-creators/stage-5/algebra/linear-relationships.html?types=A,B&levels=medium,spicy",
        "label": "Tell the story, and draw the graph",
        "small": "Printable: trips and glasses, with an answer key"
      }
    ]
  },
  "/interactive-tools/stage-5/algebra/one-line-two-units/": {
    "related": [
      "/interactive-tools/stage-5/algebra/same-graph-different-story/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/algebra/start-and-step/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/"
    ]
  },
  "/interactive-tools/stage-5/algebra/does-it-fit/": {
    "related": [
      "/interactive-tools/stage-5/algebra/move-the-graph/",
      "/interactive-tools/stage-5/algebra/one-triangle-three-questions/",
      "/interactive-tools/stage-5/algebra/complete-the-square/",
      "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/",
      "/interactive-tools/stage-5/measurement-space/prove-it-in-circles/"
    ]
  },
  "/interactive-tools/stage-5/algebra/read-it-sketch-it/": {
    "related": [
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-5/algebra/complete-the-square/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/algebra/move-the-graph/",
      "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/"
    ]
  },
  "/interactive-tools/stage-5/algebra/slide-flip-turn/": {
    "related": [
      "/interactive-tools/stage-5/algebra/move-the-graph/",
      "/interactive-tools/stage-5/measurement-space/cut-it-up/",
      "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/"
    ]
  },
  "/interactive-tools/stage-5/algebra/is-it-really/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/",
      "/interactive-tools/stage-5/measurement-space/prove-it/",
      "/interactive-tools/stage-5/measurement-space/find-the-centre/"
    ]
  },
  "/interactive-tools/stage-5/algebra/any-point-any-form/": {
    "related": [
      "/interactive-tools/stage-5/algebra/two-lines-one-point/",
      "/interactive-tools/stage-5/algebra/keep-it-true/",
      "/interactive-tools/stage-5/statistics-probability/two-variables/"
    ]
  },
  "/interactive-tools/stage-5/algebra/same-graph-different-story/": {
    "related": [
      "/interactive-tools/stage-5/number/earning-money/",
      "/interactive-tools/stage-5/number/compound-interest/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/measurement-space/same-product/",
      "/interactive-tools/stage-5/algebra/one-line-two-units/"
    ]
  },
  "/interactive-tools/stage-5/algebra/outbreak/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/",
      "/interactive-tools/stage-5/number/compound-interest/",
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-5/algebra/two-lines-one-point/"
    ]
  },
  "/interactive-tools/stage-5/algebra/add-the-steps/": {
    "related": [
      "/interactive-tools/stage-5/number/index-laws/",
      "/interactive-tools/stage-5/algebra/keep-it-true/",
      "/interactive-tools/stage-5/number/compound-interest/",
      "/interactive-tools/stage-5/algebra/outbreak/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/only-the-joins-matter/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/square-sum-chain/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/every-bridge-once/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/square-sum-chain/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/untangle-it/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/square-sum-chain/"
    ]
  },
  "/interactive-tools/stage-5/algebra/what-power/": {
    "related": [
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-5/measurement-space/scientific-notation/",
      "/interactive-tools/stage-5/algebra/add-or-multiply/",
      "/interactive-tools/stage-5/algebra/one-in-one-out/"
    ]
  },
  "/interactive-tools/stage-5/algebra/cross-touch-bend/": {
    "related": [
      "/interactive-tools/stage-5/algebra/move-the-graph/",
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/algebra/growing-steps/"
    ]
  },
  "/interactive-tools/stage-5/algebra/whats-left-over/": {
    "related": [
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-3/number/division-grouping-bubbles/",
      "/interactive-tools/stage-5/algebra/complete-the-square/"
    ]
  },
  "/interactive-tools/stage-5/algebra/any-number-for-ten/": {
    "related": [
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/algebra/one-in-one-out/",
      "/interactive-tools/stage-5/number/index-laws/"
    ]
  },
  "/interactive-tools/stage-5/algebra/which-side/": {
    "related": [
      "/interactive-tools/stage-5/algebra/keep-it-true/",
      "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/",
      "/interactive-tools/stage-5/algebra/any-point-any-form/",
      "/interactive-tools/stage-5/algebra/two-lines-one-point/"
    ]
  },
  "/interactive-tools/stage-5/algebra/move-the-graph/": {
    "related": [
      "/interactive-tools/stage-5/algebra/growing-steps/",
      "/interactive-tools/stage-5/algebra/complete-the-square/",
      "/interactive-tools/stage-5/algebra/add-or-multiply/",
      "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/",
      "/interactive-tools/stage-5/algebra/does-it-fit/"
    ]
  },
  "/interactive-tools/stage-5/algebra/one-in-one-out/": {
    "related": [
      "/interactive-tools/stage-5/algebra/start-and-step/",
      "/interactive-tools/stage-5/algebra/growing-steps/",
      "/interactive-tools/stage-5/algebra/add-or-multiply/",
      "/interactive-tools/stage-5/algebra/same-graph-different-story/",
      "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/"
    ]
  },
  "/interactive-tools/stage-5/algebra/growing-steps/": {
    "related": [
      "/interactive-tools/stage-4/algebra/two-ways-back/",
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-5/algebra/complete-the-square/",
      "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/"
    ]
  },
  "/interactive-tools/stage-5/algebra/add-or-multiply/": {
    "related": [
      "/interactive-tools/stage-5/number/compound-interest/",
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-5/number/simple-interest/",
      "/interactive-tools/stage-3/number/halve-and-halve-again/",
      "/interactive-tools/stage-3/number/timestable-chart/"
    ]
  },
  "/interactive-tools/stage-5/algebra/start-and-step/": {
    "related": [
      "/interactive-tools/stage-5/algebra/two-lines-one-point/",
      "/interactive-tools/stage-5/number/earning-money/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-5/statistics-probability/two-variables/"
    ]
  },
  "/interactive-tools/stage-5/algebra/one-triangle-three-questions/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/",
      "/interactive-tools/stage-5/algebra/two-lines-one-point/",
      "/interactive-tools/stage-5/statistics-probability/two-variables/"
    ],
    "also": [
      {
        "href": "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/find-a-side.html",
        "label": "Find a Side quiz (Stage 4)",
        "small": "Pythagoras’ theorem, the last step of How far?"
      },
      {
        "href": "/worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html",
        "label": "Pythagoras’ Theorem worksheet (Stage 4)",
        "small": "Pythagoras’ theorem, from the picture to problems"
      }
    ]
  },
  "/interactive-tools/stage-5/algebra/walk-the-graph/": {
    "related": [
      "/interactive-tools/stage-5/algebra/two-lines-one-point/",
      "/interactive-tools/stage-5/number/earning-money/",
      "/interactive-tools/stage-5/number/income-tax/",
      "/interactive-tools/stage-5/measurement-space/one-third/",
      "/interactive-tools/stage-5/statistics-probability/two-variables/"
    ],
    "also": [
      {
        "href": "/online-quizzes/stage-4/ratios-rates/ratios-and-rates.html",
        "label": "Ratios and Rates quiz (Stage 4)",
        "small": "Whole topic: choose the distance–time graph questions"
      },
      {
        "href": "/worksheet-creators/stage-4/ratios-rates/ratios-and-rates/",
        "label": "Ratios and Rates worksheet (Stage 4)",
        "small": "Whole topic: read and draw distance–time graphs"
      }
    ]
  },
  "/interactive-tools/stage-4/measurement-space/where-can-c-go/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angle-chase/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/",
      "/interactive-tools/stage-4/measurement-space/angle-chase/",
      "/interactive-tools/stage-5/algebra/slide-flip-turn/",
      "/interactive-tools/stage-5/algebra/is-it-really/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/must-it-be/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angle-chase/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-4/algebra/multi-step-double-numberline/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/angle-chase/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/measurement-space/must-it-be/",
      "/interactive-tools/stage-5/measurement-space/look-up-look-down/",
      "/interactive-tools/stage-5/measurement-space/which-way-bearings/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/stack-and-fill/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/one-third/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-5/measurement-space/inside-the-box/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/prove-it-in-circles/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/prove-it/",
      "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/",
      "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/slant-heights/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-5/measurement-space/inside-the-box/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/same-product/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-5/algebra/factorising/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: x² and √ for the length of a tangent"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/layer-by-layer/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/",
      "/interactive-tools/stage-5/measurement-space/inside-the-box/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/just-touching/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-5/measurement-space/prove-it/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: x² and √ for the length of a tangent or a common chord"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/unroll-it/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-5/measurement-space/inside-the-box/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/open-it-out/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/",
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/follow-the-arc/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/prove-it/",
      "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/",
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses, for angle sums and chords in a semicircle"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/find-the-centre/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: x² and √ for a chord, a distance or a radius"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/cut-it-up/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/",
      "/interactive-tools/stage-5/algebra/is-it-really/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/prove-it/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/all-the-way-round/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/same-shape-any-size/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/",
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: ÷ for the scale factor, x² and x³ for areas and volumes, the cube root to go back"
      }
    ]
  },
  "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/": {
    "related": [
      "/interactive-tools/stage-4/algebra/two-ways-back/",
      "/interactive-tools/stage-4/number/how-long-is-the-edge/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-5/number/real-numbers/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: x² from a side to its area, √ from an area to its side"
      }
    ]
  },
  "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/",
      "/interactive-tools/stage-4/measurement-space/where-can-c-go/",
      "/interactive-tools/stage-5/number/real-numbers/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "x² for the areas of squares whose sides aren't whole numbers"
      }
    ]
  },
  "/interactive-tools/stage-4/measurement-space/the-missing-square/": {
    "related": [
      "/interactive-tools/stage-4/algebra/two-ways-back/",
      "/interactive-tools/stage-5/number/surds/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: √ of the missing area, and S⇔D for its decimal"
      }
    ]
  },
  "/interactive-tools/stage-4/measurement-space/is-the-corner-right/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/where-can-c-go/",
      "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/",
      "/interactive-tools/stage-5/measurement-space/same-shape-any-size/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: x² for each side, then compare"
      }
    ]
  },
  "/interactive-tools/stage-4/measurement-space/the-short-cut/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/",
      "/interactive-tools/stage-5/measurement-space/inside-the-box/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: join the squares, or take one away, and then √"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/one-ratio-two-angles/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/any-triangle/?tab=5",
      "/interactive-tools/stage-5/number/surds/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: sin, cos and tan of any angle in DEG, and SHIFT sin for the related angle of a value that isn't exact"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/any-triangle/": {
    "related": [],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: sin, cos and their inverses, √ for the cosine rule (everything inside the box), Ans to carry the first angle into 180° − Ans"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/inside-the-box/": {
    "related": [],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: √ for Pythagoras (both squares inside the box), SHIFT tan for an angle, Ans to carry a length into the next triangle"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/which-way-bearings/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: sin, cos, √ for Pythagoras, SHIFT tan for the angle, Ans to carry the angle into the bearing"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/look-up-look-down/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: tan, sin, cos, SHIFT for the inverse, Ans to carry a length, °′″ for degrees and minutes"
      }
    ]
  },
  "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/algebra/counting-strategies-linear/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: sin, cos, tan, SHIFT for the inverse, °′″ for degrees and minutes"
      }
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/",
      "/interactive-tools/stage-5/measurement-space/absolute-percentage-error/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/two-variables/": {
    "related": [
      "/interactive-tools/stage-4/algebra/counting-strategies-linear/",
      "/interactive-tools/stage-5/algebra/two-lines-one-point/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/what-kind-of-data/": {
    "related": [
      "/interactive-tools/stage-4/number/rounding-decimals/",
      "/interactive-tools/stage-5/statistics-probability/venn-diagrams/",
      "/interactive-tools/stage-4/statistics-probability/bin-toss/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/whats-typical/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/comparing-datasets/",
      "/interactive-tools/stage-4/statistics-probability/bin-toss/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/what-moves/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/quartiles-box-plots/",
      "/interactive-tools/stage-5/statistics-probability/comparing-datasets/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/what-can-we-conclude/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/comparing-datasets/",
      "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/what-does-the-graph-say/": {
    "related": [
      "/interactive-tools/stage-5/algebra/walk-the-graph/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/",
      "/interactive-tools/stage-4/statistics-probability/bin-toss/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/build-the-graph/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/comparing-datasets/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-5/measurement-space/absolute-percentage-error/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/quartiles-box-plots/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-4/number/fraction-bar-number-line/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/standard-deviation/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-5/measurement-space/absolute-percentage-error/",
      "/interactive-tools/stage-4/number/fraction-bar-number-line/"
    ]
  },
  "/interactive-tools/stage-3/number/addition-compensation/": {
    "related": [
      "/interactive-tools/stage-3/number/partition-splitter/"
    ]
  },
  "/interactive-tools/stage-3/number/constant-difference/": {
    "related": [
      "/interactive-tools/stage-3/number/partition-splitter/"
    ]
  },
  "/interactive-tools/stage-3/number/division-grouping-bubbles/": {
    "related": [
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/"
    ]
  },
  "/interactive-tools/stage-3/number/fraction-of-amount-division/": {
    "related": [
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/",
      "/interactive-tools/stage-4/number/fraction-bar-number-line/",
      "/interactive-tools/stage-4/number/order-of-operations-in-words/"
    ]
  },
  "/interactive-tools/stage-3/number/halve-and-halve-again/": {
    "related": [
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/"
    ]
  },
  "/interactive-tools/stage-3/number/ten-times-as-large/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-3/number/halve-and-halve-again/",
      "/interactive-tools/stage-3/number/division-grouping-bubbles/"
    ],
    "practise": [
      { "href": "/games/nasty-game.html", "kind": "practice", "group": "Student game", "label": "The Nasty Game", "small": "Roll a digit and choose its place; largest number wins" }
    ]
  },
  "/interactive-tools/stage-3/number/multiply-divide-by-ten/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-3/number/halve-and-halve-again/",
      "/interactive-tools/stage-3/number/division-grouping-bubbles/"
    ]
  },
  "/interactive-tools/stage-3/number/build-a-million/": {
    "related": [
      "/interactive-tools/stage-3/number/timestable-chart/"
    ],
    "practise": [
      { "href": "/games/nasty-game.html", "kind": "practice", "group": "Student game", "label": "The Nasty Game", "small": "Roll a digit and choose its place; largest number wins" }
    ]
  },
  "/interactive-tools/stage-3/number/does-longer-mean-larger/": {
    "practise": [
      { "href": "/games/nasty-game.html", "kind": "practice", "group": "Student game", "label": "The Nasty Game", "small": "Choose decimal places, roll digits and place them; largest number wins" }
    ]
  },
  "/interactive-tools/stage-3/number/cut-it-in-ten/": {
    "practise": [
      { "href": "/games/nasty-game.html", "kind": "practice", "group": "Student game", "label": "The Nasty Game", "small": "Choose decimal places, roll a digit and choose its place" }
    ]
  },
  "/interactive-tools/stage-3/number/between-which-two/": {
    "related": [
      "/interactive-tools/stage-3/number/addition-compensation/"
    ],
    "practise": [
      { "href": "/games/nasty-game.html", "kind": "practice", "group": "Student game", "label": "The Nasty Game", "small": "Roll a digit and choose its place; largest number wins" }
    ]
  },
  "/interactive-tools/stage-3/number/same-number-new-name/": {
    "related": [
      "/interactive-tools/stage-3/number/addition-compensation/",
      "/interactive-tools/stage-3/number/constant-difference/"
    ],
    "practise": [
      { "href": "/games/nasty-game.html", "kind": "practice", "group": "Student game", "label": "The Nasty Game", "small": "Roll a digit and choose its place; largest number wins" }
    ]
  },
  "/interactive-tools/stage-3/number/partition-splitter/": {
    "related": [
      "/interactive-tools/stage-3/number/addition-compensation/",
      "/interactive-tools/stage-3/number/constant-difference/"
    ],
    "also": [
      { "href": "/online-quizzes/stage-3/number/same-number-new-name.html", "label": "Same Number, New Name quiz", "small": "Trade ten for one, then rename: 6 to 8 questions" },
      { "href": "/worksheet-creators/stage-3/number/same-number-new-name.html", "label": "Same Number, New Name worksheet", "small": "One page for each level, with answers" }
    ]
  },
  "/interactive-tools/stage-3/number/ratio-table-division/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-5/number/earning-money/",
      "/interactive-tools/stage-5/number/commission-piecework-royalties/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/"
    ]
  },
  "/interactive-tools/stage-3/number/timestable-chart/": {
    "related": [
      "/interactive-tools/stage-3/number/fraction-of-amount-division/",
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-3/number/division-grouping-bubbles/",
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/"
    ],
    "teach": [
      {
        "href": "/games/Maths%20Memory/",
        "label": "Maths Memory",
        "small": "Match the facts: a game for the whole class"
      },
      {
        "href": "/games/dots-and-boxes.html",
        "label": "Dots and Boxes (multiples)",
        "small": "A strategy game on multiples"
      },
      {
        "href": "/games/closest-to-100.html",
        "label": "Closest to 100",
        "small": "Roll two dice and fill a hundred grid with arrays"
      }
    ]
  },
  "/interactive-tools/stage-4/algebra/collecting-like-terms/": {
    "related": [
      "/interactive-tools/stage-4/algebra/visual-patterns/",
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-4/algebra/multi-step-double-numberline/"
    ]
  },
  "/interactive-tools/stage-4/algebra/counting-strategies-linear/": {
    "related": [
      "/interactive-tools/stage-5/algebra/start-and-step/",
      "/interactive-tools/stage-5/algebra/walk-the-graph/",
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-5/number/income-tax/",
      "/interactive-tools/stage-5/statistics-probability/two-variables/"
    ]
  },
  "/interactive-tools/stage-4/algebra/two-ways-back/": {
    "related": [
      "/interactive-tools/stage-4/number/why-is-it-positive/",
      "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-5/number/real-numbers/",
      "/interactive-tools/stage-5/algebra/growing-steps/"
    ]
  },
  "/interactive-tools/stage-4/algebra/whats-the-equation/": {
    "related": [
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/"
    ]
  },
  "/interactive-tools/stage-4/algebra/keep-it-level/": {
    "related": [
      "/interactive-tools/stage-4/number/what-is-the-minus-doing/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-4/algebra/substitution/"
    ]
  },
  "/interactive-tools/stage-4/algebra/is-it-true/": {
    "related": [
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/"
    ]
  },
  "/interactive-tools/stage-4/algebra/double-numberline/": {
    "related": [
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-4/number/negatives-on-the-number-line/"
    ]
  },
  "/interactive-tools/stage-4/algebra/multi-step-double-numberline/": {
    "related": [
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-5/algebra/complete-the-square/",
      "/interactive-tools/stage-5/algebra/expanding-brackets/"
    ]
  },
  "/interactive-tools/stage-5/algebra/keep-it-true/": {
    "related": [
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-5/algebra/algebraic-fractions/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-5/algebra/complete-the-square/"
    ]
  },
  "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/": {
    "related": [
      "/interactive-tools/stage-5/algebra/complete-the-square/",
      "/interactive-tools/stage-4/algebra/counting-strategies-linear/",
      "/interactive-tools/stage-5/number/surds/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/number/powers-ladder/"
    ]
  },
  "/interactive-tools/stage-5/algebra/zero-product/": {
    "related": [
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/algebra/complete-the-square/",
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-5/algebra/special-products/",
      "/interactive-tools/stage-5/number/surds/"
    ]
  },
  "/interactive-tools/stage-5/algebra/two-lines-one-point/": {
    "related": [
      "/interactive-tools/stage-4/algebra/counting-strategies-linear/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/",
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-5/algebra/expanding-brackets/"
    ]
  },
  "/interactive-tools/stage-4/algebra/what-goes-into-every-term/": {
    "related": [
      "/interactive-tools/stage-4/number/what-is-it-made-of/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/algebra/expanding-brackets/"
    ]
  },
  "/interactive-tools/stage-4/algebra/groups-of-what/": {
    "related": [
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-4/algebra/keep-it-level/",
      "/interactive-tools/stage-4/number/why-is-it-positive/"
    ]
  },
  "/interactive-tools/stage-4/algebra/does-the-order-matter/": {
    "related": [
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-4/number/what-is-it-made-of/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/",
      "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/"
    ]
  },
  "/interactive-tools/stage-4/algebra/how-would-you-say-it/": {
    "related": [
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-4/algebra/whats-the-equation/",
      "/interactive-tools/stage-4/number/order-of-operations-in-words/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-4/algebra/visual-patterns/"
    ]
  },
  "/interactive-tools/stage-4/algebra/what-can-n-be/": {
    "related": [
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-4/algebra/is-it-true/",
      "/interactive-tools/stage-4/number/what-is-the-little-number-doing/",
      "/interactive-tools/stage-4/algebra/visual-patterns/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/"
    ]
  },
  "/interactive-tools/stage-4/algebra/number-groups/": {
    "related": [
      "/interactive-tools/stage-4/algebra/visual-patterns/",
      "/interactive-tools/stage-4/algebra/substitution/"
    ]
  },
  "/interactive-tools/stage-4/algebra/substitution/": {
    "related": [
      "/interactive-tools/stage-4/number/order-of-operations-in-words/",
      "/interactive-tools/stage-4/algebra/number-groups/",
      "/interactive-tools/stage-4/algebra/what-can-n-be/",
      "/interactive-tools/stage-4/algebra/double-numberline/",
      "/interactive-tools/stage-4/algebra/multi-step-double-numberline/"
    ],
    "links": [
      {
        "href": "https://polypad.amplify.com/p#functions",
        "label": "Polypad Function Machines",
        "small": "By Amplify (opens a new tab)"
      }
    ]
  },
  "/interactive-tools/stage-4/algebra/what-is-figure-0/": {
    "related": [
      "/interactive-tools/stage-5/algebra/start-and-step/",
      "/interactive-tools/stage-5/algebra/growing-steps/",
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-4/algebra/what-can-n-be/"
    ]
  },
  "/interactive-tools/stage-4/algebra/where-is-the-3/": {
    "related": [
      "/interactive-tools/stage-5/algebra/start-and-step/",
      "/interactive-tools/stage-4/algebra/substitution/"
    ]
  },
  "/interactive-tools/stage-4/algebra/room-for-one-more/": {
    "related": [
      "/interactive-tools/stage-4/algebra/keep-it-level/",
      "/interactive-tools/stage-5/algebra/start-and-step/"
    ]
  },
  "/interactive-tools/stage-4/algebra/whos-in-front/": {
    "related": [
      "/interactive-tools/stage-5/algebra/two-lines-one-point/",
      "/interactive-tools/stage-4/algebra/keep-it-level/"
    ]
  },
  "/interactive-tools/stage-4/algebra/whats-between/": {
    "related": [
      "/interactive-tools/stage-4/number/fraction-bar-number-line/",
      "/interactive-tools/stage-5/algebra/slide-flip-turn/"
    ],
    "teach": [
      {
        "href": "/games/battleships.html",
        "label": "Coordinate Battleships",
        "small": "Name the point to fire at it: whole numbers, in one quadrant or in four"
      },
      {
        "href": "/games/cartesian-capture.html",
        "label": "Capture the Grid",
        "small": "Claim points by their coordinates"
      }
    ]
  },
  "/interactive-tools/stage-4/algebra/visual-patterns/": {
    "related": [
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-4/algebra/number-groups/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/": {
    "teach": [
      {
        "href": "/flip-cards/Angles-parallel-lines/",
        "label": "Flip cards: parallel lines",
        "small": "Name the angle pair, then flip"
      }
    ]
  },
  "/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/",
      "/interactive-tools/stage-4/measurement-space/what-is-on-the-edge/",
      "/interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/",
      "/interactive-tools/stage-5/measurement-space/cut-it-up/",
      "/interactive-tools/stage-4/number/how-long-is-the-edge/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-circle/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/",
      "/interactive-tools/stage-4/algebra/substitution/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/",
      "/interactive-tools/stage-5/number/real-numbers/",
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-4/measurement-space/stack-and-fill/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/",
      "/interactive-tools/stage-4/measurement-space/where-can-c-go/",
      "/interactive-tools/stage-4/measurement-space/stack-and-fill/",
      "/interactive-tools/stage-5/measurement-space/any-triangle/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/how-many-formulas/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/",
      "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/",
      "/interactive-tools/stage-4/algebra/does-the-order-matter/",
      "/interactive-tools/stage-4/algebra/substitution/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/cut-it-up/",
      "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/",
      "/interactive-tools/stage-4/algebra/groups-of-what/",
      "/interactive-tools/stage-5/algebra/slide-flip-turn/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/",
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-5/algebra/factorising/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/what-is-on-the-edge/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/",
      "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/how-many-turns/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/how-far-from-the-middle/": {
    "related": [
      "/interactive-tools/stage-5/measurement-space/find-the-centre/?tab=1&stage=4",
      "/interactive-tools/stage-4/measurement-space/area-of-a-circle/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/reading-a-protractor/": {
    "related": [
      "/interactive-tools/stage-3/number/constant-difference/",
      "/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/"
    ]
  },
  "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/": {
    "related": [
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/",
      "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/",
      "/interactive-tools/stage-3/number/ratio-table-division/",
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/"
    ]
  },
  "/interactive-tools/stage-4/number/adding-fractions/": {
    "related": [
      "/interactive-tools/stage-5/algebra/algebraic-fractions/",
      "/interactive-tools/stage-4/number/rounding-decimals/"
    ]
  },
  "/interactive-tools/stage-4/number/what-is-the-little-number-doing/": {
    "related": [
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-4/algebra/substitution/"
    ]
  },
  "/interactive-tools/stage-4/number/what-is-it-made-of/": {
    "related": [
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/",
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-5/algebra/factorising/"
    ]
  },
  "/interactive-tools/stage-4/number/how-long-is-the-edge/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/",
      "/interactive-tools/stage-4/algebra/two-ways-back/",
      "/interactive-tools/stage-4/measurement-space/the-missing-square/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-3/number/timestable-chart/"
    ],
    "teach": [
      {
        "href": "/calculator/",
        "label": "Scientific Calculator (MMT-100AU)",
        "small": "The calculator the board uses: √ for a square root, SHIFT √ for a cube root"
      }
    ]
  },
  "/interactive-tools/stage-4/number/factor-circles/": {
    "related": [
      "/interactive-tools/stage-4/number/what-is-it-made-of/",
      "/interactive-tools/stage-3/number/timestable-chart/",
      "/interactive-tools/stage-5/number/index-laws/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-5/statistics-probability/venn-diagrams/"
    ]
  },
  "/interactive-tools/stage-4/number/how-many-fit/": {
    "related": [
      "/interactive-tools/stage-3/number/fraction-of-amount-division/",
      "/interactive-tools/stage-4/number/negatives-on-the-number-line/",
      "/interactive-tools/stage-4/number/rounding-decimals/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/"
    ]
  },
  "/interactive-tools/stage-4/number/percent-of-what/": {
    "related": [
      "/interactive-tools/stage-3/number/fraction-of-amount-division/",
      "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/number/simple-interest/",
      "/interactive-tools/stage-5/number/compound-interest/"
    ]
  },
  "/interactive-tools/stage-4/number/which-is-bigger/": {
    "related": [
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-5/number/real-numbers/",
      "/interactive-tools/stage-4/number/negatives-on-the-number-line/",
      "/interactive-tools/stage-4/number/rounding-decimals/"
    ]
  },
  "/interactive-tools/stage-4/number/fraction-bar-number-line/": {
    "related": [
      "/interactive-tools/stage-5/number/real-numbers/",
      "/interactive-tools/stage-4/number/rounding-decimals/",
      "/interactive-tools/stage-3/number/fraction-of-amount-division/",
      "/interactive-tools/stage-5/number/powers-ladder/"
    ]
  },
  "/interactive-tools/stage-4/number/fraction-grid-number-line/": {
    "related": [
      "/interactive-tools/stage-4/number/rounding-decimals/"
    ]
  },
  "/interactive-tools/stage-4/number/fraction-to-percentage/": {
    "related": [
      "/interactive-tools/stage-4/number/percent-of-what/",
      "/interactive-tools/stage-4/number/which-is-bigger/",
      "/interactive-tools/stage-4/number/rounding-decimals/",
      "/interactive-tools/stage-5/number/real-numbers/"
    ]
  },
  "/interactive-tools/stage-4/number/how-far-which-way/": {
    "related": [
      "/interactive-tools/stage-4/number/which-is-bigger/",
      "/interactive-tools/stage-4/algebra/double-numberline/",
      "/interactive-tools/stage-4/number/order-of-operations-in-words/"
    ],
    "also": [
      {
        "href": "/worksheet-creators/stage-4/number/negatives-on-the-number-line.html",
        "label": "Worksheet: Negatives on the Number Line",
        "small": "Place, order and compare integers (from Number Line: Missing Value)"
      },
      {
        "href": "/online-quizzes/stage-4/number/negatives-on-the-number-line.html",
        "label": "Quiz: Negatives on the Number Line",
        "small": "Place a number between the marks, compare and order (from Number Line: Missing Value)"
      }
    ]
  },
  "/interactive-tools/stage-4/number/what-is-the-minus-doing/": {
    "related": [
      "/interactive-tools/stage-4/algebra/double-numberline/",
      "/interactive-tools/stage-4/number/order-of-operations-in-words/"
    ],
    "also": [
      {
        "href": "/worksheet-creators/stage-4/number/integer-addition.html",
        "label": "Worksheet: Adding and Subtracting Integers",
        "small": "Read a jump, draw it, go through zero (from Adding and Subtracting Integers)"
      },
      {
        "href": "/online-quizzes/stage-4/number/integer-addition.html",
        "label": "Quiz: Adding and Subtracting Integers",
        "small": "Go to zero first, then the rest (from Adding and Subtracting Integers)"
      },
      {
        "href": "/online-quizzes/stage-4/number/integer-combined-signs.html",
        "label": "Quiz: Combined Signs",
        "small": "5 − (−3) and −2 + (−4), with arrows"
      }
    ]
  },
  "/interactive-tools/stage-4/number/why-is-it-positive/": {
    "related": [
      "/interactive-tools/stage-4/number/order-of-operations-in-words/",
      "/interactive-tools/stage-4/algebra/double-numberline/"
    ],
    "also": [
      {
        "href": "/flip-cards/multiply-divide-integers.html",
        "label": "Flip cards: Integer Multiplication",
        "small": "Quick recall, once the class knows why"
      }
    ]
  },
  "/interactive-tools/stage-4/number/where-do-the-brackets-go/": {
    "related": [
      "/interactive-tools/stage-4/number/order-of-operations-in-words/"
    ],
    "also": [
      {
        "href": "/worksheet-creators/stage-4/number/order-of-operations-in-words.html",
        "label": "Worksheet creator: Order of Operations",
        "small": "Spicy has integers (from Order of Operations)"
      }
    ]
  },
  "/interactive-tools/stage-4/number/integer-addition/": {
    "related": [
      "/interactive-tools/stage-4/number/order-of-operations-in-words/"
    ]
  },
  "/interactive-tools/stage-4/number/integer-combined-signs/": {
    "related": [
      "/interactive-tools/stage-4/number/order-of-operations-in-words/"
    ]
  },
  "/interactive-tools/stage-4/number/multiplying-fractions-area-model/": {
    "related": [
      "/interactive-tools/stage-3/number/fraction-of-amount-division/",
      "/interactive-tools/stage-4/number/how-many-fit/",
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/"
    ]
  },
  "/interactive-tools/stage-4/number/negatives-on-the-number-line/": {
    "related": [
      "/interactive-tools/stage-4/algebra/double-numberline/",
      "/interactive-tools/stage-4/number/order-of-operations-in-words/"
    ]
  },
  "/interactive-tools/stage-4/number/order-of-operations-in-words/": {
    "related": [
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-3/number/fraction-of-amount-division/",
      "/interactive-tools/stage-4/number/integer-addition/",
      "/interactive-tools/stage-4/number/integer-combined-signs/"
    ]
  },
  "/interactive-tools/stage-4/number/rounding-decimals/": {
    "related": [
      "/interactive-tools/stage-4/number/fraction-bar-number-line/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/"
    ],
    "practise": [
      {
        "href": "/online-quizzes/stage-3/number/whole-number-zoom.html",
        "kind": "quiz",
        "label": "Rounding whole numbers (Stage 3)",
        "small": "The same zooming line with whole numbers"
      }
    ]
  },
  "/interactive-tools/stage-4/ratios-rates/how-many-times-as-much/": {
    "related": [
      "/interactive-tools/stage-4/number/percent-of-what/",
      "/interactive-tools/stage-3/number/ratio-table-division/"
    ]
  },
  "/interactive-tools/stage-4/ratios-rates/is-it-worth-it/": {
    "related": [
      "/interactive-tools/stage-5/algebra/walk-the-graph/",
      "/interactive-tools/stage-4/number/percent-of-what/",
      "/interactive-tools/stage-5/algebra/start-and-step/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/"
    ]
  },
  "/interactive-tools/stage-4/ratios-rates/can-you-stack-them/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/algebra/walk-the-graph/",
      "/interactive-tools/stage-5/algebra/one-line-two-units/",
      "/interactive-tools/stage-3/number/ratio-table-division/"
    ]
  },
  "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-3/number/ratio-table-division/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/fair-day/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/what-can-we-conclude/",
      "/interactive-tools/stage-4/statistics-probability/build-the-graph/",
      "/interactive-tools/stage-4/number/percent-of-what/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/count-it-or-try-it/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/stand-in/",
      "/interactive-tools/stage-4/statistics-probability/what-can-we-conclude/",
      "/interactive-tools/stage-4/number/percent-of-what/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/everyone-else/": {
    "related": [
      "/interactive-tools/stage-4/number/percent-of-what/",
      "/interactive-tools/stage-4/number/which-is-bigger/",
      "/interactive-tools/stage-5/statistics-probability/at-least-one/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/which-bag/": {
    "related": [
      "/interactive-tools/stage-4/number/which-is-bigger/",
      "/interactive-tools/stage-4/number/percent-of-what/",
      "/interactive-tools/stage-5/statistics-probability/does-it-remember/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/are-you-in/": {
    "related": [
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-4/number/which-is-bigger/",
      "/interactive-tools/stage-5/statistics-probability/two-shots/"
    ]
  },
  "/interactive-tools/stage-4/statistics-probability/bin-toss/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/two-shots/",
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/"
    ],
    "practise": [
      {
        "href": "/interactive-tools/stage-4/statistics-probability/bin-toss/student-interactive/",
        "kind": "quiz",
        "group": "Student game",
        "label": "Bin Toss: the student game",
        "small": "3D: students throw, collect the data and run the stall; saves a check for understanding"
      },
      {
        "href": "/resources/stage-4/probability/bin-toss-worksheet.pdf",
        "kind": "worksheet",
        "label": "Student worksheet (PDF)",
        "small": "Predict, record 30 throws, set a price, play for money"
      }
    ]
  },
  "/interactive-tools/stage-5/algebra/algebraic-fractions/": {
    "related": [
      "/interactive-tools/stage-4/number/adding-fractions/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-4/algebra/substitution/"
    ]
  },
  "/interactive-tools/stage-5/algebra/where-did-the-x-go/": {
    "related": [
      "/interactive-tools/stage-4/number/how-many-fit/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/",
      "/interactive-tools/stage-4/algebra/does-the-order-matter/",
      "/interactive-tools/stage-4/algebra/multi-step-double-numberline/"
    ]
  },
  "/interactive-tools/stage-5/algebra/complete-the-square/": {
    "related": [
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/algebra/multi-step-double-numberline/",
      "/interactive-tools/stage-5/algebra/read-it-sketch-it/",
      "/interactive-tools/stage-5/algebra/does-it-fit/"
    ]
  },
  "/interactive-tools/stage-5/algebra/expanding-brackets/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/",
      "/interactive-tools/stage-4/algebra/multi-step-double-numberline/"
    ]
  },
  "/interactive-tools/stage-5/algebra/factorising/": {
    "related": [
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-5/number/index-laws/",
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-4/algebra/collecting-like-terms/"
    ]
  },
  "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/": {
    "related": [
      "/interactive-tools/stage-5/number/index-laws/",
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/"
    ]
  },
  "/interactive-tools/stage-5/algebra/special-products/": {
    "related": [
      "/interactive-tools/stage-5/algebra/zero-product/",
      "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/",
      "/interactive-tools/stage-5/number/index-laws/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/",
      "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/"
    ]
  },
  "/interactive-tools/stage-5/number/commission-piecework-royalties/": {
    "related": [
      "/interactive-tools/stage-4/number/fraction-to-percentage/",
      "/interactive-tools/stage-3/number/ratio-table-division/"
    ]
  },
  "/interactive-tools/stage-5/number/compound-interest/": {
    "related": [
      "/interactive-tools/stage-5/number/index-laws/",
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/"
    ]
  },
  "/interactive-tools/stage-5/number/earning-money/": {
    "related": [
      "/interactive-tools/stage-3/number/ratio-table-division/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/algebra/one-line-two-units/"
    ]
  },
  "/interactive-tools/stage-5/number/income-tax/": {
    "related": [
      "/interactive-tools/stage-4/algebra/counting-strategies-linear/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/"
    ],
    "links": [
      {
        "href": "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents",
        "label": "ATO: tax rates for Australian residents",
        "small": "The table this graph is drawn from"
      },
      {
        "href": "https://www.ato.gov.au/tax-rates-and-codes/tax-table-weekly",
        "label": "ATO: weekly tax table",
        "small": "The amount an employer withholds from each week's pay"
      },
      {
        "href": "https://www.ato.gov.au/calculators-and-tools/tax-withheld-calculator",
        "label": "ATO: tax withheld calculator",
        "small": "Weekly, fortnightly or monthly pay, online"
      },
      {
        "href": "https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses",
        "label": "ATO: the $1,000 standard deduction",
        "small": "Work expenses from 2026–27"
      }
    ]
  },
  "/interactive-tools/stage-5/number/index-laws/numbers.html": {
    "related": [
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-4/algebra/substitution/",
      "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/"
    ]
  },
  "/interactive-tools/stage-5/number/powers-ladder/numbers.html": {
    "related": [
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/",
      "/interactive-tools/stage-4/number/where-do-the-brackets-go/",
      "/interactive-tools/stage-3/number/halve-and-halve-again/"
    ]
  },
  "/interactive-tools/stage-5/number/index-laws/": {
    "related": [
      "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/",
      "/interactive-tools/stage-5/algebra/factorising/",
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-5/number/compound-interest/"
    ]
  },
  "/interactive-tools/stage-5/number/leave-loading/": {
    "related": [
      "/interactive-tools/stage-4/number/fraction-to-percentage/"
    ]
  },
  "/interactive-tools/stage-5/number/paying-over-time/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/"
    ],
    "links": [
      {
        "href": "https://moneysmart.gov.au/other-ways-to-borrow",
        "label": "Moneysmart: other ways to borrow",
        "small": "Buy now pay later, interest-free deals, consumer leases"
      },
      {
        "href": "https://moneysmart.gov.au/student-life-and-money/credit-and-debt",
        "label": "Moneysmart: credit and debt",
        "small": "Written for students, including No Interest Loans"
      },
      {
        "href": "https://www.servicesaustralia.gov.au/rent-vs-buy",
        "label": "Services Australia: rent vs buy",
        "small": "Renting an appliance against buying it"
      }
    ]
  },
  "/interactive-tools/stage-5/number/powers-ladder/": {
    "related": [
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/",
      "/interactive-tools/stage-4/number/fraction-bar-number-line/",
      "/interactive-tools/stage-5/number/compound-interest/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/absolute-percentage-error/": {
    "related": [
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-4/number/fraction-to-percentage/",
      "/interactive-tools/stage-4/measurement-space/reading-a-protractor/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/rounding-significant-figures/": {
    "related": [
      "/interactive-tools/stage-4/number/rounding-decimals/",
      "/interactive-tools/stage-5/number/real-numbers/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/"
    ]
  },
  "/interactive-tools/stage-5/measurement-space/scientific-notation/": {
    "related": [
      "/interactive-tools/stage-5/number/powers-ladder/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/",
      "/interactive-tools/stage-5/number/index-laws/",
      "/interactive-tools/stage-4/number/rounding-decimals/"
    ]
  },
  "/interactive-tools/stage-5/number/real-numbers/": {
    "related": [
      "/interactive-tools/stage-4/number/fraction-to-percentage/",
      "/interactive-tools/stage-4/number/fraction-bar-number-line/",
      "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/",
      "/interactive-tools/stage-4/number/rounding-decimals/",
      "/interactive-tools/stage-3/number/multiply-divide-by-ten/"
    ]
  },
  "/interactive-tools/stage-5/number/surds/": {
    "related": [
      "/interactive-tools/stage-5/algebra/expanding-brackets/",
      "/interactive-tools/stage-5/algebra/special-products/",
      "/interactive-tools/stage-4/algebra/number-groups/",
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-5/algebra/complete-the-square/"
    ]
  },
  "/interactive-tools/stage-5/number/simple-interest/": {
    "related": [
      "/interactive-tools/stage-4/number/fraction-to-percentage/",
      "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/stand-in/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/",
      "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/"
    ],
    "practise": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/",
        "kind": "quiz",
        "group": "Student game",
        "label": "Run the Stall: the student game",
        "small": "Build a stall, work out the chance, set the price; can be set as a task"
      }
    ],
    "teach": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/teacher-guide.html",
        "label": "Run the Stall: teacher guide",
        "small": "One page to print: the lesson, the levels, and what to listen for"
      }
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/at-least-one/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/",
      "/interactive-tools/stage-5/number/compound-interest/"
    ],
    "practise": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/",
        "kind": "quiz",
        "group": "Student game",
        "label": "Run the Stall: the student game",
        "small": "Build a stall, work out the chance, set the price; can be set as a task"
      }
    ],
    "teach": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/teacher-guide.html",
        "label": "Run the Stall: teacher guide",
        "small": "One page to print: the lesson, the levels, and what to listen for"
      }
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/does-it-remember/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/"
    ],
    "practise": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/",
        "kind": "quiz",
        "group": "Student game",
        "label": "Run the Stall: the student game",
        "small": "Build a stall, work out the chance, set the price; can be set as a task"
      }
    ],
    "teach": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/teacher-guide.html",
        "label": "Run the Stall: teacher guide",
        "small": "One page to print: the lesson, the levels, and what to listen for"
      }
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/two-shots/": {
    "related": [
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/",
      "/interactive-tools/stage-4/number/multiplying-fractions-area-model/",
      "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/"
    ],
    "practise": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/",
        "kind": "quiz",
        "group": "Student game",
        "label": "Run the Stall: the student game",
        "small": "Build a stall, work out the chance, set the price; can be set as a task"
      }
    ],
    "teach": [
      {
        "href": "/interactive-tools/stage-5/statistics-probability/run-the-stall/teacher-guide.html",
        "label": "Run the Stall: teacher guide",
        "small": "One page to print: the lesson, the levels, and what to listen for"
      }
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/battle-royale/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/coin-flip/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/coin-flip/",
      "/interactive-tools/stage-5/statistics-probability/battle-royale/",
      "/interactive-tools/stage-4/statistics-probability/bin-toss/",
      "/interactive-tools/stage-5/number/paying-over-time/",
      "/interactive-tools/stage-5/statistics-probability/venn-diagrams/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/says-who/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/does-it-remember/",
      "/interactive-tools/stage-5/statistics-probability/two-shots/",
      "/interactive-tools/stage-5/statistics-probability/stand-in/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/who-is-it/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/does-it-remember/",
      "/interactive-tools/stage-5/statistics-probability/at-least-one/",
      "/interactive-tools/stage-4/statistics-probability/bin-toss/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/this-that-or-both/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/at-least-one/",
      "/interactive-tools/stage-5/statistics-probability/does-it-remember/",
      "/interactive-tools/stage-4/statistics-probability/bin-toss/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/same-people-two-pictures/": {
    "related": [
      "/interactive-tools/stage-5/statistics-probability/at-least-one/",
      "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/",
      "/interactive-tools/stage-4/statistics-probability/what-kind-of-data/"
    ]
  },
  "/interactive-tools/stage-5/statistics-probability/venn-diagrams/": {
    "related": [
      "/interactive-tools/stage-4/number/factor-circles/",
      "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/",
      "/interactive-tools/stage-5/statistics-probability/at-least-one/",
      "/interactive-tools/stage-5/statistics-probability/financial-expectation-spinner/"
    ]
  }
};

window.MMT_MENU_TEXT = {
  "/interactive-tools/stage-3/number/build-a-million/": {
    "label": "Build a Million",
    "small": "Pull, cut and join paper to 1 billion; digit cards in houses"
  },
  "/interactive-tools/stage-3/number/build-a-million/?stage=2": {
    "label": "Build Ten Thousand",
    "small": "Stage 2: numbers to 100 000"
  },
  "/interactive-tools/stage-3/number/build-a-million/lesson-plan.html": {
    "label": "Hands-on lesson",
    "small": "One page, with millimetre paper to print"
  },
  "/worksheet-creators/stage-3/number/build-a-million.html": {
    "label": "Worksheet creator",
    "small": "Choose the tasks and how much is drawn, with answers"
  },
  "/online-quizzes/stage-3/number/build-a-million.html": {
    "label": "Build a Million",
    "small": "6 to 8 questions, many made on the board"
  },
  "/online-quizzes/stage-2/number/build-ten-thousand.html": {
    "label": "Build Ten Thousand",
    "small": "Stage 2: numbers to 100 000"
  },
  "/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/": {
    "label": "How Much of the Circle? Sectors and Joined Shapes",
    "small": "Squares on the radius, a sprinkler that turns, a slice opened out, and shapes joined to parts of circles"
  },
  "/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/pages.html": {
    "label": "Pages to print: Cover the Circle",
    "small": "Cut up squares to cover a circle, and open out a slice, with a student sheet, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/": {
    "label": "How Do You See It? Composite Shapes",
    "small": "Draw your own cuts, take a piece away, or move one: one shape has one area, however you see it"
  },
  "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/pages.html": {
    "label": "Pages to print: Seven Pieces",
    "small": "A tangram to cut out, with every area from whole centimetres; trace a shape and pass it on, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/": {
    "label": "How Big Is the Bit? Circumference and π",
    "small": "Roll it, pull a string round it and zoom in, use π both ways, and lift the string off"
  },
  "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/questions.html": {
    "label": "Circumference Questions",
    "small": "Find the number, test a number, and how many digits are enough: questions to check"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-circle/": {
    "label": "Can You Straighten a Circle? Area of a Circle",
    "small": "Pull the slices open, lay the rings flat, and paint it with radius squares"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-circle/questions.html": {
    "label": "Circle Area Questions",
    "small": "Slices, rings, and what happens when the radius changes: questions to check"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/": {
    "label": "Can You Make It a Rectangle? Area of a Parallelogram",
    "small": "Cut it anywhere, slide a piece across, lean it over, and put a rhombus in a box"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/questions.html": {
    "label": "Parallelogram Questions",
    "small": "Where to cut, the slanted side, strips, and a rhombus: questions to check"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/": {
    "label": "Is It Always Half? Area of a Triangle",
    "small": "Swing the corners in, swing a copy round any side, and slide the top along"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/questions.html": {
    "label": "Triangle Questions",
    "small": "What fraction is it, which copy, and a height outside: questions to check"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/": {
    "label": "How Wide Is It, on Average? Area of a Trapezium",
    "small": "Slide a line up it, swing the corners, swing a copy, and see all three ways at once"
  },
  "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/questions.html": {
    "label": "Trapezium Questions",
    "small": "The middle width, two of them, half the height, and which way: questions to check"
  },
  "/interactive-tools/stage-4/measurement-space/how-many-formulas/": {
    "label": "How Many Formulas Do You Need? Kites, Trapeziums and One Idea",
    "small": "A kite is half of its box. Slide the crossing, shrink the top, and find the one idea behind every formula"
  },
  "/interactive-tools/stage-4/measurement-space/how-many-formulas/pages.html": {
    "label": "Pages to print: One Fold, Two Cuts",
    "small": "Everyone cuts a different kite with the same area; four shapes that turn into rectangles, a sheet, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/": {
    "label": "Which Height Goes with It? Base, Height and Area",
    "small": "Lean a frame and a stack of paper. Any side can be the base, and each one has its own height. Which two lengths do you need?"
  },
  "/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/pages.html": {
    "label": "Pages to print: Push It, Slide It",
    "small": "A card frame, ten strips of paper and a true-size shape to measure; a grid, a sheet, exit slips and the answers"
  },
  "/worksheet-creators/stage-4/measurement-space/units-and-heights.html": {
    "label": "Units and Heights",
    "small": "Squares to fill, a unit and a reason, heights to draw with a set square, true-size shapes to measure"
  },
  "/worksheet-creators/stage-4/measurement-space/kites-and-composite-shapes.html": {
    "label": "Kites and Composite Shapes",
    "small": "Draw the box round a kite, draw your own cuts, here is the sum so draw the cut, jobs with a cost"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-shapes/composite-shapes.html": {
    "label": "Composite Shapes",
    "small": "Match a sum with a cut, find a length that isn't written, take a piece away, draw your own cuts"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-shapes/sectors-and-joined-shapes.html": {
    "label": "Sectors and Joined Shapes",
    "small": "What fraction of the circle, half of the arc × the radius, round tops, fields and wipers"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-shapes/area-mixed.html": {
    "label": "Area: Mixed",
    "small": "Two questions from each of the five area quizzes"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-shapes/units-of-area.html": {
    "label": "Units of Area",
    "small": "1 m² is 10 000 cm², hectares, about how big, and which unit to use and why"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-shapes/base-height-and-any-side.html": {
    "label": "Base, Height and Any Side",
    "small": "Slide a set square to find a height; any side can be the base; lengths you don't need"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-shapes/kites-rhombuses-and-trapeziums.html": {
    "label": "Kites, Rhombuses and Trapeziums",
    "small": "A kite is half of its box; a trapezium is its middle width × its height"
  },
  "/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/": {
    "label": "How Big Is a Hectare? Units of Area",
    "small": "Why 1 m² is 10 000 cm²: one row, then all of the rows. Which unit, and why? How many netball courts fit in a hectare?"
  },
  "/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/pages.html": {
    "label": "Pages to print: Our Square Metre",
    "small": "Make 1 m² from newspaper, fill the first row, and stand at the corners of a hectare; strips, a sheet, the game Closest, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/?tab=1&level=med&stage=3": {
    "label": "Fill a Hectare (Stage 3)",
    "small": "Fill a hectare with square metres, row by row, and then 1 km² with hectares"
  },
  "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/": {
    "label": "How Big Is the Square?",
    "small": "Square numbers are areas, square roots are sides, and squares that lean"
  },
  "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/pages.html": {
    "label": "Pages to print: which squares can you make?",
    "small": "1 cm dot paper, a hunt, squares that lean, two into one, and the answers"
  },
  "/online-quizzes/stage-4/statistics-probability/chance-experiments/sample-space-and-chance.html": {
    "label": "Sample Space and Chance",
    "small": "Who is in, out of everyone, and from impossible to certain"
  },
  "/online-quizzes/stage-4/statistics-probability/chance-experiments/sharing-out-1.html": {
    "label": "Sharing Out 1",
    "small": "Which bag, the missing chance, and tables that can’t be right"
  },
  "/online-quizzes/stage-4/statistics-probability/chance-experiments/complementary-events.html": {
    "label": "Complementary Events",
    "small": "Everyone else: name it, find it, and 1 take away the chance"
  },
  "/online-quizzes/stage-4/statistics-probability/chance-experiments/expected-and-observed.html": {
    "label": "Expected and Observed",
    "small": "What we expect, what we got, fair or biased, and random numbers"
  },
  "/online-quizzes/stage-4/statistics-probability/chance-experiments/mixed.html": {
    "label": "Mixed",
    "small": "The whole outcome, with some that use two ideas"
  },
  "/worksheet-creators/stage-4/statistics-probability/chance-and-complements.html": {
    "label": "Chance and Complements",
    "small": "Printable: count, compare, share out 1, and everyone else; a class game to print"
  },
  "/worksheet-creators/stage-4/statistics-probability/expected-and-observed.html": {
    "label": "Expected and Observed",
    "small": "Printable: what we expect, what we got, and sheets for your own experiments"
  },
  "/interactive-tools/stage-4/statistics-probability/fair-day/": {
    "label": "Fair Day",
    "small": "Design a stall, predict the winners, then run it for the class"
  },
  "/interactive-tools/stage-4/statistics-probability/fair-day/pages.html": {
    "label": "Two lessons, and pages to print",
    "small": "Planner, results sheet, fair pass, sign, wheels, tickets"
  },
  "/interactive-tools/stage-4/statistics-probability/bin-toss/lesson-plan.html": {
    "label": "Lesson plan: two days",
    "small": "Day 1: find the chance, set the price. Day 2: play for the money"
  },
  "/interactive-tools/stage-4/statistics-probability/count-it-or-try-it/": {
    "label": "Count It or Try It?",
    "small": "Expected: count the outcomes. Observed: try it, a lot of times"
  },
  "/interactive-tools/stage-4/statistics-probability/count-it-or-try-it/sheets.html": {
    "label": "Pages to print: cup drop, loaded die, our machine",
    "small": "Three sheets, two paper dice to fold, how to run it, and the answers"
  },
  "/interactive-tools/stage-4/statistics-probability/everyone-else/": {
    "label": "Everyone Else",
    "small": "An event and its complement share 1, and nobody is left out"
  },
  "/interactive-tools/stage-4/statistics-probability/everyone-else/pairs.html": {
    "label": "Pages to print: pairs that make 1",
    "small": "24 cards to match, four events drawn five ways, a sheet, and the answers"
  },
  "/interactive-tools/stage-4/statistics-probability/which-bag/": {
    "label": "Which Bag?",
    "small": "More reds isn’t always a better chance, and all the chances share 1"
  },
  "/interactive-tools/stage-4/statistics-probability/which-bag/bags.html": {
    "label": "Pages to print: bags, wheels and tables",
    "small": "20 draws from real bags, a wheel that rolls out, ten tables to sort, and the answers"
  },
  "/interactive-tools/stage-4/statistics-probability/are-you-in/": {
    "label": "Are You In?",
    "small": "The class is the sample space: who is in, out of everyone"
  },
  "/interactive-tools/stage-4/statistics-probability/are-you-in/cards.html": {
    "label": "Cards for the whole class",
    "small": "Number cards, string cards, how to play, and the answers for your class"
  },
  "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/venn-diagrams-and-sets.html": {
    "label": "Venn Diagrams and Sets",
    "small": "Regions, rules, ∩ and ∪, and the picture that is always true"
  },
  "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/two-way-tables.html": {
    "label": "Two-way Tables",
    "small": "Read it, fill in the gaps, and change it into a Venn diagram"
  },
  "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/and-or-not.html": {
    "label": "And, Or, Not",
    "small": "The little words, mutually exclusive, and who was counted twice"
  },
  "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/given-that.html": {
    "label": "Given That",
    "small": "Only these count now: conditions, claims, and the other way round"
  },
  "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/mixed.html": {
    "label": "Mixed",
    "small": "The whole outcome, with choosing the picture and some algebra"
  },
  "/worksheet-creators/stage-5/statistics-probability/venn-diagrams-and-two-way-tables.html": {
    "label": "Venn Diagrams and Two-way Tables",
    "small": "Printable: sort, read, fill in and convert; and, or, not; the answers are drawn"
  },
  "/worksheet-creators/stage-5/statistics-probability/conditions-and-claims.html": {
    "label": "Conditions and Claims",
    "small": "Printable: given, turned round, and claims to judge, mend and explain in sentences"
  },
  "/interactive-tools/stage-5/statistics-probability/says-who/": {
    "label": "Says Who?",
    "small": "Claims about chance: valid, not valid or can’t tell?"
  },
  "/online-quizzes/stage-4/number/integers/size-and-order.html": {
    "label": "Size and Order",
    "small": "Which side of zero, how far, which is greater, clues"
  },
  "/online-quizzes/stage-4/number/integers/signs-and-stories.html": {
    "label": "Signs and Stories",
    "small": "What each sign is doing, add and subtract, write the row"
  },
  "/online-quizzes/stage-4/number/integers/multiplying-and-dividing.html": {
    "label": "Multiplying and Dividing",
    "small": "Groups, the opposite of groups, the sign and then the size"
  },
  "/online-quizzes/stage-4/number/order-of-operations-in-words.html": {
    "label": "Order of Operations: Say What You See",
    "small": "Match pictures, words and number sentences, find the amounts first, stories, and who is right"
  },
  "/online-quizzes/stage-4/number/integers/order-of-operations.html": {
    "label": "Order of Operations",
    "small": "What comes first, brackets to put in, fraction bars"
  },
  "/online-quizzes/stage-4/number/integers/mixed.html": {
    "label": "Integers: Mixed",
    "small": "The whole outcome, with substitution, the number plane and money"
  },
  "/worksheet-creators/stage-4/number/integers-size-order-and-stories.html": {
    "label": "Integers: Size, Order and Stories",
    "small": "Number lines, zero pairs, stories, and a strip to fold at zero"
  },
  "/worksheet-creators/stage-4/number/multiplying-and-dividing-integers.html": {
    "label": "Multiplying and Dividing Integers",
    "small": "Groups, signs, rates, brackets, fraction bars and one row for a story"
  },
  "/interactive-tools/stage-5/statistics-probability/who-is-it/": {
    "label": "Who Is It?",
    "small": "Given: only these count now, so the chance changes"
  },
  "/interactive-tools/stage-5/statistics-probability/this-that-or-both/": {
    "label": "This, That or Both?",
    "small": "And, or, not: paint the words, then find who was counted twice"
  },
  "/interactive-tools/stage-5/statistics-probability/same-people-two-pictures/": {
    "label": "Same People, Two Pictures",
    "small": "Turn a Venn diagram into a two-way table, then fill one in from the fewest clues"
  },
  "/interactive-tools/stage-5/statistics-probability/venn-diagrams/": {
    "label": "Venn Diagrams: Guess My Rules",
    "small": "Find the two secret rules, then choose the picture that is always true"
  },
  "/online-quizzes/stage-5/statistics-probability/multistage-probability/every-outcome.html": {
    "label": "Every Outcome",
    "small": "List every outcome, tap the ones that win, and see what changes when one is kept"
  },
  "/online-quizzes/stage-5/statistics-probability/multistage-probability/a-share-of-a-share.html": {
    "label": "A Share of a Share",
    "small": "Trees, areas, put it back or keep it, and why the chance of both is a product"
  },
  "/online-quizzes/stage-5/statistics-probability/multistage-probability/at-least-one.html": {
    "label": "At Least One",
    "small": "Who is left? Take none away from one, and how many goes are enough"
  },
  "/online-quizzes/stage-5/statistics-probability/multistage-probability/simulations.html": {
    "label": "Simulations",
    "small": "A stand-in, one go, random digits, and how far to trust the result"
  },
  "/online-quizzes/stage-5/statistics-probability/multistage-probability/mixed.html": {
    "label": "Mixed",
    "small": "Every outcome, trees, at least one and simulations, with area, money and algebra"
  },
  "/worksheet-creators/stage-5/statistics-probability/multistage-experiments.html": {
    "label": "Multistage Experiments",
    "small": "Printable: lists, grids, trees, put back or keep, at least one, with an answer key"
  },
  "/worksheet-creators/stage-5/statistics-probability/plan-run-and-judge-a-simulation.html": {
    "label": "Plan, Run and Judge a Simulation",
    "small": "Printable: choose a stand-in, plan it, run it, judge it; spinners to cut out"
  },
  "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/triangles.html": {
    "label": "Triangles",
    "small": "Read the marks, two names, what can be made"
  },
  "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/quadrilaterals.html": {
    "label": "Quadrilaterals",
    "small": "Properties, marks, clues, more than one name"
  },
  "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/find-it-and-say-why.html": {
    "label": "Find It and Say Why",
    "small": "An angle or a side, and the reason for it"
  },
  "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/mixed.html": {
    "label": "Triangles and Quadrilaterals: Mixed",
    "small": "The whole outcome, with perimeter and the number plane"
  },
  "/worksheet-creators/stage-4/measurement-space/triangles-and-quadrilaterals.html": {
    "label": "Triangles and Quadrilaterals",
    "small": "Marks, dots, properties, and shapes to cut out and fold"
  },
  "/worksheet-creators/stage-4/measurement-space/angles-and-sides-with-reasons.html": {
    "label": "Angles and Sides with Reasons",
    "small": "A size and the reason for it, one to three steps"
  },
  "/interactive-tools/stage-5/statistics-probability/stand-in/": {
    "label": "Stand-In: Design a Simulation",
    "small": "Find a stand-in, choose one go, then decide how many are enough"
  },
  "/interactive-tools/stage-5/statistics-probability/at-least-one/": {
    "label": "At Least One: Who Is Left?",
    "small": "Follow the people with no win yet, and take them from everyone"
  },
  "/online-quizzes/stage-4/number/percentages/parts-and-percentages.html": {
    "label": "Parts and Percentages",
    "small": "What is 100%? Part of an amount, one amount out of another"
  },
  "/online-quizzes/stage-4/number/percentages/up-down-and-back-to-the-start.html": {
    "label": "Up, Down and Back to the Start",
    "small": "Increase, decrease, × 1.2, two changes, the amount before"
  },
  "/online-quizzes/stage-4/number/percentages/gst-profit-and-loss.html": {
    "label": "GST, Profit and Loss",
    "small": "Add GST, take it out of a price, cost or selling price"
  },
  "/online-quizzes/stage-4/number/percentages/mixed.html": {
    "label": "Fractions, Decimals and Percentages: Mixed",
    "small": "The whole outcome, with chance, graphs and area"
  },
  "/worksheet-creators/stage-4/number/working-with-percentages.html": {
    "label": "Working with Percentages",
    "small": "Bars, tables, receipts, and a percentage fan to cut out"
  },
  "/interactive-tools/stage-5/statistics-probability/does-it-remember/": {
    "label": "Does It Remember? Put It Back or Keep It",
    "small": "With and without replacement: when the first go changes the second, and when it doesn't"
  },
  "/interactive-tools/stage-5/statistics-probability/two-shots/": {
    "label": "Two Shots: Both, One or None",
    "small": "A share of a share: why chances multiply, with a price battle and your class's own results"
  },
  "/online-quizzes/stage-4/number/fractions-and-decimals/compare-and-order.html": {
    "label": "Compare and Order",
    "small": "Same amount, which is bigger and why, in order on a line"
  },
  "/online-quizzes/stage-4/number/fractions-and-decimals/mixed-numbers-and-from-a-whole.html": {
    "label": "Mixed Numbers and From a Whole",
    "small": "+ and − with mixed numbers, 3 − 1 2/5, missing numbers"
  },
  "/online-quizzes/stage-4/number/fractions-and-decimals/multiply-and-divide.html": {
    "label": "Multiply and Divide",
    "small": "More or less, a rectangle’s area, how many fit, estimates"
  },
  "/online-quizzes/stage-4/number/fractions-and-decimals/mixed.html": {
    "label": "Mixed",
    "small": "All three, with exact or about, equations, chance and area"
  },
  "/online-quizzes/stage-4/number/multiplying-fractions.html": {
    "label": "Multiplying Fractions: The Area Model",
    "small": "Shade a part of a part, name the pieces, and why the tops and bottoms are multiplied"
  },
  "/worksheet-creators/stage-4/number/comparing-fractions-and-decimals.html": {
    "label": "Comparing and Ordering Fractions and Decimals",
    "small": "Same amount, which is bigger, in order, strips to cut out"
  },
  "/worksheet-creators/stage-4/number/operating-with-fractions-and-decimals.html": {
    "label": "Operating with Mixed Numbers, Fractions and Decimals",
    "small": "+ − × ÷ with bars and squares, pieces to cut out"
  },
  "/worksheet-creators/stage-4/number/operating-with-fractions-and-decimals.html?types=A,B,C,D,E,F": {
    "label": "Mixed Numbers and From a Whole",
    "small": "Add, take away, count up, missing numbers"
  },
  "/worksheet-creators/stage-4/number/operating-with-fractions-and-decimals.html?types=G,H,I,J,K,L": {
    "label": "Multiply and Divide",
    "small": "More or less, squares, how many fit, estimate"
  },
  "/worksheet-creators/stage-4/number/comparing-fractions-and-decimals.html?types=I,J": {
    "label": "Exact or About?",
    "small": "Decimals that stop or go on, what the job needs"
  },
  "/online-quizzes/stage-5/ratios-rates/rates-of-change/how-is-it-changing.html": {
    "label": "How Is It Changing?",
    "small": "Which way does it go, and what do its steps do? Name the change, and tell the story of a trip"
  },
  "/online-quizzes/stage-5/ratios-rates/rates-of-change/draw-the-change.html": {
    "label": "Draw the Change",
    "small": "Plan a graph from its words, then drag it into place: start, direction, and where it is steepest"
  },
  "/online-quizzes/stage-5/ratios-rates/rates-of-change/mixed.html": {
    "label": "Variation and Rates of Change: Mixed",
    "small": "Both topics: variation, conversion graphs, rates of change, and questions that need two ideas"
  },
  "/worksheet-creators/stage-5/ratios-rates/rates-of-change.html": {
    "label": "Rates of Change",
    "small": "Printable: name the change, trips, draw it from words, containers, 10 km/h more, with an answer key"
  },
  "/online-quizzes/stage-5/measurement-space/networks/vertices-edges-and-degree.html": {
    "label": "Vertices, Edges and Degree",
    "small": "Count edge ends, draw a network, are two drawings the same?"
  },
  "/online-quizzes/stage-5/measurement-space/networks/trails-and-bridges.html": {
    "label": "Trails and Bridges",
    "small": "Name a walk, make one, every edge once, Königsberg"
  },
  "/online-quizzes/stage-5/measurement-space/networks/planar-graphs-and-eulers-formula.html": {
    "label": "Planar Graphs and Euler’s Formula",
    "small": "Untangle it, count faces, v − e + f = 2, the three houses"
  },
  "/online-quizzes/stage-5/measurement-space/networks/mixed.html": {
    "label": "Mixed",
    "small": "All three, with probability, means, equations and rates"
  },
  "/worksheet-creators/stage-5/measurement-space/networks-trails-and-bridges.html": {
    "label": "Networks, Trails and Bridges",
    "small": "Degrees, maps, same or not, name a walk, every edge once"
  },
  "/worksheet-creators/stage-5/measurement-space/planar-graphs-and-eulers-formula.html": {
    "label": "Planar Graphs and Euler’s Formula",
    "small": "Untangle, count faces, use v − e + f = 2, prove the three houses"
  },
  "/worksheet-creators/stage-5/measurement-space/networks-trails-and-bridges.html?types=A,B,C,D,E,F": {
    "label": "Networks and Degrees",
    "small": "What stands for what, degrees, maps, same or not"
  },
  "/worksheet-creators/stage-5/measurement-space/networks-trails-and-bridges.html?types=G,H,I,J,K,L,M": {
    "label": "Trails and Bridges",
    "small": "Connected, name a walk, every edge once, Königsberg"
  },
  "/interactive-tools/stage-5/algebra/how-is-it-changing/": {
    "label": "How Is It Changing? Rates of Change",
    "small": "Up or down, and what do the steps do? Name it, take a trip, draw it from words (Path)"
  },
  "/interactive-tools/stage-5/algebra/how-is-it-changing/lesson-plan.html": {
    "label": "Pour, Measure, Plot",
    "small": "A 55-minute practical lesson: fill four containers, draw the graphs, then match them"
  },
  "/online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/conversion-graphs.html": {
    "label": "Conversion Graphs",
    "small": "Read one both ways, draw one from a single fact, and go past its edge"
  },
  "/interactive-tools/stage-5/algebra/one-line-two-units/": {
    "label": "One Line, Two Units: Conversion Graphs",
    "small": "One fact draws the graph; read it both ways, past the edge, and check that it starts at zero (Path)"
  },
  "/online-quizzes/stage-5/algebra/logarithms/what-power.html": {
    "label": "What Power?",
    "small": "A logarithm is a power: count the steps from 1"
  },
  "/online-quizzes/stage-5/algebra/logarithms/laws.html": {
    "label": "Laws",
    "small": "Adding steps multiplies: join, pull apart, check a claim"
  },
  "/online-quizzes/stage-5/algebra/logarithms/graphs-equations-and-scales.html": {
    "label": "Graphs, Equations and Scales",
    "small": "Swap x and y, solve 2ˣ = 20, earthquakes and sound"
  },
  "/online-quizzes/stage-5/algebra/logarithms/mixed.html": {
    "label": "Mixed",
    "small": "All three, with surds, index laws and compound interest"
  },
  "/worksheet-creators/stage-5/algebra/logarithms-meaning-graphs-and-scales.html": {
    "label": "Logarithms: Meaning, Graphs and Scales",
    "small": "Count steps, both ways, find x, estimate, graphs, scales"
  },
  "/worksheet-creators/stage-5/algebra/logarithms-laws-and-equations.html": {
    "label": "Logarithms: Laws and Equations",
    "small": "The laws, p and q, solving, and a paper slide rule"
  },
  "/worksheet-creators/stage-5/algebra/logarithms-meaning-graphs-and-scales.html?types=A,B,C,D,E,F,G,H,I": {
    "label": "Meaning and Graphs",
    "small": "Count steps, both ways, find x, estimate, plot the graph"
  },
  "/worksheet-creators/stage-5/algebra/logarithms-meaning-graphs-and-scales.html?types=J": {
    "label": "Scales",
    "small": "Earthquakes, sound and pH"
  },
  "/online-quizzes/stage-5/algebra/non-linear-path/exponentials-and-hyperbolas.html": {
    "label": "Exponentials and Hyperbolas",
    "small": "Asymptotes, intercepts, how each curve has moved, and curves to draw"
  },
  "/online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/direct-inverse-or-neither.html": {
    "label": "Direct, Inverse or Neither?",
    "small": "Double one: what happens to the other? Tables, graphs, and stories that are neither"
  },
  "/online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/find-k-then-use-it.html": {
    "label": "Find k, Then Use It",
    "small": "One pair of values gives k: solve problems, write the equation, make the graph"
  },
  "/worksheet-creators/stage-5/algebra/exponentials-and-hyperbolas.html": {
    "label": "Exponentials and Hyperbolas",
    "small": "Printable: asymptotes first, curves to draw, equations from graphs, stories, with an answer key"
  },
  "/worksheet-creators/stage-5/ratios-rates/direct-and-inverse-variation.html": {
    "label": "Direct and Inverse Variation",
    "small": "Printable: test a table, find k, draw the graph, conversion graphs, work backwards, with an answer key"
  },
  "/online-quizzes/stage-5/algebra/non-linear-path/sketch-a-parabola.html": {
    "label": "Sketch a Parabola",
    "small": "The points that matter, what each form shows, and a sketch through the points you place"
  },
  "/online-quizzes/stage-5/algebra/non-linear-path/circles-and-other-curves.html": {
    "label": "Circles and Other Curves",
    "small": "Centre and radius, complete the square twice, odd and even powers, which graph is it?"
  },
  "/online-quizzes/stage-5/algebra/non-linear-path/lines-meet-curves.html": {
    "label": "Lines Meet Curves",
    "small": "How many times do they meet? Then where: parabolas, circles and hyperbolas"
  },
  "/online-quizzes/stage-5/algebra/non-linear-path/mixed.html": {
    "label": "Non-linear Path: Mixed",
    "small": "Parabolas, circles, powers and meetings mixed, and questions that need two ideas at once"
  },
  "/worksheet-creators/stage-5/algebra/parabolas-from-equations.html": {
    "label": "Parabolas from Their Equations",
    "small": "Printable: x-intercepts, the axis, the vertex, a sketch on a grid, how many x-intercepts, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/circles-and-other-curves.html": {
    "label": "Circles and Other Curves",
    "small": "Printable: circles to draw with compasses, their equations, powers, and a line with a curve, with an answer key"
  },
  "/interactive-tools/stage-5/algebra/does-it-fit/": {
    "label": "Does It Fit? Circles, Powers and Crossings",
    "small": "An equation is a test: circles, odd and even powers, which equation, and where a line meets a curve (Path)"
  },
  "/online-quizzes/stage-5/algebra/polynomials/parts-and-operations.html": {
    "label": "Parts and Operations",
    "small": "Polynomial or not, the parts, P(3), add, take away, multiply"
  },
  "/online-quizzes/stage-5/algebra/polynomials/division.html": {
    "label": "Division",
    "small": "The grid or long division, and what is left over"
  },
  "/online-quizzes/stage-5/algebra/polynomials/factors-and-zeroes.html": {
    "label": "Factors and Zeroes",
    "small": "The remainder and factor theorems, and solving P(x) = 0"
  },
  "/online-quizzes/stage-5/algebra/polynomials/polynomial-graphs.html": {
    "label": "Graphs",
    "small": "Zeroes, signs, ends, and a sketch marked feature by feature"
  },
  "/online-quizzes/stage-5/algebra/polynomials/mixed.html": {
    "label": "Mixed",
    "small": "All four, with area, volume, powers of 11 and where graphs meet"
  },
  "/worksheet-creators/stage-5/algebra/polynomials-operations-and-division.html": {
    "label": "Polynomials: Operations and Division",
    "small": "Parts, P(3), columns, grids, long division, a dice game"
  },
  "/worksheet-creators/stage-5/algebra/polynomials-factors-and-graphs.html": {
    "label": "Polynomials: Factors, Zeroes and Graphs",
    "small": "The two theorems, solving, sign strips, sketching, a box from A4"
  },
  "/worksheet-creators/stage-5/algebra/polynomials-operations-and-division.html?types=A,B,C,D,E": {
    "label": "Parts and Operations",
    "small": "Polynomial or not, the parts, P(3), columns and grids"
  },
  "/worksheet-creators/stage-5/algebra/polynomials-operations-and-division.html?types=F,G,I,J": {
    "label": "Division",
    "small": "Numbers first, then the grid"
  },
  "/worksheet-creators/stage-5/algebra/polynomials-factors-and-graphs.html?types=A,B,C,D": {
    "label": "Factors and Zeroes",
    "small": "The two theorems, factorise, solve"
  },
  "/worksheet-creators/stage-5/algebra/polynomials-factors-and-graphs.html?types=E,F,G,H,I,J,K": {
    "label": "Graphs of Polynomials",
    "small": "Signs, ends, sketches, equations"
  },
  "/interactive-tools/stage-5/algebra/read-it-sketch-it/": {
    "label": "Read It, Sketch It: Parabolas",
    "small": "Two lines multiplied, the axis, the vertex, and a sketch from any form (Path)"
  },
  "/online-quizzes/stage-5/algebra/linear-path/formulas-on-the-plane.html": {
    "label": "Formulas on the Plane",
    "small": "Gradient, midpoint and distance with x₁, y₁, x₂ and y₂, and where each formula comes from"
  },
  "/online-quizzes/stage-5/algebra/linear-path/any-form.html": {
    "label": "Equations of Lines: Any Form",
    "small": "From a point, from two points, every form, both intercepts, and draw it"
  },
  "/online-quizzes/stage-5/algebra/linear-path/shapes-and-proofs.html": {
    "label": "Shapes and Proofs on the Plane",
    "small": "Parallel or perpendicular and why, what a shape really is, a missing corner, points in line"
  },
  "/online-quizzes/stage-5/algebra/linear-path/moves-and-symmetry.html": {
    "label": "Moves and Symmetry",
    "small": "Put the image where it lands, find P′, name the move, and symmetry in shapes and graphs"
  },
  "/online-quizzes/stage-5/algebra/linear-path/mixed.html": {
    "label": "Linear Path: Mixed",
    "small": "Formulas, lines, proofs and moves mixed, and questions that need two ideas at once"
  },
  "/worksheet-creators/stage-5/algebra/equations-of-lines.html": {
    "label": "Equations of Lines",
    "small": "Printable: from any point, two points, every form, both intercepts, parallel and perpendicular, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/shapes-on-the-plane.html": {
    "label": "Shapes on the Plane",
    "small": "Printable: the formulas, what a shape really is, plan a proof, missing corners, points in line, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/moves-and-symmetry.html": {
    "label": "Moves and Symmetry",
    "small": "Printable: slide, flip, turn, name the move, symmetry of shapes and graphs, and a flag to cut out, with an answer key"
  },
  "/interactive-tools/stage-5/algebra/slide-flip-turn/": {
    "label": "Slide, Flip, Turn: Moves and Symmetry",
    "small": "Tracing paper on the plane: translations, reflections, rotations, and what they leave the same (Path)"
  },
  "/interactive-tools/stage-5/algebra/slide-flip-turn/?tab=1&stage=3": {
    "label": "Slide, Flip, Turn (Stage 3)",
    "small": "Squares and no coordinates: moves, symmetry, cut and rearrange"
  },
  "/interactive-tools/stage-5/algebra/slide-flip-turn/tracing-paper.html": {
    "label": "Pages for tracing paper",
    "small": "Print: make each move by hand first, with teacher notes and answers"
  },
  "/interactive-tools/stage-5/algebra/slide-flip-turn/tracing-paper.html?stage=3": {
    "label": "Pages for tracing paper (Stage 3)",
    "small": "Print: slide, flip and turn on squares, fold and turn, cut and rearrange"
  },
  "/online-quizzes/stage-5/algebra/functions/one-in-one-out.html": {
    "label": "One In, One Out",
    "small": "Arrows, the vertical line test, f(3), domain and range"
  },
  "/online-quizzes/stage-5/algebra/functions/moving-graphs.html": {
    "label": "Moving Graphs",
    "small": "Drag a graph to f(x) + c, f(x − b), kf(x) and f(ax)"
  },
  "/online-quizzes/stage-5/algebra/functions/regions.html": {
    "label": "Regions",
    "small": "Test a point, solid or dashed, shade the side"
  },
  "/online-quizzes/stage-5/algebra/functions/mixed.html": {
    "label": "Mixed",
    "small": "All three, with gradients, parabolas, index laws and interest"
  },
  "/worksheet-creators/stage-5/algebra/functions-domain-and-range.html": {
    "label": "Functions, Domain and Range",
    "small": "Arrows, f(x), domain and range, functions in a story"
  },
  "/worksheet-creators/stage-5/algebra/moving-graphs-and-regions.html": {
    "label": "Moving Graphs and Regions",
    "small": "Draw the new graph over the first one; shade a region"
  },
  "/worksheet-creators/stage-5/algebra/functions-domain-and-range.html?types=G,H,I,J": {
    "label": "Domain and Range",
    "small": "The four sections on domain and range"
  },
  "/worksheet-creators/stage-5/algebra/moving-graphs-and-regions.html?types=A,B,C,D,E,F,G": {
    "label": "Moving Graphs",
    "small": "Draw the new graph over the first one"
  },
  "/worksheet-creators/stage-5/algebra/moving-graphs-and-regions.html?types=H,I,J,K,L": {
    "label": "Regions",
    "small": "Test the points, shade a region, a story"
  },
  "/interactive-tools/stage-5/algebra/is-it-really/": {
    "label": "Is It Really? Shapes on the Plane",
    "small": "What would you check, and is it enough? Quadrilaterals, missing corners, points in line, equally far (Path)"
  },
  "/interactive-tools/stage-5/algebra/any-point-any-form/": {
    "label": "Any Point, Any Form: Equations of Lines",
    "small": "From any point, from two points, general form, and parallel or perpendicular (Path)"
  },
  "/interactive-tools/stage-5/algebra/same-graph-different-story/": {
    "label": "Same Graph, Different Story",
    "small": "Five relationships that turn up in every subject: what stays the same?"
  },
  "/interactive-tools/stage-5/algebra/same-graph-different-story/?tab=1&kind=start": {
    "label": "A start and a step",
    "small": "Opens on a line with three stories: MA5-LIN-C-02"
  },
  "/interactive-tools/stage-5/algebra/same-graph-different-story/?tab=2": {
    "label": "One story, two graphs",
    "small": "Opens on that tab: MA5-NLI-C-01"
  },
  "/interactive-tools/stage-5/algebra/same-graph-different-story/?tab=4": {
    "label": "Direct and inverse variation",
    "small": "Test every pair, find k, use it: MA5-RAT-P-01"
  },
  "/interactive-tools/stage-5/algebra/same-graph-different-story/subject-cards.html": {
    "label": "Cards for Science and Geography",
    "small": "One A4 page for each faculty, and a blank one for any other"
  },
  "/online-quizzes/stage-4/statistics-probability/analysing-data/whats-typical.html": {
    "label": "What's Typical?",
    "small": "Mean, median, mode and range; build data that fit the clues"
  },
  "/online-quizzes/stage-4/statistics-probability/analysing-data/what-moves.html": {
    "label": "What Moves?",
    "small": "Outliers, clusters and gaps; up, down or the same?"
  },
  "/online-quizzes/stage-4/statistics-probability/analysing-data/what-can-we-conclude.html": {
    "label": "What Can We Conclude?",
    "small": "Shape, comparing two, census or sample, and a decision"
  },
  "/online-quizzes/stage-4/statistics-probability/analysing-data/mixed.html": {
    "label": "Mixed",
    "small": "The four measures, what moves them, and what we can conclude"
  },
  "/worksheet-creators/stage-4/statistics-probability/mean-median-mode-and-range.html": {
    "label": "Mean, Median, Mode and Range",
    "small": "Find them, draw data that fit clues, find the mistake"
  },
  "/worksheet-creators/stage-4/statistics-probability/outliers-shape-and-conclusions.html": {
    "label": "Outliers, Shape and Conclusions",
    "small": "What moves, which measure, what shape, and a class sampling activity"
  },
  "/online-quizzes/stage-5/algebra/non-linear-relationships/which-relationship.html": {
    "label": "Which Relationship?",
    "small": "Linear, quadratic or exponential, and the reason for it"
  },
  "/online-quizzes/stage-5/algebra/non-linear-relationships/exponential-graphs.html": {
    "label": "Exponential Graphs",
    "small": "y = aˣ: read it, make it by dragging, plot it, doubling times and half-lives"
  },
  "/online-quizzes/stage-5/algebra/non-linear-relationships/parabolas.html": {
    "label": "Parabolas",
    "small": "Lift it, stretch it, flip it, make it by dragging, and use it"
  },
  "/online-quizzes/stage-5/algebra/non-linear-relationships/outbreak-missions.html": {
    "label": "Outbreak Missions",
    "small": "Zombies and a viral video: who is ahead, work backwards, make a plan that works"
  },
  "/online-quizzes/stage-5/algebra/non-linear-relationships/mixed.html": {
    "label": "Non-Linear Relationships Mixed",
    "small": "All of it mixed, with compound interest, areas and chance seen again"
  },
  "/worksheet-creators/stage-5/algebra/which-relationship.html": {
    "label": "Which Relationship?",
    "small": "Printable: what stays the same? Lists, patterns, stories, graphs, equations and an outbreak, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/parabolas-and-exponentials.html": {
    "label": "Parabolas and Exponentials",
    "small": "Printable: plot them, move them, read them, use them, and fold one from paper, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/which-relationship.html?types=K,L,M": {
    "label": "Which Relationship?: an outbreak",
    "small": "Printable: colour the town, roll an outbreak with two dice, does it keep up? With an answer key"
  },
  "/worksheet-creators/stage-5/algebra/which-relationship.html?types=H,I": {
    "label": "Which Relationship?: money",
    "small": "Printable: two deals, and a percentage every year, with an answer key"
  },
  "/interactive-tools/stage-5/algebra/outbreak/": {
    "label": "Outbreak: Three Ways to Spread",
    "small": "Three towns, one zombie each: linear, quadratic and exponential on one graph, and why it has to bend"
  },
  "/interactive-tools/stage-5/algebra/outbreak/?tab=2": {
    "label": "Find the rule",
    "small": "Opens on that tab: MA5-NLI-C-01"
  },
  "/interactive-tools/stage-5/algebra/outbreak/?tab=4": {
    "label": "Slow it down",
    "small": "Opens on y = aˣ: a smaller multiplier, doubling time, less than 1, MA5-NLI-C-02"
  },
  "/interactive-tools/stage-5/algebra/outbreak/lesson-plan.html": {
    "label": "A Class Stands Up",
    "small": "A 55-minute lesson to share with Science, with a student sheet and pick cards for your class size"
  },
  "/interactive-tools/stage-5/algebra/add-the-steps/": {
    "label": "Add the Steps: Log Laws, Equations and Scales",
    "small": "Slide two rulers to find the laws, then solve equations and read earthquake, sound and pH scales"
  },
  "/interactive-tools/stage-5/measurement-space/untangle-it/": {
    "label": "Untangle It: Planar Graphs and Euler’s Formula",
    "small": "Get rid of the crossings, paint the faces, and see why v − e + f is always 2"
  },
  "/interactive-tools/stage-5/measurement-space/every-bridge-once/": {
    "label": "Every Bridge Once: Trails, Circuits and Königsberg",
    "small": "Trace it, count the odd vertices, and say why the seven bridges can’t be done"
  },
  "/interactive-tools/stage-5/measurement-space/every-bridge-once/lesson-plan.html": {
    "label": "Walk the Bridges",
    "small": "A 50-minute lesson in chalk or masking tape, with a recording sheet for each group"
  },
  "/interactive-tools/stage-5/measurement-space/only-the-joins-matter/": {
    "label": "Only the Joins Matter: Networks",
    "small": "Turn a map into a network, count degrees, and drag the dots to see if two are the same"
  },
  "/interactive-tools/stage-5/algebra/what-power/": {
    "label": "What Power? Logarithms and Their Graphs",
    "small": "A ruler where every step multiplies: count the steps, say it both ways, zoom in, then flip the graph"
  },
  "/interactive-tools/stage-5/algebra/cross-touch-bend/": {
    "label": "Cross, Touch, Bend: Graphs of Polynomials",
    "small": "Zeroes, signs and ends from the factors; sketch it, check it, then see which zeroes move"
  },
  "/interactive-tools/stage-5/algebra/whats-left-over/": {
    "label": "What’s Left Over? Division, Remainders and Factors",
    "small": "Fill the grid to divide, make a side 0 to find the remainder, test for factors, find every zero"
  },
  "/interactive-tools/stage-5/algebra/any-number-for-ten/": {
    "label": "Any Number for Ten: Polynomials",
    "small": "Place value with x for ten: what counts, the parts, P(3), add, take away, multiply"
  },
  "/interactive-tools/stage-5/algebra/which-side/": {
    "label": "Which Side? Inequalities and Regions",
    "small": "ax + by > c: test every point, the edge, and which side to shade"
  },
  "/interactive-tools/stage-5/algebra/move-the-graph/": {
    "label": "Move the Graph: Transformations",
    "small": "y = f(x) + c, f(x − b), kf(x) and f(ax), from two drones to any graph"
  },
  "/interactive-tools/stage-5/algebra/one-in-one-out/": {
    "label": "One In, One Out: Functions, Domain and Range",
    "small": "Two sets, the vertical line test, f(x), domain and range as shadows, and in context"
  },
  "/interactive-tools/stage-5/algebra/one-in-one-out/?tab=4": {
    "label": "Shadows: Domain and Range",
    "small": "Opens on that tab: the shadows of a graph on the two axes, MA5-FNC-P-01"
  },
  "/interactive-tools/stage-5/algebra/growing-steps/": {
    "label": "Growing Steps: Quadratics and Parabolas",
    "small": "The steps grow by the same amount: square tiles, both sides of the vertex, y = kx² + c, brakes and bridges"
  },
  "/interactive-tools/stage-5/algebra/growing-steps/?tab=3": {
    "label": "Stretch and flip, Lift it",
    "small": "Opens on y = kx²: what k and c do to the curve, MA5-NLI-C-02"
  },
  "/interactive-tools/stage-5/algebra/growing-steps/?tab=5": {
    "label": "Balls, bridges and brakes",
    "small": "Opens on that tab: braking distances, a falling ball, a bridge, MA5-NLI-C-02"
  },
  "/online-quizzes/stage-4/statistics-probability/data-and-graphs/what-kind-of-data.html": {
    "label": "What Kind of Data?",
    "small": "Discrete, continuous, ordinal or nominal, and why; choose a graph"
  },
  "/online-quizzes/stage-4/statistics-probability/data-and-graphs/build-the-graph.html": {
    "label": "Build the Graph",
    "small": "Draw nine kinds of graph on the screen, Sweet to Spicy"
  },
  "/online-quizzes/stage-4/statistics-probability/data-and-graphs/what-does-the-graph-say.html": {
    "label": "What Does the Graph Say?",
    "small": "Read, question and predict from graphs; spot the unfair ones"
  },
  "/online-quizzes/stage-4/statistics-probability/data-and-graphs/mixed.html": {
    "label": "Mixed",
    "small": "Kinds of data, graphs to draw and graphs to question"
  },
  "/worksheet-creators/stage-4/statistics-probability/classifying-and-drawing-data.html": {
    "label": "Classifying and Drawing Data",
    "small": "Kinds of data, axes to draw on, and a page to plan an infographic"
  },
  "/worksheet-creators/stage-4/statistics-probability/reading-and-questioning-graphs.html": {
    "label": "Reading and Questioning Graphs",
    "small": "Read, true/false/can’t tell, predict, and draw unfair graphs again"
  },
  "/interactive-tools/stage-5/algebra/add-or-multiply/": {
    "label": "Add or Multiply? Linear and Exponential",
    "small": "The same step makes a line, the same multiplier makes a curve: two offers, doubling and halving, y = aˣ, interest"
  },
  "/interactive-tools/stage-5/algebra/add-or-multiply/?tab=4": {
    "label": "y = aˣ",
    "small": "Opens on that tab: from a table to a curve, MA5-NLI-C-01"
  },
  "/interactive-tools/stage-5/algebra/add-or-multiply/?tab=5": {
    "label": "$1,000, two ways",
    "small": "Opens on that tab: simple and compound interest side by side, MA5-FIN-C-02"
  },
  "/online-quizzes/stage-5/algebra/linear-relationships/reading-graphs.html": {
    "label": "Reading Graphs",
    "small": "Stories, speeds, glasses filling, and what the gradient means"
  },
  "/online-quizzes/stage-5/algebra/linear-relationships/intervals-on-the-plane.html": {
    "label": "Intervals on the Plane",
    "small": "How steep, halfway and how far, from one right-angled triangle"
  },
  "/online-quizzes/stage-5/algebra/linear-relationships/start-and-step.html": {
    "label": "Start and Step",
    "small": "The equation from a story, a table, a graph or two points, and back again"
  },
  "/online-quizzes/stage-5/algebra/linear-relationships/parallel-and-perpendicular.html": {
    "label": "Parallel and Perpendicular",
    "small": "The same step, or a quarter turn: draw them, compare them, find the equation"
  },
  "/online-quizzes/stage-5/algebra/linear-relationships/mixed.html": {
    "label": "Linear Relationships Mixed",
    "small": "All of it mixed, with two deals, simple interest, shadows, and line or not a line?"
  },
  "/worksheet-creators/stage-5/algebra/intervals-on-the-plane.html": {
    "label": "Intervals on the Plane",
    "small": "Printable gradients, midpoints and distances, with a page for measuring a real slope and an answer key"
  },
  "/worksheet-creators/stage-5/algebra/linear-relationships.html": {
    "label": "Linear Relationships",
    "small": "Printable: from the story of a graph to y = mx + c, parallel and perpendicular lines, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/linear-relationships.html?types=A,B": {
    "label": "Linear Relationships: tell the story, draw the graph",
    "small": "Printable distance–time graphs and glasses filling, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/intervals-on-the-plane.html?levels=spicy&types=D,E,G,K": {
    "label": "Intervals on the Plane: Spicy, with the formulas",
    "small": "Printable: midpoints, distances and the three formulas"
  },
  "/interactive-tools/stage-5/algebra/start-and-step/?tab=4&kind=table&stage=4": {
    "label": "Start and Step: from a table",
    "small": "Fill in the table, plot the points, join them, then drag the line"
  },
  "/interactive-tools/stage-5/algebra/start-and-step/": {
    "label": "Start and Step: Linear Relationships",
    "small": "Every line is a start and a step: from times tables and number lines to y = mx + c, stories, and two lines"
  },
  "/interactive-tools/stage-5/algebra/start-and-step/?tab=3": {
    "label": "Add a start",
    "small": "Opens on that tab: MA5-LIN-C-02"
  },
  "/interactive-tools/stage-5/algebra/start-and-step/?tab=5": {
    "label": "Two lines",
    "small": "Opens on the Two lines tab: MA5-LIN-C-02"
  },
  "/online-quizzes/stage-4/measurement-space/parallel-lines-slide-turn-explain.html": {
    "label": "Parallel Lines: Slide, Turn, Explain",
    "small": "Move an angle on tracing paper: why they are equal, why they add to 180°, and lines that aren’t parallel"
  },
  "/worksheet-creators/stage-4/measurement-space/parallel-lines-slide-turn-explain.html": {
    "label": "Parallel Lines: Slide, Turn, Explain",
    "small": "A page to do with tracing paper, one angle gives all eight, say why, lines that aren’t parallel"
  },
  "/online-quizzes/stage-4/measurement-space/angle-chase/naming-and-angles-at-a-point.html": {
    "label": "Naming and Angles at a Point",
    "small": "Three-letter names, then right angle, straight line, full turn and crossing lines"
  },
  "/online-quizzes/stage-4/measurement-space/angle-chase/parallel-lines.html": {
    "label": "Parallel Lines",
    "small": "Corresponding, alternate and co-interior, and are the lines parallel?"
  },
  "/online-quizzes/stage-4/measurement-space/angle-chase/reason-it-out.html": {
    "label": "Reason It Out",
    "small": "Two and three steps, a reason for each; equations at Spicy"
  },
  "/online-quizzes/stage-4/measurement-space/angle-chase/mixed.html": {
    "label": "Mixed",
    "small": "Naming, angles at a point, parallel lines and reasoning"
  },
  "/worksheet-creators/stage-4/measurement-space/angles-and-parallel-lines.html": {
    "label": "Angles and Parallel Lines",
    "small": "Name, find, test and reason, with a tracing-paper page"
  },
  "/interactive-tools/stage-5/algebra/one-triangle-three-questions/": {
    "label": "One Triangle, Three Questions: Gradient, Midpoint and Distance",
    "small": "Read all three from one right-angled triangle: ramps, a roof, a hill on a map, and your own points"
  },
  "/interactive-tools/stage-5/algebra/one-triangle-three-questions/?tab=3": {
    "label": "How far?",
    "small": "Opens on the How far? tab: MA5-LIN-C-01"
  },
  "/interactive-tools/stage-5/algebra/one-triangle-three-questions/?tab=4": {
    "label": "With formulas",
    "small": "Opens on that tab: MA5-LIN-P-01"
  },
  "/interactive-tools/stage-5/algebra/walk-the-graph/lesson-plan.html": {
    "label": "Walk a 10 m Line",
    "small": "A 55-minute practical lesson with a student sheet: drop a card every second, then draw the graph"
  },
  "/online-quizzes/stage-4/measurement-space/stack-and-fill/views-and-prisms.html": {
    "label": "Views and Prisms",
    "small": "Front, side and top views, hidden cubes and V = Ah"
  },
  "/online-quizzes/stage-4/measurement-space/stack-and-fill/cylinders-and-capacity.html": {
    "label": "Cylinders and Capacity",
    "small": "πr²h, then litres, millilitres and cubic metres"
  },
  "/online-quizzes/stage-4/measurement-space/stack-and-fill/missing-lengths-and-problems.html": {
    "label": "Missing Lengths and Problems",
    "small": "Back from a volume, fish tanks, slabs and rain on a roof"
  },
  "/online-quizzes/stage-4/measurement-space/stack-and-fill/mixed.html": {
    "label": "Mixed",
    "small": "Views, prisms, cylinders, units and problems"
  },
  "/worksheet-creators/stage-4/measurement-space/volume-and-capacity.html": {
    "label": "Volume and Capacity",
    "small": "Views to draw, prisms, cylinders, litres, and one A4 sheet rolled two ways"
  },
  "/interactive-tools/stage-5/algebra/walk-the-graph/": {
    "label": "Walk the Graph: What Graphs Say",
    "small": "Walk a graph live, read a trip, fill a glass, and say what steep means: distance–time graphs and rates"
  },
  "/interactive-tools/stage-5/algebra/walk-the-graph/?tab=4": {
    "label": "Fill it",
    "small": "Opens on the Fill it tab: MA5-RAT-P-02"
  },
  "/interactive-tools/stage-5/algebra/walk-the-graph/?tab=5": {
    "label": "What does steep mean?",
    "small": "Opens on that tab: MA5-LIN-C-02"
  },
  "/interactive-tools/stage-4/measurement-space/where-can-c-go/": {
    "label": "Where Can C Go? Types of Triangles",
    "small": "Marks, equal sides, the largest angle, and two names"
  },
  "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/": {
    "label": "Is a Square a Rectangle? Quadrilaterals",
    "small": "Fold, turn and pull six shapes, then find every name that fits"
  },
  "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/lesson-plan.html": {
    "label": "Fold It, Turn It",
    "small": "A 50-minute paper lesson, with six shapes to cut out"
  },
  "/interactive-tools/stage-4/measurement-space/must-it-be/": {
    "label": "Must It Be? Angle Sums and Reasons",
    "small": "180°, the angle outside, 360°, and finding angles and sides with reasons"
  },
  "/interactive-tools/stage-4/measurement-space/must-it-be/tear-the-corners.html": {
    "label": "Tear the Corners",
    "small": "Half a page for each student, for the paper start"
  },
  "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/": {
    "label": "Slide It or Turn It? Angles on Parallel Lines",
    "small": "Pick up a tracing of an angle, slide it, turn it, and tilt the lines"
  },
  "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/questions.html": {
    "label": "Parallel Lines Questions",
    "small": "Slide it, turn it, beside it, all eight: questions to check"
  },
  "/interactive-tools/stage-4/measurement-space/reading-a-protractor/": {
    "label": "What’s the Difference? Measuring Angles with a Protractor",
    "small": "Drag it and turn it: the numbers change, and the difference doesn’t"
  },
  "/interactive-tools/stage-4/measurement-space/reading-a-protractor/questions.html": {
    "label": "Protractor Questions",
    "small": "Estimate, place it, read it, and go past 180°: questions to check"
  },
  "/interactive-tools/stage-4/measurement-space/angle-chase/": {
    "label": "Angle Chase: Points, Parallel Lines and Reasons",
    "small": "Name it, at a point, crossing and parallel lines, a reason for every step"
  },
  "/interactive-tools/stage-4/measurement-space/angle-chase/?tab=2&stage=3": {
    "label": "Angle Chase: Angles at a Point",
    "small": "Right angle, straight line, full turn, and lines that cross"
  },
  "/interactive-tools/stage-4/measurement-space/stack-and-fill/": {
    "label": "Stack and Fill: Volume and Capacity",
    "small": "Views, prisms, cylinders, litres and missing lengths"
  },
  "/online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/pyramids-and-cones.html": {
    "label": "Pyramids and Cones",
    "small": "Click the height, then one third of the box or the can"
  },
  "/online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/spheres-and-composite-solids.html": {
    "label": "Spheres and Composite Solids",
    "small": "Four thirds π r cubed, joined solids, holes, litres and melting"
  },
  "/online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/mixed.html": {
    "label": "Mixed: cover or fill?",
    "small": "An area or a volume, and which height does it need?"
  },
  "/worksheet-creators/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres.html": {
    "label": "Volume of Pyramids, Cones and Spheres",
    "small": "One third of the can, spheres, composite solids, and a cone and its can to make"
  },
  "/online-quizzes/stage-5/measurement-space/circle-proofs/which-theorem.html": {
    "label": "Which Theorem?",
    "small": "All the theorems mixed: choose the theorem, then find the angle or the length"
  },
  "/online-quizzes/stage-5/measurement-space/circle-proofs/circle-proofs.html": {
    "label": "Circle Proofs",
    "small": "Fill the gaps, then write whole proofs: every line and every reason. Find the flaw"
  },
  "/worksheet-creators/stage-5/measurement-space/circle-proofs.html": {
    "label": "Circle Proofs",
    "small": "Printable proofs whose frame fades from gaps to blank lines, with a list of the theorems and an answer key"
  },
  "/interactive-tools/stage-5/measurement-space/one-third/": {
    "label": "One Third: Pyramids, Cones and Spheres",
    "small": "Pour three cones into a can, build a sphere from pyramids, melt and recast"
  },
  "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/slant-heights.html": {
    "label": "Slant Heights",
    "small": "Click the height, then find it with the right triangle inside"
  },
  "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/pyramids-and-cones.html": {
    "label": "Pyramids and Cones",
    "small": "Choose the height, then nets, cones, sectors, tents and party hats"
  },
  "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/spheres-and-composite-solids.html": {
    "label": "Spheres and Composite Solids",
    "small": "Four circles, half spheres, silos, buoys and litres of paint"
  },
  "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/mixed.html": {
    "label": "Pyramids, Cones and Spheres: Mixed",
    "small": "Which solid is it, which surfaces, which height?"
  },
  "/worksheet-creators/stage-5/measurement-space/pyramids-cones-and-spheres.html": {
    "label": "Pyramids, Cones and Spheres",
    "small": "Which height, cones and their sectors, spheres, silos, and three to cut out and make"
  },
  "/interactive-tools/stage-5/measurement-space/prove-it-in-circles/": {
    "label": "Prove It in Circles: Circle Theorems",
    "small": "What should I draw in? Write fifteen proofs line by line, see which theorem rests on which, and spot the flaw"
  },
  "/interactive-tools/stage-5/measurement-space/slant-heights/": {
    "label": "Slant Heights: Pyramids, Cones and Spheres",
    "small": "Which height? Open a cone flat, push a sphere onto its can, paint a silo"
  },
  "/online-quizzes/stage-5/measurement-space/tangents-and-secants/tangents.html": {
    "label": "Tangents",
    "small": "A tangent and its radius, two tangents from a point, circles that cross or touch"
  },
  "/online-quizzes/stage-5/measurement-space/tangents-and-secants/the-alternate-segment.html": {
    "label": "The Alternate Segment",
    "small": "Which segment? Which angle? One step, then several, with x"
  },
  "/online-quizzes/stage-5/measurement-space/tangents-and-secants/products-of-lengths.html": {
    "label": "Products of Lengths",
    "small": "Choose the equation, then find the length: chords, secants and tangents"
  },
  "/online-quizzes/stage-5/measurement-space/tangents-and-secants/tangents-and-secants-mixed.html": {
    "label": "Tangents and Secants: Mixed",
    "small": "All three together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/tangents-and-secants.html": {
    "label": "Tangents and Secants",
    "small": "Printable worksheets with reasons, equations, fill-the-gap proofs and an answer key, Sweet to Spicy"
  },
  "/online-quizzes/stage-5/measurement-space/volume-of-composite-solids/prisms-cylinders-and-sectors.html": {
    "label": "Prisms, Cylinders and Sectors",
    "small": "Click the uniform face and slice it, prisms, cylinders, half cylinders and sectors"
  },
  "/online-quizzes/stage-5/measurement-space/volume-of-composite-solids/composite-solids-and-capacity.html": {
    "label": "Composite Solids and Capacity",
    "small": "Join solids, drill holes, litres, pools and tanks, the depth of the water"
  },
  "/online-quizzes/stage-5/measurement-space/volume-of-composite-solids/mixed.html": {
    "label": "Volume: Mixed",
    "small": "Volume, litres and some surface area: cover or fill?"
  },
  "/worksheet-creators/stage-5/measurement-space/volume-of-composite-solids.html": {
    "label": "Volume of Composite Solids",
    "small": "Shade the uniform face first, then litres, pools and concrete, with a 1 litre design task and an answer key"
  },
  "/interactive-tools/stage-5/measurement-space/same-product/": {
    "label": "Same Product: Chords, Secants and Tangents",
    "small": "Turn a line about a point: PA × PB stays the same inside the circle, outside it, and at the tangent"
  },
  "/interactive-tools/stage-5/measurement-space/layer-by-layer/": {
    "label": "Layer by Layer: Volume",
    "small": "Stack one layer, slice to find the uniform face, fill a pool: how many litres?"
  },
  "/interactive-tools/stage-5/measurement-space/just-touching/": {
    "label": "Just Touching: Tangents to a Circle",
    "small": "Two tangents from a point, the alternate segment, circles that cross and circles that touch"
  },
  "/online-quizzes/stage-5/measurement-space/area-and-surface-area/composite-areas.html": {
    "label": "Composite Areas",
    "small": "Cut it your own way, add the parts, take a part away, curves, shaded areas, costs"
  },
  "/online-quizzes/stage-5/measurement-space/area-and-surface-area/nets-and-prisms.html": {
    "label": "Nets and Prisms",
    "small": "Drag a face and fold it up, lengths on a net, surface areas of prisms, tents and tanks"
  },
  "/online-quizzes/stage-5/measurement-space/area-and-surface-area/cylinders-and-composite-solids.html": {
    "label": "Cylinders and Composite Solids",
    "small": "The label of a can, closed, open and half cylinders, joined solids, pipes and holes"
  },
  "/online-quizzes/stage-5/measurement-space/area-and-surface-area/mixed.html": {
    "label": "Area and Surface Area: Mixed",
    "small": "All three together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/composite-areas.html": {
    "label": "Composite Areas",
    "small": "Printable, a frame for every step then lines, with a design-it grid and an answer key"
  },
  "/worksheet-creators/stage-5/measurement-space/nets-and-surface-area.html": {
    "label": "Nets and Surface Area",
    "small": "Prisms, cylinders and joined solids, with four true-size nets to cut out and fold"
  },
  "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/chords-and-the-centre.html": {
    "label": "Chords and the Centre",
    "small": "Parts of a circle, half a chord, equal chords, Pythagoras' theorem, a tangent and its radius"
  },
  "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/angles-on-an-arc.html": {
    "label": "Angles on an Arc",
    "small": "Which arc? The angle at the centre, the same arc, a semicircle, the reflex angle, with x"
  },
  "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/cyclic-quadrilaterals.html": {
    "label": "Cyclic Quadrilaterals",
    "small": "Is it cyclic? Opposite angles, the exterior angle, the centre as well, with x"
  },
  "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/chords-and-angles-mixed.html": {
    "label": "Chords and Angles: Mixed",
    "small": "All three together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/chords-and-angles-in-circles.html": {
    "label": "Chords and Angles in Circles",
    "small": "Printable worksheets with reasons, fill-the-gap proofs and an answer key, Sweet to Spicy"
  },
  "/interactive-tools/stage-5/measurement-space/unroll-it/": {
    "label": "Unroll It: Cylinders and Composite Solids",
    "small": "Peel the label off a can, pull joined solids apart, drill a hole: what changes?"
  },
  "/interactive-tools/stage-5/measurement-space/open-it-out/": {
    "label": "Open It Out: Nets and Surface Area",
    "small": "A prism opens into its net and folds up again; is it a net?, make your own, add the faces"
  },
  "/interactive-tools/stage-5/measurement-space/follow-the-arc/": {
    "label": "Follow the Arc: Angles in Circles",
    "small": "The arc an angle stands on, the angle at the centre, the same arc, a semicircle, cyclic quadrilaterals"
  },
  "/interactive-tools/stage-5/measurement-space/find-the-centre/?tab=1&stage=4": {
    "label": "Stage 4: parts of a circle",
    "small": "Tangent, chord, diameter, arc, segment and sector from one sliding line, tagged MA4-LEN-C-01"
  },
  "/interactive-tools/stage-5/measurement-space/find-the-centre/": {
    "label": "Find the Centre: Chords of a Circle",
    "small": "Name the parts, halve a chord, equal chords, one tangent at each point, a circle through three points"
  },
  "/interactive-tools/stage-5/measurement-space/cut-it-up/": {
    "label": "Cut It Up: Areas of Composite Shapes",
    "small": "Cut and add or take away, parts of circles in terms of π, shaded areas, plans and costs"
  },
  "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/": {
    "label": "Definitions, Properties and Tests",
    "small": "What is a definition, prove a property, prove a test (or break it), use what's proven"
  },
  "/interactive-tools/stage-5/measurement-space/prove-it/": {
    "label": "Prove It: Congruence and Similarity Proofs",
    "small": "Find the two triangles, facts with reasons, write the proof, what follows, spot the flaw"
  },
  "/interactive-tools/stage-5/measurement-space/all-the-way-round/": {
    "label": "All the Way Round: Angles in Polygons",
    "small": "Cut it into triangles, walk round the exterior angles, regular polygons, reason it out"
  },
  "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/": {
    "label": "Enough to Be Sure: Congruent and Similar Triangles",
    "small": "Slide, turn and flip; match and name; build from the facts to find SSS, SAS, AAS, RHS and AAA; which test?"
  },
  "/interactive-tools/stage-5/measurement-space/same-shape-any-size/": {
    "label": "Same Shape, Any Size: Similar Figures and Scale",
    "small": "Same shape or not, enlargements, matching corners, find a side, scale drawings, areas and volumes"
  },
  "/interactive-tools/stage-5/measurement-space/same-shape-any-size/?tab=6": {
    "label": "Areas and volumes",
    "small": "Opens Same Shape, Any Size on lengths × k, areas × k², volumes × k³: MA5-GEO-P-01"
  },
  "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/": {
    "label": "Squares on the Sides: Pythagoras' Theorem",
    "small": "Cut up two squares to fill the third, see why the right angle matters, then say the theorem"
  },
  "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/pages.html": {
    "label": "Pages to print: cut it, fill it",
    "small": "Eight squares to join in threes, two to cut up and fill a third, and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/the-missing-square/": {
    "label": "The Missing Square: Finding a Side",
    "small": "Two squares are known: find the third, then its side, exactly and as a decimal"
  },
  "/interactive-tools/stage-4/measurement-space/the-missing-square/pages.html": {
    "label": "Pages to print: draw it, measure it",
    "small": "Cards to match, triangles to draw and measure, an exit slip, and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/is-the-corner-right/": {
    "label": "Is the Corner Right? The Converse and Triads",
    "small": "Three lengths: compare the squares, and you know the corner. Triads, and which way the theorem goes"
  },
  "/interactive-tools/stage-4/measurement-space/is-the-corner-right/pages.html": {
    "label": "Pages to print: Square Up, outside",
    "small": "Six triangles to test, a tape and chalk outside, cards that make triads, an exit slip, and the answers"
  },
  "/online-quizzes/stage-4/algebra/visual-patterns.html": {
    "label": "Visual Patterns",
    "small": "Build the next figure, find what is new, match a sum with a way of seeing it, describe figure 30"
  },
  "/online-quizzes/stage-4/algebra/patterns-and-lines/points-on-the-plane.html": {
    "label": "Points on the Plane",
    "small": "Read and plot points, on the lines and between them, and find what a set of points shares"
  },
  "/online-quizzes/stage-4/algebra/patterns-and-lines/patterns-and-rules.html": {
    "label": "Patterns and Rules",
    "small": "Figure 0, what gets added, the table, the rule, and far figures and back again"
  },
  "/online-quizzes/stage-4/algebra/patterns-and-lines/one-relationship-five-ways.html": {
    "label": "One Relationship, Five Ways",
    "small": "A pattern, a table, pairs, a graph and an equation: go from any one to any other"
  },
  "/online-quizzes/stage-4/algebra/patterns-and-lines/lines-and-solutions.html": {
    "label": "Lines and Solutions",
    "small": "Test a point, solve from a graph, and find where two lines meet"
  },
  "/online-quizzes/stage-4/algebra/patterns-and-lines/mixed.html": {
    "label": "Patterns and Lines: Mixed",
    "small": "The whole topic, with some that need two ideas"
  },
  "/worksheet-creators/stage-4/algebra/points-and-patterns.html": {
    "label": "Points and Patterns",
    "small": "Printable: points on and between the lines, figure 0, tables and rules; dot paper, a game and blank planes"
  },
  "/worksheet-creators/stage-4/algebra/lines-and-where-they-meet.html": {
    "label": "Lines and Where They Meet",
    "small": "Printable: five ways of saying one thing, solve with a graph, two lines; cards to cut out and grid paper"
  },
  "/interactive-tools/stage-4/measurement-space/what-is-on-the-edge/": {
    "label": "What Is on the Edge? Perimeters of Sectors and Joined Shapes",
    "small": "Walk an ant round slices, joined shapes and running tracks, exactly and roughly, then design a garden with 50 m of edging"
  },
  "/interactive-tools/stage-4/measurement-space/what-is-on-the-edge/pages.html": {
    "label": "Pages to print: Fair Start",
    "small": "Two lanes on the oval and a fair start, the real 400 m track, shape and edge cards, a garden to design, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/": {
    "label": "What Fraction of the Way Round? Arc Length",
    "small": "Swing a gate, find what fraction of the circle an arc is, build the rule, and work back to the angle or the radius"
  },
  "/interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/pages.html": {
    "label": "Pages to print: The Gate",
    "small": "A rope gate on the court, a strip folded round a tub, arc cards to put in order, Cut an Arc, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/how-many-turns/": {
    "label": "How Many Turns? Using the Circumference",
    "small": "One turn of a wheel, many turns, back to the diameter, and one more metre of rope round the Earth"
  },
  "/interactive-tools/stage-4/measurement-space/how-many-turns/pages.html": {
    "label": "Pages to print: Five Turns",
    "small": "A yard lesson with a bike and chalk, job cards, wheel cards to sort, Stop on the Line, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/": {
    "label": "Is It Always 3 and a Bit? π for Every Circle",
    "small": "Guess round or up, trap round between 3 and 4 diameters, measure real circles, and say it two ways: πd and 2πr"
  },
  "/interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/pages.html": {
    "label": "Pages to print: Round and Across",
    "small": "Round or up? cards, a measuring sheet with a graph, Between 3 and 4, matching cards, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/how-far-from-the-middle/": {
    "label": "How Far from the Middle? The Parts of a Circle",
    "small": "Everyone the same distance from one post makes a circle. Test what is always true, see what is on an edge, and describe a picture"
  },
  "/interactive-tools/stage-4/measurement-space/how-far-from-the-middle/pages.html": {
    "label": "Pages to print: Fold a Circle",
    "small": "Circles to fold, always, sometimes or never cards, back to back drawing cards, an edges sheet, exit slips and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/": {
    "label": "Is There a Quicker Way? Perimeter, Cuts and Methods",
    "small": "Every perimeter is one line, bent. Roll a shape out, cut a card and see if the string still fits, compare two ways, and nibble a block"
  },
  "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/pages.html": {
    "label": "Pages to print: String and Scissors",
    "small": "Real-size cards to cut, a record sheet, two ways to compare, a game, exit slips and the answers"
  },
  "/interactive-tools/stage-4/algebra/whos-in-front/": {
    "label": "Who’s in Front? Comparing Lines and Where They Meet",
    "small": "A race on floor tiles becomes two lines. Compare them, find where they meet, check the point in both equations, and choose the better deal"
  },
  "/interactive-tools/stage-4/algebra/whos-in-front/pages.html": {
    "label": "Pages to print: The Step Race",
    "small": "A floor lesson: race cards, numbers for the lanes, a record sheet with graphs, exit slips and the answers"
  },
  "/interactive-tools/stage-4/algebra/room-for-one-more/": {
    "label": "Is There Room for One More? Every Point on a Line",
    "small": "Between any two points of a line there is always another. Test a point, solve an equation from the graph, and decide: dots or a line?"
  },
  "/interactive-tools/stage-4/algebra/room-for-one-more/pages.html": {
    "label": "Pages to print: The Wall Graph",
    "small": "One big graph made by the class: six sheets that tape together, and a different x for each person. With a student sheet, exit slips and the answers"
  },
  "/interactive-tools/stage-4/algebra/where-is-the-3/": {
    "label": "Where Is the 3? One Relationship, Five Ways",
    "small": "A pattern, a table, pairs, a graph and an equation that all say the same thing. Find the start and the step in each, and catch the one that lies"
  },
  "/interactive-tools/stage-4/algebra/where-is-the-3/pages.html": {
    "label": "Pages to print: Find Your Family",
    "small": "Thirty cards, five families of six. Find the people whose card says the same as yours. With blank cards, exit slips and the answers"
  },
  "/interactive-tools/stage-4/algebra/what-is-figure-0/": {
    "label": "What Is Figure 0? From a Pattern to a Graph",
    "small": "Take a pattern back to its start, stack the pieces into columns, and see the table, the rule and the graph in it"
  },
  "/interactive-tools/stage-4/algebra/what-is-figure-0/pages.html": {
    "label": "Pages to print: Build It, Swap It",
    "small": "Build a pattern from a secret card, swap, and find your twin. Cards, columns to colour, an exit slip, and the answers"
  },
  "/interactive-tools/stage-4/algebra/whats-between/": {
    "label": "What's Between? Points on the Plane",
    "small": "Points between the lines: zoom in to read them, place them, hunt for a hidden one, and find what a set of points share"
  },
  "/interactive-tools/stage-4/algebra/whats-between/pages.html": {
    "label": "Pages to print: The Floor Is a Plane",
    "small": "Stand on your point. Cards, a game on paper, a page to read and plot, an exit slip, and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/the-short-cut/": {
    "label": "The Short Cut: Problems",
    "small": "Around or across? Find the right-angled triangle in a story, or make one, and then its missing square"
  },
  "/interactive-tools/stage-4/measurement-space/the-short-cut/pages.html": {
    "label": "Pages to print: Corner to Corner",
    "small": "Predict from corner to corner, then measure it. Step it out, story and sketch cards, an exit slip, and the answers"
  },
  "/interactive-tools/stage-4/measurement-space/the-short-cut/?p=box": {
    "label": "Pythagoras twice in a box",
    "small": "Opens the Stage 4 problems on the longest rod in a box: across the bottom, then the triangle standing up"
  },
  "/interactive-tools/stage-5/measurement-space/one-ratio-two-angles/": {
    "label": "One Ratio, Two Angles: Exact Values and Trigonometric Equations",
    "small": "Special triangles, partner angles, exact values anywhere, and solving 0° to 360°"
  },
  "/interactive-tools/stage-5/measurement-space/any-triangle/": {
    "label": "Any Triangle: Sine, Cosine and Area Rules",
    "small": "Why each rule works, drag to check it, choose the rule, and when two triangles fit"
  },
  "/interactive-tools/stage-5/measurement-space/any-triangle/?tab=5": {
    "label": "Two answers? (the ambiguous case)",
    "small": "Opens on the Two answers? tab: MA5-TRG-P-02"
  },
  "/interactive-tools/stage-5/measurement-space/inside-the-box/": {
    "label": "Inside the Box: Trigonometry in 3D",
    "small": "Find the triangle in a solid, Pythagoras twice, angles with the floor, towers and bearings"
  },
  "/interactive-tools/stage-5/measurement-space/which-way-bearings/": {
    "label": "Which Way? True and Compass Bearings",
    "small": "True and compass, back bearings, draw it from the words, solve it"
  },
  "/interactive-tools/stage-5/measurement-space/look-up-look-down/": {
    "label": "Look Up, Look Down: Angles of Elevation and Depression",
    "small": "Both from the horizontal, alternate angles, find the triangle, two sightings"
  },
  "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/": {
    "label": "Same Angle, Same Shape: The Trigonometric Ratios",
    "small": "Similar triangles, the 1-triangle, find a side, find an angle"
  },
  "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/?tab=1": {
    "label": "Same shape",
    "small": "Opens on the Same shape tab: MA5-GEO-C-01"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-unit-circle-graphs.html": {
    "label": "The Unit Circle and Graphs",
    "small": "The point (cos θ, sin θ), signs, related angles, the three graphs, m = tan θ"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-exact-values.html": {
    "label": "Exact Values",
    "small": "The special triangles, then 30°, 45° and 60° in every quadrant: no calculator"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-equations.html": {
    "label": "Trigonometric Equations",
    "small": "Click every solution, then type them: exact, calculator, one step first, two triangles"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-mixed.html": {
    "label": "Trigonometry D: Mixed",
    "small": "The unit circle, exact values and equations together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/unit-circle-trig.html?types=D,E,F,G,J": {
    "label": "Worksheet creator: exact values and equations",
    "small": "Special triangles, exact values, partner angles, solve 0° to 360°, two answers in a triangle"
  },
  "/worksheet-creators/stage-5/measurement-space/unit-circle-trig.html?types=J": {
    "label": "Worksheet creator: two answers in a triangle",
    "small": "Both values of an angle from its sine, one or two triangles, the area rule backwards"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-3d.html": {
    "label": "Trigonometry in 3D",
    "small": "Find the triangle, the first length kept exact, Pythagoras twice, angles with the floor, towers"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-sine-cosine.html": {
    "label": "Sine and Cosine Rules",
    "small": "Full pairs, the sine rule, the cosine rule for a side and an angle, problems in words"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-area-which-rule.html": {
    "label": "Area Rule and Which Rule?",
    "small": "½ab sin C, which rule from a picture and from the words, a side from the area"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-mixed.html": {
    "label": "Trigonometry C: Mixed",
    "small": "3D and the sine, cosine and area rules together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/trigonometry-in-3d.html": {
    "label": "Trigonometry in 3D",
    "small": "Printable worksheets with solids to shade and an answer key, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/sine-cosine-and-area-rules.html": {
    "label": "Sine, Cosine and Area Rules",
    "small": "Printable worksheets with an answer key, Sweet to Spicy"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/congruent-triangles.html": {
    "label": "Congruent Triangles",
    "small": "Slide, turn and flip, match the corners, are the facts enough (SSS, SAS, AAS, RHS), which test, find a side"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/similar-triangles.html": {
    "label": "Similar Triangles",
    "small": "The scale factor, the third angle, AAA, SSS, SAS and RHS, which test, the statement, find a side"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/areas-and-volumes.html": {
    "label": "Areas and Volumes of Similar Figures",
    "small": "Lengths × k, areas × k², volumes × k³, back to the scale factor, in context"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/angles-in-polygons.html": {
    "label": "Angles in Polygons",
    "small": "Cut into triangles, the angle sum, exterior angles add to 360°, regular polygons, a reason for every step"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/mixed.html": {
    "label": "Geometrical Figures B: Mixed",
    "small": "All four together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/congruent-similar-triangles.html": {
    "label": "Congruent and Similar Triangles",
    "small": "Printable worksheets with cut-out triangles, constructions and an answer key, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/congruent-similar-triangles.html?types=I": {
    "label": "Areas and volumes of similar figures",
    "small": "The Congruent and Similar Triangles worksheet, opened on lengths × k, areas × k², volumes × k³"
  },
  "/worksheet-creators/stage-5/measurement-space/angles-in-polygons.html": {
    "label": "Angles in Polygons",
    "small": "Printable worksheets with polygons to cut and measure, reasons and an answer key, Sweet to Spicy"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/congruence-similarity-proofs.html": {
    "label": "Congruence and Similarity Proofs",
    "small": "Find the two triangles, a reason for every fact, which test, write the proof, then what?, spot the flaw"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/properties.html": {
    "label": "Properties of Triangles and Quadrilaterals",
    "small": "Which is the definition, always, sometimes or never, the family tree, prove a property, use what's proven"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/tests.html": {
    "label": "Tests for Quadrilaterals",
    "small": "Try to break it, which is enough to be sure, the reasons in a test's proof, write it, name the shape"
  },
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/mixed.html": {
    "label": "Geometrical Figures C: Mixed",
    "small": "All three together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/congruence-similarity-proofs.html": {
    "label": "Congruence and Similarity Proofs",
    "small": "Printable worksheets with proof frames that fade, a reason bank and an answer key, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/definitions-properties-tests.html": {
    "label": "Definitions, Properties and Tests",
    "small": "Printable worksheets with the family tree to fill in, proofs, counterexamples and an answer key, Sweet to Spicy"
  },
  "/online-quizzes/stage-5/measurement-space/same-shape-any-size/similar-figures.html": {
    "label": "Similar Figures",
    "small": "Same shape?, enlarge from a centre, the angles stay, match the corners, the similarity statement"
  },
  "/online-quizzes/stage-5/measurement-space/same-shape-any-size/scale-factor.html": {
    "label": "Scale Factor and Missing Sides",
    "small": "The scale factor from matching sides, multiply or divide to find x, shadows, nested and crossed triangles"
  },
  "/online-quizzes/stage-5/measurement-space/same-shape-any-size/scale-drawings.html": {
    "label": "Scale Drawings",
    "small": "What 1 : 200 means, scale bars, measure a plan with a ruler, real and drawn lengths, choose a scale"
  },
  "/online-quizzes/stage-5/measurement-space/same-shape-any-size/mixed.html": {
    "label": "Similar Figures and Scale: Mixed",
    "small": "All three together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/same-shape-any-size.html": {
    "label": "Similar Figures and Scale Drawings",
    "small": "Printable worksheets with grid paper, a true-size plan and an answer key, Sweet to Spicy"
  },
  "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/squares-areas-and-sides.html": {
    "label": "Squares, Areas and Sides",
    "small": "From a side to an area and back, tilted squares, and what a square root is"
  },
  "/worksheet-creators/stage-4/measurement-space/squares-on-dot-paper.html": {
    "label": "Squares and Square Roots on Dot Paper",
    "small": "Printable: draw squares on 1 cm dots, find their areas and sides; dot paper and pages to cut"
  },
  "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/the-theorem.html": {
    "label": "The Hypotenuse and the Theorem",
    "small": "Which side, which squares, a puzzle to move, then the theorem in words and letters"
  },
  "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/find-a-side.html": {
    "label": "Find a Side",
    "small": "The missing square first, then its side: exactly, as a decimal, and in stories"
  },
  "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/right-angled.html": {
    "label": "Right-Angled?",
    "small": "Compare the squares to test a corner; Pythagorean triads; the theorem or its converse?"
  },
  "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/mixed.html": {
    "label": "Pythagoras: Mixed",
    "small": "The whole topic, with some where you choose the way in"
  },
  "/worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html": {
    "label": "Pythagoras' Theorem",
    "small": "Printable: areas first, then find a side, test a corner, and problems to draw; an answer key"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-name-the-sides.html": {
    "label": "Name the Sides and Ratios",
    "small": "Hypotenuse, opposite and adjacent, sin, cos and tan as fractions, why the ratios stay the same, the calculator, which ratio"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-find-a-side.html": {
    "label": "Find a Side",
    "small": "x = 12 sin 40° and x = 12 ÷ sin 40°, minutes, contexts, two steps"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-find-an-angle.html": {
    "label": "Find an Angle",
    "small": "sin⁻¹, cos⁻¹ and tan⁻¹, degrees and minutes, contexts"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-mixed.html": {
    "label": "Trigonometry A: Mixed",
    "small": "All three together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/right-angled-trigonometry.html": {
    "label": "Right-Angled Trigonometry",
    "small": "Printable worksheets with an answer key, Sweet to Spicy"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-b-elevation-depression.html": {
    "label": "Elevation and Depression",
    "small": "Which angle, alternate angles, sketch it, heights and distances, the eye height, two sightings"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-b-bearings.html": {
    "label": "Bearings",
    "small": "Read and set bearings, true and compass, back bearings, east and north, two legs"
  },
  "/online-quizzes/stage-5/measurement-space/trigonometry/trig-b-mixed.html": {
    "label": "Trigonometry B: Mixed",
    "small": "Elevation, depression and bearings together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/angles-of-elevation-and-depression.html": {
    "label": "Angles of Elevation and Depression",
    "small": "Printable worksheets with an answer key, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/measurement-space/bearings.html": {
    "label": "Bearings",
    "small": "Printable worksheets with compass roses to draw on and an answer key"
  },
  "/interactive-tools/stage-5/measurement-space/look-up-look-down/clinometer-lesson-plan.html": {
    "label": "Measuring Heights with a Clinometer",
    "small": "A 60-minute practical lesson with a printable clinometer and a recording sheet"
  },
  "/online-quizzes/stage-5/statistics-probability/data-analysis/samples-and-sampling.html": {
    "label": "Samples and Sampling",
    "small": "Census or sample, five ways to choose, shares, sample size"
  },
  "/online-quizzes/stage-5/statistics-probability/data-analysis/surveys-and-reports.html": {
    "label": "Surveys and Reports",
    "small": "The words, who replies, checking a report, misleading graphs"
  },
  "/online-quizzes/stage-5/statistics-probability/data-analysis/data-c-mixed.html": {
    "label": "Data Analysis C: Mixed",
    "small": "Samples and surveys together, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/statistics-probability/samples-and-surveys.html": {
    "label": "Samples and Surveys",
    "small": "Printable worksheets with an answer key, Sweet to Spicy"
  },
  "/worksheet-creators/stage-5/statistics-probability/statistical-inquiry-planner.html": {
    "label": "Statistical Inquiry Planner",
    "small": "A printable booklet for a group's own inquiry"
  },
  "/worksheet-creators/stage-5/statistics-probability/statistical-inquiry-lesson-plan.html": {
    "label": "Statistical inquiry: five lessons",
    "small": "From samples and surveys to a group's own inquiry"
  },
  "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/": {
    "label": "Who Did You Ask? Samples and Surveys",
    "small": "Census or sample; random or biased; the question; the report"
  },
  "/interactive-tools/stage-5/statistics-probability/two-variables/": {
    "label": "Two Variables: Scatter Plots and Lines of Best Fit",
    "small": "Plot it, a line by eye, describe it, predict"
  },
  "/interactive-tools/stage-4/statistics-probability/what-kind-of-data/": {
    "label": "What Kind of Data? Classify It, Then Choose a Graph",
    "small": "A path to sort along, one topic four ways, then which graph"
  },
  "/interactive-tools/stage-4/statistics-probability/whats-typical/": {
    "label": "What's Typical? Mean, Median, Mode and Range",
    "small": "Share it out, line them up, stack them, all four, build it"
  },
  "/interactive-tools/stage-4/statistics-probability/what-moves/": {
    "label": "What Moves? Outliers, Clusters and Gaps",
    "small": "What stands out, add or take away, the far one, which to use"
  },
  "/interactive-tools/stage-4/statistics-probability/what-can-we-conclude/": {
    "label": "What Can We Conclude? Shape, Comparing and Samples",
    "small": "What shape, compare two, everyone or some, decide"
  },
  "/interactive-tools/stage-4/statistics-probability/what-does-the-graph-say/": {
    "label": "What Does the Graph Say? Reading and Questioning Graphs",
    "small": "Read it, true or can't tell, what comes next, is it fair"
  },
  "/interactive-tools/stage-4/statistics-probability/build-the-graph/": {
    "label": "Build the Graph: Displaying Data",
    "small": "Column to histogram, sector to line graph, and an infographic"
  },
  "/interactive-tools/stage-4/statistics-probability/build-the-graph/?tab=1&stage=3": {
    "label": "Build the Graph: Column Graphs and Pictograms",
    "small": "Sort, count, choose a scale or a key, draw"
  },
  "/interactive-tools/stage-5/statistics-probability/comparing-datasets/": {
    "label": "Which Is Better? Comparing Datasets",
    "small": "Parallel box plots; mean or median; what can we say?"
  },
  "/interactive-tools/stage-5/statistics-probability/quartiles-box-plots/": {
    "label": "Quartiles and Box Plots: The Middle Half",
    "small": "Order, halve, halve again; range or IQR; shape"
  },
  "/interactive-tools/stage-5/statistics-probability/standard-deviation/": {
    "label": "Standard Deviation: How Spread Out?",
    "small": "The mean as a balance point; σ as a typical distance"
  },
  "/interactive-tools/stage-5/measurement-space/absolute-percentage-error/": {
    "label": "Absolute and Percentage Error",
    "small": "Half the smallest division, and what percentage it is"
  },
  "/interactive-tools/stage-5/measurement-space/rounding-significant-figures/": {
    "label": "Rounding and Significant Figures",
    "small": "Zoom in to the level of accuracy: which mark is nearer?"
  },
  "/interactive-tools/stage-5/measurement-space/scientific-notation/": {
    "label": "Scientific Notation: The Size Line",
    "small": "Very big and very small numbers as steps of × 10"
  },
  "/flip-cards/unit-circle-related-angles.html": {
    "label": "Flip cards: related angles",
    "small": "Show sin 210°, flip to −sin 30°: ten sets"
  },
  "/interactive-tools/stage-3/number/multiply-divide-by-ten/": {
    "label": "Multiply and Divide by 10",
    "small": "Press × 10 or ÷ 10 and every digit moves; the point stays"
  },
  "/interactive-tools/stage-3/number/ten-times-as-large/": {
    "label": "Ten Times as Large",
    "small": "Each digit moves one place; the point stays"
  },
  "/interactive-tools/stage-3/number/ten-times-as-large/?stage=2": {
    "label": "Ten Times as Large Stage 2",
    "small": "Whole numbers 10, 100 and 1000 times as large"
  },
  "/interactive-tools/stage-3/number/ten-times-as-large/lesson-plan.html": {
    "label": "Hands-on lesson",
    "small": "Students hold the digits and move: cards to print"
  },
  "/worksheet-creators/stage-3/number/ten-times-as-large.html": {
    "label": "One-page worksheet",
    "small": "Large print, one page for each level, with answers"
  },
  "/online-quizzes/stage-3/number/ten-times-as-large.html": {
    "label": "Ten Times as Large",
    "small": "6 to 8 questions, read aloud if you want"
  },
  "/online-quizzes/stage-2/number/ten-times-as-large.html": {
    "label": "Ten Times as Large Stage 2",
    "small": "Whole numbers 10, 100 and 1000 times as large"
  },
  "/interactive-tools/stage-3/number/multiply-divide-by-ten/flash-cards.html": {
    "label": "Class flash cards",
    "small": "The same moves as a whole-class card routine"
  },
  "/interactive-tools/stage-3/number/multiply-divide-by-ten/student-flash.html": {
    "label": "Student practice",
    "small": "Students practise the moves themselves"
  },
  "/interactive-tools/stage-3/number/same-number-new-name/": {
    "label": "Same Number, New Name",
    "small": "Trade ten for one, then fold a name away, to 1 billion"
  },
  "/interactive-tools/stage-3/number/same-number-new-name/?stage=2": {
    "label": "Same Number, New Name: Stage 2",
    "small": "Numbers to 6 digits"
  },
  "/interactive-tools/stage-3/number/same-number-new-name/lesson-plan.html": {
    "label": "Hands-on lesson",
    "small": "One page, with folding strips to print"
  },
  "/worksheet-creators/stage-3/number/same-number-new-name.html": {
    "label": "One-page worksheet",
    "small": "Large print, one page for each level, with answers"
  },
  "/online-quizzes/stage-3/number/same-number-new-name.html": {
    "label": "Same Number, New Name",
    "small": "6 to 8 questions, read aloud if you want"
  },
  "/online-quizzes/stage-2/number/same-number-new-name.html": {
    "label": "Same Number, New Name: Stage 2",
    "small": "Numbers to 6 digits"
  },
  "/interactive-tools/stage-3/number/does-longer-mean-larger/": {
    "label": "Does Longer Mean Larger?",
    "small": "Compare and order decimals, and find them on a line"
  },
  "/interactive-tools/stage-3/number/does-longer-mean-larger/?stage=2": {
    "label": "Does Longer Mean Larger? Stage 2",
    "small": "Compare tenths and hundredths"
  },
  "/interactive-tools/stage-3/number/does-longer-mean-larger/lesson-plan.html": {
    "label": "Hands-on lesson",
    "small": "One page, with a line to stand on and number cards"
  },
  "/worksheet-creators/stage-3/number/does-longer-mean-larger.html": {
    "label": "One-page worksheet",
    "small": "Large print, one page for each level, with answers"
  },
  "/online-quizzes/stage-3/number/does-longer-mean-larger.html": {
    "label": "Does Longer Mean Larger?",
    "small": "6 to 8 questions, read aloud if you want"
  },
  "/online-quizzes/stage-2/number/does-longer-mean-larger.html": {
    "label": "Does Longer Mean Larger? Stage 2",
    "small": "Compare tenths and hundredths"
  },
  "/interactive-tools/stage-3/number/cut-it-in-ten/": {
    "label": "Cut It in Ten",
    "small": "Tenths, hundredths and thousandths from one strip"
  },
  "/interactive-tools/stage-3/number/cut-it-in-ten/?stage=2": {
    "label": "Cut It in Ten Stage 2",
    "small": "Tenths and hundredths"
  },
  "/interactive-tools/stage-3/number/cut-it-in-ten/lesson-plan.html": {
    "label": "Hands-on lesson",
    "small": "One page, with a metre strip to cut and number cards"
  },
  "/worksheet-creators/stage-3/number/cut-it-in-ten.html": {
    "label": "One-page worksheet",
    "small": "Large print, one page for each level, with answers"
  },
  "/online-quizzes/stage-3/number/cut-it-in-ten.html": {
    "label": "Cut It in Ten",
    "small": "6 to 8 questions, read aloud if you want"
  },
  "/online-quizzes/stage-2/number/cut-it-in-ten.html": {
    "label": "Cut It in Ten Stage 2",
    "small": "Tenths and hundredths"
  },
  "/interactive-tools/stage-3/number/between-which-two/": {
    "label": "Between Which Two?",
    "small": "Order big numbers on a line, then round to the nearer one"
  },
  "/interactive-tools/stage-3/number/between-which-two/?stage=2": {
    "label": "Between Which Two? Stage 2",
    "small": "Numbers to 100 000"
  },
  "/interactive-tools/stage-3/number/between-which-two/lesson-plan.html": {
    "label": "Hands-on lesson",
    "small": "One page, with number cards for a rope line"
  },
  "/worksheet-creators/stage-3/number/between-which-two.html": {
    "label": "One-page worksheet",
    "small": "Large print, one page for each level, with answers"
  },
  "/online-quizzes/stage-3/number/between-which-two.html": {
    "label": "Between Which Two?",
    "small": "6 to 8 questions, read aloud if you want"
  },
  "/online-quizzes/stage-2/number/between-which-two.html": {
    "label": "Between Which Two? Stage 2",
    "small": "Numbers to 100 000"
  },
  "/online-quizzes/stage-3/number/whole-number-zoom.html": {
    "label": "Rounding whole numbers",
    "small": "Zoom in on the line and find halfway"
  },
  "/interactive-tools/stage-3/number/partition-splitter/": {
    "label": "Partition Splitter",
    "small": "Type any groups, trade ten for one, then rename"
  },
  "/interactive-tools/stage-3/number/partition-splitter/partition-flash.html": {
    "label": "Class flash cards",
    "small": "Partitioning as a whole-class card routine"
  },
  "/interactive-tools/stage-3/number/partition-splitter/student-flash.html": {
    "label": "Student practice",
    "small": "Students practise on their own"
  },
  "/interactive-tools/stage-4/algebra/collecting-like-terms/": {
    "label": "Are They the Same Kind? Collecting Like Terms",
    "small": "Drag terms on to each other, try numbers, and throw one away"
  },
  "/interactive-tools/stage-4/algebra/collecting-like-terms/questions.html": {
    "label": "Like Terms Questions",
    "small": "Same kind, join them, signs travel, and is it right: questions to check"
  },
  "/interactive-tools/stage-4/algebra/collecting-like-terms/lesson-plan.html": {
    "label": "Lesson plan",
    "small": "A full lesson with this tool"
  },
  "/interactive-tools/stage-4/algebra/two-ways-back/": {
    "label": "Two Ways Back: Solving x² = c",
    "small": "Stretch a square to either side of 0, close in on a root, and share squares"
  },
  "/interactive-tools/stage-4/algebra/two-ways-back/questions.html": {
    "label": "Two Ways Back Questions",
    "small": "Why two, exact or about, share first, formulas: questions to check"
  },
  "/interactive-tools/stage-4/algebra/whats-the-equation/": {
    "label": "What’s the Equation? Stories and Formulas",
    "small": "Build a story from pieces of bar, and stretch x until the rows match"
  },
  "/interactive-tools/stage-4/algebra/whats-the-equation/questions.html": {
    "label": "Story Questions",
    "small": "Which equation fits, write it and solve it, formulas, does it fit: questions to check"
  },
  "/interactive-tools/stage-4/algebra/keep-it-level/": {
    "label": "Keep It Level: Solving on the Scales",
    "small": "Drop things on the scales, take the same off both, and share into piles"
  },
  "/interactive-tools/stage-4/algebra/keep-it-level/questions.html": {
    "label": "Keep It Level Questions",
    "small": "One step, two steps, x on both sides, scales or line: questions to check"
  },
  "/interactive-tools/stage-4/algebra/is-it-true/": {
    "label": "Is It True? Expressions, Equations and Checking",
    "small": "Drop bags and 1s on the scales, find what is in a bag, and change n"
  },
  "/interactive-tools/stage-4/algebra/is-it-true/questions.html": {
    "label": "Is It True? Questions",
    "small": "Say it with a letter, expression or equation, test it, build one: questions to check"
  },
  "/interactive-tools/stage-4/algebra/double-numberline/": {
    "label": "One-Step Equations",
    "small": "Slide x + 5 = 7 along the line, and get back to x in one move"
  },
  "/interactive-tools/stage-4/algebra/double-numberline/questions.html": {
    "label": "One-Step Questions",
    "small": "Add or take away, multiply, divide, jump or share: questions to check"
  },
  "/interactive-tools/stage-4/algebra/double-numberline/lesson-plan.html": {
    "label": "Lesson plan",
    "small": "A full lesson with this tool"
  },
  "/interactive-tools/stage-4/algebra/multi-step-double-numberline/": {
    "label": "Multi-Step Equations",
    "small": "Slide 2x + 3 = 11 along the line, then undo one jump at a time"
  },
  "/interactive-tools/stage-4/algebra/multi-step-double-numberline/questions.html": {
    "label": "Multi-Step Questions",
    "small": "Two steps, brackets and fractions, both sides, more steps: questions to check"
  },
  "/interactive-tools/stage-5/algebra/keep-it-true/": {
    "label": "Keep It True",
    "small": "Solve equations: the same move on both sides"
  },
  "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/": {
    "label": "Where the Two Sides Meet",
    "small": "Solve equations with graphs: where the sides meet"
  },
  "/interactive-tools/stage-5/algebra/zero-product/": {
    "label": "Zero Product",
    "small": "Quadratic equations: a product is 0 only if a factor is 0"
  },
  "/interactive-tools/stage-5/algebra/two-lines-one-point/": {
    "label": "Two Lines, One Point",
    "small": "Simultaneous equations: graph, substitute, eliminate"
  },
  "/interactive-tools/stage-4/algebra/what-goes-into-every-term/": {
    "label": "What Goes Into Every Term?",
    "small": "Split 12x two ways, deal equal rows, and drag a tile to the front"
  },
  "/interactive-tools/stage-4/algebra/what-goes-into-every-term/questions.html": {
    "label": "What Goes Into Every Term? Questions",
    "small": "Made of, equal rows, a letter too, finished: questions to check"
  },
  "/interactive-tools/stage-4/algebra/groups-of-what/": {
    "label": "Groups of What?",
    "small": "Pull 3(x + 4) apart, sort the pieces, and push rectangles together"
  },
  "/interactive-tools/stage-4/algebra/groups-of-what/questions.html": {
    "label": "Groups of What? Questions",
    "small": "Brackets, more brackets, then collect, one law: questions to check"
  },
  "/interactive-tools/stage-4/algebra/does-the-order-matter/": {
    "label": "Does the Order Matter?",
    "small": "Swap cards, slide the loop, stretch 3a × 2b, and deal 12x into rows"
  },
  "/interactive-tools/stage-4/algebra/does-the-order-matter/questions.html": {
    "label": "Does the Order Matter? Questions",
    "small": "Swap, group, multiply, divide, all together: questions to check"
  },
  "/interactive-tools/stage-4/algebra/how-would-you-say-it/": {
    "label": "How Would You Say It?",
    "small": "Put words together, put steps in order, and pull a pattern up or down"
  },
  "/interactive-tools/stage-4/algebra/how-would-you-say-it/questions.html": {
    "label": "How Would You Say It? Questions",
    "small": "Build what you hear, which comes first, say it back, patterns: questions to check"
  },
  "/worksheet-creators/stage-4/algebra/letters-words-and-patterns.html": {
    "label": "Letters, Words and Patterns",
    "small": "Letters, words and patterns on paper; cards to match a sentence and its expression"
  },
  "/worksheet-creators/stage-4/algebra/laws-multiplying-and-dividing.html": {
    "label": "Laws, Multiplying and Dividing",
    "small": "Turn a rectangle, cut it into tiles, ring the groups, cross out pairs that are 1"
  },
  "/online-quizzes/stage-4/algebra/letters-and-terms/pronumerals-words-and-patterns.html": {
    "label": "Pronumerals, Words and Patterns",
    "small": "What a letter stands for, writing it short, words, stories and patterns"
  },
  "/online-quizzes/stage-4/algebra/letters-and-terms/multiplying-dividing-and-mixed-operations.html": {
    "label": "Multiplying, Dividing and Mixed Operations",
    "small": "What can be swapped, 3a × 2b, 12x ÷ 4x, and what comes first"
  },
  "/worksheet-creators/stage-4/algebra/brackets-and-factorising.html": {
    "label": "Brackets and Factorising",
    "small": "Rows to draw, areas in parts, equal rows; bars to deal out and cards to match"
  },
  "/online-quizzes/stage-4/algebra/letters-and-terms/brackets-and-expanding.html": {
    "label": "Brackets and Expanding",
    "small": "3(x + 4) as 3 groups, test it with a number, then collect like terms"
  },
  "/online-quizzes/stage-4/algebra/letters-and-terms/factorising.html": {
    "label": "Factorising",
    "small": "Equal rows, the highest common factor, a letter in every term, and is it finished?"
  },
  "/online-quizzes/stage-4/algebra/letters-and-terms/algebraic-techniques-mixed.html": {
    "label": "Algebraic Techniques: Mixed",
    "small": "Two questions from each quiz, one on like terms and one on substitution"
  },
  "/interactive-tools/stage-4/algebra/what-can-n-be/": {
    "label": "What Can n Be?",
    "small": "Drop a number on n, fill a basket, write it short, and move the terms"
  },
  "/interactive-tools/stage-4/algebra/what-can-n-be/questions.html": {
    "label": "What Can n Be? Questions",
    "small": "One, some or any, a number not a thing, write it short, the parts: questions to check"
  },
  "/interactive-tools/stage-4/algebra/number-groups/": {
    "label": "How Many Groups Now? Collecting Like Terms",
    "small": "Push piles of bars together, change the size, cut them, and take some away"
  },
  "/interactive-tools/stage-4/algebra/number-groups/questions.html": {
    "label": "Groups Questions",
    "small": "Count the groups, any size, take some away, same size: questions to check"
  },
  "/interactive-tools/stage-4/algebra/number-groups/lesson-plan.html": {
    "label": "Lesson plan",
    "small": "A full lesson with this tool"
  },
  "/interactive-tools/stage-4/algebra/substitution/": {
    "label": "What Comes Out? Substitution in Algebra",
    "small": "Slide x along a line, drag the machine's boxes, use two letters, and go below zero"
  },
  "/interactive-tools/stage-4/algebra/substitution/questions.html": {
    "label": "Substitution Questions",
    "small": "Put it in, what first, two letters, and negatives: questions to check"
  },
  "/interactive-tools/stage-4/algebra/substitution/lesson-plan.html": {
    "label": "Lesson plan",
    "small": "Function machines to substitution"
  },
  "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/lesson-plan.html": {
    "label": "Lesson plan",
    "small": "An ELPSA sequence built around this tool"
  },
  "/interactive-tools/stage-4/number/factor-circles/lesson-plan.html": {
    "label": "Lesson plan",
    "small": "A lesson built around the circles"
  },
  "/interactive-tools/stage-4/number/how-far-which-way/": {
    "label": "How Far, Which Way? Size and Order",
    "small": "Which way from zero, how far, which is greater, in order, and clues"
  },
  "/interactive-tools/stage-4/number/how-far-which-way/?tab=1&level=sweet&stage=3": {
    "label": "How Far, Which Way? Integers on a Number Line",
    "small": "The sea, a thermometer and a lift: which way from zero, and how far"
  },
  "/interactive-tools/stage-4/number/what-is-the-minus-doing/": {
    "label": "What Is the Minus Doing? Adding and Subtracting",
    "small": "Read each sign, arrows and zero pairs side by side, stories, same or different"
  },
  "/interactive-tools/stage-4/number/why-is-it-positive/": {
    "label": "Why Is It Positive? Multiplying and Dividing",
    "small": "Groups in, groups out, undo it, and the sign of a chain"
  },
  "/worksheet-creators/stage-4/number/powers-and-prime-factors.html": {
    "label": "Powers and Prime Factors",
    "small": "Powers, divisibility tests and factor trees to finish or draw; matching cards"
  },
  "/online-quizzes/stage-4/number/powers-and-roots/powers-and-index-notation.html": {
    "label": "Powers and Index Notation",
    "small": "Base and index, squares and cubes, powers of 10, what comes first"
  },
  "/online-quizzes/stage-4/number/powers-and-roots/divisibility-and-prime-factors.html": {
    "label": "Divisibility and Prime Factors",
    "small": "Tests for 2, 3, 4, 5, 6 and 10, factor trees to build, index form"
  },
  "/worksheet-creators/stage-4/number/roots-and-index-laws.html": {
    "label": "Roots and Index Laws",
    "small": "Roots on a times table chart, exact or about, and the index laws with numbers; matching cards"
  },
  "/online-quizzes/stage-4/number/powers-and-roots/square-roots-and-cube-roots.html": {
    "label": "Square Roots and Cube Roots",
    "small": "Mark a root on the chart, estimate, exact or about, √(4 × 9), how far the bar goes"
  },
  "/online-quizzes/stage-4/number/powers-and-roots/index-laws-with-numbers.html": {
    "label": "Index Laws with Numbers",
    "small": "Multiply, divide, a power of a power, an index of 0, and which can’t be joined"
  },
  "/online-quizzes/stage-4/number/powers-and-roots/indices-mixed.html": {
    "label": "Indices: Mixed",
    "small": "Three on powers, two on prime factors, three on roots, two on the index laws"
  },
  "/interactive-tools/stage-4/number/how-long-is-the-edge/": {
    "label": "How Long Is the Edge?",
    "small": "Square roots and cube roots, estimated on the times table chart"
  },
  "/interactive-tools/stage-4/number/how-long-is-the-edge/chart.html": {
    "label": "Pages to print: Lay It on the Chart",
    "small": "A chart, squares to cut out, a student page and a teacher note"
  },
  "/interactive-tools/stage-4/number/what-is-it-made-of/": {
    "label": "What Is It Made Of?",
    "small": "Divisibility tests and why they work, prime factors, squares and cubes"
  },
  "/interactive-tools/stage-4/number/what-is-it-made-of/prime-tiles.html": {
    "label": "Pages to print: Prime Tiles",
    "small": "Tiles to cut out, a student page with a game, and a teacher note"
  },
  "/interactive-tools/stage-4/number/what-is-the-little-number-doing/": {
    "label": "What Is the Little Number Doing?",
    "small": "Index notation, squares and cubes, powers of 10, and what an index belongs to"
  },
  "/interactive-tools/stage-4/number/what-is-the-little-number-doing/fold-it.html": {
    "label": "Page to print: Fold It",
    "small": "Fold paper in half again and again and count the layers, with a teacher note"
  },
  "/interactive-tools/stage-4/number/where-do-the-brackets-go/": {
    "label": "Where Do the Brackets Go? Four Operations",
    "small": "Move brackets, hidden brackets, stories, and the calculator"
  },
  "/interactive-tools/stage-4/number/integer-addition/": {
    "label": "Adding and Subtracting Integers"
  },
  "/interactive-tools/stage-4/number/integer-combined-signs/": {
    "label": "Integers: Combined Signs"
  },
  "/interactive-tools/stage-4/number/integer-combined-signs/lesson-plan.html": {
    "label": "Lesson plan",
    "small": "ELPSA sequence for this tool"
  },
  "/interactive-tools/stage-4/number/negatives-on-the-number-line/": {
    "label": "Number Line: Missing Value"
  },
  "/interactive-tools/stage-4/statistics-probability/bin-toss/student-interactive/": {
    "label": "Student Interactive",
    "small": "3D game: throw, collect data, run the stall"
  },
  "/interactive-tools/stage-5/algebra/algebraic-fractions/?tab=2": {
    "label": "Binomial numerators",
    "small": "The Path tab: (x + 1)/2 − (x − 2)/3: MA5-ALG-P-02"
  },
  "/interactive-tools/stage-5/algebra/complete-the-square/?tab=1": {
    "label": "Completed square form",
    "small": "x² + 6x + 11 = (x + 3)² + 2: MA5-ALG-P-02"
  },
  "/interactive-tools/stage-5/algebra/complete-the-square/?tab=2": {
    "label": "Solve by completing the square",
    "small": "MA5-EQU-P-01"
  },
  "/interactive-tools/stage-5/algebra/complete-the-square/?tab=3": {
    "label": "Prove the quadratic formula",
    "small": "MA5-EQU-P-02"
  },
  "/interactive-tools/stage-5/algebra/zero-product/?tab=2": {
    "label": "Factorise first",
    "small": "Monic: make one side 0, then the area model: MA5-EQU-P-01"
  },
  "/interactive-tools/stage-5/algebra/zero-product/?tab=3": {
    "label": "Non-monic",
    "small": "Split the middle with a × c: MA5-EQU-P-02"
  },
  "/interactive-tools/stage-5/algebra/zero-product/?tab=4": {
    "label": "Choose a method",
    "small": "Factorise, complete the square, the formula or a graph: MA5-EQU-P-02"
  },
  "/interactive-tools/stage-5/algebra/expanding-brackets/?stage=4": {
    "label": "Stage 4 version",
    "small": "One bracket, positive terms: MA4-ALG-C-01"
  },
  "/interactive-tools/stage-5/algebra/factorising/?tab=3": {
    "label": "Non-monic quadratics",
    "small": "Opens on the Non-monic tab: MA5-ALG-P-02"
  },
  "/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/lesson-plan.html": {
    "label": "Lesson plan: introducing the unit circle",
    "small": "ELPSA sequence with notice and wonder"
  },
  "/interactive-tools/stage-5/number/index-laws/numbers.html": {
    "label": "Index Laws with Numbers",
    "small": "Stage 4, no letters: join the rows, pair them up, copies of copies, can you join them?"
  },
  "/interactive-tools/stage-5/number/index-laws/?tab=4": {
    "label": "Below the line",
    "small": "Negative indices, Path: MA5-IND-P-01"
  },
  "/interactive-tools/stage-5/number/powers-ladder/numbers.html": {
    "label": "The Powers Ladder with Numbers",
    "small": "Stage 4, no letters: down to the index 0, climb and step down, many ladders"
  },
  "/interactive-tools/stage-5/algebra/where-did-the-x-go/": {
    "label": "Where Did the x Go? Multiplying and Dividing Algebraic Fractions",
    "small": "Why the x stays, turns into x², or goes"
  },
  "/interactive-tools/stage-5/algebra/where-did-the-x-go/lesson-plan.html": {
    "label": "Lesson plan: Everyone’s x Is Different",
    "small": "50 minutes, in pairs: fold and cut strips of different lengths, and compare the answers"
  },
  "/worksheet-creators/stage-5/algebra/multiplying-and-dividing-algebraic-fractions.html": {
    "label": "Multiplying and Dividing Algebraic Fractions",
    "small": "Strips and squares to cut up and shade, how many fit, all four; cards to match"
  },
  "/online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/multiplying-algebraic-fractions.html": {
    "label": "Multiplying Algebraic Fractions",
    "small": "A part of a part, lots of it, and x × x as an area; then simplify first"
  },
  "/online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/dividing-algebraic-fractions.html": {
    "label": "Dividing Algebraic Fractions",
    "small": "How many fit, the bit left over, find the whole, then turn it over"
  },
  "/online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/algebraic-fractions-all-four.html": {
    "label": "Algebraic Fractions: All Four Operations",
    "small": "The same two fractions with +, −, × and ÷, side by side"
  },
  "/interactive-tools/stage-3/number/fraction-of-amount-division/": {
    "label": "How Much Is One Part? Fraction of an Amount",
    "small": "Move the cut, take some parts, change the amount, and compare two amounts"
  },
  "/interactive-tools/stage-3/number/fraction-of-amount-division/questions.html": {
    "label": "Fraction of an Amount Questions",
    "small": "Find it, five ways to write it, and which is more: questions to check"
  },
  "/interactive-tools/stage-4/number/fraction-to-percentage/": {
    "label": "What Is It Out of 100? Fractions and Percentages",
    "small": "Drag along one line, paint a hundred squares, and build it from ones you know"
  },
  "/interactive-tools/stage-4/number/fraction-to-percentage/questions.html": {
    "label": "Percentage Questions",
    "small": "Fraction to %, % to fraction, and use one you know: questions to check"
  },
  "/interactive-tools/stage-4/number/multiplying-fractions-area-model/": {
    "label": "What Is a Part of a Part? Multiplying Fractions",
    "small": "Drag both edges of a square, pull them past 1, and do it in tenths"
  },
  "/interactive-tools/stage-4/number/multiplying-fractions-area-model/questions.html": {
    "label": "Multiplying Fractions Questions",
    "small": "A part of a part, mixed numbers, bigger parts, and tenths: questions to check"
  },
  "/interactive-tools/stage-4/number/how-many-fit/": {
    "label": "How Many Fit? Multiplying and Dividing",
    "small": "Fractions and decimals: bigger or smaller, rectangles, and why you turn it over"
  },
  "/interactive-tools/stage-4/number/percent-of-what/": {
    "label": "100% of What? Percentages",
    "small": "Part of what, up and down, back to the start, GST, profit and loss"
  },
  "/interactive-tools/stage-4/number/which-is-bigger/": {
    "label": "Which Is Bigger? Comparing and Ordering",
    "small": "What fits both, the same amount, and which is bigger on one number line"
  },
  "/interactive-tools/stage-5/number/real-numbers/?stage=4": {
    "label": "Stage 4 version",
    "small": "Decimals that stop or loop, and irrational numbers: MA4-FRC-C-01"
  },
  "/interactive-tools/stage-5/number/powers-ladder/?tab=3": {
    "label": "Letters",
    "small": "The same ladder with a letter, Path: MA5-IND-P-01"
  },
  "/interactive-tools/stage-5/number/powers-ladder/?tab=4": {
    "label": "Between the rungs",
    "small": "Fractional indices, Path: MA5-IND-P-02"
  },
  "/online-quizzes/stage-3/number/addition-compensation.html": {
    "label": "Student quiz",
    "small": "Five levels, ten questions, saved to the dashboard"
  },
  "/online-quizzes/stage-3/number/constant-difference.html": {
    "label": "Student quiz",
    "small": "Five levels, ten questions, saved to the dashboard"
  },
  "/online-quizzes/stage-3/number/division-grouping.html": {
    "label": "Student quiz",
    "small": "Sweet to Spicy: the tool in the student's hands, then taken away"
  },
  "/online-quizzes/stage-3/number/fraction-of-amount-division.html": {
    "label": "Student quiz",
    "small": "Sweet to Spicy, with the bar as a model"
  },
  "/online-quizzes/stage-3/number/multiply-divide-by-ten.html": {
    "label": "Multiply and divide by 10",
    "small": "The calculations: 12 questions, to 1000 and with decimals"
  },
  "/online-quizzes/stage-4/algebra/collecting-like-terms.html": {
    "label": "Student quiz",
    "small": "Saves to the student dashboard"
  },
  "/online-quizzes/stage-4/algebra/counting-strategies-all-quadrants.html": {
    "label": "All Quadrants",
    "small": "The same ladder into the negatives"
  },
  "/online-quizzes/stage-4/algebra/counting-strategies-first-quadrant.html": {
    "label": "First Quadrant",
    "small": "Sweet to Spicy — counting, tables, plotting, stories"
  },
  "/online-quizzes/stage-4/algebra/double-numberline/student-quiz-add-subtract.html": {
    "label": "Add / Subtract",
    "small": "Saves to the student dashboard"
  },
  "/online-quizzes/stage-4/algebra/double-numberline/student-quiz-mult-div.html": {
    "label": "Multiply / Divide",
    "small": "Saves to the student dashboard"
  },
  "/online-quizzes/stage-4/algebra/double-numberline/student-quiz.html": {
    "label": "Mixed",
    "small": "Saves to the student dashboard"
  },
  "/online-quizzes/stage-4/algebra/multi-step-equations/fractions-harder.html": {
    "label": "Fractions and Harder Ones",
    "small": "(x + 7)/2 = x + 2, two brackets"
  },
  "/online-quizzes/stage-4/algebra/multi-step-equations/mixed.html": {
    "label": "Mixed",
    "small": "Every kind"
  },
  "/online-quizzes/stage-4/algebra/multi-step-equations/pronumerals-both-sides.html": {
    "label": "Pronumerals on Both Sides",
    "small": "5x + 2 = 3x + 10, 3(x + 2) = x + 14"
  },
  "/online-quizzes/stage-4/algebra/multi-step-equations/two-step-grouping.html": {
    "label": "Two-Step with Grouping",
    "small": "3(x + 2) = 15, (x − 1)/4 = 3"
  },
  "/online-quizzes/stage-4/algebra/multi-step-equations/two-step.html": {
    "label": "Two-Step Equations",
    "small": "3x + 4 = 19, x/4 + 3 = 5, 10 − 2x = 4"
  },
  "/online-quizzes/stage-4/algebra/number-groups.html": {
    "label": "Student quiz",
    "small": "Saves to the student dashboard"
  },
  "/online-quizzes/stage-4/algebra/solving-equations/expressions-equations-and-checking.html": {
    "label": "Expressions, Equations and Checking",
    "small": "What = says, words into algebra, and testing a number"
  },
  "/online-quizzes/stage-4/algebra/solving-equations/solving-on-the-scales.html": {
    "label": "Solving on the Scales",
    "small": "Make the moves on the scales, then write each line of working"
  },
  "/online-quizzes/stage-4/algebra/solving-equations/stories-and-formulas.html": {
    "label": "Stories and Formulas",
    "small": "A story, its bar model and its equation; numbers into a formula"
  },
  "/online-quizzes/stage-4/algebra/solving-equations/solving-x-squared-equals-c.html": {
    "label": "Solving x² = c",
    "small": "Two answers, one or none; exact with √, or rounded"
  },
  "/online-quizzes/stage-4/algebra/solving-equations/equations-mixed.html": {
    "label": "Equations: Mixed",
    "small": "Three on what = says, three on solving, two stories, two on x² = c"
  },
  "/online-quizzes/stage-4/algebra/substitution.html": {
    "label": "Student quiz",
    "small": "Practise substitution"
  },
  "/online-quizzes/stage-4/measurement-space/area-model.html": {
    "label": "Multiplication",
    "small": "Split the model yourself, Sweet to Spicy, saves to the dashboard"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-a-parallelogram.html": {
    "label": "Student quiz",
    "small": "Sweet to Spicy, saves to the dashboard"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-a-trapezium.html": {
    "label": "Student quiz",
    "small": "Sweet to Spicy, saves to the dashboard"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-a-triangle.html": {
    "label": "Student quiz",
    "small": "Area of a triangle, saves to the dashboard"
  },
  "/online-quizzes/stage-4/measurement-space/circumference.html": {
    "label": "Student quiz",
    "small": "Parts of a circle, circumference and the perimeter of sectors — Sweet to Spicy"
  },
  "/online-quizzes/stage-4/measurement-space/length/cuts-and-methods.html": {
    "label": "Cuts and Methods",
    "small": "Which lengths do you need, what a cut does to the edge, and which method is quicker"
  },
  "/online-quizzes/stage-4/measurement-space/length/circles-and-pi.html": {
    "label": "Circles and π",
    "small": "Parts of a circle, 3 and a bit times across, wheels, and back from round to across"
  },
  "/online-quizzes/stage-4/measurement-space/length/arcs-and-edges.html": {
    "label": "Arcs and Edges",
    "small": "Fractions of the way round, arcs, and the edge of sectors, joined shapes and running tracks"
  },
  "/online-quizzes/stage-4/measurement-space/length/mixed.html": {
    "label": "Length: Mixed",
    "small": "The whole topic, with some that need two ideas"
  },
  "/online-quizzes/stage-4/measurement-space/perimeter-area-rectangle.html": {
    "label": "Area & Perimeter",
    "small": "Pieces, adding the edges, cut-outs, saves to the dashboard"
  },
  "/online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html": {
    "label": "Student quiz",
    "small": "Sweet to Spicy: the tool in the student's hands, then taken away"
  },
  "/online-quizzes/stage-4/measurement-space/reading-a-protractor.html": {
    "label": "Student quiz",
    "small": "Read the protractor"
  },
  "/online-quizzes/stage-4/number/adding-subtracting-fractions.html": {
    "label": "Student quiz",
    "small": "Five levels, secure login, saves to the dashboard"
  },
  "/online-quizzes/stage-4/number/decimal-zoom.html": {
    "label": "Rounding decimals (Stage 4)",
    "small": "Rounding decimals on the zooming line"
  },
  "/online-quizzes/stage-4/number/factor-circles.html": {
    "label": "Student quiz",
    "small": "Saves to the student dashboard"
  },
  "/online-quizzes/stage-4/number/fraction-thinking-quest.html": {
    "label": "Fractions on the Number Line",
    "small": "Eight stages from placing a fraction to convincing someone"
  },
  "/online-quizzes/stage-4/number/fraction-to-percentage.html": {
    "label": "Student quiz",
    "small": "Four levels, secure login, saves to the dashboard"
  },
  "/online-quizzes/stage-4/number/integer-addition.html": {
    "label": "Student quiz",
    "small": "Saves to the student dashboard"
  },
  "/online-quizzes/stage-4/number/integer-combined-signs.html": {
    "label": "Student quiz",
    "small": "Combined signs, saves to the dashboard"
  },
  "/online-quizzes/stage-4/number/negatives-on-the-number-line.html": {
    "label": "Student quiz",
    "small": "Integers on a number line, Sweet to Extra Hot: find one jump, count to the box, place a number between…"
  },
  "/interactive-tools/stage-4/ratios-rates/how-many-times-as-much/": {
    "label": "How Many Times as Much? Comparing with Ratios",
    "small": "Compare, equal ratios and simplest form, a part of the whole"
  },
  "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/": {
    "label": "What Is One Box Worth? The Stacked Bar Model",
    "small": "Where the amount goes, sharing, one part or the gap, mixes and scales"
  },
  "/interactive-tools/stage-4/ratios-rates/is-it-worth-it/": {
    "label": "Is It Worth It? Best Buys, Speed and Other Rates",
    "small": "Best buys, speed, everyday rates, and lines that become a graph"
  },
  "/interactive-tools/stage-4/ratios-rates/can-you-stack-them/": {
    "label": "Can You Stack Them? From Ratios to Rates",
    "small": "Ratio or rate, what goes with 1, along and across, km/h to m/s"
  },
  "/online-quizzes/stage-4/ratios-rates/comparing-and-simplifying-ratios.html": {
    "label": "Comparing and Simplifying Ratios",
    "small": "The same ratio, simplest form, a part of what, which is stronger"
  },
  "/online-quizzes/stage-4/ratios-rates/rates-and-their-units.html": {
    "label": "Rates and Their Units",
    "small": "Ratio or rate, what goes with 1, other units, km/h and m/s"
  },
  "/online-quizzes/stage-4/ratios-rates/best-buys-speed-and-other-rates.html": {
    "label": "Best Buys, Speed and Other Rates",
    "small": "The better buy two ways, distance and time, is it a rate at all?"
  },
  "/online-quizzes/stage-4/ratios-rates/distance-time-graphs.html": {
    "label": "Distance–Time Graphs",
    "small": "Read, find speeds, match stories, and draw by dragging from Medium"
  },
  "/online-quizzes/stage-4/ratios-rates/ratios-and-rates-mixed.html": {
    "label": "Ratios and Rates: Mixed",
    "small": "Ten from the whole topic: four on ratios, six on rates"
  },
  "/online-quizzes/stage-4/ratios-rates/stacked-bar-ratio.html": {
    "label": "Ratio Problems",
    "small": "Where the amount goes, one box, mixes and changes, scales"
  },
  "/online-quizzes/stage-5/algebra/algebraic-fractions-binomial.html": {
    "label": "Binomial Numerators",
    "small": "The Path tab's quiz, Sweet to Spicy: (x + 1)/2 − (x − 2)/3 in two lanes"
  },
  "/online-quizzes/stage-5/algebra/algebraic-fractions.html": {
    "label": "Student quiz",
    "small": "This tool's quiz, Sweet to Spicy, with the bar model beside every question"
  },
  "/online-quizzes/stage-5/algebra/complete-the-square/completed-square-form.html": {
    "label": "Completed Square Form",
    "small": "x² + 6x + 11 = (x + 3)² + 2, Sweet to Spicy"
  },
  "/online-quizzes/stage-5/algebra/complete-the-square/solve.html": {
    "label": "Solve",
    "small": "Add the corner to both sides, Sweet to Spicy"
  },
  "/online-quizzes/stage-5/algebra/complete-the-square/mixed.html": {
    "label": "Mixed",
    "small": "Both halves, and the formula's proof at Spicy"
  },
  "/online-quizzes/stage-5/algebra/expanding-brackets/expand-and-simplify.html": {
    "label": "Expand and Simplify",
    "small": "3(x + 2) − 2(x − 5)"
  },
  "/online-quizzes/stage-5/algebra/expanding-brackets/mixed.html": {
    "label": "Mixed",
    "small": "All three kinds on one quiz"
  },
  "/online-quizzes/stage-5/algebra/expanding-brackets/one-bracket.html": {
    "label": "One Bracket",
    "small": "3(x − 4), −2(x + 5): saves to the student dashboard"
  },
  "/online-quizzes/stage-5/algebra/expanding-brackets/two-brackets.html": {
    "label": "Binomial Products",
    "small": "(x + 3)(x − 2)"
  },
  "/online-quizzes/stage-5/algebra/factorising/common-factor.html": {
    "label": "Common Factor",
    "small": "12x + 18, 6x² + 9x: saves to the student dashboard"
  },
  "/online-quizzes/stage-5/algebra/factorising/mixed.html": {
    "label": "Mixed",
    "small": "All three kinds on one quiz"
  },
  "/online-quizzes/stage-5/algebra/factorising/monic.html": {
    "label": "Monic Quadratics",
    "small": "x² + 7x + 12, x² − 49"
  },
  "/online-quizzes/stage-5/algebra/factorising/non-monic.html": {
    "label": "Non-monic Quadratics",
    "small": "2x² + 7x + 3, 4x² − 9"
  },
  "/online-quizzes/stage-5/algebra/keep-it-true/choose-the-move.html": {
    "label": "Choose the Move",
    "small": "What was done to both sides, the next line, still true?"
  },
  "/online-quizzes/stage-5/algebra/keep-it-true/clear-the-fractions.html": {
    "label": "Clear the Fractions",
    "small": "The lowest common denominator, then every term multiplied"
  },
  "/online-quizzes/stage-5/algebra/keep-it-true/words-and-formulas.html": {
    "label": "Words and Formulas",
    "small": "Write the equation from a story; substitute into a formula"
  },
  "/online-quizzes/stage-5/algebra/keep-it-true/inequalities.html": {
    "label": "Inequalities",
    "small": "Number lines, the sign turned round, solve and graph"
  },
  "/online-quizzes/stage-5/algebra/keep-it-true/change-the-subject.html": {
    "label": "Change the Subject",
    "small": "Undo what was done to the letter, last thing first"
  },
  "/online-quizzes/stage-5/algebra/keep-it-true/mixed.html": {
    "label": "Mixed",
    "small": "Two from each of the five parts"
  },
  "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/solve-by-graphing.html": {
    "label": "Solve by Graphing",
    "small": "Where the graphs meet, how many, inequalities, estimate"
  },
  "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/squares-and-cubes.html": {
    "label": "Squares and Cubes",
    "small": "Two square roots, one cube root, exact and 2 d.p."
  },
  "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/mixed.html": {
    "label": "Mixed",
    "small": "From both parts"
  },
  "/online-quizzes/stage-5/algebra/zero-product/zero-product-and-monic.html": {
    "label": "Zero Product and Monic",
    "small": "A product is 0, the area model, factorise, make one side 0"
  },
  "/online-quizzes/stage-5/algebra/zero-product/non-monic.html": {
    "label": "Non-monic",
    "small": "A number in front of x²: divide first, split the middle with a × c"
  },
  "/online-quizzes/stage-5/algebra/zero-product/choose-a-method.html": {
    "label": "Choose a Method",
    "small": "b² − 4ac, factorise, complete the square, the formula"
  },
  "/online-quizzes/stage-5/algebra/zero-product/mixed.html": {
    "label": "Mixed",
    "small": "From all three parts"
  },
  "/online-quizzes/stage-5/measurement-space/magnitude/scientific-notation.html": {
    "label": "Scientific Notation",
    "small": "Prefixes, write it and back, order, multiply and divide, estimate"
  },
  "/online-quizzes/stage-5/measurement-space/magnitude/rounding-significant-figures.html": {
    "label": "Rounding and Significant Figures",
    "small": "Decimal places, significant figures, truncating, round at the end"
  },
  "/online-quizzes/stage-5/measurement-space/magnitude/absolute-percentage-error.html": {
    "label": "Absolute and Percentage Error",
    "small": "Precision, half a division, the limits, percentage error, more accurate"
  },
  "/online-quizzes/stage-5/measurement-space/magnitude/mixed.html": {
    "label": "Mixed",
    "small": "From all three parts"
  },
  "/online-quizzes/stage-5/algebra/two-lines-one-point/graphically.html": {
    "label": "Graphically",
    "small": "Tables of pairs, read where the lines cross, estimate then exact"
  },
  "/online-quizzes/stage-5/algebra/two-lines-one-point/substitution.html": {
    "label": "Substitution",
    "small": "Put one into the other, in brackets"
  },
  "/online-quizzes/stage-5/algebra/two-lines-one-point/elimination.html": {
    "label": "Elimination",
    "small": "Receipts first, then add or take away the equations"
  },
  "/online-quizzes/stage-5/algebra/two-lines-one-point/word-problems.html": {
    "label": "Word Problems",
    "small": "Two facts, two equations, one answer"
  },
  "/online-quizzes/stage-5/algebra/two-lines-one-point/mixed.html": {
    "label": "Mixed",
    "small": "From all four parts"
  },
  "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/add-and-subtract.html": {
    "label": "Add and Subtract",
    "small": "Pronumerals and indices underneath"
  },
  "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/mixed.html": {
    "label": "Mixed",
    "small": "All three on one quiz"
  },
  "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/multiply-and-divide.html": {
    "label": "Multiply and Divide",
    "small": "Turn the second over, then one fraction"
  },
  "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/simplify.html": {
    "label": "Simplify",
    "small": "12a²b over 18ab³: saves to the student dashboard"
  },
  "/online-quizzes/stage-5/algebra/special-products/difference-of-two-squares.html": {
    "label": "Difference of Two Squares",
    "small": "(a + b)(a − b), Sweet to Spicy"
  },
  "/online-quizzes/stage-5/algebra/special-products/mixed.html": {
    "label": "Mixed",
    "small": "All three, and spotting which one"
  },
  "/online-quizzes/stage-5/algebra/special-products/perfect-squares.html": {
    "label": "Perfect Squares",
    "small": "(a + b)² and (a − b)², Sweet to Spicy"
  },
  "/online-quizzes/stage-5/number/commission-piecework-royalties.html": {
    "label": "Student quiz",
    "small": "Ten questions, Sweet to Spicy, with these number lines and a calculator"
  },
  "/online-quizzes/stage-5/number/compound-interest.html": {
    "label": "Student quiz",
    "small": "Ten questions, Sweet to Spicy, with these bars and a calculator"
  },
  "/online-quizzes/stage-5/number/earning-money.html": {
    "label": "Student quiz",
    "small": "Ten questions, Sweet to Spicy, with these number lines"
  },
  "/online-quizzes/stage-5/number/income-tax.html": {
    "label": "Student quiz",
    "small": "Ten questions with this graph beside each one"
  },
  "/online-quizzes/stage-5/number/index-laws/divide.html": {
    "label": "Dividing",
    "small": "Dividing and the zero index"
  },
  "/online-quizzes/stage-5/number/index-laws/mixed.html": {
    "label": "Mixed",
    "small": "Multiplying, dividing and powers together"
  },
  "/online-quizzes/stage-5/number/index-laws/multiply.html": {
    "label": "Multiplying",
    "small": "Index laws: saves to the student dashboard"
  },
  "/online-quizzes/stage-5/number/index-laws/negative-indices.html": {
    "label": "Negative Indices",
    "small": "Path: below the line"
  },
  "/online-quizzes/stage-5/number/index-laws/powers.html": {
    "label": "Powers",
    "small": "Powers of powers, products and fractions"
  },
  "/online-quizzes/stage-5/number/leave-loading.html": {
    "label": "Student quiz",
    "small": "Ten questions, Sweet to Spicy, with these number lines and a calculator"
  },
  "/online-quizzes/stage-5/number/paying-over-time.html": {
    "label": "Student quiz",
    "small": "Ten questions with the staircase beside each one"
  },
  "/online-quizzes/stage-5/number/powers-ladder/fractional-indices.html": {
    "label": "Fractional Indices",
    "small": "A root as an index, m over n, surd form, find the index"
  },
  "/online-quizzes/stage-5/number/powers-ladder/index-form.html": {
    "label": "Index Form",
    "small": "The zero index, negative indices, many ladders"
  },
  "/online-quizzes/stage-5/number/powers-ladder/mixed.html": {
    "label": "Mixed",
    "small": "Index form and fractional indices together"
  },
  "/online-quizzes/stage-5/number/real-numbers/decimal-to-fraction.html": {
    "label": "Decimal to Fraction",
    "small": "Place value, then recurring decimals by shift and subtract"
  },
  "/online-quizzes/stage-5/number/real-numbers/fraction-to-decimal.html": {
    "label": "Fraction to Decimal",
    "small": "Short division, dot notation, stop or repeat"
  },
  "/online-quizzes/stage-5/number/real-numbers/mixed.html": {
    "label": "Mixed",
    "small": "All three parts together"
  },
  "/online-quizzes/stage-5/number/real-numbers/rational-or-irrational.html": {
    "label": "Rational or Irrational?",
    "small": "Square roots on the number line, exact lengths, why root 2"
  },
  "/online-quizzes/stage-5/number/surds/add-and-subtract.html": {
    "label": "Add and Subtract",
    "small": "Like surds, simplify first, lengths end to end"
  },
  "/online-quizzes/stage-5/number/surds/expand.html": {
    "label": "Expand",
    "small": "The area model, perfect squares, the difference of two squares"
  },
  "/online-quizzes/stage-5/number/surds/mixed.html": {
    "label": "Mixed",
    "small": "All four parts together"
  },
  "/online-quizzes/stage-5/number/surds/multiply-and-divide.html": {
    "label": "Multiply, Divide and Rationalise",
    "small": "Lengths make an area, the missing side, root b over root b"
  },
  "/online-quizzes/stage-5/number/surds/roots-and-simplify.html": {
    "label": "Roots and Simplify",
    "small": "Square roots, surd or not, cut the square to simplify"
  },
  "/online-quizzes/stage-5/number/simple-interest.html": {
    "label": "Student quiz",
    "small": "Ten questions, Sweet to Spicy, with these number lines and a calculator"
  },
  "/worksheet-creators/stage-3/number/division-grouping.html": {
    "label": "Worksheet creator",
    "small": "Printable A4: bubbles to fill, the ladder, remainders, use it"
  },
  "/worksheet-creators/stage-3/number/fraction-of-amount-division.html": {
    "label": "Worksheet creator",
    "small": "Printable sheets: bar, five forms, build the whole"
  },
  "/worksheet-creators/stage-3/number/multiply-divide-by-ten.html": {
    "label": "Multiply and divide by 10",
    "small": "Worksheet creator for the calculations, with answers"
  },
  "/worksheet-creators/stage-3/number/ratio-table-division.html": {
    "label": "Worksheet creator",
    "small": "Printable A4: tables to finish, build your own, graph it, use it"
  },
  "/worksheet-creators/stage-3/number/times-table-chart-printable.html": {
    "label": "Printable chart",
    "small": "Colourful posters and desk copies to print and laminate"
  },
  "/worksheet-creators/stage-4/algebra/collecting-like-terms.html": {
    "label": "Worksheet creator",
    "small": "Printable like-terms practice"
  },
  "/worksheet-creators/stage-4/algebra/counting-strategies-linear.html": {
    "label": "Worksheet creator",
    "small": "Sequence, table, graph, equation — printable"
  },
  "/worksheet-creators/stage-4/algebra/double-numberline.html": {
    "label": "Worksheet creator",
    "small": "Printable one-step equations"
  },
  "/worksheet-creators/stage-4/algebra/equations-scales-to-working.html": {
    "label": "Equations: Scales to Working",
    "small": "What = says, scales and working side by side, then the working only"
  },
  "/worksheet-creators/stage-4/algebra/stories-formulas-and-squares.html": {
    "label": "Equations: Stories, Formulas and Squares",
    "small": "Bar models, formulas, and x² = c exactly or rounded; matching cards"
  },
  "/worksheet-creators/stage-4/algebra/multi-step-double-numberline.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 worksheets with an answer key"
  },
  "/worksheet-creators/stage-4/algebra/number-groups.html": {
    "label": "Worksheet creator",
    "small": "Printable number-groups practice"
  },
  "/worksheet-creators/stage-4/algebra/substitution.html": {
    "label": "Worksheet creator",
    "small": "Printable substitution practice"
  },
  "/worksheet-creators/stage-4/algebra/visual-patterns.html": {
    "label": "Worksheet creator",
    "small": "Describe it, draw figures 0 and 4, table, predict, rule"
  },
  "/online-quizzes/stage-4/measurement-space/area-of-a-circle.html": {
    "label": "Student quiz",
    "small": "Slices, πr², parts of circles, rings and back to the radius"
  },
  "/online-quizzes/stage-4/measurement-space/unit-conversion.html": {
    "label": "Student quiz",
    "small": "Length, mass and capacity on the number line; units of area at Spicy"
  },
  "/worksheet-creators/stage-4/measurement-space/area-of-a-circle.html": {
    "label": "Worksheet creator",
    "small": "Printable area of a circle practice"
  },
  "/worksheet-creators/stage-4/measurement-space/area-of-a-parallelogram.html": {
    "label": "Worksheet creator",
    "small": "Printable parallelogram & rhombus area practice"
  },
  "/worksheet-creators/stage-4/measurement-space/area-of-a-trapezium.html": {
    "label": "Worksheet creator",
    "small": "Printable trapezium area practice"
  },
  "/worksheet-creators/stage-4/measurement-space/area-of-a-triangle.html": {
    "label": "Worksheet creator",
    "small": "Printable triangle area practice"
  },
  "/worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html": {
    "label": "Worksheet creator",
    "small": "Printable: circumference, arcs, sectors, wheels, tracks and measuring your own circles, with an answer key"
  },
  "/worksheet-creators/stage-4/measurement-space/perimeter-area-rectangle.html": {
    "label": "Worksheet creator",
    "small": "Printable area and perimeter practice"
  },
  "/worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html": {
    "label": "Worksheet creator",
    "small": "Printable A4: find the side, perimeter, work backwards, two methods, cuts and a game"
  },
  "/worksheet-creators/stage-4/measurement-space/unit-conversion.html": {
    "label": "Worksheet creator",
    "small": "Printable A4: fill a number line, one jump, convert, compare, use it"
  },
  "/worksheet-creators/stage-4/number/adding-subtracting-fractions.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 questions, with or without the model"
  },
  "/worksheet-creators/stage-4/number/factor-circles.html": {
    "label": "Worksheet creator",
    "small": "Printable factor circles"
  },
  "/worksheet-creators/stage-4/number/fraction-grid-number-line.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 — shade it, place it, name it"
  },
  "/worksheet-creators/stage-4/number/fraction-to-percentage.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 questions, with or without the number line"
  },
  "/worksheet-creators/stage-4/number/integer-addition.html": {
    "label": "Worksheet creator",
    "small": "Printable number-line questions"
  },
  "/worksheet-creators/stage-4/number/multiplying-fractions.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 — shade the model, finish it, read it, or work without one"
  },
  "/worksheet-creators/stage-4/number/negatives-on-the-number-line.html": {
    "label": "Worksheet creator",
    "small": "One jump then the gap, fill in a whole line, missing values, place, order and compare integers, and spot…"
  },
  "/worksheet-creators/stage-4/number/order-of-operations-in-words.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 sheets with the same tile pictures"
  },
  "/worksheet-creators/stage-4/ratios-rates/rates-and-distance-time-graphs.html": {
    "label": "Rates and Distance–Time Graphs",
    "small": "What goes with 1, best buys, speed, stories and graphs to draw, lines to cut out and slide"
  },
  "/worksheet-creators/stage-4/ratios-rates/rates-and-distance-time-graphs.html?types=K,L,M,N,O": {
    "label": "Distance–Time Graphs (Stage 4)",
    "small": "Read a trip, find each speed, match stories, and draw one"
  },
  "/worksheet-creators/stage-4/ratios-rates/stacked-bar-ratio.html": {
    "label": "Ratios with Bars",
    "small": "Compare, simplify, share, one part or the difference, then bars they draw themselves"
  },
  "/worksheet-creators/stage-5/algebra/algebraic-fractions.html": {
    "label": "Worksheet creator",
    "small": "This tool's worksheets, Sweet to Spicy, with the bars printed and an answer key"
  },
  "/worksheet-creators/stage-5/algebra/complete-the-square.html": {
    "label": "Worksheet creator",
    "small": "Printable A4, Sweet to Spicy: the area model, the corner from the ones, solve, the smallest value, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/expanding-brackets.html": {
    "label": "Worksheet creator",
    "small": "Area models to fill, the working, true for every value, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/factorising.html": {
    "label": "Worksheet creator",
    "small": "Area models to read, frames, the working, true for every value, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/keep-it-true.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 from the tool, Sweet to Spicy, = under =, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/where-the-two-sides-meet.html": {
    "label": "Worksheet creator",
    "small": "Read where graphs meet, squares and cubes, inequalities, with an answer key that draws the graphs"
  },
  "/worksheet-creators/stage-5/measurement-space/scientific-notation.html": {
    "label": "Worksheet creator",
    "small": "The digits travel, write it and back, prefixes, order, multiply and divide, with an answer key"
  },
  "/worksheet-creators/stage-5/measurement-space/rounding-significant-figures.html": {
    "label": "Worksheet creator",
    "small": "The nearer mark, decimal places, significant figures, truncating, round at the end, with an answer key"
  },
  "/worksheet-creators/stage-5/measurement-space/absolute-percentage-error.html": {
    "label": "Worksheet creator",
    "small": "Read the scale, absolute error and limits, percentage error, more accurate, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/zero-product.html": {
    "label": "Worksheet creator",
    "small": "The area model's grid, zero product, factorise, non-monic, the formula, with an answer key that sets out the working"
  },
  "/worksheet-creators/stage-5/algebra/two-lines-one-point.html": {
    "label": "Worksheet creator",
    "small": "Graph, substitute, eliminate, stories, with an answer key that draws the lines"
  },
  "/worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html": {
    "label": "Worksheet creator",
    "small": "Factor tiles, the index law, the four operations, the working, with an answer key"
  },
  "/worksheet-creators/stage-5/algebra/special-products.html": {
    "label": "Worksheet creator",
    "small": "Area models, expand, factorise, mental arithmetic, with an answer key"
  },
  "/worksheet-creators/stage-5/measurement-space/unit-circle-trig.html": {
    "label": "Worksheet creator",
    "small": "Signs, related angles, special triangles, exact values, equations, applications"
  },
  "/worksheet-creators/stage-5/number/commission-piecework-royalties.html": {
    "label": "Worksheet creator",
    "small": "Commission, piecework and royalties, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/compound-interest.html": {
    "label": "Worksheet creator",
    "small": "Year-by-year tables, the multiplier, depreciation and the curve, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/earning-money.html": {
    "label": "Worksheet creator",
    "small": "Every kind of earning-money question, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/income-tax.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 papers, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/index-laws.html": {
    "label": "Worksheet creator",
    "small": "Printable worksheets on the factor tiles, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/index-laws.html?laws=neg": {
    "label": "Worksheet creator",
    "small": "Printable worksheets on the factor tiles, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/leave-loading.html": {
    "label": "Worksheet creator",
    "small": "Every kind of leave loading question, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/paying-over-time.html": {
    "label": "Worksheet creator",
    "small": "Printable A4 papers, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/powers-ladder.html": {
    "label": "Worksheet creator",
    "small": "Printable worksheets from the tool, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/powers-ladder.html?work=frac": {
    "label": "Worksheet creator",
    "small": "Fractional indices only, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/real-numbers.html": {
    "label": "Worksheet creator",
    "small": "Printable worksheets from the tool, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/real-numbers.html?stage=4": {
    "label": "Worksheet creator",
    "small": "Stage 4 setting: decimals that stop or loop, square roots, with an answer key"
  },
  "/worksheet-creators/stage-5/number/surds.html": {
    "label": "Worksheet creator",
    "small": "Printable worksheets from the tool, Sweet to Spicy, with an answer key"
  },
  "/worksheet-creators/stage-5/number/simple-interest.html": {
    "label": "Worksheet creator",
    "small": "Every kind of simple interest question, Sweet to Spicy, with an answer key"
  }
};

/* MMT_QUIZ_EXTRA  "<quiz url>": html added at the foot of that quiz's Explore more menu, for a page whose own
   script expects a button there (Perimeter of Plane Shapes: Start this level again). */
window.MMT_QUIZ_EXTRA = {
  "/online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html": "<button class=\"toolLink\" id=\"resetQuizBtn\" type=\"button\"><span class=\"mmtlT\">Start this level again<small>New questions, same level</small></span></button>"
};

/* MMT_REPLACED  "<old tool url>": "<the tool that took its place>". The old page is off every list, but its link still
   opens; build-links.mjs gives it one button, to the newer tool, in place of its two menus. */
window.MMT_REPLACED = {
  "/interactive-tools/stage-4/ratios-rates/divide-a-ratio/": "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/"
};

/* MMT_FINISHED  "<tool url>": ["quiz"] or ["worksheet"]. What a tool has gone without on purpose, so that it isn't on the list of gaps
   (build-links.mjs --check --gaps). Jeff, 31 Dec 2026: the Times Table Chart is a chart to look at, with its own printable posters. */
window.MMT_FINISHED = {
  "/interactive-tools/stage-3/number/timestable-chart/": ["quiz"],
  "/interactive-tools/stage-3/number/partition-splitter/": ["quiz", "worksheet"]   /* it uses those of Same Number, New Name (2 Jan 2027) */
};
