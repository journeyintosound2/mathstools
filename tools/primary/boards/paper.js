/* The paper board: pieces of millimetre paper on a mat, to scale (units.js). Ten of one size fill the place of one of the next.
   b = PB.make(el, { E:6, on(type, b) }) -> b.n() how many of each size, b.v() the value, b.state(), b.load(state), b.add(e), b.take(e), b.cut(e), b.join(), b.lock(true), b.cover(true), b.fresh(), b.step()
   E is the size of the mat: 4 (10 000), 6 (1 million) and 8 are squares; 5 and 9 are ten squares in a row. Its pieces are the three sizes below it (two for a row).
   Three ways to do everything: drag, tap, or the − and + buttons. on(type) is called after a change that is finished ("add", "take", "cut", "join", "pull", "step", "load") and while the handle moves ("move").
   PB.draw(E, n, o) gives the same picture as a string, for questions and worksheets. */
var PB = (function(){
const f = PK.fmt, T = k => Math.pow(10, k), CAP = 100;
const sizes = E => E % 2 ? [E - 1, E - 2] : [E - 1, E - 2, E - 3].filter(e => e >= 0);
const val = n => Object.keys(n).reduce((t, e) => t + n[e] * T(+e), 0), count = n => Object.values(n).reduce((a, b) => a + b, 0);
/* where a piece of size e goes when s is already there: millimetres from the bottom left corner */
function place(E, s, e){ let x = 0, y = 0; for(let k = E - 1; k >= e; k--){ const q = Math.floor(s / T(k) + 1e-9); s -= q * T(k); if(k % 2) y += q * UN.H(k); else x += q * UN.W(k); } return { x, y, w:UN.W(e), h:UN.H(e) }; }
const short = e => e < 6 ? f(T(e)) : f(T(e % 3)) + (e < 9 ? " million" : " billion");
const NAME = { 0:"one", 1:"ten", 2:"hundred", 3:"thousand", 4:"ten thousand", 5:"hundred thousand", 6:"million", 7:"ten million", 8:"hundred million", 9:"billion" };
const say = (k, e) => `${f(k)} ${NAME[e]}${k === 1 ? "" : "s"}`, parts = (n, last) => { const a = Object.keys(n).map(Number).sort((p, q) => q - p).filter(e => n[e]).map(e => say(n[e], e)); return a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0] || "nothing"; };
/* one piece drawn with a hair of room around it, so ten in a row still look like ten */
const piece = (e, w, h) => { const g = Math.min(1.2, w * .06, h * .1); return UN.unit(e, g, g, Math.max(.8, w - 2 * g), Math.max(.8, h - 2 * g)); };
function matLines(E, a, h){ let d = ""; if(E % 2) for(let i = 1; i < 10; i++) d += `M${i * a / 10} 0V${h}`; else for(let i = 1; i < 10; i++) d += `M0 ${i * h / 10}H${a}`; return `<rect width="${a}" height="${h}" fill="#f4f7fc"/><path d="${d}" stroke="#d3deed" stroke-width="1.4"/><rect width="${a}" height="${h}" fill="none" stroke="#7f93b3" stroke-width="2" stroke-dasharray="7 6"/>`; }
function draw(E, n, o){
  o = o || {}; const a = o.a || 400, k = a / UN.W(E), h = UN.H(E) * k; let s = 0, g = "";
  if(n[E]) g = UN.unit(E, 0, 0, a, h); else sizes(E).forEach(e => { for(let i = 0; i < (n[e] || 0); i++){ const p = place(E, s, e); g += `<g transform="translate(${(p.x * k).toFixed(2)} ${(h - (p.y + p.h) * k).toFixed(2)})">${piece(e, p.w * k, p.h * k)}</g>`; s += T(e); } });
  return `<svg viewBox="-3 -3 ${a + 6} ${h + 6 + (o.len === false ? 0 : 40)}" role="img" aria-label="${o.label || f(val(n)) + " on a mat for " + f(T(E))}"${o.style ? ` style="${o.style}"` : ""}>${matLines(E, a, h)}${g}${o.len === false ? "" : `<g stroke="#4a5c78" stroke-width="2" fill="none"><path d="M0 ${h + 16}H${a}M0 ${h + 10}v12M${a} ${h + 10}v12"/></g><text x="${a / 2}" y="${h + 37}" text-anchor="middle" font-size="${a / 20 + 2}" font-weight="700" fill="#33456a">${UN.LEN[E]}</text>`}</svg>`;
}
/* a 10-year-old (1 m 40), h pixels to a metre and 40 */
const kid = (cx, b, h) => { const k = u => b - h * u, w = h / 406; return `<g class="kid" aria-hidden="true"><path d="M${cx - 21 * w} ${b - 9 * w}V${k(.46)}M${cx + 21 * w} ${b - 9 * w}V${k(.46)}" stroke="#274690" stroke-width="${31 * w}" stroke-linecap="round"/><path d="M${cx - 30 * w} ${k(.76)}L${cx - 66 * w} ${k(.56)}M${cx + 30 * w} ${k(.76)}L${cx + 66 * w} ${k(.56)}" stroke="#c98a5e" stroke-width="${18 * w}" stroke-linecap="round"/><rect x="${cx - 42 * w}" y="${k(.805)}" width="${84 * w}" height="${h * .37}" rx="${26 * w}" fill="#f59e0b"/><circle cx="${cx}" cy="${k(.908)}" r="${h * .088}" fill="#d99a6c"/><path d="M${cx - h * .09} ${k(.915)}a${h * .09} ${h * .095} 0 0 1 ${h * .18} 0q${-h * .09} ${-h * .05} ${-h * .18} 0z" fill="#3b2417"/></g>`; };

let seq = 0;
function make(el, o){
  const b = { E:o.E || 6, size:null }, on = (t, x) => { if(o.on) o.on(t, b, x); };
  let L = {}, whole = false, locked = false, cov = false, k = 1, a = 0, H = 0, ox = 0, oy = 0, held = null, els = {}, rep = null, msg = "";
  const S = () => sizes(b.E), n = () => { const r = {}; S().forEach(e => r[e] = (L[e] || []).length); if(whole) r[b.E] = 1; return r; }, V = () => val(n()), room = e => V() + T(e) <= T(b.E) + .5 && !whole;
  el.classList.add("ppb");
  el.innerHTML = `<div class="pbTray" role="group" aria-label="Paper to use"></div><div class="pbMat"><svg class="pbS" role="img"></svg><button type="button" class="pbKn" role="slider" aria-label="Pull out more paper, or push it back"><i></i></button><button type="button" class="pbJoin" hidden></button><div class="pbCov" hidden><b>?</b></div></div>`;
  const tray = el.querySelector(".pbTray"), mat = el.querySelector(".pbMat"), svg = el.querySelector(".pbS"), kn = el.querySelector(".pbKn"), jb = el.querySelector(".pbJoin"), cv = el.querySelector(".pbCov");
  svg.innerHTML = '<g class="kidG"></g><g class="mt"></g><g class="ps"></g><g class="ln"></g>';
  const gm = svg.querySelector(".mt"), gp = svg.querySelector(".ps"), gl = svg.querySelector(".ln"), gk = svg.querySelector(".kidG");

  function trayDraw(){
    const u = moves(); tray.innerHTML = S().map(e => { const sq = e % 2 === 0, w = sq ? 46 : 92, h = sq ? 46 : (e === b.E - 3 ? 11 : 20); return `<div class="pbR${e === u ? " on" : ""}" data-e="${e}"><button type="button" class="pbP" data-pa="${e}" aria-label="One more piece of ${f(T(e))}"><svg viewBox="-2 -2 ${w + 4} ${h + 4}" width="${w + 4}" height="${h + 4}" aria-hidden="true">${UN.unit(e, 0, 0, w, h)}</svg><span>${short(e)}</span></button><div class="pbC"><button type="button" class="pbB" data-pt="${e}" aria-label="Take away one ${f(T(e))}">&minus;</button><b class="pbN" aria-live="off"></b><button type="button" class="pbB" data-pa="${e}" aria-label="Add one ${f(T(e))}">+</button><button type="button" class="pbB cut" data-pc="${e}" aria-label="Cut one ${f(T(e))} into ten"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="6.500" r="2.700"/><circle cx="6" cy="17.500" r="2.700"/><path d="M8.300 8L20 17.500M8.300 16L20 6.500"/></svg></button></div></div>`; }).join("");
  }
  function trayPaint(){
    const c = n(); tray.querySelectorAll(".pbR").forEach(r => { const e = +r.dataset.e, z = S(); r.classList.toggle("on", e === moves()); r.querySelector(".pbN").textContent = cov ? "?" : c[e]; r.querySelectorAll("[data-pa]").forEach(x => x.disabled = locked); r.querySelector("[data-pt]").disabled = locked || (!c[e] && !whole); const q = r.querySelector("[data-pc]"); q.hidden = e === z[z.length - 1]; q.disabled = locked || !c[e] || (c[e - 1] || 0) + 10 > CAP; });
  }
  /* the mat as large as the room allows; the row mats are as wide as they can be */
  function measure(){
    const w = mat.clientWidth, h = mat.clientHeight; if(!w || !h) return false; const E = b.E, left = E === 8 ? Math.max(26, Math.min(w, h) * .09) : 14, A = E % 2 ? w - 40 : Math.min(w - left - 18, h - 54); k = A / UN.W(E); a = A; H = UN.H(E) * k; ox = E % 2 ? 20 : Math.max(left, (w - A) / 2); oy = E % 2 ? Math.max(70, h * .42) : Math.max(8, (h - 46 - H) / 2);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`); gm.setAttribute("transform", `translate(${ox} ${oy})`); gm.innerHTML = matLines(E, A, H);
    gl.innerHTML = `<g stroke="#4a5c78" stroke-width="2.2" fill="none"><path d="M${ox} ${oy + H + 15}H${ox + A}M${ox} ${oy + H + 8}v14M${ox + A} ${oy + H + 8}v14"/></g><text x="${ox + A / 2}" y="${oy + H + 38}" text-anchor="middle" font-size="19" font-weight="700" fill="#33456a">${UN.LEN[E]}</text>`;
    gk.innerHTML = E === 8 ? kid(ox - A * .045, oy + H, A * .14) : ""; return true;
  }
  const at = (s, e) => { const p = place(b.E, s, e); return { x:ox + p.x * k, y:oy + H - (p.y + p.h) * k, w:p.w * k, h:p.h * k }; };
  function paint(how){
    if(!a && !measure()) return; const seen = {}; let s = 0;
    const put = (id, e, p) => { let g = els[id]; const key = e + "|" + p.w.toFixed(1); if(!g || g._k !== key){ const fresh = !g; if(!g){ g = document.createElementNS("http://www.w3.org/2000/svg", "g"); els[id] = g; gp.appendChild(g); } g._k = key; g.innerHTML = piece(e, p.w, p.h); g.setAttribute("data-id", id); g.setAttribute("data-e", e); if(fresh && how && how !== "size"){ g.classList.add(how === "cut" || how === "join" ? "pbSet" : "pbNew"); } } g.classList.toggle("still", how === "size"); g.style.transform = `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px)`; g.style.display = held && held.id === id ? "none" : ""; seen[id] = 1; };
    if(whole) put("w" + b.E, b.E, { x:ox, y:oy, w:a, h:H }); else S().forEach(e => (L[e] || []).forEach(id => { put(id, e, at(s, e)); s += T(e); }));
    Object.keys(els).forEach(id => { if(!seen[id]){ els[id].remove(); delete els[id]; } });
    svg.setAttribute("aria-label", cov ? "The picture is covered" : `Paper on the mat: ${parts(n())}`); extras(); trayPaint();
  }
  /* the handle sits at the end of the paper; "Join" sits on the first ten of a kind */
  function extras(){
    const e = b.size, v = V(), c = n(), d = ten(); let p; cv.hidden = !cov;
    if(whole || cov || held){ kn.hidden = true; } else{ kn.hidden = locked; const q = v ? at(v - T(small(v)), small(v)) : null;
      if(e % 2 && v && small(v) >= e) p = { x:q.x + q.w / 2, y:q.y, r:0 }; else if(e % 2 && !v) p = { x:ox + (e === b.E - 1 ? a : UN.W(e + 1) * k) / 2, y:oy + H, r:0 }; else if(!v) p = { x:ox, y:oy + H - (b.E % 2 ? H / 2 : H / 20), r:1 }; else p = { x:q.x + q.w, y:q.y + (small(v) % 2 && small(v) === b.E - 3 ? 0 : q.h / 2), r:1 };
      kn.style.transform = `translate(${p.x}px,${p.y}px)`; kn.classList.toggle("ud", e % 2 && !(small(v) < e)); kn.setAttribute("aria-valuenow", v); kn.setAttribute("aria-valuemin", 0); kn.setAttribute("aria-valuemax", T(b.E)); kn.setAttribute("aria-valuetext", f(v)); }
    jb.hidden = d < 0 || cov || locked || !!held || kn.classList.contains("go"); if(!jb.hidden){ const q = at(before(d), d), r = at(before(d) + 9 * T(d), d), x = (Math.min(q.x, r.x) + Math.max(q.x + q.w, r.x + r.w)) / 2, y = (Math.min(q.y, r.y) + Math.max(q.y + q.h, r.y + r.h)) / 2; jb.innerHTML = "Ten: join them"; const w = jb.offsetWidth / 2 + 4; jb.style.transform = `translate(${Math.max(w, Math.min(mat.clientWidth - w, x))}px,${y}px) translate(-50%,-50%)`; }
  }
  const small = v => { const z = S().filter(e => (L[e] || []).length); return z.length ? z[z.length - 1] : S()[0]; }, before = e => S().filter(q => q > e).reduce((t, q) => t + (L[q] || []).length * T(q), 0), ten = () => { const e = whole ? undefined : S().slice().reverse().find(q => (L[q] || []).length >= 10); return e === undefined ? -1 : e; };
  const fit = how => { if(measure()) paint(how || "size"); };

  b.n = n; b.v = V; b.parts = () => parts(n()); b.pieces = () => count(n()); b.room = room; b.isWhole = () => whole; b.ten = ten; b.sizes = S;
  b.state = () => ({ E:b.E, n:n(), u:b.size }); 
  b.load = (st, how) => { const was = b.E; b.E = st.E || b.E; whole = !!(st.n || {})[b.E]; L = {}; S().forEach(e => { L[e] = []; for(let i = 0; i < ((st.n || {})[e] || 0); i++) L[e].push("p" + seq++); }); b.size = S().includes(st.u) ? st.u : S()[0]; if(was !== b.E || !tray.firstChild || tray.dataset.E != b.E){ tray.dataset.E = b.E; trayDraw(); } measure(); paint(how === undefined ? "" : how); };
  b.add = (e, quiet) => { if(locked || !room(e) || L[e].length >= CAP){ on("full"); return false; } b.size = e; L[e].push("p" + seq++); paint("add"); if(!quiet) on("add", e); return true; };
  b.take = e => { if(locked) return false; if(whole){ b.cut(b.E, true); } b.size = e; if(!L[e].length){ paint(); on("none", e); return false; } L[e].pop(); paint(); on("take", e); return true; };
  b.cut = (e, quiet) => { if(locked) return false; if(e === b.E){ whole = false; L[S()[0]] = Array.from({ length:10 }, () => "p" + seq++); } else{ if(!L[e] || !L[e].length || !S().includes(e - 1)) return false; L[e].pop(); L[e - 1] = Array.from({ length:10 }, () => "p" + seq++).concat(L[e - 1]); } paint("cut"); if(!quiet) on("cut", e); return true; };
  b.join = () => { const e = ten(); if(e < 0 || locked) return false; L[e].splice(0, 10); if(e === b.E - 1){ whole = true; S().forEach(q => L[q] = []); } else{ L[e + 1].push("p" + seq++); } paint("join"); on("join", e); return true; };
  b.clear = () => { b.load({ E:b.E, n:{}, u:b.size }); on("clear"); };
  b.lock = x => { locked = x; el.classList.toggle("lk", x); trayPaint(); extras(); };
  b.cover = x => { cov = x; el.classList.toggle("cv", x); trayPaint(); extras(); };
  b.fit = fit; b.pick = e => { b.size = e; paint(); };
  /* change the mat; a full mat becomes one piece of the next, drawn in the corner it came from */
  b.to = E => { const was = b.E, full = whole || V() === T(was), sc = UN.W(was) / UN.W(E); b.load({ E, n:full && sizes(E).includes(was) ? { [was]:1 } : {} }); if(full && sizes(E).includes(was) && !matchMedia("(prefers-reduced-motion: reduce)").matches){ const p = at(0, was); svg.style.setProperty("--zs", (a / p.w).toFixed(3)); svg.style.setProperty("--zx", p.x + "px"); svg.style.setProperty("--zy", (p.y + p.h) + "px"); svg.classList.remove("zoom"); void svg.getBoundingClientRect(); svg.classList.add("zoom"); setTimeout(() => svg.classList.remove("zoom"), 1300); } on("step", E); };
  b.fresh = () => { const c = {}, z = S(); z.forEach((e, i) => c[e] = PK.R(i === 0 ? 1 : 0, 9)); if(z.length > 1 && !c[z[1]]) c[z[1]] = PK.R(1, 9); if(z.length > 2 && Math.random() < .6) c[z[2]] = 0; b.load({ E:b.E, n:c, u:b.size }, "add"); on("load"); };
  b.set = v => { const c = {}; let r = v; if(v === T(b.E)){ b.load({ E:b.E, n:{ [b.E]:1 } }); return true; } S().forEach(e => { c[e] = Math.floor(r / T(e) + 1e-9); r -= c[e] * T(e); }); if(r > .5 || v > T(b.E)) return false; b.load({ E:b.E, n:c, u:b.size }); return true; };

  /* pulling: pieces are added at the end of the paper, or come off again, as far as the finger has moved. Always worked out from how it was when the handle was picked up, so the way back is the way it was.
     The handle moves the paper it is sitting on: with 10 000s at the end, it moves 10 000s, whatever was used last (Jeff, 2 Jan 2027: a pull to the left put in another row of 100 000) */
  let grip = null;
  /* the size the handle moves, outlined in the tray: the paper it is sitting on, or a smaller size that was chosen */
  function moves(){ const s = small(V()); return V() && s < b.size ? s : b.size; }
  function hold(){ if(whole) return false; b.size = moves(); const l = {}; S().forEach(e => l[e] = L[e].slice()); grip = { l, v:V(), cut:{}, add:[] }; return true; }
  function pull(t){
    t = Math.max(0, Math.min(T(b.E), t)); const e = b.size, u = T(e), G = grip; if(!G || Math.abs(t - V()) < u / 2) return false; let v = G.v, g = 0, j = 0;
    S().forEach(q => L[q] = G.l[q].slice());
    while(v - t >= u - .5 && g++ < 400){ const q = small(v); if(T(q) <= v - t + .5){ L[q].pop(); v -= T(q); } else if(q > e){ const id = L[q].pop(); L[q - 1] = (G.cut[id] = G.cut[id] || Array.from({ length:10 }, () => "p" + seq++)).concat(L[q - 1]); } else break; }
    while(t - v >= u - .5 && g++ < 400 && L[e].length < CAP && v + u <= T(b.E) + .5){ L[e].push(G.add[j] = G.add[j] || "p" + seq++); j++; v += u; }
    paint("add"); on("move"); return true;
  }
  /* along: one piece for each piece's length. Across: ten of them, and only when the finger has clearly gone to another row */
  function target(dx, dy){ const e = b.size, up = e % 2, w = (up ? UN.H(e) : UN.W(e)) * k, n = Math.round((up ? -dy : dx) / w); let ten = 0; if(e + 1 < b.E){ const z = (up ? UN.W(e + 1) : UN.H(e + 1)) * k, d = up ? dx : -dy; if(Math.abs(d) >= Math.max(.7 * z, 24)) ten = Math.round(d / z); } return grip.v + n * T(e) + ten * T(e + 1); }
  BD.drag(kn, { ok:() => !locked, start(t, ev, x0, y0){ this.p = [x0, y0]; if(!hold()) return; kn.classList.add("go"); paint(); }, move(x, y){ if(grip) pull(target(x - this.p[0], y - this.p[1])); }, end(x, y, ev, gone){ kn.classList.remove("go"); if(gone && grip) pull(grip.v); const moved = grip && V() !== grip.v; grip = null; paint(); if(moved) on("pull"); } });
  kn.addEventListener("keydown", ev => { const d = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1, PageUp:10, PageDown:-10 }[ev.key]; if(!d || locked) return; ev.preventDefault(); ev.stopPropagation(); if(!hold()) return; const went = pull(V() + d * T(b.size)); grip = null; if(went){ paint(); on("pull"); } });
  /* one piece at a time: out of the tray, or off the mat */
  function ghost(e){ const p = at(0, e), g = document.createElement("div"); g.className = "pbG"; g.innerHTML = `<svg width="${p.w}" height="${p.h}" viewBox="0 0 ${p.w} ${p.h}">${piece(e, p.w, p.h)}</svg>`; document.body.appendChild(g); g._w = p.w; g._h = p.h; return g; }
  const over = ev => { const r = mat.getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; };
  const moveG = (g, ev) => g.style.transform = `translate(${ev.clientX - Math.min(g._w / 2, 90)}px,${ev.clientY - g._h / 2}px)`;
  BD.drag(tray, { from:".pbP", ok:t => !locked && !t.disabled, tap(t){ b.add(+t.dataset.pa); }, start(t, ev){ const e = +t.dataset.pa; b.size = e; trayPaint(); this.g = ghost(e); this.e = e; moveG(this.g, ev); }, move(x, y, ev){ moveG(this.g, ev); mat.classList.toggle("hot", over(ev)); }, end(x, y, ev, gone){ this.g.remove(); mat.classList.remove("hot"); if(!gone && over(ev)) b.add(this.e); else extras(); } });
  BD.drag(svg, { from:"g[data-id]", ok:t => !locked && !cov, tap(t){ const e = +t.dataset.e; if(e === b.E || S().includes(e - 1)) b.cut(e); else{ b.size = e; paint(); } },
    start(t, ev){ const e = +t.dataset.e; if(e === b.E){ this.g = null; return; } held = { id:t.dataset.id, e }; b.size = e; this.g = ghost(e); paint(); moveG(this.g, ev); }, move(x, y, ev){ if(!this.g) return; moveG(this.g, ev); mat.classList.toggle("off", !over(ev)); },
    end(x, y, ev, gone){ if(!this.g) return; this.g.remove(); mat.classList.remove("off"); const q = held; held = null; if(!gone && !over(ev)){ L[q.e].splice(L[q.e].indexOf(q.id), 1); paint(); on("take", q.e); } else paint(); } });
  svg.addEventListener("touchstart", ev => { if(!locked && ev.target.closest("g[data-id]")) ev.preventDefault(); }, { passive:false });       /* a finger on a piece moves the piece, not the page */
  /* hold + to keep adding: it stops at ten of a kind */
  const stop = () => { clearTimeout(rep); rep = null; };
  tray.addEventListener("pointerdown", ev => { const t = ev.target.closest(".pbB[data-pa]"); if(!t || t.disabled) return; const e = +t.dataset.pa; stop(); rep = setTimeout(function again(){ if(!t.isConnected || L[e].length % 10 === 0 && L[e].length){ stop(); return; } t._held = true; if(b.add(e)) rep = setTimeout(again, 170); else stop(); }, 480); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(x => tray.addEventListener(x, stop));
  BD.press(tray, ".pbB", t => { const d = t.dataset; if(t._held){ t._held = false; return; } if(d.pa !== undefined) b.add(+d.pa); else if(d.pt !== undefined) b.take(+d.pt); else b.cut(+d.pc); });
  tray.addEventListener("click", ev => { const t = ev.target.closest(".pbP"); if(t && ev.detail === 0) b.add(+t.dataset.pa); });
  BD.press(mat, ".pbJoin", () => b.join());
  const ro = new ResizeObserver(() => { if(!kn.classList.contains("go") && !held) fit(); }); ro.observe(mat); b.stop = () => ro.disconnect();
  b.load(o.state || { E:b.E, n:{} });
  return b;
}
return { make, draw, sizes, val, count, place, parts, say, NAME, T, kid };
})();
