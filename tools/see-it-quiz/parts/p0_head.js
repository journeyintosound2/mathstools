/* =====================================================================
   VISUAL PATTERNS · ORDER OF OPERATIONS: SAY WHAT YOU SEE
   STUDENT QUIZZES (2026-12-31)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/see-it-quiz/parts/*.js, what the papers of the equations
   family share (tools/equations-quiz/parts), and the card, the marking and
   the page of the linear family (tools/linear-quiz/parts). The patterns are
   the teaching tool's own file (visual-patterns/patterns.js), and the
   sentences, words and tiles are the engine of the teaching tool Order of
   Operations: Say What You See, cut from its page. Fix those in the tools,
   then re-run tools/see-it-quiz/build.py.

   Two pages, one engine (window.SIQ.scope): Visual Patterns (vp), stage 4,
   MA4-LIN-C-01; and Order of Operations: Say What You See (oo), stages 3
   and 4, MA3-MR-02 and MA4-INT-C-01. Each runs Sweet to Spicy, ten
   questions.

   Some answers are MADE: a figure is built on a grid, the new pieces of a
   figure are clicked, a number sentence is written. Any right answer is
   right: a figure is compared as a shape, wherever it is on the grid, and
   a sentence by what it says.

   The card on the left is ONE question. The panel on the right is THE
   MODEL, with Show me ▸ / ◀. Where the model of this question would give
   the answer, it is another one of the same kind, and this one's own comes
   once the question is checked. Sweet and Mild: beside the question.
   Medium: the steps on request (recorded). Spicy: only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, built or
   chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"vp", tool:"visual-patterns-student-quiz", title:"Visual Patterns", short:"Visual Patterns", mastery:"visual-patterns" }, window.SIQ || {});
