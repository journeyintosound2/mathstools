# Start and Step: Linear Relationships — Stage 5 teaching tool (2026-12-24)

Phase 3 of the **Linear and Non-linear Relationships** series, on the shared kit (`tools/relate/`), which gained `bits.js`, `lines.js` and the first part of the story bank,
`stories.js`. Tool only: its quizzes and worksheets come with Phase 4. With it, the grapher is listed on Resources by Stage and stays out of the student quizzes (Jeff, 24 Dec).
Project docs: `claude/start-and-step-design.md`, `claude/linear-nonlinear-series-plan.md`.

Filed under **MA5-LIN-C-01** `graph-equations` and `parallel-horizontal-vertical` (the tool), and **MA5-LIN-C-02** `gradient-intercept` (`?tab=3`) and
`parallel-perpendicular` (`?tab=5`).

## Where it lives

| File | What it is |
|---|---|
| `tools/tool-shell/src/start-and-step.html` | The source, with include marks for the shared kit. Edit it, then from `tools/tool-shell/`: `python3 build.py src/start-and-step.html ../../interactive-tools/stage-5/algebra/start-and-step/index.html`, then `node tools/build-links.mjs --page` on the built page for its menus |
| `tools/relate/{bits,lines,stories}.js`, `bits.css` | New in the kit: **read its README**. `bits.js` came out of One Triangle, Three Questions, which now includes it. A change here reaches a tool only when that tool is built again |
| `interactive-tools/stage-5/algebra/start-and-step/index.html` | The built page (never edit it) |

localStorage `mmt.startStep.v1` (settings only). `?tab=1..5` opens a tab for one visit. Test hook `window.__SST__`. No Firebase.

## The idea

Every line is a **start** (blue) and a **step** (orange). The question behind every tab is *what stays the same?* The equation says it; it is where a lesson arrives, not where it begins.

## The tabs (keys 1 to 5)

1. **The same.** A times table chart turned the right way up, but the number at each point can be x + y, y − x, y ÷ x, x × y, y or x. Click to find the 10s, see them all, take the step from one
   to the next, look in between, then name the rule: x + y = 10 *is* the equation of the line. "y is always 3" and "x is always 2" are level and upright lines, and what if it is always 0? (the axes).
   x × y makes a curve, because its step keeps changing.
2. **For every.** A double number line of nine stories (pay, volts and amps, map scale, a run, a tempo, a recipe, metres and centimetres, circles, a dive). One line **stands up on its end** and every pair of
   numbers becomes a point. For numbers only, the units are then made the same length, so the steepness is the gradient. y = mx, and double x: y doubles.
3. **Add a start.** Nine stories with a start (a taxi, a seedling, T-shirts, saving, a candle, a rainwater tank, a phone battery, a novel, climbing a mountain): sketch it first, the start, the step,
   *join the dots?* (not for T-shirts, savings or nights), the equation, then what the start does and whether it doubles, or when it reaches zero and what happens after that. **°C and °F**: two thermometers whose
   zeros don't line up; is 20 °C twice as hot as 10 °C? Numbers only: what + c does, and the x-axis.
4. **Read and draw.** Equation from a graph · graph from an equation (click the start, click the step) · a table · is the point on the line? · which line is it?
5. **Two lines.** The gap between parallel lines never changes, because the step is the same · a quarter turn of the line and its triangle: the rise and run swap and one changes sign, so the gradients multiply to
   −1 (one pair is different: level and upright) · parallel, perpendicular or neither? · the line through P, parallel or perpendicular to another.

Every tab ends in **Explore**: change the rule or the number, pull the line down and stand it up again with its purple pair, drag the start and the step, drag P, turn both lines. **On the grapher** opens
the same thing there. "Met before" links to the older tool with the same relationship (Addition by Compensation, Constant Difference, Times Table Chart, Earning Money, Unit Conversion, …).

**Your own** (the pencil) on every tab: a rule and its number, a step, a start and a step, an equation, two equations. Each one says why if it can't use what was typed.
**Settings**: the questions for each tab, whole or fraction gradients, equations written both ways round (y = 3 + 2x), Predict first, Find them yourself, What if…?, gradients as fractions or decimals.

## Wrong answers, and what each one means

Built round: adding instead of multiplying on a double number line · an equation the wrong way round ("that says x is ½ times y") · the start and the step swapped ("it would begin at 2 and go up 5 every time") · a sign lost · "it doubles too"
when there is a start · joining dots that can't be joined · a line that carries on below zero when a candle can't · 20 °C twice as hot as 10 °C · lines that look parallel but meet a long way off · perpendicular gradients that are
only turned upside down, or only change sign · the two numbers of a point the wrong way round. The reason always says what that answer would really mean.

## Facts used

The air is on average about 6.5 °C colder for each kilometre up (Penn State METEO 3, https://courses.ems.psu.edu/meteo3/node/1968): the story says "about 6 °C". π is about 3.14. °F = 1.8 × °C + 32. All other numbers are made up.

## Checked

On the finished version: 250 random questions, every step and every answer, 6,900 pictures at 1366×768, 1024×768, 1920×1080, 1280×720, 820×1180 and 390×844, standard and large text, settings mixed: no script errors, no labels on
each other or off the board, and every right answer worked out again another way. Explore in 2,100 random positions. 92 checks with a mouse, 48 with a finger, 231 of the settings, keys and *Your own*. Every kind of question opened in the grapher.
One Triangle, Three Questions and Walk the Graph were built again with the changed kit and tested again. Not tried on a real iPad or whiteboard.

## Not in it

Forms of a line, point-gradient, any two points (Phase 10) · more than two lines · quizzes and worksheets (Phase 4) · English only.
