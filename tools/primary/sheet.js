/* One-page worksheets (Stages 2 and 3). PS.start({ name, code, tasks(level) -> [{ h(key) -> html, cls }] }).
   One ticked level is one page, and its answers are a page of their own. New numbers every time. */
var PS = (function(){
"use strict";
const $ = s => document.querySelector(s), LV = [["sweet", "Sweet"], ["mild", "Mild"], ["medium", "Medium"], ["spicy", "Spicy"]];
let C, on = ["sweet"], key = false, sets = {};
const K = { on:false };                                   /* true while an answer page is being written */
const A = (v, c) => `<span class="bl ${c || ""}">${K.on ? v : ""}</span>`;      /* a gap, with its answer on the answer page */
const why = v => `<div class="why">${K.on ? v : ""}</div>`;
const page = (l, k) => { K.on = k; const h = `<section class="pg" data-level="${l}"${k ? " data-key" : ""}><div class="hd"><b>${C.name}</b><i>${LV.find(x => x[0] === l)[1]}${k ? ": answers" : ""}</i>${k ? "" : "<u>Name</u>"}</div>${sets[l].map((t, i) => `<div class="tk ${t.cls || ""}"><span class="n">${i + 1}</span><div class="t">${t.h(k)}</div></div>`).join("")}<div class="ft"><span>millsmathstools.au</span><span>${C.code}</span></div></section>`; K.on = false; return h; };
function draw(fresh){
  if(fresh) sets = {}; LV.forEach(l => { if(on.includes(l[0]) && !sets[l[0]]) sets[l[0]] = C.tasks(l[0]); });
  const L = LV.map(l => l[0]).filter(l => on.includes(l)); $("#pages").innerHTML = L.map(l => `<div class="pgw">${page(l, false)}</div>`).join("") + (key ? L.map(l => `<div class="pgw">${page(l, true)}</div>`).join("") : "");
  document.querySelectorAll("[data-lv]").forEach(b => b.setAttribute("aria-pressed", on.includes(b.dataset.lv))); $("#psKey").setAttribute("aria-pressed", key); document.querySelectorAll("[data-stage]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.stage === "2") === !!C.stage2)); fit();
}
function fit(){ const w = 210 * 96 / 25.4, h = 297 * 96 / 25.4, z = Math.min(1, (document.documentElement.clientWidth - 20) / w); document.querySelectorAll(".pgw").forEach(p => { p.style.width = w * z + "px"; p.style.height = h * z + "px"; const g = p.firstElementChild; g.style.transform = z < 1 ? `scale(${z})` : ""; g.style.transformOrigin = "0 0"; }); }
function start(cfg){
  C = cfg; const q = new URLSearchParams(location.search), l = (q.get("level") || "").split(",").filter(x => LV.some(y => y[0] === x)); if(l.length) on = l;
  document.addEventListener("click", e => { const t = e.target.closest("button"); if(!t) return; const d = t.dataset;
    if(d.lv){ on = on.includes(d.lv) ? (on.length > 1 ? on.filter(x => x !== d.lv) : on) : on.concat(d.lv); draw(); } else if(t.id === "psKey"){ key = !key; draw(); } else if(t.id === "psNew") draw(true); else if(t.id === "psPrint") window.print();
    else if(d.stage){ d.stage === "2" ? q.set("stage", "2") : q.delete("stage"); q.set("level", on.join(",")); location.search = q; } });
  addEventListener("resize", fit); draw(true);
}
return { start, A, why, K, draw, get sets(){ return sets; }, set:(o, k) => { on = o; key = k; draw(true); } };
})();
