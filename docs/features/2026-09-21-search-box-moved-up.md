# THE SEARCH BOX MOVED UP, AND

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-09-21. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-09-21, session — being pushed): THE SEARCH BOX MOVED UP, AND
THE RESULTS MOVED IN WITH IT.** Teacher feedback: the homepage search existed
but was buried three screens down inside the Browse card and read as part of
the furniture. **The `#browse` section now sits directly under the hero** —
above "Featured this term", which moved below it — and its card
(`.browse-shell`) opens with a tinted **`.findbar-head`** (`id="findbar"`,
which is what the hero's "Search all resources" button scrolls to and focuses)
holding the search field and a row of **"Try:" chips** (`.find-chip`,
`data-q`) that fill the box and run the search. The section head above the
card carries the kicker *Find it fast* and the heading *"Know what you want?
Search below to find it!"*.
* **THE SEARCH BOX AND THE RESULTS ARE ONE CARD** (teacher feedback
  2026-09-21). A separate band above the results card read as disconnected —
  you typed in one box and the answers appeared in a different one. So the
  head is the TOP OF the results card, flush to its edges: `.browse-shell` is
  `padding:0;overflow:hidden`, the head is full-bleed with a bottom border,
  and every OTHER direct child of the shell is padded in by CSS
  (`.browse-shell > *:not(.findbar-head)`), which is why nothing there may
  rely on the shell's own padding.
* **THE INPUT WAS MOVED, NOT COPIED.** There is still exactly ONE
  `#resourceSearch`, so there is no second input to keep in sync and every
  existing handler (`enterSearch`, `applyFilters`, `showHome`, `backBtn`)
  works untouched. The old `.browse-search` wrapper and its CSS are gone; the
  `.filter-select:focus` rule that shared its selector was kept.
* `enterSearch()` still hides the featured strip, which now sits BELOW the
  browse section, so a search never leaves a gap mid-page.
* **The MMT Screen launcher is unaffected** — it reads `a.resource-card` and
  `.nav-links a[href]`, and neither changed.
* Verified in Playwright at 1440x900, 1366x768 and 390x780 (50 checks): one
  input, the field and `#resultsArea` inside the same `.browse-shell`, the
  head flush to the card's edges, results drawn inside the card with padding
  under the last one, the card above the featured strip, no horizontal
  overflow, the chips, Reset clearing and bringing the featured strip back,
  the hero button focusing the box, and category browse still working with the
  search box on screen.
