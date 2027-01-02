/* The digits board: cards put into houses of three places (houses.js). The name changes as the cards move; an empty place asks for a 0.
   b = DB.make(el, { H:3, on }) -> b.v() (null while a place is empty or nothing is there), b.state(), b.load({ s:[…], sel }), b.only([3, 0, 4]) these cards and no others (null: any card), b.step(1) one more in the chosen place.
   Drag a card to a place, or press a card and then a place (or the other way round). A digit in a place can be dragged to another, or off. */
var DB = (function(){
const T = k => Math.pow(10, k), NM = ["million", "thousand", "ones"], CL = ["m", "t", "o"], f = PK.fmt;
const PLACE = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions", "ten millions", "hundred millions"], ONEP = ["1", "10", "100", "1000", f(1e4), f(1e5), "1 million", "10 million", "100 million"];
function make(el, o){
  const H = o.H || 3, N = H * 3, b = {}, on = (t, x) => { if(o.on) o.on(t, b, x); };
  let s = Array(N).fill(null), sel = -1, card = null, deck = null, locked = false, cov = false;
  el.classList.add("dgBoard");
  el.innerHTML = `<div class="dbW"><div class="hs h${H} dbH">${Array.from({ length:H }, (x, i) => `<div class="ho ${CL[i + 3 - H]}"><div class="dg">${[0, 1, 2].map(d => `<button type="button" class="dbS" data-i="${i * 3 + d}"><small>${"HTO"[d]}</small><em></em></button>`).join("")}</div><span>${NM[i + 3 - H]}</span></div>`).join("")}</div>
    <div class="dbL"><button type="button" class="pbB" data-st="-1" aria-label="One less in this place">&minus;</button><p></p><button type="button" class="pbB" data-st="1" aria-label="One more in this place">+</button></div>
    <div class="dbT" role="group" aria-label="Digit cards"></div></div>`;
  const tray = el.querySelector(".dbT"), line = el.querySelector(".dbL"), slots = [...el.querySelectorAll(".dbS")];
  const first = () => s.findIndex(x => x !== null), gaps = () => { const i = first(); return i < 0 ? [] : s.map((x, j) => j > i && x === null ? j : -1).filter(j => j >= 0); };
  b.v = () => first() < 0 || gaps().length ? null : +s.map(x => x === null ? 0 : x).join("");
  b.gaps = gaps; b.empty = () => first() < 0; b.left = () => deck ? free().length : 0; b.lead = () => first() >= 0 && s[first()] === 0 && b.v() !== 0;
  b.state = () => ({ s:s.slice(), sel }); b.load = st => { s = (st.s || Array(N).fill(null)).slice(); sel = st.sel === undefined ? -1 : st.sel; card = null; paint(); };
  b.set = v => { const t = String(v); if(t.length > N || v < 0) return false; b.load({ s:Array(N - t.length).fill(null).concat([...t].map(Number)) }); return true; };
  b.only = c => { deck = c && c.slice(); paint(); }; b.cards = () => deck; b.lock = x => { locked = x; el.classList.toggle("lk", x); paint(); }; b.cover = x => { cov = x; paint(); }; b.pieces = () => s.filter(x => x !== null).length; b.sel = () => sel; b.stop = () => {};
  b.clear = () => { s = Array(N).fill(null); sel = -1; paint(); on("clear"); };
  b.fresh = () => { const k = PK.R(N - 2, N), v = [PK.R(1, 9)]; while(v.length < k) v.push(Math.random() < .28 ? 0 : PK.R(1, 9)); s = Array(N - k).fill(null).concat(v); sel = -1; paint(); on("load"); };
  b.step = d => { const v = b.v(); if(v === null || sel < 0 || locked || deck) return false; const w = v + d * T(N - 1 - sel); if(w < 0 || w >= T(N)){ on("full", d); return false; } const t = String(w); s = Array(N - t.length).fill(null).concat([...t].map(Number)); paint(); on("step", d); return true; };
  function free(){ const a = deck.slice(); s.forEach(x => { if(x !== null){ const i = a.indexOf(x); if(i >= 0) a.splice(i, 1); } }); return a; }
  function put(i, c, from){ if(from !== undefined && from >= 0){ s[from] = s[i]; } s[i] = c; card = null; paint(i); on("put", i); }
  function paint(pop){
    const gp = gaps(); slots.forEach((x, i) => { x.querySelector("em").textContent = s[i] === null ? "" : cov ? "?" : s[i]; x.className = "dbS" + (s[i] === null ? " e" : "") + (gp.includes(i) ? " gap" : "") + (i === sel ? " sel" : "") + (i === pop ? " pop" : ""); x.disabled = locked; x.setAttribute("aria-label", `${PLACE[N - 1 - i]}: ${s[i] === null ? "empty" : cov ? "covered" : s[i]}`); x.setAttribute("aria-pressed", i === sel); });
    const show = deck ? free() : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; tray.innerHTML = show.map((c, i) => `<button type="button" class="dbK${card && card.i === i ? " on" : ""}" data-c="${c}" data-k="${i}" aria-pressed="${!!(card && card.i === i)}"${locked ? " disabled" : ""}>${c}</button>`).join("") || "<p>Every card is used.</p>"; tray.classList.toggle("few", !!deck);
    const e = N - 1 - sel, d = sel >= 0 ? s[sel] : null; line.classList.toggle("quiet", sel < 0 || locked); line.querySelectorAll(".pbB").forEach(x => { x.hidden = sel < 0 || !!deck || locked; x.disabled = b.v() === null; });
    line.querySelector("p").innerHTML = locked ? "" : sel < 0 ? (card ? "Now press a place." : "") : cov ? "&nbsp;" : d === null ? `Nothing in the ${PLACE[e]} yet.` : d === 0 ? `This 0 holds the ${PLACE[e]} place.` : `This <b>${d}</b> is worth <b>${d >= 1 && e >= 6 ? f(d * T(e - 6)) + " million" : f(d * T(e))}</b>.`;
  }
  const slotAt = ev => { const q = document.elementFromPoint(ev.clientX, ev.clientY), t = q && q.closest && q.closest(".dbS"); if(t && el.contains(t)) return +t.dataset.i; let best = -1, m = 46; slots.forEach((x, i) => { const r = x.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - ev.clientX, 0, ev.clientX - r.right), Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom)); if(d < m){ m = d; best = i; } }); return best; };
  const ghost = (c, t) => { const g = document.createElement("div"), r = t.getBoundingClientRect(); g.className = "dbG"; g.textContent = c; g.style.width = Math.max(46, r.width) + "px"; g.style.height = Math.max(56, Math.min(r.height, r.width * 1.3)) + "px"; g.style.fontSize = Math.max(30, r.width * .62) + "px"; document.body.appendChild(g); g._w = Math.max(46, r.width); g._h = Math.max(56, Math.min(r.height, r.width * 1.3)); return g; };
  const moveG = (g, ev) => { g.style.transform = `translate(${ev.clientX - g._w / 2}px,${ev.clientY - g._h * .6}px)`; const i = slotAt(ev); slots.forEach((x, j) => x.classList.toggle("hot", j === i)); return i; };
  BD.drag(tray, { from:".dbK", ok:t => !locked && !t.disabled, tap(t){ const c = +t.dataset.c; if(sel >= 0){ const i = sel; if(sel < N - 1 && s[sel + 1] === null) sel++; put(i, c); } else{ card = card && card.i === +t.dataset.k ? null : { c, i:+t.dataset.k }; paint(); } }, start(t, ev){ this.c = +t.dataset.c; this.g = ghost(this.c, t); t.classList.add("gone"); this.t = t; this.i = moveG(this.g, ev); }, move(x, y, ev){ this.i = moveG(this.g, ev); }, end(x, y, ev, gone){ this.g.remove(); slots.forEach(q => q.classList.remove("hot")); this.t.classList.remove("gone"); if(!gone && this.i >= 0){ sel = -1; put(this.i, this.c); } } });
  BD.drag(el.querySelector(".dbH"), { from:".dbS", ok:t => !locked, tap(t){ press(+t.dataset.i); }, start(t, ev){ const i = +t.dataset.i; this.i = -1; if(s[i] === null || cov){ this.g = null; return; } this.src = i; this.g = ghost(s[i], t); t.classList.add("gone"); this.i = moveG(this.g, ev); }, move(x, y, ev){ if(this.g) this.i = moveG(this.g, ev); }, end(x, y, ev, gone){ if(!this.g) return; this.g.remove(); slots.forEach(q => q.classList.remove("hot", "gone")); const q = s[this.src]; if(!gone && this.i >= 0 && this.i !== this.src){ sel = -1; put(this.i, q, this.src); } else if(!gone && this.i < 0){ s[this.src] = null; sel = -1; paint(); on("off", this.src); } } });
  BD.press(line, ".pbB", t => b.step(+t.dataset.st));
  function press(i){ if(card){ const c = card.c; sel = -1; put(i, c); return; } sel = sel === i ? -1 : i; paint(); on("sel", i); }
  /* keys: Enter on a card or a place, arrows do the rest; Backspace empties a place */
  el.addEventListener("click", ev => { const t = ev.target.closest("button"); if(!t) return; if(ev.detail !== 0) return; if(t.classList.contains("dbK")){ const c = +t.dataset.c, k = t.dataset.k; if(sel >= 0){ const i = sel; if(sel < N - 1 && s[sel + 1] === null) sel++; put(i, c); } else{ card = { c, i:+k }; paint(); } const n = tray.querySelector(`[data-k="${k}"]`) || tray.querySelector(".dbK"); if(n) n.focus(); } else if(t.classList.contains("dbS")) press(+t.dataset.i); });
  el.addEventListener("keydown", ev => { const t = ev.target.closest(".dbS"); if(!t || locked) return; const i = +t.dataset.i; if(ev.key === "Backspace" || ev.key === "Delete"){ ev.preventDefault(); ev.stopPropagation(); s[i] = null; paint(); on("off", i); } else if(/^\d$/.test(ev.key) && !deck){ ev.stopPropagation(); put(i, +ev.key); if(slots[i + 1]) slots[i + 1].focus(); } else if(ev.key === "ArrowRight" || ev.key === "ArrowLeft"){ ev.preventDefault(); ev.stopPropagation(); const q = slots[i + (ev.key === "ArrowRight" ? 1 : -1)]; if(q) q.focus(); } else if((ev.key === "ArrowUp" || ev.key === "ArrowDown") && b.v() !== null){ ev.preventDefault(); sel = i; b.step(ev.key === "ArrowUp" ? 1 : -1); slots[i].focus(); } });
  if(o.state) b.load(o.state); else paint();
  return b;
}
return { make, PLACE, ONEP, T };
})();
