# CIRCUMFERENCE AND SECTORS — STUDENT QUIZ

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-30. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-30): CIRCUMFERENCE AND SECTORS — STUDENT QUIZ.** Shell `online-quizzes/stage-4/measurement-space/circumference.html`,
engine `circumference-quiz/quiz.js` + `quiz.css` (the trapezium quiz's pattern and css; bump BOTH `?v=` in the shell). Registry
`circumference-quiz` → `circumference-student-quiz`, masteryTopic `circumference` (registry `?v=` chain bumped: registry →
resultUtils → quizInsights → analytics). toolLinks "Student quiz" row under MA4-LEN-C-01 (`circles`), in the tool's
`MMT_TOOL_FAMILIES` row, homepage quiz mini card, and the tool's Tools menu (no greyed rows left). Test hook `window.__CQ__`.
* **Levels:** Sweet = parts of a circle (MC, one part highlighted), radius ↔ diameter, wrap (how many diameters fit), roll
  (estimate to the nearest cm, ±1), C with π ≈ 3.14 (whole diameters, exact answers). Mild = π button to 1 dp, answers in terms
  of π, harder parts, C ÷ d is π, a mistake. Medium = no model, decimal lengths to 2 dp, work backwards (C → d, C → r, a wheel),
  wheels × turns → metres, a mistake. **Spicy = arc length and the PERIMETER of semicircles, quadrants, ¾ circles, sectors with θ
  and a running track** (Jeff: sector perimeters only on Spicy) + a mistake (semicircle without its diameter / quadrant with one radius).
* **The panel:** Sweet/Mild = the model, "Roll it" (the question's own circle on a ruler in cm or diameters; drag to roll,
  relative drag, no slip, "one full turn" flag; never prints a circumference) and "Wrap it" (diameters wound round, 3 and a bit).
  Medium = the diagram only. Spicy = "walk round the edge" (straight edges gold, then the curved part purple, then both).
  Parts questions draw one highlighted part.
* **Rounding rules (said in every question):** Sweet π ≈ 3.14 (π-button answer also accepted); Mild 1 dp (3.14 answer also
  accepted, with a note); Medium/Spicy the π button — a 3.14 answer, an unrounded answer, a decimal where π was asked for,
  a π where a number was asked for, or centimetres for metres are FREE nudges (no attempt used). Exact answers parse
  c + kπ in any order ("10 + 5π", "5pi+10", "3π/2"); a π key sits beside those boxes.
* **Calculator** (top-bar icon, a button beside Check, or C): + − × ÷, brackets, x², Ans, a purple π key, implicit ×
  (2π, 3(4)), live preview, keyboard, draggable, a bottom sheet on phones, and "Put in answer" (the full value: rounding is
  the student's job). Its own recursive-descent parser — no eval.
* Verified (Playwright): 12,000 generated questions (canonical answer accepted, a wrong one refused, unrounded and decimal-
  for-π answers nudged, MC one right of four distinct, no perimeters below Spicy), every level played to 10/10 through the
  UI with the save payload checked, nudges, the π key, calculator arithmetic, roll drag, wrap and walk steps, 1366/1024/390
  with no sideways scroll.
