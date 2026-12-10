/* ===========================================================================
   Day Book — saving to the teacher's own MMT account.

   LOADED DYNAMICALLY by day-book/index.html (`import()` in a try/catch), for
   the same reason as mmt-screen/cloudSync.js: this pulls the Firebase SDK from
   gstatic, and a blocked or missing network must never stop the planner
   itself from opening. If this file cannot load, the Day Book simply runs
   local-only and the Sign in button never appears.

   SIGN-IN IS THE TEACHER PLATFORM'S. initPortal("teacher") uses the named
   "mmt-teacher" Firebase app and its cached profile, so a teacher already
   signed in to the Teacher Platform or MMT Screen in this browser is signed in
   here too, and signing out here signs out of those as well.

   THE DATA (rules: the dayBooks block in firestore.golive.claims.rules)
     dayBooks/{TEACHERCODE}                 { teacherCode, version, settingsJson, updatedAt }
     dayBooks/{TEACHERCODE}/lessons/{id}    { key, json, updatedAt }   id = "2027-02-03_1"
   One document per lesson, so two computers editing different lessons never
   overwrite each other, and a save writes only the lessons that changed.
   Everything goes up as JSON strings: the shape is this app's business, and a
   string can never be refused for holding an array inside an array.
   =========================================================================== */

import {
  initPortal, loginTeacher, logout, getDb, getSession, normaliseCode, onAuth, createDashboardTask,
} from '../portal/shared/codeExchangeClient.js?v=ca0c5c39';
/* The Teacher Platform's own registry and result rules, at the SAME ?v= it loads them with. */
import { getEnabledTools } from '../portal/shared/mmtToolRegistry.js?v=7cccdfef';
import { normaliseAchievement } from '../portal/shared/resultUtils.js?v=9efd3a9f';
import { recordFitsTask } from '../portal/shared/quizInsights.js?v=b3fe4f6d';

/* Same SDK version as portal/shared/firebaseConfig.js — keep them in step. */
import {
  doc, getDoc, collection, getDocs, writeBatch, serverTimestamp, query, where, addDoc, deleteDoc,
} from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';

const ROOT = 'dayBooks';
const BATCH = 400;                 // Firestore allows 500 writes a batch
export const MAX_LESSON_BYTES = 90000;

export function init(){ initPortal('teacher'); }

export function currentTeacher(){
  const s = getSession();
  if (!s || s.role !== 'teacher' || !s.profile) return null;
  const code = s.profile.teacherCode || s.profile.code;
  return code ? { code, name: s.profile.teacherName || '', school: s.profile.school || '' } : null;
}

/** Fires once Firebase restores (or fails to restore) a session, and on every change after. */
/* cb(teacher, hasUser). Firebase can report the new user a moment before the
   portal client has cached the profile, so a signed-in user with no profile yet
   arrives as (null, true): the page ignores that and waits for signIn() to finish. */
export function onCloudAuth(cb){ return onAuth(user => cb(user ? currentTeacher() : null, !!user)); }

export async function signIn(code, pin){
  const clean = normaliseCode(code);
  if (!clean) return { ok:false, error:'Enter your teacher code.' };
  const res = await loginTeacher(clean, pin);
  if (!res.ok) return { ok:false, error: res.error || 'Could not sign in.', needsPin: /pin/i.test(res.error || '') };
  return { ok:true, teacher: currentTeacher() };
}

export async function signOut(){ await logout(); }

const lessonId = key => String(key).replace('|', '_');

/** The whole day book from the account. exists:false = this teacher has never saved one. */
export async function pull(code){
  try {
    const db = getDb();
    const main = await getDoc(doc(db, ROOT, code));
    if (!main.exists()) return { ok:true, exists:false };
    /* Raw JSON strings come back, so the page can compare them with what it holds. */
    const settings = String(main.data().settingsJson || '{}');
    const snap = await getDocs(collection(db, ROOT, code, 'lessons'));
    const lessons = {};
    snap.forEach(d => { const v = d.data() || {}; if (v.key && typeof v.json === 'string') lessons[v.key] = v.json; });
    return { ok:true, exists:true, settings, lessons };
  } catch (err) { return { ok:false, error: friendly(err) }; }
}

/**
 * Write a set of changes. ops = { settings: string|null, put: {key: jsonString}, del: [key] }.
 * The settings document goes in the FIRST batch, so the day book exists as soon as
 * anything of it does. Batches commit in order; a failure part-way leaves the
 * earlier batches saved, and the caller simply retries the whole diff later.
 */
export async function push(code, ops){
  try {
    const db = getDb();
    const writes = [];
    if (ops.settings != null) writes.push(b => b.set(doc(db, ROOT, code), { teacherCode: code, version: 1, settingsJson: ops.settings, updatedAt: serverTimestamp() }));
    Object.keys(ops.put || {}).forEach(k => {
      const json = ops.put[k];
      writes.push(b => b.set(doc(db, ROOT, code, 'lessons', lessonId(k)), { key: k, json, updatedAt: serverTimestamp() }));
    });
    (ops.del || []).forEach(k => writes.push(b => b.delete(doc(db, ROOT, code, 'lessons', lessonId(k)))));
    for (let i = 0; i < writes.length; i += BATCH){
      const b = writeBatch(db);
      writes.slice(i, i + BATCH).forEach(w => w(b));
      await b.commit();
    }
    return { ok:true, count: writes.length };
  } catch (err) { return { ok:false, error: friendly(err) }; }
}

/* ===========================================================================
   THE TEACHER PLATFORM'S CLASSES, STUDENTS AND ONLINE TASKS (2026-12-01)
   Read with the same teacher claim the platform uses (no rules change): a teacher
   reads only their own students, classes, tasks and results. Tasks are set with the
   platform's own createDashboardTask callable, so a task set here is identical to
   one set there. Nothing here is stored in the day book.
   =========================================================================== */
const normPath = u => { try { return decodeURIComponent(new URL(u, location.origin).pathname).replace(/\/index\.html$/i, '/').toLowerCase(); } catch (e) { return String(u || '').split(/[?#]/)[0].toLowerCase(); } };
const UP = s => String(s || '').trim().toUpperCase();

/** The registry quiz a site URL launches, or null (not a quiz the platform can set). */
export function quizFor(url){
  const want = normPath(url);
  const t = getEnabledTools().find(x => x.category === 'Quiz' && x.launchUrl && normPath(x.launchUrl) === want);
  return t ? { toolId: t.toolId, title: t.title, launchUrl: t.launchUrl, tool: t.achievementToolName || '' } : null;
}

/** Classes (as the platform names them, upper case) with their active students. */
export async function platformClasses(code){
  try {
    const db = getDb();
    const sSnap = await getDocs(query(collection(db, 'students'), where('teacherCode', '==', code)));
    const byName = new Map();
    const add = n => { const N = UP(n); if (N && !byName.has(N)) byName.set(N, { name: N, students: [] }); return byName.get(N); };
    try {
      const cSnap = await getDocs(query(collection(db, 'classes'), where('teacherCode', '==', code)));
      cSnap.forEach(d => { const v = d.data() || {}; if (v.active !== false) add(v.name); });
    } catch (e) { /* classes collection optional, as in the platform */ }
    sSnap.forEach(d => {
      const v = d.data() || {}; if (v.active === false || !v.className) return;
      const name = v.name || [v.firstName, v.surname].filter(Boolean).join(' ') || v.studentName || '';
      add(v.className).students.push({ code: v.studentCode || d.id, name: String(name).trim() || (v.studentCode || d.id) });
    });
    const classes = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
    classes.forEach(c => c.students.sort((a, b) => a.name.localeCompare(b.name)));
    return { ok: true, classes };
  } catch (err) { return { ok: false, error: friendly(err) }; }
}

/** The teacher's active online tasks. */
export async function dashTasks(code){
  try {
    const snap = await getDocs(query(collection(getDb(), 'dashboardAssignments'), where('teacherCode', '==', code)));
    const rows = [];
    snap.forEach(d => { const v = d.data() || {}; if (v.active !== false) rows.push({ id: d.id, ...v, className: UP(v.className) }); });
    return { ok: true, tasks: rows };
  } catch (err) { return { ok: false, error: friendly(err) }; }
}

/** Students in the task's class who have done it, by the platform's own rule (recordFitsTask). */
export async function taskDone(code, task){
  try {
    const q = quizFor(task.launchUrl) || {};
    const cons = [where('teacherCode', '==', code)];
    if (q.tool) cons.push(where('tool', '==', q.tool));
    const snap = await getDocs(query(collection(getDb(), 'achievements'), ...cons));
    const done = new Set(); const cls = UP(task.className);
    snap.forEach(d => { const r = normaliseAchievement({ id: d.id, ...d.data() }); if (cls && UP(r.className) !== cls) return; if (recordFitsTask(r, task)) done.add(r.studentCode || r.studentName); });
    return { ok: true, done: [...done] };
  } catch (err) { return { ok: false, error: friendly(err) }; }
}

/** Set one quiz as an online task for a platform class. dueAt = millis or null. */
// showAt (2026-12-03): when students first see it (a future lesson's start); null = now.
export async function setTask(className, quiz, dueAt, showAt){
  try {
    const res = await createDashboardTask({ className: UP(className), quizzes: [{ toolId: quiz.toolId, title: quiz.title, launchUrl: quiz.launchUrl }], dueAt: dueAt || null, ...(showAt ? { showAt } : {}) });
    return { ok: true, created: (res && res.created) || [] };
  } catch (err) { return { ok: false, error: (err && err.message) || 'Could not set the task.' }; }
}

/* ===========================================================================
   FOR OTHER PAGES (2026-12-01): "Add to lesson" on the homepage and Resources by Stage.
   They read the day book (settings + the lessons in a date window) and never
   write lessons. What they add goes into an INBOX the Day Book empties:
     dayBooks/{CODE}/inbox/{id}   { json, createdAt }   json = { op, key, cid, items, at, from }
       op 'add'    → items into lesson `key` (or class `cid`'s ideas if key is '')
       op 'remove' → items out of lesson `key` / the ideas (Undo)
   so an open Day Book tab, with edits of its own not yet saved, never loses
   either side. Applying is idempotent (urls are de-duplicated), so a Day Book
   that applies an item and fails to delete it does no harm next time.
   =========================================================================== */
export async function pullWindow(code, fromDate, toDate){
  try {
    const db = getDb();
    const main = await getDoc(doc(db, ROOT, code));
    if (!main.exists()) return { ok: true, exists: false };
    const snap = await getDocs(query(collection(db, ROOT, code, 'lessons'), where('key', '>=', fromDate), where('key', '<=', toDate + '|99')));
    const lessons = {};
    snap.forEach(d => { const v = d.data() || {}; if (v.key && typeof v.json === 'string') lessons[v.key] = v.json; });
    return { ok: true, exists: true, settings: String(main.data().settingsJson || '{}'), lessons };
  } catch (err) { return { ok: false, error: friendly(err) }; }
}
export async function inboxAdd(code, item){
  try {
    const ref = await addDoc(collection(getDb(), ROOT, code, 'inbox'), { json: JSON.stringify(item), createdAt: serverTimestamp() });
    return { ok: true, id: ref.id };
  } catch (err) { return { ok: false, error: friendly(err) }; }
}
export async function inboxDrop(code, id){
  try { await deleteDoc(doc(getDb(), ROOT, code, 'inbox', id)); return { ok: true }; }
  catch (err) { return { ok: false, error: friendly(err) }; }
}
export async function inboxTake(code){
  try {
    const snap = await getDocs(collection(getDb(), ROOT, code, 'inbox'));
    const items = [];
    snap.forEach(d => { try { const v = JSON.parse((d.data() || {}).json || 'null'); if (v) items.push(Object.assign({ id: d.id }, v)); } catch (e) {} });
    items.sort((a, b) => (a.at || 0) - (b.at || 0));
    return { ok: true, items };
  } catch (err) { return { ok: false, error: friendly(err) }; }
}
export async function inboxClear(code, ids){
  try {
    const db = getDb();
    for (let i = 0; i < ids.length; i += BATCH){ const b = writeBatch(db); ids.slice(i, i + BATCH).forEach(id => b.delete(doc(db, ROOT, code, 'inbox', id))); await b.commit(); }
    return { ok: true };
  } catch (err) { return { ok: false, error: friendly(err) }; }
}

function friendly(err){
  const m = String((err && (err.code || err.message)) || err || '');
  if (/permission|insufficient/i.test(m)) return 'Your account cannot save the day book yet: the Firestore rules may need updating.';
  if (/unavailable|network|offline|deadline/i.test(m)) return 'No connection to your account. Your day book is still saved on this computer.';
  if (/invalid-argument|invalid data|not supported/i.test(m)) return 'Part of your day book could not be saved to your account. It is still saved on this computer.';
  return 'Could not reach your account. Your day book is still saved on this computer.';
}
