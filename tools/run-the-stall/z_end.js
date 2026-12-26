/* =====================================================================
   THE END: the certificate, saving, levels, the calculator and the wiring
   ===================================================================== */
/*@DOCK@*/
const Calc = MMT_DOCK({ key:"mmt.runTheStall.calc", input:() => V.box, put:(box, text, v) => { box.value = String(+(+v).toPrecision(8)); V.val = box.value; box.focus({ preventScroll:true }); if(innerWidth <= 560) setTimeout(() => Calc.toggle(false), 750); return true; }, opened:() => { if(Q) Q.calc = true; } });
const isPart = () => !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial());
function tallySkills(){ const t = {}; doneM().forEach(m => { const z = t[m.skill] = t[m.skill] || [0, 0]; z[1]++; if(m.first) z[0]++; }); return t; }
function finish(){
  const n = isPart() ? attempted() : TOTAL, ok = correct(), pct = n ? Math.round(ok / n * 100) : 0, L = LEVELS[Q.level], T = tallySkills(), st = Q.days.reduce((a, z) => a + (z && z.stars || 0), 0), tin = tinT();
  $("certTitle").textContent = isPart() ? "Work so far" : "The fair is over";
  $("certScore").innerHTML = `<b>${ok} / ${n}</b>`; $("certLine").innerHTML = `Right first time &middot; ${L.name} &middot; ${pct}%`;
  $("certDays").innerHTML = DAYS.map((x, i) => { const z = Q.days[i]; return `<div class="cd d${i}"><b>${x.name}</b><span>${z && z.stars != null ? "★".repeat(z.stars) + "☆".repeat(3 - z.stars) : "not finished"}</span><small>${z && z.stars != null ? M(dayAvg(z.s, z.F, z.final)) : ""}</small></div>`; }).join("");
  $("certTalk").innerHTML = `${B(M(tin))} raised for the school on three average days.`.replace("three average days", Q.days.filter(z => z && z.stars != null).length === 3 ? "three average days" : "the days you finished");
  const ks = Object.keys(SKILLS).filter(k => T[k]); $("certBreak").innerHTML = ks.map(k => `<div class="cbL"><span>${SKILLS[k]}</span><b class="${T[k][0] === T[k][1] ? "full" : ""}">${T[k][0]} / ${T[k][1]}</b></div>`).join("");
  $("certModal").classList.add("open"); $("progressFill").style.width = "100%"; if(!isPart() && pct >= 80) confetti(1);
  if(!Q.saved){
    Q.saved = true; try{ sessionStorage.removeItem(KEY); } catch(e){}
    /* what is saved: a score, which skills were right, and three counts. Never an answer */
    const types = ks.map(k => ({ typeId:k, label:SKILLS[k], correct:T[k][0], total:T[k][1] })).concat(["level:" + Q.level, "stars:" + st, "raised:" + tin, "help:" + (Q.help || 0), "calc:" + (!Calc.allowed ? "off" : Q.calc ? "used" : "unused")]);
    if(window.MMTSave) window.MMTSave(Object.assign({ tool:"run-the-stall-student-game", topic:"statistics-probability", level:L.name, levelKey:Q.level, score:ok, total:n, percent:pct, masteryTopic:"run-the-stall", types, certificateText:`Run the Stall — ${L.name}: ${ok}/${n}, ${st} of 9 stars` }, window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {}));
  }
}
const CONF = ["#2563eb", "#22c55e", "#f59e0b", "#ec4899", "#7c3aed", "#ef4444", "#14b8a6"];
function confetti(k){
  if(reduceMotion || window.__RTS_FAST__) return; const h = document.createElement("div"); h.className = "confetti"; h.setAttribute("aria-hidden", "true"); document.body.appendChild(h); const n = Math.round(60 * (k || 1)), A = [];
  for(let i = 0; i < n; i++){ const e = document.createElement("i"), s = 6 + Math.random() * 7; e.style.cssText = `width:${s}px;height:${s * .6}px;background:${CONF[i % CONF.length]}`; h.appendChild(e); A.push({ e, x:innerWidth * (.15 + Math.random() * .7), y:-20 - Math.random() * innerHeight * .3, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, r:Math.random() * 360, w:(Math.random() - .5) * 18 }); }
  const t0 = performance.now(); (function f(now){ const t = now - t0; A.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += .06; b.r += b.w; b.e.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) rotate(${b.r.toFixed(0)}deg)`; b.e.style.opacity = t > 1400 ? Math.max(0, 1 - (t - 1400) / 700) : 1; }); if(t < 2200) requestAnimationFrame(f); else h.remove(); })(t0);
}

/* ---------------- levels ---------------- */
const openM = id => $(id).classList.add("open"), shutM = id => $(id).classList.remove("open");
function levelsH(){
  let sv = null; try{ sv = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch(e){} if(sv && (sv.saved || !sv.days || !sv.days[sv.at])) sv = null; const on = Q && !Q.saved && D && !(Q.at === 0 && D.scr === "build" && !Q.free);
  $("lvlList").innerHTML = (on ? `<button class="lvlRow resume" type="button" data-k="back"><span class="lvlIco">↩</span><strong>Back to my stall</strong><span class="d">${Q.free ? "Your own stall" : LEVELS[Q.level].name + ", " + DAYS[Q.at].name}</span><span class="go">›</span></button>` : !Q && sv ? `<button class="lvlRow resume" type="button" data-k="resume"><span class="lvlIco">↩</span><strong>Carry on</strong><span class="d">${LEVELS[sv.level].name}, ${DAYS[sv.at].name}</span><span class="go">›</span></button>` : "") + ORDER.map(k => `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${LEVELS[k].ico}</span><strong>${LEVELS[k].name}</strong><span class="d">${LV_D[k]}</span><span class="go">›</span></button>`).join("") + `<button class="lvlRow own" type="button" data-k="free"><span class="lvlIco">🎪</span><strong>Your own stall</strong><span class="d">Build anything and test it. No questions, nothing saved.</span><span class="go">›</span></button>`;
}
function showLevels(){ levelsH(); shutM("certModal"); openM("levelModal"); const b = $("lvlList").querySelector("button"); if(b && !document.getElementById("mmtLoginOverlay")) b.focus({ preventScroll:true }); }
function chip(){ const c = $("levelChip"); c.hidden = false; c.className = "lvlChip " + (Q.free ? "" : Q.level); c.textContent = Q.free ? "Own stall" : LEVELS[Q.level].name; $("mmtSubmitSlot").hidden = !!Q.free; }
function start(k){
  shutM("levelModal"); shutM("certModal");
  if(k === "back") return; if(k === "resume"){ try{ Q = JSON.parse(sessionStorage.getItem(KEY)); D = Q.days[Q.at]; } catch(e){ Q = null; } if(!Q || !D) return showLevels(); chip(); enter(D.scr, true); tick(); return; }
  if(k === "free"){ Q = { free:true, at:0, days:[], level:"mild" }; D = freeDay("throw"); } else { Q = { level:k, at:0, days:[newDay(k, 0)], calc:Calc.open }; D = Q.days[0]; }
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset(); chip(); enter("build"); tick();
}

/* ---------------- wiring ---------------- */
let rz = 0; function resized(){ cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { sizeBoard(); drawB(); if(Calc.keepOnScreen) Calc.keepOnScreen(); }); }
(function boot(){
  sizeBoard(); Calc.build();
  $("card").addEventListener("click", e => { const b = e.target.closest("[data-act]"); if(b && !b.disabled) act(b.dataset.act, b.dataset.v); });
  $("bTools").addEventListener("click", e => { const b = e.target.closest("[data-act]"); if(b) act(b.dataset.act, b.dataset.v); });
  $("lvlList").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if(b) start(b.dataset.k); });
  $("menuBtn").addEventListener("click", showLevels); $("againBtn").addEventListener("click", () => start(Q.level)); $("changeLvlBtn").addEventListener("click", showLevels); $("freeBtn").addEventListener("click", () => start("free"));
  $("copyBtn").addEventListener("click", () => { const n = isPart() ? attempted() : TOTAL, t = `Run the Stall, ${LEVELS[Q.level].name}: ${correct()} / ${n} right first time, ${M(tinT())} raised.`; const ok = () => { $("copyBtn").textContent = "Copied"; setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1500); }; if(navigator.clipboard) navigator.clipboard.writeText(t).then(ok, () => {}); });
  /* the "Explore more" menu, written into the page by tools/build-links.mjs */
  { const b = $("toolsBtn"), m = $("toolsMenu"), set = on => { m.classList.toggle("open", on); b.setAttribute("aria-expanded", String(on)); };
    if(b && m){ b.addEventListener("click", () => set(!m.classList.contains("open"))); document.addEventListener("click", e => { if(m.classList.contains("open") && !m.contains(e.target) && !b.contains(e.target)) set(false); }, true); document.addEventListener("keydown", e => { if(e.key === "Escape" && m.classList.contains("open")){ set(false); b.focus(); } }); } }
  const bd = $("board"); bd.addEventListener("pointerdown", boardDown); bd.addEventListener("pointermove", boardMove); ["pointerup", "pointercancel"].forEach(k => bd.addEventListener(k, () => { drag = null; }));
  document.addEventListener("keydown", e => {
    if(e.ctrlKey || e.metaKey || e.altKey) return; const m = document.querySelector(".modalBack.open"); if(e.key === "Escape" && $("levelModal").classList.contains("open") && Q && !Q.saved) return shutM("levelModal"); if(m || !D) return;
    if(e.key === "Enter"){ const t = e.target; if(t && t.closest && t.closest("button, a, select") && t.id !== "goB") return; const b = $("goB"); if(b && !b.disabled && !(document.getElementById("mmtLoginOverlay") && document.getElementById("mmtLoginOverlay").style.display !== "none")){ e.preventDefault(); b.click(); } }
  });
  if(window.ResizeObserver) new ResizeObserver(resized).observe($("boardWrap")); addEventListener("resize", resized);
  import("/portal/shared/earlySubmit.js").then(m => { m.MMTSubmit.register({ progress:() => ({ attempted:Q && !Q.free ? attempted() : 0, correct:Q && !Q.free ? correct() : 0, quizLength:TOTAL }), finish }); }).catch(() => {});
  const k = (new URLSearchParams(location.search).get("level") || "").toLowerCase(); if(ORDER.includes(k)) start(k); else if(k === "own") start("free"); else showLevels();
  window.__RTS__ = { get Q(){ return Q; }, get D(){ return D; }, V, G, start, enter, act, next, askOf, readAns, markAns, chance, ends, goCost, avgProfit, dayAvg, dayPlay, bestPrice, fits, allStalls, PLAN, DAYS, TARGETS, oneDay, manyDays, crowdOf, newDay, goOnce, emptyT, addT, winT, stopT, draw:drawB, paint };
})();
