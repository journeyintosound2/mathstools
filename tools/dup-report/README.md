# Duplicate and dormant student report (phase 0)

Read-only. Part of `claude/duplicate-students-design.md` (project doc). It writes nothing to Firestore.

Run from Jeff's Terminal, in the repo folder:

    node tools/dup-report/report.js                                   # counts per school, no names
    node tools/dup-report/report.js --detail ~/Desktop/dup-detail.csv # also a CSV WITH names

- Needs credentials on that computer: `gcloud auth application-default login` (project `mills-maths-tools`), and `npm install` once in `game-platforms/mills-maths-adventure-source/functions/`.
- The CSV holds children's names. The script refuses to write inside the repo (it is public). Delete the CSV when finished.
- Matching uses the same keys as the live duplicate check (`rolloverCore.js`), so the numbers match what teachers see. Similar = same first name and a surname one letter off, or a missing/short surname.
- Idle = no sign-in since, or created longer ago than, 12 / 24 months.
- `node tools/dup-report/test.js` checks the counting on made-up students.
