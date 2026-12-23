/* =====================================================================
   THIS FAMILY'S KINDS OF ANSWER
     th     choose the theorem (or “none of these”), then type the value
     gap    fill the gaps in a proof: tap a gap, then choose what goes in it
     build  write a proof: tap a line to add it, then choose its reason
     pick   tap one of several lines; then, from Medium, say why
   Each one draws itself (html), listens (bind), marks (mark: vOK for the
   answer, rlist for the reasons) and says what an empty answer counts as
   (skip). Tapping never loses what is there: every button is a real
   button, so the keyboard works too.
   ===================================================================== */
const OWN = {};
const chipV = (ok, a) => `<span class="vd ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${a}</span>`;
const redraw = it => { const y = window.scrollY, a = document.activeElement, k = a && a.dataset && a.dataset.fk; paint(); window.scrollTo(0, y); if(k){ const e = $("qCard").querySelector(`[data-fk="${k}"]`); if(e) e.focus({ preventScroll:true }); } };
const closed = s => s.last || s.skipped;
/* what is said under the answer */
function ownFeedback(it, s){
  const arrow = stacked() ? "↓" : "→", o = OWN[s.t];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(figOnly(it) || !it.mq) return setPrompt("", "");
    return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> points out where to look.</span>`, "hint");
  }
  const vds = `<div class="vds">${chipV(s.vfirst, o.word(it, s))}${s.rlist.length ? chipV(s.rlist.every(x => x[1]), s.rlist.length > 1 ? "Reasons" : "Reason") : ""}</div>`, sol = o.sol(it, s);
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${o.skipT || "Here is the working."}${sol}`, "bad");
  if(s.last && s.vfirst && s.rlist.every(x => x[1])) return setPrompt(`<b>Right first time!</b>${vds}${sol}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>${sol}`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`${s.tries === 1 ? vds : ""}<div>${s.fixText || ""}</div>${s.t === "th" ? sol : ""}`, "bad");
}
/* tap a line to see it on the figure. A gap that is still empty isn’t shown */
const inFig = (it, mk) => { const X = it.X; if(!X) return mk; const P = K4.figPts(X.R.F, X.mq.z); return mk.split(" ").filter(t => t.replace(/^[a-z]:/, "").replace(/=.*/, "").replace(/,/g, "").split("").every(c => P[c])).join(" "); };
function bindLit(card, it, s){
  if(!it.settled || s.t !== "pick" || !s.flaw) card.querySelectorAll("[data-lit]").forEach(el => el.addEventListener("click", e => {
    if(e.target.closest("button") && !el.matches("button")) return;
    lightLine(it, s, el.dataset.lit);
  }));
}
function lightLine(it, s, id){
  if(s.flaw){ setLit(it, +id); return; }
  const w = it.X.w; let t = id[0] === "x" ? w.X[+id.slice(1)].s : w.by[id].s;
  if(s.t === "gap"){ const i = s.L.findIndex(l => l.id === id), j = s.slots.findIndex(z => z.i === i && z.k === "S"); if(j >= 0) t = s.slots[j].pre + (s.fill[j] && !closed(s) ? s.fill[j] : closed(s) ? s.slots[j].right : "") + s.slots[j].post; }
  const mk = inFig(it, litOf(t)), same = s.litId === id; s.litId = same ? null : id;
  document.querySelectorAll("#qCard [data-lit]").forEach(e => e.classList.toggle("lit", !same && e.dataset.lit === id));
  setLit(it, same ? null : mk);
}
const litNow = (it, s, id) => { s.litId = null; lightLine(it, s, id); };

/* ---------------------------------------------------------------- th */
OWN.th = {
  word:(it, s) => s.ok === "none" ? "We can’t tell" : s.unit === "°" ? "Angle" : "Length",
  html(it, s){
    const L = closed(s), rm = s.first !== null && s.th ? (s.thOK ? " right" : " wrong") : "", opts = s.ths.concat("none");
    let h = `<div class="thW"><div class="stH">${L ? "The theorem" : "Which theorem tells us?"}</div><div class="rBtns thB${opts.length > 4 ? " two" : ""}" role="radiogroup" aria-label="Which theorem?">` + opts.map(k => { const on = s.th === k; return `<button type="button" class="rBtn${on ? " on" + rm : ""}${L && k === s.ok ? " right" : ""}${s.first !== null && k === s.ok ? " isR" : ""}${k === "none" ? " noneB" : ""}" role="radio" aria-checked="${on}" data-th="${k}" data-fk="th${k}"${L ? " disabled" : ""}>${k === "none" ? "none of these: we can’t tell" : RSN(k)}</button>`; }).join("") + `</div>`;
    if(s.th && s.th !== "none" && !(L && s.ok === "none") || L && s.ok !== "none"){ const vm = s.first !== null && s.vm != null ? (s.vm ? " right" : " wrong") : "";
      h += `<div class="chain"><div class="chRow noR"><span class="chName">${/^∠/.test(s.nm) ? NAMEQ(s.nm) : PTN(s.nm)}</span><span class="chEq">=</span><span class="chVal"><input class="cell ans dec${vm}" data-v="0" data-ty="num" data-fk="v" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] == null ? "" : s.vals[0])}"${L ? " readonly" : ""} aria-label="${esc(s.nm)}: your value"><span class="unitS">${s.unit}</span></span></div></div>`; }
    return h + `</div>`;
  },
  bind(card, it, s){
    card.querySelectorAll("[data-th]").forEach(b => b.addEventListener("click", () => { s.th = b.dataset.th; s.nudgeText = null; if(s.first !== null) s.thOK = false, s.vm = null; redraw(it); const inp = $("qCard").querySelector("input[data-v]:not([readonly])"); if(inp && !("ontouchstart" in window)) inp.focus({ preventScroll:true }); }));
  },
  mark(it, s){
    if(!s.th) return { invalid:"Choose a theorem, or “none of these”." };
    if(s.th !== "none" && empty(s.vals[0])) return { invalid:`Now find ${s.unit === "°" ? "the angle" : "the length"}, and type it.` };
    let res = { ok:false };
    if(s.th !== "none"){ res = markNum({ ans:s.ok === "none" ? NaN : s.ans, dp:null, tol:null, slips:s.slips, nudges:[] }, s.vals[0]); if(res.invalid) return res; if(res.nudge) return res; }
    const vOK = s.ok === "none" ? s.th === "none" : s.th !== "none" && !!res.ok, alt = vOK && s.alts.includes(s.th), rOK = s.th === s.ok || alt;
    s.thOK = rOK; s.vm = s.th === "none" ? null : !!res.ok; s.altT = alt ? `Your reason works too, with one more step. ${cap(RSN(s.ok))} gives it straight away. ` : "";
    let msg = "";
    if(!rOK) msg += s.th === "none" ? "There is a theorem that fits here. " : `“${cap(RSN(s.th))}” doesn’t fit: ${USEIT[s.th]}. `;
    if(!vOK && rOK) msg += wq(res.why || LOOKQ[s.ok]) + " ";
    return { ok:vOK && rOK, vOK, rlist:[[s.ok === "none" ? "cr-none" : rcat(s.ok), rOK]], fix:vOK && rOK ? null : msg };
  },
  skip:s => [[s.ok === "none" ? "cr-none" : rcat(s.ok), false]],
  sol:(it, s) => `<div class="sol"><div class="solL">${K4.NB(K4.MH2(s.ansT))}${s.ok === "none" ? "" : " " + WHYH(s.ok)}</div></div><div class="solW">${s.altT || ""}${s.whyT}</div>`
};

/* --------------------------------------------------------------- gap */
const slotTxt = (s, j) => { const z = s.slots[j], v = s.fill[j]; return v == null ? (z.k === "R" ? "reason?" : "?") : z.k === "R" ? RSS(v) : `<span>${S1(v)}</span>`; };
function lineRows(it, s, rowsH, cls){ return `<ol class="pfL ${cls || ""}">${rowsH.join("")}</ol>`; }
OWN.gap = {
  word:() => "Lines", skipT:"Here is the proof.",
  html(it, s){
    const L = closed(s), done = s.first !== null, slotB = j => { const z = s.slots[j], m = done && s.marks ? (s.marks[j] ? " right" : " wrong") : "", show = L ? z.k === "R" ? A_RS[z.right].t : `<span>${S1(z.right)}</span>` : slotTxt(s, j); return L ? `<span class="slot done${m}">${show}</span>` : `<button type="button" class="slot${z.k === "R" ? " r" : ""}${s.fill[j] == null ? " emp" : ""}${s.act === j ? " act" : ""}${m}" data-slot="${j}" data-fk="s${j}" aria-label="Gap ${j + 1}${s.fill[j] == null ? ", empty" : ""}">${show}</button>`; };
    const rows = s.L.map((l, i) => { const a = s.slots.findIndex(z => z.i === i && z.k === "S"), b = s.slots.findIndex(z => z.i === i && z.k === "R"), z = s.slots[a];
      const st = a < 0 ? S1(l.s) : `${S1(z.pre)} ${slotB(a)}${z.post ? " " + S1(z.post) : ""}`, r = b >= 0 ? `<span class="why">(${slotB(b)})</span>` : l.by[0].r ? `<span class="why">(${RT(l.by[0].r, l.by[0].p)})</span>` : "";
      return `<li class="pfRow${s.litId === l.id ? " lit" : ""}" data-lit="${l.id}"><span class="pfN">${i + 1}</span><span class="pfS">${st} ${r}</span></li>`; });
    let h = lineRows(it, s, rows, "gaps");
    if(!L){ const z = s.slots[s.act]; h += z ? `<div class="bank"><div class="stH">${z.k === "R" ? `Why is line ${z.i + 1} true?` : `What goes in the gap in line ${z.i + 1}?`}</div><div class="chips">${z.opts.map(o => `<button type="button" class="pChip${z.k === "R" ? " r" : ""}${s.fill[s.act] === o ? " on" : ""}" data-fill="${esc(o)}">${z.k === "R" ? cap(A_RS[o].t) : S1(o)}</button>`).join("")}</div></div>` : `<div class="bank full"><div class="stH">Every gap is filled. Read the proof through, then check. Tap a gap to change it.</div></div>`; }
    return h;
  },
  bind(card, it, s){
    card.querySelectorAll("[data-slot]").forEach(b => b.addEventListener("click", () => { s.act = +b.dataset.slot; redraw(it); }));
    card.querySelectorAll("[data-fill]").forEach(b => b.addEventListener("click", () => { const j = s.act; s.fill[j] = b.dataset.fill; if(s.marks) s.marks = s.marks.map((m, a) => a === j ? true : m), s.touched = true; const n = s.fill.findIndex((v, a) => v == null && a > j), m = n >= 0 ? n : s.fill.findIndex(v => v == null); s.act = m >= 0 ? m : -1; s.nudgeText = null; redraw(it); const f = $("qCard").querySelector("[data-fill], [data-check]"); if(f) f.focus({ preventScroll:true }); }));
  },
  mark(it, s){
    if(s.fill.some(v => v == null)) return { invalid:"Fill every gap first." };
    const X = s.X, marks = s.slots.map((z, j) => z.k === "R" ? z.oks.includes(s.fill[j]) : s.fill[j] === z.right), bad = marks.indexOf(false);
    let msg = "";
    if(bad >= 0){ const z = s.slots[bad], l = s.L[z.i]; msg = `<b>Line ${z.i + 1}.</b> ${z.k === "R" ? whyNot(X.P, X.w, l, s.fill[bad], X.ids.slice(0, z.i)) || "" : gapWhy(X, l, z, s.fill[bad])}`; s.act = bad; }
    return { ok:bad < 0, vOK:s.slots.every((z, j) => z.k === "R" || marks[j]), marks, rlist:s.slots.map((z, j) => z.k === "R" ? [rcat(z.right), marks[j]] : null).filter(Boolean), fix:msg };
  },
  skip:s => s.slots.filter(z => z.k === "R").map(z => [rcat(z.right), false]),
  sol:() => ""
};
/* why something doesn’t go in a gap */
function gapWhy(X, l, z, v){
  const x = X.w.X.find(q => q.s === z.pre + v + z.post); if(x) return T1(x.why);
  if(v[0] === "△") return `The letters don’t match. ${T1(z.pre.trim().split(" ")[0])} has its corners in this order: match each one with the corner that is like it.`;
  const r = l.by[0].r; return `${S1(z.pre + v + z.post)} isn’t always true. ${LOOKQ[r] || LOOKQ[""]}`;
}

/* ------------------------------------------------------------- build */
/* does this line need a reason, or does it follow from the lines above? */
const freeL = l => l.by.some(b => !b.r);
const rowNote = l => l.nt ? lc(l.nt.replace(/\.$/, "")) : "from the lines above";
OWN.build = {
  word:() => "Lines", skipT:"Here is a proof.",
  html(it, s){
    const L = closed(s), X = s.X, w = X.w, done = s.first !== null && s.rmk; let h = "";
    /* Spicy: the line to draw in comes first. It is checked by itself, and then the proof is written */
    if(s.dopts){
      const g = s.dopts.find(o => o.v === "ok"), o = s.dset ? s.dopts[s.dsel] : null;
      if(!s.dset && !L) return `<div class="stH">What should we draw in?</div><div class="rBtns drB">${s.dopts.map((q, j) => `<button type="button" class="rBtn${s.dsel === j ? " on" : ""}" data-dr="${j}" data-fk="d${j}">${T1(q.t)}</button>`).join("")}</div>`;
      h += `<div class="dDone ${!o ? "" : s.dmk ? "right" : "wrong"}">${!o ? `Draw in ${T1(lc(g.t))}.` : o === g ? `<b>${T1(o.t)}.</b> ${T1(o.say)}` : o.v === "also" ? `<b>${T1(o.t)}.</b> That works too. This proof uses ${T1(lc(g.t))}.` : `<b>Not ${T1(lc(o.t))}.</b> ${T1(o.say)} Draw in ${T1(lc(g.t))}.`}</div><div class="chPre">${T1(K4.PLN(w.say))}</div>`;
    }
    if(L){ const ids = s.last && s.rows.length ? null : X.ids; const rows = (ids ? ids.map(id => ({ id, r:w.by[id].by[0].r })) : s.rows).map((r, i) => { const l = w.by[r.id]; return `<li class="pfRow${s.litId === r.id ? " lit" : ""}" data-lit="${r.id}"><span class="pfN">${i + 1}</span><span class="pfS">${S1(l.s)} <span class="why">(${freeL(l) ? rowNote(l) : ids ? RT(l.by[0].r, l.by[0].p) : RT(r.r, (l.by.find(b => b.r === r.r) || l.by[0]).p)})</span></span></li>`; }); return h + lineRows(it, s, rows, "done"); }
    const rows = s.rows.map((r, i) => { const x = r.id[0] === "x", l = x ? w.X[+r.id.slice(1)] : w.by[r.id], m = done ? s.rmk[i] : null, free = !x && freeL(l);
      return `<li class="pfRow bl${s.litId === r.id ? " lit" : ""}${m ? (m.line ? "" : " wrong") : ""}${s.act === i ? " act" : ""}" data-lit="${r.id}"><span class="pfN">${i + 1}</span><span class="pfS">${S1(l.s)} ${free ? `<span class="why">(${rowNote(l)})</span>` : `<button type="button" class="slot r${r.r ? "" : " emp"}${s.act === i ? " act" : ""}${m && r.r ? (m.why ? " right" : " wrong") : ""}" data-row="${i}" data-fk="r${i}">${r.r ? RSS(r.r) : "reason?"}</button>`}</span><span class="pfB">${i ? `<button type="button" class="ib" data-up="${i}" title="Move up" aria-label="Move line ${i + 1} up">&#9650;</button>` : ""}<button type="button" class="ib" data-del="${i}" title="Take out" aria-label="Take line ${i + 1} out">&times;</button></span></li>`; });
    h += rows.length ? lineRows(it, s, rows, "build") : `<div class="pfEmpty">Your proof goes here.</div>`;
    if(s.act != null && s.rows[s.act]){ const r = s.rows[s.act]; h += `<div class="bank"><div class="stH">Why is line ${s.act + 1} true?</div><div class="chips">${s.pool.map(k => `<button type="button" class="pChip r${r.r === k ? " on" : ""}" data-why="${k}">${cap(A_RS[k].t)}</button>`).join("")}</div></div>`; }
    else { const left = s.bank.filter(b => !s.rows.some(r => r.id === b.id)); h += `<div class="bank"><div class="stH">${!s.rows.length ? "Which line comes first?" : s.rows.some(r => r.id === w.goal) ? "Lines you haven’t used" : "Which line comes next?"}</div><div class="chips">${left.map(b => `<button type="button" class="pChip" data-add="${b.id}">${b.h}</button>`).join("") || `<span class="none">No lines left.</span>`}</div></div>`; }
    return h;
  },
  bind(card, it, s){
    const w = s.X.w, ch = () => { s.nudgeText = null; if(s.rmk) s.rmk = null; };
    card.querySelectorAll("[data-dr]").forEach(b => b.addEventListener("click", () => { s.dsel = +b.dataset.dr; ch(); redraw(it); }));
    card.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.add, x = id[0] === "x", free = !x && freeL(w.by[id]); ch(); s.rows.push({ id, r:null }); s.act = free ? null : s.rows.length - 1; s.litId = null; redraw(it); litNow(it, s, id);
      const f = $("qCard").querySelector(".bank .pChip"); if(f) f.focus({ preventScroll:true });
    }));
    card.querySelectorAll("[data-row]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.row; s.act = s.act === i ? null : i; redraw(it); }));
    card.querySelectorAll("[data-why]").forEach(b => b.addEventListener("click", () => { const r = s.rows[s.act]; if(!r) return; ch(); r.r = b.dataset.why; const n = s.rows.findIndex(q => !q.r && (q.id[0] === "x" || !freeL(w.by[q.id]))); s.act = n >= 0 ? n : null; redraw(it); const f = $("qCard").querySelector(".bank .pChip"); if(f) f.focus({ preventScroll:true }); }));
    card.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { ch(); s.rows.splice(+b.dataset.del, 1); s.act = null; redraw(it); setLit(it, null); }));
    card.querySelectorAll("[data-up]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.up; ch(); [s.rows[i - 1], s.rows[i]] = [s.rows[i], s.rows[i - 1]]; s.act = null; redraw(it); }));
  },
  mark(it, s){
    const X = s.X, w = X.w, P = X.P;
    if(s.dopts && !s.dset){
      if(s.dsel == null) return { invalid:"Choose what to draw in first." };
      return { stage(){ s.dset = true; s.dmk = s.dopts[s.dsel].v === "ok" || s.dopts[s.dsel].v === "also"; it.pic = picFor(it); redraw(it); if(MQ === it) loadModel(it, true); } };
    }
    if(!s.rows.length) return { invalid:"Tap a line to start the proof." };
    const noR = s.rows.findIndex(r => !r.r && (r.id[0] === "x" || !freeL(w.by[r.id]))); if(noR >= 0){ s.act = noR; return { invalid:`Choose a reason for line ${noR + 1}.` }; }
    if(!s.rows.some(r => r.id === w.goal)) return { nudge:`Your proof doesn’t reach ${T1(X.R.prove)} yet. What else do we need to say?` };
    const have = [], msgs = []; s.rmk = s.rows.map((r, i) => {
      if(r.id[0] === "x"){ msgs.push(`<b>Line ${i + 1}.</b> That isn’t always true. ${T1(w.X[+r.id.slice(1)].why)}`); return { line:false, why:false }; }
      const l = w.by[r.id], c = K4.canSay(w, l, have); let line = c.ok, why = true;
      if(!c.ok){ const later = c.miss.filter(m => s.rows.some(q => q.id === m)); msgs.push(`<b>Line ${i + 1}.</b> ${c.miss.length ? `We can’t say this yet. First we need to know that ${K4.listAnd(c.miss.map(m => T1(w.by[m].s)))}${later.length === c.miss.length ? ". That line is in your proof, but it comes too late" : ""}.` : "Not yet."}`); }
      if(!freeL(l)){ const all = distinct(have.concat(l.by.flatMap(b => b.need))), q = K4.checkWhy(P, w, l, r.r, line ? have : all); why = q.ok || (!line && l.by.some(b => b.r === r.r)); if(!why) msgs.push(`<b>Line ${i + 1}.</b> ${whyNot(P, w, l, r.r, line ? have : all)}`); }
      have.push(r.id); return { line, why };
    });
    const vOK = s.rmk.every(m => m.line), rl = s.rows.map((r, i) => r.id[0] === "x" ? null : freeL(w.by[r.id]) ? null : [rcat(w.by[r.id].by[0].r), s.rmk[i].why]).filter(Boolean);
    /* the proof can be put right, but the line drawn in was marked when it was chosen */
    const ok = vOK && rl.every(x => x[1]); if(s.dopts) rl.unshift(["cr-draw", s.dmk]); s.act = null;
    return { ok, vOK, rlist:rl, fix:ok ? null : `${msgs[0]}${msgs.length > 1 ? ` <span class="more">(${msgs.length - 1} more to look at.)</span>` : ""}` };
  },
  skip:s => (s.dopts ? [["cr-draw", false]] : []).concat(s.X.ids.map(id => s.X.w.by[id]).filter(l => !freeL(l)).map(l => [rcat(l.by[0].r), false])),
  sol:() => ""
};

/* -------------------------------------------------------------- pick */
OWN.pick = {
  word:(it, s) => s.flaw ? "The line" : "Next line", skipT:"",
  html(it, s){
    const L = closed(s), m = s.first !== null && s.pmk != null;
    let h = `<div class="mcList lines">` + s.opts.map((o, i) => { const on = s.sel === i; return `<button type="button" class="mcOpt${on ? " on" + (m ? (o.ok ? " right" : " wrong") : "") : ""}${L && o.ok ? " right" : ""}" data-pk="${i}" data-fk="p${i}"${s.flaw ? ` data-lit="${o.id}"` : ""}${L && !s.flaw ? " disabled" : ""}><span class="key">${s.nums ? i + 1 : "ABCD"[i]}</span><span class="mo">${o.h}</span></button>`; }).join("") + `</div>`;
    if(s.rs && (s.sel != null || L)) h += `<div class="stH">${s.ask2 || "Why is it true?"}</div>${s.rsT ? `<div class="rBtns">` : `<div class="chips">`}${s.rs.map(k => { const on = s.sel2 === k, c = on && m ? (s.r2 ? " right" : " wrong") : L && s.oks.includes(k) ? " right" : ""; return `<button type="button" class="${s.rsT ? "rBtn" : "pChip r"}${on ? " on" : ""}${c}" data-p2="${k}" data-fk="q${k}"${L ? " disabled" : ""}>${s.rsT ? s.rsT[k] : cap(A_RS[k].t)}</button>`; }).join("")}</div>`;
    return h;
  },
  bind(card, it, s){
    card.querySelectorAll("[data-pk]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.pk; if(closed(s)){ if(s.flaw) setLit(it, s.opts[i].id); return; } s.sel = i; s.pmk = null; s.nudgeText = null; redraw(it); if(s.flaw) setLit(it, s.opts[i].id); else litNow(it, s, s.opts[i].id); }));
    card.querySelectorAll("[data-p2]").forEach(b => b.addEventListener("click", () => { s.sel2 = b.dataset.p2; s.pmk = null; redraw(it); }));
  },
  mark(it, s){
    if(s.sel == null) return { invalid:s.flaw ? "Tap the line that goes wrong first." : "Choose a line first." };
    if(s.rs && !s.sel2) return { invalid:s.flaw ? "Now say what is wrong with it." : "Choose the reason as well." };
    const o = s.opts[s.sel], vOK = !!o.ok, rOK = !s.rs || (vOK && s.oks.includes(s.sel2)); s.pmk = true; s.r2 = rOK;
    let msg = "";
    if(!vOK) msg = s.flaw ? (o.id < s.flaw.at ? `Line ${o.id} is all right. Read on.` : `Something goes wrong before line ${o.id}. Look at the lines above it.`) : o.why;
    else if(!rOK) msg = s.flaw ? `That is the line. Look again at what is wrong with it. ${T1(s.flaw.why)}` : `The line is right. ${whyNot(s.X.P, s.X.w, s.right, s.sel2, s.have)}`;
    return { ok:vOK && rOK, vOK, rlist:s.rs ? [[s.flaw ? "cr-flaw" : rcat(s.right.by[0].r), rOK]] : [], fix:msg };
  },
  skip:s => s.rs ? [[s.flaw ? "cr-flaw" : rcat(s.right.by[0].r), false]] : [],
  sol:(it, s) => s.flaw ? `<div class="solW"><b>Line ${s.flaw.at}.</b> ${T1(s.flaw.why)}</div>` : `<div class="sol"><div class="solL">${lineP(s.right)}</div></div>`
};
