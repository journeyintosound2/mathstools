# Circle Proofs — two student quizzes and a worksheet creator (2026-12-23)

Phase 8, the last of the Circle Geometry series, for its fifth teaching tool (*Prove It in Circles: Circle Theorems*). Filed under
**MA5-CIR-P-01** (Path), both content statements (`angle-chord`, `tangent-secant`). NESA's dot points do not name the individual
theorems, so don't say that they do. Project docs: `claude/circle-c-quiz-worksheet.md`, `claude/circle-geometry-series-plan.md`.

Jeff's decisions (23 Dec 2026):

1. **How a proof is written on screen**: filling gaps at Sweet and Mild, then choosing every line and every reason from Medium. Nothing is
   typed, so the marking is fair.
2. **One flawed proof in every *Circle Proofs* quiz from Medium.**
3. **The worksheet prints a list of the theorems at Sweet and Mild**, with a switch for the other levels.

## Where it lives

| File | What it is |
|---|---|
| `tools/circle-c-quiz/build.py` | Builds the two quizzes, the worksheet's bank AND the worksheet's page source |
| `tools/circle-c-quiz/parts/` | `m_wt` Which Theorem?, `m_pf` Circle Proofs, `d8_own` (choosing a theorem, filling gaps, writing a proof, tapping a line), papers, model steps, words |
| `tools/circle-c-quiz/ws/` | The worksheet's ten sections (`proofs.js`), `page.py` (writes the page source), `paper.css` |
| **Shared with the first two families** | `tools/circle-a-quiz/{lib.py, extra.css, shell.html}`, `parts/c*.js`, `ws/{common,draw}.js` |
| `online-quizzes/stage-5/measurement-space/circle-proofs/` | Built: `which-theorem`, `circle-proofs` + `ccq/` |
| `worksheet-creators/stage-5/measurement-space/circle-proofs.html` | Built: the worksheet creator |

**A change to a shared part means running all THREE build.py files** (`circle-a-quiz`, `circle-b-quiz`, `circle-c-quiz`), then
`python3 tools/worksheet-frame/rebuild.py . <name>` for `chords-and-angles-in-circles`, `tangents-and-secants` and `circle-proofs`, from the
repo root. Where this family needs something different from a shared part, build.py makes the change as it builds, with replacements that must
each match exactly once.

The theorems, their proofs, the wrong lines, the figures and the flaws are not copied: build.py cuts them out of the teaching tool's source
(`tools/tool-shell/src/prove-it-in-circles.html`: `TH`, `PRO`, `canSay`, `checkWhy`, `DRAW`, `FLAW`). Registry ids `circles-which-theorem-quiz` and
`circles-circle-proofs-quiz`; saved names `…-student-quiz`; masteryTopic `circles-which-theorem`, `circles-circle-proofs`. Hooks `window.__CAQ__`,
`window.__WS__`.

## The quizzes

**Which Theorem?** Every circle theorem, mixed. The theorem and the value are two marks. In some questions **no theorem fits** and the answer is
"we can't tell": without those, a student can pick by how the picture looks. Sweet one step in the usual position · Mild turned, four choices, three
two-step questions · Medium two or three steps, a reason for each from one list · Spicy three steps or more, two circles, a line to draw in.

**Circle Proofs.** Lines are the score out of ten; reasons are the second mark.

- *What to draw in*: choose the line that helps. A wrong line is drawn too, and the feedback says what it gives.
- *Which line comes next?*
- *Fill the gaps* (Sweet and Mild): choose a line's missing part, or its reason.
- *Write the proof* (Medium and Spicy): choose each line, then its reason. **Any order that makes sense is accepted**: a line is right if the lines it
  needs are already there. Some offered lines aren't true. At Spicy the student chooses what to draw in first, and that is marked on its own.
- *Find the flaw* (from Medium): tap the bad line, then say what is wrong with it. Medium: a line we can't say yet, or that isn't true. Spicy: a
  circular argument, where every line is true.
- *May a proof use this theorem?* (Spicy): the order in which theorems are proved.

There is no calculator in *Circle Proofs*.

## The worksheet creator

A what should I draw in · B put the lines in order · C prove the theorem · D prove something new · E which theorem, one step · F several steps ·
G with a number, then with x · H find the flaw · I may the proof use it? (off) · J know the theorems (off; the list isn't printed with it).

**The frame fades**: a few gaps and a bank of reasons (Sweet), more gaps (Mild), every second line or reason missing and no bank (Medium), blank
numbered lines and nothing drawn in (Spicy). The key writes every proof in full and says when another order, or another proof, is right too.

**The list of theorems** (page 1): at Sweet and Mild / always / with a figure for each / never.

## Changed along the way

- **`tools/worksheet-frame/frame.js`** (shared by every worksheet creator): if the strip above question 1 leaves too little room, the first question
  now moves to page 2. Before, it ran past the foot of page 1. A creator gets this the next time it is rebuilt.
- **The shared card** (`circle-a-quiz/ws/common.js`): a bank of reasons was shuffled twice, once when the page was measured and again when it was
  drawn, so a card could print a line taller than the room kept for it. Each bank is now shuffled once. *Chords and Angles in Circles* and *Tangents
  and Secants* were rebuilt with both fixes; their quizzes haven't changed.
- **Prove It in Circles**: three lines whose only accepted reason was "in the same way" now also accept the reason itself (exterior angle of a
  triangle, base angles of an isosceles triangle).

## Checked (Playwright)

- *Which Theorem?*: 2,400 generated questions, 4,939 angles and 2,034 lengths measured from their own figures, 0 wrong; 900 "can't tell" questions,
  in none of which a listed theorem holds.
- *Circle Proofs*: 2,400 questions, 2,880 gaps, 0 with a wrong or missing answer.
- Both quizzes, every level played right, wrong, right with the wrong reason, and skipped: 855 checks, 0 fails; 2,525 views of the model before
  checking, none shows the answer; payload keys only as listed, nothing typed is saved.
- Worksheet: 315 papers over five runs (every level set × spacing × answer space), then 3,620 more pages after the last fix: nothing past a page or
  card, the key mirrors the paper, no answers on student pages, every printed equation true, PDF pages = preview, 390 wide.
- The first two families' worksheets again after the shared changes: 63 papers each, 0 fails. The teaching tool's own tests again: 0 faults in its
  mathematics or logic.

**Not perfect**: while a long proof is being written, and after a wrong answer on one, the quiz page scrolls on a small laptop (about 200 px at
1366 × 768, up to 380 px at 1024 × 768); the buttons stay on screen. A paper that asks for many proofs at one level repeats some. English only.
