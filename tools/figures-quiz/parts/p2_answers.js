/* =====================================================================
   A SIZE AND ITS REASON (say): lines of working, each with a box for the
   size and a place for the reason. One bank of reasons for all the lines.
   A line is { lhs what stands before the box, field, or st a line that is
   finished already · r the right reason · no: { reason: why not } }.
   The question is right when every size and every reason is right, and
   each part is marked by itself.
   ===================================================================== */
const SAYQ = (o, lines, bank, more) => { const it = itemOf(o, stepOf(o.cat, "say", Object.assign({ L:lines, bank, vals:lines.map(() => ""), rs:lines.map(() => null), act:0, mN:null, mR:null, why:o.why, full:!!o.full }, more || {}))); it.calc = !!o.calc; return it; };
/* the names of the reasons, each one plain enough to choose by itself */
const RTN = { pD:"diagonals of a parallelogram bisect each other", reD:"diagonals of a rectangle are equal, and bisect each other", rP:"diagonals of a rhombus cross at 90°" }, rtN = k => RTN[k] || RZ[k].t;
const RT = (s, k) => s.full ? RZ[k].full : cap(rtN(k));
const sayLine = (s, i, lock) => {
  const L = s.L[i], f = L.field, mN = s.mN && s.mN[i] != null ? s.mN[i] ? " right" : " wrong" : "", mR = s.mR && s.mR[i] != null ? s.mR[i] ? " right" : " wrong" : "", k = lock ? L.r : s.rs[i], one = s.L.length === 1;
  const box = f ? `<input class="cell ans${lock ? " right" : mN}" data-v="${i}" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${lock && !s.last ? esc(vs(f.ans)) : esc(s.vals[i] == null ? "" : s.vals[i])}"${lock ? " readonly" : ""} aria-label="${esc((s.L.length > 1 ? `Line ${i + 1}: ` : "") + (f.al || "the size"))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}` : "";
  const slot = one && !lock ? "" : `<button type="button" class="syR${s.act === i && !lock ? " act" : ""}${k ? " has" : ""}${lock ? " right" : mR}" data-ln="${i}"${lock ? " disabled" : ""} aria-label="${esc(`${s.L.length > 1 ? `Line ${i + 1}, ` : ""}reason: ${k ? rtN(k) : "not chosen yet"}`)}">${k ? `(${esc(rtN(k))})` : s.act === i ? "choose its reason below" : "reason?"}</button>`;
  return `<div class="syL${one ? " one" : ""}${!one && plainT(L.lhs || L.st || "").length > 19 ? " wide" : ""}${s.act === i && !lock && !one ? " act" : ""}" data-row="${i}">${s.L.length > 1 ? `<span class="syN">${i + 1}</span>` : ""}<span class="syS eqLine">${NB(L.lhs || L.st || "")}${box}</span>${slot}</div>`;
};
const sayBank = s => { const k = s.rs[s.act], m = s.mR && s.L.length === 1 ? s.mR[0] : null; return `<div class="syB${s.full ? " full" : ""}" role="group" aria-label="Reasons">${s.bank.map(r => `<button type="button" class="syO${k === r ? " on" : ""}${k === r && m === false ? " wrong" : k === r && m ? " right" : ""}" data-rk="${r}" aria-pressed="${k === r}">${RT(s, r)}</button>`).join("")}</div>`; };
const sayTop = s => s.L.length === 1 ? `<div class="syH">Because…</div>` : `<div class="syH">Reasons <span>for line ${s.act + 1}</span></div>`;
const sayHTML = (it, s) => { const lock = isDone(s); return `<div class="syQ${s.L.length === 1 ? " s1" : ""}" id="syQ"><div class="syLs">${s.L.map((z, i) => sayLine(s, i, lock)).join("")}</div>${lock ? "" : `<div id="syBk">${sayTop(s)}${sayBank(s)}</div>`}</div>`; };
function bindSay(s){
  const box = $("syQ"), many = s.L.length > 1;
  const rows = () => { s.L.forEach((z, i) => { const row = box.querySelector(`[data-row="${i}"]`), b = row.querySelector(".syR"); row.classList.toggle("act", many && s.act === i); if(b){ const t = document.createElement("div"); t.innerHTML = sayLine(s, i, false); b.replaceWith(t.querySelector(".syR")); } }); $("syBk").innerHTML = sayTop(s) + sayBank(s); };
  box.addEventListener("click", e => {
    const r = e.target.closest("[data-rk]"), l = e.target.closest("[data-ln]");
    if(r){ const k = r.dataset.rk, at = s.act; s.rs[at] = s.rs[at] === k ? null : k; if(s.mR) s.mR[at] = null; if(many && s.rs[at]){ const n = s.L.map((z, i) => i).find(i => i > at && !s.rs[i]); if(n != null) s.act = n; } rows(); const f = box.querySelector(`[data-rk="${k}"]`); if(f && e.detail === 0) f.focus({ preventScroll:true }); }
    else if(l){ s.act = +l.dataset.ln; rows(); if(e.detail === 0){ const f = box.querySelector(`[data-ln="${s.act}"]`); if(f) f.focus({ preventScroll:true }); } }
  });
  box.querySelectorAll("input[data-v]").forEach(inp => inp.addEventListener("focus", () => { const i = +inp.dataset.v; if(many && s.act !== i && !s.rs[i]){ s.act = i; rows(); } }));
}
function markSay(it, s){
  const n = s.L.length, need = s.L.map((L, i) => [L.field && empty(s.vals[i]), !s.rs[i]]), at = need.findIndex(z => z[0] || z[1]);
  if(at >= 0){ const [a, b] = need[at], w = n > 1 ? ` in line ${at + 1}` : ""; return { invalid:a && b && need.every(z => z[1]) && !s.vals.some(v => !empty(v)) ? `Find the size, and choose the reason${n > 1 ? " for each line" : ""}.` : a ? `Now the size${w}.` : `Now choose the reason${w}.` }; }
  const N0 = s.L.map((L, i) => L.field ? markNum(L.field, s.vals[i]) : { ok:true }), inv = N0.find(r => r.invalid); if(inv) return { invalid:inv.invalid }; const nu = N0.find(r => r.nudge); if(nu && N0.every(r => r.ok || r.nudge)) return { nudge:nu.nudge };
  s.mN = s.L.map((L, i) => L.field ? !!N0[i].ok : null); s.mR = s.L.map((L, i) => s.rs[i] === L.r); const ok = N0.every(r => r.ok) && s.mR.every(x => x); if(ok) return { ok:true };
  const say = i => { const L = s.L[i], a = !L.field || N0[i].ok, b = s.mR[i], no = (L.no || {})[s.rs[i]] || "That fact doesn’t give this line.", sl = N0[i].why || "Work it out again."; return !L.field ? no : `<b>Size:</b> ${a ? "right." : sl} <b>Reason:</b> ${b ? "right." : no}`; };
  const bad = s.L.map((L, i) => i).filter(i => (L => !(!L.field || N0[i].ok) || !s.mR[i])(s.L[i])); s.act = bad[0];
  return { ok:false, fix:`${n > 1 ? `<b>Line ${bad[0] + 1}.</b> ${say(bad[0])}` : say(0)} ${s.why()}` };
}

/* =====================================================================
   PARTS OF A FIGURE TO CLICK (tap): sides "AB", angles "∠BAC", corners
   "·A". ans the right ones; max how many (1: another click changes it).
   ===================================================================== */
const TAPQ = (o, z) => { const s = stepOf(o.cat, "tap", Object.assign({ picks:[], mk:null, max:z.ans.length, why:o.why, H:236 }, z)); s.D = figD(s.F, { W:430, H:s.H, u:16, px:30 }); const it = itemOf(Object.assign({ sig:z.ans.join() + JSON.stringify(s.F.nm || 0) }, o), s); it.calc = false; return it; };
const tpN = (s, k) => { const F0 = s.F, m = x => F0.nm && F0.nm[x] || x; return k[0] === "∠" ? `∠${[...k.slice(1)].map(m).join("")}` : k[0] === "·" ? m(k[1]) : [...k].map(m).join(""); };
const lerpQ = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/* where a part is: a line, or a wedge */
function partG(s, k, c, on, hit){
  const D = s.D, q = D.q; if(k[0] === "∠"){ const z = k.slice(1), p = q[z[1]], [h, d] = anF(s.F, z, s.F.an[z] && s.F.an[z].rf), r = Math.min(hit ? 46 : 38, FX.dist(p, q[z[0]]) * .6, FX.dist(p, q[z[2]]) * .6); return `<path d="${FX.arcQ(p, h, d, r)}L${f1n(p[0])} ${f1n(p[1])}Z"${hit ? ' fill="transparent"' : ` fill="${c}" fill-opacity=".3" stroke="${c}" stroke-width="3" stroke-linejoin="round"`}/>`; }
  if(k[0] === "·"){ const p = q[k[1]]; return `<circle cx="${f1n(p[0])}" cy="${f1n(p[1])}" r="${hit ? 26 : 12}"${hit ? ' fill="transparent"' : ` fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="3"`}/>`; }
  const a = q[k[0]], b = q[k[1]], e = hit ? .1 : 0, p1 = lerpQ(a, b, e), p2 = lerpQ(a, b, 1 - e); return `<line x1="${f1n(p1[0])}" y1="${f1n(p1[1])}" x2="${f1n(p2[0])}" y2="${f1n(p2[1])}"${hit ? ' stroke="transparent" stroke-width="30" pointer-events="stroke"' : ` stroke="${c}" stroke-width="${on ? 7 : 5}" stroke-linecap="round" stroke-opacity="${on ? .85 : .5}"`}/>`;
}
function tapG(s){ const done = isDone(s), ok = !!s.last, L = done && !ok ? s.ans : s.picks; return L.map(k => partG(s, k, done ? CQ.ok : s.mk && s.mk[k] === false ? CQ.bad : CQ.pick, true)).join(""); }
const tapW = s => { const k = s.parts[0][0]; return k === "∠" ? ["angle", "angles"] : k === "·" ? ["corner", "corners"] : [s.noun || "side", (s.noun || "side") + "s"]; };
const tapMsg = s => { const w = tapW(s), n = s.picks.length, L = s.picks.map(k => nwm(tpN(s, k))); return !n ? `Click ${s.any ? `every ${w[0]} that fits` : s.max === 1 ? `${/^[aeiou]/.test(w[0]) ? "an" : "a"} ${w[0]} in the figure` : `${wordN(s.max)} ${w[1]} in the figure`}.` : n < s.max && !s.any ? `${listAnd(L)}, and ${s.max - n === 1 ? "one more" : `${wordN(s.max - n)} more`}.` : `${listAnd(L)}.`; };
const tapHTML = (it, s) => { const done = isDone(s), D = s.D; return `<div class="plotQ gfQ${done ? " done" : ""}"><svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" style="--vw:${Math.round(D.W)}" role="group" aria-label="${esc(`A figure. Click ${tapW(s)[1]}.`)}">${D.inner}<g id="gfG" class="gfSel">${tapG(s)}</g>${done ? "" : `<g>${s.parts.map(k => `<g class="gfH" data-k="${k}" tabindex="0" role="button" aria-pressed="${s.picks.includes(k)}" aria-label="${esc(cap(tapW(s)[0]) + " " + tpN(s, k))}">${partG(s, k, "", false, true)}<g class="gfO">${partG(s, k, "#7c3aed", false)}</g></g>`).join("")}</g>`}</svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${tapMsg(s)}</span></div>`}</div>`; };
function bindTap(s){
  const svg = $("gfS"), put = k => { s.mk = null; const i = s.picks.indexOf(k); if(i >= 0) s.picks.splice(i, 1); else { if(!s.any && s.picks.length >= s.max) s.picks.shift(); s.picks.push(k); } $("gfG").innerHTML = tapG(s); $("gfM").innerHTML = tapMsg(s); svg.querySelectorAll(".gfH").forEach(g => g.setAttribute("aria-pressed", s.picks.includes(g.dataset.k))); };
  svg.querySelectorAll(".gfH").forEach(g => { g.addEventListener("click", () => put(g.dataset.k)); g.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); e.stopPropagation(); put(g.dataset.k); } }); });
}
function markTap(it, s){
  const w = tapW(s); if(!s.picks.length) return { invalid:`Click ${s.max === 1 && !s.any ? `${/^[aeiou]/.test(w[0]) ? "an" : "a"} ${w[0]}` : `the ${w[1]}`} first.` }; if(!s.any && s.picks.length < s.max) return { invalid:`Click ${s.max - s.picks.length === 1 ? "one more" : `${wordN(s.max - s.picks.length)} more`}.` };
  const wr = s.picks.filter(k => !s.ans.includes(k)), ms = s.ans.filter(k => !s.picks.includes(k)); if(!wr.length && !ms.length) return { ok:true };
  s.mk = Object.fromEntries(s.picks.map(k => [k, s.ans.includes(k)])); return { ok:false, fix:`${wr.length ? (s.whyK && s.whyK(wr[0]) || `${nwm(tpN(s, wr[0]))} isn’t one.`) : `${ms.length === 1 ? "One is" : `${cap(wordN(ms.length))} are`} missing.`} ${s.why()}` };
}

/* =====================================================================
   PUT THE MARKS ON (mark): t equal lengths, ar parallel sides, bx a right
   angle, a equal angles. A click changes the mark: none, one, two, none.
   What the marks say is tested, not how many strokes are used.
   want: { t:[["AB", "AD"], …], ar:[…], bx:["A"], a:[["B", "D"]] }
   ===================================================================== */
const MKT = { t:"Equal sides", ar:"Parallel sides", bx:"Right angle", a:"Equal angles" }, MKN = { t:3, ar:3, bx:2, a:3 };
const MARKQ = (o, z) => { const s = stepOf(o.cat, "mark", Object.assign({ m:{ t:{}, ar:{}, bx:{}, a:{} }, why:o.why, H:232, tools:["t"], sides:null, cor:null }, z)); s.tool = s.tools[0]; const it = itemOf(Object.assign({ sig:JSON.stringify([z.want, z.F.nm || 0]) }, o), s); it.calc = false; return it; };
const angOf4 = (s, c) => s.F.p.D ? Z4["ABCD".indexOf(c)] : Z3["ABC".indexOf(c)];
/* the figure with these marks on it */
function mkFig(s, m, col){ const F0 = Object.assign({}, s.F, { t:Object.assign({}, m.t), ar:Object.assign({}, m.ar), an:{} }); Object.keys(m.bx).forEach(c => { if(m.bx[c]) F0.an[c === "M" ? "BMC" : angOf4(s, c)] = { box:1, c:col }; }); Object.keys(m.a).forEach(c => { if(m.a[c]) F0.an[angOf4(s, c)] = Object.assign(F0.an[angOf4(s, c)] || {}, { n:m.a[c], c:col || CQ.eq }); }); return figD(F0, { W:430, H:s.H, u:16, px:30 }); }
/* groups that share a mark */
const grpM = o => { const g = {}; Object.keys(o).forEach(k => { if(o[k]) (g[o[k]] = g[o[k]] || []).push(k); }); return Object.values(g).map(L => L.sort()); }, sigM = L => L.map(g => g.slice().sort().join("+")).sort().join("|");
const wantM = s => { const m = { t:{}, ar:{}, bx:{}, a:{} }; ["t", "ar", "a"].forEach(k => (s.want[k] || []).forEach((g, i) => g.forEach(x => { m[k][x] = i + 1; }))); (s.want.bx || []).forEach(x => { m.bx[x] = 1; }); return m; };
const mkSays = (s, m) => { const n = x => nwm(tpN(s, x)), L = []; grpM(m.t).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => tpN(s, x)).join(" = ")) : `${n(g[0])} has a mark that nothing else has`)); grpM(m.ar).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => tpN(s, x)).join(" ∥ ")) : `${n(g[0])} has an arrow that nothing else has`)); grpM(m.a).forEach(g => L.push(g.length > 1 ? nwm(g.map(x => `∠${tpN(s, "·" + x)}`).join(" = ")) : `the arc at ${n("·" + g[0])} is on its own`)); Object.keys(m.bx).forEach(x => { if(m.bx[x]) L.push(x === "M" ? "the diagonals cross at 90°" : nwm(`∠${tpN(s, "·" + x)} = 90°`)); }); return L; };
const mkPrts = s => s.tool === "t" ? s.sides || s.F.seg.filter(z => typeof z === "string") : s.tool === "ar" ? K4 : (s.cor || Object.keys(s.F.p).filter(k => k !== "M")).concat(s.tool === "bx" && s.F.p.M && s.atM ? ["M"] : []).map(c => "·" + c);
const mkMsg = s => { const L = mkSays(s, s.m); return L.length ? s.quiet ? "Click again for two marks, and again to take them off." : `Your marks say: ${listAnd(L)}.` : `Click ${s.tool === "t" ? aA(s.noun || "side") : s.tool === "ar" ? "a side" : s.atM ? "where the diagonals cross" : "a corner"} to put a mark ${s.atM && s.tool === "bx" ? "there" : "on it"}.`; };
/* each fact that the marks state, and whether it is true of the figure as it is drawn */
function mkFacts(s, m){
  const p = s.F.p, V = k => [p[k[1]][0] - p[k[0]][0], p[k[1]][1] - p[k[0]][1]], hy = v => Math.hypot(v[0], v[1]), near = (a, b, e) => Math.abs(a - b) < e, one = (k, g) => mkSays(s, Object.assign({ t:{}, ar:{}, bx:{}, a:{} }, { [k]:g.reduce((o, x) => (o[x] = 1, o), {}) }))[0], L = [];
  const ang = c => { const z = p.D ? "ABCD" : "ABC", i = z.indexOf(c), n = z.length, a = V(c + z[(i + 1) % n]), b = V(c + z[(i + n - 1) % n]); return Math.acos((a[0] * b[0] + a[1] * b[1]) / hy(a) / hy(b)) * 180 / Math.PI; };
  grpM(m.t).forEach(g => L.push({ k:"t", g, s:one("t", g), tru:g.every(x => near(hy(V(x)), hy(V(g[0])), .02)) }));
  grpM(m.ar).forEach(g => L.push({ k:"ar", g, s:one("ar", g), tru:g.every(x => { const a = V(x), b = V(g[0]); return near((a[0] * b[1] - a[1] * b[0]) / hy(a) / hy(b), 0, .004); }) }));
  grpM(m.a).forEach(g => L.push({ k:"a", g, s:one("a", g), tru:g.every(x => near(ang(x), ang(g[0]), .3)) }));
  Object.keys(m.bx).filter(x => m.bx[x]).forEach(x => { const a = x === "M" ? V("AC") : null, b = a && V("BD"); L.push({ k:"bx", g:[x], s:one("bx", [x]), tru:x === "M" ? near((a[0] * b[0] + a[1] * b[1]) / hy(a) / hy(b), 0, .004) : near(ang(x), 90, .3) }); });
  return L;
}
/* a place to click at a corner is inside the shape */
const mkHit = (s, D, k) => { const S2 = { D, F:s.F }; if(k[0] !== "·") return partG(S2, k, "", false, true); if(k[1] === "M") return partG(S2, k, "", false, true); return partG({ D, F:Object.assign({}, s.F, { an:{} }) }, "∠" + angOf4(s, k[1]), "", false, true); };
function markG(s){ const done = isDone(s), D = mkFig(s, done && !s.last ? wantM(s) : s.m, done ? CQ.ok : null); s.D = D; return D.inner + (done ? "" : `<g>${mkPrts(s).map(k => `<g class="gfH" data-k="${k}" tabindex="0" role="button" aria-label="${esc((k[0] === "·" ? k[1] === "M" ? "The crossing" : "Corner " + tpN(s, k) : "Side " + tpN(s, k)))}">${mkHit(s, D, k)}<g class="gfO">${k[0] === "·" && k[1] !== "M" ? partG({ D, F:s.F }, "∠" + angOf4(s, k[1]), "#7c3aed", false) : partG({ D, F:s.F }, k, "#7c3aed", false)}</g></g>`).join("")}</g>`); }
const markHTML = (it, s) => { const done = isDone(s), inner = markG(s); return `<div class="plotQ gfQ mkQ${done ? " done" : ""}">${done || s.tools.length < 2 ? "" : `<div class="mkT" role="group" aria-label="Which mark?">${s.tools.map(t => `<button type="button" class="mkB${s.tool === t ? " on" : ""}" data-tl="${t}" aria-pressed="${s.tool === t}">${MKT[t]}</button>`).join("")}</div>`}<svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(s.D.W)} ${f1n(s.D.H)}" style="--vw:${Math.round(s.D.W)}" role="group" aria-label="A figure to put marks on"><g id="gfG">${inner}</g></svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${mkMsg(s)}</span><button type="button" class="plotX" id="gfC">Clear</button></div>`}</div>`; };
function bindMark(s){
  const svg = $("gfS"), box = svg.closest(".mkQ"), draw = k => { $("gfG").innerHTML = markG(s); $("gfM").innerHTML = mkMsg(s); if(k){ const e = svg.querySelector(`[data-k="${k}"]`); if(e) e.focus({ preventScroll:true }); } };
  const put = (k, key) => { const t = s.tool, c = k[0] === "·" ? k[1] : k, o = s.m[t]; o[c] = ((o[c] || 0) + 1) % MKN[t]; if(t === "bx" && o[c]) delete s.m.a[c]; if(t === "a" && o[c]) delete s.m.bx[c]; draw(key ? k : null); };
  svg.addEventListener("click", e => { const g = e.target.closest(".gfH"); if(g) put(g.dataset.k); });
  svg.addEventListener("keydown", e => { const g = e.target.closest && e.target.closest(".gfH"); if(g && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); put(g.dataset.k, true); } });
  box.querySelectorAll("[data-tl]").forEach(b => b.addEventListener("click", () => { s.tool = b.dataset.tl; box.querySelectorAll("[data-tl]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); draw(); }));
  $("gfC").addEventListener("click", () => { s.m = { t:{}, ar:{}, bx:{}, a:{} }; draw(); });
}
function markMk(it, s){
  const m = s.m, n = x => nwm(tpN(s, x)); if(!["t", "ar", "bx", "a"].some(k => Object.values(m[k]).some(Boolean))) return { invalid:"Put some marks on the figure first." };
  const one = grpM(m.t).concat(grpM(m.ar)).find(g => g.length < 2); if(one) return { nudge:`The mark on ${n(one[0])} doesn’t say anything yet. What does it match?` }; const o2 = grpM(m.a).find(g => g.length < 2); if(o2) return { nudge:`One arc on its own doesn’t say anything yet. What does ${nwm("∠" + tpN(s, "·" + o2[0]))} match?` };
  const w = wantM(s), D = ["t", "ar", "a", "bx"].filter(k => k === "bx" ? sigM([Object.keys(m.bx).filter(x => m.bx[x])]) !== sigM([Object.keys(w.bx)]) : sigM(grpM(m[k])) !== sigM(grpM(w[k]))); if(!D.length) return { ok:true };
  /* a fact that is there and shouldn't be, or one that is missing */
  const says = mkFacts(s, m), wd = mkFacts(s, w), XS = says.filter(x => !wd.some(y => y.s === x.s)), ex = XS.find(x => !x.tru) || XS.find(x => !wd.some(y => y.k === x.k && x.g.every(z => y.g.includes(z)))) || XS[0], ms = wd.find(x => !says.some(y => y.s === x.s));
  if(!ex) return { ok:false, fix:`Right so far, but nothing on your figure says ${ms.s} yet. ${s.why()}` };
  const part = ex.tru && wd.some(y => y.k === ex.k && ex.g.every(z => y.g.includes(z)));
  return { ok:false, fix:`Your marks say ${ex.s}. ${s.whyX && s.whyX(plainT(ex.s)) || (part ? "That is true, but there is more to show." : ex.tru ? "That is true, but it isn’t what the question asks for." : s.quiet ? "Nothing that we are told makes that certain." : "That isn’t what we are told.")} ${s.why()}` };
}

/* =====================================================================
   PULL A CORNER ON A GRID OF DOTS (pull): it lands on a dot, so equal and
   90° are exact. chk(P) is true, or what is wrong with it. Or choose dots
   (dots): every place that works.
   g: [across, up] · P the corners · mv the ones that move · n letters
   ===================================================================== */
const PULLQ = (o, z) => { const s = stepOf(o.cat, "pull", Object.assign({ why:o.why, moved:false, say:"" }, z)); s.P = z.P.map(p => p.slice()); s.P0 = z.P.map(p => p.slice()); const it = itemOf(Object.assign({ sig:JSON.stringify([z.P, z.sol, z.n]) }, o), s); it.calc = false; return it; };
const DOTSQ = (o, z) => { const s = stepOf(o.cat, "dots", Object.assign({ why:o.why, on:[], mk:null }, z)); const it = itemOf(Object.assign({ sig:JSON.stringify([z.P, z.ans]) }, o), s); it.calc = false; return it; };
const grdG = s => { const [w, h] = s.g, c = Math.min(420 / w, 262 / h, 40), m = 17; return { c, m, W:w * c + 2 * m, H:h * c + 2 * m, X:x => m + x * c, Y:y => m + (h - y) * c, inv:(px, py) => [clamp(Math.round((px - m) / c), 0, w), clamp(Math.round(h - (py - m) / c), 0, h)] }; };
/* equal sides and right angles of what was made, marked once it is checked */
function factG(s, P, g, c){
  const n = P.length, L = P.map((p, i) => d2(p, P[(i + 1) % n])), grp = {}, out = []; L.forEach((l, i) => { (grp[l] = grp[l] || []).push(i); }); let k = 0; Object.values(grp).filter(z => z.length > 1).forEach(z => { k++; z.forEach(i => { const a = P[i], b = P[(i + 1) % n], q = [g.X(a[0]), g.Y(a[1])], r = [g.X(b[0]), g.Y(b[1])], d = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, u = [(r[0] - q[0]) / d, (r[1] - q[1]) / d]; for(let j = 0; j < k; j++){ const t = (j - (k - 1) / 2) * 6, x = (q[0] + r[0]) / 2 + u[0] * t, y = (q[1] + r[1]) / 2 + u[1] * t; out.push(`<path d="M${f1n(x - u[1] * 7)} ${f1n(y + u[0] * 7)}L${f1n(x + u[1] * 7)} ${f1n(y - u[0] * 7)}" stroke="${CQ.eq}" stroke-width="3" stroke-linecap="round"/>`); } }); });
  P.forEach((p, i) => { const a = P[(i + 1) % n], b = P[(i + n - 1) % n]; if(dtG(p, a, b) || !crG(p, a, b)) return; const q = [g.X(p[0]), g.Y(p[1])], u = z => { const v = [g.X(z[0]) - q[0], g.Y(z[1]) - q[1]], d = Math.hypot(...v) || 1; return [v[0] / d * 13, v[1] / d * 13]; }, s1 = u(a), s2 = u(b); out.push(`<path d="M${f1n(q[0] + s1[0])} ${f1n(q[1] + s1[1])}l${f1n(s2[0])} ${f1n(s2[1])}L${f1n(q[0] + s2[0])} ${f1n(q[1] + s2[1])}" fill="none" stroke="${CQ.ra}" stroke-width="2.6"/>`); }); void c; return out.join("");
}
/* letters outside the shape, and never on a line of it */
function letG(s, P, g){ const n = P.length, c = [P.reduce((a, p) => a + p[0], 0) / n, P.reduce((a, p) => a + p[1], 0) / n]; return P.map((p, i) => { const a = P[(i + 1) % n], b = P[(i + n - 1) % n], u = z => { const v = [z[0] - p[0], z[1] - p[1]], d = Math.hypot(...v) || 1; return [v[0] / d, v[1] / d]; }, x = u(a), y = u(b); let v = [-(x[0] + y[0]), -(x[1] + y[1])], d = Math.hypot(...v); if(d < .15){ v = [-x[1], x[0]]; if(v[0] * (p[0] - c[0]) + v[1] * (p[1] - c[1]) < 0) v = [-v[0], -v[1]]; d = 1; } const R = 21; let tx = g.X(p[0]) + v[0] / d * R, ty = g.Y(p[1]) - v[1] / d * R + 6; if(ty < 15 || ty > g.H - 3){ ty = clamp(ty, 15, g.H - 4); tx = g.X(p[0]) + (v[0] < 0 || v[0] === 0 && p[0] * 2 > s.g[0] ? -R : R); } if(tx < 9 || tx > g.W - 9){ tx = clamp(tx, 9, g.W - 9); ty = clamp(g.Y(p[1]) + (v[1] > 0 ? -R + 5 : R + 7), 15, g.H - 4); } return `<text class="ui halo" x="${f1n(tx)}" y="${f1n(ty)}" font-size="18" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; }).join(""); }
function pullG(s){
  const g = grdG(s), done = isDone(s), ok = !!s.last, P = done && !ok ? s.sol : s.P, col = done ? CQ.ok : s.mk ? CQ.bad : CQ.line; let h = "";
  h += `<path d="M${P.map(p => f1n(g.X(p[0])) + " " + f1n(g.Y(p[1]))).join("L")}Z" fill="${done ? "#dcfce7" : s.mk ? "#fee2e2" : "#eef2ff"}" fill-opacity=".75" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`;
  if(done || s.facts) h += factG(s, P, g); h += letG(s, P, g);
  P.forEach((p, i) => { const mv = s.mv.includes(i); h += mv && !done ? `<g class="gfP1" data-h="${i}" tabindex="0" role="slider" aria-label="${esc(`Corner ${s.n[i]}. Use the arrow keys.`)}" aria-valuetext="${p[0]} across, ${p[1]} up"><circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="11" fill="${CQ.pick}" stroke="#fff" stroke-width="3"/></g>` : `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="5" fill="${done ? CQ.ok : CQ.ink}"/>`; });
  return h;
}
function dotsG(s){ const g = grdG(s), done = isDone(s), ok = !!s.last, [a, b] = s.P, L = done && !ok ? s.ans : s.on; let h = s.ln ? `<line x1="${f1n(g.X(s.ln[0][0]))}" y1="${f1n(g.Y(s.ln[0][1]))}" x2="${f1n(g.X(s.ln[1][0]))}" y2="${f1n(g.Y(s.ln[1][1]))}" stroke="#fdba74" stroke-width="13" stroke-linecap="round" stroke-opacity=".55"/>` : "";
  L.forEach(i => { const c = s.cand[i]; h += `<path d="M${f1n(g.X(a[0]))} ${f1n(g.Y(a[1]))}L${f1n(g.X(c[0]))} ${f1n(g.Y(c[1]))}L${f1n(g.X(b[0]))} ${f1n(g.Y(b[1]))}" fill="none" stroke="${done ? "#86efac" : "#c4b5fd"}" stroke-width="1.8"/>`; });
  h += `<path d="M${f1n(g.X(a[0]))} ${f1n(g.Y(a[1]))}L${f1n(g.X(b[0]))} ${f1n(g.Y(b[1]))}" stroke="${CQ.line}" stroke-width="4" stroke-linecap="round"/>`; [a, b].forEach((p, i) => { h += `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="5" fill="${CQ.ink}"/><text class="ui halo" x="${f1n(g.X(p[0]) + (i ? 10 : -10))}" y="${f1n(Math.min(g.H - 3, g.Y(p[1]) + 17))}" font-size="18" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; });
  s.cand.forEach((p, i) => { const on = L.includes(i), bad = !done && s.mk && on && !s.ans.includes(i); h += `<circle class="gfD" data-d="${i}"${done ? "" : ` tabindex="0" role="button" aria-pressed="${on}" aria-label="Dot ${i + 1}"`} cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="${on ? 9 : 6.500}" fill="${on ? done ? CQ.ok : bad ? CQ.bad : CQ.pick : "#fff"}" stroke="${on ? "#fff" : "#c2410c"}" stroke-width="2.4"/>`; }); return h; }
const dotBg = s => { const g = grdG(s); let h = `<rect x="0" y="0" width="${f1n(g.W)}" height="${f1n(g.H)}" fill="#fff"/>`; for(let x = 0; x <= s.g[0]; x++) for(let y = 0; y <= s.g[1]; y++) h += `<circle cx="${f1n(g.X(x))}" cy="${f1n(g.Y(y))}" r="2.2" fill="#94a3b8"/>`; return h; };
const pullMsg = s => s.t === "dots" ? s.on.length ? `${cap(wordN(s.on.length))} chosen. Click one again to take it off.` : "Click the dots." : s.say ? `<b class="nSay">${s.say}</b>` : s.moved ? "" : `Drag ${listOr(s.mv.map(i => nwm(s.n[i])))}, or click a dot.`;
const pullHTML = (it, s) => { const g = grdG(s), done = isDone(s); return `<div class="plotQ gfQ grQ${done ? " done" : ""}"><svg class="pcPic ePic gfS" id="gfS" viewBox="0 0 ${f1n(g.W)} ${f1n(g.H)}" style="--vw:${Math.round(g.W)}" role="group" aria-label="A grid of dots">${dotBg(s)}<g id="gfG">${s.t === "dots" ? dotsG(s) : pullG(s)}</g></svg>${done ? "" : `<div class="plotF"><span id="gfM" aria-live="polite">${pullMsg(s)}</span></div>`}</div>`; };
function bindPull(s){
  const svg = $("gfS"), g = grdG(s), draw = k => { $("gfG").innerHTML = s.t === "dots" ? dotsG(s) : pullG(s); $("gfM").innerHTML = pullMsg(s); if(k != null){ const e = svg.querySelector(k); if(e) e.focus({ preventScroll:true }); } };
  const at = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / g.W, r.height / g.H); return [(e.clientX - r.left - (r.width - g.W * z) / 2) / z, (e.clientY - r.top - (r.height - g.H * z) / 2) / z]; };
  if(s.t === "dots"){
    const put = i => { s.mk = null; const k = s.on.indexOf(i); if(k >= 0) s.on.splice(k, 1); else s.on.push(i); };
    svg.addEventListener("click", e => { const p = at(e), b = s.cand.map((c, i) => [i, Math.hypot(g.X(c[0]) - p[0], g.Y(c[1]) - p[1])]).sort((x, y) => x[1] - y[1])[0]; if(b && b[1] < 24){ put(b[0]); draw(); } });
    svg.addEventListener("keydown", e => { const d = e.target.dataset && e.target.dataset.d; if(d != null && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); e.stopPropagation(); put(+d); draw(`[data-d="${d}"]`); } }); return;
  }
  let D = null; const nearH = p => { const b = s.mv.map(i => [i, Math.hypot(g.X(s.P[i][0]) - p[0], g.Y(s.P[i][1]) - p[1])]).sort((x, y) => x[1] - y[1])[0]; return b && b[1] < 34 ? b[0] : null; };
  const put = (i, q) => { if(s.P.some((z, k) => k !== i && z[0] === q[0] && z[1] === q[1])) return; if(q[0] === s.P[i][0] && q[1] === s.P[i][1]) return; s.P[i] = q; s.moved = true; s.mk = null; s.say = ""; draw(); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e), h = nearH(p); D = { h, from:p, mv:false }; if(h == null) return; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse") svg.style.cursor = nearH(p) != null ? "grab" : "pointer"; return; } if(D.h == null) return; if(Math.hypot(p[0] - D.from[0], p[1] - D.from[1]) > 5) D.mv = true; if(D.mv) put(D.h, g.inv(p[0], p[1])); });
  const up = e => { const d = D; D = null; svg.classList.remove("drag"); if(!d || e.type === "pointercancel") return; const p = at(e); if(d.h == null && Math.hypot(p[0] - d.from[0], p[1] - d.from[1]) < 9 && s.mv.length === 1) put(s.mv[0], g.inv(p[0], p[1])); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  /* a finger that starts on the corner moves it; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && nearH(at(e.touches[0])) != null) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const h = e.target.closest && e.target.closest("[data-h]"), k = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !k) return; e.preventDefault(); const i = +h.dataset.h; let q = s.P[i].slice(); do { q = [q[0] + k[0], q[1] + k[1]]; } while(s.P.some((z, j) => j !== i && z[0] === q[0] && z[1] === q[1])); if(q[0] < 0 || q[1] < 0 || q[0] > s.g[0] || q[1] > s.g[1]) return; put(i, q); const el = svg.querySelector(`[data-h="${i}"]`); if(el) el.focus({ preventScroll:true }); });
}
function markPull(it, s){
  if(s.t === "dots"){ if(!s.on.length) return { invalid:"Click the dots first." }; const wr = s.on.find(i => !s.ans.includes(i)), ms = s.ans.filter(i => !s.on.includes(i)).length; if(wr == null && !ms) return { ok:true }; s.mk = 1; return { ok:false, fix:`${wr != null ? s.whyD ? s.whyD(s.cand[wr]) : "One of them doesn’t work." : `Those work, but there ${ms === 1 ? "is one more" : `are ${wordN(ms)} more`}.`} ${s.why()}` }; }
  if(!s.moved) return { invalid:`Drag ${listOr(s.mv.map(i => nwm(s.n[i])))} first.` }; const c = s.chk(s.P); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; if(c && c.invalid) return { invalid:c.invalid }; s.mk = 1; return { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}

/* numbers that a student finds: they are tested together */
const MAKEQ = (o, fields, tpl, chk) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.calc = !!o.calc; return it; };
function markMake(it, s){
  const one = s.fields.map((f, i) => { const raw = s.vals[i]; if(empty(raw)) return { invalid:PARSE_MSG.vals }; const r = readNum(raw); return r.err ? { invalid:"Type a number in every box." } : r; }), bad = one.find(r => r.invalid); if(bad) return bad; const c = s.chk(one);
  return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : c && c.invalid ? { invalid:c.invalid } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}
