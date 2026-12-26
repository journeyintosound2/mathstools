# The calculator in a quiz

Every quiz or tool that offers a calculator offers the site's own, the MMT-100AU (`/calculator/`), and no other (Jeff, 26 December 2026). This folder docks it beside a question.

| File | What it is |
|---|---|
| `dock.js` | `MMT_DOCK({ key, input, put, opened, stats, statPut })`: opens and closes it, keeps it on the screen, drags it, *Put in answer* |
| `dock.html` | the panel, with an optional note under the calculator |
| `dock.css` | its look |
| `calc.py` | puts the three into a quiz when it is built |

**In a new quiz:** the script has `/*@DOCK@*/` and then `const Calc = MMT_DOCK({ … });`, the shell has `<!--@CALC@-->`, and `build.py` calls `calc.js`, `calc.css` and `calc.html` (see `tools/simple-interest-quiz/build.py`; `calc.css` replaces the old calculator's rules in the shared `base.css`). Then call `Calc.build()` once, `Calc.toggle(true)` from a button, `Calc.keepOnScreen()` when the window changes size.

**After a change here,** build the quizzes that use it: `commission`, `compound-interest`, `earning-money`, `income-tax`, `leave-loading`, `paying-over-time`, `simple-interest`, `algebraic-fractions`, `data`, `data-b`, `data-c` and `magnitude` (`python3 tools/<name>-quiz/build.py`), and `python3 tools/quiz-frame/calc/calc.py` for the Circumference quiz, which has no build. Then `node tools/build-links.mjs --page <page>` on the nine pages whose menu is written by it.

The other quiz families (from `tools/pythagoras-quiz/` on) have their own copy of an earlier version in `parts/c10_end.js`. It works the same way, except on a phone held sideways, where its top goes off the screen.

- The calculator shows a fraction first, as a real one does; S⇔D turns it into a decimal. *Put in answer* always puts the decimal.
- `stats:true` lets a result in Statistics (n, Σx, Σx², x̄, σx, sx) be tapped into the answer. The median, the quartiles, the range and the IQR are left out of that list, because those quizzes ask for them.
- With a keyboard, what is typed goes to the calculator as soon as it is opened. Escape closes it.
- `?calc=0` on a quiz's link takes the calculator away.
