/* The worksheet creator for Stages 2 and 3 (2 Jan 2027). PM.start({ name, code, stage2, sections:[{ id, name, small, make(level, help, i) -> { h(key), cls } }], sets, board })
   A section is one thing to do (PK.SKILLS), always in this order: make, name, write, compare, order, count, rename, put it right, explain. help = how much of the picture is drawn: 2 all, 1 started, 0 none.
   Every level ticked makes a sheet of its own with the same sections, so three groups can have the same page with different numbers or different help.
   Tasks are measured, then packed: at most eight to a page, and a page never cuts a task in two. The answer pages have the same tasks with their pictures drawn. */
var PM = (function(){
"use strict";
const $ = s => document.querySelector(s), LV = [["sweet", "Sweet"], ["mild", "Mild"], ["medium", "Medium"], ["spicy", "Spicy"]], HELP = { sweet:2, mild:1, medium:0, spicy:0 }, MAX = 8;
let C, on = ["sweet"], key = false, help = "level", num = {}, set = "one", sets = {}, brd = null, box;
const K = { on:false };
const A = (v, c) => `<span class="bl ${c || ""}">${K.on ? v : ""}</span>`, why = v => `<div class="why">${K.on ? v : ""}</div>`;
const helpOf = l => help === "level" ? HELP[l] : +help;
/* old: the tasks that are there already, so one more of something leaves the rest as it was */
function tasks(l, old){ const a = []; if(brd && C.board){ const t = C.board(brd, l); if(t) a.push(Object.assign({ sec:"From the board" }, t)); } C.sections.forEach(s => { for(let i = 0; i < (num[s.id] || 0); i++){ const o = (old || []).find(x => x.id === s.id && x.i === i), t = o || s.make(l, helpOf(l), i); a.push(Object.assign({}, t, { sec:s.name, id:s.id, i })); } }); return a; }
const tk = (t, i, k) => `<div class="tk ${t.cls || ""}"><span class="n">${i + 1}</span><div class="t">${k ? `<em class="sec">${t.sec}</em>` : ""}${t.h(k)}</div></div>`;
/* which tasks go on which page: measured on a page of the real width, with the answers in so neither copy can run over */
function pack(l){
  const L = sets[l]; if(L.pages) return L.pages; const pg = box.querySelector(".pg"), A1 = fill(L, pg, 0); if(A1.length < 2) return L.pages = A1; const left = L.left, A2 = fill(L, pg, 1); pg.classList.remove("tt"); if(A2.length < A1.length){ L.tight = true; return L.pages = A2; } L.left = left; return L.pages = A1;
}
function fill(L, pg, tight){
  pg.classList.toggle("tt", !!tight); const mm = box.querySelector(".mmx").getBoundingClientRect().width / 100, room = (297 - 11 - 9 - 7) * mm, head = 16 * mm, gap = (tight ? 2.4 : 3.6) * mm; let pages = [[]], y = head;
  const size = (t, i) => { K.on = true; box.querySelector(".m").innerHTML = tk(t, i, true); K.on = false; return box.querySelector(".m").firstElementChild.getBoundingClientRect().height; };
  L.forEach((t, i) => { const h = size(t, i) + gap, p = pages[pages.length - 1]; if(p.length && (y + h > room || p.length >= MAX)){ pages.push([]); y = head; } pages[pages.length - 1].push([t, i]); y += h; });
  /* one task on a page of its own looks like a mistake: bring the one before it */
  const z = pages[pages.length - 1], w = pages[pages.length - 2]; if(w && z.length === 1 && w.length > 2){ const t = w.pop(), h = size(t[0], t[1]) + gap; if(y + h < room){ z.unshift(t); y += h; } else w.push(t); }
  L.left = (room - y) / mm; return pages;
}
const page = (l, P, n, N, k) => { K.on = k; const last = n === N - 1, grow = P.some(x => /\bgr\b/.test(x[0].cls || "")), own = last && sets[l].left > (grow ? 100 : 46); const h = `<section class="pg${grow || own ? "" : " sp"}${sets[l].tight ? " tt" : ""}" data-level="${l}"${k ? " data-key" : ""}><div class="hd"><b>${C.name}</b><i>${LV.find(x => x[0] === l)[1]}${k ? ": answers" : ""}</i>${k || n ? "" : "<u>Name</u>"}</div>${P.map(x => tk(x[0], x[1], k)).join("")}${own ? `<div class="tk gr"><span class="n">${sets[l].length + 1}</span><div class="t"><p>Make up a question like number ${Math.min(sets[l].length, 2)}. Swap with a partner.</p>${why("Many answers. Check one with the pair who wrote it.")}</div></div>` : ""}<div class="ft"><span>millsmathstools.au</span><span>${N > 1 ? `Page ${n + 1} of ${N}` : ""}</span><span>${C.code}</span></div></section>`; K.on = false; return h; };
function draw(fresh){
  if(fresh === true) sets = {}; LV.forEach(l => { const s = sets[l[0]]; if(on.includes(l[0]) && (!s || fresh === "num")) sets[l[0]] = tasks(l[0], s); });
  const L = LV.map(l => l[0]).filter(l => on.includes(l)), all = k => L.map(l => pack(l).map((P, n, a) => `<div class="pgw">${page(l, P, n, a.length, k)}</div>`).join("")).join("");
  const none = !L.some(l => sets[l].length); $("#pages").innerHTML = none ? '<p class="none">Choose at least one thing to do.</p>' : all(false) + (key ? all(true) : ""); paint(); fit();
  const n = L.reduce((t, l) => t + pack(l).length, 0); $("#pmN").textContent = none ? "" : `${n} page${n === 1 ? "" : "s"}${key ? `, and ${n} of answers` : ""}`; $("#psPrint").disabled = none;
}
function paint(){
  const P = (q, f) => document.querySelectorAll(q).forEach(b => b.setAttribute("aria-pressed", f(b.dataset))); P("[data-lv]", d => on.includes(d.lv)); P("[data-help]", d => d.help === String(help)); P("[data-set]", d => d.set === set); P("[data-stage]", d => (d.stage === "2") === !!C.stage2); $("#psKey").setAttribute("aria-pressed", key);
  C.sections.forEach(s => { const r = $(`[data-sec="${s.id}"]`), v = num[s.id] || 0; r.classList.toggle("off", !v); r.querySelector("b").textContent = v; r.querySelector('[data-d="-1"]').disabled = !v; r.querySelector('[data-d="1"]').disabled = v >= 6; });
  $("#pmBoard").hidden = !brd;
}
function use(id){ const s = C.sets[id]; set = id; num = Object.assign({}, s.num); help = s.help || "level"; if(s.levels) on = s.levels.slice(); }
function fit(){ const w = 210 * 96 / 25.4, h = 297 * 96 / 25.4, z = Math.min(1, (document.documentElement.clientWidth - 20) / w); document.querySelectorAll(".pgw").forEach(p => { p.style.width = w * z + "px"; p.style.height = h * z + "px"; const g = p.firstElementChild; g.style.transform = z < 1 ? `scale(${z})` : ""; g.style.transformOrigin = "0 0"; }); }
function start(cfg){
  C = cfg; const q = new URLSearchParams(location.search), l = (q.get("level") || "").split(",").filter(x => LV.some(y => y[0] === x));
  $("#pmSets").innerHTML = Object.keys(C.sets).map(k => `<button class="chip" type="button" data-set="${k}">${C.sets[k].name}</button>`).join("");
  $("#pmSecs").innerHTML = C.sections.map(s => `<div class="sc" data-sec="${s.id}"><span>${s.name}<small>${s.small}</small></span><div><button type="button" data-d="-1" aria-label="${s.name}: one fewer">&minus;</button><b></b><button type="button" data-d="1" aria-label="${s.name}: one more">+</button></div></div>`).join("");
  box = document.createElement("div"); box.className = "probe"; box.setAttribute("aria-hidden", "true"); box.innerHTML = '<div class="mmx"></div><section class="pg" data-key><div class="m"></div></section>'; document.body.appendChild(box);
  use(C.sets[q.get("set")] ? q.get("set") : "one"); if(l.length) on = l; if(q.get("board")){ brd = Object.fromEntries(q); if(!C.board || !C.board(brd, on[0])) brd = null; }
  document.addEventListener("click", e => { const t = e.target.closest("button"); if(!t) return; const d = t.dataset;
    if(d.lv){ on = on.includes(d.lv) ? (on.length > 1 ? on.filter(x => x !== d.lv) : on) : on.concat(d.lv); draw(); } else if(d.set){ const was = on.slice(); use(d.set); if(!C.sets[d.set].levels) on = was; draw(true); } else if(d.help){ help = d.help; set = ""; draw(true); }
    else if(d.d){ const id = t.closest("[data-sec]").dataset.sec; num[id] = Math.max(0, Math.min(6, (num[id] || 0) + +d.d)); set = ""; draw("num"); } else if(t.id === "psKey"){ key = !key; draw(); } else if(t.id === "psNew") draw(true); else if(t.id === "psPrint") window.print(); else if(t.id === "pmOff"){ brd = null; draw("num"); }
    else if(d.stage){ const u = new URLSearchParams(); if(d.stage === "2") u.set("stage", "2"); u.set("level", on.join(",")); if(set) u.set("set", set); location.search = u; } });
  addEventListener("resize", fit); const go = () => draw(true); if(document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
}
return { start, A, why, K, draw, get sets(){ return sets; }, set(o){ if(o.on) on = o.on; if(o.key !== undefined) key = o.key; if(o.num) num = o.num; if(o.help !== undefined) help = o.help; if(o.use) { const k = on; use(o.use); if(!C.sets[o.use].levels) on = k; } draw(true); }, get st(){ return { on, key, help, num, set }; } };
})();
