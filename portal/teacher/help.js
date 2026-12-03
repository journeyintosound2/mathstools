/**
 * HOW DO I…? (2026-12-03) — the Teacher Platform's own help, so a teacher can answer the common questions
 * without emailing. Opened from the ❓ Help button in the top bar, the Help & support card, and the
 * getting-started checklist. Loaded by a dynamic import (`HELP_URL` in portal/teacher/index.html:
 * bump its ?v= when this file changes).
 *
 * Every answer names the buttons as they are labelled on screen, and most carry a button that opens the
 * place it describes (ctx.actions). WHEN A SCREEN'S WORDING CHANGES, CHANGE THE ANSWER HERE TOO.
 * searchHelp() is pure (tools/rollover-tests/help.test.mjs checks it).
 */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const GROUPS = [
  ["start", "Getting started"],
  ["tasks", "Online tasks"],
  ["students", "Students and codes"],
  ["results", "Results and reports"],
  ["year", "A new school year"],
  ["other", "Your account and other tools"],
];

// a = answer (trusted HTML written here), act = [[button label, action key]], kw = extra search words.
export const HELP = [
  { id: "add-class", g: "start", q: "Add a class",
    a: `Press <b>🏫 Add Class</b> on your dashboard and type its name, for example 8MA1. It's saved to your account straight away and appears in every list, even before it has students.`,
    act: [["Add a class", "addClass"]], kw: "create new class name" },
  { id: "add-students", g: "start", q: "Add students",
    a: `Press <b>👤 Add Student</b>. Type one name, or choose <b>Add many (paste a list)</b> and paste one student per line as <i>First Surname</i>. Each student gets their own login code.
      <br>Has the student used Mills Maths Tools before, with you or another teacher? Choose <b>Already on Mills Maths Tools</b> and add them with their code instead, so their results come with them.`,
    act: [["Add students", "addStudent"]], kw: "create new student account paste list names" },
  { id: "codes", g: "start", q: "Give students their login codes",
    a: `<b>🖨️ Print Student Cards</b> prints 8 cards to an A4 page to cut up, each with the student's name and code (and, if you like, a QR code to the sign-in page).
      Or <b>✉️ Send Codes</b> builds one email per student in your own Outlook (the email addresses are never saved).
      <br>Students sign in at <b>millsmathstools.au/portal/student</b>, or in the sign-in box at the top of any quiz.`,
    act: [["Print cards", "printCards"], ["Send codes", "sendCodes"]], kw: "login cards qr email sign in hand out" },
  { id: "set-task", g: "start", q: "Set an online task",
    a: `Press <b>📋 Set an Online Task</b>, choose the class and tick the quizzes. For a whole-topic quiz press <b>Set this quiz ›</b> to choose the level and the question types.
      Add a due date if you like, then press <b>Set task</b>. Students see it on their dashboard, and in a pop-up when they sign in.`,
    act: [["Set a task", "setTask"]], kw: "assign quiz homework due date level question types" },

  { id: "group-task", g: "tasks", q: "Set a task for a group or for one student",
    a: `In <b>Set an Online Task</b>, choose <b>Some students</b> under <i>Who</i> and tick them. Or tick students in <b>Students &amp; Classes</b> and press <b>📋 Set task</b>, or open one student and press <b>Set a task for…</b>.
      Only they see it. Set one task, then tick another group to give them a different quiz or level.`,
    act: [["Set a task", "setTask"], ["Students & Classes", "students"]], kw: "differentiate differentiation individual some students level extension support" },
  { id: "schedule", g: "tasks", q: "Set a task now for students to see later",
    a: `In <b>Set an Online Task</b>, choose <b>⏰ Later</b> under <i>Students see it</i> and pick the day and time, or press <b>Tomorrow</b>, <b>Monday</b>, or <b>At the lesson</b> when you've chosen a Day Book lesson.
      Students can't see it until then, and only quizzes done after it appears count towards it.
      <br>To change the time, or show it straight away, press <b>Change</b> beside it in <b>✅ Manage Tasks</b>. In the Day Book, <b>Set as task</b> on a future lesson does the same: students see it when the lesson starts.`,
    act: [["Set a task", "setTask"], ["Manage Tasks", "tasks"]], kw: "schedule later future monday tomorrow appear date time hide lesson day book" },
  { id: "who-done", g: "tasks", q: "See who has done a task",
    a: `Open <b>✅ Manage Tasks</b>. The <b>Done</b> number (for example 18/25) opens the task: who has started it, with their best scores, and who hasn't, with <b>Copy names</b>.
      <b>📊 Results &amp; Analytics › Tasks</b> has the full report, including where marks were lost.`,
    act: [["Manage Tasks", "tasks"]], kw: "completed finished started not started chase" },
  { id: "edit-task", g: "tasks", q: "Change a due date or remove a task",
    a: `In <b>✅ Manage Tasks</b>, press <b>✎</b> beside the due date to change it, or <b>✕</b> to take the task off students' dashboards. Results already saved are kept.`,
    act: [["Manage Tasks", "tasks"]], kw: "delete edit extend due date cancel" },
  { id: "not-showing", g: "tasks", q: "A student's results aren't showing",
    a: `Results only save while the student is signed in: their name shows at the top of the quiz. If they skipped signing in, nothing is saved.
      A quiz submitted before the end shows as part-finished and doesn't count as a best score. Press <b>↻ Refresh</b> at the top of this page to load the latest results.`,
    act: [["Results & Analytics", "results"]], kw: "missing not saving saved score results guest" },

  { id: "lost-code", g: "students", q: "A student has lost or forgotten their code",
    a: `Open <b>👥 Students &amp; Classes</b>: every student's code is in the list (click a code to copy it). To print just their card, tick them and press <b>🖨️ Print cards</b>.
      If someone else may know the code, open the student and press <b>Give a new code</b>: the old one stops working straight away.`,
    act: [["Students & Classes", "students"]], kw: "forgot lost password login code card new code" },
  { id: "cant-sign-in", g: "students", q: "A student can't sign in",
    a: `Check their code in <b>Students &amp; Classes</b> and copy it from there, so nothing is mistyped.
      If you removed the student, restore them from <b>🗄️ Removed</b>. If you gave them a new code, the old one no longer works.`,
    act: [["Students & Classes", "students"]], kw: "login error wrong code not working sign in" },
  { id: "rename-move", g: "students", q: "Fix a student's name or move them to another class",
    a: `In <b>Students &amp; Classes</b>, click the student to open their page, change their name or class and press <b>Save</b>.
      To move several at once, tick them, choose <b>Move to class…</b> and press <b>Move</b>. Their results stay with them.`,
    act: [["Students & Classes", "students"]], kw: "rename spelling edit move change class" },
  { id: "remove", g: "students", q: "Remove a student who has left",
    a: `Tick them in <b>Students &amp; Classes</b> and press <b>Remove from class</b>. Their code stops working and their results are kept. <b>🗄️ Removed › Restore</b> brings them back with the same code.`,
    act: [["Students & Classes", "students"]], kw: "delete left school leave archive" },
  { id: "merge", g: "students", q: "A student has two accounts",
    a: `Tick both in <b>Students &amp; Classes</b> and press <b>🔗 Merge</b>. You choose which account to keep; every result of the other one moves onto it, and both cards still sign in.`,
    act: [["Students & Classes", "students"]], kw: "duplicate two accounts merge combine" },
  { id: "bring-in", g: "students", q: "Add a student who was in another teacher's class",
    a: `Use <b>🔁 Bring Students In</b>: <b>Add by code</b> (their code and name), or give your class a <b>join code</b> that students type on their own dashboard, then accept their requests.
      They keep their code and their results.`,
    act: [["Bring students in", "bringIn"]], kw: "transfer new teacher join code moved class another school" },

  { id: "how-going", g: "results", q: "See how my class is going",
    a: `<b>📊 Results &amp; Analytics</b> has an Overview (with <i>Worth a look</i>), Tasks, Quizzes, Skills (the question types where marks were lost) and All attempts.
      Click a quiz for its full report, with the students to reteach and the tools that go with it.`,
    act: [["Results & Analytics", "results"]], kw: "analytics data marks skills weakest progress" },
  { id: "reports", g: "results", q: "Print progress reports",
    a: `<b>📄 Progress Reports</b> prints one A4 page per student: topics, best scores, strengths and where marks were lost, for this term or any dates you choose.
      <b>Download summary (CSV)</b> gives one row per student for writing reports.`,
    act: [["Progress reports", "reports"]], kw: "report parent teacher interview print term comment" },
  { id: "share-class", g: "results", q: "Share a class with a colleague",
    a: `Press <b>🤝 Share a Class</b>, tick the class, type your colleague's school email and choose what they can do.
      <b>View</b> shows names, results and progress reports, with no login codes and no changes: right for a head teacher.
      <b>Co-teach</b> also lets them set and remove tasks, add students and print login cards. Only teachers at your school can be added. <b>Stop sharing</b> ends it straight away, and archiving the class ends it too.`,
    act: [["Share a class", "share"]], kw: "team teaching co-teacher support teacher head teacher faculty colleague share access" },
  { id: "shared-with-me", g: "results", q: "See a class a colleague shared with me",
    a: `It's under <b>🤝 Shared with you</b> on your dashboard. <b>Open</b> shows the students, their results and the class's online tasks; <b>📊 Results</b> and <b>📄 Progress reports</b> work as they do for your own classes.
      If you co-teach the class you can also set tasks, add students and print cards from there. <b>Leave this class</b> takes it off your dashboard.`,
    act: [], kw: "shared with me colleague's class head teacher faculty results team teach" },
  { id: "export", g: "results", q: "Get results into a spreadsheet",
    a: `<b>📊 Results &amp; Analytics › All attempts › Export CSV</b> has every attempt. <b>📄 Progress Reports › Download summary (CSV)</b> has one row per student.`,
    act: [["Results & Analytics", "results"]], kw: "export excel csv spreadsheet download" },

  { id: "rollover", g: "year", q: "Roll over to next year",
    a: `Archive this year's classes (each is kept, read-only, with its results), add next year's classes, then bring students in by code or with a class join code.
      Students keep their codes, their results and their Adventure progress from year to year.`,
    act: [["Roll over", "rollover"]], kw: "new year end of year archive next year classes" },
  { id: "past", g: "year", q: "Find an archived class",
    a: `Open <b>👥 Students &amp; Classes</b> and choose <b>Past classes</b>.`,
    act: [["Students & Classes", "students"]], kw: "archived old last year class" },

  { id: "profile", g: "other", q: "Change my email, name or school",
    a: `Press <b>👤 Profile</b> at the top of the page.`,
    act: [["Your profile", "profile"]], kw: "email name school account details" },
  { id: "shared", g: "other", q: "Sign in on a shared computer",
    a: `Tick <b>This is a shared computer</b> when you sign in. You'll be signed out after 2 hours away, and at the end of the day. On your own computer, leave it unticked and you stay signed in.`,
    act: [], kw: "shared computer sign out log out security" },
  { id: "daybook", g: "other", q: "Plan lessons and attach resources",
    a: `The <b>📒 Day Book</b> plans your fortnight against the syllabus. Attach Mills Maths Tools resources to a lesson, and set a lesson's quiz as an online task from there.`,
    act: [["Open the Day Book", "dayBook"]], kw: "plan planner program lessons day book resources" },
  { id: "screen", g: "other", q: "Put a timer or a name picker on the board",
    a: `<b>🖥️ MMT Screen</b> has a timer, name picker, group maker, text, drawing and more for the board.`,
    act: [["Open MMT Screen", "screen"]], kw: "timer name picker board display classroom screen" },
  { id: "checklist", g: "other", q: "Show the getting-started checklist again",
    a: `The checklist on your dashboard walks through the first four steps: add a class, add students, give them their codes and set a task.`,
    act: [["Show the checklist", "checklist"]], kw: "checklist getting started steps new" },
];

/** Entries that match every word of q (word starts), best first: question hits before answer hits. */
export function searchHelp(q, list = HELP) {
  const words = String(q || "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
  if (!words.length) return list.slice();
  const strip = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").toLowerCase();
  const hit = (text, w) => new RegExp("(^|[^\\p{L}\\p{N}])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "u").test(text);
  return list.map((e, i) => {
    const qq = e.q.toLowerCase(), aa = strip(e.a), kk = (e.kw || "").toLowerCase();
    let score = 0;
    for (const w of words) {
      const s = hit(qq, w) ? 6 : hit(kk, w) ? 3 : hit(aa, w) ? 1 : 0;
      if (!s) return null;
      score += s;
    }
    return { e, score, i };
  }).filter(Boolean).sort((a, b) => b.score - a.score || a.i - b.i).map((x) => x.e);
}
const STOP = new Set(["how", "do", "does", "to", "the", "an", "my", "can", "of", "for", "in", "on", "is", "it", "what", "where", "why", "when", "who", "and", "or", "with", "me"]);

const CSS = `
.hp-search{position:relative;margin-bottom:12px}
.hp-search input{width:100%;padding:11px 12px 11px 38px;font-size:1rem;border-radius:12px}
.hp-search span{position:absolute;left:12px;top:50%;transform:translateY(-50%);opacity:.6}
.hp-grp{margin:14px 0 6px;font-size:.74rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.hp-item{border:1px solid var(--line);border-radius:12px;margin-bottom:6px;background:#fff;overflow:hidden}
.hp-item summary{list-style:none;cursor:pointer;padding:11px 14px;font-weight:700;display:flex;gap:10px;align-items:center}
.hp-item summary::-webkit-details-marker{display:none}
.hp-item summary::after{content:"›";margin-left:auto;color:var(--muted);font-size:1.1rem;transition:transform .15s}
.hp-item[open] summary{background:#f8faff;border-bottom:1px solid #e0e7ff}
.hp-item[open] summary::after{transform:rotate(90deg)}
.hp-a{padding:10px 14px 12px;font-size:.92rem;line-height:1.55;color:#334155}
.hp-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.hp-none{padding:18px;text-align:center;color:var(--muted)}
.hp-foot{margin-top:16px;padding:12px 14px;border-radius:12px;background:#f8fafc;border:1px solid var(--line);font-size:.88rem;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.hp-foot .sp{flex:1}
`;
function ensureCss() { if (document.getElementById("hpCss")) return; const s = document.createElement("style"); s.id = "hpCss"; s.textContent = CSS; document.head.appendChild(s); }

/**
 * ctx: { openModal, head, foot, modalEl, mailto, actions: { key: () => void } }
 * opts: { q: search words, id: an entry to open }
 */
export function openHelp(ctx, opts = {}) {
  ensureCss();
  const $ = (id) => document.getElementById(id);
  ctx.openModal(ctx.head("❓ How do I…?") + `<div class="modal-body">
    <label class="hp-search"><span aria-hidden="true">🔍</span><input id="hpQ" type="search" placeholder="Search: lost code, move a student, due date…" aria-label="Search the help" autocomplete="off"/></label>
    <div id="hpList"></div>
    <div class="hp-foot"><span>Still stuck, or found something that isn't working?</span><span class="sp"></span><a class="btn" href="${esc(ctx.mailto)}">✉️ Email Jeff</a></div>
  </div>` + ctx.foot(), true);
  ctx.modalEl.classList.add("help");
  const item = (e, open) => `<details class="hp-item" data-hid="${e.id}"${open ? " open" : ""}><summary>${esc(e.q)}</summary>
    <div class="hp-a">${e.a}${e.act && e.act.length ? `<div class="hp-acts">${e.act.filter(([, k]) => ctx.actions[k]).map(([l, k], i) => `<button class="btn sm${i ? "" : " primary"}" type="button" data-hact="${k}">${esc(l)}</button>`).join("")}</div>` : ""}</div></details>`;
  const draw = () => {
    const q = $("hpQ").value.trim();
    if (q) {
      const found = searchHelp(q);
      $("hpList").innerHTML = found.length ? found.map((e, i) => item(e, i === 0)).join("") : `<div class="hp-none">Nothing matches “${esc(q)}”. Try fewer words, or email Jeff below.</div>`;
      return;
    }
    $("hpList").innerHTML = GROUPS.map(([g, name]) => {
      const list = HELP.filter((e) => e.g === g); if (!list.length) return "";
      return `<div class="hp-grp">${esc(name)}</div>` + list.map((e) => item(e, e.id === opts.id)).join("");
    }).join("");
  };
  $("hpQ").addEventListener("input", draw);
  $("hpList").addEventListener("click", (e) => { const b = e.target.closest("[data-hact]"); if (b && ctx.actions[b.dataset.hact]) ctx.actions[b.dataset.hact](); });
  if (opts.q) $("hpQ").value = opts.q;
  draw();
  const open = opts.id && ctx.modalEl.querySelector(`[data-hid="${opts.id}"]`);
  if (open) open.scrollIntoView({ block: "center" }); else $("hpQ").focus();
}
