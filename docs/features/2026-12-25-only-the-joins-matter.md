# Only the Joins Matter: Networks (25 Dec 2026)

Stage 5 teaching tool, Phase 1 of the **Networks series** (MA5-NET-P-01, Path: content statement `graphs-networks`). Plan: project doc `claude/networks-series-plan.md`. Design: `claude/only-the-joins-matter-design.md`.

**One idea: where the dots are doesn’t matter, and neither does how long the lines are. Only the joins matter.**

- Page `interactive-tools/stage-5/measurement-space/only-the-joins-matter/`, source `tools/tool-shell/src/only-the-joins-matter.html` (edit it, then `python3 build.py src/only-the-joins-matter.html ../../interactive-tools/stage-5/measurement-space/only-the-joins-matter/index.html` from `tools/tool-shell/`). Store `mmt.onlyTheJoins.v1`, test hook `window.__OJ__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- New kit parts: **`tools/relate/net.js`** (networks: degrees, pieces, trails, the same or not, where to put the dots, the picture) and **`tools/relate/bridges.js`** (maps that shrink into networks, and the walker). The quizzes, worksheets and the next two tools use both.

## The five tabs
1. **Seven bridges.** The class tries the puzzle on the map first (click where to start, then click a bridge). Königsberg can’t be done, and **the tool doesn’t say so**: “You haven’t found a way. Does that mean there isn’t one?” The question is kept for the next tool, Every Bridge Once. Then: which change would make it a different puzzle? Only taking a bridge away. So the land shrinks to dots and the bridges to lines, and dot, line and picture get their names: vertex (node), edge, network (graph). Other maps: one, two and three islands, and two houses with doors, where outside is a vertex too.
2. **Dots and lines.** Five made-up systems (phone numbers, flights, oranges to the shops, phone towers, water pipes): what is a vertex, what is an edge, what does a degree tell you, and what happens when one is taken out. Spicy starts with a network with no names: what could it be?
3. **Count the ends.** Degree is the number of edge ends at a vertex, so a loop counts twice and a double edge counts twice. The degrees add to twice the number of edges. Spicy: a list of degrees, drawn as loose ends to be joined in pairs. An odd total leaves one end over.
4. **Same network?** Sweet: the same letters, so compare the two lists of joins. Mild and Medium: different letters, so compare the degrees, match the vertices and move the dots across. Spicy: the same degrees and still a different network (one piece or two, three that are all joined, different neighbours).
5. **Make one.** Draw a network that fits. There may be one answer, more than one, or none. The one that can’t be done gets a reason, not a “no”.

Explore on every tab: walk the bridges on the map or on the network, take vertices out, build with challenges, and drag one drawing onto another. Your own on tabs 2 to 5 (joins such as `A-B, B-C, C-C`, or a list of degrees such as `3, 3, 2, 1`).

## Things that were decided
- The Königsberg puzzle is tried and parked, not solved. Every Bridge Once (Phase 2) comes back to it.
- Route lengths and shortest paths are not in the outcome’s NESA content (Jeff, 25 Dec), so **they are out of the whole-topic quiz and the whole-topic worksheet, and stay in the Revision Generator as an extension** (`extension: true`, so they start unticked). `tools/whole-topic-worksheets/stage5.py` has a list for this, `RG_ONLY`. An old task link that asked for one of them still works: it gives the other types.
- Loops and double edges are allowed unless the task says not.
- “Graph” and “network” mean the same thing here, and the tool says that it isn’t the kind of graph with axes.
- All systems, names, towns and houses are made up. The note in Your own asks teachers not to map the friendships of a real class. Königsberg is a sketch, not to scale.
- The words walk, trail, path, circuit, planar and Euler are not used yet: they belong to the next two tools.
- Icons: Tabler Icons (MIT licence, © Paweł Kuna).

## Checked
Every answer, every reason and every wrong choice worked out again with separate code: 524 questions, 39 631 checks. Every wrong choice really is wrong (one wasn’t: “make every degree even” is the smallest change when only one degree is odd; fixed). Each task that “can’t be done” was tried by brute force. The two drawings on tab 4 can’t look alike, even turned over. Explore with a mouse, with touch and with the motion on; 2240 random presses; seven screen sizes and two text sizes. Not tried on a real iPad, whiteboard or with a class.
