# SET AN ONLINE TASK, RESTYLED IN THE SAME HOMEPAGE STYLE. Website only

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-04. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-04): SET AN ONLINE TASK, RESTYLED IN THE SAME HOMEPAGE STYLE. Website only.**
Jeff: "things get a little lost on the screen". `portal/teacher/index.html` only: `openDashTask` markup, a few strings in
`renderDtSelected` / `paintWhen` / `renderDb` / `otRenderShell` / the topic, whole-topic and quiz rows, and a CSS block
"SET AN ONLINE TASK IN THE SITE'S OWN STYLE (2026-12-04)" at the end of `<style>`, every rule scoped under `.ot-modal`
(the class `openDashTask` adds to the window). **Every id and data- attribute the code and tests use is unchanged.**
* **Three numbered steps** (white cards on the page colour): **1 Who is it for?** (`#dtClass`, then `#otWho`: Whole class /
  Some students; its "Who" label is hidden as the step says it), **2 When?** (`#otWhen` Now / Later, then the due date
  `#dtDue` + chips; labels sit above their controls), **3 Which quizzes?** (`#otPick`). 1 and 2 sit side by side from
  1180 px wide; below that they stack.
* **Selected = the homepage's pressed pill** (navy `#0f2a78`, white text): Now/Later, Whole class/Some students, due chips,
  the chosen stage. Stage tabs are pills with the years under the name (the quiz count moved to the tooltip; it was cut
  off), names never wrap, and the row scrolls sideways when it runs out of room (phones). Search = rounded pill with an
  SVG magnifier. Strand headings in sentence case with a coloured dot; topic glyphs in gradient chips by strand (number
  blue, measurement teal, statistics purple, as the homepage's chips). **Whole-topic = amber** (card, "Whole topic" tag, as
  the band on Resources by Stage) with a navy "Choose level and types" pill (`data-cust`). Ticked quiz rows: pale blue with
  a blue bar on the left.
* **"Your task" summary** (`aside.ot-cart`): a navy board-gradient header (`.ot-chead`) with the count in an amber pill
  (`#dtCount`, quiet white `.zero` at 0) and three lines in `#otFor` (`.ot-f`: who · "Students see it now / from …" · due).
  Warnings are amber and point at the step ("Choose a class in step 1", "Tick the students in step 1"). Quiz items carry
  sky clipboard chips; whole-topic and custom versions amber layers chips (`.ic.whole`). Day Book box has an indigo chip.
* **ONE AMBER ACTION: `#dtBtn`.** `placeDtBtn()` (matchMedia ≥ 881 px, `OT_WIDE`) moves it into the summary (`#otGo`),
  full width under the list; the window foot (Close only) is then hidden — the ✕ in the title closes. Under 881 px the
  summary stacks below the quizzes and the button goes back into the foot (sticky, z-index above the sticky stage bar).
  Disabled = grey. While the builder is open (`.ob-mode`) the button steps aside, as the foot did before.
* **No emoji in the window** (⏳ 🔍 📚 📝 🎯 📒 ⏰ 🔎 🌱 🗂️ replaced by sprite icons; new symbols `i-search`, `i-pencil`,
  `i-layers`, `i-calendar`). The cart's ✎ / ✕ are icons too.
* **Builder:** opening it scrolls step 3 up under the window title (`otScrollToStep3()`, was `scrollTop=0`, which now
  showed steps 1 and 2); `.ot-pick.building` has a min-height so that scroll is possible while it loads. Its controls
  got the same pills (pressed level = navy, sentence-case labels, blue ticks).
* Tests: new `tools/rollover-tests/test_task_ui.py` (20: step order, button in the summary at 1440 and in the foot at
  390, foot hidden on wide, quiet zero count, amber button, navy stage pill, no emoji, builder scroll, stage names on one
  line at 1024/390, no sideways scroll, summary stacks, foot above the sticky bar). `test_schedule_help.py` now expects
  "see it from Mon" in the summary (was "⏰ from Mon"). All Teacher Platform suites pass (271 checks).
