# Suggested teaching orders

One for every Stage 4 and Stage 5 outcome (Jeff, 30 Dec 2026: "Suggested", because teachers choose their own). 48 are built here;
the nine outcomes that already had one keep their eight hand-written pages (`interactive-tools/**/teaching-order.html`).

    node tools/teaching-orders/build.mjs             # writes teaching-orders/stage-4|5/<slug>.html and teaching-orders/index.html
    node tools/teaching-orders/build.mjs --check     # writes nothing; stops if a page isn't what the data says
    node tools/teaching-orders/build.mjs --report    # also lists tools, quizzes and worksheets of an outcome that its order doesn't use
    python3 tools/teaching-orders/check.py [word]    # in a browser: fits its A4 sheet, prints 1 page (2 with a back), nothing cut off, 390 wide
    python3 tools/teaching-orders/check.py --links   # opens every link: ?tab=n opens tab n, ?types=A,B ticks A and B (about half an hour; `--links 0 2` and `1 2` split it)

**Edit `data/*.mjs`, never the built pages.** One entry is one outcome:

    { code, slug, name, lessons: '8 to 10', after: [codes], next: [codes], idea,
      groups: [ { t: 'plain title', ids: ['content statement id'], steps: [
        ['Ask the class', 'tool 1* 2; other-tool', 'quizzes', 'worksheet A,B,C', 'What to listen for'] ] } ],
      why, move, short, hand, levels, words }

- **Open:** a tool's folder name, then its tab numbers; `*` = bold, don't skip it. `name?level=med 1*` adds to the address.
  `@[words](/page)` is a page that isn't a tool. If a name is not unique, add its folder: `measurement-space/bearings`.
- **Names are never typed.** Tools, quizzes and worksheets come from `resources/toolLinks.js`, tabs and lettered sections from `names.json`
  (what the pages themselves show; `harvest.py` makes it again), and shorter names from `fixed.json`.
- The build **stops and writes nothing** if a tool, tab, quiz, worksheet section or outcome isn't there, if a content statement of the outcome
  is in no group, if a step has nothing to listen for, or if one of the six boxes is empty.
- One A4 page. If the table leaves no room for the boxes: `back: true` (they go on the back, with a table to write your own order in).
  `split: 3` also sends the groups after the third to the back.
- "Allow about N lessons" is an estimate, not a NESA figure.
- `why` says so whenever the order is not NESA's listing order. `after` / `next` become links to other orders.

**Standing rule (Jeff, 31 Dec 2026): every change to a tool is followed through in its teaching order.** Not only new tools: a new first step, a
different opening question, a tab that now does something else, a renamed tab. Before a tool change is finished:
1. `grep -rl <tool folder name> tools/teaching-orders/data interactive-tools --include=*.mjs --include=teaching-order.html` finds every order that opens it.
2. In each one, read *Ask the class*, *What to listen for*, *Why this order?*, *Before the screen* and *Support and extend* against the tool as it is
   now, and put right whatever no longer fits. If the change moves an idea earlier or later, move the step.
3. Build, `--check`, `check.py <word>` (it must still fit its sheet), and look at the page.
4. If nothing needs changing, say so in the feature note, so the next chat knows it was looked at.

**A new tool, quiz or worksheet for an outcome:** add it to that outcome's entry, `harvest.py` (or add its tabs to `names.json`), build, `check.py`.
**The listings:** a "Lesson plan" row with no `ideas` in `toolLinks.js` under the outcome, and a line in `MMT_WHOLE_TOPIC_ORDERS`
(`toolFamilies.js`), which puts it in the purple part of the banner. The menu rows ("Suggested teaching order" under Teach it) are written by
`tools/build-links.mjs`, which reads which tools each order opens: don't add them to `toolMenus.js`.
