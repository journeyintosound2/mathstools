# Data Analysis C — three student quizzes, a worksheet creator, the Statistical Inquiry Planner and its lesson plan (2026-12-17)

Phase 8, the last phase of the data analysis series. Everything here is for **MA5-DAT-P-01** (Path):
*plans, conducts and reviews a statistical inquiry into a question of interest* (content statements
`plan-inquiry`, `media-reports`). Project docs: `claude/data-c-quiz-worksheet.md`, `claude/data-series-plan.md`.

## What was built

| Page | What it is |
|---|---|
| `online-quizzes/stage-5/statistics-probability/data-analysis/samples-and-sampling.html` | Student quiz (scope `sam`) |
| `…/data-analysis/surveys-and-reports.html` | Student quiz (scope `rep`) |
| `…/data-analysis/data-c-mixed.html` | Student quiz (scope `mix`: sam and rep in turn) |
| `…/data-analysis/dqc/quiz.js`, `dqc/quiz.css` | The one engine the three pages load |
| `worksheet-creators/stage-5/statistics-probability/samples-and-surveys.html` | Worksheet creator (frame; core `dcss`) |
| `worksheet-creators/stage-5/statistics-probability/statistical-inquiry-planner.html` | The Planner: a printable booklet generator |
| `worksheet-creators/stage-5/statistics-probability/statistical-inquiry-lesson-plan.html` | Five lessons, four A4 pages |

Registry `data-c-{samples-and-sampling,surveys-and-reports,mixed}-quiz` → tool `data-c-<slug>-student-quiz`,
masteryTopic `data-c-<slug>`. toolLinks rows under MA5-DAT-P-01 (lesson plan, three quizzes, worksheet, Planner);
toolFamilies fills the tool's row; MMT_MENU_TEXT has short labels for all six; homepage mini cards for the three
quizzes, the worksheet creator and the Planner (the lesson plan is an extra from its toolLinks row).

## How it is built

`python3 tools/data-c-quiz/build.py` (Data B's pattern):
* cuts the teaching tool's engine out of `tools/tool-shell/src/samples-and-surveys.html` (from after `"use strict";` to
  "THE WORKING, THE QUESTION CARD, THE STEP TEXT") into `ENG.ss`, with stand-ins for the saved state, `save`,
  `setTab` and `qKey` (the scene cache key lives after the cut); `HIDE` → `HOOK.hide`, `draw` → `HOOK.redraw`;
  `HOOK.noAgain` stops the tool's "take another sample" chips in a quiz; asserts nothing reads `localStorage` or
  `location.`. **Change the tool's engine → re-run build.py.** The tool's own CSS for the board, report and decision
  is cut out and appended to quiz.css and the worksheet CSS.
* joins `parts/c1…c8`, `pics.js` (dots, report, graph, table, and `barsSVG` for bar graphs past 100), writes the
  three pages from `shell.html` and stamps `?v=`.
* writes the worksheet source `tools/worksheet-frame/src/samples-and-surveys.html` and the bank `_dcss_core.js`
  (engine + pictures + the quizzes' makers + `ws/common.js` + `ws/ss.js`); then
  `python3 tools/worksheet-frame/rebuild.py . samples-and-surveys`.

The Planner and the lesson plan are frame pages: edit `tools/worksheet-frame/src/statistical-inquiry-planner.html`
or `…-lesson-plan.html`, then `python3 tools/worksheet-frame/build.py src/<name>.html <repo>/worksheet-creators/stage-5/statistics-probability/<name>.html`.

## The quizzes

* Ladder: Sweet census or sample, population, a percentage from a sample, fair or biased, the wording · Mild all five
  ways of choosing, every kth, a stratified share, words that push, the replies · Medium every share, the middle 90,
  the limits when people don't reply, a graph's axis with new numbers, an expected cost · Spicy shares that must add
  up, a list with a pattern, the margin, a recall from a sample, spot the mistake.
* The model is the tool's own board for THIS question (`it.mq`), from `startIdx` to `stop`, with answer figures masked
  (`it.mask`, `maskV`, `hideNums`); beside the question at Sweet and Mild, on request at Medium (`model:n/total`),
  none at Spicy. A new question or the answers unlocking bumps the tool's scene-cache revision (`revKey`).
* Census questions show five OTHER situations in the model (`whichQ(not)`), never the one asked.
* A report or table on the card shrinks its type (`--rf`, 15 → 11 px) before anything else; a choice question with a
  report goes side by side (`.side`) if still too tall; plain cards get `.tight`/`.tighter`. The hint's min-height is
  measured with its lock line (`stepHTML(i, lim, true)`), so the board never grows after the first move.
* Numbers are re-derived from the question text in the checks; widths of the middle 90 come from the bounds as
  printed (1 d.p.).

## The worksheet

Sections A census or sample · B population and sample (Medium/Spicy write both) · C ways of choosing · D systematic
and stratified · E from a sample to the population · F 100 surveys of each size (dot plots 120–140 mm) · G the survey
question (Medium/Spicy: rewrite one fairly) · H who didn't answer · I read the report: a printed report and a
checklist table (✓ ✗ ?, with why from Mild) and a fairer headline · J misleading graphs and headlines · K deciding
with data (finish the last column) · L spot the mistake · M plan a survey (extra, off). Each answer of a multi-part
question has its own row on paper (`it.plines`). Card classes are `wsRep`, `wsDec`, `wsPlan` (the tool's CSS owns
`.rep`).

## The Planner

Options (localStorage `mmtInquiryPlanner.v1`, hook `window.__IP__`): compare two groups (one numerical variable) or
two numerical variables; a question from a low-risk bank (ruler drop, balance, paper planes, memory with or without
music; ramp height, pendulum, paper clips, height and arm span, with safety and teacher notes) or the group's own;
guided, partial or open; data-sheet rows 15/20/30/40; standard deviation in the summary; colour or B&W; pages on/off.
Pages: cover (the inquiry cycle, a stage checklist) · 1 the question and variables · 2 the sample and the method ·
3 ethics, privacy, jobs, a trial run, teacher approval · 4 the data sheet · 5 analyse (summary table and parallel box
plots, or a scatter plot) · 6 conclude and review · teacher page (notes for the question, running it, and a **DRAFT**
marking guide on the NSW common grade scale words, labelled as not an official NESA guide). Leftover space becomes
writing room (`fillPages`: data rows grow to 12 mm, line blocks gain up to 8 lines). Phone preview zoomed like the
frame.

## Checks (2026-12-17)

* Quizzes: 3,000 generated items (one right MC option, distinct options, no NaN/undefined, gap answers in their
  options, slips never equal to the answer, shares sum), 558 numeric answers re-derived from the question text, every
  page × level played to 10/10 and with wrong first answers (scored 5/10, wrong answers marked wrong) at 1366×768,
  1024×768 and 390 (no page scroll on desktop, no sideways scroll on a phone, no answer in the visible model before
  checking), the save payload (no typed answers).
* Worksheet: every level set and spacing with every section on (nothing past a page or card, key mirrors the paper,
  no answers on student pages), PDF pages = preview.
* Planner: 180 configurations (both kinds × every question incl. own × scaffold × rows × SD), nothing past a page or
  wider than it; PDF pages = preview; 390 wide. Lesson plan: four pages, PDF = 4.
* The tool (rebuilt with the extended SITS/NAMES and strip masks): audit 865 frames, UI 41, engine 2,268, 0 problems.
