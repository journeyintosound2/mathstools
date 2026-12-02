// Stand-in firebase-firestore reading the harness's in-memory store (no rules: tests check UI).
async function api(b){ const r=await fetch("/api",{method:"POST",body:JSON.stringify(b)}); return r.json(); }
const rev = (v) => { if(v && typeof v==="object" && "__ts" in v){ const ms=v.__ts; return { toMillis:()=>ms, seconds:Math.floor(ms/1000), toDate:()=>new Date(ms) }; } if(Array.isArray(v)) return v.map(rev); if(v && typeof v==="object"){ const o={}; for(const k in v) o[k]=rev(v[k]); return o; } return v; };
export function getFirestore(app){ return { app }; }
export function collection(db, name){ return { col: name }; }
export function where(f, op, v){ return { f, op, v }; }
export function orderBy(){ return null; } export function limit(){ return null; }
export function query(c, ...w){ return { col: c.col, filters: w.filter(x=>x && x.f).map(x=>[x.f,x.op,x.v]) }; }
export async function getDocs(q){ const r=await api({op:"query", col:q.col, filters:q.filters||[]}); const docs=r.docs.map(d=>({ id:d.id, data:()=>rev(d.data), exists:()=>true })); return { docs, size:docs.length, empty:!docs.length, forEach:(f)=>docs.forEach(f) }; }
export function doc(db, col, id){ return { col, id }; }
export async function getDoc(ref){ const r=await api({op:"get", col:ref.col, id:ref.id}); return { id:ref.id, exists:()=>r.exists, data:()=>rev(r.data) }; }
export async function setDoc(){ } export async function updateDoc(){ } export async function deleteDoc(){ } export async function addDoc(){ return { id:"x" }; }
export function writeBatch(){ return { set(){}, update(){}, delete(){}, async commit(){} }; }
export function serverTimestamp(){ return null; } export function deleteField(){ return null; } export function increment(n){ return n; } export function arrayUnion(...a){ return a; }
export function onSnapshot(){ return ()=>{}; } export function documentId(){ return "__name__"; } export async function runTransaction(){ }
export const Timestamp = { now:()=>({ toMillis:()=>Date.now() }), fromMillis:(m)=>({ toMillis:()=>m }) };
