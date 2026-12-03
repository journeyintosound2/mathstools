/**
 * Roll-over client (2026-12-03). Thin wrappers over the rolloverTeacher /
 * rolloverStudent Cloud Functions, used by the Teacher Platform and the Student
 * Platform. It reuses the page's own signed-in Firebase app through
 * codeExchangeClient.js — imported at EXACTLY the same URL as the pages import it
 * (?v=ca0c5c39), or the browser would load a second copy with nobody signed in.
 * Design: claude/rollover-design.md.
 */
import { initPortal } from "./codeExchangeClient.js?v=ca0c5c39";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js";

async function call(name, data) {
  const { functions } = initPortal();
  const res = await httpsCallable(functions, name)(data || {});
  return res.data;
}

/** Teacher actions: archiveClass, unarchiveClass, addStudentsByCode, setClassJoinCode,
 *  listJoinRequests, reviewJoinRequests, listStudentMoves, findPossibleDuplicates,
 *  mergeStudents, reissueStudentCode. */
export function teacher(action, data) { return call("rolloverTeacher", Object.assign({}, data, { action })); }
/** Student actions: joinClass, myJoinRequest, cancelJoinRequest. */
export function student(action, data) { return call("rolloverStudent", Object.assign({}, data, { action })); }
/** createClass with a school year (the existing createClass callable takes `year` since 2026-12-03). */
export function createClassForYear(name, year) { return call("createClass", { name, year }); }
/** Change a task's due date and/or when students first see it (2026-12-03). Sends only the keys given. */
export function updateTask(data) { return call("updateDashboardTask", data); }
// Sharing a class (2026-12-03): every action goes through one callable, functions/sharing.js.
// list · share {classNames, email, level} · setLevel {shareId, level} · stop {shareId} · data
export function share(action, data) { return call("shareTeacher", Object.assign({}, data, { action })); }
// Remove a task (also from a co-taught class: pass shareId).
export function taskActive(data) { return call("setDashboardTaskActive", data); }

/** True when the error means "this needs a server update that isn't deployed yet". */
export function notDeployed(err) {
  const code = String((err && err.code) || ""), msg = String((err && err.message) || "");
  return (/internal|not-found|unimplemented/.test(code) && /^(internal|not found|not-found)$/i.test(msg.trim()))
    || /does not exist|unknown action/i.test(msg);
}

/** The calendar year in Sydney. */
export function sydneyYear(ms) {
  try { return Number(new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", year: "numeric" }).format(new Date(ms == null ? Date.now() : ms))); }
  catch (e) { return new Date().getFullYear(); }
}
/** From October the year teachers are planning for is next year. */
export function planningYear(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  return d.getMonth() >= 9 ? sydneyYear(ms) + 1 : sydneyYear(ms);
}
/** Mid-November to the end of February: the roll-over season. */
export function inRolloverSeason(ms) {
  const d = new Date(ms == null ? Date.now() : ms);
  const m = d.getMonth(), day = d.getDate();
  return (m === 10 && day >= 15) || m === 11 || m === 0 || m === 1;
}

/**
 * Parse pasted lines of codes and names, in either order, separated by spaces,
 * commas or tabs (so a column pasted from a spreadsheet works):
 *   "8LR7YE Sam Nguyen", "Sam Nguyen, 8LR7YE", "8LR7YE	Sam	Nguyen"
 * A code is a run of 4–12 letters/digits with at least one digit.
 */
export function parseCodeLines(text) {
  const norm = (c) => String(c || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const looksCode = (w) => /^[A-Za-z0-9-]{4,12}$/.test(w) && /\d/.test(w);
  const out = [];
  String(text || "").split(/\r?\n/).forEach((raw) => {
    const line = raw.replace(/[,\t;|]+/g, " ").replace(/\s+/g, " ").trim();
    if (!line) return;
    const p = line.split(" ");
    let code = "", name = "";
    const i = p.findIndex(looksCode);
    if (i >= 0) { code = p[i]; name = p.filter((_, j) => j !== i).join(" "); }
    else { code = p[0]; name = p.slice(1).join(" "); }
    out.push({ code: norm(code), name: name.trim() });
  });
  return out;
}

/** "8MA2 (2026)" → { base:"8MA2", year:2026 } for an archived class name, else null. */
export function archivedParts(name) {
  const m = /^(.*) \((\d{4})(?: #\d+)?\)$/.exec(String(name || ""));
  return m ? { base: m[1], year: Number(m[2]) } : null;
}
