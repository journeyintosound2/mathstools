"use strict";
const assert = require("assert");
const m = require(process.env.FN ? process.env.FN + "/matchCore" : "../../game-platforms/mills-maths-adventure-source/functions/matchCore");
let pass = 0;
const ok = (c, msg) => { assert.ok(c, msg); pass++; };
const eq = (a, b, msg) => { assert.strictEqual(a, b, msg + " (got " + a + ")"); pass++; };
const at = (iso) => Date.parse(iso);

// keys
const f = m.stampFields({ firstName: "Zoë", surname: "O'Brien-Smith", school: "Coffs Harbour HS" });
eq(f.nameKey, "zoe|obriensmith", "name key"); eq(f.schoolKey, m.stampFields({ school: "Coffs Harbour High School" }).schoolKey, "school key loose");
eq(m.stampFields({ name: "Sam van der Berg" }).lastKey, "vanderberg", "from name field");

// school year and cut-over
eq(m.schoolYearOf("AU", at("2026-11-30T12:00:00Z")), 2026, "AU before 1 Dec");   // 30 Nov UTC noon = 30 Nov Sydney 23:00
eq(m.schoolYearOf("AU", at("2026-12-01T12:00:00Z")), 2027, "AU from 1 Dec is next year");
eq(m.schoolYearOf("AU", at("2027-01-27T00:00:00Z")), 2027, "AU in term");
eq(m.schoolYearOf("AU", at("2026-11-30T14:00:00Z")), 2027, "AU: 1 Dec Sydney local (UTC+11) already next year");
eq(m.schoolYearOf("NZ", at("2027-03-01T00:00:00Z")), 2027, "NZ");
eq(m.schoolYearOf("UK", at("2026-06-30T12:00:00Z")), 2025, "UK before 1 July = year that started last Sept");
eq(m.schoolYearOf("UK", at("2026-07-01T12:00:00Z")), 2026, "UK from 1 July = year starting this Sept");
eq(m.schoolYearOf("UK", at("2027-02-01T00:00:00Z")), 2026, "UK in Feb 2027 = 2026/27");
eq(m.schoolYearOf("US", at("2026-09-15T00:00:00Z")), 2026, "US in Sept");
eq(m.schoolYearLabel("UK", 2026), "2026/27", "UK label"); eq(m.schoolYearLabel("AU", 2027), "2027", "AU label");

// levels
eq(m.cleanLevel("AU", "K"), 0, "K"); eq(m.cleanLevel("UK", "Reception"), 0, "Reception"); eq(m.cleanLevel("NZ", "K"), null, "NZ has no K");
eq(m.cleanLevel("AU", "Year 7"), 7, "Year 7"); eq(m.cleanLevel("AU", 13), null, "AU top 12"); eq(m.cleanLevel("UK", 13), 13, "UK top 13"); eq(m.cleanLevel("US", "grade 4"), 4, "grade 4");
eq(m.levelLabel("AU", 0), "Kindergarten", "label K"); eq(m.levelLabel("US", 5), "Grade 5", "label US"); eq(m.levelLabel("UK", 0), "Reception", "label R");
eq(m.levelFromClassName("AU", "7MAB"), 7, "class 7MAB"); eq(m.levelFromClassName("AU", "10 Maths"), 10, "class 10"); eq(m.levelFromClassName("AU", "Blue"), null, "class Blue"); eq(m.levelFromClassName("AU", "K Blue"), 0, "class K");
eq(m.levelFromClassName("AU", "13A"), null, "13 out of range for AU");

// entered in Dec 2026 as Year 7 → entered for 2027; Year 8 in 2028
const lf = m.levelFields("AU", 7, 2027, at("2026-12-10T00:00:00Z"));
eq(lf.entryLevel, 7, "entryLevel"); eq(lf.entrySchoolYear, 2027, "entrySchoolYear"); eq(lf.levelScheme, "AU", "scheme stamped");
eq(m.levelIn(lf, 2027), 7, "level in 2027"); eq(m.levelIn(lf, 2028), 8, "level in 2028"); eq(m.levelIn(lf, 2040), 12, "capped at top");
eq(m.levelNow(lf, at("2026-12-10T00:00:00Z")), 7, "not advanced by being entered in December");
eq(m.levelNow(lf, at("2027-06-01T00:00:00Z")), 7, "still 7 mid 2027"); eq(m.levelNow(lf, at("2028-03-01T00:00:00Z")), 8, "8 in 2028");
eq(m.levelNow(Object.assign({}, lf, { levelOffset: -1 }), at("2028-03-01T00:00:00Z")), 7, "repeated a year");
eq(m.levelNow({}, Date.now()), null, "no level recorded");
eq(Object.keys(m.levelFields("AU", "", 2027)).length, 0, "no level = no fields");
const uk = m.levelFields("UK", 6, 2026, at("2026-08-01T00:00:00Z")); eq(m.levelIn(uk, 2027), 7, "UK advances at Sept");
eq(m.levelIn({ entryLevel: 12, entrySchoolYear: 2026, levelScheme: "UK" }, 2027), 13, "UK Year 13 exists");

// matching
const cands = [
  { id: "A", data: { firstName: "Sam", surname: "Nguyen", entryLevel: 7, entrySchoolYear: 2026, levelScheme: "AU" } },
  { id: "B", data: { firstName: "Sam", surname: "Nguyn" } },
  { id: "C", data: { firstName: "Sam", surname: "" } },
  { id: "D", data: { firstName: "Sam", surname: "Lee" } },
  { id: "E", data: { firstName: "Samuel", surname: "Nguyen" } },
  { id: "F", data: { firstName: "Sam", surname: "Nguyen", mergedInto: "A" } },
  { id: "G", data: { firstName: "Sam", surname: "Nguyen", entryLevel: 10, entrySchoolYear: 2026, levelScheme: "AU" } },
];
let r = m.matchStudents({ firstName: "sam", surname: "NGUYEN", level: 8, schoolYear: 2027, scheme: "AU" }, cands);
eq(r.map((x) => x.id).join(), "A,G,B,C", "who matches, best first (D, E and the merged F are out)");
eq(r[0].kind, "exact", "A exact"); eq(r[0].fit, "same", "A is Year 8 in 2027"); eq(r[1].fit, "far", "G is far"); eq(r[1].kind, "exact", "G still exact, ranked by tie-break");
eq(r[2].kind, "similar", "typo similar"); eq(r[3].kind, "similar", "missing surname similar");
r = m.matchStudents({ firstName: "Sam", surname: "Nguyen" }, cands);
eq(r[0].fit, "unknown", "no level entered = unknown fit"); eq(r.length, 4, "no level: same people");
eq(m.matchStudents({ firstName: "", surname: "X" }, cands).length, 0, "no first name = no match");
eq(m.matchStudents({ firstName: "Sam", surname: "Nguyen" }, cands, { max: 2 }).length, 2, "max");
eq(m.surnameAlike("li", "lee"), "", "short surnames are not similar"); eq(m.surnameAlike("smith", "smyth"), "similar", "one letter off"); eq(m.surnameAlike("nguy", "nguyen"), "similar", "prefix");
eq(m.isWaitingClassName("7MA1 (2026)"), true, "waiting"); eq(m.isWaitingClassName("7MA1 (2026 #2)"), true, "waiting #2"); eq(m.isWaitingClassName("7MA1"), false, "not waiting");
eq(m.schemeForCountry("Australia"), "AU", "AU"); eq(m.schemeForCountry("New Zealand"), "NZ", "NZ"); eq(m.schemeForCountry("England"), "UK", "UK"); eq(m.schemeForCountry("USA"), "US", "US"); eq(m.schemeForCountry(""), "AU", "default");
console.log("match.test.js:", pass, "checks passed");
