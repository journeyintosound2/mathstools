# BATTLE ROYALE: MULTISTAGE PROBABILITY — Stage 5 teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-24. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-24): BATTLE ROYALE: MULTISTAGE PROBABILITY — Stage 5 teaching tool** at
`interactive-tools/stage-5/statistics-probability/battle-royale/index.html` (single file, unit-circle shell, no Firebase),
filed ONLY under **MA5-PRO-C-01** (ideas multistage, multistage-problems, simulations; Jeff 2026-11-24: Stage 5 only).
Homepage Interactive card (after Venn), toolLinks row (`toolLinks.js?v=14b36076` in resources + teacher portal). Tools menu:
link to the Probability Spinner Simulator; Lesson plan / Worksheet / Quiz greyed. localStorage `mmt.battleRoyale.v1`
(settings only); test surface `window.__BR__`. Project doc `claude/battle-royale-design-notes.md`.
* **Model:** one fighter follows a fixed path of named opponents; the chance belongs to the MATCH (opponent = complement); rounds are
  independent. Chances are exact fractions [n, d] from a friendly set (thirds become 30%/70% in percentage mode). ONE `model()`
  tree drives the tree diagram, the working and the simulation, so they cannot disagree. 8 original fighters (no third-party IP).
* **Minimal-interface pass (2026-11-26).** Across BOTH settings: the cue above the board is now ONE line (the sub-prompt that a
  teacher would say out loud was removed), the status line under the board is hidden on the play screens, and in-board text that
  repeated the cue is gone. Keep it that way — these are projector screens, not worksheets.
* **Chance cards + zoom layer (2026-11-26).** On the predict step the per-round chances are big tappable cards
  (`chanceCardsH()`, ~46px value in the fighter's colour), and the inline tree is a button too. Both open `zoomH()`: a dimmed
  full-screen layer (`#zoom`, a top-level div after `#toast`) holding one card — for a chance, the two fighters, a proportion
  bar and BOTH chances side by side; for the tree, a wider card at up to 520px tall. Backdrop, the close button and Escape all
  dismiss it; the card carries `data-act="none"` so clicking it does not. While it is open, keys do not reach the board.
  The layer is only rebuilt when its key changes, so the pop animation does not restart on every render.
* **Watch for stale width caps.** The inline tree was small because THREE rules capped it (`.predict` 46rem, an old
  `.miniTree` 40rem rule left over from an earlier edit, and the new one). When a box will not grow, measure the computed
  width of each ancestor before changing the height cap.
* **Shared likelihood slider** (`lslH()` / `lslLive()` / `lcol()`, duplicated in both files): gradient track red → orange → yellow
  → green → blue with IMPOSSIBLE / UNLIKELY / EVEN CHANCE / LIKELY / CERTAIN underneath, the nearest word bold, and the big
  readout and thumb coloured by interpolating the same five stops. Use this for any prediction slider in the series.
* Battle Royale predict step: the draw is a big tappable `?` card (`.drawCard` is a button; the main button says "Choose your
  fighter"), and once drawn the board shows avatar + name, a **Chances / Tree** toggle in `topExtra`, `P(<name> wins the title)`
  and the slider. `spineTreeH()` draws the path as a tree: a W node per round climbing right with a dashed L stub dropping away,
  a chance pill on both arms, "Champion" at the end. It scales to 2–5 rounds, unlike the full `treeH` tree.
* **Steps:** Face off → Predict → Battle (spinner: result drawn first, then the wheel lands on it)
* **Face off (2026-11-25, notice-and-wonder opening).** Three phases in one step: choose your player (bare roster, avatar and name
  only, no chances or tags) → choose the opponent → practice battle. Each battle draws a RANDOM friendly chance, so the slices
  change every time; **nothing is recorded, no tree, no round names**. A "Show the chance" switch above the board reveals the
  fraction when the class is ready. The spinner's equal-part ticks are the hook: the class can count the parts before any number
  appears. State is `S.F`, separate from `S.hero`, so practice never touches the real run.
* **Predict** opens with a randomiser: `drawFighter()` cycles the roster and lands on one (`S.drawn`), then reveals its per-round
  chances and the class slider. "Reveal every fighter's title chance" moved from the old Choose step into the predict panel,
  behind the prediction lock, together with the per-round chance editors.
* **The side panel is hidden on the opening steps** (`bareStep()` / `syncPanel()`): it has nothing to hold there, so the board
  takes the full width. `G` still forces it open in the moment without changing the saved preference, now stored as `panelPref`.
* Older flow, for reference: Choose → Predict (class slider, before any maths) → Battle
  → The maths (tree revealed round by round, then multiply, then answer) → Simulate (1 / 10 / 100 / 1000, theory line vs the class
  prediction) → Investigate (Extension only). Settings: rounds 2–5, fractions / percentages, Core / Extension, extra life, spin
  speed, class questions on/off. Extra life forgives one loss BEFORE the Grand Final (a final loss always ends it), which gives
  several winning paths: multiply along each, then add. Keys: → / Space main button, ← back, P format, R random fighter, G panel, F full screen.
* **Verified (Playwright, Chrome):** all eight fighters' title chances (e.g. Captain Cube 27/64, Nova 729/1000); extra-life 45/64 against
  200,000 simulated tournaments (0.703); every ending sums to 1; layout at 1366 × 768, 1920 × 1080 and 390 px; keyboard, menus, saved
  settings; homepage card + search; the Stage 5 resources page lists it under all three MA5-PRO-C-01 content statements.
* **Update (2026-11-25): live tree panel.** In the Battle step the side panel is now a LIVE tree diagram (`liveTreeH`): the
  whole pruned tree sits faintly in the background, each round's two arms get their chances when reached, and the arm taken is
  drawn in bold. A knockout plays a KO/bomb animation at the L node; then the REST of the tournament plays out along that leaf's
  row (amber arms, no spinner): each later match is head to head: P(a beats b)=sa/(sa+sb), where s is the fighter's own chance for that round (Choose-screen chips), and the
  winner is named at the right. Arena: the match winner enlarges with a green halo and a confetti burst; the loser greys out
  ("Eliminated", or "Extra life used"). Panel tabs **Tree diagram / Results** (Results = Run 10/100/1000, tiles, line chart,
  outcome bars; the panel is redrawn on its own, so a run never disturbs a spin) and a **Calculate the chance** switch: shows
  every arm's chance; the class types P(title) as a fraction, decimal or %; `doCheck` accepts equivalent fractions and ±0.5
  percentage points, and gives hints for one-match, added-up and (extra life) single-path answers. The entry is plotted as a purple
  **Calculation** line beside Theory and the prediction (labels pushed apart), with a mark on the Champion bar, in Results AND the
  Simulate step. Animations use a negative animation-delay from event timestamps so panel redraws continue them smoothly;
  `prefers-reduced-motion` shows end states. render() never rebuilds the wheel mid-spin (render({force:true}) only from spin()).
* **Not built yet:** lesson plan, worksheet, student quiz, Firebase / `MMTSave`, dependent events (the "dependent" half of the MA5-PRO-C-01 first dot point).
