# Parallel Lines: Slide, Turn, Explain — student quiz and worksheet creator (2026-12-31)

The quiz and the worksheet creator for *Angle Relationships on Parallel Lines*, the older Stage 4 tool that had neither. MA4-ANG-C-01 (`transversals`).

- Quiz: `online-quizzes/stage-4/measurement-space/parallel-lines-slide-turn-explain.html`, with `parallel-lines-slide-turn-explain-quiz/quiz.js` and `quiz.css`. Results: `parallel-lines-moves` (registry `parallel-lines-moves-quiz`).
- Worksheet: `worksheet-creators/stage-4/measurement-space/parallel-lines-slide-turn-explain.html`.
- Built by `python3 tools/parallel-lines-quiz/build.py` (it writes the worksheet's bank `_pls_core.js` and its source too), then `python3 tools/worksheet-frame/rebuild.py . parallel-lines-slide-turn-explain` FROM THE REPO ROOT (MAP `pls`), then `build-links --page` for both.

## One idea
**The angle is on tracing paper. It moves, and its size doesn't change.** Every pair is one move:

| Pair | The move | So |
|---|---|---|
| corresponding | slide along the transversal | equal |
| alternate | a half-turn about M, the middle of the piece between the lines | equal |
| co-interior | slide, and it lands beside its partner | together a straight line, 180° |
| vertically opposite | a half-turn on the spot | equal, parallel or not |

Slide and half-turn land exactly only because the lines are parallel. So lines that **aren't** parallel are in every level from Mild and have their own section on paper: the tracing misses, and the angles stop matching.

The *Angles: Parallel Lines* quiz (Angle Chase) and the *Angles and Parallel Lines* worksheet name the pair, find x and give a reason. These two ask **why the reason is true** (Jeff, 31 Dec: more sliding and turning, less finding x; include lines that aren't parallel; on paper a tracing page and "one angle gives you all eight").

## The quiz
| | Sweet | Mild | Medium | Spicy |
|---|---|---|---|---|
| Move it | cover x with a slide · cover x with a half-turn about M | cover x, then write it · **does the tracing fit?** (nothing says the lines are parallel) | turn the lower line until they are parallel | turn it until x is 2 times, or 30° bigger |
| Why | slide, then a straight line · which move? · which picture? | names, move and x | two people, two ways · which angle at c shows why? | why there is no half-turn about M · which explains why? |
| All eight | every other angle of that size · find a, b and c | tap those that add to 180° with it · the other crossing | eight angles when the lines aren't parallel · 3 to 5 parallel lines | a grid of parallel lines · a pair with no name |
| What changes? | a line moves away | the transversal turns | the lower line turns: what is still true? | are they parallel, and if not, on which side do they meet? · always, sometimes, never |
| In things, mistakes | a gate, a street · what went wrong? | a story · what went wrong? | two of the angles add to … · what went wrong? | one is 3 times the other · what went wrong? |

- **Done with the tracing:** drag it, or *Slide it*, *Half-turn about M*, *Turn on the spot*. The lower line and the transversal turn by dragging, by buttons (1° and 5°) or with the arrow keys.
- "Does it fit?" can't be answered before the tracing has been moved to x.
- **Beside the question** the board shows another figure of the same kind where this one would give the answer, and this one after checking: at Sweet and Mild, on request at Medium (recorded), only after checking at Spicy.
- No calculator: every sum is a take-away from 180°.
- The letters F, Z and C are never used as a reason.

## The worksheet (A to N)
A Trace it, and move it (tracing paper) · B One angle gives you all eight · C Which move? · D Slide it beside its partner · E Every angle of one size · F Say why · G When the lines aren't parallel · H What changes? · I Draw a parallel line · J Only two sizes · K Gates and streets · L Spot the mistake · M Draw your own · N Discs to cut out (off until ticked; for a class with no tracing paper).
Every angle on paper is drawn true to size, so a tracing or a protractor tells the truth. Two lines that aren't parallel are at least 5° out.

## Where things are
- `parts/m1_lines.js`: the figure (`q = {th, tilt, g, x, par, …}`; an angle is `pUR`: at P, Upper, Right), its geometry, and the model `ENG.ap` with its steps. `tilt` is how far the lower line has turned.
- `parts/m2_board.js`: the board that is moved (step type `an`: `trace`, `tap`, `turn`).
- `parts/q_pl.js`: the questions; `z_plans.js`: ten a level; `z_names.js`: the names in the teacher's results.
- `ws/pls.js`: the sections. `ws/page.py`: the page.
- The card, the marking and the page are the linear family's with the fractions family's changes (`PATCH` in `tools/fractions-quiz/build.py`). **After a change to `tools/fractions-quiz/` or `tools/see-it-quiz/parts/e_vp.js`, build this one again too.** A typed `°` is accepted.

## Suggested teaching order (angle relationships)
Step 5 (*One angle. Can you find all eight?*) now has this quiz, and the *Angles: Parallel Lines* quiz moves to step 6, where it asks whether the lines are parallel. Sections of the new worksheet are in steps 4, 5 and 6 (find x, in the older worksheet, moves from step 5 to step 6 with that quiz), and *Before the screen* points at its tracing page and the discs.
