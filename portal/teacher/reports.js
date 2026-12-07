/**
 * PROGRESS REPORTS (2026-12-03) — one A4 page per student, printable for a class at once.
 *
 * Opened from the Teacher Platform (dashboard tile, Students & Classes, a student's page)
 * by a dynamic import, like analytics.js. Everything is worked out in the browser from
 * what the platform has ALREADY loaded (the teacher's own students, results and tasks):
 * nothing is read or written that the platform doesn't already read, and nothing is saved.
 * No login code is ever printed.
 *
 * The numbers come from the same helpers as Results & Analytics (quizInsights.js):
 * a quiz's best = its best attempt that counts (a part-finished attempt under the coverage
 * floor never stands as a best); skills = per-question-type marks (skillsOf).
 *
 * buildReport / summarySentence / periodChoices / csvText are PURE (no DOM) and are what
 * tools/rollover-tests/reports.test.mjs checks. The page itself is fitted to ONE A4 page:
 * each student is drawn at the fullest detail that fits (measured in an off-screen probe),
 * stepping down through DENSITY (fewer quiz rows, shorter lists, smaller type).
 */
import { skillsOf, levelOf, levelRank, quizKey, recordFitsTask } from "../shared/quizInsights.js?v=539263df";

export const DAY = 86400000;
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plural = (n, w, ws) => `${n} ${n === 1 ? w : (ws || w + "s")}`;
export const dayMonth = (t, yr) => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}${yr || d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : ""}`; };
export const fmtDay = (t) => { if (!t) return "—"; const d = new Date(t); return isNaN(d) ? "—" : `${DOW[d.getDay()]} ${dayMonth(t)}`; };
const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const parseYmd = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : NaN; };
const startOf = (t) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const endOf = (t) => startOf(t) + DAY - 1;
const better = (a, b) => !b || a.percent > b.percent || (a.percent === b.percent && a.score > b.score);
// The same, but an equal score at a harder level wins (100% at Spicy says more than 100% at Sweet).
const betterLv = (a, b) => !b || a.percent > b.percent || (a.percent === b.percent && (a.score > b.score || (a.score === b.score && levelRank(levelOf(a).key) > levelRank(levelOf(b).key))));
const ADVENTURE = "mills-maths-adventure";

/* ------------------------------------------------------------- periods */
/* NSW public schools, Eastern Division (education.nsw.gov.au/schooling/calendars) —
   the same dates as the Day Book's presets. A teacher whose Day Book holds their own
   school's term dates gets those instead. */
export const NSW_TERMS = {
  2026: [["2026-02-02", "2026-04-02"], ["2026-04-22", "2026-07-03"], ["2026-07-21", "2026-09-25"], ["2026-10-13", "2026-12-17"]],
  2027: [["2027-02-03", "2027-04-09"], ["2027-04-29", "2027-07-02"], ["2027-07-20", "2027-09-24"], ["2027-10-11", "2027-12-17"]],
};
/**
 * The periods a report can cover: this year's terms (the current or most recent one first),
 * this year, the last 4 and 10 weeks, all time and custom dates.
 * dayBookTerms = the Day Book's S.terms ([{start,end}] "YYYY-MM-DD"), used when they are this year's.
 */
export function periodChoices(now = Date.now(), dayBookTerms = null) {
  const year = new Date(now).getFullYear();
  let terms = null, source = "";
  const own = (Array.isArray(dayBookTerms) ? dayBookTerms : [])
    .map((t) => ({ from: parseYmd(t && t.start), to: parseYmd(t && t.end) }))
    .filter((t) => t.from && t.to && t.from <= t.to && new Date(t.from).getFullYear() === year);
  if (own.length) { terms = own; source = "daybook"; }
  else if (NSW_TERMS[year]) { terms = NSW_TERMS[year].map(([a, b]) => ({ from: parseYmd(a), to: parseYmd(b) })); source = "nsw"; }
  const out = [];
  if (terms) {
    const list = terms.map((t, i) => ({ ...t, n: i + 1 })).filter((t) => t.from <= now);
    const cur = list.filter((t) => t.from <= now).slice(-1)[0];
    list.reverse().forEach((t) => {
      const isCur = cur && t.n === cur.n;
      const live = now <= endOf(t.to);
      out.push({ id: "t" + t.n, label: `Term ${t.n} ${year}${isCur && live ? " (this term)" : ""}`, from: t.from, to: endOf(t.to),
        phrase: isCur && live ? "this term" : `in Term ${t.n}`, head: `Term ${t.n} ${year}` });
    });
  }
  const t1 = terms && terms.length ? Math.min(...terms.map((t) => t.from)) : Infinity;
  const yStart = t1 <= now ? t1 : new Date(year, 0, 1).getTime();   // before Term 1 starts, "this year" is from 1 January
  out.push({ id: "year", label: `This year (since ${dayMonth(yStart)})`, from: yStart, to: endOf(new Date(year, 11, 31).getTime()), phrase: "this year", head: String(year) });
  out.push({ id: "w4", label: "Last 4 weeks", from: startOf(now - 27 * DAY), to: now, phrase: "in the last 4 weeks", head: "Last 4 weeks" });
  out.push({ id: "w10", label: "Last 10 weeks", from: startOf(now - 69 * DAY), to: now, phrase: "in the last 10 weeks", head: "Last 10 weeks" });
  out.push({ id: "all", label: "All results so far", from: 0, to: now, phrase: "so far", head: "All results" });
  out.push({ id: "custom", label: "Choose dates…", from: null, to: null, phrase: "", head: "" });
  return { choices: out, source, terms };
}
/** "13 Oct – 3 Dec 2026": the dates a period actually covers (never past today). */
export function periodRange(p, now = Date.now()) {
  const to = Math.min(p.to, now);
  if (!p.from) return `to ${dayMonth(to, true)}`;
  const sameYear = new Date(p.from).getFullYear() === new Date(to).getFullYear();
  return `${sameYear ? `${new Date(p.from).getDate()} ${MON[new Date(p.from).getMonth()]}` : dayMonth(p.from, true)} – ${dayMonth(to, true)}`;
}

/* ------------------------------------------------------------- one student */
/**
 * input: {
 *   student: { studentCode, firstName, surname, name, className },
 *   records: normalised achievements (any students — filtered here),
 *   tasks:   the teacher's online tasks (dashboardAssignments, active),
 *   period:  { from, to, phrase, head },
 *   cat:     the Teacher Platform's catalogue (byId → { short, keys, codes }, topics) or null,
 *   titleOf: (toolId, rec) → quiz title,
 *   now
 * }
 */
export function buildReport({ student, records, tasks = [], period, cat = null, titleOf = null, now = Date.now() }) {
  const code = student.studentCode;
  const first = student.firstName || String(student.name || "").split(" ")[0] || "This student";
  const from = period.from || 0, to = Math.min(period.to ?? now, now);
  const mine = records.filter((r) => r.studentCode === code && r.time >= from && r.time <= to);
  const quizRecs = mine.filter((r) => r.toolId !== ADVENTURE);
  const adv = mine.filter((r) => r.toolId === ADVENTURE);

  // ---- quizzes
  const qmap = new Map();
  quizRecs.forEach((r) => {
    const qk = quizKey(r);
    if (!qmap.has(qk)) qmap.set(qk, { qk, toolId: r.toolId, title: "", items: [], levels: new Map(), best: null, attempts: 0, last: 0, skills: new Map() });
    const q = qmap.get(qk);
    q.items.push(r); q.attempts++; q.last = Math.max(q.last, r.time);
    const counts = r.countsToMastery !== false;
    if (counts && betterLv(r, q.best)) q.best = r;
    const lv = levelOf(r);
    const L = q.levels.get(lv.key) || { key: lv.key, label: lv.label, best: null, attempts: 0 };
    L.attempts++; if (counts && better(r, L.best)) L.best = r; q.levels.set(lv.key, L);
    // A quiz may save one question type as "frac:3/4" in one attempt and {typeId:"frac", label:"Fractions to decimals"} in
    // another: keep the fuller name.
    skillsOf(r).forEach((k) => { const e = q.skills.get(k.id) || { id: k.id, label: k.label, ok: 0, total: 0 }; if (String(k.label || "").length > String(e.label || "").length) e.label = k.label; e.ok += k.ok; e.total += k.total; q.skills.set(k.id, e); });
  });
  const entry = (q) => (cat && cat.byId && q.toolId ? cat.byId[q.toolId] : null);
  const quizzes = [...qmap.values()].map((q) => {
    const e = entry(q);
    const title = (e && e.short) || (titleOf ? titleOf(q.toolId, q.items[0]) : "") || q.items[0].tool || "Quiz";
    // The best score is the quiz's best counted attempt (as Results & Analytics counts it), shown with the level it was
    // earned at; the other levels tried follow, hardest first ("also Spicy 70%").
    const bestLv = q.best ? levelOf(q.best).key : null;
    const levels = [...q.levels.values()].filter((l) => l.key || l.label).sort((a, b) => levelRank(b.key) - levelRank(a.key));
    const headline = q.best ? (levels.find((l) => l.key === bestLv) || null) : null;
    const others = levels.filter((l) => l !== headline && l.best).map((l) => ({ label: l.label, percent: l.best.percent }));
    return {
      qk: q.qk, toolId: q.toolId, title, attempts: q.attempts, last: q.last,
      best: q.best ? q.best.percent : null, bestScore: q.best ? `${q.best.score}/${q.best.total}` : "",
      level: headline ? headline.label : "", others,
      partOnly: !q.best, items: q.items,
      skills: [...q.skills.values()],
      topicKey: e && e.keys && e.keys[0] ? e.keys[0] : "",
      codes: e && Array.isArray(e.codes) ? e.codes : [],
    };
  });

  // ---- topics (syllabus topics from the catalogue; anything unfiled goes in "Other quizzes")
  const tmap = new Map();
  quizzes.forEach((q) => {
    const tp = q.topicKey && cat && cat.topics ? cat.topics[q.topicKey] : null;
    const key = tp ? q.topicKey : "~other";
    if (!tmap.has(key)) tmap.set(key, { key, name: tp ? tp.name : "Other quizzes", stage: tp ? tp.stage : "", order: tp ? tp.order : 9999, stageN: tp ? stageN(tp.stage) : 99, codes: new Set(), tpCodes: tp && Array.isArray(tp.codes) ? tp.codes : null, quizzes: [] });
    const T = tmap.get(key); T.quizzes.push(q);
    q.codes.forEach((c) => { if (!T.tpCodes || T.tpCodes.includes(c)) T.codes.add(c); });
  });
  const topics = [...tmap.values()].map((T) => {
    T.quizzes.sort((a, b) => a.title.localeCompare(b.title));
    const bs = T.quizzes.map((q) => q.best).filter((v) => v != null);
    return { key: T.key, name: T.name, stage: T.stage, codes: [...T.codes].sort(), quizzes: T.quizzes, avgBest: bs.length ? Math.round(bs.reduce((a, b) => a + b, 0) / bs.length) : null, order: T.order, stageN: T.stageN };
  }).sort((a, b) => (a.key === "~other") - (b.key === "~other") || a.stageN - b.stageN || a.order - b.order || a.name.localeCompare(b.name));

  // ---- headline numbers
  const done = quizzes.filter((q) => q.best != null);
  const avgBest = done.length ? Math.round(done.reduce((a, q) => a + q.best, 0) / done.length) : null;
  const days = new Set(mine.map((r) => ymd(r.time))).size;
  const last = mine.reduce((a, r) => Math.max(a, r.time), 0);

  // ---- strengths and where marks were lost (question types first; whole quizzes where a quiz saves no types)
  // A question type is a strength at 80%+ over 4 or more questions. It is "where marks were lost" under 60% over 3 or
  // more, unless the student's MOST RECENT attempt with that type got every question of it right (they have since shown
  // they can do it). Whole quizzes fill in: best 85%+ is a strength, under 50% is marks lost.
  const skillRows = [];
  quizzes.forEach((q) => {
    const latest = new Map();   // skill id → its marks in the latest attempt that had it
    q.items.slice().sort((a, b) => a.time - b.time).forEach((r) => skillsOf(r).forEach((k) => latest.set(k.id, k)));
    q.skills.forEach((k) => { if (k.total > 0) { const b = latest.get(k.id); skillRows.push({ label: k.label, quiz: q.title, ok: k.ok, total: k.total, rate: k.ok / k.total, fixed: !!(b && b.total > 0 && b.ok === b.total) }); } });
  });
  const strengths = skillRows.filter((k) => k.total >= 4 && k.rate >= 0.8).sort((a, b) => b.rate - a.rate || b.total - a.total)
    .map((k) => ({ ...k, kind: "skill" }));
  const lost = skillRows.filter((k) => k.total >= 3 && k.rate < 0.6 && !k.fixed).sort((a, b) => a.rate - b.rate || b.total - a.total)
    .map((k) => ({ ...k, kind: "skill" }));
  quizzes.filter((q) => q.best != null).forEach((q) => {
    if (q.best >= 85 && !strengths.some((k) => k.quiz === q.title)) strengths.push({ kind: "quiz", label: q.title, quiz: "", best: q.best, level: q.level, rate: q.best / 100, total: 0 });
    if (q.best < 50 && !lost.some((k) => k.quiz === q.title)) lost.push({ kind: "quiz", label: q.title, quiz: "", best: q.best, level: q.level, rate: q.best / 100, total: 0 });
  });
  const kindFirst = (a, b) => (a.kind === "quiz") - (b.kind === "quiz");
  strengths.sort((a, b) => kindFirst(a, b) || b.rate - a.rate || (b.total || 0) - (a.total || 0));
  lost.sort((a, b) => kindFirst(a, b) || a.rate - b.rate || (b.total || 0) - (a.total || 0));

  // ---- online tasks set in the period: the class's, and any set for this student by name
  const myTasks = tasks.filter((t) => {
    const set = +t.assignedAt || 0; if (set < from || set > to) return false;
    if (Array.isArray(t.studentCodes) && t.studentCodes.length) return t.studentCodes.includes(code);
    const cls = t.className || "";
    return cls === (student.className || "") || mine.some((r) => (r.className || "") === cls);
  }).sort((a, b) => (+a.assignedAt || 0) - (+b.assignedAt || 0)).map((t) => {
    const fits = records.filter((r) => r.studentCode === code && recordFitsTask(r, t));
    let best = null; fits.forEach((r) => { if (r.countsToMastery !== false && better(r, best)) best = r; });
    const status = best ? "done" : fits.length ? "part" : (t.dueAt && now > t.dueAt ? "missed" : "open");
    const e = cat && cat.byId ? cat.byId[t.toolId] : null;
    return { id: t.id, title: (e && e.short) || String(t.title || "").replace(/\s*[—–-]\s*Student Quiz$/i, "") || t.toolId, set: +t.assignedAt || 0, due: t.dueAt || null, status, best: best ? best.percent : null, forSome: Array.isArray(t.studentCodes) && t.studentCodes.length > 0 };
  });

  // ---- Mills Maths Adventure
  const advBest = new Map(); adv.forEach((r) => { const k = (r.raw && (r.raw.missionId || r.raw.challengeId || r.raw.title)) || r.topic || r.id; if (better(r, advBest.get(k))) advBest.set(k, r); });
  const advDone = [...advBest.values()];
  const adventure = adv.length ? { challenges: advDone.length, attempts: adv.length, avg: advDone.length ? Math.round(advDone.reduce((a, r) => a + r.percent, 0) / advDone.length) : null } : null;

  const R = {
    code, first, name: displayName(student), className: student.reportClass || student.className || "", teacher: student.teacherLabel || "", now,
    period, quizzes, topics, quizzesDone: done.length, partOnly: quizzes.filter((q) => q.partOnly).length, attempts: quizRecs.length,
    avgBest, days, last, strengths, lost, tasks: myTasks,
    tasksDone: myTasks.filter((t) => t.status === "done").length, adventure, empty: !mine.length,
  };
  R.sentence = summarySentence(R);
  return R;
}
function stageN(s) { if (/^early/i.test(s || "")) return 0; const m = /(\d+)/.exec(s || ""); return m ? Number(m[1]) : 99; }
export function displayName(s) { return [s.firstName, s.surname].filter(Boolean).join(" ") || s.name || s.studentName || s.studentCode; }
const joinList = (a) => (a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);

/**
 * One factual sentence or three, from the numbers alone: no praise words, no pronouns
 * (the first name is repeated instead), nothing the data doesn't say.
 */
export function summarySentence(R) {
  const p = R.period.phrase ? " " + R.period.phrase : "";
  if (!R.quizzesDone && !R.partOnly) {
    const t = R.tasks.length ? ` ${plural(R.tasks.length, "online task was", "online tasks were")} set and ${R.tasksDone ? R.tasksDone + " done" : "none done yet"}.` : "";
    return `${R.first} has no quiz results${p}.${t}`;
  }
  const nT = R.topics.filter((t) => t.key !== "~other").length;
  let s = R.quizzesDone
    ? `${R.first} completed ${plural(R.quizzesDone, "quiz", "quizzes")}${nT ? ` across ${plural(nT, "topic")}` : ""}${p}, with an average best score of ${R.avgBest}%.`
    : `${R.first} started ${plural(R.partOnly, "quiz", "quizzes")}${p} but did not finish enough of one to count a score.`;
  const strongTopics = R.topics.filter((t) => t.key !== "~other" && t.avgBest != null && t.avgBest >= 80).sort((a, b) => b.avgBest - a.avgBest).slice(0, 2).map((t) => t.name);
  // "in A and in B": topic names often have "and" in them already (Ratios and Rates).
  if (strongTopics.length) s += ` The strongest results were in ${strongTopics.join(" and in ")}.`;
  else if (R.strengths.length) s += ` Strongest question type: ${R.strengths[0].label}.`;
  const next = R.lost.slice(0, 2).map((k) => k.label);
  if (next.length) s += ` Worth practising next: ${joinList(next)}.`;
  if (R.tasks.length) s += ` Online tasks: ${R.tasksDone} of ${R.tasks.length} done.`;
  return s;
}

/* ------------------------------------------------------------- the page */
// Density steps: the first that fits one A4 page is used. A student with many quizzes goes from one row
// per quiz (the most recent kept), to ONE ROW PER TOPIC (quizzes, average best, best quiz), to fewer topics.
export const DENSITY = [
  { rows: Infinity, others: true, side: 4, tasks: 8, k: 1 },
  { rows: 16, others: false, side: 3, tasks: 6, k: 0.95 },
  { rows: 10, others: false, side: 3, tasks: 4, k: 0.9 },
  { summary: true, topics: Infinity, side: 3, tasks: 4, k: 0.92 },
  { summary: true, topics: Infinity, side: 2, tasks: 3, k: 0.84 },
  { summary: true, topics: 10, side: 2, tasks: 3, k: 0.8 },
];
const band = (p) => (p == null ? "" : p >= 85 ? "b4" : p >= 70 ? "b3" : p >= 50 ? "b2" : "b1");
const TASK_WORD = { done: "Done", part: "Part done", missed: "Not done", open: "Not yet" };

/**
 * One student's page. o = options { sentence, topics, strengths, lost, tasks, adventure, codes, comment },
 * meta = { teacher, school, printed }, d = a DENSITY step.
 */
export function pageHTML(R, o, meta, d = DENSITY[0]) {
  const range = periodRange(R.period, R.now);
  const head = R.period.head ? `${esc(R.period.head)} · ${esc(range)}` : esc(range);
  const tiles = [
    [R.quizzesDone, R.quizzesDone === 1 ? "quiz completed" : "quizzes completed", R.topics.filter((t) => t.key !== "~other").length ? `across ${plural(R.topics.filter((t) => t.key !== "~other").length, "topic")}` : (R.partOnly ? `${R.partOnly} part-finished` : "")],
    [R.avgBest == null ? "—" : R.avgBest + "%", "average best score", R.attempts ? plural(R.attempts, "attempt") : ""],
    [R.tasks.length ? `${R.tasksDone}/${R.tasks.length}` : "—", "online tasks done", R.tasks.length ? "" : "none set"],
    [R.days, R.days === 1 ? "day active" : "days active", R.last ? "last " + fmtDay(R.last) : ""],
  ].map(([v, l, s]) => `<div class="rp-tile"><b>${esc(v)}</b><span>${esc(l)}</span>${s ? `<small>${esc(s)}</small>` : ""}</div>`).join("");

  let topicsHTML = "";
  if (o.topics) {
    if (!R.quizzes.length) topicsHTML = `<div class="rp-none">No quiz results ${esc(R.period.phrase || "in this period")}.</div>`;
    else if (d.summary) {
      // One row per topic. When even that is too long, the most recently practised topics are kept.
      const recent = (T) => Math.max(...T.quizzes.map((q) => q.last));
      const keep = new Set([...R.topics].sort((a, b) => recent(b) - recent(a)).slice(0, d.topics).map((T) => T.key));
      const shown = R.topics.filter((T) => keep.has(T.key)), hidden = R.topics.filter((T) => !keep.has(T.key));
      const rows = shown.map((T) => {
        const done = T.quizzes.filter((q) => q.best != null);
        const top = done.slice().sort((a, b) => b.best - a.best)[0];
        return `<tr><td class="rp-q"><b>${esc(T.name)}</b>${T.stage ? ` <span class="rp-stage">${esc(T.stage)}</span>` : ""}${o.codes && T.codes.length ? `<small>${esc(T.codes.join(" · "))}</small>` : ""}</td>
          <td class="rp-att">${plural(T.quizzes.length, "quiz", "quizzes")}</td>
          <td class="rp-best">${T.avgBest == null ? `<em>part-finished only</em>` : `<span class="rp-bar ${band(T.avgBest)}"><i style="width:${Math.max(3, T.avgBest)}%"></i></span><b>${T.avgBest}%</b>`}</td>
          <td class="rp-top">${top ? `${esc(top.title)} · ${top.best}%${top.level ? ` <small>${esc(top.level)}</small>` : ""}` : ""}</td></tr>`;
      }).join("");
      const hb = hidden.map((T) => T.avgBest).filter((v) => v != null);
      const more = hidden.length ? `<tr class="rp-more"><td colspan="4">+ ${plural(hidden.length, "more topic")}${hb.length ? ` (average best ${Math.round(hb.reduce((a, b) => a + b, 0) / hb.length)}%)` : ""}</td></tr>` : "";
      topicsHTML = `<table class="rp-tbl"><thead><tr><th>Topic</th><th>Quizzes</th><th>Average best</th><th>Best result</th></tr></thead><tbody>${rows}${more}</tbody></table>`;
    } else {
      // Keep the most recently practised quizzes when there are more rows than fit.
      const keep = new Set([...R.quizzes].sort((a, b) => b.last - a.last).slice(0, d.rows).map((q) => q.qk));
      const rows = R.topics.map((T) => {
        const shown = T.quizzes.filter((q) => keep.has(q.qk)), hidden = T.quizzes.filter((q) => !keep.has(q.qk));
        const hb = hidden.map((q) => q.best).filter((v) => v != null);
        const tHead = `<tr class="rp-tp"><td colspan="4"><b>${esc(T.name)}</b>${T.stage ? ` <span class="rp-stage">${esc(T.stage)}</span>` : ""}${o.codes && T.codes.length ? ` <span class="rp-codes">${esc(T.codes.join(" · "))}</span>` : ""}</td></tr>`;
        const qRows = shown.map((q) => `<tr><td class="rp-q">${esc(q.title)}${d.others && q.others.length ? `<small>also ${q.others.map((x) => `${esc(x.label)} ${x.percent}%`).join(", ")}</small>` : ""}</td>
          <td class="rp-lv">${q.level ? `<span>${esc(q.level)}</span>` : ""}</td>
          <td class="rp-best">${q.best == null ? `<em>part-finished only</em>` : `<span class="rp-bar ${band(q.best)}"><i style="width:${Math.max(3, q.best)}%"></i></span><b>${q.best}%</b>`}</td>
          <td class="rp-att">${plural(q.attempts, "try", "tries")} · ${esc(dayMonth(q.last))}</td></tr>`).join("");
        const avgH = hb.length ? Math.round(hb.reduce((a, b) => a + b, 0) / hb.length) : null;
        const more = !hidden.length ? "" : `<tr class="rp-more"><td colspan="4">${shown.length ? `+ ${plural(hidden.length, "more quiz", "more quizzes")} in this topic` : plural(hidden.length, "quiz", "quizzes")}${avgH != null ? ` (average best ${avgH}%)` : ""}</td></tr>`;
        return tHead + qRows + more;
      }).join("");
      topicsHTML = `<table class="rp-tbl"><thead><tr><th>Quiz</th><th>Level</th><th>Best score</th><th>Tries · last</th></tr></thead><tbody>${rows}</tbody></table>`;
    }
    if (o.adventure && R.adventure) topicsHTML += `<p class="rp-adv">🏝️ <b>Mills Maths Adventure:</b> ${plural(R.adventure.challenges, "challenge")} completed${R.adventure.avg != null ? `, average ${R.adventure.avg}%` : ""}.</p>`;
    topicsHTML = `<h2>Topics and best scores</h2>` + topicsHTML;
  }

  const item = (k) => k.kind === "skill"
    ? `<li><b>${esc(k.label)}</b><span>${esc(k.quiz)} · ${k.ok} of ${k.total} right</span></li>`
    : `<li><b>${esc(k.label)}</b><span>best ${k.best}%${k.level ? " · " + esc(k.level) : ""}</span></li>`;
  const side = (title, list, empty) => `<section class="rp-side"><h2>${title}</h2>${list.length ? `<ul>${list.slice(0, d.side).map(item).join("")}</ul>` : `<p class="rp-mute">${empty}</p>`}</section>`;
  const sides = (o.strengths || o.lost) && !R.empty ? `<div class="rp-two${o.strengths && o.lost ? "" : " one"}">${o.strengths ? side("Strengths", R.strengths, "Not enough questions of one type yet to name a strength.") : ""}${o.lost ? side("Where marks were lost", R.lost, R.quizzesDone ? "No question type under 60% so far." : "—") : ""}</div>` : "";

  let tasksHTML = "";
  if (o.tasks && R.tasks.length) {
    const t = R.tasks.slice(-d.tasks);
    tasksHTML = `<h2>Online tasks set ${esc(R.period.phrase || "")}</h2><table class="rp-tbl rp-tasks"><tbody>${t.map((x) => `<tr><td class="rp-q">${esc(x.title)}${x.forSome ? ` <small class="rp-mute">(set for a group)</small>` : ""}</td><td>set ${esc(dayMonth(x.set))}${x.due ? ` · due ${esc(dayMonth(x.due))}` : ""}</td><td class="rp-st ${x.status}">${TASK_WORD[x.status]}${x.best != null ? ` · best ${x.best}%` : ""}</td></tr>`).join("")}</tbody></table>${R.tasks.length > t.length ? `<p class="rp-mute">+ ${plural(R.tasks.length - t.length, "earlier task")}</p>` : ""}`;
  }

  return `<section class="rp-page" style="--k:${d.k}">
  <header class="rp-head"><span class="rp-brand"><img src="/icons/icon-192.png" alt=""/>Mills Maths Tools</span><span class="rp-doc">Mathematics progress report</span></header>
  <div class="rp-who"><h1>${esc(R.name)}</h1><div class="rp-meta">${[R.className, (R.teacher || meta.teacher) && "Teacher: " + (R.teacher || meta.teacher), meta.school].filter(Boolean).map(esc).join(" · ")}</div><div class="rp-period">${head}</div></div>
  <div class="rp-glance">${tiles}</div>
  ${o.sentence ? `<p class="rp-sum">${esc(R.sentence)}</p>` : ""}
  ${topicsHTML}${sides}${tasksHTML}
  ${o.comment ? `<section class="rp-comment"><h2>Teacher comment</h2><div class="rp-lines"></div></section>` : `<div class="rp-gap"></div>`}
  <footer class="rp-foot"><span>These are results from practice quizzes on Mills Maths Tools (${esc(range)}). They show what ${esc(R.first)} has practised; they are not a formal assessment grade. A quiz's best score is its best finished attempt.</span><span>Printed ${esc(dayMonth(meta.printed, true))} · millsmathstools.au</span></footer>
</section>`;
}

/* ------------------------------------------------------------- CSV */
const cell = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s; };
export function csvText(reports) {
  const head = ["Student", "First name", "Surname", "Class", "Period", "Quizzes completed", "Topics", "Attempts", "Average best %", "Online tasks done", "Online tasks set", "Days active", "Last active", "Strengths", "Where marks were lost", "Summary"];
  const rows = reports.map(({ R, student }) => [
    R.name, student.firstName || "", student.surname || "", R.className, `${R.period.head || ""} ${periodRange(R.period, R.now)}`.trim(),
    R.quizzesDone, R.topics.filter((t) => t.key !== "~other").map((t) => t.name).join("; "), R.attempts, R.avgBest ?? "",
    R.tasksDone, R.tasks.length, R.days, R.last ? dayMonth(R.last, true) : "",
    R.strengths.slice(0, 4).map((k) => k.label).join("; "), R.lost.slice(0, 4).map((k) => k.label).join("; "), R.sentence,
  ]);
  return "﻿" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

/* ------------------------------------------------------------- the window */
const CSS = `
.rp-ctl{display:grid;grid-template-columns:minmax(200px,1.2fr) minmax(220px,1.4fr) minmax(130px,.6fr);gap:10px 14px;align-items:end}
.rp-ctl .field{margin:0}
.rp-dates{display:flex;gap:8px;align-items:center;margin-top:6px;font-size:.85rem}
.rp-dates[hidden]{display:none}
.rp-opts{display:flex;flex-wrap:wrap;gap:6px 8px;margin:12px 0 4px}
.rp-opt{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:5px 11px;font-size:.84rem;cursor:pointer;background:#fff;user-select:none}
.rp-opt input{margin:0}
.rp-opt:has(input:checked){background:#eef2ff;border-color:#c7d2fe;font-weight:600}
.rp-status{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0 10px;font-size:.86rem;color:var(--muted)}
.rp-status b{color:var(--ink)}
.rp-prev{background:#f1f5f9;border:1px solid var(--line);border-radius:12px;padding:14px;max-height:58vh;overflow:auto}
@media screen{ .rp-prev .rp-page{zoom:.6;background:#fff;box-shadow:0 1px 4px rgba(15,23,42,.18);margin:0 auto 10mm;padding:10mm;box-sizing:content-box} }
@media (max-width:760px){ .rp-ctl{grid-template-columns:1fr} @media screen{ .rp-prev .rp-page{zoom:.4} } }
.rp-probe{position:absolute;left:-10000px;top:0;visibility:hidden}
.rp-probe .rp-page{height:auto!important;overflow:visible!important}
.rp-sheet{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rp-page{width:190mm;height:276mm;overflow:hidden;display:flex;flex-direction:column;font-family:Inter,"Segoe UI",system-ui,-apple-system,sans-serif;color:#0f172a;font-size:calc(9.6pt * var(--k,1));line-height:1.35;break-after:page;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rp-sheet .rp-page:last-child{break-after:auto;page-break-after:auto}
.rp-page h1{font-size:calc(19pt * var(--k,1));margin:0;letter-spacing:-.01em;line-height:1.15}
.rp-page h2{font-size:calc(10.4pt * var(--k,1));margin:calc(3.6mm * var(--k,1)) 0 calc(1.4mm * var(--k,1));color:#1e3a6e;text-transform:uppercase;letter-spacing:.04em}
.rp-head{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1e3a6e;padding-bottom:2mm;margin-bottom:3mm;font-size:8.6pt;color:#1e3a6e;font-weight:700}
.rp-brand{display:inline-flex;align-items:center;gap:2mm}
.rp-brand img{width:6.5mm;height:6.5mm}
.rp-doc{text-transform:uppercase;letter-spacing:.06em;font-size:8pt}
.rp-meta{color:#334155;margin-top:1mm}
.rp-period{color:#64748b;margin-top:.6mm}
.rp-glance{display:grid;grid-template-columns:repeat(4,1fr);gap:2.5mm;margin:calc(3.4mm * var(--k,1)) 0 0}
.rp-tile{border:1px solid #cbd5e1;border-radius:2.5mm;padding:calc(2.2mm * var(--k,1)) 3mm;display:flex;flex-direction:column;gap:.4mm}
.rp-tile b{font-size:calc(15pt * var(--k,1));line-height:1.1;color:#1e3a6e}
.rp-tile span{font-weight:600;font-size:calc(8.4pt * var(--k,1))}
.rp-tile small{color:#64748b;font-size:calc(7.8pt * var(--k,1))}
.rp-sum{margin:calc(3mm * var(--k,1)) 0 0;padding:calc(2.4mm * var(--k,1)) 3mm;background:#f1f5f9;border-left:1mm solid #1e3a6e;border-radius:0 2mm 2mm 0}
.rp-tbl{width:100%;border-collapse:collapse}
.rp-tbl th{text-align:left;font-size:calc(7.6pt * var(--k,1));color:#64748b;font-weight:600;border-bottom:1px solid #cbd5e1;padding:0 1.5mm 1mm}
.rp-tbl td{padding:calc(1.15mm * var(--k,1)) 1.5mm;border-bottom:1px solid #e2e8f0;vertical-align:middle}
.rp-tp td{background:#eef2ff;border-bottom:none;padding-top:calc(1.4mm * var(--k,1))}
.rp-stage,.rp-codes{color:#64748b;font-size:calc(7.8pt * var(--k,1));font-weight:500;margin-left:1.5mm}
.rp-q small{display:block;color:#64748b;font-size:calc(7.6pt * var(--k,1))}
.rp-lv span{display:inline-block;border:1px solid #94a3b8;border-radius:99px;padding:0 1.8mm;font-size:calc(7.8pt * var(--k,1));white-space:nowrap}
.rp-best{white-space:nowrap;width:46mm}
.rp-best b{margin-left:2mm}
.rp-best em{color:#64748b;font-size:calc(8pt * var(--k,1))}
.rp-bar{display:inline-block;vertical-align:middle;width:26mm;height:2.6mm;border:1px solid #94a3b8;border-radius:99px;overflow:hidden;background:#fff}
.rp-bar i{display:block;height:100%}
.rp-bar.b4 i{background:#16a34a}.rp-bar.b3 i{background:#2563eb}.rp-bar.b2 i{background:#d97706}.rp-bar.b1 i{background:#dc2626}
.rp-att{color:#475569;white-space:nowrap;font-size:calc(8.4pt * var(--k,1));width:30mm}
.rp-top{font-size:calc(8.4pt * var(--k,1))}
.rp-top small{color:#64748b}
.rp-more td{color:#64748b;font-style:italic;font-size:calc(8.2pt * var(--k,1))}
.rp-adv{margin:calc(2mm * var(--k,1)) 0 0}
.rp-none{padding:3mm;border:1px dashed #cbd5e1;border-radius:2mm;color:#475569}
.rp-two{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
.rp-two.one{grid-template-columns:1fr}
.rp-side ul{margin:0;padding:0;list-style:none}
.rp-side li{padding:calc(1mm * var(--k,1)) 0;border-bottom:1px solid #e2e8f0;display:flex;flex-direction:column}
.rp-side li span{color:#475569;font-size:calc(8.2pt * var(--k,1))}
.rp-mute{color:#64748b;margin:0}
.rp-tasks td{font-size:calc(8.6pt * var(--k,1))}
.rp-st{white-space:nowrap;font-weight:600;text-align:right}
.rp-st.done{color:#15803d}.rp-st.missed{color:#b91c1c}.rp-st.part{color:#b45309}.rp-st.open{color:#475569}
.rp-comment{flex:1 1 auto;display:flex;flex-direction:column;min-height:24mm}
.rp-lines{flex:1;min-height:16mm;border:1px solid #cbd5e1;border-radius:2mm;background-image:linear-gradient(to bottom,transparent calc(100% - .3mm),#cbd5e1 calc(100% - .3mm));background-size:100% 8mm;background-position:0 -.5mm}
.rp-gap{flex:1}
.rp-foot{display:flex;justify-content:space-between;gap:6mm;border-top:1px solid #cbd5e1;margin-top:3mm;padding-top:1.6mm;font-size:7.2pt;color:#64748b}
.rp-foot span:last-child{white-space:nowrap}
`;
function ensureCss() { if (document.getElementById("rpCss")) return; const s = document.createElement("style"); s.id = "rpCss"; s.textContent = CSS; document.head.appendChild(s); }

const OPT_KEY = "mmt-report-opts";
const OPTS = [
  ["sentence", "Summary sentence"], ["topics", "Topics and best scores"], ["strengths", "Strengths"], ["lost", "Where marks were lost"],
  ["tasks", "Online tasks"], ["adventure", "Mills Maths Adventure"], ["codes", "Outcome codes"], ["comment", "Comment box"], ["empty", "Students with no results"],
];
function loadOpts() { const d = Object.fromEntries(OPTS.map(([k]) => [k, true])); d.sort = "last"; d.period = ""; try { Object.assign(d, JSON.parse(localStorage.getItem(OPT_KEY) || "{}")); } catch (e) {} return d; }
function saveOpts(o) { try { localStorage.setItem(OPT_KEY, JSON.stringify(o)); } catch (e) {} }

/**
 * ctx: { all, students, classes, dashAssignments, teacher, openModal, head, foot, modalEl,
 *        catalogue():Promise<cat|null>, dayBookTerms():Promise<terms|null>, titleOf(toolId, rec), download(text, name) }
 * pre: { cls } | { students:[codes] }
 */
export async function openReports(ctx, pre = {}) {
  ensureCss();
  const $ = (id) => document.getElementById(id);
  const o = loadOpts();
  const sel = Array.isArray(pre.students) ? pre.students.filter((c) => ctx.students.some((s) => s.studentCode === c)) : null;
  const one = sel && sel.length === 1 ? ctx.students.find((s) => s.studentCode === sel[0]) : null;
  let who = sel && sel.length ? (one ? "one" : "sel") : (pre.cls && ctx.classes.includes(pre.cls) ? "cls:" + pre.cls : (ctx.classes.length ? "cls:" + ctx.classes[0] : "all"));
  let P = periodChoices(Date.now(), null), cat = null, built = [];

  const whoOptions = () => [
    one ? `<option value="one">${esc(displayName(one))} only</option>` : "",
    sel && sel.length > 1 ? `<option value="sel">Ticked students (${sel.length})</option>` : "",
    ...ctx.classes.map((c) => `<option value="cls:${esc(c)}">${esc(c)} (${ctx.students.filter((s) => (s.className || "") === c).length})</option>`),
    ctx.classes.length > 1 ? `<option value="all">All my classes (${ctx.students.length})</option>` : "",
  ].join("");
  const perOptions = () => P.choices.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("");

  ctx.openModal(ctx.head("📄 Progress Reports") + `<div class="modal-body">
    <div class="rp-ctl">
      <div class="field"><label for="rpWho">Students</label><select id="rpWho">${whoOptions()}</select></div>
      <div class="field"><label for="rpPer">Results from</label><select id="rpPer">${perOptions()}</select>
        <div class="rp-dates" id="rpDates" hidden><input type="date" id="rpFrom" aria-label="From"/> to <input type="date" id="rpTo" aria-label="To"/></div></div>
      <div class="field"><label for="rpSort">Order</label><select id="rpSort"><option value="last">Surname</option><option value="first">First name</option></select></div>
    </div>
    <div class="rp-opts" id="rpOpts">${OPTS.map(([k, l]) => `<label class="rp-opt"><input type="checkbox" data-opt="${k}"${o[k] ? " checked" : ""}/> ${l}</label>`).join("")}</div>
    <div class="rp-status" id="rpStatus">Building the reports…</div>
    <div class="rp-prev" id="rpPrev"></div>
  </div>` + ctx.foot(`<button class="btn" type="button" id="rpCsv" title="One row per student: the numbers, strengths, where marks were lost and the summary sentence">⬇ Download summary (CSV)</button><button class="btn primary" type="button" id="rpPrint" disabled>🖨️ Print</button>`), true);
  ctx.modalEl.classList.add("reports");
  $("rpWho").value = who; $("rpSort").value = o.sort === "first" ? "first" : "last";

  const pickPeriod = () => { const want = o.period && P.choices.some((c) => c.id === o.period) ? o.period : (P.choices[0] || {}).id; $("rpPer").value = want; };
  pickPeriod();
  const custom = () => {
    const f = parseYmd($("rpFrom").value), t = parseYmd($("rpTo").value);
    return { id: "custom", from: isNaN(f) ? 0 : f, to: isNaN(t) ? Date.now() : endOf(t), phrase: "", head: "" };
  };
  const period = () => { const id = $("rpPer").value; return id === "custom" ? custom() : P.choices.find((c) => c.id === id) || P.choices[0]; };

  const roster = () => {
    const v = $("rpWho").value;
    let list = v === "one" ? [one] : v === "sel" ? ctx.students.filter((s) => sel.includes(s.studentCode)) : v === "all" ? ctx.students.slice() : ctx.students.filter((s) => (s.className || "") === v.slice(4));
    const key = (s) => (o.sort === "first" ? [s.firstName || s.name || "", s.surname || ""] : [s.surname || "", s.firstName || s.name || ""]).join(" ").toLowerCase();
    return list.filter(Boolean).sort((a, b) => (v === "all" ? (a.className || "").localeCompare(b.className || "") : 0) || key(a).localeCompare(key(b)));
  };

  let probe = document.getElementById("rpProbe");
  if (!probe) { probe = document.createElement("div"); probe.id = "rpProbe"; probe.className = "rp-probe"; document.body.appendChild(probe); }
  const pagePx = () => { probe.innerHTML = `<div style="height:276mm"></div>`; const h = probe.firstChild.getBoundingClientRect().height; return h || 1043; };

  const meta = () => ({ teacher: ctx.teacher.teacherName || "", school: ctx.teacher.school || "", printed: Date.now() });
  function fitted(R, opts, m, limit) {
    for (const d of DENSITY) {
      const html = pageHTML(R, opts, m, d);
      probe.innerHTML = html;
      const pg = probe.firstElementChild;
      if (pg.scrollHeight <= limit + 1) return html;
    }
    return pageHTML(R, opts, m, DENSITY[DENSITY.length - 1]);   // still too long: the page clips, never spills onto another
  }

  let seq = 0;
  async function draw() {
    const my = ++seq;
    if (!$("rpPrev")) return;
    $("rpDates").hidden = $("rpPer").value !== "custom";
    const p = period();
    const list = roster();
    const tasks = (ctx.dashAssignments || []).filter((t) => t.active !== false);
    built = list.map((s) => ({ student: s, R: buildReport({ student: s, records: ctx.all, tasks, period: p, cat, titleOf: ctx.titleOf }) }));
    const show = built.filter((b) => o.empty || !b.R.empty);
    const m = meta(); const limit = pagePx();
    const pages = [];
    for (let i = 0; i < show.length; i++) {
      pages.push(fitted(show[i].R, o, m, limit));
      if (i % 8 === 7) { await new Promise((r) => setTimeout(r)); if (my !== seq || !$("rpPrev")) return; }
    }
    probe.innerHTML = "";
    const html = `<div class="rp-sheet">${pages.join("")}</div>`;
    $("rpPrev").innerHTML = pages.length ? html : `<div class="empty"><div class="big">No reports to print</div>${list.length ? "No one in this list has results in this period. Tick <b>Students with no results</b> to print their pages anyway." : "There are no students in this list."}</div>`;
    const sheet = document.getElementById("printSheet"); if (sheet) sheet.innerHTML = pages.length ? html : "";
    const skipped = built.length - show.length;
    const src = P.source === "daybook" ? "Term dates from your Day Book." : P.source === "nsw" ? "Term dates: NSW public schools. Different at your school? Choose dates." : "";
    $("rpStatus").innerHTML = `<span><b>${pages.length}</b> report${pages.length === 1 ? "" : "s"}, one A4 page each${skipped ? ` · ${skipped} with no results left out` : ""}.</span>${$("rpPer").value.startsWith("t") || $("rpPer").value === "year" ? `<span>${esc(src)}</span>` : ""}`;
    $("rpPrint").disabled = !pages.length; $("rpCsv").disabled = !built.length;
    $("rpPrint").textContent = pages.length > 1 ? `🖨️ Print ${pages.length} reports` : "🖨️ Print";
  }

  $("rpWho").addEventListener("change", draw);
  $("rpPer").addEventListener("change", () => { o.period = $("rpPer").value; saveOpts(o); if (o.period === "custom" && !$("rpFrom").value) { const p = P.choices[0]; $("rpFrom").value = ymd(p.from || Date.now() - 70 * DAY); $("rpTo").value = ymd(Date.now()); } draw(); });
  $("rpFrom").addEventListener("change", draw); $("rpTo").addEventListener("change", draw);
  $("rpSort").addEventListener("change", () => { o.sort = $("rpSort").value; saveOpts(o); draw(); });
  $("rpOpts").addEventListener("change", (e) => { const c = e.target.closest("[data-opt]"); if (!c) return; o[c.dataset.opt] = c.checked; saveOpts(o); draw(); });
  $("rpPrint").addEventListener("click", () => { const s = document.getElementById("printSheet"); if (s && s.innerHTML.trim()) window.print(); });
  $("rpCsv").addEventListener("click", () => {
    if (!built.length) return;
    const v = $("rpWho").value, p = period();
    const name = `MMT progress reports - ${(v === "one" ? displayName(one) : v === "sel" ? "Selected students" : v === "all" ? "All classes" : v.slice(4)).replace(/[\\/:*?"<>|]+/g, "-")} - ${(p.head || "dates").replace(/[\\/:*?"<>|]+/g, "-")}.csv`;
    ctx.download(csvText(built), name);
  });

  // The syllabus topics and the Day Book's term dates load in the background; the reports redraw when they arrive.
  await draw();
  const [c, terms] = await Promise.all([ctx.catalogue().catch(() => null), ctx.dayBookTerms().catch(() => null)]);
  if (!$("rpPrev")) return;
  cat = c;
  if (terms) { const keep = $("rpPer").value; P = periodChoices(Date.now(), terms); $("rpPer").innerHTML = perOptions(); $("rpPer").value = P.choices.some((x) => x.id === keep) ? keep : P.choices[0].id; }
  await draw();
}
