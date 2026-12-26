/* ================= relate/twin.js: new tabs on an older tool =================
   An older tool has its own code for its tabs, and they stay as they are. New tabs use the relate kit (stage.js) in a function of their own.
   Both are on one page, with one row of tabs, one top bar and one MMTShell. Only one of the two is on at a time.
     In the page:  class twA on what belongs to the older tabs (its board, its side panel, #setOld its settings), class twB on what belongs to the new ones;
                   #oldSteps in the older panel: the row of step buttons moves there while an older tab is on.
     TWIN.tab(3, "mode3", "new")   tab 3, its button, whose it is · TWIN.shell("old") used in place of MMTShell by each side · TWIN.enter("new", f) runs f when that side comes on
     TWIN.start(names)             last of all. names = { old:"New pair", new:"New question" }: the words on the button in the top bar. ?tab=3 opens tab 3
   ================= */
const TWIN = (() => {
  "use strict";
  const real = MMTShell, $ = id => document.getElementById(id), app = $("app"), H = {}, IN = {}, T = {}, row = document.querySelector(".stepRow"), home = row.parentElement;
  let on = "old", sh = null, names = {};
  const cur = () => H[on] || {}, call = f => (...a) => { const h = cur(); return h[f] ? h[f](...a) : undefined; };
  const cls = old => [app, document.body].forEach(e => { e.classList.toggle("twOld", old); e.classList.toggle("twNew", !old); }); cls(true);
  function make(store){
    sh = real({ store, layout:call("layout"), render:call("render"), next:call("next"), back:call("back"), again:call("again"), all:call("all"), newQ:call("newQ"), escape:call("escape"),
      busyResize:() => !!call("busyResize")(), key:e => { if(T[e.key]){ go(e.key); return true; } return call("key")(e) === true; } });
  }
  function show(who){
    if(who === on) return;
    on = who; const old = who === "old";
    cls(old);
    (old ? $("oldSteps") : home).appendChild(row);
    paint(); sh.closeMenus(); if(IN[who]) IN[who](); call("layout")(); call("render")();
  }
  function paint(){ $("setOld").hidden = on !== "old"; $("setNew").hidden = on !== "new"; if(names[on]){ $("newBtn").textContent = names[on]; $("newBtn").title = names[on] + " (Enter)"; } Object.values(T).forEach(t => { if(t.who !== on) $(t.id).setAttribute("aria-selected", "false"); }); }
  const go = n => { if(T[n]) $(T[n].id).click(); };
  return {
    tab(n, id, who){ T[n] = { id, who }; $(id).addEventListener("click", () => show(who), true); },
    /* one real shell, made by the first side to ask; each side only speaks through it while it is on */
    shell:who => o => { H[who] = o; if(!sh) make(o.store); return Object.assign(Object.create(sh), { story:(...a) => { if(on === who) sh.story(...a); } }); },
    enter(who, f){ IN[who] = f; },
    start(n){ names = n; if(on === "old") $("oldSteps").appendChild(row); paint(); call("render")(); const t = new URLSearchParams(location.search).get("tab"); if(T[t]) go(t); },
    get on(){ return on; }, go
  };
})();
