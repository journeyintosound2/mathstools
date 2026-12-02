// Progress reports (2026-12-03): the pure parts of portal/teacher/reports.js.
// Run from the repo root:  node tools/rollover-tests/reports.test.mjs
import { periodChoices, periodRange, buildReport, summarySentence, pageHTML, csvText, DENSITY, DAY } from "../../portal/teacher/reports.js";
import { normaliseAchievement } from "../../portal/shared/resultUtils.js";

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const at = (s) => new Date(s).getTime();      // local time
const NOW = at("2026-12-03T10:00:00");

// ---------------------------------------------------------------- periods
let P = periodChoices(NOW, null);
ok(P.source === "nsw", "NSW terms by default");
ok(P.choices[0].id === "t4" && /Term 4 2026 \(this term\)/.test(P.choices[0].label) && P.choices[0].phrase === "this term", "this term first: " + P.choices[0].label);
ok(P.choices[0].from === at("2026-10-13T00:00:00"), "term 4 starts 13 Oct");
ok(P.choices.map((c) => c.id).join() === "t4,t3,t2,t1,year,w4,w10,all,custom", "choice order: " + P.choices.map((c) => c.id).join());
ok(P.choices[1].phrase === "in Term 3", "older term phrase");
ok(periodRange(P.choices[0], NOW) === "13 Oct – 3 Dec 2026", "range stops at today: " + periodRange(P.choices[0], NOW));
const hol = periodChoices(at("2026-12-25T10:00:00"), null);
ok(hol.choices[0].id === "t4" && !/this term/.test(hol.choices[0].label) && hol.choices[0].phrase === "in Term 4", "holidays: last term, not 'this term'");
const jan = periodChoices(at("2027-01-20T10:00:00"), null);
ok(!jan.choices.some((c) => /^t/.test(c.id)) && jan.choices[0].id === "year" && jan.choices[0].from === at("2027-01-01T00:00:00"), "before Term 1: no terms, this year from 1 Jan");
const own = periodChoices(NOW, [{ start: "2026-01-28", end: "2026-04-02" }, { start: "2026-10-12", end: "2026-12-16" }]);
ok(own.source === "daybook" && own.choices[0].from === at("2026-10-12T00:00:00") && /Term 2 2026/.test(own.choices[0].label), "Day Book terms used (numbered as listed)");
ok(periodChoices(NOW, [{ start: "2027-02-01", end: "2027-04-01" }]).source === "nsw", "a Day Book for next year is ignored");
ok(own.choices.find((c) => c.id === "year").from === at("2026-01-28T00:00:00"), "this year starts at the first term");
const w4 = P.choices.find((c) => c.id === "w4");
ok(w4.from === at("2026-11-06T00:00:00"), "last 4 weeks from the start of a day 27 days back");

// ---------------------------------------------------------------- records
let n = 0;
// The platform reads which quiz a record is from its saved tool name (toolIdForAchievement), so the tests use real ones.
const TOOL = { "fraction-to-percentage-quiz": "fraction-to-percentage-student-quiz", "area-quiz": "area-student-quiz", "ratios-rates-quiz": "ratios-rates-student-quiz", "substitution-quiz": "substitution-in-algebra-student-quiz", "mills-maths-adventure": "Mills Maths Adventure" };
const rec = (o) => normaliseAchievement({ id: "r" + ++n, studentCode: "S1", studentName: "Ava Wilson", className: "8MA1", teacherCode: "T1", tool: TOOL[o.toolId], toolId: o.toolId, score: o.score, total: o.total, percent: o.percent, level: o.level, types: o.types, completion: o.partial ? "partial" : undefined, coverage: o.coverage, countsToMastery: o.counts, createdAt: { seconds: Math.floor(at(o.when) / 1000) }, ...(o.extra || {}) });
const term = P.choices[0];
const records = [
  rec({ toolId: "fraction-to-percentage-quiz", score: 9, total: 10, level: "Sweet", when: "2026-10-20T10:00", types: ["frac:4/4", "pct:5/6"] }),
  rec({ toolId: "fraction-to-percentage-quiz", score: 6, total: 10, level: "Spicy", when: "2026-10-27T10:00", types: ["frac:1/4", "pct:5/6"] }),
  rec({ toolId: "fraction-to-percentage-quiz", score: 7, total: 10, level: "Spicy", when: "2026-11-03T10:00", types: [{ typeId: "frac", label: "Fractions to decimals", ok: 1, total: 3 }] }),
  rec({ toolId: "fraction-to-percentage-quiz", score: 3, total: 3, level: "Extra spicy", partial: true, coverage: 20, counts: false, when: "2026-11-05T10:00" }),
  rec({ toolId: "area-quiz", score: 19, total: 20, when: "2026-11-10T10:00" }),       // no types: a whole-quiz strength
  rec({ toolId: "ratios-rates-quiz", score: 4, total: 10, when: "2026-11-11T10:00" }),       // no types: a whole-quiz weakness
  rec({ toolId: "substitution-quiz", score: 2, total: 2, partial: true, coverage: 10, counts: false, when: "2026-11-12T10:00" }),
  rec({ toolId: "fraction-to-percentage-quiz", score: 10, total: 10, level: "Sweet", when: "2026-09-01T10:00" }),   // last term: outside
  rec({ toolId: "mills-maths-adventure", score: 5, total: 5, when: "2026-11-15T10:00", extra: { missionId: "m1" } }),
  rec({ toolId: "mills-maths-adventure", score: 3, total: 5, when: "2026-11-16T10:00", extra: { missionId: "m1" } }),
];
records.push(normaliseAchievement({ id: "o1", studentCode: "S2", studentName: "Zed", className: "8MA1", tool: "fraction-to-percentage-student-quiz", score: 10, total: 10, createdAt: { seconds: Math.floor(at("2026-11-01T10:00") / 1000) } }));
// fdp-quiz's whole question-type marks: frac 4/4 + 1/4 + 1/3 = 6/11; pct 10/12
const cat = {
  byId: {
    "fraction-to-percentage-quiz": { short: "Fractions, Decimals and Percentages", keys: ["Stage 4|fdp"], codes: ["MA4-FRC-C-01", "MA3-RQF-01"] },
    "area-quiz": { short: "Area", keys: ["Stage 4|area"], codes: ["MA4-ARE-C-01"] },
    "ratios-rates-quiz": { short: "Ratios", keys: ["Stage 4|ratio"], codes: ["MA4-RAT-C-01"] },
  },
  topics: {
    "Stage 4|fdp": { name: "Fractions, Decimals and Percentages", stage: "Stage 4", order: 2, codes: ["MA4-FRC-C-01"] },
    "Stage 4|area": { name: "Area", stage: "Stage 4", order: 9, codes: ["MA4-ARE-C-01"] },
    "Stage 4|ratio": { name: "Ratios and Rates", stage: "Stage 4", order: 5, codes: ["MA4-RAT-C-01"] },
  },
};
const tasks = [
  { id: "A1", toolId: "fraction-to-percentage-quiz", title: "Fractions, Decimals and Percentages — Student Quiz", className: "8MA1", assignedAt: at("2026-10-19T09:00"), dueAt: at("2026-10-30T23:59"), active: true },
  { id: "A2", toolId: "area-quiz", title: "Area", className: "8MA1", assignedAt: at("2026-11-01T09:00"), dueAt: at("2026-11-08T23:59"), active: true },      // done 10 Nov, late: still done
  { id: "A3", toolId: "ratios-rates-quiz", title: "Ratios", className: "8MA1", assignedAt: at("2026-11-20T09:00"), dueAt: at("2026-11-27T23:59"), active: true }, // tried 11 Nov: before it was set → missed
  { id: "A4", toolId: "substitution-quiz", title: "Part", className: "8MA1", assignedAt: at("2026-11-11T09:00"), dueAt: at("2026-12-20T23:59"), active: true },  // only partial
  { id: "A5", toolId: "area-quiz", title: "Group", className: "8MA1", assignedAt: at("2026-11-02T09:00"), studentCodes: ["S2"], active: "some" },          // not for Ava
  { id: "A6", toolId: "ratios-rates-quiz", title: "Just Ava", className: "8MA1", assignedAt: at("2026-11-25T09:00"), studentCodes: ["S1", "S9"], active: "some" },
  { id: "A7", toolId: "area-quiz", title: "Other class", className: "9MA3", assignedAt: at("2026-11-02T09:00"), active: true },
  { id: "A8", toolId: "fraction-to-percentage-quiz", title: "Last term", className: "8MA1", assignedAt: at("2026-09-01T09:00"), active: true },
];
const student = { studentCode: "S1", firstName: "Ava", surname: "Wilson", className: "8MA1" };
const R = buildReport({ student, records, tasks, period: term, cat, now: NOW });

ok(R.quizzesDone === 3 && R.partOnly === 1, "3 quizzes with a best, 1 part-finished only: " + R.quizzesDone + "/" + R.partOnly);
ok(R.attempts === 7, "7 quiz attempts in the term (the September one and Adventure left out): " + R.attempts);
const fdp = R.quizzes.find((q) => q.toolId === "fraction-to-percentage-quiz");
ok(fdp.best === 90 && fdp.level === "Sweet", `fdp best 90, earned at Sweet: ${fdp.best} ${fdp.level}`);
ok(fdp.others.length === 1 && fdp.others[0].label === "Spicy" && fdp.others[0].percent === 70, "also Spicy 70%");
ok(!fdp.others.some((x) => /extra/i.test(x.label)), "a part-finished level never shows a best");
ok(fdp.attempts === 4, "fdp counts all 4 attempts in the term");
ok(R.avgBest === Math.round((90 + 95 + 40) / 3), "average best over finished quizzes: " + R.avgBest);
ok(R.topics.map((t) => t.name).join("|") === "Fractions, Decimals and Percentages|Ratios and Rates|Area|Other quizzes", "topics in syllabus order, Other last: " + R.topics.map((t) => t.name).join("|"));
ok(R.topics[0].codes.join() === "MA4-FRC-C-01", "only the topic's own outcome codes: " + R.topics[0].codes.join());
ok(R.topics[3].quizzes[0].partOnly, "part-quiz under Other quizzes");
ok(R.strengths.map((k) => k.label).join(", ") === "Pct, Area", "strengths: the pct type (10 of 12), then Area (a whole quiz): " + R.strengths.map((k) => k.label).join(", "));
const frac = R.lost.find((k) => k.kind === "skill");
ok(frac && frac.ok === 6 && frac.total === 11 && frac.label === "Fractions to decimals", "lost: frac 6 of 11 across shapes, label from the object form: " + JSON.stringify(frac));
ok(R.lost.some((k) => k.kind === "quiz" && k.label === "Ratios" && k.best === 40), "lost: Ratios best 40%");
ok(!R.lost.some((k) => k.label === "Area"), "a strong quiz isn't a weakness");
ok(R.days === 9 && R.last === at("2026-11-16T10:00"), "days active counts Adventure too: " + R.days);
ok(R.adventure && R.adventure.challenges === 1 && R.adventure.avg === 100 && R.adventure.attempts === 2, "Adventure: 1 challenge, best 100: " + JSON.stringify(R.adventure));
const tk = Object.fromEntries(R.tasks.map((t) => [t.id, t]));
ok(R.tasks.length === 5, "5 tasks: class ones in the term + the one for Ava: " + R.tasks.map((t) => t.title).join(", "));
ok(tk.A1.status === "done" && tk.A1.best === 90, "fdp task done, best 90: " + JSON.stringify(tk.A1));
ok(tk.A1.title === "Fractions, Decimals and Percentages", "task titled from the catalogue");
ok(tk.A2.status === "done", "late but done");
ok(tk.A3.status === "missed", "tried before it was set = not done");
ok(tk.A4.status === "part", "only a part-finished attempt = part done");
ok(tk.A6 && tk.A6.forSome && tk.A6.status === "open", "group task for Ava, no due date: not yet");
ok(!tk.A5 && !tk.A7 && !tk.A8, "other class, last term and other students' group tasks left out");
ok(R.tasksDone === 2, "2 of 5 done");

// a type lost earlier but all right in the latest attempt isn't listed
const fixedRecs = [rec({ toolId: "area-quiz", score: 2, total: 10, when: "2026-11-20T10:00", types: ["area-side:0/4"] }), rec({ toolId: "area-quiz", score: 6, total: 10, when: "2026-11-21T10:00", types: ["area-side:3/3"] })];
const RF = buildReport({ student, records: fixedRecs, tasks: [], period: term, cat, now: NOW });
ok(!RF.lost.some((k) => k.kind === "skill"), "3/7 overall but 3/3 last time: not listed as lost");
const RF2 = buildReport({ student, records: fixedRecs.slice().reverse().map((r, i) => ({ ...r, time: r.time + (i ? 1 : -1) * 3 * DAY })), tasks: [], period: term, cat, now: NOW });
ok(RF2.lost.some((k) => k.kind === "skill" && k.ok === 3 && k.total === 7), "0/4 last time: listed");
ok(!R.strengths.some((k) => k.kind === "quiz" && k.label === "Fractions, Decimals and Percentages") && R.strengths.some((k) => k.kind === "skill" && k.quiz === "Fractions, Decimals and Percentages"), "a quiz already named through one of its question types isn't listed again");
ok(R.strengths[0].kind === "skill", "question types before whole quizzes");

// sentence
ok(/^Ava completed 3 quizzes across 3 topics this term, with an average best score of 75%\./.test(R.sentence), "sentence opening: " + R.sentence);
ok(/strongest results were in Area and in Fractions, Decimals and Percentages\./.test(R.sentence), "strongest topics (avg ≥ 80): " + R.sentence);
ok(/Worth practising next: Fractions to decimals and Ratios\./.test(R.sentence), "next: " + R.sentence);
ok(/Online tasks: 2 of 5 done\.$/.test(R.sentence), "tasks: " + R.sentence);
ok(!/\b(he|she|his|her|they|their|excellent|great|poor|weak)\b/i.test(R.sentence), "no pronouns or judgement words");

// another student, no results
const none = buildReport({ student: { studentCode: "S5", firstName: "Bo", surname: "Li", className: "8MA1" }, records, tasks, period: term, cat, now: NOW });
ok(none.empty && none.sentence === "Bo has no quiz results this term. 4 online tasks were set and none done yet.", "no results: " + none.sentence);
const zed = buildReport({ student: { studentCode: "S2", firstName: "Zed", surname: "", className: "8MA1" }, records, tasks, period: term, cat, now: NOW });
ok(zed.quizzesDone === 1 && zed.tasks.some((t) => t.title === "Area" && t.forSome), "group task reaches Zed");

// page
const meta = { teacher: "Jo Teacher", school: "Test High", printed: NOW };
const opts = { sentence: true, topics: true, strengths: true, lost: true, tasks: true, adventure: true, codes: true, comment: true };
const html = pageHTML(R, opts, meta);
ok(!html.includes("S1") && !/S5|S2/.test(html), "no student code on the page");
ok(html.includes("Sweet") && html.includes("also Spicy 70%") && html.includes("90%"), "best with its level, and 'also'");
ok(html.includes("MA4-FRC-C-01") && !html.includes("MA3-RQF-01"), "codes");
ok(html.includes("Mills Maths Adventure") && html.includes("Teacher comment"), "adventure + comment");
ok(html.includes("Term 4 2026 · 13 Oct – 3 Dec 2026"), "period line");
const lean = pageHTML(R, { ...opts, codes: false, comment: false, adventure: false, sentence: false, tasks: false }, meta);
ok(!lean.includes("MA4-FRC") && !lean.includes("Teacher comment") && !lean.includes("Adventure") && !lean.includes("rp-sum") && !lean.includes("Online tasks set"), "options switch sections off");
const dense = pageHTML(R, opts, meta, { ...DENSITY[2], rows: 2 });
ok(dense.includes("1 quiz (average best 95%)") && dense.includes("1 quiz (average best 90%)") && !dense.includes("also Spicy"), "row cap: a topic with nothing listed says how many quizzes and their average");
const dense3 = pageHTML(R, opts, meta, { ...DENSITY[2], rows: 3 });
ok(dense3.includes("Ratios") && /\+ 1 more quiz in this topic|1 quiz \(average best/.test(dense3), "row cap with some rows shown");
const sum = pageHTML(R, opts, meta, DENSITY[3]);
ok(sum.includes("<th>Topic</th>") && sum.includes("Fraction to Percentage") === false && sum.includes("Fractions, Decimals and Percentages · 90%"), "topic summary: one row per topic with its best quiz");
const sum2 = pageHTML(R, opts, meta, { ...DENSITY[5], topics: 2 });
ok(/\+ 2 more topics/.test(sum2), "topic cap folds the rest");
const evil = buildReport({ student: { studentCode: "S1", firstName: "<b>Ava", surname: "\"Wil\"", className: "8MA1" }, records, tasks, period: term, cat, now: NOW });
const eh = pageHTML(evil, opts, { ...meta, school: "<script>" });
ok(!eh.includes("<b>Ava") && !eh.includes("<script>") && eh.includes("&lt;b&gt;Ava"), "names and school escaped");

// csv
const csv = csvText([{ R, student }, { R: none, student: { studentCode: "S5", firstName: "=cmd", surname: "Li" } }]);
ok(csv.startsWith("﻿Student,First name") && csv.includes("\r\n"), "BOM + CRLF");
ok(csv.includes("'=cmd") && !csv.includes(",=cmd"), "formula-safe");
ok(!csv.includes("S1,") && !csv.includes(",S5"), "no codes in the CSV");
ok(csv.split("\r\n")[1].includes("Fractions, Decimals and Percentages; Ratios and Rates; Area"), "topics column");

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
