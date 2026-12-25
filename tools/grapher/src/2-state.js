/* ============================================================================
   What is on the page.  S is the save, the undo step and the shared link, all in one:
     r rows  { i id, t "e" equation · "t" table · "n" note, s text, c colour, h hidden, o options }
     w the window { x, y centre, a, b half the width and height it must show, q same scale both ways }
     a the axes { xn, yn names, xs, ys steps (0 = by itself), f fractions, z text size, g grid, b shade only where every inequality is true }
     k a "Make this graph" task { t targets, i which one, d done, n title }
   ============================================================================ */
GR.logs(true);
const $ = id => document.getElementById(id), HTML = document.documentElement, EMBED = new URLSearchParams(location.search).has("embed"), KEY = "mmt.grapher.v1" + (EMBED ? ".dock" : ""), { Q, val, esc } = GR, MINUS = GR.MIN;
const COL = ["#2563eb", "#dc2626", "#0f766e", "#7c3aed", "#db2777", "#0f172a"], CNAME = ["Blue", "Red", "Teal", "Purple", "Pink", "Black"], STEPC = "#c2410c", GREEN = "#15803d", TCOL = "#475569";
const HOME = () => ({ x:0, y:0, a:10, b:10, q:1 }), AXES = () => ({ xn:"x", yn:"y", xs:0, ys:0, f:0, z:1, g:1, b:0 });
let uid = 1, S = null, sel = 0, env = {}, PT = {}, FN = {}, R = {}, probe = null;
const row = (t, s, o, c) => ({ i:uid++, t, s:s || "", c:c == null ? nextCol() : c, h:0, o:o || {} });
function nextCol(){ const u = S ? S.r.filter(r => r.t !== "n" && !(R[r.i] && R[r.i].k === "num")).map(r => r.c) : []; for(let k = 0; k < 5; k++) if(!u.includes(k)) return k; return u.length % 5; }
const blank = () => ({ r:[], w:HOME(), a:AXES(), k:null }), get = i => S.r.find(r => r.i === i), qtx = q => GR.txt(q), qOf = s => { const r = GR.read(String(s == null ? "" : s), env, null, FN); return r.k === "val" && r.q ? r.q : r.k === "val" ? GR.near(r.v, 1e6) : null; };

/* everything the rows say, worked out again */
function ev(){
  geo(); env = {}; PT = {}; FN = {}; R = {}; const E = S.r.filter(r => r.t === "e");
  /* f(x) = … on one row can be used on any other: y = f(x) + 2, y = f(x − 3), (2, f(2)) */
  E.forEach(r => { const d = GR.defOf(r.s); if(d){ if(FN[d.n]) R[r.i] = { k:"bad", err:`${d.n}(x) is already used in another row.` }; else FN[d.n] = d.a; } });
  E.forEach(r => { if(R[r.i]) return; const z = GR.read(r.s, null, null, FN); if(z.k === "num"){ if(FN[z.n]){ R[r.i] = { k:"bad", err:`${z.n} is already a function in another row.` }; return; } if(env[z.n]) R[r.i] = { k:"bad", err:`${z.n} is already set in another row.` }; else { env[z.n] = z.q; R[r.i] = z; } } });
  E.forEach(r => { if(R[r.i]) return; const z = GR.read(r.s, env, null, FN); if(z.k === "pt" && z.name){ if(FN[z.name]) R[r.i] = { k:"bad", err:`${z.name} is already a function in another row.` }; else if(PT[z.name]) R[r.i] = { k:"bad", err:`${z.name} is already used for another point.` }; else PT[z.name] = z; } });
  E.forEach(r => { if(!R[r.i]) R[r.i] = GR.read(r.s, env, PT, FN); });
  S.r.forEach(r => { if(r.t === "t") R[r.i] = { k:"tab", p:(r.o.d || []).map(d => { const x = qOf(d[0]), y = qOf(d[1]); return x && y ? { x:val(x), y:val(y), qx:x, qy:y } : null; }) }; if(r.t === "n") R[r.i] = { k:"note" }; });
}
/* the exact line through two points, if both are exact */
const through = (a, b) => { if(!a.qx || !a.qy || !b.qx || !b.qy) return null; const dx = GR.sub(b.qx, a.qx), dy = GR.sub(b.qy, a.qy); if(GR.isZ(dx)) return GR.isZ(dy) ? null : { t:"line", up:true, k:a.qx }; const m = GR.div(dy, dx); return { t:"line", m, c:GR.sub(a.qy, GR.mul(m, a.qx)) }; };
/* the graphs that can be read, crossed and matched */
function graphs(){ const L = []; S.r.forEach(r => { if(r.h) return; const z = R[r.i]; if(z.k === "graph"){ const cut = z.g.t !== "circ", lo = cut && r.o.lo ? qOf(r.o.lo) : null, hi = cut && r.o.hi ? qOf(r.o.hi) : null; L.push({ i:r.i, g:z.g, c:r.c, r, lo:lo ? val(lo) : -Infinity, hi:hi ? val(hi) : Infinity }); } else if(z.k === "reg") z.H.forEach((h, j) => L.push({ i:r.i, g:h.g, c:r.c, r, lo:-Infinity, hi:Infinity, reg:1, j, open:h.open })); else if(z.k === "seg" && r.o.ln){ const g = through(z.a, z.b); if(g) L.push({ i:r.i, g, c:r.c, r, lo:-Infinity, hi:Infinity }); } }); return L; }

/* ---------- save, undo ---------- */
let past = [], next = [], last = "", lastK = "", lastT = 0;
const pack = () => JSON.stringify(S);
function saved(key){ const j = pack(); if(j === last) return; const t = Date.now(); if(!(key && key === lastK && t - lastT < 1500)){ past.push(last); if(past.length > 120) past.shift(); } next = []; last = j; lastK = key || ""; lastT = t; keep(); buttons(); }
function keep(){ try { localStorage.setItem(KEY, last); } catch(e){} }
function step(from, to){ if(!from.length) return; to.push(last); last = from.pop(); S = clean(JSON.parse(last)); lastK = ""; keep(); if(!get(sel)) sel = 0; probe = null; stopPlay(); all(); }
const undo = () => step(past, next), redo = () => step(next, past);
function buttons(){ $("undoBtn").disabled = !past.length; $("redoBtn").disabled = !next.length; }

/* anything from a link or the save is checked: lengths, numbers, known options only */
function clean(o){
  const Z = blank(), T = (s, n) => typeof s === "string" ? s.slice(0, n) : "", N = (v, a, b, d) => typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, v)) : d, B = v => v ? 1 : 0;
  if(!o || typeof o !== "object") return Z;
  if(Array.isArray(o.r)) Z.r = o.r.slice(0, 40).filter(r => r && ["e", "t", "n"].includes(r.t)).map(r => { const p = r.o && typeof r.o === "object" ? r.o : {}, q = {}; ["in", "vx", "zk", "mv", "lb", "da", "nc", "rr", "md", "ln", "le", "j"].forEach(k => { if(p[k]) q[k] = 1; }); ["lo", "hi"].forEach(k => { if(p[k]) q[k] = T(String(p[k]), 20); });
    if(p.tb && typeof p.tb === "object") q.tb = { f:T(String(p.tb.f), 12), s:T(String(p.tb.s), 12), n:Math.round(N(p.tb.n, 2, 30, 6)), m:["+", "++", "×", ""].includes(p.tb.m) ? p.tb.m : "+", ...(p.tb.g ? { g:1 } : {}) }; if(p.tr && typeof p.tr === "object") q.tr = { x:T(String(p.tr.x), 20), r:T(String(p.tr.r), 20) }; if(p.sl && typeof p.sl === "object") q.sl = { lo:T(String(p.sl.lo), 12), hi:T(String(p.sl.hi), 12), st:T(String(p.sl.st), 12) };
    if(r.t === "t"){ q.d = (Array.isArray(p.d) ? p.d : []).slice(0, 200).map(d => [T(String(d && d[0] != null ? d[0] : ""), 20), T(String(d && d[1] != null ? d[1] : ""), 20)]); if(["+", "++", "×"].includes(p.m)) q.m = p.m; }
    const i = Math.round(N(r.i, 1, 1e9, 0)) || uid; uid = Math.max(uid, i + 1); return { i, t:r.t, s:T(r.s, r.t === "n" ? 600 : 200), c:Math.round(N(r.c, 0, 5, 0)), h:B(r.h), o:q }; });
  { const u = new Set(); Z.r.forEach(r => { while(u.has(r.i)) r.i = uid++; u.add(r.i); }); }
  if(o.w && typeof o.w === "object") Z.w = { x:N(o.w.x, -1e9, 1e9, 0), y:N(o.w.y, -1e9, 1e9, 0), a:N(o.w.a, 1e-6, 1e9, 10), b:N(o.w.b, 1e-6, 1e9, 10), q:o.w.q === 0 ? 0 : 1 };
  if(o.a && typeof o.a === "object") Z.a = { xn:T(o.a.xn, 40), yn:T(o.a.yn, 40), xs:N(o.a.xs, 0, 1e9, 0), ys:N(o.a.ys, 0, 1e9, 0), f:B(o.a.f), z:N(o.a.z, 1, 2, 1), g:o.a.g === 0 ? 0 : 1, b:B(o.a.b) };
  if(o.k && Array.isArray(o.k.t) && o.k.t.length){ const t = o.k.t.slice(0, 20).map(s => T(s, 200)).filter(s => GR.read(s).k === "graph"); if(t.length) Z.k = { t, i:Math.round(N(o.k.i, 0, t.length - 1, 0)), d:t.map((x, i) => Array.isArray(o.k.d) ? Math.round(N(o.k.d[i], 0, 2, 0)) : 0), n:T(o.k.n, 80) }; }
  return Z;
}
/* the link: only what differs from an empty page, then letters that fit in an address */
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
const back = s => [...s].reverse().join("");
function toLink(o){
  const A = AXES(), a = {}; Object.keys(A).forEach(k => { if(o.a[k] !== A[k]) a[k] = o.a[k]; }); const n = v => +v.toPrecision(6), m = { v:1 };
  if(o.r.length) m.r = o.r.map(r => { const z = [r.t, r.s, r.c, r.h]; if(Object.keys(r.o).length) z.push(r.o); return z; }); if(JSON.stringify(o.w) !== JSON.stringify(HOME())) m.w = [n(o.w.x), n(o.w.y), n(o.w.a), n(o.w.b), o.w.q]; if(Object.keys(a).length) m.a = a; if(o.k) m.k = { t:o.k.t.map(back), n:o.k.n || undefined };
  return b64(JSON.stringify(m));
}
function fromLink(h){ try { if(h.length > 20000) return null; const m = JSON.parse(un64(h)); if(!m || typeof m !== "object") return null; return clean({ r:(Array.isArray(m.r) ? m.r : []).map(z => Array.isArray(z) ? { t:z[0], s:z[1], c:z[2], h:z[3], o:z[4] } : null), w:Array.isArray(m.w) ? { x:m.w[0], y:m.w[1], a:m.w[2], b:m.w[3], q:m.w[4] } : null, a:m.a && { ...AXES(), ...m.a }, k:m.k && { t:(Array.isArray(m.k.t) ? m.k.t : []).map(s => back(String(s))), n:m.k.n } }); } catch(e){ return null; } }
