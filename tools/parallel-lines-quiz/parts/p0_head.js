/* =====================================================================
   PARALLEL LINES: SLIDE, TURN, EXPLAIN — STUDENT QUIZ (2026-12-31)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/parallel-lines-quiz/parts/*.js, what the papers of the
   fractions and decimals family share (tools/fractions-quiz/parts), and
   the card, the marking and the page of the linear family
   (tools/linear-quiz/parts). Fix it there, then re-run
   tools/parallel-lines-quiz/build.py.

   One idea: on parallel lines, one crossing is a copy of the other. A
   tracing of an angle slides along the transversal and fits
   (corresponding); a half-turn about the middle fits (alternate); a slide
   puts it beside its partner, on a straight line (co-interior). Where the
   lines aren't parallel, it doesn't fit. Naming pairs, and finding x with
   a reason, is in the Angle Chase quizzes.
   Stage 4, MA4-ANG-C-01. Sweet to Spicy, ten questions.

   Some answers are MADE on the figure: the tracing is moved, angles are
   chosen, or a line is turned. What is made is tested, so any way that
   works is right.

   The card on the left is ONE question. The panel on the right is THE
   MODEL, with Show me ▸ / ◀. Where the model of this question would give
   the answer, it is another one of the same kind, and this one's own comes
   once the question is checked. Sweet and Mild: beside the question.
   Medium: the steps on request (recorded). Spicy: only after checking.

   No calculator: the sums are small, and all of them are from 180.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, moved or
   chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"pl", tool:"parallel-lines-moves-student-quiz", title:"Parallel Lines: Slide, Turn, Explain", short:"Parallel Lines", mastery:"parallel-lines-moves" }, window.PLQ || {});
