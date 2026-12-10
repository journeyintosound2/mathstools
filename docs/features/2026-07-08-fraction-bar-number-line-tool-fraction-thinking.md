# Fraction Bar + Number Line tool, Fraction Thinking Explorer and the Fractions Number Line Quiz

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-07-08. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (being pushed 2026-07-08):** a **Fraction Bar + Number Line** teacher
interactive tool (`interactive-tools/stage-4/number/fraction-bar-number-line/`)
with a "Tools ▾" menu, plus two student pages in `online-quizzes/stage-4/number/`:
the **Fraction Thinking Explorer** (open shuffler) and the **Fractions Number
Line Quiz** (guided 8-stage progression; file kept as `fraction-thinking-quest.html`).
The Quiz is **trilingual (EN/AR/FA)** and now **randomises every stage's values**
each attempt (same learning intention). Both student pages are registered in
`mmtToolRegistry.js`. See §5.
Full details: the game repo's CLAUDE.md (per-phase sections + "Schoolyard
default topics").
**The Adventure's "Fraction Farm"** (deployed 2026-07-18, commit `0ec63a1`)
— a THIRD region (large late-afternoon farming world, portal BEHIND the
island spawn) with in-world fraction challenges, each 15 rounds +
local-only bests + a trophy stand (trophy.glb): **Fence Challenge**
(fraction of a length on a locked side-on number-line view, banded points
+ BULLSEYE), **The Round-Up** (f/d/% OF AN AMOUNT — herd cows into a pen;
herd regroups into equal groups), **Order the Parts** (order f/d/% — swap
carrots, confetti/reveal), **Crate Packing** (HCF as biggest common group
size — animated fruit splitting, spill = remainder; host Peck the Bird).
Also live: portal renames ("Fraction Farm" / "Retrieval Practice
Playground"), rigged main1.glb player (Space = jump, Shift = run),
name-only welcome screen (character creator retired).
**NOT yet deployed (built 2026-07-18, game source): The Milk Splitter** —
terminating vs recurring decimals: the machine performs the division live
(digits grow, tank drains; recurring = endless drip loop 🔁), predict
STOPS/REPEATS then pick the dot-notation jug; host Milkman Pearce + a
Meshy milk-truck.glb. Needs `npm run build` → copy `dist/.` → push.
Game-source checks 391 → 425, all passing. Full details: the game repo's
CLAUDE.md (F1–F8, W7).
