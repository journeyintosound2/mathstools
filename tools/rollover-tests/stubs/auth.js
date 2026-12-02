// Stand-in firebase-auth: a user per app name, kept in localStorage so a reload stays signed in.
const K = (a) => "__fbuser:" + ((a && a.app && a.app.name) || "[DEFAULT]");
const subs = new Map();
export function getAuth(app){ const a = { app, get currentUser(){ try{ return JSON.parse(localStorage.getItem(K(a))||"null"); }catch(e){ return null; } } }; return a; }
export async function signInWithCustomToken(auth, tok){
  const m = /^tok:([^:]+:[^:]+):(.*)$/.exec(tok); const claims = JSON.parse(m[2]);
  const user = { uid: m[1], claims }; localStorage.setItem(K(auth), JSON.stringify(user));
  (subs.get(K(auth))||[]).forEach(cb=>cb(user)); return { user };
}
export async function signOut(auth){ localStorage.removeItem(K(auth)); (subs.get(K(auth))||[]).forEach(cb=>cb(null)); }
export function onAuthStateChanged(auth, cb){ const k=K(auth); if(!subs.has(k)) subs.set(k,[]); subs.get(k).push(cb); setTimeout(()=>cb(auth.currentUser), 0); return ()=>{}; }
window.__authOf = (app) => { try{ return JSON.parse(localStorage.getItem("__fbuser:"+app)||"null"); }catch(e){ return null; } };
