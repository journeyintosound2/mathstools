/**
 * MATCHING AND YEAR LEVEL (2026-12-21), pure: no Firebase.
 * Design: claude/duplicate-students-design.md (project doc). Every rule that decides
 * "is this probably the same student?" lives here, in one place, with a version
 * number, so the rules can change later without touching any page.
 */
"use strict";
const core = require("./rolloverCore");

/** Bump when the keys or scoring change, then re-stamp (stampMine / tools/dup-report/backfill.js). */
const MATCH_VERSION = 1;

/* ----------------------------------------------------------------- keys */
/** The fields stamped on a student doc so a school's students can be found by key. */
function stampFields(o) {
  o = o || {};
  const n = (o.firstName != null || o.surname != null) ? { first: o.firstName || "", last: o.surname || "" } : core.storedName(o);
  const fk = core.key(n.first), lk = core.key(n.last);
  return { firstKey: fk, lastKey: lk, nameKey: fk + "|" + lk, schoolKey: core.schoolKey(o.school) || "", matchVersion: MATCH_VERSION };
}

/* ----------------------------------------------------------- year level */
/**
 * One entry per school system. `boundary`: "calendar" = the school year runs with the
 * calendar year (Australia, New Zealand); "autumn" = it starts in Aug/Sept and is
 * named for the year it starts in (UK, US). `cutover` = [month, day]: from that date
 * a student entered is entered for the NEXT school year (teachers add next year's
 * class in the holidays).
 */
const SCHEMES = {
  AU: { name: "Australia", tz: "Australia/Sydney", floor: 0, top: 12, boundary: "calendar", cutover: [12, 1], prefix: "Year", zero: "Kindergarten" },
  NZ: { name: "New Zealand", tz: "Pacific/Auckland", floor: 1, top: 13, boundary: "calendar", cutover: [12, 1], prefix: "Year", zero: "" },
  UK: { name: "United Kingdom", tz: "Europe/London", floor: 0, top: 13, boundary: "autumn", cutover: [7, 1], prefix: "Year", zero: "Reception" },
  US: { name: "United States", tz: "America/New_York", floor: 0, top: 12, boundary: "autumn", cutover: [7, 1], prefix: "Grade", zero: "Kindergarten" },
};
const DEFAULT_SCHEME = "AU";

/** A teacher's country text → a scheme id. Anything unknown is Australia (the platform's home). */
function schemeForCountry(country) {
  const c = String(country || "").toLowerCase().replace(/[^a-z ]/g, "").trim();
  if (!c) return DEFAULT_SCHEME;
  if (c === "nz" || c.includes("new zealand") || c.includes("aotearoa")) return "NZ";
  if (c === "uk" || c === "gb" || c.includes("united kingdom") || c.includes("great britain") || c.includes("england") || c.includes("scotland") || c.includes("wales") || c.includes("northern ireland")) return "UK";
  if (c === "us" || c === "usa" || c.includes("united states") || c.includes("america")) return "US";
  return DEFAULT_SCHEME;
}
function scheme(id) { return SCHEMES[id] || SCHEMES[DEFAULT_SCHEME]; }

function localParts(now, tz) {
  const d = new Date(now == null ? Date.now() : now);
  try {
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d);
    const g = (t) => Number((p.find((x) => x.type === t) || {}).value);
    return { y: g("year"), m: g("month"), d: g("day") };
  } catch (e) { return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
}

/** The school year a date belongs to (with the holiday cut-over): a whole number, 2027 = the 2027 AU/NZ year or the 2027/28 UK/US year. */
function schoolYearOf(schemeId, now) {
  const s = scheme(schemeId), t = localParts(now, s.tz);
  const after = t.m > s.cutover[0] || (t.m === s.cutover[0] && t.d >= s.cutover[1]);
  if (s.boundary === "calendar") return after ? t.y + 1 : t.y;
  return after ? t.y : t.y - 1;
}
function schoolYearLabel(schemeId, y) { return scheme(schemeId).boundary === "calendar" ? String(y) : `${y}/${String((y + 1) % 100).padStart(2, "0")}`; }

function clampLevel(schemeId, v) { const s = scheme(schemeId); return Math.min(s.top, Math.max(s.floor, v)); }
function levelLabel(schemeId, level) {
  const s = scheme(schemeId);
  if (level === 0 && s.zero) return s.zero;
  return `${s.prefix} ${level}`;
}

/** A level the teacher typed or picked: a whole number in the scheme's range, or "K"/"Reception" = 0. Else null. */
function cleanLevel(schemeId, v) {
  const s = scheme(schemeId);
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "string") {
    const t = v.trim().toLowerCase();
    if (!t) return null;
    if (["k", "kindergarten", "kinder", "r", "reception", "prep", "foundation"].includes(t)) return s.floor === 0 ? 0 : null;
    v = t.replace(/^(year|grade|yr)\s*/, "");
  }
  const n = Number(v);
  return Number.isInteger(n) && n >= s.floor && n <= s.top ? n : null;
}
function cleanSchoolYear(v, now, schemeId) {
  const n = Math.round(Number(v));
  const cur = schoolYearOf(schemeId, now);
  return Number.isFinite(n) && n >= 2000 && n <= cur + 2 ? n : cur;
}

/** Fields stamped when a student is entered with a year level (all four or none). */
function levelFields(schemeId, level, schoolYear, now) {
  const lv = cleanLevel(schemeId, level);
  if (lv === null) return {};
  return { entryLevel: lv, entrySchoolYear: cleanSchoolYear(schoolYear, now, schemeId), levelOffset: 0, levelScheme: SCHEMES[schemeId] ? schemeId : DEFAULT_SCHEME };
}

/** The student's level in a given school year, or null when no level was recorded. */
function levelIn(stu, schoolYear) {
  if (!stu || !Number.isInteger(stu.entryLevel) || !Number.isInteger(stu.entrySchoolYear)) return null;
  const sid = SCHEMES[stu.levelScheme] ? stu.levelScheme : DEFAULT_SCHEME;
  return clampLevel(sid, stu.entryLevel + (schoolYear - stu.entrySchoolYear) + (Number(stu.levelOffset) || 0));
}
function levelNow(stu, now) {
  if (!stu) return null;
  const sid = SCHEMES[stu.levelScheme] ? stu.levelScheme : DEFAULT_SCHEME;
  return levelIn(stu, schoolYearOf(sid, now));
}

/** Pre-fill a level from a class name that starts with the year ("7MAB" → 7, "10 Maths" → 10, "K Blue" → 0). */
function levelFromClassName(schemeId, className) {
  const m = String(className || "").trim().match(/^(\d{1,2})(?!\d)/);
  if (m) return cleanLevel(schemeId, Number(m[1]));
  if (/^(k|kg|kind|rec|reception|foundation)(?![a-z])/i.test(String(className || "").trim())) return cleanLevel(schemeId, 0);
  return null;
}

/* ------------------------------------------------------------- scoring */
function editDistanceCapped(a, b, cap) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > cap) return cap + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** How alike two surnames (as keys) are: "exact", "similar" or "" (not alike). */
function surnameAlike(a, b) {
  if (a === b) return "exact";
  if (!a || !b) return "similar";                                    // one has no surname recorded
  const short = a.length <= b.length ? a : b, long = short === a ? b : a;
  if (short.length >= 3 && long.startsWith(short)) return "similar";  // "Nguy" vs "Nguyen"
  if (a.length >= 4 && b.length >= 4 && editDistanceCapped(a, b, 1) <= 1) return "similar";
  return "";
}

/**
 * entered: { firstName, surname, level?, schoolYear?, scheme? }  (level = the level in `schoolYear`)
 * candidates: [{ id, data }]  (students of the same school; the caller has already filtered)
 * → up to `max` matches, best first: { id, kind:"exact"|"similar", fit:"same"|"close"|"far"|"unknown", level, score }.
 * A hint for the teacher: nothing here ever blocks anyone.
 */
function matchStudents(entered, candidates, opts) {
  opts = opts || {};
  const e = { fk: core.key(entered && entered.firstName), lk: core.key(entered && entered.surname) };
  if (!e.fk) return [];
  const sid = entered && SCHEMES[entered.scheme] ? entered.scheme : DEFAULT_SCHEME;
  const year = entered && Number.isInteger(entered.schoolYear) ? entered.schoolYear : null;
  const eLevel = entered && entered.level !== undefined ? cleanLevel(sid, entered.level) : null;
  const out = [];
  for (const c of candidates || []) {
    const d = c.data || {};
    if (d.mergedInto) continue;
    const n = core.storedName(d);
    if (core.key(n.first) !== e.fk) continue;
    const alike = surnameAlike(e.lk, core.key(n.last));
    if (!alike) continue;
    let fit = "unknown", cl = null;
    if (eLevel !== null && year !== null) {
      cl = levelIn(d, year);
      if (cl !== null) { const gap = Math.abs(cl - eLevel); fit = gap === 0 ? "same" : gap === 1 ? "close" : "far"; }
    }
    let score = alike === "exact" ? 100 : 60;
    score += fit === "same" ? 10 : fit === "close" ? 5 : fit === "far" ? -40 : 0;
    out.push({ id: c.id, kind: alike, fit, level: cl, score });
  }
  out.sort((a, b) => b.score - a.score || (a.kind === b.kind ? 0 : a.kind === "exact" ? -1 : 1));
  return out.slice(0, opts.max || 5);
}

/** A student waiting for their next teacher: kept in an ARCHIVED class ("8MA2 (2026)"). Such a student can be claimed on the spot. */
function isWaitingClassName(className) { return /\(\d{4}(?: #\d+)?\)$/.test(String(className || "").trim()); }

module.exports = {
  MATCH_VERSION, SCHEMES, DEFAULT_SCHEME,
  stampFields, schemeForCountry, scheme, schoolYearOf, schoolYearLabel, levelLabel, cleanLevel, cleanSchoolYear,
  levelFields, levelIn, levelNow, levelFromClassName, matchStudents, surnameAlike, editDistanceCapped, isWaitingClassName,
};
