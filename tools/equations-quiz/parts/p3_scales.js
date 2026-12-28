/* =====================================================================
   SCALES TO WORK WITH. The pans hold bags and tiles that can be dragged:
   off a pan, onto the other one, or a 1 onto a −1 (a zero pair). The
   buttons do the same thing to both pans. The working is written beside
   it, a line for every move that is fair to both sides.
     s.P  { l, r }, each { b bags, q one bag that is 1/q full, u 1s, m −1 tiles }
   Drawn by the tool’s own scales (balS), so it looks and moves the same.
   ===================================================================== */
const { mkL, mvL, bestMv, nMv, optM, wrongL, solX, sT, lT, lE, lH, sdT, nT, nH, vS, flat, cT, mvT, mvH, solved, eq0 } = KL;
/* how big the picture is. On a phone the pans are closer together, so that a tile is big enough for a finger */
const DIMS = { w:[600, 290, 14.4], n:[408, 316, 14.4], p:[500, 256, 14.2] }, dimNow = () => window.innerWidth <= 700 ? "n" : "w"; let [SCW, SCH, SCU] = DIMS.w; const useD = k => { [SCW, SCH, SCU] = DIMS[k]; };
const SDN = { l:"left", r:"right" }, cp = o => JSON.parse(JSON.stringify(o));
const panOf = t => { const p = readX(t), x = p.a, k = x > 0 && x < 1 ? Math.round(1 / x) : 0; return { b:k ? 0 : Math.round(x), q:k, u:Math.max(0, p.b), m:Math.max(0, -p.b) }; };
const wP = (p, v) => (p.b + (p.q ? 1 / p.q : 0)) * v + p.u - p.m, pairP = p => Math.min(p.u, p.m), tidyP = P => !pairP(P.l) && !pairP(P.r);
const tP = p => { const L = []; if(p.b) L.push(p.b === 1 ? "x" : `${p.b}x`); if(p.q) L.push(`x/${p.q}`); let s = L.join(" + "); if(p.m) s += s ? ` - ${p.m}` : `-${p.m}`; if(p.u) s += s ? ` + ${p.u}` : `${p.u}`; return s || "0"; };
const lsP = p => [].concat(p.b ? [{ x:p.b, n:0 }] : [], p.q ? [{ x:1, n:0, p:p.q }] : [], p.u ? [{ x:0, n:p.u }] : [], p.m ? [{ x:0, n:-p.m }] : []);
const stP = (s, P, o) => { const d = r6(wP(P.l, s.v) - wP(P.r, s.v)); return Object.assign({ m:"bal", l:tP(P.l), r:tP(P.r), pl:lsP(P.l), pr:lsP(P.r), x:null, lock:false, sty:"blocks", let:"x", dif:d, even:d === 0, tot:false, mn:true }, o || {}); };
const endP = (s, P) => { const one = (a, c) => a.b === 1 && !a.q && !a.u && !a.m && !c.b && !c.q && !pairP(c); return (one(P.l, P.r) || one(P.r, P.l)) && near(wP(P.l, s.v), wP(P.r, s.v)); };
const SCQ = (o, z) => { const it = BDQ(o, Object.assign({ mode:"scale", vals:[""], fields:[Fr_(z.v, [], { al:"What x is" })] }, z)), s = it.steps[0], [l, r] = QEQ(z.eq); s.P0 = { l:panOf(l), r:panOf(r) }; s.P = cp(s.P0); s.H = []; s.W = [[l, r, ""]]; s.A = null; s.vals = [""]; it.sig = z.eq; it.key = z.key || ""; return it; };

/* ---------- drawn with the tool’s engine: the picture, and where every piece is ---------- */
let scPcs = null;
function scDraw(A, B, t, ghost, puff){
  const G = KL.G, keep = Object.assign({}, G), S = KL.S, sk = { q:S.q, R:S.R }; let h = "", pcs = null;
  Object.assign(G, { W:SCW, H:SCH, u:SCU, wide:false, card:false, e:1, pcs:null, hd:null }); if(!S.q) S.q = { sty:"blocks", s:"x = 1", tab:1, l:"sweet" };
  try{ const sp = []; KL.balS(sp, { x:4, y:2, w:SCW - 8, h:SCH - 6 }, A, B, t, {}); if(ghost) KL.tileS(sp, ghost.k, ghost.x, ghost.y, ghost.w, 1, true); KL.setChips(sp); const L = [[], [], [], [], []]; KL.declutter(sp).forEach(z => { const r = KL.renderSprite(z); if(r) L[clamp(z.z == null ? 1 : z.z, 0, 4)].push(r); }); h = L.map(a => a.join("")).join(""); pcs = G.pcs; }
  catch(e){ if(window.__EQQ_DEBUG__) console.error(e); }
  Object.keys(G).forEach(k => { if(!(k in keep)) delete G[k]; }); Object.assign(G, keep); Object.assign(S, sk); picDirty = true;
  if(puff && puff.t < 1) h += `<circle cx="${f1n(puff.x)}" cy="${f1n(puff.y)}" r="${f1n(10 + 22 * puff.t)}" fill="none" stroke="#0f766e" stroke-width="${f1n(4 * (1 - puff.t) + .3)}" opacity="${(1 - puff.t).toFixed(2)}"/>`; if(pcs) scPcs = pcs; return h;
}

/* ---------- the working: a line for every fair move, and what the scales say now ---------- */
const sameL = (a, b) => plainM(exH0(a[0])) === plainM(exH0(b[0])) && plainM(exH0(a[1])) === plainM(exH0(b[1]));
function wrote(s, mv){      // mv = [op, n] as it was made on both pans, or null for something done by hand
  const P = s.P, W = s.W, last = W[W.length - 1], now = [tP(P.l), tP(P.r), ""]; if(!near(wP(P.l, s.v), wP(P.r, s.v)) || !tidyP(P)) return;
  const F = t => readX(t), a = [F(last[0]), F(last[1])], b = [F(now[0]), F(now[1])], db = r6(b[0].b - a[0].b), da = r6(b[0].a - a[0].a), addy = near(db, r6(b[1].b - a[1].b)) && near(da, r6(b[1].a - a[1].a)); let m = "", k = null;
  if(sameL(last, now)) return;
  if(mv && (mv[0] === "/" || mv[0] === "*")) k = mv; else if(addy && !da) k = [db < 0 ? "-" : "+", absI(db)]; else if(addy && !db) k = ["x", da]; if(!k){ if(mv) return; k = da ? ["x", da, "and", db] : ["?", 0]; }
  const pv = W.length > 1 ? s.K[s.K.length - 1] : null; if(pv && k[0] !== "/" && k[0] !== "*" && (pv[0] === "+" || pv[0] === "-") && (k[0] === "+" || k[0] === "-")){      // − 1 and − 1 are − 2
    const t = (pv[0] === "+" ? pv[1] : -pv[1]) + (k[0] === "+" ? k[1] : -k[1]); W.pop(); s.K.pop(); const base = W[W.length - 1]; if(!t){ base[2] = ""; if(!sameL(base, now)) W.push(now); return; } k = [t < 0 ? "-" : "+", absI(t)]; base[2] = mvH(k); W.push(now); s.K.push(k); return; }
  if(pv && k[0] === "x" && pv[0] === "x" && k.length < 3 && pv.length < 3){ const t = r6(pv[1] + k[1]); W.pop(); s.K.pop(); const base = W[W.length - 1]; if(!t){ base[2] = ""; return; } k = ["x", t]; base[2] = mvH(k); W.push(now); s.K.push(k); return; }
  last[2] = k.length > 2 ? `${mvH(["x", k[1]])} ${mvH([k[3] < 0 ? "-" : "+", absI(k[3])])}` : k[0] === "?" ? "by hand" : mvH(k); W.push(now); s.K.push(k);
}
const lineOfP = s => { const d = r6(wP(s.P.l, s.v) - wP(s.P.r, s.v)), W = s.W, now = [tP(s.P.l), tP(s.P.r)], open = !sameL(W[W.length - 1], now); return { d, now, open }; };
/* once it is over, the finished working stands beside the scales: their own if they got there on the scales, or the shortest way */
const solP = s => doneW(s) || (isDone(s) && !endP(s, s.P));
function scWork(s){
  const sol = solP(s), W = sol ? s.best : s.W, Z = lineOfP(s); let h = W.map((z, i) => `<span class="lL${!sol && i === W.length - 1 && !Z.open ? " on" : ""}">${exH0(z[0])}</span><span class="lE${!sol && i === W.length - 1 && !Z.open ? " on" : ""}">=</span><span class="lR${!sol && i === W.length - 1 && !Z.open ? " on" : ""}">${exH0(z[1])}</span>${z[2] ? `<span class="lL pw">${MV(z[2])}</span><i></i><span class="lR pw">${MV(z[2])}</span>` : ""}`).join("");
  if(!sol && Z.open){ const y = !Z.d; h += `<span class="lG"></span><span class="lL ${y ? "on" : "bd"}">${exH0(Z.now[0])}</span><span class="lE ${y ? "on" : "bd"}">${y ? "=" : "≠"}</span><span class="lR ${y ? "on" : "bd"}">${exH0(Z.now[1])}</span>`; } return `<div class="lnS">${h}</div>`;
}
/* what is said under the scales */
function scMsg(s){
  if(s.say) return s.say; const P = s.P, Z = lineOfP(s), pr = ["l", "r"].filter(k => pairP(P[k])); if(Z.d) return `<b class="tpB">Not level.</b> The ${Z.d > 0 ? "left" : "right"} side is ${nbH(`${vs(absI(Z.d))} more`)}. Now they aren’t the same amount.`;
  if(pr.length) return `Level. Now drag a 1 onto a −1: a zero pair makes 0, so it can go.`; if(endP(s, P)) return `<b class="okB">One bag by itself, and the scales are level.</b> Write what ${LX()} is.`; return s.H.length ? "Level: still the same on both sides." : s.P0.l.m || s.P0.r.m ? "Use a button for both pans. Drag a 1 onto a −1 to make 0." : "Use a button for both pans, or drag something off one pan.";
}
const OPN = { "-1":["-", 1], "+1":["+", 1], "-x":["x", -1], "/2":["/", 2], "/3":["/", 3], "/4":["/", 4], "/5":["/", 5], "*2":["*", 2], "*3":["*", 3], "*4":["*", 4] }, opH = k => k === "-1" ? `${MINUS} 1` : k === "+1" ? "+ 1" : k === "-x" ? `${MINUS} <i class="lv">x</i>` : k[0] === "/" ? `÷ ${k[1]}` : `× ${k[1]}`, opA = k => k === "-1" ? "Take a 1 off both pans" : k === "+1" ? "Put a 1 on both pans" : k === "-x" ? "Take a bag off both pans" : k[0] === "/" ? `Share both pans into ${k[1]} equal groups` : `Put ${k[1]} times as much on both pans`;
function scHTML(it, s){
  useD(s.dim = dimNow()); const done = isDone(s), sol = solP(s), P = sol ? s.end : s.P, st = stP(s, P), row = `<div class="eqLine scAns"><span class="ansW">${LX()} =</span> <input class="cell ans${s.marks ? s.marks[0] ? " right" : " wrong" : ""}" data-v="0" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${s.vals[0] == null ? "" : esc(s.vals[0])}"${done ? " readonly" : ""} aria-label="What x is"></div>`;
  return `<div class="plotQ scQ${done ? " done" : ""}"><div class="scT"><svg class="pcPic fqP scS" id="scS" viewBox="0 0 ${SCW} ${SCH}" role="group" aria-label="A pair of scales. Left: ${esc(plainM(exH0(tP(P.l))))}. Right: ${esc(plainM(exH0(tP(P.r))))}."><g id="scG">${scDraw(st, st, 1)}</g></svg><div class="scR"><div class="scW" id="scW" aria-label="The working">${scWork(s)}</div>${row}</div></div>${done ? "" : `<div class="scO"><div class="scB" role="group" aria-label="The same to both pans"><span class="scL">Both pans</span>${s.ops.map(k => `<button type="button" class="scK" data-op="${k}" title="${opA(k)}" aria-label="${opA(k)}">${opH(k)}</button>`).join("")}<span class="scX"></span><button type="button" class="plotX" id="scU"${s.H.length ? "" : " disabled"}>Undo</button><button type="button" class="plotX" id="scR"${s.H.length ? "" : " disabled"}>Start again</button><button type="button" class="plotX scZ" id="scZ"${tidyP(s.P) ? " hidden" : ""}>Take out a zero pair</button></div><div class="scM" id="scM" aria-live="polite">${scMsg(s)}</div></div>`}</div>`;
}
/* a move on both pans → the new pans and the pictures on the way, or { no: why it can’t be done } */
function scMove(s, k){
  const [op, n] = OPN[k], P = cp(s.P), bad = f => ["l", "r"].find(f); let c;
  if(k === "-1"){ if((c = bad(z => !P[z].u))) return { no:`There is no 1 to take off the ${SDN[c]} pan.` }; P.l.u--; P.r.u--; return { P }; }
  if(k === "+1"){ if((c = bad(z => P[z].u + P[z].m >= 24))) return { no:`There is no more room on the ${SDN[c]} pan.` }; P.l.u++; P.r.u++; return { P }; }
  if(k === "-x"){ if((c = bad(z => !P[z].b))) return { no:P[c].q ? `There is only part of a bag on the ${SDN[c]} pan.` : `There is no bag to take off the ${SDN[c]} pan.` }; if(P.l.b + P.r.b + (P.l.q ? 1 : 0) + (P.r.q ? 1 : 0) <= 2) return { no:`Then there would be no ${LX()} left to find.` }; P.l.b--; P.r.b--; return { P }; }
  if(!tidyP(P)) return { no:"Take out the zero pairs first." };
  if(op === "/"){
    if((c = bad(z => P[z].q))) return { no:`There is only part of a bag on the ${SDN[c]} pan. Try making it a whole one.` }; const one = z => z.b % n === 0 && z.u % n === 0 && z.m % n === 0; c = bad(z => !one(P[z])); if(c){ const p = P[c], what = p.b % n ? `${p.b === 1 ? "one bag" : `${wordN(p.b)} bags`}` : `${p.u ? pl1(p.u) : `${wordN(p.m)} −1 tiles`}`; return { no:`The ${SDN[c]} pan can’t be shared into ${wordN(n)} equal groups: ${what} ${(p.b % n ? p.b : p.u || p.m) === 1 ? "doesn’t" : "don’t"} divide by ${n}.` }; }
    const g = z => Array.from({ length:n }, () => ({ x:P[z].b / n, n:(P[z].u - P[z].m) / n, grp:true })).filter(q => q.x || q.n); const mid = stP(s, s.P, { pl:g("l"), pr:g("r") }), Q = { l:{ b:P.l.b / n, q:0, u:P.l.u / n, m:P.l.m / n }, r:{ b:P.r.b / n, q:0, u:P.r.u / n, m:P.r.m / n } }; return { P:Q, mid };
  }
  if((c = bad(z => (P[z].u + P[z].m) * n > 24 || P[z].b * n > 6))) return { no:"That would be too much for these scales." }; if((c = bad(z => P[z].q && P[z].q !== n))) return { no:`${cap(wordN(n))} of these parts don’t make a whole bag. How many would?` };
  const up = z => Object.assign({}, z, { b:z.b * n + (z.q ? 1 : 0), q:0, u:z.u * n, m:z.m * n }), g = z => { const p = P[z], L = []; for(let i = 0; i < n; i++) L.push(p.q ? { x:1, n:p.u - p.m, p:p.q, grp:true } : { x:p.b, n:p.u - p.m, grp:true }); return L.filter(q => q.x || q.n); }; return { P:{ l:up(P.l), r:up(P.r) }, mid:stP(s, s.P, { pl:g("l"), pr:g("r"), how:"copy" }), how:"join" };
}
const pl1 = n => `${vs(n)} ${n === 1 ? "tile" : "tiles"}`;
function bindSc(it, s){
  const svg = $("scS"), G1 = $("scG"); let D = null, an = null, raf1 = 0; s.K = s.K || [];
  const dim = s.dim;
  const words = () => { const g = $("scW"), m = $("scM"); if(g) g.innerHTML = scWork(s); if(m) m.innerHTML = scMsg(s); ["scU", "scR"].forEach(i => { const b = $(i); if(b) b.disabled = !s.H.length; }); const z = $("scZ"); if(z) z.hidden = tidyP(s.P); };
  const still = () => { useD(dim); G1.innerHTML = scDraw(stP(s, s.P), stP(s, s.P), 1); };
  /* from one picture to the next, one after another */
  const play = (seq, puff) => { cancelAnimationFrame(raf1); if(reduceMotion || document.hidden){ an = null; still(); words(); return; } an = { seq, i:0, t:0, last:performance.now(), puff }; const go = now => { if(!an || !document.contains(G1)) return; an.t += Math.min(60, now - an.last) / (an.seq[an.i][2] || 620); an.last = now; if(an.t >= 1){ if(++an.i >= an.seq.length){ an = null; still(); words(); return; } an.t = 0; an.puff = null; } useD(dim); const [A, B] = an.seq[an.i]; G1.innerHTML = scDraw(A, B, an.t, null, an.puff ? Object.assign({ t:an.t }, an.puff) : null); raf1 = requestAnimationFrame(go); }; raf1 = requestAnimationFrame(go); };
  const settleNow = () => { if(an){ cancelAnimationFrame(raf1); an = null; still(); words(); } };
  const push = () => { s.H.push(cp([s.P, s.W, s.K])); if(s.H.length > 60) s.H.shift(); s.marks = null; s.say = ""; const c = $("qCard").querySelector(".scAns input"); if(c) c.classList.remove("right", "wrong"); };
  const doOp = k => { settleNow(); const r = scMove(s, k); if(r.no){ s.say = `<span class="nSay">${r.no}</span>`; words(); return; } const A = stP(s, s.P); push(); s.P = r.P; wrote(s, OPN[k]); const B = stP(s, s.P); words(); play(r.mid ? [[A, r.mid, 720], [r.mid, Object.assign({}, B, { how:r.how || "" }), 760]] : [[A, B, 520]]); };
  const zero = (sd, at) => { if(!pairP(s.P[sd])) return; const p = s.P[sd], A0 = stP(s, s.P); push(); const om = at ? at.om : [`u${p.u - 1}`, `m${p.m - 1}`]; p.u--; p.m--; wrote(s, null); const B = stP(s, s.P), A = Object.assign({}, A0, { om:{ [sd]:om }, ren:true }); words(); play([[A, B, 460]], at && at.p); };
  const take = (sd, t, to) => { const A0 = stP(s, s.P), key = D0.k; push(); const f = { b:"b", q:"q", u:"u", m:"m" }[t]; s.P[sd][f]--; if(to) s.P[to][f]++; wrote(s, null); words(); play([[Object.assign({}, A0, { om:{ [sd]:[key] }, ren:true }), stP(s, s.P), 560]]); };
  let D0 = null; $("qCard").querySelectorAll("[data-op]").forEach(b => b.addEventListener("click", () => doOp(b.dataset.op)));
  const back = () => { settleNow(); const h = s.H.pop(); if(!h) return; const A = stP(s, s.P); [s.P, s.W, s.K] = h; s.say = ""; words(); play([[A, stP(s, s.P), 420]]); }; if($("scU")) $("scU").addEventListener("click", back);
  if($("scR")) $("scR").addEventListener("click", () => { settleNow(); if(!s.H.length) return; const A = stP(s, s.P); s.H = []; s.P = cp(s.P0); s.W = [QEQ(s.eq).concat("")]; s.K = []; s.say = ""; words(); play([[A, Object.assign(stP(s, s.P), { cut:true }), 520]]); }); if($("scZ")) $("scZ").addEventListener("click", () => { settleNow(); zero(["l", "r"].find(k => pairP(s.P[k]))); });
  /* hands */
  const at = e => { useD(dim); const r = svg.getBoundingClientRect(), z = Math.min(r.width / SCW, r.height / SCH); return [(e.clientX - r.left - (r.width - SCW * z) / 2) / z, (e.clientY - r.top - (r.height - SCH * z) / 2) / z, z]; };
  const pcAt = p => { let b = null, bd = 1e9; ["l", "r"].forEach(sd => { const Z = scPcs && scPcs[sd]; if(!Z) return; Z.P.forEach(q => { const cy = q.Y - q.h / 2, dx = Math.max(0, absI(p[0] - q.X) - q.w / 2), dy = Math.max(0, absI(p[1] - cy) - q.h / 2), d = Math.hypot(dx, dy) + Math.hypot(p[0] - q.X, p[1] - cy) * .02; if(d < bd){ bd = d; b = Object.assign({ sd }, q); } }); }); return bd < 12 / Math.max(.4, p[2] || 1) ? b : null; };
  const panAt = p => { for(const sd of ["l", "r"]){ const Z = D.Z[sd]; if(Z && Z.cx != null && absI(p[0] - Z.cx) < Z.w / 2 && p[1] > Z.y - Z.h && p[1] < Z.y + 34) return sd; } return ""; };
  const mateAt = () => { if(D.q.t !== "u" && D.q.t !== "m") return null; const t = D.q.t === "u" ? "m" : "u"; let b = null, bd = 1e9; D.Z[D.q.sd].P.filter(z => z.t === t).forEach(z => { const d = Math.hypot(z.X - D.at[0], z.Y - D.at[1]); if(d < bd){ bd = d; b = z; } }); return bd < Math.max(26, D.q.w * .95) ? b : null; };
  const held = () => { const o = stP(s, s.P, { om:{ [D.q.sd]:[D.q.k] } }), g = D.over; let h = scDraw(o, o, 1, { k:D.q, x:D.at[0], y:D.at[1], w:D.q.w }); if(g) h += `<rect x="${f1n(g.X - g.w / 2 - 3)}" y="${f1n(g.Y - g.h - 3)}" width="${f1n(g.w + 6)}" height="${f1n(g.h + 6)}" rx="8" fill="none" stroke="#0f766e" stroke-width="3.4"/>`; G1.innerHTML = h; };
  svg.addEventListener("pointerdown", e => { if(e.button || D) return; settleNow(); const p = at(e), q = pcAt(p); if(!q || q.t === "q"){ if(q){ s.say = `<span class="nSay">Part of a bag can’t come off by itself. Use a button.</span>`; words(); } return; } e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} D = { q, at:[q.X, q.Y], off:[q.X - p[0], q.Y - p[1]], p0:p, mv:0, Z:cp(scPcs), id:e.pointerId }; svg.classList.add("drag"); });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse"){ const q = an ? null : pcAt(p); svg.style.cursor = q && q.t !== "q" ? "grab" : ""; } return; } if(e.pointerId !== D.id) return; D.mv = Math.max(D.mv, Math.hypot(p[0] - D.p0[0], p[1] - D.p0[1])); if(D.mv < 5) return; D.at = [clamp(p[0] + D.off[0], 14, SCW - 14), clamp(p[1] + D.off[1], 20, SCH - 4)]; D.over = mateAt(); held(); });
  const up = e => { const d = D; if(!d || e && e.pointerId !== d.id) return; D = null; svg.classList.remove("drag"); D0 = d.q; const sd = d.q.sd;
    if(d.mv < 5){ still(); s.say = pairP(s.P[sd]) && (d.q.t === "u" || d.q.t === "m") ? `<span class="nSay">Drag ${d.q.t === "u" ? "the 1 onto a −1" : "the −1 onto a 1"}: together they make 0.</span>` : `<span class="nSay">Drag it off the pan to take it away.</span>`; words(); return; }
    if(d.over){ zero(sd, { om:[d.q.k, d.over.k], p:{ x:d.over.X, y:d.over.Y - d.over.h / 2 } }); return; } D = d; const to = panAt(d.at); D = null; if(to === sd){ still(); return; } if(d.q.t === "b" && !to && s.P.l.b + s.P.r.b + (s.P.l.q || s.P.r.q ? 1 : 0) === 1){ still(); s.say = `<span class="nSay">Then there would be no ${LX()} left to find.</span>`; words(); return; } if(to && s.P[to].u + s.P[to].m >= 24){ still(); return; } take(sd, d.q.t, to); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", e => { if(D && e.pointerId === D.id){ D = null; svg.classList.remove("drag"); still(); } });
  /* a finger that starts on a piece moves it; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && !an && pcAt(at(e.touches[0]))) e.preventDefault(); }, { passive:false });
}
function markSc(it, s){
  const P = s.P, lev = near(wP(P.l, s.v), wP(P.r, s.v)), end = endP(s, P); if(empty(s.vals[0])) return { invalid:end ? `One bag is by itself. Now write what ${LX()} is.` : `Get one bag by itself, with the scales level. Then write what ${LX()} is.` };
  const r = readNum(s.vals[0]); if(r.err) return { invalid:"Type a number, like 5." }; const ok = near(r.x, s.v);
  if(ok && end) return { ok:true, marks:[true] }; if(ok) return { nudge:`${XV(s.v)} is right. Now show it: get one bag by itself, with the scales level.` };
  if(!lev) return { ok:false, marks:[false], fix:`The scales aren’t level any more, so this isn’t the same equation. Do the same to both pans: press Undo, or put the other pan right too.` };
  const [l, q] = QEQ(s.eq), X = z => letE(z).size > 0, a = valE(l, r.x), b = valE(q, r.x), nice = [a, b, r.x].every(z => isInt(r6(z * 100))), put = !nice ? "" : X(l) && X(q) ? `When ${XV(r.x)}, one side is ${VN(a)} and the other is ${VN(b)}. ` : `When ${XV(r.x)}, ${EX(X(l) ? l : q)} is ${VN(X(l) ? a : b)}, and it should be ${VN(X(l) ? b : a)}. `;
  return { ok:false, marks:[false], fix:put + (end ? "One bag is by itself on the scales, so what it balances with is one bag." : s.H.length ? "Keep going on the scales until one bag is by itself." : `On the scales, start with ${MV(s.best[0][2])} on both pans.`) };
}
