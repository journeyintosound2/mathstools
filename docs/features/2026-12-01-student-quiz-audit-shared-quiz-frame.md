# STUDENT QUIZ AUDIT — ONE SHARED QUIZ FRAME

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-01. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-01): STUDENT QUIZ AUDIT — ONE SHARED QUIZ FRAME.** Reference = the Area of a Trapezium quiz (topbar · a
question card with ONE question and ONE answer beside a model card with Show me ▸ / ◀ · only the first check scores · empty or
unreadable input and "right value, wrong form" are free nudges · Next on an unanswered question = wrong · a wrong first answer
plays the model to its end · confetti · certificate with a per-category breakdown · `MMTSave` with `cat:r/t` types + `level:x`,
never a typed answer). Project doc `claude/quiz-upgrade-audit.md` has the quiz-by-quiz record.
* **THE FRAME:** `online-quizzes/shared/qframe.css` + `qframe.js` → `QuizFrame(cfg)`. cfg = `{tool, title, mastery, topic, levels:{k:
  {name, ico, d}}, order, levelSub, buildPaper(level)→[item], cats, lang:{key, codes}, board:{show, tag, steps, dur, draw(ctx,it,k,t),
  note, seg}, hint(it), facets(S), extraSave(S), started}`. An item = `{q, pic, working, ask, step, model, gate}`; steps `num` (fields
  `{lab, ans, unit, pre, kind:"num"|"frac"|"text", mixed, simplest, tol, check, nudge, right, big, neg}` — a frac field's `check(r)` gets
  the read fraction `{value,n,d,w}` and may return true/false/{nudge}), `mc` (`opts:[{h, ok}]`, `two`), `pick` (the answer is clicked
  on the board: `ctx.pick(v)`). A `gate` is an unscored first move (an estimate) shown before the answer box. Any text may be
  `{en, ar, fa}` (chosen language on top, English beneath). `?level=k` starts that level. Test hook `window.__QF__`.
* **PAGES ARE BUILT:** `python3 tools/quiz-frame/shells.py [name…]` writes every shell from `tools/quiz-frame/quizzes.py` and stamps
  `?v=` on qframe, `pre` scripts, quiz.js and quiz.css. **Never edit a shell by hand; a frame change → re-run it for all.**
* **On the frame (12), each with its own `<page>-quiz/quiz.js` (same URLs, same tool strings and registry ids, so old results keep
  their names):** integer-addition, integer-combined-signs, negatives-on-the-number-line, factor-circles (now "Products and Factors";
  the escape room is gone), fraction-to-percentage, adding-subtracting-fractions (EN/AR/FA), substitution (EN/FA/AR, + quiz.css),
  reading-a-protractor (draggable protractor, + quiz.css), decimal-zoom + whole-number-zoom (one engine `online-quizzes/shared/
  zoom-rounding.js`, exact scaled integers, loaded as a `pre` script), and **Fractions on the Number Line** at the old
  `fraction-thinking-quest.html` URL (`fractions-number-line-quiz/`, EN/AR/FA): it replaced the 8-stage guided activity AND the
  Fraction Thinking Explorer — `fraction-thinking-explorer.html` is now a redirect stub, its registry entry `enabled:false`, its
  toolLinks/toolFamilies rows removed.
* **Perimeter of Plane Shapes was RESKINNED, not ported** (its engine + working pad are too big to move): the page loads
  `qframe.css` for the chrome and keeps its own engine; the figure is `#figBoard` (the frame styles `#board`). Marking now follows the
  reference (first check scores, a wrong first answer reveals every side and plays the trace, Next settles as wrong), ten questions a
  level, named slips (only the printed numbers / half way round / the area / the perimeter for one side), confetti, `?level=`.
* **September quizzes kept their stacked layout** (model above, answer below — they already met the marking/model standard) and were
  fixed: multiply-divide-by-ten loaded `earlySubmit.js` as a plain script (no Finish & submit) — now `import()` + register, partial
  submits count only what was answered, confetti; division-grouping's submit button was in the topbar (`#mmtSubmitSlot`), confetti,
  its bubble fit now keeps Next + footer on screen; addition-compensation and constant-difference fits count the footer; the
  multiply-divide-by-ten and stacked-bar topbars no longer wrap to two rows at 1366.
* **Whole-topic engine left as it is** (already the standard); fixed Area's square drawn as a rectangle (`shape:"square"`; bank
  `?v=` bumped in the quiz and the worksheet). **The older five:** `legacy-skin.css` — the page colour reaches the bottom (a band
  showed), the "Question:" tag goes where a question box follows, FDP's diagram no longer hangs out of its prompt card.
* Listings: registry titles/notes (chain bumped: registry → resultUtils → quizInsights → analytics → teacher/student), toolLinks
  notes + titles (bumped in resources, teacher portal and Day Book), toolFamilies, homepage card titles.
* Not done: the September quizzes side by side like the reference; a fluent proofread of the new AR/FA strings.
