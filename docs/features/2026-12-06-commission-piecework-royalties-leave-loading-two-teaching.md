# COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — two teaching tools

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-06. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-06): COMMISSION, PIECEWORK AND ROYALTIES + LEAVE LOADING — two teaching tools.**
`interactive-tools/stage-5/number/commission-piecework-royalties/` and `…/leave-loading/`, sources
`tools/tool-shell/src/commission-piecework-royalties.html` and `src/leave-loading.html` (edit the source, then from
`tools/tool-shell/`: `python3 build.py src/<name>.html ../../interactive-tools/stage-5/number/<name>/index.html`). Both under
**MA5-FIN-C-01** idea `earning` (toolLinks rows, homepage Interactive cards; the Earning Money tool's Tools menu links both, and
they link each other and Simple Interest). No Firebase, no registry entry. Their Tools menus open with the Worksheet Creator and Student Quiz
(2026-12-07, below).
localStorage `mmt.commission.v1` / `mmt.leaveLoading.v1`; test hooks `window.__CPR__` / `window.__LL__`.
Project docs `claude/commission-piecework-royalties-design.md`, `claude/leave-loading-design.md`.
* **ONE ENGINE IN BOTH FILES (Simple Interest's, generalised).** A question is a CHAIN OF SCENES (any number), each a
  proportional relationship with its own number lines and graph: `"pct"` (100% pairs with a whole) or `"cnt"` (one lot pairs
  with its rate; `scale` = items in a lot: 1, 2 weeks in a fortnight, 100 leaflets). `pctScene(sc, o)` / `cntScene(sc, o)`
  build a scene's steps. **`handOver(carry)` starts the next scene** (returns the step index; `carry = {pa, pb, v, cap}` is
  the value that flies across) and pushes to `S.hands` / `S.carries`; `sceneAt(k)`, `handNow()`, `carryNow()` read them;
  `buildSteps` must reset both arrays and end with `closeScenes()` (sets each scene's last step). `keep()` puts a result in
  the record for good. (Before 2026-12-07 it was two scenes only, `S.hIdx` / `S.carry`.) Everything from `countPlan` to the motion loop is the same text in both sources (card morph, number lines, record,
  graph, reversible motion): **fix it in one, port it to the other** (and to Simple Interest where it applies).
* **Graph spec `sc.g`** (`gPct`, `gCnt`, `salesGraph`): `f`, `brk`, `curves()`, `dots()`, `extra()`, `eq()`, `reveal()`,
  `snap`, and `rescale(h)`: when the x-axis is the WHOLE (sales), the marker re-scales the dollars on the percent line
  ("if the sales were $20,000") instead of moving along it. `noLine` keeps the marker on the graph only. A step with
  `gsc:0` shows the first scene's graph again (Leave Loading's last step).
* **`countPlan(H)`**: place value first (×10, ×100, ×1,000 in ONE move), then the leading digit, then add what is left or
  come back from the next one up (240 = ×100, ×2, +40; 96 = ×100, −4; 5 = ×10, ÷2). `pctPlan` is Simple Interest's with
  17.5% = 10% + 5% + 2.5% (and 22.5%).
* **A part of a cent is shown, never hidden** (`fmt$` prints $2.995; answers use `r$`/`A$` with "(to the nearest cent)"),
  so every line of working is true as written. Friendly numbers keep everything in whole dollars or cents anyway.
* **Commission, Piecework and Royalties** (tabs, keys 1–3). Commission: a percentage of sales, retainer + commission
  (sum step; the pay line starts at the retainer), a sliding scale (two pct scenes sharing ONE bent graph), working
  backwards to the sales (not in the mix). Piecework: a rate for each item or every 100 / 1,000, two piece rates (two
  cnt scenes + sum), as an hourly rate (second scene: hours; only rates of $24–$95 an hour), how many for a pay (not in
  the mix). Royalties: a percentage of the price then × copies (Simple Interest's shape), a percentage of total sales, an
  amount each time. Contexts are the arrays `COM`, `PIE`, `PIE_B`, `PIE_2`, `ROY_C`, `ROY_S`, `ROY_F`: add a row there.
* **Leave Loading** (tabs Weekly pay / Annual salary). **An hourly rate (2026-12-07) adds a first scene, "A normal
  week"**: 1 hour ↔ the rate, counted up to the week's hours (`q.hrs`, usually 38), then "that is one week" hands over.
  Scene "Normal pay for the leave": weekly, fortnightly
  with `scale` 2, or 52 weeks ↔ the salary then ÷52 as a late zoom. Then: that pay is 100%, the loading is 17.5%;
  holiday pay is a move from 100% to 117.5% on the SAME line. Last step: one line (× 1.175, or the other order as a
  check) and the weeks graph again with the steeper "with the loading" line. **The year's income** (`find:"Y"`, a salary
  only): a sum step, salary + loading, said to be paid once on top (the leave weeks are already in the 52). Settings: ask
  for loading / holiday pay / the year (choosing the year moves to the salary tab; the weekly tab falls back to the other
  two), weeks of leave (4, or 1–6), rate (17.5%, or a mix), pay by week / fortnight / hour. Your own: "an hour" + hours. Jeff's syllabus point: "eligible normal
  pay" is said in the first tip (not on overtime).
* Verified (Playwright, session scratch): CPR 480 questions / 14,520 frames / 1,740 lines of working re-evaluated; LL 288 /
  14,298 / 1,759; every answer re-derived, the answer never on screen at step 1, labels on the board, statement on one
  line; animated walk forward and back byte-identical to drawing each step, mid-move reversal, camera smooth, keys, tabs,
  settings, own questions, the re-scaling marker; 1920×1080, 1366×768, 1280×720, 1024×768 (no page scroll), 390 wide.
