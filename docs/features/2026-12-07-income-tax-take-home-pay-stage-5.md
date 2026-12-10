# INCOME TAX AND TAKE-HOME PAY — Stage 5 teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-07. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-07, later): INCOME TAX AND TAKE-HOME PAY — Stage 5 teaching tool** at
`interactive-tools/stage-5/number/income-tax/` (tool-shell: edit `tools/tool-shell/src/income-tax.html`, then
`python3 build.py src/income-tax.html ../../interactive-tools/stage-5/number/income-tax/index.html` from `tools/tool-shell/`).
MA5-FIN-C-01 idea `earning` (toolLinks row; homepage Interactive card; linked from the Tools menus of Earning Money, Leave
Loading and CPR). No Firebase. localStorage `mmt.incomeTax.v1`; hook `window.__TAX__`. Project doc `claude/income-tax-design.md`.
Its Tools menu links the Worksheet Creator and Student Quiz (block above). **Payslip dates follow the day the page is opened**
(`payDay()`: today, moved into the chosen tax year; a week or fortnight ends on the Sunday before; `window.__TAX__.TODAY`).
* **THE BOARD IS THE GRAPH:** tax payable against taxable income, one coloured segment per row of the ATO table (bands behind
  with "15c per $1" etc.). Drag on the graph (probe: tax, rate on the next $1, average %) or up the tax axis (works backwards);
  click a row of the table to jump to it. "Just explore the graph" on the question card (or a click outside the card) puts
  the card away. Three parts (keys 1–3): **Tax on a year** (find the tax · work backwards · a pay rise) · **Deductions**
  (vote on receipts, lock it in, then taxable income, tax, and the saving = deduction × gradient · the same donation on two incomes) ·
  **Pay day** (tax on a year → ÷ 52/26/12 with the axes relabelled, same line → + 2% Medicare levy → the ATO table → net pay,
  with a payslip; and a tax return: 52 × withheld vs tax + levy on the taxable income → refund or bill).
* **DATA (`YRS`):** resident rates 2025–26 (16%), 2026–27 (15%), 2027–28 (14%, legislated); the row bases are COMPUTED from the
  rates (`rows()`). PAYG = Schedule 1 Scale 2 weekly coefficients for 2025–26 and 2026–27 (y = a·x − b, x = whole dollars + 99c,
  nearest dollar); fortnightly = halve, ignore cents, × 2; monthly = (33c → +1c) × 3/13, ignore cents, × 13/3. Checked against
  the ATO's own examples ($1,333.45 → $245; $5,400.33 → $940) and published NAT 1005 rows. **2027–28 has no table** (the ATO
  publishes it in June 2027): Pay day rounds the estimate instead and says so. **Add each new year's rates and coefficients to
  `YRS` (and the year select) when the ATO publishes them.**
* **Deductions:** `EXP` receipts are `work` (covered by the $1,000 standard deduction from 2026–27: claim max($1,000, work
  expenses)), `extra` (union and professional fees, donations to registered charities, tax agent fees: on top) or `no` (private,
  with the reason). The Medicare levy is a flat 2% (footnoted); tax
  offsets (LITO) are left out of the rates part (footnoted) and tax returns use salaries of $70,000+ where they no longer apply.
* Steps are STATES (keyed elements blended step to step, `view()`), so Back plays every move in reverse. Settings: slices of
  income under the axis (on), average-rate step (on), the "all of it is taxed more" myth step (off), questions per part,
  friendly numbers, compare with another year's line, **Show the working** (on; `S.set.work` hides the working card).
* **FEEDBACK ROUND (2026-12-07, evening; Jeff's four items):**
  * **A SMOOTH CAMERA ZOOM replaced the "Zoomed in" inset.** A step may carry `zoom:{x0,x1,y0,y1}` (dollars; inherited by later
    steps, `zoom:null` zooms back out; `zTri(x0, x1)` for a staircase). `winFor()` turns the box into a window with the FULL
    graph's proportions (same factor on both axes, so the line keeps its slope on screen; the box fills ≤ 42% of the width and
    ≤ 50% of the height; ≥ 1.7× or no zoom), and `blendWin()` glides between windows holding one point still with the width
    changing at a steady log rate. In `view()` a zoom-in glides first and the new marks arrive after it (ez/e windows); zooming
    out, the marks go first. Zooms: a pay rise's extra tax, what the deductions saved, each of the two incomes (out again to
    compare), the refund/bill gap of a tax return. Once zoomed the ticks go to the dollar, the axes show a break, the corner 0
    fades. **Everything is drawn through the window** (`px/py` use `G.xa..G.xb, G.ya..G.yb`): in-plot marks go in the `ov`
    group (clipped to the plot), axis pills in `ax` (on top, only when in range), slices under the axis in their own clip.
    A staircase too small to label shows one tag ("saves $150"). `tag()` clamps every tag onto the board.
  * **THE RECEIPTS DESK** (Deductions, `ded`): steps 1–3 cover the question words, statement and graph with `#desk` (absolutely
    placed in the board card by `placeDesk()`): real-looking receipts (invented shops `SHOP`, a date in the tax year, number,
    tilt, TOTAL), each with **Claim / Can't claim** buttons that stamp it (a second click takes the vote back), a counter and
    **Lock it in ▸** (= Next). Step 2 shows the verdicts: ✓/✗ badge against the class's vote, the reason, "Class: 3 of 5
    right", and the rule. Step 3 dims the non-claimables and adds up (with the $1,000 standard deduction logic). Back from
    step 2 unlocks and keeps the votes. Step 4 fades the desk and the point slides to the taxable income (`ew` element window).
    `fitDesk()` tries 1–N columns × the three phases and keeps the largest type (receipts ≥ 12em wide); each phase has its own
    size and the change is a .45s font-size transition. **No button inside the desk may have `transition` on all properties:
    the font-size then animates and the fit measures it mid-change (the receipts came out 20% too small).** Phones: two across,
    the desk scrolls. The panel shows a short receipts list from step 4.
  * **ANY SIDE CARD OPENS LARGE** (`openLens(kind, card)`; a click anywhere on it, its ⤢ button, or Enter on the focused card):
    the page dims and blurs and the card FLIPs from its place to the middle (`#lens`, z 90; Esc / ✕ / the dark page close it,
    flying back). Kinds: `rates` (the ATO table + an "On the graph" column: start point and gradient of each row; a row puts the
    marker on its piece), `ato` (the weekly tax table in the published layout, 13 rows round the pay with the student's name,
    how a row is worked out a·x − b, and "0.32 = 30c + 2c Medicare" where that is exact), `slip` (a full payslip, below), `rcpt`,
    `work` (big type). `fitLens()` sizes the type (11–21px) so nothing scrolls (the working may). Non-tour lenses keep ◀ ▶ for
    the lesson's steps, live behind the card.
  * **THE PAYSLIP** (`slipLens()`): invented employer per job (`EMPLOYER`, ABN 12 345 678 901), pay period = the week or fortnight
    ending the Sunday before today's pay date (monthly: the month to the day before), moved into the chosen tax year, pays this year since 1 July, earnings and PAYG this pay and
    year to date, net pay, super 12% on top, payment line. **Every value shows whatever the step**; the five the steps work out
    are highlighted with numbered badges. ◀ ▶ (or the arrows) tour them one at a time with a spotlight and the working;
    **See it in the steps ▸** closes and plays that step (`key` on steps: gross, with, net; tax return: withheld, taxable,
    tax, med, result). The tax return opens as a "Tax return summary" with the same tour. Not styled as an ATO notice.
  * **TABLES IN THE ATO'S LOOK** (panel and lens): navy header row, ruled cells, banding, the ATO's own headings ("Taxable
    income", "Tax on this income"; "Weekly earnings ($)", "Amount to withhold ($)") and footnote ("The above rates do not
    include the Medicare levy of 2%."). No logos.
* Verified (Playwright): 6,480 generated questions over all years, parts and number settings (every number re-derived from the
  ATO tables and Scale 2 independently, 30,600 printed equations checked true, no NaN/undefined); 37 interaction checks (desk
  votes, lock-in, Back unlocking, zoom in and out, every lens, the payslip tour and its jump to the step, the working switch);
  a frame audit of every step of 675 questions × 4 sizes at four points of each move (no NaN, the zoom box inside the plot, no
  tag cut by the board or the plot edge); layouts at 1920×1080, 1366×768, 1280×720, 1024×768 and 390.
