# Untangle It: Planar Graphs and Euler’s Formula (25 Dec 2026)

Stage 5 teaching tool, Phase 3 of the **Networks series** (MA5-NET-P-01, Path: content statement `planar-euler`, NESA dot points 6 to 10). Plan: project doc `claude/networks-series-plan.md`. Design: `claude/untangle-it-design.md`.

**One idea: every new edge brings a new vertex or a new face, never both.** So v − e + f never changes, and that is enough to prove that some puzzles can never be done.

- Page `interactive-tools/stage-5/measurement-space/untangle-it/`, source `tools/tool-shell/src/untangle-it.html` (edit it, then `python3 build.py src/untangle-it.html ../../interactive-tools/stage-5/measurement-space/untangle-it/index.html` from `tools/tool-shell/`). Store `mmt.untangleIt.v1`, test hook `window.__UT__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- New kit parts in `tools/relate/`: **`planar.js`** (is it planar? exactly; a drawing with no crossings; tangling one; the faces of a drawing; a line drawn by hand; the paper wrapped round a ball), **`solids.js`** (ten solids, seen from the side or through one face) and **`pipes.js`** (the houses, the towns, and joining them by hand). The quizzes and worksheets will use all three.

## The five tabs
1. **Untangle it.** The definition says *can be* drawn, so crossings settle nothing. Drag the dots; the crossings count down. Medium: only one dot may move, so say which first. Spicy: make a tangle for someone else, and find out that no tangle can stop a graph being planar.
2. **Never?** Three houses and three services; five towns with a road between every two. Draw the pipes with a finger. Sweet and Mild leave it open: eight of nine go in, the last one is shut in, and *that is not a proof*. Medium (the houses) and Spicy (the towns) prove it with no drawing at all: count the faces there would have to be, count the sides of the edges, and there aren’t enough. Spicy also has the three houses in disguise (a hexagon and its long diagonals), and the five towns with a stop on the way.
3. **Count the faces.** Pour paint. “That’s all of them” catches the outside if it has been left white. A loose end makes no face. Then the paper is wrapped round a ball and turned: on a ball there is no outside. Medium: untangle first, because a crossing makes regions that aren’t faces. Spicy: make one with 5 vertices and 4 faces, or say why nobody can make 3 and 3.
4. **What stays the same?** Build a graph up from one dot. Each row of the table is one more edge; the last column waits until the class has worked it out. Medium: take one apart down to a dot. Spicy: two pieces make 3, because they share one outside.
5. **Use it.** Find the missing number. A cube seen through one of its faces, like a window: nothing crosses, and the face you look through is the outside. Only the degrees, up to the panels of a soccer ball. Could there be one with 7 vertices, 9 edges and 3 faces?

Explore on every tab, with challenges on tabs 3 and 4. Your own on every tab: joins such as `A-B, B-C, C-A` (up to 8 letters), or two of the three numbers.

## Things that were decided
- **The outside is always a face, and the tool always says so.** NESA’s K–10 glossary says “bounded region”, which would leave it out and make v − e + f equal 1. The dot point says 2.
- **“Planar” belongs to the graph, not to the drawing.** Never ask whether a drawing is planar.
- The puzzle stays open at Sweet and Mild (Jeff, 25 Dec). The proof is at Medium and Spicy.
- The formula isn’t named, and the 2 isn’t shown, until the class has seen why it can’t change. The tab is called “What stays the same?” so that its name gives nothing away.
- Euler’s formula is for a graph **in one piece**; it says so every time.
- “Every solid like this” means solids with no holes. The tool shows nothing with a hole.
- The limit on edges (3 × vertices − 6) isn’t in a dot point. It appears only as the reason for a class’s own graph that has too many.
- In your own: letters only, no loops or double edges, one piece. A non-planar one is sent from tabs 3 and 4 to tab 2, because it has no faces to count.
- The street, the towns and the graphs are made up. Water, gas and power are the usual three.

## Checked
Every answer, every reason and every wrong choice worked out again with separate code (planar or not with networkx, faces with shapely): 909 questions (35 of them typed), about 52 000 checks, 0 wrong. The check itself was tested by changing 103 answers: it caught all 103. The planar test agrees with networkx on 4000 random networks. The computer’s own routes for the pipes were played 480 times: the houses and the towns were never finished, and v − e + f came out right every time. A pass looking only for answers given away found two definitions that showed too soon, and one line that did the same; fixed. Random presses found a card that could freeze the page on the solids, “Move one for me” putting one dot on top of another, and a button that sometimes did nothing; all fixed, then run again. Mouse, motion on, and real touch events on an iPad and a phone size: about 225 checks each, 0 wrong. Seven screen sizes, and part-way through the movements. Not tried on a real iPad, on a whiteboard or with a class.
