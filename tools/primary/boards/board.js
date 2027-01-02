/* A board that is worked by hand (2 Jan 2027). The same board is used by the teacher (BD.page), in the student quiz (BD.ask) and, drawn by its own draw(), on paper.
   A board is an object made by PB.make or DB.make: state(), load(state), v() its value (null while it has gaps), lock(x), cover(x), fresh(), set(v), on(type).
   BD.page({ id, name, make(host, on), words(b), digits(b), msg(type, b, x), hello, goals:{ sweet:[…] }, start(level), sheet(b) }) is a page of the tool:
   lab:{ w:"Name", d:"Number", clear:"Open all", next } changes what the two cards and the button are called; key(b) -> this name as text, for a board where one number has many: the names found are listed under the board until the number changes (item(b) -> how one is written there, lab.n the heading).
   covered:"wd": these cards start covered, at the opening, at each goal and for each new number, until someone presses Show (Jeff, 2 Jan 2027). Teacher has a setting for it, kept under P.set. keep:"p": always covered at the start, whatever the setting.
   cards:"w": no second card. eye:[show, hide]: what the button on the board says. bare:true: the list says no more than the board does, so a covered name doesn't hide it.
   a goal is { q, want(b) -> true, yes(b), start:state, cover:"wd" (covered as well as what always is), show:"w" (not covered in this goal), near(b) -> a hint, cards:[…], find:4 (that many different names; ok(b) -> which of them count), count(b, type, x) -> true for one step of the count (the words and digits cover themselves), or a line of help }. */
var BD = (function(){
/* press and hold: a small movement is a press, more is a drag. ok(t) says if it may start; start(t, event, x0, y0) has the place where it was first pressed; end(x, y, event, gone) has gone:true if it was broken off */
/* after a tap the browser sends a click to whatever is under the finger by then. If the page has moved, that can be another button: it is not meant */
function own(t){ const c = e => { if(!t.contains(e.target)){ e.stopPropagation(); e.preventDefault(); } }, off = () => window.removeEventListener("click", c, true); window.addEventListener("click", c, { capture:true, once:true }); setTimeout(off, 420); }
function drag(el, h){
  el.addEventListener("pointerdown", ev => {
    if(ev.button > 0 || drag.busy) return; const t = h.from ? ev.target.closest(h.from) : el; if(!t || !el.contains(t) || (h.ok && !h.ok(t))) return;
    const x0 = ev.clientX, y0 = ev.clientY, id = ev.pointerId; let on = false; drag.busy = true; if(h.now) ev.preventDefault();
    const move = e => { if(e.pointerId !== id) return; if(!on){ if(Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return; on = true; document.body.classList.add("dragging"); h.start && h.start(t, e, x0, y0); } e.preventDefault(); h.move && h.move(e.clientX, e.clientY, e, t); };
    const done = (e, gone) => { if(e.pointerId !== id) return; ["pointermove", "pointerup", "pointercancel"].forEach((n, i) => window.removeEventListener(n, [move, up, cancel][i], { passive:false })); drag.busy = false; document.body.classList.remove("dragging"); if(on) h.end && h.end(e.clientX, e.clientY, e, gone); else if(!gone && h.tap){ if(e.pointerType === "touch") own(t); h.tap(t, e); } };
    const up = e => done(e, false), cancel = e => done(e, true);
    window.addEventListener("pointermove", move, { passive:false }); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", cancel);
  });
}
/* a button that is heard the moment the finger lifts: just after a drag, a browser may not count the next tap as a click */
function press(el, from, fn){ drag(el, { from, ok:t => !t.disabled, tap:fn }); el.addEventListener("click", ev => { const t = ev.target.closest(from); if(t && ev.detail === 0 && !t.disabled) fn(t); }); }
const ear = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.400a8 8 0 0 1 0 11.200"/></svg>';

/* ================================================================ the teacher's page */
function page(P){
  const lab = Object.assign({ w:"Words", d:"Digits", clear:"Clear", n:"Names so far", nw:"New number", ask:"What number is it?" }, P.lab), two = !/^w$/.test(P.cards || ""), pk = "cov." + (P.set || P.id); let b, main, names = [], nv = null, cov = { p:false, w:false, d:false }, past = [], now = null, goal = -1, met = false, msg = "", level = "sweet", saved = null, steps = 0;
  const $ = s => main.querySelector(s), G = () => P.goals[level] || [], g = () => G()[goal] || null;
  /* what starts covered */
  const hid = () => { const s = PK.pref(pk); return s === undefined ? !!P.covered : s; };
  const cover0 = q => { let s = (P.keep || "") + (hid() ? (P.covered || "wd") + (q && q.cover || "") : !q ? "" : q.cover !== undefined ? q.cover : q.count || level === "sweet" ? "" : "wd"); if(q && q.show) q.show.split("").forEach(k => { s = s.split(k).join(""); }); return { p:s.includes("p"), w:s.includes("w"), d:s.includes("d") }; };
  const say = () => { const x = g(); return PK.plain((x ? x.q : P.hello) + " " + (msg || "") + (cov.w ? "" : " " + P.words(b))); };
  function on(type, bd, x){
    if(!b) return; if(type === "move"){ lines(); return; } if(type === "sel"){ now = JSON.stringify(b.state()); paint(); return; }
    if(type === "full" || type === "none"){ msg = P.msg(type, b, x) || msg; paint(); return; }
    const had = names.length, same = P.key && type !== "load" && list(true); const s = JSON.stringify(b.state()); if(now && s !== now){ past.push(now); if(past.length > 60) past.shift(); } now = s; msg = P.msg(type, b, x) || ""; const q = g();
    if(q && !met && type !== "load"){
      if(q.count){ const r = q.count(b, type, x); if(r === true){ if(!q.want(b)){ if(lab.next) msg = lab.next; else{ cov.w = cov.d = true; msg = "What number is it now? Say it, then press to look."; } } } else if(r) msg = r; }
      if(q.find){ if(same === "old" && names.length < q.find) msg = "You have that one already."; else if(names.length > had) msg = `<strong>${names.length} of ${q.find}.</strong>`; }
      if(q.find ? names.length >= q.find : q.want(b)){ met = true; cov.w = cov.d = false; msg = "<strong>Yes.</strong> " + q.yes(b); }
      else if(q.near){ const h = q.near(b); if(h) msg = h; }
    } paint();
  }
  /* the names found for this number, newest last. true: this one may count */
  function list(add){ if(!P.key) return ""; const v = b.v(), k = P.key(b), q = g(); if(v !== nv){ nv = v; names = []; } if(!k || names.some(t => t.k === k)) return "old"; if(add && !(q && q.ok && !q.ok(b))){ names.push({ k, h:P.item ? P.item(b) : k }); return "new"; } return ""; }
  function lines(){ $('[data-cov="w"] b').innerHTML = cov.w ? "?" : P.words(b); if(two) $('[data-cov="d"] b').innerHTML = cov.d ? "?" : P.digits(b); }
  function paint(){
    if(b.quiet) b.quiet(cov.w, cov.d); lines(); const q = g();
    (two ? ["w", "d"] : ["w"]).forEach(k => { const c = $(`[data-cov="${k}"]`); c.classList.toggle("hid", cov[k]); c.setAttribute("aria-pressed", cov[k]); c.querySelector("i").textContent = cov[k] ? "Show" : "Cover"; c.setAttribute("aria-label", (cov[k] ? "Show the " : "Cover the ") + (k === "w" ? lab.w : lab.d).toLowerCase()); });
    const pc = $('[data-cov="p"]'); const e2 = P.eye || ["Show", "Cover"]; pc.textContent = cov.p ? e2[0] : e2[1]; pc.setAttribute("aria-pressed", cov.p); if(!P.eye) pc.setAttribute("aria-label", cov.p ? "Show the picture" : "Cover the picture"); b.cover(cov.p);
    $(".bdQ").innerHTML = q ? q.q : P.hello; $(".bdTop small").innerHTML = q ? `Goal ${goal + 1} of ${G().length}: ${{ sweet:"Sweet", mild:"Mild", medium:"Medium", spicy:"Spicy" }[level]}` : P.tag || ""; const m = $(".bdMsg"); m.innerHTML = msg; m.className = "bdMsg" + (met ? " ok" : "");
    $(".bdGoal").textContent = goal < 0 ? "Set a goal" : goal < G().length - 1 ? "Next goal" : "Goals again"; $(".bdGoal").classList.toggle("quiet", goal >= 0 && !met); $(".bdUndo").disabled = !past.length; $(".bdFree").hidden = goal < 0;
    /* the names it has had so far, in the order they were found. If there are too many for the room, the oldest go */
    const nl = $(".bdN"); if(nl){ /* while the name is covered, the one on the board is a ? here too */
      const k = P.key(b), q1 = cov.w && !P.bare, c3 = k + "|" + names.map(t => t.k).join("|") + innerWidth + q1; nl.classList.toggle("no", cov.p || !names.some(t => !q1 || t.k !== k)); if(nl._h !== c3){ nl._h = c3; nl.innerHTML = `<em>${lab.n}</em><div>${names.map(t => `<p${t.k === k ? ' class="now"' : ""}>${q1 && t.k === k ? "?" : t.h}</p>`).join("")}</div>`; const d = nl.lastChild; while(d.children.length > 1 && d.scrollHeight > d.clientHeight + 1) d.removeChild(d.querySelector("p:not(.now)")); } }
    /* a long question is written a little smaller, so that the reply fits under it; if it still doesn't, the reply is the part that is seen */
    const a = $(".bdAsk"); for(const z of [1, .9, .82, .74, .66]){ a.style.setProperty("--q", z); if(z < .7 && parseFloat(getComputedStyle($(".bdQ")).fontSize) < 18){ a.style.setProperty("--q", .74); break; } if(a.scrollHeight <= a.clientHeight + 1) break; } a.scrollTop = msg ? a.scrollHeight : 0;
    const x = P.extra && P.extra(b), xb = $(".bdX"); xb.hidden = !x; if(x) xb.textContent = x[0]; xb.onclick = x ? () => x[1](b) : null;
  }
  function setGoal(i){ goal = i; met = false; steps = 0; past = []; const q = g(); cov = cover0(q); if(q){ b.load(q.start || P.start(level)); b.only && b.only(q.cards || null); } else b.only && b.only(null); nv = null; names = []; list(true); now = JSON.stringify(b.state()); msg = q && q.tip || ""; paint(); }
  const api = {
    id:P.id, name:P.name, icon:P.icon,
    mount(m, lv){
      main = m; level = lv; main.innerHTML = `<section class="bdBoard" aria-label="The board"><div class="bdHost"></div>${P.key ? '<div class="bdN" aria-live="off"></div>' : ""}<button type="button" class="bdEye" data-cov="p"></button></section>
      <section class="bdSide"><div class="bdAsk"><button type="button" class="bdEar" aria-label="Read it to me">${ear}</button><div class="bdTop"><small></small></div><h2 class="bdQ"></h2><p class="bdMsg" aria-live="polite"></p><button type="button" class="act bdX" hidden></button></div>
      <button type="button" class="bdCard" data-cov="w"><small>${lab.w}</small><b></b><i></i></button>${two ? `<button type="button" class="bdCard num" data-cov="d"><small>${lab.d}</small><b></b><i></i></button>` : ""}
      <div class="bdB"><button type="button" class="fb next bdGoal"></button><button type="button" class="fb bdNew">${lab.nw}</button><div class="bdB2"><button type="button" class="fb bdUndo">Undo</button><button type="button" class="fb bdClear">${lab.clear}</button><button type="button" class="fb bdFree">No goal</button></div></div></section>`;
      b = null; const B = P.make($(".bdHost"), on); b = B; if(saved && saved.level === level){ b.load(saved.b); goal = saved.goal; cov = saved.cov; met = saved.met; past = saved.past; msg = saved.msg; names = saved.names; nv = saved.nv; if(g() && b.only) b.only(g().cards || null); } else{ b.load(P.start(level)); goal = -1; met = false; past = []; cov = cover0(); msg = ""; nv = null; names = []; list(true); } now = JSON.stringify(b.state()); paint();
      /* the words are fitted to their card again once the page's own font is here */
      const F = document.fonts; if(F && F.status !== "loaded" && F.ready) F.ready.then(() => { if(b === B) paint(); });
      main.onclick = e => { const t = e.target.closest("button"); if(!t) return; if(t.dataset.cov){ const k = t.dataset.cov; cov[k] = !cov[k]; paint(); } else if(t.classList.contains("bdGoal")) setGoal(goal < G().length - 1 ? goal + 1 : 0); else if(t.classList.contains("bdFree")){ goal = -1; met = false; msg = ""; cov = cover0(); b.only && b.only(null); paint(); } else if(t.classList.contains("bdNew")) fresh(); else if(t.classList.contains("bdUndo")) undo(); else if(t.classList.contains("bdClear")) b.clear(); else if(t.classList.contains("bdEar")) PK.read(); };
    },
    leave(){ if(!b) return; saved = { level, b:b.state(), goal, cov, met, past, msg, names, nv }; b.stop && b.stop(); main.onclick = null; b = null; },
    level(l){ saved = null; const m = main; api.leave(); saved = null; api.mount(m, l); }, say, fresh, get b(){ return b; }, setGoal, goals:P.goals, undo, sheet:() => `<h3>${two ? `${lab.w} and ${lab.d.toLowerCase()}` : lab.w}, at the start</h3><div class="seg" role="group" aria-label="At the start"><button type="button" data-bcov="1" aria-pressed="${hid()}">Covered</button><button type="button" data-bcov="0" aria-pressed="${!hid()}">Showing</button></div>` + (P.sheet ? P.sheet(b) : ""), covers:x => { PK.pref(pk, x); cov = cover0(met ? null : g()); paint(); }, put:(v, k) => { const r = P.put ? P.put(b, v, k) : false; if(r !== false){ now = JSON.stringify(b.state()); goal = -1; met = false; msg = ""; cov = cover0(); list(true); paint(); } return r; }, print:() => P.print ? P.print(b) : "", get cov(){ return cov; }, get st(){ return { goal, met, msg, past:past.length, names:names.slice() }; }
  };
  /* a new number: it starts covered if the tool does; if not, covered cards stay covered, so it can be asked about */
  function fresh(){ goal = -1; met = false; b.only && b.only(null); b.fresh(); list(true); if(hid()) cov = cover0(); msg = cov.w || cov.d ? lab.ask : ""; paint(); }
  function undo(){ if(!past.length) return; const s = past.pop(); b.load(JSON.parse(s)); now = s; met = false; msg = ""; paint(); }
  let rz = 0; addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if(b) paint(); }); });      /* a tablet that is turned */
  return api;
}

/* ================================================================ a question answered on the board, in the quiz
   BD.ask({ cat, make(host, on), start, want(b), r(b) -> what was made, yes, answer:state, q, see:"d" | "" (say the number as it goes), digits(b), lay }) -> a screen for PK */
function ask(Q){
  return Object.assign({ board:true, make:true }, Q);
}
return { drag, press, page, ask };
})();
