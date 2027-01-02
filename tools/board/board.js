/* ================= tools/board/board.js: a board to work on, and no Next (2 January 2027) =================
   Jeff, 2 January 2027: a tool opens on something that can be picked up, and the answer changes as it moves.
   A tool gives MMTBoard its tabs. Everything else is here: dragging (mouse, finger, pen, keys), the sentence whose numbers can
   be covered, the readings that are kept, things to try at four levels, and the side panel.
     MMTBoard({ store, hook, tabs:{ 1:T, 2:T, … }, so:{ q, a:[…] } })
   A tab T has its own state T.st (numbers, mostly) and:
     start(B)          puts up something new (it ends in B.to({…}) )
     sent(st, B)       the sentence: words, and tiles { id, v, c:"a|b|g|p", sub, sw:[words, f], na, warn }
     cov               { id:1 } always starts covered, { id:2 } starts covered at Medium and Spicy
     say(st, B)        the line under the sentence
     story(st, B)      a story across the top, if the page has a place for one (page.json: "story":1)
     draw(st, V, B)    { under, over, zones:[{ id, d, fill, stroke, w, o }], hands:[{ id, x, y, c, g, t }] }, all in px of the board
     grab(id, p, st, B) → anything to remember · drag(id, p, m, st, B) · drop(id, m, st, B) · nudge(id, dx, dy, st, B)
     keep              { title, cols:[[words, colour], …], row(st, B) → [values] or null, key(st) what has to stay the same, ask, n }
     tools(B)          rows of buttons [[{ t, tip, on, f, off }, …], …]
     own               { f:[{ k, l, min, max, step }], use(v, B) }
     goals             { sweet:[{ t, set, go, live, ok, y, half }], mild, med, spicy }: t and y are (st, B) → words; any way that works is right
     free, back(B)     what the card says about a new one or their own, { t, ok, y, half }; and how to put that one back again
   Nothing that is held is ever drawn again while it is held: only its place changes. */
function MMTBoard(C){
  const $ = id => document.getElementById(id), LV = ["sweet", "mild", "med", "spicy"], still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  const S = { tab:1, lv:"sweet", cov:{}, kept:{}, gi:0, met:"", tr:null, drag:null, covSet:"lv", on:{} }, V = { W:900, H:420, u:16 }, svg = $("board"), ptr = new Map();
  let sh = null, raf = 0, anim = null, last = { hands:[], zones:[] }, sSig = "", tSig = "", kSig = "", ready = false;
  const T = () => C.tabs[S.tab], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const B = { S, V, g:{}, on:S.on, get st(){ return T().st; }, get lv(){ return S.lv; }, get tab(){ return S.tab; }, step:o => o[S.lv], held:() => S.drag && S.drag.id };
  const goals = () => T().goals[S.lv], FREE = { t:() => "A new one, to work on any way you like. Keep what you find.", ok:() => false, y:() => "" }, goal = () => S.free ? T().free || FREE : goals()[S.gi];

  /* ---------- moving ---------- */
  /* everything in t glides there; what isn't a number is simply set */
  B.to = (t, ms, then) => {
    if(anim) anim.end(); const st = T().st, a = {}, b = {}; Object.keys(t).forEach(k => { if(typeof t[k] === "number" && typeof st[k] === "number" && isFinite(st[k])){ a[k] = st[k]; b[k] = t[k]; } else st[k] = t[k]; });
    const fin = () => { Object.assign(st, b); anim = null; if(then) then(); after(); render(); }; if(ms == null) ms = 420; if(still || ms <= 0 || !ready || !Object.keys(b).length) return fin();
    const A = { f:0, end:() => { cancelAnimationFrame(A.f); fin(); } }, t0 = performance.now(); anim = A;
    const go = now => { if(anim !== A) return; const u = clamp((now - t0) / ms, 0, 1); if(u >= 1) return fin(); const e = T().ease === "in" ? u * u * (3 - 2 * u) : 1 - Math.pow(1 - u, 3); Object.keys(b).forEach(k => { st[k] = a[k] + (b[k] - a[k]) * e; }); render(); A.f = requestAnimationFrame(go); }; A.f = requestAnimationFrame(go);
  };
  B.busy = () => !!anim; B.end = () => { if(anim) anim.end(); };
  function after(){ const g = goal(), st = T().st; if(!g || S.putting) return; if(g.live) g.live(st, B); if(!S.met && g.ok(st, B)) S.met = g.y(st, B); }
  B.after = () => { after(); render(); };
  B.cover = () => { const c = S.covSet === "lv" ? S.lv === "med" || S.lv === "spicy" : S.covSet === "on", o = T().cov || {}; S.cov = {}; Object.keys(o).forEach(k => { S.cov[k] = o[k] === 1 || o[k] === 2 && c; }); };
  B.show = (...k) => k.forEach(x => { S.cov[x] = false; }); B.hide = (...k) => k.forEach(x => { S.cov[x] = true; }); B.seen = k => !S.cov[k];
  B.trace = k => { S.tr = S.tr || {}; S.tr[k] = 1; return Object.keys(S.tr).length; }; B.traced = () => S.tr ? Object.keys(S.tr) : [];
  B.kept = () => S.kept[S.tab] || []; B.keptNow = () => { const K = T().keep; return K ? B.kept().filter(k => k.key === String(K.key ? K.key(T().st, B) : "")) : []; };
  /* one of the things to try; it is put up afresh if it has something of its own to put up */
  function startGoal(i){ S.free = false; S.gi = i; S.met = ""; S.tr = null; B.g = {}; const g = goal(), st = T().st; S.putting = true; if(g.set){ B.cover(); g.set(st, B); } if(g.go) g.go(st, B); S.putting = false; if(!anim) after(); render(); }
  function begin(){ S.putting = true; T().start(B); S.putting = false; }
  const nextGoal = () => startGoal(S.free && !S.was ? S.gi : (S.gi + 1) % goals().length);
  /* "New …" is always a different one. If the thing to try has a picture of its own, it is put aside, and the new one is the class's to work on */
  const nowSays = () => T().sent(T().st, B).map(x => x && x.v != null ? x.v : "").join("|");
  function setFree(was){ if(!S.free) S.was = was; S.free = true; S.met = ""; S.tr = null; S.snap = JSON.stringify(T().st); if(!anim) after(); render(); }
  function newQ(){ const was = S.met; S.met = ""; S.tr = null; if(!S.free && !goal().set){ B.g = {}; B.cover(); S.gi = 0; if(!goal().set) begin(); startGoal(0); return; } if(anim) anim.end(); const old = nowSays(); let n = 0; do { B.g = {}; B.cover(); begin(); if(anim) anim.end(); } while(nowSays() === old && ++n < 9); setFree(was); }
  function again(){ if(!S.free){ const g = goal(); S.met = ""; if(!g.set) begin(); startGoal(S.gi); return; } if(anim) anim.end(); S.met = ""; S.tr = null; B.cover(); Object.assign(T().st, JSON.parse(S.snap)); if(T().back) T().back(B); after(); render(); }
  function setTab(t){ if(anim) anim.end(); S.tab = t; S.gi = 0; B.g = {}; S.met = ""; S.tr = null; sSig = tSig = kSig = ""; saveS(); layout(); B.cover(); begin(); startGoal(0); }
  function setLv(l){ S.lv = l; S.gi = 0; B.g = {}; S.met = ""; S.tr = null; saveS(); B.cover(); begin(); startGoal(0); }
  const saveS = () => { try { localStorage.setItem(C.store, JSON.stringify({ tab:S.tab, lv:S.lv, covSet:S.covSet })); } catch(e){} };

  /* ---------- hands ---------- */
  const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * V.W / r.width, (e.clientY - r.top) * V.H / r.height]; };
  function down(e){
    if(e.button > 0 || S.drag) return; const el = e.target.closest && e.target.closest(".hold"); if(!el) return; if(anim) anim.end();
    const id = el.dataset.k, p = at(e), h = last.hands.find(x => x.id === id), off = h ? [h.x - p[0], h.y - p[1]] : [0, 0]; ptr.clear(); ptr.set(e.pointerId, p); S.drag = { id, pid:e.pointerId, off, p0:p, n:0 }; S.drag.m = T().grab ? T().grab(id, [p[0] + off[0], p[1] + off[1]], T().st, B) : null;
    try { svg.setPointerCapture(e.pointerId); } catch(x){} $("boardWrap").classList.add("holding"); e.preventDefault(); render();
  }
  function move(e){ const D = S.drag; if(!D || e.pointerId !== D.pid) return; const p = at(e); if(D.n || Math.hypot(p[0] - D.p0[0], p[1] - D.p0[1]) > 4) D.n++; /* a press that shakes a little is still a press */ T().drag(D.id, [clamp(p[0], 0, V.W) + D.off[0], clamp(p[1], 0, V.H) + D.off[1]], D.m, T().st, B, p); const g = goal(); if(g && g.live) g.live(T().st, B); ask(); }
  function up(e){ const D = S.drag; if(!D || e.pointerId !== D.pid) return; S.drag = null; ptr.clear(); $("boardWrap").classList.remove("holding"); if(T().drop) T().drop(D.id, D.m, T().st, B, D); if(!anim){ after(); render(); } }
  function key(e){
    const el = e.target.closest && e.target.closest(".hold"), A = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key], k = e.key.length === 1 ? e.key.toLowerCase() : "";
    if(k === "k"){ keep(); return true; } const t = (T().tools ? T().tools(B) : []).flat().find(x => x.key && x.key === k); if(t && !t.off){ if(anim) anim.end(); t.f(T().st, B); if(!anim) B.after(); return true; }
    if(!A || !T().nudge) return false; const id = el ? el.dataset.k : T().first || (last.hands[0] || {}).id; if(!id) return false; if(anim) anim.end(); T().nudge(id, A[0] * (e.shiftKey ? 5 : 1), A[1] * (e.shiftKey ? 5 : 1), T().st, B); if(!anim) B.after(); return true;
  }

  /* ---------- drawing ---------- */
  const NS = "http://www.w3.org/2000/svg", mk = (t, a, p) => { const e = document.createElementNS(NS, t); Object.keys(a).forEach(k => e.setAttribute(k, a[k])); p.appendChild(e); return e; }, set = (e, k, v) => { v = String(v); if(e.getAttribute(k) !== v) e.setAttribute(k, v); };
  const ARR = { h:"M-7.5 0H7.5M-4.2 -3.6L-7.8 0L-4.2 3.6M4.2 -3.6L7.8 0L4.2 3.6", v:"M0 -7.5V7.5M-3.6 -4.2L0 -7.8L3.6 -4.2M-3.6 4.2L0 7.8L3.6 4.2", x:"M-7.5 0H7.5M0 -7.5V7.5M-5.4 -2.2L-7.8 0L-5.4 2.2M5.4 -2.2L7.8 0L5.4 2.2M-2.2 -5.4L0 -7.8L2.2 -5.4M-2.2 5.4L0 7.8L2.2 5.4", r:"M-5.8 2.6A6.2 6.2 0 1 1 -2.4 5.8M-8.6 .4L-5.9 3.2L-2.9 .6" };
  function layout(){ const w = $("boardWrap"); V.W = Math.max(280, w.clientWidth); V.H = Math.max(240, w.clientHeight); V.phone = V.W < 620; V.u = clamp(Math.min(V.W / 46, V.H / 22), 11, 30); svg.setAttribute("viewBox", `0 0 ${V.W} ${V.H}`); }
  /* a window on to the picture that stays the same size while things move in it */
  V.fit = (x0, x1, y0, y1, pad) => { const p = pad == null ? 30 : pad, P = Array.isArray(p) ? p : [p, p, p, p], sc = Math.min((V.W - P[1] - P[3]) / (x1 - x0), (V.H - P[0] - P[2]) / (y1 - y0)), cx = P[3] + (V.W - P[1] - P[3]) / 2, cy = P[0] + (V.H - P[0] - P[2]) / 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; return { k:sc, X:x => cx + (x - mx) * sc, Y:y => cy - (y - my) * sc, x:X => (X - cx) / sc + mx, y:Y => (cy - Y) / sc + my, P:(x, y) => `${f1(cx + (x - mx) * sc)} ${f1(cy - (y - my) * sc)}` }; };
  function render(){
    if(!ready) return; const st = T().st, d = T().draw(st, V, B), hs = d.hands || [], zs = d.zones || [], gz = $("gZones"), gh = $("gHands"), h0 = S.drag && S.drag.id; last = { hands:hs, zones:zs };
    if($("gUnder").innerHTML !== (d.under || "")) $("gUnder").innerHTML = d.under || ""; $("gOver").innerHTML = d.over || "";
    [...gz.children].forEach(e => { if(!zs.some(z => z.id === e.dataset.k) && e.dataset.k !== h0) e.remove(); });
    zs.forEach((z, i) => { let e = gz.querySelector(`[data-k="${z.id}"]`); if(!e) e = mk("path", { class:"hold", "data-k":z.id, tabindex:z.t ? 0 : -1, role:"button" }, gz); if(z.t) set(e, "aria-label", z.t); set(e, "d", z.d); set(e, "fill", z.fill || "transparent"); set(e, "stroke", z.stroke || "none"); set(e, "stroke-width", z.w || 2); set(e, "stroke-linejoin", "round"); set(e, "fill-rule", z.r || "nonzero"); if(!h0 && gz.children[i] !== e) gz.insertBefore(e, gz.children[i] || null); });
    [...gh.children].forEach(e => { if(!hs.some(z => z.id === e.dataset.k) && e.dataset.k !== h0) e.remove(); });
    hs.forEach(z => { let e = gh.querySelector(`[data-k="${z.id}"]`); if(!e){ e = mk("g", { class:"hold hnd", "data-k":z.id, tabindex:0, role:"button" }, gh); mk("circle", { r:25, fill:"transparent" }, e); mk("circle", { class:"fr", r:13.5, fill:"#fff", "stroke-width":3.6 }, e); mk("path", { class:"ar", fill:"none", "stroke-width":2.4, "stroke-linecap":"round", "stroke-linejoin":"round" }, e); } set(e, "transform", `translate(${f1(z.x)} ${f1(z.y)})`); set(e, "aria-label", (z.t || "Drag this") + ". Use the arrow keys."); set(e.children[1], "stroke", z.c || "#0f172a"); set(e.children[2], "stroke", z.c || "#0f172a"); set(e.children[2], "d", ARR[z.g || "x"]); });
    words(st);
  }
  const KT = $("keepCard").querySelector(".pTitle").innerHTML; const ask = () => { if(!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }; B.render = render;
  const put = (e, h) => { if(e.innerHTML !== h) e.innerHTML = h; }, M0 = { na:"–", cv:"?" };
  function words(st){
    const P = T().sent(st, B), sig = S.tab + "|" + P.map(p => typeof p === "string" ? p : `#${p.id}${p.c || ""}${p.sw ? 1 : 0}`).join("|"), bar = $("readBar");
    if(sig !== sSig){ sSig = sig; bar.classList.toggle("nosub", !P.some(p => typeof p !== "string" && ("sub" in p || p.sw))); bar.innerHTML = P.map(p => typeof p === "string" ? `<span class="w">${itH(p)}</span>` : `<div class="rd ${p.c || ""}" data-r="${p.id}"><button class="tile" type="button" data-t="${p.id}"></button>${p.sw ? `<button class="rowB" type="button" data-w="${p.id}"></button>` : `<span class="sumT"></span>`}</div>`).join(""); }
    P.forEach(p => { if(typeof p === "string") return; const e = bar.querySelector(`[data-r="${p.id}"]`), b = e.children[0], na = p.na || p.v == null, cv = !na && S.cov[p.id]; put(b, na ? M0.na : cv ? M0.cv : itM(p.v)); b.disabled = !!na; b.classList.toggle("cov", !!cv); e.classList.toggle("warn", !!p.warn && !cv); e.classList.toggle("sm", !!p.small); b.setAttribute("aria-label", (p.l ? p.l + ": " : "") + (na ? "nothing yet" : cv ? "covered. Press to show it" : b.textContent)); put(e.children[1], p.sw ? p.sw[0] : !na && !cv && p.sub || "&nbsp;"); });
    put($("sayLine"), itH(T().say(st, B) || "&nbsp;")); const sl = $("storyLine"); if(sl){ const t = T().story ? T().story(st, B) : ""; sl.hidden = !t; put(sl, t); } const g = goal(), t = itH(g.t(st, B)); put($("gT"), t); put($("gY"), itH(S.met ? `✓ ${S.met}` : g.half ? g.half(st, B) || "" : "")); $("goalC").classList.toggle("met", !!S.met); put($("gN"), S.free ? "" : `${S.gi + 1} of ${goals().length}`); put($("nxBtn"), S.free ? "Things to try" : "Another one"); put($("miT"), S.met ? itH(`✓ ${S.met}`) : t); $("mini").classList.toggle("met", !!S.met);
    LV.forEach(k => $("lv_" + k).setAttribute("aria-pressed", String(S.lv === k))); Object.keys(C.tabs).forEach(k => $("mode_" + k).setAttribute("aria-selected", String(S.tab === +k)));
    /* buttons */
    const W = T().tools ? T().tools(B) : [], ts = S.tab + "|" + W.map(r => r.map(x => x.t).join()).join("/"); $("toolCard").hidden = !W.length;
    if(ts !== tSig){ tSig = ts; $("toolBox").innerHTML = W.map((r, i) => `<div class="toolRow" style="--n:${r.length}">${r.map((x, j) => `<button class="chipBtn" type="button" data-b="${i}.${j}" title="${x.tip || ""}${x.key ? ` (${x.key.toUpperCase()})` : ""}">${x.t}</button>`).join("")}</div>`).join(""); }
    W.forEach((r, i) => r.forEach((x, j) => { const b = $("toolBox").querySelector(`[data-b="${i}.${j}"]`); b.disabled = !!x.off; if(x.on != null) b.setAttribute("aria-pressed", String(!!x.on)); else b.removeAttribute("aria-pressed"); }));
    /* readings */
    const K = T().keep; $("keepCard").hidden = !K; $("miK").hidden = !K; if(K){ put($("keepCard").querySelector(".pTitle"), K.title || KT); const r = K.row(st, B); $("keepBtn").disabled = $("miK").disabled = !r; $("keepBtn").hidden = $("clrBtn").hidden = !!K.auto; if(K.auto) $("miK").hidden = true; table(K); } $("ownBtn").hidden = !T().own;
  }
  /* what is covered in the sentence is covered in the table too, for the rows that belong to it */
  function table(K){
    const L = B.kept(), key0 = String(K.key ? K.key(T().st, B) : ""), sig = JSON.stringify([S.tab, L, key0, K.cols.map(c => c[2] && S.cov[c[2]])]); if(sig === kSig) return; kSig = sig;
    $("keepH").innerHTML = `<tr>${K.cols.map(c => `<th>${c[0]}</th>`).join("")}</tr>`; $("keepT").innerHTML = L.map((k, i) => `<tr class="${i && L[i - 1].key !== k.key ? "new" : ""}${k.off ? " off" : ""}">${k.v.map((v, j) => `<td class="${K.cols[j][1] || ""}">${k.key === key0 && K.cols[j][2] && S.cov[K.cols[j][2]] && K.cols[j][1] === "g" ? "?" : itM(v)}${k.off && j === k.v.length - 1 ? `<small>${k.off}</small>` : ""}</td>`).join("")}</tr>`).join("");
    $("keepE").hidden = L.length > 0; $("keepE").innerHTML = K.none || "Keep one, change something, and keep another."; $("keepTab").hidden = !L.length; $("clrBtn").disabled = !L.length; const now = L.filter(k => k.key === (L.length ? L[L.length - 1].key : "") && !k.off); $("keepQ").hidden = !K.ask || now.length < (K.n || 3); $("keepQ").innerHTML = itH(K.ask || ""); const bx = $("keepBox"); bx.scrollTop = bx.scrollHeight;
  }
  function keep(){ const K = T().keep; if(!K || K.auto) return; if(anim) anim.end(); const r = K.row(T().st, B); if(!r) return; const off = K.off ? K.off(T().st, B) : "", L = S.kept[S.tab] = S.kept[S.tab] || [], n = { v:r.map(String), key:String(K.key ? K.key(T().st, B) : ""), off:off || "", x:K.more ? K.more(T().st, B) : null }, l = L[L.length - 1]; if(l && l.key === n.key && l.v.join("|") === n.v.join("|") && JSON.stringify(l.x) === JSON.stringify(n.x)) return; L.push(n); if(L.length > 30) L.shift(); B.after(); }

  B.add = (v, x) => { const L = S.kept[S.tab] = S.kept[S.tab] || []; L.push({ v:v.map(String), key:"", off:"", x }); if(L.length > 30) L.shift(); }; B.wipe = n => { S.kept[S.tab] = (S.kept[S.tab] || []).slice(0, n || 0); };

  /* ---------- buttons ---------- */
  const on = (id, f) => $(id).addEventListener("click", f);
  $("readBar").addEventListener("click", e => { const t = e.target.closest("[data-t]"), w = e.target.closest("[data-w]"); if(t){ S.cov[t.dataset.t] = !S.cov[t.dataset.t]; B.after(); } else if(w){ if(anim) anim.end(); const p = T().sent(T().st, B).find(x => x.id === w.dataset.w); p.sw[1](T().st, B); if(!anim) B.after(); } });
  let hold = 0, rep = 0; const btn = e => { const b = e.target.closest("[data-b]"); if(!b || b.disabled) return null; const [i, j] = b.dataset.b.split(".").map(Number); return T().tools(B)[i][j]; }, doT = x => { if(anim) anim.end(); x.f(T().st, B); if(!anim) B.after(); };
  $("toolBox").addEventListener("pointerdown", e => { const x = btn(e); rep = 0; clearTimeout(hold); if(!x || !x.rep) return; const r = () => { const y = btn(e); if(!y || y.off) return; rep++; doT(y); hold = setTimeout(r, 120); }; hold = setTimeout(r, 420); }); ["pointerup", "pointerleave", "pointercancel"].forEach(k => $("toolBox").addEventListener(k, () => clearTimeout(hold)));
  $("toolBox").addEventListener("click", e => { const x = btn(e); if(x && !rep) doT(x); rep = 0; });
  on("keepBtn", keep); on("miK", keep); on("clrBtn", () => { S.kept[S.tab] = []; render(); }); on("nxBtn", nextGoal); on("miN", nextGoal); LV.forEach(k => on("lv_" + k, () => setLv(k))); Object.keys(C.tabs).forEach(k => on("mode_" + k, () => setTab(+k)));
  const own = () => { const O = T().own, v = {}; let bad = false; O.f.forEach(f => { const e = $("own_" + f.k), x = +e.value, s = f.step || 1; if(e.value === "" || !(x >= f.min && x <= f.max) || Math.abs(Math.round(x / s) * s - x) > 1e-9){ bad = true; e.classList.add("bad"); setTimeout(() => e.classList.remove("bad"), 500); } v[f.k] = x; }); if(bad) return; const er = O.bad && O.bad(v); if(er){ $("ownE").textContent = er; return; } $("ownPop").hidden = true; if(document.activeElement) document.activeElement.blur(); S.met = ""; S.tr = null; B.cover(); O.use(v, B); if(T().free) setFree(""); else render(); };
  on("ownBtn", () => { const p = $("ownPop"); if(!p.hidden){ p.hidden = true; return; } const O = T().own; $("ownF").innerHTML = O.f.map(f => `<div class="ownLine"><label for="own_${f.k}">${f.l}</label><input class="numIn" id="own_${f.k}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${f.get ? f.get(T().st) : Math.round(T().st[f.k] * 100) / 100}" /></div>`).join(""); $("ownE").textContent = ""; p.hidden = false; const i = $("ownF").querySelector("input"); i.focus(); i.select(); });
  on("ownGo", own); $("ownPop").addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); own(); } });
  on("sayBtn", () => { const o = $("sayIt").hidden; $("sayIt").hidden = !o; $("sayBtn").textContent = o ? "Hide it" : "Show it"; $("sayBtn").setAttribute("aria-expanded", String(o)); });
  $("covSel").addEventListener("change", e => { S.covSet = e.target.value; saveS(); B.cover(); render(); });
  svg.addEventListener("touchstart", e => { if(S.drag || e.target.closest && e.target.closest(".hold")) e.preventDefault(); }, { passive:false });      /* a finger on something that can be held doesn't scroll the page; anywhere else it does */
  svg.addEventListener("pointerdown", down); svg.addEventListener("pointermove", move); svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up); svg.addEventListener("lostpointercapture", up);

  /* ---------- start ---------- */
  const U = new URLSearchParams(location.search); let sv = null; try { sv = JSON.parse(localStorage.getItem(C.store) || "null"); } catch(e){}
  if(sv){ if(LV.includes(sv.lv)) S.lv = sv.lv; if(["lv", "on", "off"].includes(sv.covSet)) S.covSet = sv.covSet; } if(LV.includes(U.get("level"))) S.lv = U.get("level"); if(C.tabs[U.get("tab")]) S.tab = +U.get("tab"); $("covSel").value = S.covSet;
  const modes = {}; Object.keys(C.tabs).forEach(k => { modes[k] = () => setTab(+k); });
  sh = MMTShell({ store:C.store, layout, render, newQ, again, key, modes, escape:() => { $("ownPop").hidden = true; } });
  const ai = $("againIcon"); ai.title = "Start this one again (Space)"; ai.setAttribute("aria-label", "Start this one again");
  layout(); ready = true; setTab(S.tab); if(window.ResizeObserver) new ResizeObserver(() => { layout(); render(); }).observe($("boardWrap"));
  window[C.hook] = Object.assign(B, { C, T, goals, goal, startGoal, setTab, setLv, newQ, layout, last:() => last }); return B;
}
/* ---------- small things for the pictures ---------- */
const f1 = v => String(Math.round(v * 10) / 10), clampN = (v, a, b) => Math.max(a, Math.min(b, v)), rndI = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pickL = L => L[Math.floor(Math.random() * L.length)], nearV = (a, b, e) => Math.abs(a - b) < (e || 1e-6), snapV = (v, s) => Math.round(v / s) * s;
/* letters that stand for numbers are written in italics: itH in words, itM where it is all maths, itS in the picture. Units are left alone. x, y and n always; a page with other letters says so first (page.json: "letters":"abm") */
const XL = typeof XTRA === "string" ? XTRA : "", LET = new RegExp(`(^|[^A-Za-z&])([xyn${XL.replace(/a/g, "")}]{1,2})(?![A-Za-z;])`, "g"), MLET = new RegExp(`(^|[^A-Za-z&])([xyn${XL}]{1,3})(?![A-Za-z;])`, "g");
const itO = (s, R, o, c) => { let in1 = false; return String(s).replace(/<[^>]*>|[^<]+/g, m => { if(m[0] === "<"){ in1 = m === o; return m; } return in1 ? m : m.replace(R, `$1${o}$2${c}`); }); }, itH = s => itO(s, LET, '<i class="v">', "</i>"), itM = s => itO(s, MLET, '<i class="v">', "</i>"), itS = s => itO(s, MLET, '<tspan font-style="italic">', "</tspan>");
/* a number as it is written: a real minus, and no more places than it needs */
const nT = (v, dp) => { const p = Math.pow(10, dp == null ? 2 : dp), r = Math.round(v * p) / p; return (r < 0 ? "−" : "") + String(Math.abs(r)); }, nS = s => `<span class="n">${itM(s)}</span>`, frH = (a, b) => `<span class="bfr"><i>${a}</i><i>${b}</i></span>`, sqU = u => `<span class="u">${u || "cm"}<sup>2</sup></span>`, unU = u => `<span class="u">${u || "cm"}</span>`;
const tx = (x, y, s, o) => { o = o || {}; const f = o.f || 16; return `<text x="${f1(x)}" y="${f1(y + f * .36)}" font-size="${f1(f)}" text-anchor="${o.a || "middle"}" fill="${o.c || "#0f172a"}" class="${o.m === 0 ? "" : "mth"}${o.h === 0 ? "" : " halo"}"${o.r ? ` transform="rotate(${f1(o.r)} ${f1(x)} ${f1(y)})"` : ""}${o.o != null ? ` opacity="${o.o}"` : ""}>${o.m === 0 ? s : itS(s)}</text>`; };
/* a length drawn beside something, with arrows at its ends and its number in the middle */
function dimL(x1, y1, x2, y2, s, c, f, o){ o = o || {}; const L = Math.hypot(x2 - x1, y2 - y1); if(L < 4) return ""; const ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = Math.min(7, L / 3), hd = (x, y, k) => `M${f1(x + k * ux * a - uy * a * .6)} ${f1(y + k * uy * a + ux * a * .6)}L${f1(x)} ${f1(y)}L${f1(x + k * ux * a + uy * a * .6)} ${f1(y + k * uy * a - ux * a * .6)}`; const mx = (x1 + x2) / 2 + (o.dx || 0), my = (y1 + y2) / 2 + (o.dy || 0), w = String(s).replace(/<[^>]+>/g, "").length * f * .56 + 10; return `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}${hd(x1, y1, 1)}${hd(x2, y2, -1)}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>${s === "" ? "" : `<rect x="${f1(mx - w / 2)}" y="${f1(my - f * .66)}" width="${f1(w)}" height="${f1(f * 1.32)}" rx="6" fill="#fff"/>${tx(mx, my, s, { f, c, h:0 })}`}`; }
const pillS = (x, y, s, c, f, W, H) => { const w = Math.max(f * 1.5, String(s).length * f * .56 + f * .8), h = f * 1.42; x = clampN(x, w / 2 + 2, W - w / 2 - 2); y = clampN(y, h / 2 + 2, H - h / 2 - 2); return `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2)}" fill="#fff" stroke="${c}" stroke-width="2.4"/>${tx(x, y, s, { f, c, h:0 })}`; };
