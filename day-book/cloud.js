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
  initPortal, loginTeacher, logout, getDb, getSession, normaliseCode, onAuth,
} from '../portal/shared/codeExchangeClient.js?v=ca0c5c39';

/* Same SDK version as portal/shared/firebaseConfig.js — keep them in step. */
import {
  doc, getDoc, collection, getDocs, writeBatch, serverTimestamp,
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

function friendly(err){
  const m = String((err && (err.code || err.message)) || err || '');
  if (/permission|insufficient/i.test(m)) return 'Your account cannot save the day book yet: the Firestore rules may need updating.';
  if (/unavailable|network|offline|deadline/i.test(m)) return 'No connection to your account. Your day book is still saved on this computer.';
  if (/invalid-argument|invalid data|not supported/i.test(m)) return 'Part of your day book could not be saved to your account. It is still saved on this computer.';
  return 'Could not reach your account. Your day book is still saved on this computer.';
}
