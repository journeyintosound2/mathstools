/* =====================================================================
   THREE MORE KINDS OF ANSWER
     pad    a grid with something to move: a graph, the ends of a domain, a
            vertical line, the edge of a region. Drag it, or use the arrow
            keys; buttons for what is not a place (solid or dashed).
     arr    arrows from one set to another: drag, or click one then the other.
     eqn    a rule or an inequality to type, any way round, with keys.
   (The form, a choice and its reason, is the non-linear family's.)
   ===================================================================== */

/* ---------- pad ----------
   spec: { plane, lay the layers that are always there, st the start,
     hs:[{ name, short, at:(st) => [x, y], put:(st, x, y) => st, dir "x" | "y" | "xy", c, step:[sx, sy], near:(st, X, Y, g) => px (to drag a whole graph), off:[px, px] }],
     draw:(st, g, how) => svg    how: "" | "ok" | "bad" | "ans"
     tap:(st, x, y) => st or null · btns:(st) => [{ lab, k, opts:[[value, words]] }] · set:(st, k, v) => st
     need:(st) => what is still missing, or "" · chk:(st) → true, a message or { nudge } · ans the state of a right one · tell:(st) => words under the grid } */
const cl = o => JSON.parse(JSON.stringify(o));
const PADQ = (o, spec) => itemOf(o, stepOf(o.cat, "pad", Object.assign({}, spec, { st:cl(spec.st), st0:cl(spec.st), moved:false, why:o.why })));
const padHow = s => s.last ? "ok" : s.first !== null ? "bad" : "";
function padInner(s){
  const g = planeGeo(s.plane), done = isDone(s); let h = "";
  if(done && !s.last && s.ans) h += s.draw(s.ans, g, "ans");
  return h + s.draw(s.st, g, padHow(s));
}
/* a handle that is being dragged is never taken away and drawn again (a finger would lose it): it only moves */
const padAt = (s, H) => { const g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win, p = H.at(s.st), o = H.off || [0, 0]; return { tr:`translate(${f1q(g.X(clamp(p[0], x0, x1)) + o[0])} ${f1q(g.Y(clamp(p[1], y0, y1)) + o[1])})`, say:H.say ? H.say(s.st) : plainT(PTH(p)), now:r6(p[H.dir === "x" ? 0 : 1]) }; };
const padHands = s => isDone(s) ? "" : (s.hs || []).map((H, i) => { const z = padAt(s, H), k = H.c || PLN.purple, D = H.dir || "xy", A = (dx, dy) => `<path d="M${dx * 15.5} ${dy * 15.5}l${dx ? `${-dx * 5} -5v10z` : `-5 ${-dy * 5}h10z`}" fill="${k}"/>`;
  return `<g class="mkH" tabindex="0" role="slider" data-h="${i}" transform="${z.tr}" aria-label="${esc(H.name)}" aria-valuetext="${esc(z.say)}" aria-valuenow="${z.now}"><circle r="20" fill="transparent"/>${D !== "x" ? A(0, -1) + A(0, 1) : ""}${D !== "y" ? A(-1, 0) + A(1, 0) : ""}<circle class="dot" r="8.2" fill="${k}" stroke="#fff" stroke-width="2.6"/></g>`; }).join("");
const padBtns = s => (s.btns ? s.btns(s.st) : []).map(b => `<div class="pbR" role="group" aria-label="${esc(plainT(b.lab))}"><span class="pbL">${b.lab}</span><span class="pbB">${b.opts.map(([v, w]) => { const on = s.st[b.k] === v, r = isDone(s) && s.ans && s.ans[b.k] === v && !(b.mute && b.mute(s)); return `<button type="button" class="cfB${on ? " on" : ""}${isDone(s) ? r ? " right" : on ? " wrong" : "" : ""}" data-pb="${b.k}|${v}" aria-pressed="${on}"${isDone(s) ? " disabled" : ""}><span>${w}</span></button>`; }).join("")}</span></div>`).join("");
const padMsg = s => s.tell ? s.tell(s.st) : "";
function padHTML(s){
  const done = isDone(s), pl = Object.assign({}, s.plane, { cls:"plotS mkS" + (s.tap ? " tapS" : ""), svgA:' id="plotS"', aria:s.plane.aria || "A grid. Drag what is on it, or choose it with the Tab key and move it with the arrow keys." });
  return `<div class="plotQ mk pad${done ? " done" : ""}">${gridF(pl, s.lay, `<g id="plotG">${padInner(s)}</g><g id="plotH">${padHands(s)}</g>`)}<div class="pbS" id="padB">${padBtns(s)}</div>` + (done ? "" : `<div class="plotF"><span id="plotM" aria-live="polite">${padMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.moved ? "" : " disabled"}>Start again</button></div>`) + `</div>`;
}
function bindPad(s){
  const svg = $("plotS"), g = planeGeo(s.plane), [x0, x1, y0, y1] = s.plane.win; let dr = null;
  const redraw = f => { $("plotG").innerHTML = padInner(s); (s.hs || []).forEach((H, i) => { const e = svg.querySelector(`.mkH[data-h="${i}"]`), z = padAt(s, H); if(!e) return; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say); e.setAttribute("aria-valuenow", z.now); }); $("plotM").innerHTML = padMsg(s); $("plotX").disabled = !s.moved; $("padB").innerHTML = padBtns(s); bindB(); if(f != null){ const e = svg.querySelector(`.mkH[data-h="${f}"]`); if(e && e !== document.activeElement) e.focus({ preventScroll:true }); } };
  const bindB = () => $("padB").querySelectorAll("[data-pb]").forEach(b => b.addEventListener("click", () => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v) : Object.assign(cl(s.st), { [k]:v }); s.moved = true; redraw(); const n = $("padB").querySelector(`[data-pb="${k}|${v}"]`); if(n) n.focus({ preventScroll:true }); }));
  const px = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height); return [(e.clientX - r.left - (r.width - vb.width * z) / 2) / z, (e.clientY - r.top - (r.height - vb.height * z) / 2) / z]; };
  const move = (i, x, y) => { const n = s.hs[i].put(cl(s.st), clamp(x, x0, x1), clamp(y, y0, y1)); if(n && JSON.stringify(n) !== JSON.stringify(s.st)){ s.st = n; s.moved = true; return true; } return false; };
  const grab = (X, Y) => { const D = (s.hs || []).map((H, i) => { const p = H.at(s.st), o = H.off || [0, 0]; return [Math.min(Math.hypot(g.X(clamp(p[0], x0, x1)) + o[0] - X, g.Y(clamp(p[1], y0, y1)) + o[1] - Y), H.near ? H.near(s.st, X, Y, g) + 6 : 1e9), i]; }).sort((a, b) => a[0] - b[0]); return D.length && D[0][0] <= (s.tap ? 24 : 34) ? D[0][1] : -1; };
  svg.addEventListener("pointerdown", e => {
    const [X, Y] = px(e), i = grab(X, Y); if(i < 0){ dr = { tap:true, X, Y }; return; }
    e.preventDefault(); const p = s.hs[i].at(s.st), [x, y] = g.un(X, Y); dr = { i, dx:p[0] - x, dy:p[1] - y, X, Y }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); redraw(i);
  });
  /* a finger on something that moves: the page must not scroll. Anywhere else on the grid, it still can */
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && grab(...px(t)) >= 0) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || dr.tap) return; const [X, Y] = px(e), [x, y] = g.un(X, Y); if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i); });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; svg.classList.remove("drag"); if(!d || !d.tap || !s.tap) return; const [X, Y] = px(e); if(Math.hypot(X - d.X, Y - d.Y) > 9) return; const [x, y] = g.un(X, Y); if(x < x0 - .3 || x > x1 + .3 || y < y0 - .3 || y > y1 + .3) return; const n = s.tap(cl(s.st), x, y); if(n){ s.st = n; s.moved = true; redraw(); } });
  svg.addEventListener("pointercancel", () => { dr = null; svg.classList.remove("drag"); });
  svg.addEventListener("keydown", e => {
    const h = e.target.closest && e.target.closest(".mkH"), d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!h || !d) return; e.preventDefault();
    const i = +h.dataset.h, p = s.hs[i].at(s.st), [sx, sy] = s.hs[i].step || s.plane.snap || [g.xg, g.yg]; move(i, p[0] + d[0] * sx, p[1] + d[1] * sy); redraw(i);
  });
  $("plotX").addEventListener("click", () => { s.st = cl(s.st0); s.moved = false; redraw(); });
  bindB();
}
function markPad(it, s){
  const n = s.need ? s.need(s.st) : ""; if(n) return { invalid:n };
  if(!s.moved && s.first === null) return { invalid:PARSE_MSG.pad };
  const c = s.chk(s.st); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}
const snapQ = (v, d, a, b) => r6(clamp(Math.round(v / d) * d, a, b));

/* ---------- a graph to slide: y = f(x) stays, dashed, and a copy is dragged ---------- */
/* o.go "x" | "y" | "xy" which ways it can go · V the right answer { b, c } · key the point the handle sits on · tell */
function slideQ(o, pcs, plane, V, key, go){
  const mv = st => pcs.map(pc => Object.assign({}, pc, { p:t => { const q = pc.p(t); return [q[0] + st.b, q[1] + st.c]; } }, pc.fx ? { fx:x => pc.fx(x - st.b) + st.c, p:x => [x, pc.fx(x - st.b) + st.c], a:pc.a + st.b, b:pc.b + st.b, at:pc.at && pc.at.map(x => x + st.b) } : {}));
  const colr = { "":FCOL.g, ok:FCOL.ok, bad:FCOL.bad, ans:FCOL.ok }, pxs = (st, X, Y, g) => { let d = 1e9; mv(st).forEach(pc => runsOf({ x0:plane.win[0], x1:plane.win[1], y0:plane.win[2], y1:plane.win[3] }, pc).forEach(r => r.P.forEach((p, i) => { if(!i) return; const a = [g.X(r.P[i - 1][0]), g.Y(r.P[i - 1][1])], b = [g.X(p[0]), g.Y(p[1])], w = [b[0] - a[0], b[1] - a[1]], L = w[0] * w[0] + w[1] * w[1], t = L ? clamp(((X - a[0]) * w[0] + (Y - a[1]) * w[1]) / L, 0, 1) : 0; d = Math.min(d, Math.hypot(X - a[0] - t * w[0], Y - a[1] - t * w[1])); }))); return d; };
  return PADQ(o, { plane, lay:[{ pcs, c:FCOL.f, sw:2.8, dash:"7 5", go:false, ends:false }], st:{ b:0, c:0 }, ans:Object.assign({ b:0, c:0 }, V),
    hs:[{ name:"The purple graph", at:st => [key[0] + st.b, key[1] + st.c], dir:go, near:pxs, put:(st, x, y) => { if(go !== "y") st.b = snapQ(x - key[0], 1, plane.win[0] - key[0], plane.win[1] - key[0]); if(go !== "x") st.c = snapQ(y - key[1], 1, plane.win[2] - key[1], plane.win[3] - key[1]); return st; }, say:st => slideW(st) }],
    /* before it is moved it lies on the first graph: a wide band, so that both can be seen */
    draw:(st, g, how) => st.b || st.c || how ? pcsS(g, plane.win, mv(st), { c:colr[how], sw:how === "ans" ? 3 : 3.6, dash:how === "ans" ? "7 6" : null }) : `<g opacity=".42">${pcsS(g, plane.win, mv(st), { c:FCOL.g, sw:9, ends:false, go:false })}</g>` + pcsS(g, plane.win, pcs, { c:FCOL.f, sw:2.8, dash:"7 5", go:false, ends:false }), tell:st => st.b || st.c ? `You have moved it ${slideW(st)}.` : "Drag the purple graph.",
    chk:o.chk || (st => st.b === (V.b || 0) && st.c === (V.c || 0)) });
}
const slideW = st => { const w = []; if(st.b) w.push(`${Math.abs(st.b)} ${st.b > 0 ? "right" : "left"}`); if(st.c) w.push(`${Math.abs(st.c)} ${st.c > 0 ? "up" : "down"}`); return w.length ? w.join(" and ") : "nowhere"; };

/* ---------- a set of numbers, set on the side of the graph: the domain along the bottom, or the range up the side ----------
   way "x" the domain, "y" the range · ans { lo, hi, a, b } with a, b "c" included, "o" not included, "g" it goes on for ever */
function setQ(o, plane, lay, way, ans){
  const [x0, x1, y0, y1] = plane.win, X = way === "x", lo0 = X ? x0 : y0, hi0 = X ? x1 : y1, m = (lo0 + hi0) / 2, mid = Math.round(m), st = { lo:[mid - 1, mid - 2].find(v => ans.a === "g" || v !== ans.lo), hi:[mid + 1, mid + 2].find(v => ans.b === "g" || v !== ans.hi), a:null, b:null }, stp = plane.snapS || 1, c = X ? FCOL.in : FCOL.out, nm = X ? ["Left end", "Right end"] : ["Bottom end", "Top end"], V = X ? "x" : "y";
  const at = (v, g) => X ? [g.X(v), g.Y(y0)] : [g.X(x0), g.Y(v)], lg = X ? "left" : "down", hg = X ? "right" : "up";
  const wr = s => s.a === "g" && s.b === "g" ? `all real ${LV(V)}` : s.a === "g" ? EQ0(`${LV(V)} ${s.b === "c" ? "≤" : s.b === "o" ? "&lt;" : "?"} ${nv(s.hi)}`) : s.b === "g" ? EQ0(`${LV(V)} ${s.a === "c" ? "≥" : s.a === "o" ? "&gt;" : "?"} ${nv(s.lo)}`) : EQ0(`${nv(s.lo)} ${s.a === "c" ? "≤" : s.a === "o" ? "&lt;" : "?"} ${LV(V)} ${s.b === "c" ? "≤" : s.b === "o" ? "&lt;" : "?"} ${nv(s.hi)}`);
  return PADQ(o, { plane, lay, st, ans, snap:stp,
    hs:[{ k:"lo", i:0 }, { k:"hi", i:1 }].map(z => ({ name:nm[z.i], dir:way, c, step:[stp, stp], at:s => X ? [s[z.k], y0] : [x0, s[z.k]], say:s => nv(s[z.k]), put:(s, x, y) => { const v = snapQ(X ? x : y, stp, lo0, hi0); if(z.i ? v > s.lo : v < s.hi) s[z.k] = v; if(s[z.i ? "b" : "a"] === "g") s[z.i ? "b" : "a"] = null; return s; } })),
    draw:(s, g, how) => { const k = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : c, P = at(s.a === "g" ? lo0 : s.lo, g), Q = at(s.b === "g" ? hi0 : s.hi, g), n = how === "ans" ? 9 : 0, S = p => X ? [p[0], p[1] + n] : [p[0] - n, p[1]], p = S(P), q = S(Q); let h = `<path d="M${f1q(p[0])} ${f1q(p[1])}L${f1q(q[0])} ${f1q(q[1])}" stroke="${k}" stroke-width="7" stroke-opacity="${how === "ans" ? .85 : .55}" stroke-linecap="butt"/>`;
      if(how !== "ans") [["a", s.lo], ["b", s.hi]].forEach(([w, v]) => { if(s[w] === "g") return; const z = at(v, g); h += `<path d="M${f1q(z[0])} ${f1q(z[1])}${X ? `V${f1q(g.Y(y1))}` : `H${f1q(g.X(x1))}`}" stroke="${k}" stroke-width="1.6" stroke-dasharray="4 5" opacity=".75"/>`; });
      [["a", p, q], ["b", q, p]].forEach(([w, e, o2]) => { if(s[w] === "g") h += headQ(o2, X ? [e[0] + (w === "a" ? -4 : 4), e[1]] : [e[0], e[1] + (w === "a" ? 4 : -4)], k, 15); else if(how) h += endQ(e[0], e[1], s[w] === "o" ? "o" : "c", k, 7); }); return h; },
    btns:s => [{ lab:nm[0], k:"a" }, { lab:nm[1], k:"b" }].map((z, i) => ({ lab:z.lab, k:z.k, opts:[["c", `● ${i ? nv(s.hi) : nv(s.lo)} is in`], ["o", `○ ${i ? nv(s.hi) : nv(s.lo)} is out`], ["g", `${X ? i ? "→" : "←" : i ? "↑" : "↓"} it goes on`]] })),
    need:s => s.a && s.b ? "" : `Choose what happens at ${!s.a && !s.b ? "each end" : `the ${(s.a ? nm[1] : nm[0]).toLowerCase()}`}: in, out, or it goes on.`, tell:s => s.a && s.b ? `${X ? "Domain" : "Range"}: ${wr(s)}` : "Drag the two ends. Then choose what happens at each end.",
    chk:s => { const A = ["a", "b"].every(w => s[w] === ans[w]), B = (ans.a === "g" || s.a !== "g" && near0(s.lo, ans.lo)) && (ans.b === "g" || s.b !== "g" && near0(s.hi, ans.hi)); if(A && B) return true; if(o.also){ const m2 = o.also(s); if(m2) return m2; }
      if(B && !A){ const w = s.a !== ans.a ? "a" : "b", v = w === "a" ? ans.lo : ans.hi, n2 = w === "a" ? nm[0] : nm[1]; return ans[w] === "g" ? `The graph has an arrow there: it goes on for ever ${w === "a" ? lg : hg}.` : s[w] === "g" ? `The graph stops at ${nv(v)}. It doesn’t go on.` : `The numbers are right. Look at the ${n2.toLowerCase()} again: is ${nv(v)} ${X ? "used" : "reached"}?`; }
      const w = !(ans.a === "g" ? s.a === "g" : near0(s.lo, ans.lo) && s.a !== "g") ? 0 : 1; return `Look again at the ${nm[w].toLowerCase()}: how far ${w ? hg : lg} does the graph go?`; } });
}
const setState = v => ({ lo:v.lo === -INFQ ? 0 : v.lo, hi:v.hi === INFQ ? 0 : v.hi, a:v.lo === -INFQ ? "g" : v.lc ? "c" : "o", b:v.hi === INFQ ? "g" : v.hc ? "c" : "o" });

/* ---------- a region to draw: its edge, solid or dashed, and the side to shade ---------- */
/* o.fixed: the edge is there already (Sweet) */
function regionQ(o, q, win, fixed){
  const plane = PLQ(win), [x0, x1, y0, y1] = win, up = q.b !== 0, big = q.s === ">" || q.s === "≥", hiA = up ? big === q.b > 0 : big === q.a > 0, E2 = twoOnQ(q, win), S0 = E2.some(p => p[0] === 0 && p[1] === 2) || E2.some(p => p[0] === 4 && p[1] === 2) ? [[0, 3], [3, 3]] : [[0, 2], [4, 2]], st = { A:fixed ? E2[0] : S0[0], B:fixed ? E2[1] : S0[1], d:null, s:null };
  const L = s => { const [a, b] = [s.A, s.B]; if(near0(a[0], b[0])) return { v:true, k:a[0] }; const m = (b[1] - a[1]) / (b[0] - a[0]); return { m, k:a[1] - m * a[0] }; }, iq = s => { const l = L(s), z = (s.s === "hi" ? s.d === "d" ? ">" : "≥" : s.d === "d" ? "<" : "≤"); return l.v ? { a:1, b:0, c:l.k, s:z } : { a:-l.m, b:1, c:l.k, s:z }; };
  const ans = { A:E2[0], B:E2[1], d:openS(q.s) ? "d" : "s", s:hiA ? "hi" : "lo" }, onE = s => [s.A, s.B].every(p => near0(q.a * p[0] + q.b * p[1], q.c));
  return PADQ(o, { plane, st, ans,
    hs:fixed ? [] : ["A", "B"].map((k, i) => ({ name:i ? "Point 2 on the edge" : "Point 1 on the edge", dir:"xy", at:s => s[k], put:(s, x, y) => { const p = [snapQ(x, 1, x0, x1), snapQ(y, 1, y0, y1)]; if(eqPt(p, s[i ? "A" : "B"])) return null; s[k] = p; return s; } })),
    draw:(s, g, how) => { const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : s.d ? FCOL.f : "#94a3b8", z = iq(s);   /* grey until it is solid or dashed */ return (s.s ? layS(g, win, { reg:[z], a:how === "ans" ? .12 : .24, c:how === "bad" ? "#f87171" : FCOL.reg }) : "") + layS(g, win, { edge:z, c, dash:s.d === "d", sw:s.d ? 3.4 : 5 }); },
    tap:(s, x, y) => { const l = L(s), v = l.v ? x - l.k : y - l.m * x - l.k; if(Math.abs(v) < .12) return null; s.s = v > 0 ? "hi" : "lo"; return s; },
    btns:s => [{ lab:"The edge", k:"d", opts:[["s", '<i class="eg"></i>Solid'], ["d", '<i class="eg da"></i>Dashed']] }, { lab:"Shade", k:"s", opts:L(s).v ? [["lo", "Left"], ["hi", "Right"]] : [["lo", "Below"], ["hi", "Above"]] }],
    need:s => s.d && s.s ? "" : !s.d ? "Is the edge solid or dashed?" : "Now shade a side: click it, or use a button.", tell:s => s.d && s.s ? "You can still change any part." : fixed ? "Choose the edge, then click the side to shade." : "Drag two points to make the edge. Then choose it, and click a side.",
    chk:s => { const e = onE(s), d = s.d === ans.d, sd = s.s === ans.s; if(e && d && sd) return true; const w = []; if(!e){ const p = [s.A, s.B].find(z => !near0(q.a * z[0] + q.b * z[1], q.c)); return `Check the edge: at ${PTH(p)}, the two sides are not equal.`; } if(!d) w.push(openS(q.s) ? `The sign is ${sgQ(q.s)}, so points on the edge are not in it: dashed.` : `The sign is ${sgQ(q.s)}, so points on the edge are in it: solid.`); if(!sd) w.push("The edge is right. Test a point to choose the side."); return w[0]; } });
}
const sgQ = s => s === "<" ? "&lt;" : s === ">" ? "&gt;" : s, cmpQ = (q, p) => { const d = q.a * p[0] + q.b * p[1] - q.c; return near0(d, 0) ? q.s === "≤" || q.s === "≥" : (d > 0) === (q.s === ">" || q.s === "≥"); };
/* a whole-number point that is easy to test: (0, 0) if it isn't on the edge */
const tpQ = (q, win) => near0(q.c, 0) ? [[1, 0], [0, 1], [1, 1], [2, 0]].find(p => !near0(q.a * p[0] + q.b * p[1], 0)) : [0, 0];
/* two points on the edge that are on the grid, a good way apart */
function twoOnQ(q, win){
  const [x0, x1, y0, y1] = win, P = []; for(let x = x0; x <= x1; x++) for(let y = y0; y <= y1; y++) if(near0(q.a * x + q.b * y, q.c)) P.push([x, y]); const ax = P.filter(p => !p[0] || !p[1]); if(ax.length > 1 && !eqPt(ax[0], ax[1])) return [ax[0], ax[ax.length - 1]]; if(P.length < 2) return P; let best = null; P.forEach((a, i) => P.slice(i + 1).forEach(b => { const d = Math.hypot(a[0] - b[0], a[1] - b[1]), s = Math.abs(d - 4.5) + .1 * (Math.hypot(...a) + Math.hypot(...b)); if(!best || s < best[0]) best = [s, a, b]; })); return [best[1], best[2]];
}

/* ---------- a vertical line to drag, and yes or no ---------- */
/* ys(x) every y-value there · bad: an x that has more than one, or null when it is a function */
function vlineQ(o, plane, lay, ys, bad, stp){
  const [x0, x1, y0, y1] = plane.win, d = stp || 1;
  return PADQ(o, { plane, lay, st:{ x:x0, f:null }, ans:bad == null ? { x:x0, f:"y" } : { x:bad, f:"n" },
    hs:[{ name:"The vertical line", dir:"x", c:FCOL.pink, step:[d, d], at:s => [s.x, y0], put:(s, x) => { s.x = snapQ(x, d, x0, x1); return s; }, near:(s, X, Y, g) => Math.abs(X - g.X(s.x)), say:s => `x = ${nv(s.x)}` }],
    draw:(s, g, how) => { if(how === "ans" && bad == null) return ""; const c = how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.pink, Y = ys(s.x); return `<path d="M${f1q(g.X(s.x))} ${f1q(g.Y(y0))}V${f1q(g.Y(y1))}" stroke="${c}" stroke-width="2.8"${how === "ans" ? ' stroke-dasharray="7 6"' : ""}/>` + (how && Y !== "all" ? Y.map(y => endQ(g.X(s.x), g.Y(y), "c", c, 6)).join("") : ""); },
    btns:() => [{ lab:`Is ${Y_} a function of ${X_}?`, k:"f", opts:[["y", "Yes"], ["n", "No: the line shows why"]] }], need:s => s.f ? "" : `Is ${Y_} a function of ${X_}? Choose yes or no.`, tell:s => `The line is at ${EQ0(`${X_} = ${nv(s.x)}`)}.`,
    chk:s => { const Y = ys(s.x), n = Y === "all" ? 9 : Y.length; if(bad == null) return s.f === "y" ? true : n > 1 ? "Look again at the circles there. An open circle is not on the graph." : `At ${EQ0(`${X_} = ${nv(s.x)}`)} the line meets the graph ${n ? "only once" : "nowhere"}. Is there a place where it meets it twice?`;
      if(s.f === "y") return "Slide the line all the way across. Does it ever meet the graph more than once?"; return n > 1 ? true : { nudge:`It isn’t a function. Now put the line in a place that shows why: here it meets the graph ${n ? "only once" : "nowhere"}.` }; } });
}

/* ---------- arrows from one set to another ---------- */
/* A, B the things in the two sets · la, lb their names · ar the arrows that are there at the start (fix: they stay) · chk(ar) → true, a message or { nudge } · ans a right one */
const ARRQ = (o, spec) => itemOf(o, stepOf(o.cat, "arr", Object.assign({ ar:(spec.start || []).map(a => a.slice()), sel:null, why:o.why }, spec)));
const arrGeo = s => { const n = Math.max(s.A.length, s.B.length), rh = 44, H = n * rh + 40, W = 380, y = (k, i) => 34 + rh / 2 + (n - k) * rh / 2 + i * rh, w = L => clamp(Math.max(...L.map(t => plainT(t).length)) * 10 + 26, 54, 124), wa = w(s.A), wb = w(s.B); return { W, H, wa, wb, a:i => [16 + wa, y(s.A.length, i)], b:j => [W - 16 - wb, y(s.B.length, j)], xa:16, xb:W - 16 - wb }; };
function arrLine(p, q, c, sw, cls, x){ const d = [q[0] - p[0], q[1] - p[1]], m = Math.hypot(...d) || 1, e = [q[0] - d[0] / m * 5, q[1] - d[1] / m * 5]; return `<g${x || ""} class="${cls || ""}"><path d="M${f1q(p[0])} ${f1q(p[1])}L${f1q(e[0])} ${f1q(e[1])}" stroke="transparent" stroke-width="16"/><path d="M${f1q(p[0])} ${f1q(p[1])}L${f1q(e[0] - d[0] / m * 6)} ${f1q(e[1] - d[1] / m * 6)}" stroke="${c}" stroke-width="${sw || 3}"/>${headQ(p, e, c, 12)}</g>`; }
function arrInner(s, pre){
  const g = arrGeo(s), done = isDone(s), bad = s.first !== null && !s.last, c = s.last ? FCOL.ok : bad ? FCOL.bad : FCOL.g; let h = "";
  if(done && !s.last && s.ans) s.ans.filter(a => !s.ar.some(b => a[0] === b[0] && a[1] === b[1])).forEach(a => { h += arrLine(g.a(a[0]), g.b(a[1]), FCOL.ok, 3); });
  s.ar.forEach((a, i) => { const fix = (s.start || []).some(b => s.fix && a[0] === b[0] && a[1] === b[1]), ok = done && !s.last && s.ans && s.ans.some(b => a[0] === b[0] && a[1] === b[1]); h += arrLine(g.a(a[0]), g.b(a[1]), fix ? FCOL.f : ok ? FCOL.ok : c, 3.2, fix || done ? "" : "arL", fix || done ? "" : ` data-ar="${i}"`); });
  return h + (pre || "");
}
function arrNodes(s){
  const g = arrGeo(s), done = isDone(s); let h = "";
  const node = (t, x, y, w, k, i) => `<g class="arN${s.sel && s.sel[0] === k && s.sel[1] === i ? " on" : ""}" ${done ? "" : `tabindex="0" role="button" aria-label="${esc(`${k === "A" ? s.la : s.lb}: ${plainT(t)}`)}" `}data-n="${k}${i}"><rect x="${x}" y="${f1q(y - 17)}" width="${w}" height="34" rx="11"/><text x="${x + w / 2}" y="${f1q(y + 5.5)}" text-anchor="middle" font-size="16">${plainT(t)}</text></g>`;
  h += `<text class="ui" x="${g.xa + g.wa / 2}" y="22" text-anchor="middle" font-size="13.5" fill="${FCOL.in}">${s.la}</text><text class="ui" x="${g.xb + g.wb / 2}" y="22" text-anchor="middle" font-size="13.5" fill="${FCOL.out}">${s.lb}</text>`;
  h += s.A.map((t, i) => node(t, g.xa, g.a(i)[1], g.wa, "A", i)).join("") + s.B.map((t, j) => node(t, g.xb, g.b(j)[1], g.wb, "B", j)).join(""); return h;
}
const arrMsg = s => s.sel ? `Now click a ${s.sel[0] === "A" ? s.lb : s.la}.`.toLowerCase().replace(/^n/, "N") : s.ar.length > (s.fix ? (s.start || []).length : 0) ? "Click an arrow to rub it out." : `Drag from the left to the right to draw an arrow.`;
function arrHTML(s){ const g = arrGeo(s), done = isDone(s); return `<div class="plotQ ar${done ? " done" : ""}"><svg class="pcPic plnS arrS" id="arS" viewBox="0 0 ${g.W} ${g.H}" role="group" aria-label="Two sets. Choose something on the left, then something on the right, to draw an arrow."><g id="arG">${arrInner(s)}</g><g id="arB">${arrNodes(s)}</g></svg>` + (done ? "" : `<div class="plotF"><span id="plotM">${arrMsg(s)}</span><button type="button" class="plotX" id="plotX">Start again</button></div>`) + `</div>`; }
function bindArr(s){
  const svg = $("arS"), g = arrGeo(s); let dr = null;
  const redraw = (pre, f) => { $("arG").innerHTML = arrInner(s, pre); svg.querySelectorAll("[data-n]").forEach(e => e.classList.toggle("on", !!s.sel && e.dataset.n === s.sel[0] + s.sel[1])); $("plotM").innerHTML = arrMsg(s); if(f){ const e = svg.querySelector(`[data-n="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  const px = e => { const r = svg.getBoundingClientRect(), z = Math.min(r.width / g.W, r.height / g.H); return [(e.clientX - r.left - (r.width - g.W * z) / 2) / z, (e.clientY - r.top - (r.height - g.H * z) / 2) / z]; };
  const nodeAt = (X, Y) => { for(let i = 0; i < s.A.length; i++) if(Math.abs(Y - g.a(i)[1]) < 21 && X < g.a(i)[0] + 34) return ["A", i]; for(let j = 0; j < s.B.length; j++) if(Math.abs(Y - g.b(j)[1]) < 21 && X > g.b(j)[0] - 34) return ["B", j]; return null; };
  const isFix = a => s.fix && (s.start || []).some(b => a[0] === b[0] && a[1] === b[1]);
  const add = (i, j) => { const k = s.ar.findIndex(a => a[0] === i && a[1] === j); if(k < 0) s.ar.push([i, j]); else if(!isFix(s.ar[k])) s.ar.splice(k, 1); };
  const press = n => { if(s.sel && s.sel[0] !== n[0]){ const i = n[0] === "A" ? n[1] : s.sel[1], j = n[0] === "B" ? n[1] : s.sel[1]; add(i, j); s.sel = null; } else s.sel = s.sel && s.sel[1] === n[1] ? null : n; };
  svg.addEventListener("pointerdown", e => { const [X, Y] = px(e), n = nodeAt(X, Y); if(!n){ dr = { X, Y, hit:e.target.closest && e.target.closest("[data-ar]") }; return; } e.preventDefault(); dr = { n, X, Y, far:false }; try{ svg.setPointerCapture(e.pointerId); } catch(z){} });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && nodeAt(...px(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("pointermove", e => { if(!dr || !dr.n) return; const [X, Y] = px(e); if(Math.hypot(X - dr.X, Y - dr.Y) > 8) dr.far = true; if(!dr.far) return; const p = dr.n[0] === "A" ? g.a(dr.n[1]) : g.b(dr.n[1]), L = dr.n[0] === "A"; redraw(L ? arrLine(p, [X, Y], "#a78bfa", 3) : arrLine([X, Y], p, "#a78bfa", 3)); });
  svg.addEventListener("pointerup", e => { const d = dr; dr = null; if(!d) return; const [X, Y] = px(e); if(!d.n){ if(d.hit && Math.hypot(X - d.X, Y - d.Y) < 9){ s.ar.splice(+d.hit.dataset.ar, 1); s.sel = null; redraw(); } return; } const n = nodeAt(X, Y); if(d.far){ if(n && n[0] !== d.n[0]) add(n[0] === "A" ? n[1] : d.n[1], n[0] === "B" ? n[1] : d.n[1]); s.sel = null; } else press(d.n); redraw("", d.n.join("")); });
  svg.addEventListener("pointercancel", () => { dr = null; redraw(); });
  svg.addEventListener("keydown", e => { const n = e.target.closest && e.target.closest("[data-n]"); if(!n || e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); const id = n.dataset.n; press([id[0], +id.slice(1)]); redraw("", id); });
  $("plotX").addEventListener("click", () => { s.ar = (s.start || []).map(a => a.slice()); s.sel = null; redraw(); });
}
function markArr(it, s){
  if(!s.ar.length || s.fix && s.ar.length === (s.start || []).length && !s.same) return { invalid:"Draw an arrow first." };
  const c = s.chk(s.ar); if(c && c.nudge) return { nudge:c.nudge };
  return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
}

/* ---------- a rule to type (y = …), or an inequality ---------- */
const RULEQ = (o, s, slips) => itemOf(o, stepOf(o.cat, "eqn", { kind:"rule", R:s, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "", keys:o.keys || ["²", "−", "(", ")"] }));
const IQQ = (o, q, slips) => itemOf(o, stepOf(o.cat, "eqn", { kind:"iq", R:q, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "", keys:o.keys || ["<", "≤", "≥", ">"] }));
const KEYW = { "²":["squared", `<i class="lv">x</i>²`], "−":["minus", "−"], "½":["a half", "½"], "√":["square root", "√"], "|":["absolute value", "|"], "(":["open bracket", "("], ")":["close bracket", ")"], "<":["less than", "&lt;"], ">":["greater than", "&gt;"], "≤":["less than or equal to", "≤"], "≥":["greater than or equal to", "≥"], "ˣ":["to the power of x", "<sup>x</sup>"] };
const RLIKE = `Type a rule, like ${NW("y = 2x + 1")} or ${NW("y = (x − 3)²")}.`;
function readRuleQ(raw){
  let t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; t = t.replace(/ˣ/g, "^x"); const m = /^\s*(?:[a-z]\s*\(\s*x\s*\)|y)\s*=\s*/i; if(/=/.test(t) && !m.test(t)){ const p = t.split("="); if(p.length === 2 && /^\s*y\s*$/i.test(p[1])) t = p[0]; else return { err:`Start with ${NW("y =")}` }; } t = t.replace(m, "").trim(); if(!t) return { err:RLIKE }; if(/=/.test(t)) return { err:RLIKE }; if(/[<>≤≥]/.test(t)) return { err:"This one is a rule: it needs an equals sign." };
  try{ const a = GRM.parseExpr(GRM.lex(GRM.norm(t))), L = [...GRM.letters(a)]; if(L.includes("y")) return { err:`${NW("y =")}, then only ${X_} and numbers.` }; if(L.some(l => l !== "x")) return { err:`Use only ${X_} and numbers.` }; const f = GRM.fnOf(a, {}); return { f:x => { const v = f(x, 0); return isFinite(v) ? v : NaN; }, h:exH(a) }; } catch(e){ return { err:e && e.message ? e.message : RLIKE }; }
}
const SMP = [-7.3, -4, -3.1, -2, -1.4, -.6, 0, .35, 1, 1.7, 2, 2.9, 4, 5.2, 7, 8.8], sameFn = (f, g) => SMP.every(x => { const a = f(x), b = g(x); return isFinite(a) !== isFinite(b) ? false : !isFinite(a) || Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)); });
const readEq = (s, v) => s.kind === "iq" ? WD.readIq(String(v).replace(/=</g, "<=").replace(/=>/g, ">=")) : readRuleQ(v);
const eqnSay = s => { if(empty(s.vals[0])) return ""; const r = readEq(s, s.vals[0]); return r.err || r.Q ? "" : `That reads ${s.kind === "iq" ? WD.iqH(r.q) : YF(r.h)}`; };
const eqnKeys = s => `<div class="eqKeys"><span class="ekB">${s.keys.map(k => `<button type="button" class="ek" data-ek="${esc(k)}" aria-label="${KEYW[k][0]}" title="${KEYW[k][0]}"><span>${KEYW[k][1]}</span></button>`).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${eqnSay(s)}</span></div><div class="typeHint">${s.kind === "iq" ? `Any way round. You can type ${NW("&lt;=")} for ≤.` : `Any way round. Type ${NW("x^2")} for ${NW("x²")}${s.keys.includes("√") ? `, and ${NW("sqrt(x)")} for √` : ""}${s.keys.includes("|") ? `, and ${NW("|x|")} with the | key` : ""}.`}</div>`;
function tidyEqn(inp, s){
  const v = inp.value, p = inp.selectionStart, f = t => (s.kind === "iq" ? t.replace(/<=|=</g, "≤").replace(/>=|=>/g, "≥") : t.replace(/\^2(?!\d)/g, "²").replace(/sqrt/gi, "√")).replace(/-/g, "−"), n = f(v);
  if(n !== v){ const c = f(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(c, c); } catch(e){} } const e = $("ekS"); s.vals[0] = inp.value; if(e) e.innerHTML = eqnSay(s);
}
function bindEqn(s){
  const card = $("qCard"), inp = card.querySelector('input[data-v="0"]');
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => { const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd; inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyEqn(inp, s); inp.classList.remove("right", "wrong"); }); });
}
function markEqn(it, s){
  if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty };
  const r = readEq(s, s.vals[0]); if(r.err) return { invalid:r.err };
  if(s.kind === "iq"){
    if(r.Q) return { invalid:"One inequality is enough here." }; if(WD.sameQ(s.R, r.q)) return { ok:true, marks:[true] };
    const sl = s.slips.find(([q]) => WD.sameQ(q, r.q)); let msg = sl ? sl[1] : ""; if(!msg){ const T = "<≤≥>"; for(const t of T){ if(WD.sameQ(Object.assign({}, s.R, { s:t }), r.q)){ const o1 = openS(t) !== openS(s.R.s), turn = (t === "<" || t === "≤") !== (s.R.s === "<" || s.R.s === "≤"); msg = turn ? "The edge is right, but that is the other side of it. Test a point." : "The edge and the side are right. Is the edge itself included?"; break; } } }
    return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
  }
  const f = RU(s.R).f; if(sameFn(f, r.f)) return { ok:true, marks:[true] };
  const sl = s.slips.find(([z]) => sameFn(RU(z).f, r.f)), msg = sl ? sl[1] : ""; return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}
