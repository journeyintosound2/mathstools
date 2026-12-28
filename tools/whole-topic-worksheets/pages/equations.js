/* Equations — MA4-EQU-C-01. Question types from the Revision Generator's
   equations bank (question-banks/equations/) under the three content
   statements. Inequalities are Stage 5 (Equations B), so the bank has none. */
const T = (lv, id, label, stmt) => RG.type(BANK_GEN, lv, id, label, stmt);
WSF.page({
  topic: 'Equations', outcome: 'MA4-EQU-C-01', langKey: 'mmt-equ-ws-lang', bank: false,
  translateTopic: 'Equations', defaultCount: 12, statements: STATEMENTS,
  paperTypes: [
    T('basic', 'represent', 'Representing equations', 'two-steps'),
    T('basic', 'balance-model', 'Form and solve from a balance', 'two-steps'),
    T('basic', 'inspection', 'Solve by inspection', 'two-steps'),
    T('basic', 'one-step-add-subtract', 'One-step: add and subtract', 'two-steps'),
    T('basic', 'one-step-multiply-divide', 'One-step: multiply and divide', 'two-steps'),
    T('basic', 'two-standard', 'Two-step: ax + b = c', 'two-steps'),
    T('basic', 'bar-model-equation', 'Form an equation from a bar model', 'two-steps'),
    T('basic', 'verify', 'Substitute to check: true or false', 'verify'),
    T('basic', 'let-x', 'What does x stand for?', 'two-steps'),
    T('basic', 'story-equation', 'Which equation fits the story?', 'two-steps'),
    T('basic', 'word-problems', 'Word problems: form and solve', 'two-steps'),
    T('basic', 'quad-x2', 'Solve x² = c', 'quadratic'),

    T('expected', 'two-standard', 'Two-step: ax + b = c', 'two-steps'),
    T('expected', 'two-frac-var', 'Fraction equations: x/a + b = c', 'two-steps'),
    T('expected', 'two-frac-all', 'Fraction equations: (x + a)/b = c', 'two-steps'),
    T('expected', 'two-brackets', 'Bracket equations: a(x + b) = c', 'two-steps'),
    T('expected', 'collect-like', 'Collect like terms first', 'two-steps'),
    T('expected', 'both-sides', 'Pronumerals on both sides', 'two-steps'),
    T('expected', 'equivalent-equations', 'Equivalent equations (reasoning)', 'two-steps'),
    T('expected', 'verify', 'Substitute to check: true or false', 'verify'),
    T('expected', 'formulas', 'Substitute into a formula, then solve', 'verify'),
    T('expected', 'multi-part-equation', 'Form, solve and check', 'verify'),
    T('expected', 'error-spot-equation', 'Spot the error (reasoning)', 'verify'),
    T('expected', 'story-equation', 'Which equation fits the story?', 'two-steps'),
    T('expected', 'multi-step-word', 'Multi-step word problems', 'two-steps'),
    T('expected', 'answer-fits', 'Solve, then say what the answer means', 'verify'),
    T('expected', 'quad-x2', 'Solve x² = c: whole-number answers', 'quadratic'),
    T('expected', 'quad-x2-root', 'Solve x² = c: exact and decimal answers', 'quadratic'),
    T('expected', 'quad-ax2', 'Solve ax² = c: whole-number answers', 'quadratic'),
    T('expected', 'quad-ax2-root', 'Solve ax² = c: exact and decimal answers', 'quadratic'),
    T('expected', 'quad-how-many', 'x² = c: two solutions, one or none', 'quadratic'),
    T('expected', 'quad-formula', 'Formulas that lead to x² = c', 'quadratic')
  ]
});
