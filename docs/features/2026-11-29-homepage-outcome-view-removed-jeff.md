# HOMEPAGE OUTCOME VIEW REMOVED (Jeff)

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-11-29. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-11-29, later): HOMEPAGE OUTCOME VIEW REMOVED (Jeff).** Every outcome now has one home, Resources by Stage.
The finder's `matchOutcome` / `drawOutcome` / outcome CSS are gone, and so is the content-statement text in the JSON block
(`outcomes` now holds only `{s: statement, t: "stage/slug"}`; build-home no longer loads contentStatements.js). An outcome code
typed on its own shows one card at the top of the results ("Open MA4-FRC-C-01 in Resources by Stage"); Enter goes there. An old
`?outcome=CODE&idea=id` link is sent on with `location.replace('/resources/#CODE/idea')`. Ignore the OUTCOME VIEW bullet in the
block two below. Tests: `tools/home/check.py` 341 checks.
