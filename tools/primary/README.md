# The simple look for Stages 2 and 3 (`tools/primary/`)

Jeff's direction, 31 Dec 2026: younger students, skills in focus, aware of cognitive load. First used by Build a Million (1 Jan 2027). Plan: `claude/represents-numbers-stage-3-plan.md`. Jeff saw it and said to keep going with it (1 Jan 2027). The limits below are still design judgements: no class has used it yet.

## The rules
1. **One picture, one question, two or three big choices.** About 25 words on a lesson screen. Settings and menus stay behind one button (Teacher in a tool, Menu in a practice).
2. **The first page** has the name, one question, four levels and one or two parts. Nothing to read before starting.
3. **A wrong choice teaches.** Its reply says what that choice would be; where it can, the picture shows it. No "try again" on its own.
4. **Sweet to Spicy is how much help is left**, as well as the numbers: pictures at Sweet and Mild, a picture when asked at Medium and Spicy (its place is kept, so nothing jumps), mistakes to fix and big ideas at Spicy.
5. **Anything can be read aloud** (Read it to me; every time, if the teacher chooses). When the question is how to say a number, the number itself is not read out (`say`).
6. Text students read is 18 px or more from a tablet up, larger on a big board; buttons at least 44 px high. Larger text is one press.
7. The right choice is dealt first, middle and last, so its place is never a clue. Give `NU.near` two choices on each side, or it can only be in the middle.
8. Hands first: every tool comes with a one-page lesson that starts away from the screen.
9. Numbers are written as NESA writes them: 1000, 10 000, 1 000 000.

## Files
- `kit.css`, `kit.js` — the look and the engine (`PK.start({...})`; the screen format is at the top of `kit.js`). Practices use the same engine with `quiz:{...}`: the first go counts, marks and counts only are saved (never what was typed or chosen), finish early is in the Menu, `?level=` starts a level, `?assignment=1` keeps to it.
- `page.html` — the page around it. `sheet.css`, `sheet.js`, `sheet.html` — one-page worksheets (`PS.start`): a page for each level ticked, new numbers each time, an answer page.
- `pics/` — pictures shared by tools: `units.js` (squares and strips of millimetre paper, 1 to 1 billion, to scale), `houses.js` (three digits to a house), `pieces.js` (ten of one size join into one of the next, or come apart), `expander.js` (a folding strip; cards that say how many of each), `line.js` (a number line with flags, and one line opened out of another; pass `fit:LN.fit, line:true`), `strip.js` (one strip is 1; the next part to cut opens out into a strip under it, to scale; digit boxes with a point; sizes are whole ten-thousandths), `pics.css`.
- `numbers.js` — unit names ("34 hundreds") and choices: `NU.near` puts three numbers small to large and deals the right one's place; `NU.deal` is for choices with no size.
- `src/<tool>/` — the questions (`content.js`, used by the tool, the practice and the worksheet), `tool.js`, `quiz.js`, `sheet.js`, `lesson.html`.
- `build.py` — `python3 tools/primary/build.py [name]` builds every page in `PAGES` into one self-contained file, then runs `tools/build-links.mjs --page` for its menus. **Edit here, never the built page. A change to the kit means building them all.**

## A new tool
Write `src/<tool>/content.js` first: each question is `{ cat, pic(st), q, opts:[{h, ok, r}], yes }` or has `pad:{ans, r(v)}` (`ok(v)` too, when many answers are right). Choices pressed in order have `seq:[2,0,1]` and `hint(i, w)`, what to say when `i` is pressed before `w`; the last one goes in by itself. A question answered by pressing things has `make:true` and `live(st)`; its `tap(st, "x")` gives back `{ ok, r, y }` to mark it, a line of words to say something, or nothing. A keypad with a point has `pad:{ ans, dp }`: `ans` in ten-thousandths, `dp(v)` writes one. Words to read aloud for a picture of maths go in `data-say`. Something to press in a picture has `data-tap="x"` and calls the question's `tap(st, "x")`. `own:"…"` in `PK.start` adds a page for the teacher's own number. Add its pages to `PAGES`, its rows to `toolLinks.js`, `toolFamilies.js`, `toolMenus.js`, `mmtToolRegistry.js` and a homepage card. Check every answer with a separate program that reads the words on the page, and every screen at seven sizes with both text sizes.
