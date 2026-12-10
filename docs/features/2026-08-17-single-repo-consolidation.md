# SINGLE-REPO CONSOLIDATION

> Moved word for word from CLAUDE.md on 2026-12-10 (the brief now keeps only the standards and an index).
> Dated 2026-08-17. Where this disagrees with CLAUDE.md, CLAUDE.md wins.

**NEW (2026-08-17): SINGLE-REPO CONSOLIDATION.** The game SOURCE is no longer a
separate folder — it now lives IN this repo at
`game-platforms/mills-maths-adventure-source/` (the Vite project), with its
BUILT/deployed copy in the sibling `game-platforms/mills-maths-adventure/`.
There is now ONE folder for everything: the local clone at
`~/Documents/GitHub/Mills Maths Tools/` (GitHub repo **`journeyintosound2/mathstools`**
— moved from `jeffmills2-rgb` on 2026-10-08; the old URL redirects — deployed by
**GitHub Pages** on push to `main`, custom domain via `CNAME`; Netlify is retired).
**Deploy an Adventure change:** edit in
`game-platforms/mills-maths-adventure-source/` → `npm run build` → copy `dist/.`
into `../mills-maths-adventure/` (and DELETE the old hashed bundles there —
each build's `assets/index-*.js`, `index-*.css`, `MathAnswerInput-*.js`) →
`node tools/build-pwa.mjs` → `git add -A && git commit && git push`.
§2 "TWO folders", §3 deploy paths and §5's `mathstools-main 2` heading below
describe the OLD layout — this block supersedes them.
