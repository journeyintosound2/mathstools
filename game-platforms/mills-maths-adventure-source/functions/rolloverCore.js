/**
 * Roll-over (2026-12-03): the PURE helpers behind rollover.js. No Firebase here,
 * so every rule can be tested in plain Node (rolloverCore.test.js).
 *
 * The design (claude/rollover-design.md): a student keeps ONE account for life;
 * classes carry a year and are archived at the end of it; a student changes
 * teacher by joining a class with its join code (the teacher approves) or by a
 * teacher adding them with their code AND name. Results already carry the teacher
 * at the time, so nothing is re-stamped when a student moves.
 */
"use strict";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no O/0/I/1/L (same as student codes)
const CLASS_NAME_MAX = 40;
const HISTORY_MAX = 20;

function normaliseCode(code) {
  return String(code || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

/** Lower case, accents off, letters and digits only. "O'Brien-Smith" → "obriensmith". */
function key(s) {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** "Sam van der Berg" → { first:"Sam", last:"van der Berg" }. */
function splitName(s) {
  const p = String(s || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  return { first: p[0] || "", last: p.slice(1).join(" ") };
}

/** The stored first name and surname of a student doc, whichever fields it uses. */
function storedName(d) {
  d = d || {};
  if (d.firstName || d.surname) return { first: d.firstName || "", last: d.surname || "" };
  return splitName(d.name || "");
}

/**
 * Does the name a teacher typed match the student's record? The first name must
 * match exactly (case, accents and punctuation ignored). If the record has a
 * surname, at least its first letter must be typed and what is typed must be the
 * start of it, so "Sam N", "Sam Ng" and "Sam Nguyen" all match Sam Nguyen. A
 * record with no surname matches on the first name alone.
 */
function nameMatches(doc, typed) {
  const want = storedName(doc), got = splitName(typed);
  const wf = key(want.first), gf = key(got.first);
  if (!wf || wf !== gf) return false;
  const wl = key(want.last), gl = key(got.last);
  if (!wl) return true;
  return gl.length >= 1 && wl.startsWith(gl);
}

/** A school name, compared loosely ("Coffs Harbour HS" = "coffs harbour high school"). */
function schoolKey(s) {
  return key(String(s || "").toLowerCase()
    .replace(/\bh\.?s\.?\b/g, " high ").replace(/\bp\.?s\.?\b/g, " public ")
    .replace(/\bc\.?s\.?\b/g, " central ").replace(/\b(the|school)\b/g, " "));
}

/** The calendar year in Sydney (school years run January to December). */
function sydneyYear(now) {
  const d = new Date(now == null ? Date.now() : now);
  try {
    return Number(new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", year: "numeric" }).format(d));
  } catch (e) { return d.getUTCFullYear(); }
}

/** A class year: a whole number 2020–2100, else this year. */
function cleanYear(v, now) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 2020 && n <= 2100 ? n : sydneyYear(now);
}

/** The year a class belongs to: its own `year`, else the year it was made, else this year. */
function classYear(doc, now) {
  if (doc && Number.isFinite(Number(doc.year)) && Number(doc.year) >= 2000) return Number(doc.year);
  const c = doc && doc.createdAt;
  const ms = c && typeof c.toMillis === "function" ? c.toMillis() : (c && typeof c.seconds === "number" ? c.seconds * 1000 : 0);
  return ms ? sydneyYear(ms) : sydneyYear(now);
}

/**
 * The name an archived class is kept under: "8MA2 (2026)". Students left in it
 * carry this name, so a new 8MA2 next year never collects last year's students
 * or tasks. `taken(name)` says whether a name is already used by another class;
 * a second archive of the same name in the same year becomes "8MA2 (2026 #2)".
 */
function archivedName(name, year, taken) {
  const base = String(name || "").toUpperCase().trim();
  for (let i = 1; i < 50; i++) {
    const tag = i === 1 ? ` (${year})` : ` (${year} #${i})`;
    const cand = base.slice(0, CLASS_NAME_MAX - tag.length).trim() + tag;
    if (!taken || !taken(cand)) return cand;
  }
  return (base.slice(0, CLASS_NAME_MAX - 12) + ` (${year} ${Date.now() % 1000})`).slice(0, CLASS_NAME_MAX);
}

/** A random code of `len` characters from the student-code alphabet. */
function randomCode(len, rnd) {
  const r = rnd || Math.random;
  let c = "";
  for (let i = 0; i < (len || 6); i++) c += CODE_ALPHABET[Math.floor(r() * CODE_ALPHABET.length)];
  return c;
}

/** Add an entry to a student's class history (newest last), keeping the last HISTORY_MAX. */
function pushHistory(hist, entry) {
  const a = Array.isArray(hist) ? hist.slice() : [];
  a.push(entry);
  return a.slice(-HISTORY_MAX);
}

/**
 * How another teacher is described to a teacher: by name when they're at the
 * same school, otherwise only as "a teacher at another school" (names of staff at
 * other schools are not handed out).
 */
function otherTeacherLabel(name, theirSchool, mySchool) {
  const same = schoolKey(theirSchool) && schoolKey(theirSchool) === schoolKey(mySchool);
  return same ? (name || "another teacher") : "a teacher at another school";
}

/** Parse "CODE Name Surname" / "CODE, Name Surname" / "Name Surname CODE" lines. */
function parseCodeLines(text) {
  const out = [];
  String(text || "").split(/\r?\n/).forEach((raw) => {
    const line = raw.replace(/[,\t;|]+/g, " ").replace(/\s+/g, " ").trim();
    if (!line) return;
    const parts = line.split(" ");
    const looksCode = (w) => /^[A-Za-z0-9-]{4,12}$/.test(w) && /\d/.test(w) && normaliseCode(w) === w.toUpperCase();
    let code = "", name = "";
    if (looksCode(parts[0])) { code = parts[0]; name = parts.slice(1).join(" "); }
    else if (looksCode(parts[parts.length - 1])) { code = parts[parts.length - 1]; name = parts.slice(0, -1).join(" "); }
    else { code = parts[0]; name = parts.slice(1).join(" "); }
    out.push({ code: normaliseCode(code), name: name.trim() });
  });
  return out;
}

module.exports = {
  CODE_ALPHABET, CLASS_NAME_MAX, HISTORY_MAX,
  normaliseCode, key, splitName, storedName, nameMatches, schoolKey,
  sydneyYear, cleanYear, classYear, archivedName, randomCode, pushHistory,
  otherTeacherLabel, parseCodeLines,
};
