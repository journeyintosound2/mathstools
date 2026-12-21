"use strict";
// Pure analysis for the duplicate-student and dormant-account report (phase 0 of
// claude/duplicate-students-design.md). No Firebase here: report.js feeds it rows.
// Uses the same name and school keys as the live duplicate check, so the numbers
// match what teachers see.
const core = require("../../game-platforms/mills-maths-adventure-source/functions/rolloverCore.js");

const DAY = 86400000;

function tsMs(v) {
  if (!v) return 0;
  if (typeof v === "number") return v;
  if (v instanceof Date) return v.getTime();
  if (typeof v.toMillis === "function") return v.toMillis();
  if (typeof v.seconds === "number") return v.seconds * 1000;
  if (typeof v._seconds === "number") return v._seconds * 1000;
  return 0;
}

/** Edit distance, capped: returns cap+1 as soon as it cannot be within cap. */
function editDistance(a, b, cap) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > cap) return cap + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** Last time anything happened on the account: sign-in, creation. */
function lastActivityMs(d) { return Math.max(tsMs(d.lastLoginAt), tsMs(d.createdAt)); }

function describe(id, d, now) {
  const n = core.storedName(d);
  const act = lastActivityMs(d);
  return {
    id, teacherCode: core.normaliseCode(d.teacherCode), createdMs: tsMs(d.createdAt), loginMs: tsMs(d.lastLoginAt),
    firstKey: core.key(n.first), lastKey: core.key(n.last),
    first: n.first, last: n.last, className: d.className || "", teacherName: d.teacherName || "",
    active: d.active !== false, lastActivityMs: act,
    daysIdle: act ? Math.floor((now - act) / DAY) : null,
    neverSignedIn: !d.lastLoginAt && !d.loginCount,
  };
}

/**
 * rows: [{ id, data }]. Returns { totals, schools:[…], pairs:[…] }.
 * pairs are detail rows (they hold names): print them only to a private file.
 */
function analyse(rows, now) {
  now = now == null ? Date.now() : now;
  const bySchool = new Map();
  let merged = 0;
  for (const r of rows) {
    const d = r.data || {};
    if (d.mergedInto) { merged++; continue; }
    const sk = core.schoolKey(d.school) || "(no school recorded)";
    if (!bySchool.has(sk)) bySchool.set(sk, { school: d.school || "(no school recorded)", list: [] });
    bySchool.get(sk).list.push(describe(r.id, d, now));
  }

  const schools = [], pairs = [];
  const X = { sameTeacherSameClass: 0, sameTeacherOtherClass: 0, differentTeachers: 0, oneNeverSignedIn: 0, bothNeverSignedIn: 0 };
  let oldestCreated = 0, earliestLogin = 0; const createdByMonth = {};
  const T = { students: 0, removed: 0, dormant12: 0, dormant24: 0, neverSignedIn: 0, exactGroups: 0, exactExtra: 0, exactWithIdleOne: 0, similarPairs: 0, schools: 0 };

  for (const [sk, s] of bySchool) {
    const live = s.list.filter((x) => x.active);
    const S = {
      school: s.school, students: live.length, removed: s.list.length - live.length,
      dormant12: 0, dormant24: 0, neverSignedIn: 0, exactGroups: 0, exactExtra: 0, exactWithIdleOne: 0, similarPairs: 0,
    };
    for (const x of live) {
      if (x.createdMs) { if (!oldestCreated || x.createdMs < oldestCreated) oldestCreated = x.createdMs; const m = new Date(x.createdMs).toISOString().slice(0, 7); createdByMonth[m] = (createdByMonth[m] || 0) + 1; }
      if (x.loginMs && (!earliestLogin || x.loginMs < earliestLogin)) earliestLogin = x.loginMs;
      if (x.neverSignedIn) S.neverSignedIn++;
      if (x.daysIdle != null && x.daysIdle >= 365) S.dormant12++;
      if (x.daysIdle != null && x.daysIdle >= 730) S.dormant24++;
    }
    // exact name groups (first and surname keys the same, at least a first name)
    const groups = new Map();
    for (const x of live) {
      if (!x.firstKey) continue;
      const k = x.firstKey + "|" + x.lastKey;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(x);
    }
    const inExact = new Set();
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      S.exactGroups++; S.exactExtra += g.length - 1;
      const idle = g.some((x) => x.daysIdle != null && x.daysIdle >= 180);
      if (idle) S.exactWithIdleOne++;
      g.forEach((x) => inExact.add(x.id));
      for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
        const p = g[i], q = g[j];
        if (p.teacherCode && p.teacherCode === q.teacherCode) { if (p.className === q.className) X.sameTeacherSameClass++; else X.sameTeacherOtherClass++; } else X.differentTeachers++;
        if (p.neverSignedIn && q.neverSignedIn) X.bothNeverSignedIn++; else if (p.neverSignedIn || q.neverSignedIn) X.oneNeverSignedIn++;
        pairs.push({ kind: "exact", school: s.school, a: p, b: q });
      }
    }
    // similar: same first name, surnames one edit apart, or one surname missing or the start of the other
    const byFirst = new Map();
    for (const x of live) { if (!x.firstKey) continue; if (!byFirst.has(x.firstKey)) byFirst.set(x.firstKey, []); byFirst.get(x.firstKey).push(x); }
    for (const g of byFirst.values()) {
      for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
        const a = g[i], b = g[j];
        if (a.lastKey === b.lastKey) continue;                    // already an exact group
        const short = a.lastKey.length <= b.lastKey.length ? a : b, long = short === a ? b : a;
        const prefix = short.lastKey.length === 0 || (short.lastKey.length >= 3 && long.lastKey.startsWith(short.lastKey));
        const near = a.lastKey.length >= 4 && b.lastKey.length >= 4 && editDistance(a.lastKey, b.lastKey, 1) <= 1;
        if (prefix || near) { S.similarPairs++; pairs.push({ kind: prefix && !near ? "missing-or-short-surname" : "similar-surname", school: s.school, a, b }); }
      }
    }
    for (const k of ["students", "removed", "dormant12", "dormant24", "neverSignedIn", "exactGroups", "exactExtra", "exactWithIdleOne", "similarPairs"]) T[k] += S[k];
    schools.push(S);
  }
  T.schools = schools.length; T.mergedAway = merged;
  schools.sort((x, y) => (y.exactExtra + y.similarPairs) - (x.exactExtra + x.similarPairs) || y.students - x.students);
  return { totals: T, schools, pairs, exactPairs: X, oldestCreated, earliestLogin, createdByMonth };
}

module.exports = { analyse, editDistance, tsMs, lastActivityMs };
