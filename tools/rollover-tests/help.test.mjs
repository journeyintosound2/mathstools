// "How do I…?" (2026-12-03): the help entries and their search. node tools/rollover-tests/help.test.mjs
import { HELP, GROUPS, searchHelp } from "../../portal/teacher/help.js";
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL:", m); } };
const ACTIONS = new Set(["addClass", "addStudent", "printCards", "sendCodes", "setTask", "students", "tasks", "results", "reports", "bringIn", "rollover", "profile", "dayBook", "screen", "checklist", "share"]);
ok(new Set(HELP.map((e) => e.id)).size === HELP.length, "ids unique");
ok(HELP.every((e) => GROUPS.some(([g]) => g === e.g)), "every entry in a group");
ok(HELP.every((e) => (e.act || []).every(([l, k]) => l && ACTIONS.has(k))), "every button opens a known place");
ok(HELP.every((e) => !/click here|\bplease\b/i.test(e.a)), "no 'click here'");
ok(HELP.every((e) => e.a.replace(/<[^>]+>/g, "").split(/\s+/).length <= 90), "answers stay short: " + HELP.map((e) => e.a.replace(/<[^>]+>/g, "").split(/\s+/).length).join(","));
const first = (q) => (searchHelp(q)[0] || {}).id;
for (const [q, id] of [["lost code", "lost-code"], ["forgot their code", "lost-code"], ["move a student", "rename-move"], ["due date", "edit-task"], ["monday", "schedule"], ["schedule a task", "schedule"], ["two accounts", "merge"], ["can't sign in", "cant-sign-in"], ["report", "reports"], ["new year", "rollover"], ["excel", "export"], ["differentiation", "group-task"], ["paste a list", "add-students"], ["shared computer", "shared"], ["timer", "screen"], ["How do I add a class?", "add-class"]])
  ok(first(q) === id, `"${q}" → ${id} (got ${first(q)})`);
ok(searchHelp("zebra crossing").length === 0, "nonsense finds nothing");
ok(searchHelp("").length === HELP.length, "empty search lists everything");
ok(searchHelp("the how do").length === HELP.length, "only small words = everything");
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
