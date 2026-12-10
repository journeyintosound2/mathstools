# PAYING OVER TIME — TERMS, BUY NOW PAY LATER AND SMALL LOANS — Stage 5 teaching tool

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-12-07. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-12-07): PAYING OVER TIME — TERMS, BUY NOW PAY LATER AND SMALL LOANS — Stage 5 teaching tool** at
`interactive-tools/stage-5/number/paying-over-time/` (tool-shell: edit `tools/tool-shell/src/paying-over-time.html`, then
`python3 build.py src/paying-over-time.html ../../interactive-tools/stage-5/number/paying-over-time/index.html` from
`tools/tool-shell/`). MA5-FIN-C-01 idea `spending` (toolLinks row, `?v=` bumped in resources, teacher portal and Day Book;
homepage Interactive card; linked from the Tools menus of Simple Interest, Compound Interest, Earning Money and Income Tax).
No Firebase. localStorage `mmt.payingOverTime.v1`; hook `window.__POT__`. Project doc `claude/paying-over-time-design.md`.
Its Tools menu links the worksheet creator and the student quiz (both built 2026-12-07: see the block above).
* **THE BOARD IS A PAYMENT STAIRCASE:** x = days from TODAY (dates follow the day the page is opened), y = paid so far, the
  cash price (or amount borrowed) as a dashed line. Area under the steps blue below that line, red above it. Each riser is split
  into its parts (deposit teal, payment blue, fees/interest red, late fee dark red); a "where the money went" column on the right
  (price + extra). Hover a step for its date, payment and how much of it was fees; the cursor reads the date and the total so far.
* **Four modes (keys 1–4):** **On terms** (total cost · the flat rate · repayments from a rate · an interest-free deal with an
  establishment and account fee) · **Buy now, pay later** (pay in 4 · a late payment: $12 then $6 more a week later, capped at
  25% of the price · a monthly account fee) · **Small loans** (a loan of $2,000 or less at the legal maximum: 20% to set up + 4%
  a month · the rate it really is · renting household goods against its legal cap) · **Compare** (one thing, five ways to pay:
  save up, lay-by, pay in 4, on terms, a small loan; a No Interest Loan replaces lay-by for an essential). Compare opens on a
  desk of offer cards: the class estimates each extra cost from four chips and locks it in before anything is revealed.
* **Pedagogy built in:** estimate first (pink line, drag or ↑/↓, Shift ×10; "our estimate · $32 over" once the total is shown;
  Settings › Estimate first); every question ends on the extra cost AND what saving up the same payments would have meant (dashed
  green staircase, a parcel on the day they could buy it); a flat rate is followed by the average still owed (purple) and the rate
  on what was really owed (× 2N/(N+1)), with a double number line rate card. Offer, schedule, rules and working cards each open
  large (corner icon), the offer as a real-looking key facts sheet with a highlight tour linked to the steps. Your own (pencil).
* **FACTS (checked 7 Dec 2026; in the Rules card and the design doc):** SACC ≤ $2,000, 16 days to 1 year: establishment ≤ 20%,
  monthly ≤ 4% (ASIC; NCC s 31A); BNPL regulated as credit from 10 June 2025; consumer lease total ≤ base price + 4% × base ×
  months (≤ 48); NILS up to $2,000 for essentials, no interest or fees (Good Shepherd); lay-by: no interest, goods when paid.
  **Every business is made up** (Bayside Home & Electrical, Quokka Pay, Lyrebird Flex, Gecko Cash, Wombat Rentals) and the page
  says so. The National Debt Helpline (1800 007 007) is in the Tools menu only, worded for teachers.
* **Money prints cents only when there are cents (`Mx`)**, but a column of a table is consistent (Compare's `colF`). Words on the
  graph go through `tagFree` against `G.boxes`; the estimate line, end dots and parcels are registered as obstacles first.
* Verified (Playwright): 12,000 generated questions (schedules sum to the totals, every legal cap held, friendly numbers exact,
  flat/real factor, no NaN/undefined), a label audit of every step at 1366/1024/1920 with no overlaps (a few at 390 on the
  estimate step), real mouse and keyboard (drag the estimate, Back mid-animation, votes and lock-in, hover, panel, full screen).
* Not in v1 (design doc): credit cards, several BNPL plans at once, medium-amount loans.
