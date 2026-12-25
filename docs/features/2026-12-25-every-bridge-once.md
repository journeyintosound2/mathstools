# Every Bridge Once: Trails, Circuits and Königsberg (25 Dec 2026)

Stage 5 teaching tool, Phase 2 of the **Networks series** (MA5-NET-P-01, Path: content statement `eulerian`), and its lesson plan, **Walk the Bridges**. Plan: project doc `claude/networks-series-plan.md`. Design: `claude/every-bridge-once-design.md`.

**One idea: every time you go through a vertex you use two edge ends, one in and one out.** So a vertex with an odd number of ends can only be where a walk starts or where it finishes.

- Page `interactive-tools/stage-5/measurement-space/every-bridge-once/`, source `tools/tool-shell/src/every-bridge-once.html` (edit it, then `python3 build.py src/every-bridge-once.html ../../interactive-tools/stage-5/measurement-space/every-bridge-once/index.html` from `tools/tool-shell/`). Store `mmt.everyBridge.v1`, test hook `window.__EB__`, `?tab=1..5`, `?level=sweet|mild|med|spicy|mix`.
- Lesson plan `every-bridge-once/lesson-plan.html`: a page edited by hand. Page 1 is the plan, page 2 a recording sheet for each group.
- New kit parts: **`tools/relate/walk.js`** (walks, their names, the picture, a walk drawn with a finger) and **`tools/relate/netmake.js`** (making a network by hand, reading typed joins and degrees; the same code as in Only the Joins Matter, which keeps its own copy for now). The quizzes and worksheets will use both.

## The five tabs
1. **In one piece?** Connected: from any vertex you can get to any other. One new edge to join two pieces, or the one edge that breaks it. Medium: a flood closes a road. Spicy: six vertices, all of degree 2: *does* it have to be connected? (No: two triangles.) All of degree 3? (Yes, always.)
2. **What kind of walk?** Three questions, the same every time: is any edge used twice? Is any vertex visited twice? Does it end where it started? The answers give the name, and a list of the five names shows every one that fits. Medium gives only the letters. Spicy: make a trail that isn’t a path; make a path that isn’t a trail (it can’t be done: why not?).
3. **Don’t lift the pen.** Predict, trace it (click from vertex to vertex, or draw it in one go), then compare six networks. What do the ones that can’t be traced have in common? The class finds the odd vertices. Spicy: one new edge that makes it possible.
4. **Why?** In and out, two ends at a time. An odd vertex has one end over. Two at most. Then only a list of degrees, with nothing drawn; and Spicy, what the degrees can’t tell you (it has to be connected as well).
5. **Seven bridges.** The puzzle that Only the Joins Matter left open. Four odd vertices, so it is impossible, whoever tries. Take one bridge away, or build one: any of them works, because every place is odd. Two changes to finish where you started. Three islands, where it does matter which one. Two houses with doors. Spicy: a street sweeper that has to come home, so one street is done twice.

Explore on every tab: walk, or change the network and walk the new one, with challenges. Your own on every tab; on tab 5, real places: `Office-Hall, Hall-Library, Library-Gym`.

## Things that were decided
- **Never “trail, circuit or neither?”** An Eulerian circuit *is* an Eulerian trail (NESA’s definitions), so a circuit would make two answers right. Two questions instead: can every edge be used once? Do you finish where you started?
- **A path visits no vertex twice**, as in the Standard 11–12 glossary, not the K–10 one, because dot point 13 asks for the difference.
- “Odd vertex” and “even vertex” are used (Jeff, 25 Dec). NESA’s dot points don’t name them, but they are the reason.
- The tool shows why it can’t be done with more than two. It says that the other way round is true too, and that the proof is longer. It doesn’t pretend to have proved it.
- “The computer has tried every way there is” is true: the longest trail is found by trying them all.
- Leonhard Euler settled it in 1736. The tool doesn’t say that he drew the network (that picture came later), and gives no number for the bridges standing today.
- Lone vertices are refused in your own on tabs 3 and 5: “connected” and “every edge once” would disagree.
- The seven bridges are a sketch, not to scale. The other places are made up.
- Icons: Tabler Icons (MIT licence, © Paweł Kuna).

## Checked
Every answer, every reason and every wrong choice worked out again with separate code: 628 questions (48 of them typed), about 41 000 checks, 0 wrong. That found two faults, both fixed: two of the three questions on tab 2 were being left out, and for a class’s own map with every place odd, a “wrong” choice was true. A second pass, looking only for answers given away, found that the odd degrees were already orange in the working while the class was still being asked to count them, and that the last question about circuits had its answer beside it; both fixed (`oddOff` in the source). “It can’t be done” was tried by brute force each time, and “it has to be connected” by making every such network. Explore with a mouse, with motion on, and with real touch events on an iPad and a phone size; 2240 random presses; seven screen sizes. Printed pages checked as a PDF: two A4 pages. Not tried on a real iPad, on a whiteboard, on a playground or with a class.
