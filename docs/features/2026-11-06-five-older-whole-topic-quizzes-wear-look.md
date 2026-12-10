# THE FIVE OLDER WHOLE-TOPIC QUIZZES WEAR THE NEW LOOK

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-06): THE FIVE OLDER WHOLE-TOPIC QUIZZES WEAR THE NEW LOOK.** Integers, FDP, Algebraic
Techniques, Equations and Angle Relationships load `online-quizzes/stage-4/topic-quiz/legacy-skin.css` +
`legacy-skin.js` (`data-title` = the top-bar title) at the end of `<head>`. The script only MOVES their own
elements (ids unchanged): adds the dark MMT top bar, moves the language picker, account chips and level chip
into it, turns `.progressRow .bar` into the thin strip under the bar, puts `.topRow` (Reset / Start again)
beside "Question n/m", and moves `#mmtSubmitSlot` next to Skip. The CSS hides the big blue `.banner` and
restyles the card, question box, inputs and buttons with engine.css's colours (every rule starts `body …`
to outrank the quiz's own; the nav row needs `!important` against an inline `justify-content:center`).
Change either file → bump its `?v=` in all five pages. Also fixed: Algebraic Techniques' "Write an
expression for" prompts showed a stray closing quote (`splitPromptHTML` regex missed `”.`).
