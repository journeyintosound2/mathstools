/* ============================================================================
   The list beside the graph.  A row is built once; paintRow() only repaints what it says underneath,
   so the box being typed in is never replaced.
   ============================================================================ */
const list = $("rows"), rEl = i => list.querySelector(`.row[data-i="${i}"]`), IC = (d, o) => `<svg class="ic" viewBox="0 0 24 24" ${o || ""} aria-hidden="true">${d}</svg>`, DOTS = IC('<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>', 'style="fill:currentColor"');
const STARTERS = ["y = 2x + 1", "2x + 3y = 6", "x + 2y ≤ 6", "y = x^2", "P(x) = x³ − 4x", "y = 2^x", "y = log_2(x)", "y = 12/x", "x^2 + y^2 = 25", "A(2, 3)"];

function rebuild(){
  list.innerHTML = ""; S.r.forEach(r => { const d = build(r); list.appendChild(d); const q = d.querySelector(".eq.show"); if(q) fitEq(q); });
  if(!S.r.length && !S.k){ const d = document.createElement("div"); d.className = "start"; d.innerHTML = `<h2>Type an equation, or start with one of these</h2><div class="chips">${STARTERS.map(s => `<button class="chip" type="button" data-s="${s}"><span>${GR.rowH(GR.read(s))}</span></button>`).join("")}<button class="chip u" type="button" data-s="table">A table</button><button class="chip u" type="button" data-s="moves">Move a graph</button></div>`; list.prepend(d); }
  if(!S.r.length || S.r[S.r.length - 1].s || S.r[S.r.length - 1].t !== "e"){ const n = document.createElement("div"); n.className = "row new"; n.innerHTML = `<span class="dot none"><i></i></span><div class="eq"><input type="text" data-new="1" placeholder="${S.r.length ? "" : "y = "}" aria-label="New equation, point or slider" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${keysOn ? 'inputmode="none"' : ""}></div>`; list.appendChild(n); }
}
function build(r){
  const d = document.createElement("div"); d.className = "row" + (r.i === sel ? " sel" : "") + (r.h ? " off" : ""); d.dataset.i = r.i; d.style.setProperty("--c", COL[r.c]);
  if(r.t === "n") d.innerHTML = `<span class="dot none"></span><div class="note"><textarea rows="2" maxlength="600" aria-label="Note" placeholder="A note for whoever opens this">${esc(r.s)}</textarea></div><div class="rEnd"><button class="xBtn" type="button" data-a="menu" title="Note options" aria-label="Note options">${DOTS}</button></div>`;
  else if(r.t === "t") d.innerHTML = `<button class="dot" type="button" data-a="hide" aria-label="Hide or show"><i></i></button><div class="eq"><b style="font-size:.95rem">Table</b></div><div class="rEnd"><button class="xBtn" type="button" data-a="menu" title="Table options" aria-label="Table options">${DOTS}</button></div><div class="sub"></div>`;
  else d.innerHTML = `<button class="dot" type="button" data-a="hide"><i></i></button><div class="eq"><input type="text" value="${esc(r.s)}" aria-label="Equation, point or slider" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="200" ${keysOn ? 'inputmode="none"' : ""}><div class="tex"><span></span></div></div><div class="rEnd"><button class="xBtn" type="button" data-a="menu" title="More for this row" aria-label="More for this row">${DOTS}</button></div><div class="sub"></div>`;
  paintRow(r, d); return d;
}
/* a long equation is made smaller until it fits its row (it has to be on the page to be measured) */
const fitEq = eq => { const tx = eq.querySelector(".tex > span"); if(!tx) return; tx.style.transform = ""; const w = tx.scrollWidth, m = eq.clientWidth - 10; if(w > m && m > 40) tx.style.transform = `scale(${Math.max(.55, m / w)})`; };
function paintRow(r, d){
  d = d || rEl(r.i); if(!d) return; const z = R[r.i]; d.classList.toggle("sel", r.i === sel); d.classList.toggle("off", !!r.h); d.style.setProperty("--c", COL[r.c]);
  const b = d.querySelector(".dot[data-a]"), draws = ["graph", "reg", "pt", "seg", "tab"].includes(z.k); if(b){ b.classList.toggle("none", !draws); b.title = !draws ? "" : r.h ? "Show it" : "Hide it"; b.setAttribute("aria-label", r.h ? "Show it on the graph" : "Hide it on the graph"); b.setAttribute("aria-pressed", String(!r.h)); b.tabIndex = draws ? 0 : -1; }
  if(r.t === "n") return; const sub = d.querySelector(".sub"), act = document.activeElement;
  if(r.t === "t"){ if(sub.contains(act) && act.dataset.y != null) paintSteps(r, sub); else sub.innerHTML = ownTable(r); return; }
  const inp = d.querySelector("input"), eq = d.querySelector(".eq"), h = GR.rowH(z), on = act === inp; if(!on && inp.value !== r.s) inp.value = r.s; else if(on && inp.value !== r.s && !typing) inp.value = r.s;
  const H1 = z.k === "num" ? `${GR.it(z.n)} = ${GR.qH(z.q)}` : h; eq.classList.toggle("show", !on && !!H1); const tx = d.querySelector(".tex > span"); if(tx.innerHTML !== H1) tx.innerHTML = H1; if(!on) fitEq(eq);
  if(z.k === "num" && sub.contains(act) && act.type === "range"){ return; } if(sub.contains(act) && act.classList.contains("num") && act.tagName === "INPUT"){ const s = sub.querySelector(".says"); if(z.k === "graph" && r.o.tb) fillT(r, z, sub); return; }
  sub.innerHTML = subH(r, z, on, H1);
}
/* a zero, by how many times its factor is there */
const zeroW = m => m > 3 ? `zero × ${m}` : ["", "single", "double", "triple"][m], zeroD = m => m === 1 ? "crosses" : m === 2 ? "touches" : m === 3 ? "crosses, and is flat there" : m % 2 ? "crosses, and is flat there" : "touches, and is flat there", polyG = g => g.t === "fn" && g.q && g.q.length > 2;
const mn = s => esc(s).replace(/-/g, MINUS);
/* what sits under a row */
const chip = (a, t, on, o) => `<button class="chip" type="button" data-a="${a}" ${on == null ? "" : `aria-pressed="${!!on}"`} ${o || ""}>${t}</button>`;
function subH(r, z, on, h){
  let s = ""; const me = r.i === sel;
  if(on && h && /[\/^√|_]|sqrt|pi|log|\d\s*[a-z(]/i.test(r.s)) s += `<div class="pre"><b>Reads as</b>${h}</div>`;
  if(z.err && !(on && z.k === "bad" && /[=<>≤≥+\-*\/^(,]\s*$/.test(GR.norm(r.s)))) s += `<div class="msg${z.k === "wait" ? " soft" : ""}">${esc(z.err)}</div>`;
  if(z.need && z.need.length) s += `<div class="msg soft">${z.need.length === 1 ? `What is <i class="v">${esc(z.need[0])}</i>?` : `What are ${z.need.map(GR.it).join(" and ")}?`}<br><button type="button" data-a="sliders"><span>Add ${z.need.length === 1 ? "a slider" : "sliders"} for ${z.need.map(GR.it).join(" and ")}</span></button></div>`;
  if(z.k === "val"){ const q = z.q ? GR.qH(z.q, S.a.f) : "≈ " + GR.round(z.v).replace("-", MINUS); s += `<div class="says"><span class="m">= ${q}</span></div>`; }
  if(z.k === "num"){ const l = r.o.sl || (r.o.sl = slider(z.q)), lo = val(qOf(l.lo) || Q(-10)), hi = val(qOf(l.hi) || Q(10)), st = Math.abs(val(qOf(l.st) || Q(1, 2))) || .5; s += `<div class="slide"><button class="play" type="button" data-a="play" title="Play" aria-label="Play">${IC(playing === r.i ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M7 4.5v15l12-7.5z"/>')}</button><span class="end">${endT(lo)}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${val(z.q)}" aria-label="${esc(z.n)}"><span class="end">${endT(hi)}</span></div>`; if(me) s += `<div class="tbl"><div class="ctl">from <input class="num" data-sl="lo" value="${mn(l.lo)}" aria-label="Slider from">to <input class="num" data-sl="hi" value="${mn(l.hi)}" aria-label="Slider to">steps of <input class="num" data-sl="st" value="${mn(l.st)}" aria-label="Slider steps"></div></div>`; }
  if(z.k === "pt" && me) s += `<div class="chips">${chip("nc", "Coordinates", !r.o.nc)}</div>`;
  if(z.k === "seg"){ if(me) s += `<div class="chips">${chip("rr", "Rise and run", r.o.rr)}${chip("md", "Midpoint", r.o.md)}${chip("le", "Length", r.o.le)}${chip("ln", "Line through them", r.o.ln)}</div>`; s += segSays(r, z); }
  if(z.k === "reg"){ if(me) s += `<div class="chips">${chip("in", "Where the edge crosses the axes", r.o.in)}${regs().length > 1 ? chip("allT", "Shade only where they are all true", S.a.b) : ""}</div>`;
    const o = z.H.map(k => k.open), P = S.r.filter(k => !k.h && R[k.i] && R[k.i].k === "pt").map(k => R[k.i]).slice(0, 8); if(me) s += `<div class="says" style="font-size:.86rem;color:#475569">${o.length > 1 && o[0] !== o[1] ? "A point on the solid edge counts. A point on the dashed edge doesn’t." : o[0] ? `The edge${o.length > 1 ? "s are" : " is"} dashed: a point on ${o.length > 1 ? "them" : "it"} doesn’t count.` : `The edge${o.length > 1 ? "s are" : " is"} solid: a point on ${o.length > 1 ? "them" : "it"} counts.`}${P.length ? "" : " Add a point to test it."}</div>`;
    if(P.length) s += `<div class="says">${P.map(p => { const k = GR.inside(z.H, p.x, p.y) > 0; return `<span class="m">${GR.ptH(numV(p.qx, p.x), numV(p.qy, p.y), p.name)}</span> <b style="color:${k ? GREEN : "#b91c1c"}">${k ? "✓ true" : "✗ not true"}</b>`; }).join("<br>")}</div>`; }
  if(z.k === "graph"){ const g = z.g, ring = g.t === "circ", up = g.up, ln = g.t === "line";
    if(me) s += `<div class="chips">${ring ? chip("vx", "Centre and radius", r.o.vx) : ""}${up || ring ? "" : chip("tb", "Table", r.o.tb)}${up || ring ? "" : chip("tr", "Rise and run", r.o.tr)}${chip("in", "Crosses the axes", r.o.in)}${GR.vertex(g) ? chip("vx", "Vertex", r.o.vx) : ""}${polyG(g) ? chip("zk", "Kinds of zero", r.o.zk) : ""}${ln && !z.X ? chip("mv", "Move it", r.o.mv) : ""}${!ln && !ring && !g.q && GR.swap(z, env) ? chip("xy", `Swap ${GR.it("x")} and ${GR.it("y")}`) : ""}</div>`;
    if(g.as) s += `<div class="says">The same as <span class="m">${GR.it("y")} = ${GR.tex(g.as)}</span></div>`;
    if(me && z.fx) s += `<div class="chips cmpF"><b>Compare with</b>${MOVF.map(([k, h]) => chip(k, `<span class="m">${h(GR.it(z.fx))}</span>`)).join("")}</div>`;
    if(!r.h && !sees(g)) s += `<div class="msg soft">It’s off the screen. <button type="button" data-a="fit">Show me</button></div>`;
    if(!ring && (r.o.lo || r.o.hi || me && r.o.rg)) s += `<div class="tbl"><div class="ctl">only from ${GR.it("x")} = <input class="num" data-o="lo" value="${mn(r.o.lo || "")}" aria-label="Start at x">to <input class="num" data-o="hi" value="${mn(r.o.hi || "")}" aria-label="End at x"></div></div>`;
    if(r.o.tr && !up){ const t = triOf(r, g); if(t){ const m = t.rise ? GR.div(t.rise, t.run) : null, br = q => q.n < 0n ? `(${num(q)})` : num(q); s += `<div class="says">${g.t === "line" ? "" : "On average, "}<span class="cS">rise ÷ run</span> <span class="m">= ${numV(t.rise, t.rv)} ÷ ${br(t.run)} = ${m ? GR.qH(m, true) : numV(null, t.rv / val(t.run))}</span></div>`; } }
    if(r.o.mv && ln && !z.X) s += `<div class="says" style="font-size:.86rem;color:#475569">${up ? "Drag the circle on the graph sideways." : `Drag the <b style="color:#2563eb">blue</b> circle to move it up and down, the <b class="cS">orange</b> one to change how steep it is.`}</div>`;
    if(r.o.vx){ const p = GR.vertex(g); if(p) s += `<div class="says">vertex <span class="m">${pair(p)}</span>, the ${g.q[2].n > 0n ? "lowest" : "highest"} point<br>axis of symmetry <span class="m">${GR.it("x")} = ${numV(p.qx, p.x)}</span></div>`; }
    if(r.o.zk && polyG(g)){ const Z = GR.zeros(g, -1e4, 1e4); s += `<div class="says">${Z.length ? Z.map(p => `<span class="m">${GR.it("x")} = ${numV(p.qx, p.x)}</span> ${zeroW(p.m)}: ${zeroD(p.m)}`).join("<br>") : "It has no zeroes."}</div>`; }
    if(r.o.tb && !up && !ring) s += eqTable(r, z);
    if(ring && r.o.vx){ const e = GR.sqrtQ(g.r2), q = GR.circH(g, S.a.f); s += `<div class="says">centre <span class="m">${GR.ptH(num(g.a), num(g.b))}</span><br>radius <span class="m">${radW(g)}${e ? "" : ` ≈ ${GR.round(g.r)}`}</span>${q === GR.rowH(z) ? "" : `<br><span class="m" style="white-space:nowrap">${q}</span>`}</div>`; } }
  return s;
}
/* a function can be compared with its moves: each one is a new row, with a slider for its number */
const MOVF = [["cn", f => `${MINUS}${f}(${GR.it("x")})`], ["cr", f => `${f}(${MINUS}${GR.it("x")})`], ["cu", f => `${f}(${GR.it("x")}) + ${GR.it("c")}`], ["ck", f => `${GR.it("k")}${f}(${GR.it("x")})`]];
function compare(a, r, f){
  const t = { cn:`y = ${MINUS}${f}(x)`, cr:`y = ${f}(${MINUS}x)`, cu:`y = ${f}(x) + c`, ck:`y = k${f}(x)` }[a], n = { cu:"c", ck:"k" }[a], old = S.r.find(q => q.t === "e" && q.s === t); if(old){ old.h = 0; sel = old.i; all(); saved(); return; }
  sel = addRow("e", t).i; if(n && !env[n]) S.r.push(row("e", `${n} = 2`, { sl:slider(Q(2)) }, 0)); all(); saved(); matched();
}
/* the same graph with x and y the other way about, and the line y = x that one is the mirror image of the other in */
function swapXY(r, z){
  const t = GR.swap(z, env); if(!t) return; const has = u => S.r.find(q => q.t === "e" && q.s.replace(/\s/g, "") === u.replace(/\s/g, "")); let m = has("y = x"); if(m) m.h = 0; else m = addRow("e", "y = x", { da:1 }, r.i, 5); const o = has(t); if(o){ o.h = 0; sel = o.i; } else sel = addRow("e", t, {}, m.i).i; all(); saved(); matched(); const d = rEl(sel); if(d) d.scrollIntoView({ block:"nearest" });
}
const endT = v => tick(v, Number.isInteger(v) ? 1 : .001);
const slider = q => { const v = val(q), a = Math.abs(v), m = a <= 10 ? 10 : 10 ** Math.ceil(Math.log10(a)) , t = GR.terminates; return { lo:String(-m), hi:String(m), st:a > 10 ? String(m / 20) : q.d === 1n || q.d === 2n ? "0.5" : q.d % 10n === 0n || q.d === 5n ? "0.1" : "0.25" }; };
function segSays(r, z){ const [a, b] = z.a.x <= z.b.x ? [z.a, z.b] : [z.b, z.a], L = [], ok = a.qx && b.qx && a.qy && b.qy, run = ok ? GR.sub(b.qx, a.qx) : null, rise = ok ? GR.sub(b.qy, a.qy) : null, same = Math.abs(b.x - a.x) < 1e-12;
  if(r.o.rr) L.push(same ? `The run is 0, so there is no gradient.` : `<span class="cS">rise ÷ run</span> <span class="m">= ${numV(rise, b.y - a.y)} ÷ ${numV(run, b.x - a.x)} = ${ok ? GR.qH(GR.div(rise, run), true) : numV(null, (b.y - a.y) / (b.x - a.x))}</span>`);
  if(r.o.md) L.push(`midpoint <span class="m">= ${pair(mid(a, b))}</span>`);
  if(r.o.le){ const d2 = ok ? GR.add(GR.mul(run, run), GR.mul(rise, rise)) : null, e = d2 && GR.sqrtQ(d2), v = Math.hypot(b.x - a.x, b.y - a.y); L.push(`length <span class="m">= ${e ? num(e) : (d2 ? GR.tex(["sqrt", ["n", d2]]) + " " : "") + "≈ " + GR.round(v)}</span>`); }
  if(r.o.ln){ const g = through(z.a, z.b); if(g) L.push(`line <span class="m">${GR.lineH(g, true)}</span>`); }
  return L.length ? `<div class="says">${L.join("<br>")}</div>` : ""; }
/* a graph's own table, with the step from each row to the next */
const stepCell = (a, b, m) => { if(!m || !a || !b) return ""; if(m === "++") m = "+"; const A = a.qy && !a.qy.about ? a.qy : null, B = b.qy && !b.qy.about ? b.qy : null; if(m === "+"){ const d = A && B ? GR.sub(B, A) : null, v = b.y - a.y; if(!isFinite(v)) return ""; const n = d ? GR.qH(d.n < 0n ? GR.neg(d) : d, S.a.f) : GR.round(Math.abs(v)); return `${(d ? d.n < 0n : v < 0) ? MINUS : "+"} ${n}`; } if(!a.y || !isFinite(b.y / a.y)) return ""; const q = A && B ? GR.div(B, A) : null; return "× " + (q ? GR.qH(q, S.a.f) : GR.round(b.y / a.y).replace("-", MINUS)); };
/* the change from one step to the next, beside the row they meet at */
const stepOf = (a, b) => { if(!a || !b || !isFinite(a.y) || !isFinite(b.y)) return null; const ok = [a, b].every(p => p.qy && !p.qy.about); return { q:ok ? GR.sub(b.qy, a.qy) : null, v:b.y - a.y }; };
const chCell = (a, b, c) => { const s = stepOf(a, b), t = stepOf(b, c); if(!s || !t) return ""; const d = s.q && t.q ? GR.sub(t.q, s.q) : null, v = t.v - s.v, n = d ? GR.qH(d.n < 0n ? GR.neg(d) : d, S.a.f) : GR.round(Math.abs(v)); return `${(d ? d.n < 0n : v < 0) ? MINUS : "+"} ${n}`; };
const gridH = (H0, rows, m, cell) => `<table><thead><tr><th>${H0[0]}</th><th>${H0[1]}</th></tr></thead><tbody>${rows.map((p, i) => `<tr>${cell(p, i)}<td class="st${i && m && stepCell(rows[i - 1], p, m) ? "" : " none"}"><span>${i ? stepCell(rows[i - 1], p, m) : ""}</span></td>${m === "++" ? `<td class="ch"><span>${i ? chCell(rows[i - 1], p, rows[i + 1]) : ""}</span></td>` : ""}</tr>`).join("")}</tbody></table>`;
const heads = () => ["xn", "yn"].map(k => { const n = S.a[k] || k[0]; return n.length === 1 ? GR.it(n) : `<span style="font-family:var(--uiFont);font-size:.8rem;font-weight:800">${esc(n)}</span>`; });
const modeB = m => `${chip("stp", "+ step", m === "+" || m === "++")}${chip("stt", "× step", m === "×")}${chip("stc", "Change in the step", m === "++")}`;
const eqT = (r, z) => gridH(heads(), tableOf(r, z.g), r.o.tb.m, p => `<td class="n">${GR.qH(p.qx, S.a.f)}</td><td class="n">${!p.qy ? "–" : p.qy.about ? "≈ " + GR.round(p.y).replace("-", MINUS) : (GR.isAbout(p.qy) ? "" : "") + GR.qH(p.qy, S.a.f)}</td>`);
function eqTable(r, z){ const t = r.o.tb; return `<div class="tbl"><div class="ctl">start at <input class="num" data-t="f" value="${mn(t.f)}" aria-label="First x"><button class="chip tg" type="button" data-a="tg" title="Swap between adding and multiplying">${t.g ? "then ×" : "go up by"}</button><input class="num" data-t="s" value="${mn(t.s)}" aria-label="${t.g ? "Multiply x by" : "Step in x"}"></div><div class="chips" style="padding:0 0 7px">${modeB(t.m)}${chip("less", MINUS + " row", null, 'aria-label="One row fewer"')}${chip("more", "+ row", null, 'aria-label="One row more"')}</div><div class="tb">${eqT(r, z)}</div></div>`; }
const fillT = (r, z, sub) => { const b = sub.querySelector(".tb"); if(b) b.innerHTML = eqT(r, z); };
/* a table the student fills */
function ownTable(r){ const d = r.o.d, P = R[r.i].p, m = r.o.m, me = r.i === sel; const L = [...d.map((x, i) => P[i]), null];
  return `<div class="tbl">${gridH(heads(), L, m, (p, i) => [0, 1].map(k => `<td class="n"><input data-y="${k}" data-n="${i}" value="${mn(d[i] ? d[i][k] : "")}" aria-label="${k ? "y" : "x"}, row ${i + 1}" autocomplete="off" ${keysOn ? 'inputmode="none"' : ""}></td>`).join(""))}</div>${me ? `<div class="chips">${chip("j", "Join the points", r.o.j)}${modeB(m)}</div>` : ""}`; }
function paintSteps(r, sub){ const P = [...R[r.i].p, null], c = sub.querySelectorAll("td.st"); if(c.length !== P.length){ const a = document.activeElement, n = a.dataset.n, y = a.dataset.y, p = a.selectionStart; sub.innerHTML = ownTable(r); const q = sub.querySelector(`input[data-n="${n}"][data-y="${y}"]`); if(q){ q.focus(); q.setSelectionRange(p, p); } return; } c.forEach((td, i) => { const t = i ? stepCell(P[i - 1], P[i], r.o.m) : ""; td.classList.toggle("none", !t); td.firstChild.innerHTML = t; }); sub.querySelectorAll("td.ch").forEach((td, i) => { td.firstChild.innerHTML = i ? chCell(P[i - 1], P[i], P[i + 1]) : ""; }); }

/* ---------- keeping everything in step ---------- */
let typing = false;
const subs = () => S.r.forEach(r => { if(R[r.i].k === "graph") paintRow(r); });
function changed(r, key){ ev(); S.r.forEach(k => paintRow(k)); paint(); matched(); saved(key); }
function all(){ ev(); rebuild(); paint(); taskPaint(); buttons(); }
function select(i){ if(sel === i) return; const o = sel; sel = i; [o, i].forEach(k => { const r = get(k); if(r) paintRow(r); }); if(probe && probe.i && probe.i !== i) probe = null; paint(); const e = rEl(i); if(e && drag) e.scrollIntoView({ block:"nearest" }); }
function addRow(t, s, o, after, c){ const r = row(t, s, o, c); const k = after ? S.r.findIndex(q => q.i === after) : -1; if(k >= 0) S.r.splice(k + 1, 0, r); else S.r.push(r); return r; }
function focusRow(i, end){ const e = rEl(i), n = e && e.querySelector("input,textarea"); if(n){ n.focus(); if(end !== false && n.setSelectionRange) n.setSelectionRange(n.value.length, n.value.length); e.scrollIntoView({ block:"nearest" }); } }
const focusNew = () => { const n = list.querySelector("[data-new]"); if(n) n.focus(); else { const r = S.r[S.r.length - 1]; if(r) focusRow(r.i); } };
function remove(i){ const k = S.r.findIndex(r => r.i === i); if(k < 0) return; S.r.splice(k, 1); if(sel === i) sel = 0; if(probe && probe.i === i) probe = null; if(playing === i) stopPlay(); all(); saved(); matched(); }
function makeSliders(r){ const z = R[r.i]; if(!z.need) return false; const k = S.r.indexOf(r), BS = new Set([...GR.bases(z.R), ...GR.bases(z.L), ...(z.T || []).flatMap(q => [...GR.bases(q)])]); z.need.slice(0, 6).forEach((n, j) => { if(BS.has(n)){ S.r.splice(k + 1 + j, 0, row("e", `${n} = 2`, { sl:{ lo:"0.25", hi:"5", st:"0.25" } }, 0)); return; } const q = n === "m" || n === "a" || n === "k" ? Q(1) : n === "c" || n === "b" ? Q(2) : n === "r" ? Q(5) : Q(1); S.r.splice(k + 1 + j, 0, row("e", `${n} = ${qtx(q)}`, { sl:slider(q) }, 0)); }); all(); saved(); matched(); return true; }

list.addEventListener("focusin", e => {
  const t = e.target; HTML.classList.toggle("editing", t.matches("input[type=text],textarea,.num,td input"));
  if(t.dataset.new){ size(); return; } const d = t.closest(".row"); if(!d || !d.dataset.i) return; const i = +d.dataset.i; if(sel !== i) select(i); const r = get(i); if(r && r.t === "e" && t.matches(".eq input")) paintRow(r); size();
});
list.addEventListener("focusout", e => { const d = e.target.closest(".row"), r = d && d.dataset.i && get(+d.dataset.i); setTimeout(() => { if(r && S.r.includes(r)){ if(r.t === "e" && !r.s.trim() && document.activeElement !== (rEl(r.i) || {}).firstChild && !(rEl(r.i) && rEl(r.i).contains(document.activeElement))) remove(r.i); else paintRow(r); } size(); }, 0); saved(); });
list.addEventListener("input", e => {
  const t = e.target, d = t.closest(".row"); if(!d) return; typing = true;
  if(t.dataset.new){ if(t.value.trim()){ const v = t.value, p = t.selectionStart, r = addRow("e", v); sel = r.i; ev(); const el = build(r); list.replaceChild(el, d); const st = list.querySelector(".start"); if(st) st.remove(); const n = el.querySelector("input"); n.focus(); n.setSelectionRange(p, p); tidyIn(n, r); changed(r, "t" + r.i); rowsEnd(); } typing = false; return; }
  const r = get(+d.dataset.i); if(!r) return;
  if(t.tagName === "TEXTAREA"){ r.s = t.value; saved("t" + r.i); }
  else if(t.type === "range"){ const q = GR.near(+t.value, 1000) || Q(0); r.s = `${R[r.i].n} = ${qtx(q)}`; stopPlay(); const x = d.querySelector(".tex > span"); x.innerHTML = `${GR.it(R[r.i].n)} = ${GR.qH(q)}`; d.querySelector(".eq input").value = r.s; changed(r, "s" + r.i); }
  else if(t.dataset.y != null){ const n = +t.dataset.n; while(r.o.d.length <= n) r.o.d.push(["", ""]); r.o.d[n][+t.dataset.y] = t.value; while(r.o.d.length && !r.o.d[r.o.d.length - 1].join("").trim() && r.o.d.length - 1 > n) r.o.d.pop(); changed(r, "t" + r.i); }
  else if(t.dataset.t){ if(qOf(t.value) && !(t.dataset.t === "s" && GR.isZ(qOf(t.value)))){ r.o.tb[t.dataset.t] = t.value; changed(r, "t" + r.i); } }
  else if(t.dataset.sl){ if(qOf(t.value)){ r.o.sl[t.dataset.sl] = t.value; const g = d.querySelector("input[type=range]"), l = r.o.sl, a = val(qOf(l.lo)), b = val(qOf(l.hi)); if(b > a){ g.min = a; g.max = b; g.step = Math.abs(val(qOf(l.st))) || .5; const e2 = d.querySelectorAll(".end"); e2[0].textContent = plain(endT(a)); e2[1].textContent = plain(endT(b)); } saved("t" + r.i); } }
  else if(t.dataset.o){ if(!t.value.trim() || qOf(t.value)){ if(t.value.trim()) r.o[t.dataset.o] = t.value; else { delete r.o[t.dataset.o]; r.o.rg = 1; } changed(r, "t" + r.i); } }
  else { tidyIn(t, r); changed(r, "t" + r.i); }
  typing = false;
});
/* as it is typed: − × ≤ and small powers look right; nothing else is touched */
function tidyIn(n, r){ let v = n.value, p = n.selectionStart; const f = s => s.replace(/-/g, MINUS).replace(/\*/g, "×").replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/sqrt/gi, "√").replace(/\bpi\b/g, "π").replace(/\^2(?![\d.])/g, "²").replace(/\^3(?![\d.])/g, "³").replace(/²(?=\d)/g, "^2").replace(/³(?=\d)/g, "^3"); const a = f(v.slice(0, p)), w = f(v); if(w !== v){ n.value = w; p = Math.min(a.length, w.length); n.setSelectionRange(p, p); } r.s = n.value; }
function rowsEnd(){ if(!list.querySelector("[data-new]")){ const n = document.createElement("div"); n.className = "row new"; n.innerHTML = `<span class="dot none"><i></i></span><div class="eq"><input type="text" data-new="1" aria-label="New equation, point or slider" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${keysOn ? 'inputmode="none"' : ""}></div>`; list.appendChild(n); } }

list.addEventListener("keydown", e => {
  const t = e.target, d = t.closest(".row"), r = d && d.dataset.i && get(+d.dataset.i), k = e.key;
  if(t.dataset.y != null){ if(k === "Enter" || k === "ArrowDown" || k === "ArrowUp"){ e.preventDefault(); const n = +t.dataset.n + (k === "ArrowUp" ? -1 : 1), q = d.querySelector(`input[data-n="${k === "Enter" && t.dataset.y === "0" ? t.dataset.n : n}"][data-y="${k === "Enter" ? (t.dataset.y === "0" ? 1 : 0) : t.dataset.y}"]`); if(q){ q.focus(); q.select(); } } return; }
  if(t.type === "range" || t.tagName !== "INPUT") return;
  if(k === "Escape"){ t.blur(); board.focus({ preventScroll:true }); return; } if(t.classList.contains("num")){ if(k === "Enter") t.blur(); return; }
  if(k === "Enter"){ e.preventDefault(); if(r && R[r.i].need && makeSliders(r)){ focusNew(); return; } if(!r) return; const n = S.r.indexOf(r); if(n === S.r.length - 1) focusNew(); else { const q = addRow("e", "", {}, r.i); sel = q.i; all(); focusRow(q.i); } }
  if(k === "Backspace" && !t.value && r){ e.preventDefault(); const n = S.r.indexOf(r), p = S.r[n - 1] || S.r[n + 1]; remove(r.i); if(p) focusRow(p.i); else focusNew(); }
  if(k === "ArrowUp" || k === "ArrowDown"){ const A = [...list.querySelectorAll(".eq input,textarea")], q = A[A.indexOf(t) + (k === "ArrowUp" ? -1 : 1)]; if(q){ e.preventDefault(); q.focus(); if(q.setSelectionRange) q.setSelectionRange(q.value.length, q.value.length); } }
});
/* pasted from a spreadsheet: a table. Several equations: a row each */
list.addEventListener("paste", e => {
  const t = e.target, s = (e.clipboardData || { getData:() => "" }).getData("text"); if(!s || t.tagName === "TEXTAREA") return; const L = s.replace(/\r/g, "").split("\n").map(l => l.trim()).filter(Boolean), g = L.map(l => l.split(/\t|,|;|\s{2,}| (?=[-\u2212\d.])/).map(c => c.trim())); if(L.length < 2 && !/\t/.test(s)) return;
  const nums = g.filter(c => c.length >= 2 && qOf(c[0]) && qOf(c[1])).map(c => [c[0], c[1]]).slice(0, 200), d = t.closest(".row"), r = d && d.dataset.i && get(+d.dataset.i);
  if(t.dataset.y != null && r){ e.preventDefault(); const one = g.every(c => c.length === 1), n = +t.dataset.n, y = +t.dataset.y; (one ? g : nums).forEach((c, i) => { while(r.o.d.length <= n + i) r.o.d.push(["", ""]); if(one) r.o.d[n + i][y] = c[0]; else r.o.d[n + i] = c; }); t.blur(); changed(r); return; }
  if(nums.length >= 2 && nums.length >= g.length - 1){ e.preventDefault(); if(g.length > nums.length && g[0].length >= 2){ S.a.xn = g[0][0].slice(0, 40); S.a.yn = g[0][1].slice(0, 40); } t.blur(); const q = addRow("t", "", { d:nums, m:"+" }); sel = q.i; all(); fit(); saved(); return; }
  if(L.length > 1){ e.preventDefault(); t.blur(); L.slice(0, 20).forEach(l => { const q = addRow("e", l.slice(0, 200)); ev(); sel = q.i; }); all(); saved(); }
});
/* the list can move under a finger when another row closes, so a press belongs to whatever was under it when it started */
let press = null;
list.addEventListener("pointerdown", e => { const x = e.target.closest(".tex"); if(x){ e.preventDefault(); focusRow(+x.closest(".row").dataset.i); press = { none:1 }; return; } const b = e.target.closest("[data-a]"), d = e.target.closest(".row"), s = e.target.closest("[data-s]"); press = { s:s && s.dataset.s, a:b && b.dataset.a, b, i:d && +d.dataset.i, x:e.clientX, y:e.clientY, inp:!!e.target.closest("input,textarea") }; });
addEventListener("pointerup", e => { const p = press; press = null; if(!p || p.none || p.inp || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14 || !list.contains(e.target) && !(p.a || p.s)) return; if(p.s) starter(p.s); else if(p.a){ const r = get(p.i), d = r && rEl(p.i); if(r) act(p.a, r, p.b.isConnected ? p.b : d.querySelector(`[data-a="${p.a}"]`)); } else if(p.i){ if(sel !== p.i && get(p.i)) select(p.i); } else if(p.i === 0 || e.target.closest(".new")) setTimeout(focusNew, 0); });
addEventListener("pointercancel", () => { press = null; });
const starter = s => { if(s === "table") newTable(); else if(s === "moves"){ const a = addRow("e", "f(x) = x²"); addRow("e", `y = f(x ${MINUS} b) + c`); [["b", 3], ["c", 1]].forEach(([n, v]) => { S.r.push(row("e", `${n} = ${v}`, { sl:slider(Q(v)) }, 0)); }); sel = a.i; all(); saved(); } else { const r = addRow("e", s.replace("^2", "²")); sel = r.i; all(); saved(); } };
list.addEventListener("click", e => { if(e.detail) return;      // from the keyboard
  const s = e.target.closest("[data-s]"); if(s){ starter(s.dataset.s); return; }
  const b = e.target.closest("[data-a]"), d = e.target.closest(".row"); if(!d) return; const r = d.dataset.i && get(+d.dataset.i); if(!r){ if(!e.target.closest("input")) focusNew(); return; }
  if(!b){ if(sel !== r.i) select(r.i); return; } act(b.dataset.a, r, b);
});
function newTable(){ const r = addRow("t", "", { d:[["0", ""], ["1", ""], ["2", ""], ["3", ""]], m:"+" }); sel = r.i; all(); saved(); const q = rEl(r.i).querySelector('input[data-n="0"][data-y="1"]'); if(q) q.focus(); rEl(r.i).scrollIntoView({ block:"nearest" }); }
const tog = (o, k, v) => { if(o[k]) delete o[k]; else o[k] = v || 1; };
/* a logarithm's table multiplies x by its base each time, so y goes up by 1 */
const tb0 = z => { let b = null; const go = a => { if(a[0] === "log" && !b) b = GR.constOf(a[1], env); a.forEach((c, i) => { if(i && Array.isArray(c)) go(c); }); }; if(z.g && z.g.t === "fn" && !z.g.q) go(z.g.as || z.X || z.R); return b ? { f:"1", s:qtx(b), n:6, m:"+", g:1 } : { f:"0", s:"1", n:6, m:"+" }; };
function act(a, r, b){
  const o = r.o, z = R[r.i], was = sel; if(a !== "menu" && sel !== r.i) select(r.i);
  if(a === "hide"){ if(!["graph", "reg", "pt", "seg", "tab"].includes(z.k)) return; r.h = r.h ? 0 : 1; if(probe && probe.i === r.i) probe = null; }
  else if(a === "menu"){ rowMenu(r, b); return; } else if(a === "sliders"){ makeSliders(r); return; } else if(a === "play"){ play(r); return; } else if(a === "fit"){ fit(); return; }
  else if(a === "xy"){ swapXY(r, z); return; }
  else if(/^c[nruk]$/.test(a)){ compare(a, r, z.fx); return; }
  else if(a === "allT") S.a.b = S.a.b ? 0 : 1; else if(a === "tb") tog(o, "tb", tb0(z)); else if(a === "tg"){ const t = o.tb; if(t.g){ delete t.g; if(t.s === "2") t.s = "1"; } else { t.g = 1; if(!qOf(t.f) || GR.isZ(qOf(t.f))) t.f = "1"; if(["1", "0"].includes(t.s)) t.s = "2"; } } else if(a === "tr"){ if(o.tr) delete o.tr; else o.tr = firstTri(z.g); }
  else if(a === "stp" || a === "stt" || a === "stc"){ const m = { stp:"+", stt:"×", stc:"++" }[a], t = o.tb || o; t.m = a === "stc" ? (t.m === "++" ? "+" : "++") : a === "stp" && t.m === "++" || t.m === m ? "" : m; if(t === o && !t.m) delete o.m; }
  else if(a === "more") o.tb.n = Math.min(30, o.tb.n + 1); else if(a === "less") o.tb.n = Math.max(2, o.tb.n - 1); else tog(o, a);
  changed(r); const e = rEl(r.i); if(e) e.scrollIntoView({ block:"nearest" });
}
/* a first triangle: starts on a crossing of grid lines if the line has one, and is big enough to see */
function firstTri(g){ const [sx] = steps(), v = win(), W0 = v.x1 - v.x0; let run = Q(1); if(g.t === "line" && g.m.d <= 60n) run = Q(g.m.d); const u = val(run), k = Math.max(1, Math.ceil(W0 * .09 / u)); let n = GR.mul(run, Q(k)); if(g.t !== "line") n = snapQ(Math.max(sx, W0 * .1), sx); let x = Q(0); const ok = q => { const y = GR.exactAt(g, q); return y && (g.t !== "line" || y.d === 1n); }, vis = q => { const a = GR.at(g, val(q)), b = GR.at(g, val(GR.add(q, n))); return a > v.y0 && a < v.y1 && b > v.y0 && b < v.y1; }; const C = []; for(let i = 0; i <= 40; i++) for(const s of [1, -1]) C.push(snapQ(s * i * (sx >= 1 ? Math.max(1, sx / 2) : sx), sx >= 1 ? 1 : sx)); x = C.find(q => ok(q) && vis(q)) || C.find(vis) || Q(0); return { x:qtx(x), r:qtx(n) }; }

/* ---------- a slider that plays ---------- */
let playing = 0, pT = 0, pD = 1;
function stopPlay(){ if(!playing) return; clearInterval(pT); const r = get(playing); playing = 0; if(r) paintRow(r); }
function play(r){ if(playing === r.i){ stopPlay(); saved(); return; } stopPlay(); playing = r.i; pD = 1; const l = r.o.sl; pT = setInterval(() => { if(!S.r.includes(r) || R[r.i].k !== "num"){ stopPlay(); return; } const lo = qOf(l.lo), hi = qOf(l.hi), st = qOf(l.st) || Q(1, 2); let v = GR.add(R[r.i].q, GR.mul(Q(pD), st)); if(val(v) > val(hi)){ pD = -1; v = GR.sub(R[r.i].q, st); } if(val(v) < val(lo)){ pD = 1; v = GR.add(R[r.i].q, st); } r.s = `${R[r.i].n} = ${qtx(v)}`; changed(r, "play"); }, 140); paintRow(r); }

/* ---------- small windows ---------- */
let popEl = null, popB = null;
function closePop(){ if(!popEl) return; popEl.remove(); popEl = null; if(popB) popB.setAttribute("aria-expanded", "false"); popB = null; }
function pop(b, html, on, w){
  if(popB === b){ closePop(); return null; } closePop(); const d = document.createElement("div"); d.className = "pop"; if(w) d.style.width = w + "px"; d.innerHTML = html; document.body.appendChild(d); popEl = d; popB = b; b.setAttribute("aria-expanded", "true");
  const q = b.getBoundingClientRect(), k = d.getBoundingClientRect(); let x = q.left, y = q.bottom + 7; if(x + k.width > innerWidth - 10) x = Math.max(10, q.right - k.width); if(b.closest(".corner")){ x = Math.max(10, q.left - k.width - 9); y = q.top; } if(y + k.height > innerHeight - 10) y = Math.max(10, Math.min(q.top - k.height - 7 > 10 ? q.top - k.height - 7 : innerHeight - 10 - k.height, innerHeight - 10 - k.height)); d.style.left = x + "px"; d.style.top = y + "px";
  d.addEventListener("click", e => { const m = e.target.closest("[data-m]"); if(m && on(m.dataset.m, m) !== false) closePop(); }); return d;
}
document.addEventListener("pointerdown", e => { if(popEl && !popEl.contains(e.target) && !(popB && popB.contains(e.target))) closePop(); }, true);
const mi = (k, t, c) => `<button class="mi ${c || ""}" type="button" data-m="${k}">${t}</button>`;
function rowMenu(r, b){
  if(sel !== r.i) select(r.i); const z = R[r.i], g = z.k === "graph", w = z.k === "reg", dr = g || ["reg", "pt", "seg", "tab"].includes(z.k);
  pop(b, `${dr ? `<h4>Colour</h4><div class="cols">${COL.map((c, i) => `<button type="button" data-m="c${i}" style="--c:${c}" aria-label="${CNAME[i]}" aria-pressed="${r.c === i}"></button>`).join("")}</div>` : ""}<div>${g ? mi("lb", r.o.lb ? "Take the equation off the graph" : "Write the equation on the graph") + mi("da", r.o.da ? "Solid line" : "Dashed line") + (z.g.up || z.g.t === "circ" ? "" : mi("rg", "Only draw part of it")) : w ? mi("lb", r.o.lb ? "Take the inequality off the graph" : "Write the inequality on the graph") : ""}${g && z.g.t !== "circ" ? mi("tab", "Copy its table to a new table") : ""}${r.t !== "n" ? mi("dup", "Copy this row") : ""}${mi("up", "Move up")}${mi("del", "Delete", "red")}</div>`, k => {
    if(k[0] === "c" && k.length === 2){ r.c = +k[1]; changed(r); return; } if(k === "lb" || k === "da") tog(r.o, k); if(k === "rg"){ const v = win(); r.o.lo = r.o.lo || "0"; r.o.hi = r.o.hi || qtx(snapQ(v.x0 + (v.x1 - v.x0) * .75, steps()[0])); }
    if(k === "del"){ remove(r.i); return; } if(k === "dup"){ const q = addRow(r.t, r.s, JSON.parse(JSON.stringify(r.o)), r.i); sel = q.i; } if(k === "up"){ const n = S.r.indexOf(r); if(n > 0){ S.r.splice(n, 1); S.r.splice(n - 1, 0, r); } }
    if(k === "tab"){ const t = r.o.tb || tb0(z), q = addRow("t", "", { d:tableOf({ o:{ tb:t } }, z.g).filter(p => p.qy && !p.qy.about).map(p => [qtx(p.qx), qtx(p.qy)]), m:t.m }, r.i); sel = q.i; } all(); saved(); matched(); });
}
$("addBtn").onclick = e => pop(e.currentTarget, `<div>${mi("e", "Equation")}${mi("p", "Point")}${mi("t", "Table")}${mi("s", "Two points, and the interval between them")}${mi("m", "y = mx + c with sliders")}${mi("n", "Note")}</div>`, k => {
  closePop(); if(k === "e"){ focusNew(); return; } if(k === "t"){ newTable(); return; } const nm = () => "ABCDPQRSTUV".split("").find(l => !PT[l]) || "";
  if(k === "p"){ const n = nm(); sel = addRow("e", `${n}(2, 3)`).i; } if(k === "s"){ const a = nm(), c = nextCol(); addRow("e", `${a}(1, 2)`, {}, 0, c); ev(); const b = nm(); addRow("e", `${b}(5, 4)`, {}, 0, c); ev(); sel = addRow("e", a + b, { rr:1 }, 0, c).i; }
  if(k === "m"){ const f = l => !env[l]; if(f("m") && f("c")){ sel = addRow("e", "y = mx + c").i; ev(); makeSliders(get(sel)); } else { sel = addRow("e", "y = mx + c").i; } } if(k === "n") sel = addRow("n", "").i; all(); saved(); matched(); if(k === "n") focusRow(sel); else { const d = rEl(sel); if(d) d.scrollIntoView({ block:"nearest" }); }
});
$("undoBtn").onclick = undo; $("redoBtn").onclick = redo;
