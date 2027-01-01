/* =====================================================================
   MULTIPLYING FRACTIONS: THE AREA MODEL — STUDENT QUIZ (2026-12-31)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/multiplying-fractions-quiz/parts/*.js, what the papers of
   the fractions and decimals family share (tools/fractions-quiz/parts), and
   the card, the marking and the page of the linear family
   (tools/linear-quiz/parts). How the small pieces are put into bigger
   groups comes from the teaching tool Multiplying Fractions, Area Model
   (blockSplit, targetCell, sourceCell in its source). Fix those there,
   then re-run tools/multiplying-fractions-quiz/build.py.

   One idea: a fraction times a fraction is a part of a part of ONE whole.
   Stage 4, MA4-FRC-C-01. Sweet to Spicy, ten questions.

   Some answers are MADE on the square: it is cut and shaded, or pieces of
   it are shaded. Any right answer is right: any pieces with the right
   amount, either fraction across, any cuts that show the fraction.

   The card on the left is ONE question. The panel on the right is THE
   MODEL, with Show me ▸ / ◀. Where the model of this question would give
   the answer, it is another one of the same kind, and this one's own comes
   once the question is checked. Sweet and Mild: beside the question.
   Medium: the steps on request (recorded). Spicy: only after checking.

   No calculator: the answers are small numbers of pieces.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, shaded or
   chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mf", tool:"multiplying-fractions-student-quiz", title:"Multiplying Fractions: The Area Model", short:"Multiplying Fractions", mastery:"multiplying-fractions" }, window.MFQ || {});
