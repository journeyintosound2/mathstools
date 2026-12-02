// Stand-in firebase-functions: every callable runs the REAL function in the harness, as the signed-in user.
export function getFunctions(app){ return { app }; }
export function httpsCallable(fns, name){
  return async (data) => {
    const user = window.__authOf ? window.__authOf(fns.app.name) : null;
    const auth = user ? { uid:user.uid, token:user.claims } : null;
    const r = await (await fetch("/api",{method:"POST",body:JSON.stringify({op:"call", name, data, auth})})).json();
    if(r.error){ const e=new Error(r.error.message); e.code=r.error.code; throw e; }
    return { data: r.data };
  };
}
