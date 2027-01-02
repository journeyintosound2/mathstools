/* The trading board: pieces of paper in columns, one size to a column (units.js). Ten of one size fill the place of one of the next, so ten can go left as one, and one can go right as ten.
   b = TB.make(el, { on }) -> b.c() { place:count }, b.v(), b.parts(), b.name(), b.state() { hi, lo, c, fix }, b.load(state), b.up(k) ten of k for one of k + 1, b.down(k) one of k for ten of k - 1, b.add(k), b.take(k)
   fix:true: no − and +, so the number can't change, only its name. Two columns, or three with a square size on the left. The pieces keep one size for as long as the number stays the same.
   on(type, b, k): "up", "down", "add", "take" when it is finished; "few" (not ten yet), "none" (none there), "full" (no room), "far" (not the next column), "hint" (a piece was only pressed), "load". */
var TB = (function(){
const { T, UNIT, and, U } = NU, f = PK.fmt, CL = ["o", "t", "m"], fam = k => CL[Math.floor(k / 3)], still = () => matchMedia("(prefers-reduced-motion: reduce)").matches, NS = "http://www.w3.org/2000/svg";
const list = (c, hi, lo) => { const a = []; for(let k = hi; k >= lo; k--) a.push([k, c[k] || 0]); return a; }, val = a => a.reduce((t, x) => t + x[1] * T(x[0]), 0), name = a => { const q = a.filter(x => x[1]); return q.length ? and(q) : "nothing yet"; };
const std = (v, hi, lo) => { const c = {}; for(let k = hi; k >= lo; k--){ c[k] = Math.floor(v / T(k) + 1e-9); v -= c[k] * T(k); } return v ? null : c; };
/* where each piece goes: px to one little square's side, and how many places fit in a column. need: how many of them there must be */
function plan(hi, lo, cw, ch, v){
  const t = Math.floor(v / T(hi)), need = k => k === hi ? Math.max(3, t + 1) : Math.max(3, Math.min(10, Math.floor(v / T(k + 1)) + (k === hi - 1 ? 2 : 3))), W = UN.W, H = UN.H; let s = cw / W(hi);
  const grid = (k, s) => { const q = k === hi ? k : k + 1, w = W(q) * s, h = H(q) * s, g = Math.max(6, Math.min(12, h * .3)), nx = Math.floor((cw + g) / (w + g)), ny = Math.floor((ch + g) / (h + g)); return { w, h, g, nx, ny, n:nx * ny, k }; };
  for(let i = 0; i < 200; i++, s *= .97){ let ok = true; for(let k = hi; k >= lo; k--){ const q = grid(k, s); if(q.n < need(k)) ok = false; } if(ok) break; } const G = {}; let tall = 0; for(let k = hi; k >= lo; k--){ G[k] = grid(k, s); tall = Math.max(tall, Math.ceil(need(k) / G[k].nx) * (G[k].h + G[k].g)); } G.s = s; G.y = Math.min(ch * .16, Math.max(0, (ch - tall) / 2)); return G;
}
/* piece i of column k: its corner and size inside the column */
function spot(G, k, i, hi){ const q = G[k], top = k === hi, c = top ? i : Math.floor(i / 10), j = top ? 0 : i % 10, x0 = Math.max(0, (q.cw - Math.min(q.nx, q.cols || q.nx) * (q.w + q.g) + q.g) / 2), x = x0 + (c % q.nx) * (q.w + q.g), y = Math.floor(c / q.nx) * (q.h + q.g); if(top) return { x, y, w:q.w, h:q.h }; return inside(k, j, x, y, q.w, q.h); }
/* part j of ten, inside a piece of the next size up */
const inside = (k, j, x, y, w, h) => k % 2 ? { x, y:y + (9 - j) * h / 10, w, h:h / 10 } : { x:x + j * w / 10, y, w:w / 10, h };
const piece = (k, w, h) => { const g = Math.min(1.2, w * .06, h * .1); return UN.unit(k, g, g, Math.max(.8, w - 2 * g), Math.max(.8, h - 2 * g)); };
/* the same picture as a string, for paper */
function draw(hi, lo, c, o){ o = o || {}; const n = hi - lo + 1, W = o.w || 600, H = o.h || 200, cw = W / n - 16, G = plan(hi, lo, cw, H, val(list(c, hi, lo))); let s = "", y1 = 0; for(let k = hi; k >= lo; k--){ G[k].cw = cw; const x0 = (hi - k) * (W / n) + 8, m = c[k] || 0; G[k].cols = Math.ceil((k === hi ? m : m / 10) || 1); for(let i = 0; i < m; i++){ const p = spot(G, k, i, hi); y1 = Math.max(y1, p.y + p.h); s += `<g data-k="${k}" transform="translate(${(x0 + p.x).toFixed(1)} ${p.y.toFixed(1)})">${piece(k, p.w, p.h)}</g>`; } if(k > lo) s += `<path d="M${x0 + cw + 8} 0V${H}" stroke="#b9c7dc" stroke-width="1.6" stroke-dasharray="5 5"/>`; } const hh = o.h ? H : Math.ceil(y1 + 2); return `<svg viewBox="0 -1 ${W} ${Math.min(H, Math.max(20, y1 + 3)).toFixed(0)}"${o.style ? ` style="${o.style}"` : ""} role="img" aria-label="${list(c, hi, lo).filter(x => x[1]).map(x => NU.u(x[0], x[1])).join(", ")}">${s}</svg>`; }
let seq = 0;
function make(el, o){
  const b = {}, on = (t, x) => { if(o.on) o.on(t, b, x); };
  let hi = 6, lo = 5, I = {}, fix = false, locked = false, cov = false, G = null, els = {}, W = 0, H = 0, cw = 0, held = null, timer = 0;
  el.classList.add("tbBoard"); el.innerHTML = `<div class="tbW"><div class="tbT"></div><div class="tbP"><svg class="tbS" role="img"></svg><div class="tbG"></div><div class="pbCov" hidden><b>?</b></div></div><div class="tbB"></div></div>`;
  const head = el.querySelector(".tbT"), mid = el.querySelector(".tbP"), svg = el.querySelector(".tbS"), foot = el.querySelector(".tbB"), cg = el.querySelector(".tbG"), ks = () => { const a = []; for(let k = hi; k >= lo; k--) a.push(k); return a; };
  const cnt = k => (I[k] || []).length, ids = m => Array.from({ length:m }, () => "t" + seq++), cap = k => G ? G[k].n * (k === hi ? 1 : 10) : 99;
  b.c = () => Object.fromEntries(ks().map(k => [k, cnt(k)])); b.parts = () => ks().map(k => [k, cnt(k)]); b.v = () => val(b.parts()); b.name = () => name(b.parts()); b.pieces = () => ks().reduce((t, k) => t + cnt(k), 0); b.hi = () => hi; b.lo = () => lo; b.most = () => Math.max(...ks().filter(k => k < hi).map(cnt));
  b.state = () => ({ hi, lo, c:b.c(), fix }); b.only = () => {}; b.stop = () => { ro.disconnect(); clearTimeout(timer); };
  b.load = st => { flush(); hi = st.hi || hi; lo = st.lo === undefined ? lo : st.lo; fix = !!st.fix; I = {}; ks().forEach(k => I[k] = ids((st.c || {})[k] || 0)); frame(); measure(); paint(); };
  b.fix = x => { fix = !!x; paint(); };
  b.set = v => { const c = std(v, hi, lo); if(!c || c[hi] > 9 || !(v > 0)) return false; b.load({ hi, lo, c, fix:false }); return true; };
  b.clear = () => { b.load({ hi, lo, c:{} }); on("clear"); };
  b.fresh = () => { const c = {}; c[hi] = PK.R(1, 4); ks().slice(1).forEach((k, i) => c[k] = i ? PK.R(0, 19) : PK.R(3, 19)); b.load({ hi, lo, c, fix:false }); on("load"); };
  b.lock = x => { locked = x; el.classList.toggle("lk", x); paint(); }; b.cover = x => { cov = x; el.classList.toggle("cv", x); paint(); };
  b.add = k => { if(locked) return false; const v = b.v() + T(k); if(Math.floor(v / T(hi)) > 9 || cnt(k) >= 99){ on("full", k); return false; } I[k].push(...ids(1)); measure(); if(cnt(k) > cap(k)){ I[k].pop(); measure(); paint(); on("full", k); return false; } paint("add"); on("add", k); return true; };
  b.take = k => { if(locked) return false; if(!cnt(k)){ on("none", k); return false; } I[k].pop(); measure(); paint(); on("take", k); return true; };
  /* one of k goes right and comes apart; ten of k close up and go left */
  b.down = (k, from, at) => { if(locked) return false; if(k === lo) return false; if(!cnt(k)){ on("none", k); return false; } if(cnt(k - 1) + 10 > cap(k - 1)){ on("full", k - 1); return false; } flush(); const i = from && I[k].includes(from) ? I[k].indexOf(from) : cnt(k) - 1, r = Object.assign(where(k, i), at), a = ids(10); I[k].splice(i, 1); const g = Math.floor(cnt(k - 1) / 10) * 10; I[k - 1].splice(g, 0, ...a); if(!still()) a.forEach((id, j) => birth(id, k - 1, inside(k - 1, j, r.x, r.y, r.w, r.h))); paint(); on("down", k); return true; };
  b.up = (k, from, at) => { if(locked) return false; if(k === hi) return false; if(cnt(k) < 10){ on(cnt(k) ? "few" : "none", k); return false; } if(cnt(k + 1) + 1 > cap(k + 1)){ on("full", k + 1); return false; } flush(); const j0 = from && I[k].includes(from) ? Math.floor(I[k].indexOf(from) / 10) * 10 : 0, g = j0 + 10 <= cnt(k) ? j0 : 0, t = I[k].splice(g, 10), id = ids(1)[0]; I[k + 1].push(id); if(!still()){ const r = where(k + 1, cnt(k + 1) - 1); held = { wait:id, t, k }; if(at){ t.forEach((q, j) => { const g = els[q]; if(!g) return; g.style.display = ""; g.classList.add("still"); move(g, inside(k, j, at.x, at.y, r.w, r.h)); }); void svg.getBoundingClientRect(); } t.forEach((q, j) => { const p = inside(k, j, r.x, r.y, r.w, r.h); if(els[q]){ els[q].classList.remove("still"); move(els[q], p); } }); timer = setTimeout(flush, 340); } paint(); on("up", k); return true; };
  /* a trade that is still moving is finished at once when something else happens */
  function flush(){ clearTimeout(timer); if(held && held.wait){ const h = held; held = null; h.t.forEach(q => { if(els[q]){ els[q].remove(); delete els[q]; } }); paint("set"); } }
  function frame(){
    const a = ks(); el.style.setProperty("--c", a.length); el.classList.toggle("c3", a.length > 2);
    head.innerHTML = a.map(k => `<div class="tbC ${fam(k)}" data-c="${k}"><div class="pbC"><button type="button" class="pbB" data-tk="${k}" aria-label="Take away one ${UNIT[k].slice(0, -1)}">&minus;</button><b class="pbN"></b><button type="button" class="pbB" data-ad="${k}" aria-label="One more ${UNIT[k].slice(0, -1)}">+</button></div><span></span></div>`).join("");
    foot.innerHTML = a.slice(0, -1).map((k, i) => `<div class="tbX" style="left:${(i + 1) / a.length * 100}%"><button type="button" class="tbU" data-up="${k - 1}" aria-label="Trade 10 ${UNIT[k - 1]} for 1 ${UNIT[k].slice(0, -1)}"><i>&larr;</i> 10 for 1</button><button type="button" class="tbU" data-dn="${k}" aria-label="Trade 1 ${UNIT[k].slice(0, -1)} for 10 ${UNIT[k - 1]}">1 for 10 <i>&rarr;</i></button></div>`).join("");
    cg.innerHTML = a.map(k => `<div data-c="${k}"></div>`).join("");
  }
  function measure(){ W = mid.clientWidth; H = mid.clientHeight; if(!W || !H) return false; const n = hi - lo + 1; cw = W / n - (W < 520 ? 12 : 28); G = plan(hi, lo, cw, H - 12, Math.max(b.v(), T(hi))); ks().forEach(k => G[k].cw = cw); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); return true; }
  const left = k => (hi - k) * W / (hi - lo + 1) + (W / (hi - lo + 1) - cw) / 2, where = (k, i) => { const p = spot(G, k, i, hi); return { x:left(k) + p.x, y:6 + G.y + p.y, w:p.w, h:p.h }; }, move = (g, p) => { g.style.transform = `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px)`; };
  function birth(id, k, p){ const g = document.createElementNS(NS, "g"); g.setAttribute("data-id", id); g.setAttribute("data-k", k); g._k = k + "|" + p.w.toFixed(1); g.innerHTML = piece(k, p.w, p.h); svg.appendChild(g); els[id] = g; g.classList.add("still"); move(g, p); void g.getBoundingClientRect(); g.classList.remove("still"); return g; }
  function paint(how){
    if(!G && !measure()) return; const seen = {}, out = held && held.ids || []; if(held && held.wait) held.t.forEach(q => seen[q] = 1);
    ks().forEach(k => I[k].forEach((id, i) => { if(held && held.wait === id) return; const p = where(k, i), key = k + "|" + p.w.toFixed(1); let g = els[id]; if(!g){ g = birth(id, k, p); g.classList.add(how === "set" ? "pbSet" : "pbNew"); } else if(g._k !== key){ g._k = key; g.innerHTML = piece(k, p.w, p.h); } g.classList.toggle("still", how === "size"); move(g, p); g.style.display = out.includes(id) ? "none" : ""; seen[id] = 1; }));
    Object.keys(els).forEach(id => { if(!seen[id]){ els[id].remove(); delete els[id]; } });
    head.querySelectorAll(".tbC").forEach(x => { const k = +x.dataset.c, c = cnt(k); x.querySelector(".pbN").textContent = cov ? "?" : c; x.querySelector("span").innerHTML = (c === 1 && !cov ? UNIT[k].slice(0, -1) : UNIT[k]); x.classList.toggle("hot", c > 9 && k < hi && !cov); x.querySelectorAll(".pbB").forEach(q => { q.hidden = fix; q.disabled = locked || cov; }); });
    foot.querySelectorAll("[data-up]").forEach(x => x.disabled = locked || cov || cnt(+x.dataset.up) < 10); foot.querySelectorAll("[data-dn]").forEach(x => x.disabled = locked || cov || !cnt(+x.dataset.dn));
    el.querySelector(".pbCov").hidden = !cov; svg.setAttribute("aria-label", cov ? "The picture is covered" : `The pieces: ${PK.plain(b.name())}`);
  }
  /* ---- by hand: a piece is carried over a line. Over the next column it shows what it will be there */
  const colAt = x => { const r = mid.getBoundingClientRect(), i = Math.floor((x - r.left) / r.width * (hi - lo + 1)); return Math.max(lo, Math.min(hi, hi - i)); };
  const over = ev => { const r = el.getBoundingClientRect(); return ev.clientX > r.left - 8 && ev.clientX < r.right + 8 && ev.clientY > r.top - 30 && ev.clientY < r.bottom + 30; };
  /* ten parts close together (one piece) or apart */
  function look(k, mode){ const w1 = UN.W(k) * G.s, h1 = UN.H(k) * G.s; let w = w1, h = h1, s = ""; if(mode === "one") s = piece(k, w, h); else if(mode === "ten"){ const kk = k + 1; w = UN.W(kk) * G.s; h = UN.H(kk) * G.s; for(let j = 0; j < 10; j++){ const p = inside(k, j, 0, 0, w, h); s += `<g transform="translate(${p.x} ${p.y})">${piece(k, p.w, p.h)}</g>`; } } else if(mode === "up"){ const kk = k + 1; w = UN.W(kk) * G.s; h = UN.H(kk) * G.s; s = piece(kk, w, h); }
    else{ const kk = k - 1, ap = kk % 2 ? [1, 1.34] : [1.18, 1]; w = w1 * ap[0]; h = h1 * ap[1]; for(let j = 0; j < 10; j++){ const p = inside(kk, j, 0, 0, w1, h1); s += `<g transform="translate(${p.x * ap[0]} ${p.y * ap[1]})">${piece(kk, p.w, p.h)}</g>`; } } return { s, w, h }; }
  BD.drag(svg, { from:"g[data-id]", ok:() => !locked && !cov, tap(){ on("hint"); },
    start(t, ev){ flush(); const id = t.dataset.id, k = +t.dataset.k, i = I[k].indexOf(id), g = Math.floor(i / 10) * 10, full = k < hi && cnt(k) >= 10, t0 = full ? (g + 10 <= cnt(k) ? g : 0) : 0; this.k = k; this.id = id; this.full = full; this.dir = 0; this.ids = full ? I[k].slice(t0, t0 + 10) : [id]; this.g = document.createElement("div"); this.g.className = "pbG"; document.body.appendChild(this.g); this.mode = ""; this.show(ev); },
    show(ev){ const to = over(ev) ? colAt(ev.clientX) : this.k, k = this.k, m = to === k - 1 ? "down" : to === k + 1 && this.full ? "up" : to >= k && this.full && k < hi && ev.clientX < this.x0 - 4 ? "ten" : "one", ok = m === "down" || m === "up"; if(this.x0 === undefined || this.mode === "") this.x0 = ev.clientX; if(m !== this.mode){ this.mode = m; const q = look(k, m); this.g.innerHTML = `<svg width="${q.w}" height="${q.h}" viewBox="0 0 ${q.w} ${q.h}">${q.s}</svg>`; this.g._w = q.w; this.g._h = q.h; held = { ids:m === "up" || m === "ten" ? this.ids : [this.id] }; paint(); } cg.querySelectorAll("div").forEach(d => { d.className = ok && +d.dataset.c === to ? "ok" : to !== k && +d.dataset.c === to ? "no" : ""; }); this.g.style.transform = `translate(${ev.clientX - Math.min(this.g._w / 2, 120)}px,${ev.clientY - this.g._h / 2}px)`; this.to = to; },
    move(x, y, ev){ this.show(ev); },
    end(x, y, ev, gone){ const r = this.g.getBoundingClientRect(), m = mid.getBoundingClientRect(), to = this.to, k = this.k; this.g.remove(); this.x0 = undefined; cg.querySelectorAll("div").forEach(d => d.className = ""); held = null; const home = { x:r.left - m.left, y:r.top - m.top }; if(gone || to === k || !over(ev)){ paint(); if(!gone && to === k) on("hint"); return; } if(Math.abs(to - k) > 1){ paint(); on("far", k); return; } if(to < k ? !b.down(k, this.id, home) : !b.up(k, this.id, home)) paint(); } });
  svg.addEventListener("touchstart", ev => { if(!locked && ev.target.closest("g[data-id]")) ev.preventDefault(); }, { passive:false });
  BD.press(head, ".pbB", t => { if(t.dataset.ad !== undefined) b.add(+t.dataset.ad); else b.take(+t.dataset.tk); }); BD.press(foot, ".tbU", t => { if(t.dataset.up !== undefined) b.up(+t.dataset.up); else b.down(+t.dataset.dn); });
  const ro = new ResizeObserver(() => { if(!held && mid.clientWidth && (mid.clientWidth !== W || mid.clientHeight !== H)){ measure(); paint("size"); } }); ro.observe(mid);
  b.load(o.state || { hi:3, lo:2, c:{} });
  return b;
}
return { make, draw, std, name, list, val, plan };
})();
