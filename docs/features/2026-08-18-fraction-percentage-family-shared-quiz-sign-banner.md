# Fraction to Percentage family, a shared quiz sign-in banner, resource icons

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-18. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-18, session — DEPLOYED, commits `34cbb73` / `9d962b3` /
`5c9029e`): FRACTION TO PERCENTAGE family, a shared quiz SIGN-IN BANNER, and
per-kind RESOURCE ICONS.**

1. **Fraction to Percentage.** The teaching tool
   (`interactive-tools/stage-4/number/fraction-to-percentage/`, built the night
   before) now has two siblings —
   `worksheet-creators/stage-4/number/fraction-to-percentage.html` and
   `online-quizzes/stage-4/number/fraction-to-percentage.html`. The tool's
   "Tools ▾" menu holds ONLY those two. All three are filed under
   **MA4-FRC-C-01** in `resources/toolLinks.js`, so they appear on Resources by
   Stage → Stage 4 → Fractions, Decimals and Percentages.
   - *Worksheet:* "Show number line" ON prints the tool's FIRST REVEAL — whole
     partitioned, fraction marked, shaded distance, blank under the tick — 2×4
     per A4; OFF is the plain conversion card, 3×6. The tier is re-checked
     AFTER reducing, so a "Friendly" question can never arrive recurring.
     Denominators cap at 20 when the model shows, or ticks become unreadable.
   - *Quiz:* 15 questions, Sweet / Mild / Medium / Spicy (**Spicy = Medium's
     bank with NO model**). Each model question runs estimate → a HELD beat to
     read the estimate → placement → one part named (100 ÷ d) → the student
     counts on. **No unit fractions in any bank** — with the first part
     revealed, 1/d would BE the answer. Recurring answers accept `66 2/3`,
     `200/3` or `66.7` and reject `66.6`. One attempt per question, so the
     score is a true /15; the estimate is never marked.

2. **Shared quiz login block v2.** The **ten** quizzes carrying
   `mmtLoginOverlay` now hold a BYTE-IDENTICAL copy. To change it: edit the
   copy in `online-quizzes/stage-4/number/fraction-to-percentage.html`, then
   re-apply to the other nine by replacing the span from
   `<!-- ===== MMT student-code login` to the `</script>` after
   `window.MMTMode=`. New in v2:
   - a status chip painted into **`#mmtAuthSlot`** (added beside each quiz's
     Reset button) — "Signed in as NAME", or "Guest mode" + a Sign in button
     that reopens the overlay. It sits in the page's own flow so it stays
     BEHIND the quiz's modals instead of bleeding over them;
   - `window.MMTAuth { mode, student, name, signedIn, signIn, certTail, shareLine }`;
   - certificate wording that follows the sign-in state — **Google Classroom is
     mentioned only when nothing is being saved**. The block rewrites every
     `.certSub`; a quiz's OWN certificate / clipboard / canvas text calls
     `MMTAuth.certTail()` or `.shareLine()`.
   **Firestore rules did NOT need changing** — the live `achievements` block
   already allows create for the signed-in student, and these write that same
   shape. Do not re-investigate this.

3. **Resources by Stage icons.** Uploaded files badge with a TEXT label, so a
   GLYPH badge now means "this opens a page" and the drawing says which kind:
   teacher tool (screen + cursor), student quiz (clipboard + tick), worksheet
   maker (ruled sheet), lesson plan (open book), flip/flash cards, game (die).
   Edit `KIND_VARIANT` / `KIND_ICON` in `resources/index.html`; a `kind` with
   no entry falls back to the old globe.

**Bridge gotcha (cost an hour):** a Claude session that dies mid-write leaves
`.git/index.lock` / `HEAD.lock` behind, and the desktop-bridge shell can only
`mv`, never delete — so git then refuses every commit with "Another git process
seems to be running". Check `find .git -name '*.lock'` and clear them in
Terminal. The bridge also has NO network, so `git push` must be run by hand.
