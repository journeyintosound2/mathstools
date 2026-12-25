/* =====================================================================
   FIVE MORE KINDS OF ANSWER
     poly   a polynomial to type: a term, multiplied out, or as a product.
            Marked by what it is worth; the form it was asked for is a nudge
     list   zeroes or solutions, typed as a list: −2, 1, 3
     grid   an area grid to fill in: multiply (the cells and the answer), or
            divide (the top, the cells and what is left over). From Medium
            the same division can be set out as long division instead
     strip  a row of signs under the factors: + or − in each part
     sk     a sketch, by choosing: the zeroes, how it meets the axis at each,
            and the two ends. Three marks, a mark for each
   ===================================================================== */
const KEYW = { "x":["x", `<i class="lv">x</i>`], "²":["squared", `<i class="lv">x</i>²`, "x²"], "³":["cubed", `<i class="lv">x</i>³`, "x³"], "⁴":["to the power of 4", `<i class="lv">x</i>⁴`, "x⁴"], "^2":["bracket squared", "( )²", "²"], "^3":["bracket cubed", "( )³", "³"], "−":["minus", "−"], "+":["plus", "+"], "(":["open bracket", "("], ")":["close bracket", ")"], "√":["square root", `<span class="rtK">√</span>`], ",":["comma", ","], "½":["a half", "½"] };
const keysHTML = s => s.keys.length ? `<div class="eqKeys"><span class="ekB">${s.keys.map(k => `<button type="button" class="ek" data-ek="${esc(KEYW[k][2] || k)}" aria-label="${KEYW[k][0]}" title="${KEYW[k][0]}"><span>${KEYW[k][1]}</span></button>`).join("")}</span><span class="ekS" id="ekS" aria-live="polite">${saysHTML(s)}</span></div>` : "";
/* ^2 becomes ², a keyboard's hyphen becomes a minus */
const tidyT = t => t.replace(/\^([2-6])(?!\d)/g, (m, d) => "⁰¹²³⁴⁵⁶"[d]).replace(/sqrt/gi, "√").replace(/-/g, "−");
function bindKeys(s){
  const card = $("qCard");
  card.querySelectorAll("[data-ek]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => {
    const inp = lastInput && card.contains(lastInput) && !lastInput.readOnly ? lastInput : card.querySelector("input[data-v]:not([readonly])"); if(!inp) return; const k = b.dataset.ek, v = inp.value, a = inp.selectionStart == null ? v.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    inp.value = v.slice(0, a) + k + v.slice(z); inp.focus({ preventScroll:true }); try{ inp.setSelectionRange(a + k.length, a + k.length); } catch(e){} tidyIn(inp, s); inp.classList.remove("right", "wrong"); }); });
}
function tidyIn(inp, s){ const v = inp.value, p = inp.selectionStart, n = tidyT(v); if(n !== v){ const c = tidyT(v.slice(0, p)).length; inp.value = n; try{ inp.setSelectionRange(c, c); } catch(e){} } s.vals[+inp.dataset.v] = inp.value; const e = $("ekS"); if(e) e.innerHTML = saysHTML(s); }

/* ---------- a polynomial to type ---------- */
/* want: its coefficients · form: "exp" multiplied out · "fac" as a product · "term" one term · "any" · slips [[coefficients, message]] · chk(r): a polynomial of the student's own (true, a message or { nudge }) */
const POLYQ = (o, want, spec) => itemOf(o, stepOf(o.cat, "poly", Object.assign({ want, form:"exp", slips:[], vals:[""], why:o.why, lab:"", keys:keysFor(want, spec) }, spec || {})));
const keysFor = (want, z) => { const f = z && z.form, d = want ? degP(want) : 3; return f === "fac" ? ["x", "(", ")", "−", "^2"].concat(d > 2 ? ["^3"] : []) : ["²"].concat(d > 2 ? ["³"] : [], d > 3 ? ["⁴"] : [], ["−"]); };
const PLIKE = `Type a polynomial, like ${NW("x² − 3x + 2")}.`;
function readPolyQ(raw){
  let t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; t = t.replace(/^\s*(?:[PQDRSV]\s*\(\s*x\s*\)|y|[PQDR])\s*=\s*/i, "").trim(); if(!t) return { err:PLIKE }; if(/=/.test(t)) return { err:"Leave out the equals sign." };
  let a; try{ a = GRM.parseExpr(GRM.lex(GRM.norm(t))); } catch(e){ return { err:e && e.message ? e.message : PLIKE }; }
  if([...GRM.letters(a)].some(l => l !== "x")) return { err:`Use only ${X_} and numbers.` }; const c = polyOf(a); if(!c) return { err:`That isn’t a polynomial. ${PLIKE}` }; return { a, c:trimP(c), h:exH(fixPi(a)) };
}
/* what was typed, a term at a time or a factor at a time */
const isExpd = a => { const L = sumOf(a, 1, []).map(z => polyOf(z[1])), n = L.map(p => p ? terms(p).map(t => t[1]) : [0, 0]); if(n.some(z => z.length > 1)) return false; const f = n.flat(); return new Set(f).size === f.length; };
function facsOf(a){ switch(a[0]){ case "()": return facsOf(a[1]); case "neg": return [[-1]].concat(facsOf(a[1])); case "*": return facsOf(a[1]).concat(facsOf(a[2])); case "^": { const n = numOf(a[2]), f = facsOf(a[1]); return Array(Math.max(1, Math.round(n || 1))).fill(f).flat(); } } return [trimP(polyOf(a))]; }
const markPolyF = (s, raw) => {
  if(empty(raw)) return { invalid:PARSE_MSG.empty }; const r = readPolyQ(raw); if(r.err) return { invalid:r.err };
  if(s.chk){ const c = s.chk(r); return c === true ? { ok:true } : c && c.nudge ? { nudge:c.nudge } : { ok:false, why:c || "" }; }
  if(sameP(r.c, s.want)){
    if(s.form === "exp" && !isExpd(r.a)) return { nudge:"That is equal to it. Now multiply it out and collect the like terms." };
    if(s.form === "term" && !isExpd(r.a)) return { nudge:"That is equal to it. Now write it as one term." };
    if(s.form === "fac"){ const f = facsOf(r.a).filter(c => degP(c) > 0); if(f.length < 2) return { nudge:"That is equal to it, but it isn’t a product yet." }; const b = f.find(c => degP(c) > 1 && ratZ(c).length); if(b) return { nudge:`That is equal to it. But ${brS(b)} can be factorised again.` }; }
    return { ok:true };
  }
  const sl = (s.slips || []).find(([c]) => sameP(c, r.c)); if(sl) return { ok:false, why:sl[1] };
  if(s.form !== "term" && sameP(r.c, s.want.map(v => -v))) return { ok:false, why:"Every sign is the opposite of what it should be." };
  if(s.form === "exp" && degP(s.want) > 0){ const D = powsOf(Math.max(degP(s.want), degP(r.c))).filter(n => Math.abs(cfAt(s.want, n) - cfAt(r.c, n)) > 1e-6); if(D.length === 1) return { ok:false, why:`Only one part is wrong: look at the ${D[0] ? EQ0(powH(D[0])) : "constant"} term again.` }; }
  return { ok:false };
};
function markPoly(it, s){ const r = markPolyF(s, s.vals[0]); if(r.invalid || r.nudge) return r; return r.ok ? { ok:true, marks:[true] } : { ok:false, marks:[false], fix:`${r.why ? r.why + " " : ""}${s.why()}` }; }

/* ---------- a list of numbers ---------- */
const LISTQ = (o, want, spec) => itemOf(o, stepOf(o.cat, "list", Object.assign({ want:uniqN(want), slips:[], vals:[""], why:o.why, lab:"", keys:["−", ","], one:"zero", many:"zeroes" }, spec || {})));
function readList(raw){
  let t = String(raw == null ? "" : raw).trim(); if(!t) return { err:PARSE_MSG.empty }; t = t.replace(/[–—-]/g, "−").replace(/\b(?:x|zeroes|zeros|roots)\s*=?\s*(?=[−±\d½⅓⅔¼¾√(.])/gi, " ").replace(/\s*(?:,|;|\band\b|\bor\b|&)\s*/gi, ",").replace(/,+/g, ",").replace(/^,|,$/g, ""); const L = [];
  for(const p0 of t.split(",")){ const p = p0.trim(); if(!p) continue; for(const q of /±/.test(p) ? [p.replace("±", "+").replace(/^\+/, ""), p.replace("±", "−")] : [p]){ const n = readNum(q); let v = n.err ? null : n.x; if(v == null){ if(/\d\s+[−]?\d/.test(q)) return { err:`Put a comma between them, like ${NW("−2, 1, 3")}.` }; try{ const a = GRM.parseExpr(GRM.lex(GRM.norm(q))); if([...GRM.letters(a)].length) return { err:"Type only numbers." }; v = numOf(a); } catch(e){ v = null; } } if(v == null || !isFinite(v)) return { err:`Type the numbers with commas between them, like ${NW("−2, 1, 3")}.` }; L.push(v); } }
  return L.length ? { L:uniqN(L) } : { err:PARSE_MSG.empty };
}
const sameL = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
function markList(it, s){
  if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty }; const r = readList(s.vals[0]); if(r.err) return { invalid:r.err }; if(sameL(r.L, s.want)) return { ok:true, marks:[true] };
  if(r.L.length === s.want.length && r.L.every((v, i) => Math.abs(v - s.want[i]) < .006)) return { nudge:"One of them has been rounded. Give it exactly, as a fraction or with a √." };
  const sl = s.slips.find(([L]) => sameL(uniqN(L), r.L)); let msg = sl ? sl[1] : "";
  if(!msg){ const ex = r.L.filter(v => !s.want.some(w => Math.abs(v - w) < 1e-6)), ms = s.want.filter(w => !r.L.some(v => Math.abs(v - w) < 1e-6)); msg = !ex.length ? `${r.L.length === 1 ? "That one is" : "Those are"} right, but there ${ms.length === 1 ? "is one more" : `are ${wordN(ms.length)} more`}.` : ex.length === 1 && s.at ? s.at(ex[0]) : ""; }
  return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
}

/* what the box says back */
const saysHTML = s => { if(s.t === "list"){ if(empty(s.vals[0])) return ""; const r = readList(s.vals[0]); return r.err ? "" : `Reads as ${EQ0(r.L.map(v => Math.abs(v * 12 - Math.round(v * 12)) < 1e-9 ? nu(v) : `${v < 0 ? MINUS : ""}${Math.abs(v).toFixed(2)}…`).join(", "))}`; }
  const i = s.t === "poly" ? 0 : s.fin; if(i == null || empty(s.vals[i])) return ""; const r = readPolyQ(s.vals[i]); return r.err ? "" : `Reads as ${EQ0(r.h)}`; };
const typedHTML = (s, box) => { const lock = isDone(s); return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `${keysHTML(s)}<div class="typeHint">${s.hint || (s.t === "list" ? `Put a comma between them, like ${NW("−4, 0, 2")}.` : s.form === "fac" ? `Type a product, like ${NW("(x − 1)(x + 4)")}.` : `Type ${NW("x^2")} for ${NW("x²")}.`)}</div>`); };

/* ---------- a grid to fill in ----------
   fields: { v the coefficient, n the power, k:"cell" | "top" | "left" | "ans" | "prod" | "dif", r, c, given, req, id }. vals: one for each field; a final polynomial to type, if there is one, is the last (s.fin) */
const PFQ = ["#fef3c7", "#dbeafe", "#ede9fe", "#ccfbf1", "#e0f2fe", "#f1f5f9"], PCQ = ["#b45309", "#1d4ed8", "#6d28d9", "#0f766e", "#0369a1", "#334155"];
const stepGrid = (o, z) => { const s = stepOf(o.cat, "grid", Object.assign({ why:o.why }, z)); s.vals = s.fields.map(() => "").concat(s.final ? [""] : []); s.fin = s.final ? s.fields.length : null; return s; };
/* multiply: A down the side, B along the top. o.ans "co": how many of each power · "type": the answer is typed */
function MULQ(o, A, B, spec){
  const a = terms(A), b = terms(B), C = mulP(A, B), fields = []; a.forEach(([u, m], r) => b.forEach(([w, n], c) => fields.push({ v:u * w, n:m + n, k:"cell", r, c, req:true }))); const co = spec.ans === "co"; if(co) terms(C.map((v, i) => v || (i <= degP(C) ? 1e-12 : 0))).length; if(co) powsOf(degP(C)).forEach(n => fields.push({ v:cfAt(C, n), n, k:"ans", req:true }));
  const it = itemOf(o, stepGrid(o, { kind:"mul", A:a, B:b, C, term:!!spec.term, fields, final:co ? null : { want:C, form:"exp", slips:spec.slips || [] }, keys:co && !spec.term ? [] : ["²", "³"].concat(degP(C) > 3 ? ["⁴"] : [], ["−"]) })); return it;
}
/* divide P by D. o.work: the cells have to be filled in; if not, they are there to work in, and the top and what is left over are marked. o.give: the first column is there already */
function DIVQ(o, P, D, spec){
  const V = divP(P, D), d = degP(P), L = D[1], b = cfAt(D, 0), Q = V.rounds.map(z => [z.t, z.n]), fields = [], rq = !!spec.work, r = cfAt(V.r, 0);
  Q.forEach(([t, n], c) => fields.push({ v:t, n, k:"top", c, req:true, given:!!(spec.give && !c) }));
  Q.forEach(([t, n], c) => { fields.push({ v:L * t, n:n + 1, k:"cell", r:0, c, req:rq, given:!!(spec.give && !c) }); fields.push({ v:b * t, n, k:"cell", r:1, c, req:rq, given:!!(spec.give && !c) }); });
  fields.push({ v:r, n:0, k:"left", req:true });
  if(!rq) V.rounds.forEach((z, i) => { fields.push({ v:L * z.t, n:z.n + 1, k:"prod", r:i, c:0 }, { v:b * z.t, n:z.n, k:"prod", r:i, c:1 }); if(z.n) fields.push({ v:cfAt(z.left, z.n), n:z.n, k:"dif", r:i }); });
  const s = stepGrid(o, { kind:"div", P, D, V, d, fields, choose:!rq, keys:[] }); fields.forEach((f, i) => { if(f.given) s.vals[i] = nu(f.v); }); return itemOf(o, s);
}
let DIVLAY = "grid";                                                             // the way of setting it out that was chosen last
const powL = n => n ? `<span class="gP">${powH(n)}</span>` : "";
function gBox(s, i){
  const f = s.fields[i], done = isDone(s), m = f.given ? " given" : s.marks && s.marks[i] != null ? s.marks[i] ? " right" : " wrong" : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
  if(done && !f.req && empty(s.vals[i])) return `<span class="gB show">${terH(f.v, f.n)}</span>`;
  if(done && s.marks && s.marks[i] === false || done && s.skipped) return `<span class="gB show fixd">${terH(f.v, f.n)}</span>`;
  const nm = { top:"On top", cell:`Row ${f.r + 1}, column ${f.c + 1}`, left:"Left over", ans:"Answer", prod:"Take away", dif:"Still to make" }[f.k] + (s.term ? "" : f.n ? `: how many ${plainT(powH(f.n)).replace(/(\d)$/, " to the power of $1")}` : ": how many ones");
  return `<span class="gB${s.term && f.k === "cell" ? " tm" : ""}${f.req ? "" : " opt"}"><input class="cell gI${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" value="${v}"${done || f.given ? " readonly" : ""} aria-label="${esc(nm)}">${s.term && f.k === "cell" ? "" : powL(f.n)}</span>`;
}
const gIdx = (s, k, r, c) => s.fields.findIndex(f => f.k === k && (r == null || f.r === r) && (c == null || f.c === c));
const cellTD = (s, i, n) => `<td class="gC" style="--gf:${PFQ[Math.min(n, 5)]};--gc:${PCQ[Math.min(n, 5)]}">${gBox(s, i)}</td>`;
function gridTable(s){
  if(s.kind === "mul") return `<table class="gT"><tr><td class="gS"></td>${s.B.map(([v, n]) => `<td class="gH">${terH(v, n)}</td>`).join("")}</tr>${s.A.map(([v, n], r) => `<tr><td class="gS">${terH(v, n)}</td>${s.B.map((z, c) => { const i = gIdx(s, "cell", r, c); return cellTD(s, i, s.fields[i].n); }).join("")}</tr>`).join("")}</table>`;
  const Q = s.V.rounds, w = Q.length; return `<table class="gT dv"><tr><td class="gS"></td>${Q.map((z, c) => `<td class="gH">${gBox(s, gIdx(s, "top", null, c))}</td>`).join("")}<td></td></tr>${[0, 1].map(r => `<tr><td class="gS">${r ? terH(cfAt(s.D, 0), 0) : terH(s.D[1], 1)}</td>${Q.map((z, c) => cellTD(s, gIdx(s, "cell", r, c), z.n + 1 - r)).join("")}${r ? `<td class="gL"><span class="gLt">left over</span>${gBox(s, gIdx(s, "left"))}</td>` : "<td></td>"}</tr>`).join("")}</table>`;
}
/* long division: the same boxes on top and for what is left over, with lines to work in between */
function longTable(s){
  const d = s.d, C = powsOf(d), Q = s.V.rounds, P = s.P, sg = (v, n, lead) => `${lead ? v < 0 ? MINUS : "" : v < 0 ? `${MINUS} ` : "+ "}${v ? terB(v, n, 1) : n ? `0${powH(n)}` : "0"}`, em = (c, k) => `<td class="${k || ""}"></td>`.repeat(c);
  let h = `<tr>${em(1)}${C.map(n => { const c = Q.findIndex(z => z.n === n); return c < 0 ? em(1) : `<td>${gBox(s, gIdx(s, "top", null, c))}</td>`; }).join("")}</tr>`;
  h += `<tr class="lP"><td class="lD">${polH(s.D)}</td>${C.map(n => `<td class="lT" style="color:${PCQ[Math.min(n, 5)]}">${EQ0(sg(cfAt(P, n), n, n === d))}</td>`).join("")}</tr>`;
  Q.forEach((z, i) => { const ip = [gIdx(s, "prod", i, 0), gIdx(s, "prod", i, 1)], last = z.n === 0;
    h += `<tr class="lM"><td class="lS">${MINUS}</td>${C.map(n => n === z.n + 1 ? `<td class="ul">${gBox(s, ip[0])}</td>` : n === z.n ? `<td class="ul">${gBox(s, ip[1])}</td>` : em(1)).join("")}</tr>`;
    h += `<tr>${em(1)}${C.map(n => n === z.n ? `<td>${gBox(s, last ? gIdx(s, "left") : gIdx(s, "dif", i))}</td>` : !last && n === z.n - 1 ? `<td class="lT" style="color:${PCQ[Math.min(n, 5)]}">${EQ0(sg(cfAt(P, n), n))}</td>` : em(1)).join("")}</tr>`; });
  return `<table class="ldQ">${h}</table>`;
}
function gridHTML(it, s){
  const done = isDone(s), long = s.choose && DIVLAY === "long", ans = s.fields.map((f, i) => f.k === "ans" ? i : -1).filter(i => i >= 0); let h = "";
  if(s.choose) h += `<div class="layR" role="group" aria-label="Set it out as">${[["grid", "Grid"], ["long", "Long division"]].map(([k, w]) => `<button type="button" class="cfB${DIVLAY === k ? " on" : ""}" data-lay="${k}" aria-pressed="${DIVLAY === k}">${w}</button>`).join("")}</div>`;
  if(s.kind === "div" && !long) h += `<div class="gPl"><span>${P_()}</span>${powsOf(s.d).map(n => `<span class="gPc" style="--gf:${PFQ[Math.min(n, 5)]};--gc:${PCQ[Math.min(n, 5)]}">${cfAt(s.P, n) ? terH(cfAt(s.P, n), n) : EQ0(n ? `0${powH(n)}` : "0")}</span>`).join("")}</div>`;
  h += long ? longTable(s) : gridTable(s);
  if(ans.length) h += `<div class="gA"><span class="gE">=</span>${ans.map((i, j) => `${j ? '<span class="gE">+</span>' : ""}${gBox(s, i)}`).join("")}</div>`;
  if(s.fin != null){ const m = s.marks && s.marks[s.fin] != null ? s.marks[s.fin] ? " right" : " wrong" : ""; h += done && (s.skipped || s.marks && s.marks[s.fin] === false) ? `<div class="gA"><span class="gE">=</span><span class="gB show fixd">${polH(s.final.want)}</span></div>` : `<div class="eqLine eqnL gFin"><span class="ansW">=</span><input class="cell ans eqnI${m}" data-v="${s.fin}" inputmode="text" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[s.fin] || "")}"${done ? " readonly" : ""} aria-label="The answer, with like terms collected"></div>`; }
  if(!done) h += `${s.term || s.fin != null ? keysHTML(s) : ""}<div class="typeHint">${s.choose ? "Only the top line and what is left over are marked. The other boxes are there to help." : s.term ? "Type a whole term in each box. Then collect the like terms." : `Type how many, like 3, ${MINUS}2, 1 or 0.`}</div>`;
  return `<div class="gQ${long ? " long" : ""}">${h}</div>`;
}
function bindGrid(s){
  const card = $("qCard"); card.querySelectorAll("[data-lay]").forEach(b => b.addEventListener("click", () => { DIVLAY = b.dataset.lay; paint(); const n = card.querySelector(`[data-lay="${DIVLAY}"]`); if(n) n.focus({ preventScroll:true }); }));
  if(!isDone(s) && s.keys.length) bindKeys(s);
}
const gWhy = (s, f) => {
  if(s.kind === "mul"){ if(f.k === "cell"){ const [a, m] = s.A[f.r], [b, n] = s.B[f.c]; return `${EQ0(`${nTm(a, m)} × ${nTm(b, n)} = ${terH(f.v, f.n)}`)}.`; } return `Add the ${f.n ? EQ0(powH(f.n)) : "constant"} pieces again: ${f.n === 0 || s.fields.filter(z => z.k === "cell" && z.n === f.n).length < 2 ? "there is only one" : EQ0(s.fields.filter(z => z.k === "cell" && z.n === f.n).map((z, i) => signHO(z.v, !i) + terB(z.v, z.n, 1)).join("") + ` = ${terH(f.v, f.n)}`)}.`; }
  const z = s.V.rounds[f.k === "prod" || f.k === "dif" ? f.r : f.c], L = s.D[1], b = cfAt(s.D, 0), nd = z ? cfAt(z.was, z.n + 1) : 0;
  if(f.k === "top") return nd ? `The piece that is needed is ${terH(nd, z.n + 1)}, and ${EQ0(`${nTm(L, 1)} × ${nTm(f.v, f.n)} = ${terH(nd, z.n + 1)}`)}.` : `There is no ${EQ0(powH(z.n + 1))} left to make, so the number on top is 0.`;
  if(f.k === "cell" || f.k === "prod"){ const row = f.k === "cell" ? f.r : f.c; return `${EQ0(`${row ? nP(b) : nTm(L, 1)} × ${nTm(z.t, z.n)} = ${terH(f.v, f.n)}`)}.`; }
  if(f.k === "dif") return `Take away what is made already: ${EQ0(`${terH(cfAt(z.was, z.n), z.n)} ${MINUS} ${nTm(b * z.t, z.n)} = ${terH(f.v, f.n)}`)}.`;
  const lr = s.V.rounds[s.V.rounds.length - 1]; return `The ones that are needed, take away the ones in the grid: ${EQ0(`${nu(cfAt(lr.was, 0))} ${MINUS} ${nP(b * lr.t)} = ${nu(f.v)}`)}.`;
};
const nTm = (v, n) => v < 0 ? `(${terH(v, n)})` : terH(v, n);
function markGrid(it, s){
  const marks = s.vals.map(() => null); let bad = -1, inv = "", nud = "", miss = false;
  s.fields.forEach((f, i) => { if(f.given) return; const raw = s.vals[i]; if(empty(raw)){ if(f.req) miss = true; return; }
    if(s.term && f.k === "cell"){ const r = readPolyQ(raw); if(r.err){ inv = inv || r.err; return; } marks[i] = sameP(r.c, trimP([...Array(f.n).fill(0), f.v])); }
    else { let r = readNum(raw); if(r.err){ const p = readPolyQ(raw), T = p.c && terms(p.c); if(p.c && T.length <= 1 && f.n && (T.length ? T[0][1] === f.n : 1)) r = { x:T.length ? T[0][0] : 0 }; } if(r.err){ inv = inv || `Type how many, like 3, ${MINUS}2 or 0.`; return; } marks[i] = Math.abs(r.x - f.v) < 1e-6; }
    if(!marks[i] && (bad < 0 || f.req && !s.fields[bad].req)) bad = i; });
  if(inv) return { invalid:inv };
  let fm = null; if(s.fin != null){ if(empty(s.vals[s.fin])) miss = true; else { fm = markPolyF(s.final, s.vals[s.fin]); if(fm.invalid) return { invalid:fm.invalid }; if(fm.nudge) nud = fm.nudge; marks[s.fin] = !!(fm.ok || fm.nudge); } }
  if(miss) return { invalid:s.choose ? "Fill in the top line and what is left over first." : PARSE_MSG.vals };
  const ok = s.fields.every((f, i) => !f.req || f.given || marks[i]) && (s.fin == null || marks[s.fin]); if(ok && nud) return { nudge:nud }; if(ok) return { ok, marks };
  /* the first one that is wrong explains the ones after it */
  const f = bad >= 0 ? s.fields[bad] : null, w = f && (f.req || !s.choose) ? gWhy(s, f) : f ? `Look at your working. ${gWhy(s, f)}` : fm && fm.why ? fm.why : "The pieces are right. Now collect the like terms again.";
  return { ok:false, marks, fix:`${w} ${s.why()}` };
}

/* ---------- a row of signs ---------- */
/* F: in factored form · rows: which rows the student fills in ("all", or only the last one, P(x)) */
function STRIPQ(o, F, rows){
  const SR = signRow(F), n = SR.rows.length, st = {}, ed = rows === "all" ? [...Array(n + 1).keys()] : [n]; ed.forEach(i => SR.prod.forEach((s, j) => { st[`${i}_${j}`] = 0; }));
  return itemOf(o, stepOf(o.cat, "strip", { F, SR, ed, st, why:o.why }));
}
const sgH = v => v > 0 ? "+" : v < 0 ? MINUS : "";
function stripHTML(it, s){
  const { SR } = s, n = SR.rows.length, N = SR.prod.length, done = isDone(s), last = i => i === n;
  const row = i => { const r = SR.rows[i], S0 = last(i) ? SR.prod : r.s, ed = s.ed.includes(i); return `<div class="stR${last(i) ? " p" : ""}"><span class="stL">${last(i) ? P_() : r.num ? cfT(r.c[0]) : sideH(r.c)}</span>${S0.map((v, j) => { const k = `${i}_${j}`, w = ed ? done ? v : s.st[k] : v, m = ed && s.marks ? s.marks[k] ? " right" : " wrong" : ""; return ed ? `<button type="button" class="stB ${w > 0 ? "sPos" : w < 0 ? "sNeg" : "sNo"}${m}" data-st="${k}"${done ? " disabled" : ""} aria-label="${esc(`${last(i) ? "P of x" : plainT(sideH(r.c || [1]))}, part ${j + 1}: ${w > 0 ? "plus" : w < 0 ? "minus" : "not chosen"}`)}">${sgH(w) || "?"}</button>` : `<span class="stB fix ${v > 0 ? "sPos" : "sNeg"}">${sgH(v)}</span>`; }).join("")}</div>`; };
  return `<div class="stQ" style="--n:${N}">${SR.rows.map((r, i) => row(i)).join("")}${row(n)}<div class="stA" aria-hidden="true"><span></span><div class="stX">${SR.cuts.map((c, j) => `<i style="left:${((j + 1) / N * 100).toFixed(2)}%"></i><b style="left:${((j + 1) / N * 100).toFixed(2)}%">${nu(c)}</b>`).join("")}<em>${X_}</em></div></div>${done ? "" : `<div class="typeHint">Press a box to change it from + to ${MINUS}.</div>`}</div>`;
}
function bindStrip(s){ $("qCard").querySelectorAll("[data-st]").forEach(b => b.addEventListener("click", () => { const k = b.dataset.st, v = s.st[k]; s.st[k] = v > 0 ? -1 : 1; b.className = `stB ${s.st[k] > 0 ? "sPos" : "sNeg"}`; b.textContent = sgH(s.st[k]); b.setAttribute("aria-label", b.getAttribute("aria-label").replace(/: [^:]*$/, `: ${s.st[k] > 0 ? "plus" : "minus"}`)); })); }
function markStrip(it, s){
  const K = Object.keys(s.st); if(K.some(k => !s.st[k])) return { invalid:"Choose + or − for every box first." }; const { SR } = s, n = SR.rows.length, ok = k => { const [i, j] = k.split("_").map(Number); return s.st[k] === (i === n ? SR.prod : SR.rows[i].s)[j]; }, marks = Object.fromEntries(K.map(k => [k, ok(k)])), bad = K.find(k => !marks[k]); if(!bad) return { ok:true, marks };
  const [i, j] = bad.split("_").map(Number), x = SR.X[j], r = SR.rows[i], w = i < n ? r.num ? `The number in front is ${nu(r.c[0])} everywhere.` : `Try a number in that part: at ${xE(x)}, ${sideH(r.c)} is ${nu(valP(r.c, x))}.` : `${j === 0 ? `To the left of ${nu(SR.cuts[0])}` : j === SR.cuts.length ? `To the right of ${nu(SR.cuts[j - 1])}` : `Between ${nu(SR.cuts[j - 1])} and ${nu(SR.cuts[j])}`}, count the negative signs: ${wordN(SR.rows.filter(z => z.s[j] < 0).length)}.`;
  return { ok:false, marks, fix:`${w} ${s.why()}` };
}

/* ---------- a sketch, by choosing ---------- */
/* mq: a question of Cross, Touch, Bend's Sketch it tab. giveZ: the zeroes are there already */
function SKQ(o, mq, spec){
  const R = ENG.cb.derive(mq), st = { z:{}, L:0, R:0 }; spec = spec || {}; if(spec.giveZ) R.zs.forEach(a => { st.z[a] = 0; }); const it = itemOf(o, stepOf(o.cat, "sk", { mq, R, st, giveZ:!!spec.giveZ, why:o.why })); it.worth = spec.giveZ ? 2 : 3; return it;
}
const SKW = 460, SKH = 252, skG = s => { const W = s.R.W, x0 = -Math.ceil(-W.x0 - .3), x1 = -x0, X = x => 16 + (x - x0) / (x1 - x0) * (SKW - 32), Y = y => SKH - 12 - (y - W.y0) / (W.y1 - W.y0) * (SKH - 24); return { x0, x1, X, Y, W, win:[x0, x1, W.y0, W.y1], un:px => x0 + (px - 16) / (SKW - 32) * (x1 - x0) }; };
const skZ = s => sortN(Object.keys(s.st.z).map(Number)), skS = s => ({ z:skZ(s).map(a => [a, s.st.z[a]]), L:s.st.L, R:s.st.R, own:true });
function skSVG(s){
  const g = skG(s), { X, Y } = g, done = isDone(s), y0 = Y(0), R = s.R, S0 = skS(s), f = ENG.cb.skF(S0, R, Object.assign({}, R.W, { x0:g.x0, x1:g.x1 })), hf = s.mq.Z.some(z => !isWh(z[0])), bad = s.first !== null && !s.last; let h = `<rect x="1" y="1" width="${SKW - 2}" height="${SKH - 2}" rx="12" fill="#fff" stroke="#dbe3ee" stroke-width="1.5"/><path d="M8 ${f1q(y0)}H${SKW - 8}M${f1q(X(0))} ${SKH - 8}V8" stroke="${PLN.axis}" stroke-width="1.8" fill="none"/><text x="${SKW - 14}" y="${f1q(y0 - 8)}" font-size="16" font-style="italic" fill="${PLN.axis}">x</text><text x="${f1q(X(0) + 9)}" y="20" font-size="16" font-style="italic" fill="${PLN.axis}">y</text>`;
  if(hf) for(let v = g.x0; v < g.x1; v++) h += `<path d="M${f1q(X(v + .5))} ${f1q(y0 - 3.5)}v7" stroke="${PLN.axis}" stroke-width="1.3"/>`;
  for(let v = g.x0; v <= g.x1; v++){ if(v === g.x0 || v === g.x1) continue; h += `<path d="M${f1q(X(v))} ${f1q(y0 - 5)}v10" stroke="${PLN.axis}" stroke-width="1.6"/>`; if(!(v in s.st.z)) h += `<text x="${f1q(X(v) - (v === 0 ? 10 : 0))}" y="${f1q(y0 + 21)}" font-size="14" text-anchor="middle" fill="${PLN.num}">${nu(v)}</text>`; }
  if(done && !s.last) h += curveS(X, Y, g.win, x => hornP(R.c, x), { c:FCOL.ok, sw:3, dash:"8 6" });
  if(f) h += curveS(X, Y, g.win, f, { c:s.last ? FCOL.ok : bad ? FCOL.bad : FCOL.q, sw:3.6 });
  else S0.z.forEach(([a, m]) => { if(!m) return; const up = 1, w = (X(1) - X(0)) * .34, k = 26, p = m === 1 ? `M${f1q(X(a) - w)} ${f1q(y0 + k)}L${f1q(X(a) + w)} ${f1q(y0 - k)}` : m === 2 ? `M${f1q(X(a) - w)} ${f1q(y0 - k)}Q${f1q(X(a))} ${f1q(y0 + k)} ${f1q(X(a) + w)} ${f1q(y0 - k)}` : `M${f1q(X(a) - w)} ${f1q(y0 + k)}C${f1q(X(a) - w * .3)} ${f1q(y0)} ${f1q(X(a) - w * .2)} ${f1q(y0)} ${f1q(X(a))} ${f1q(y0)}S${f1q(X(a) + w * .3)} ${f1q(y0)} ${f1q(X(a) + w)} ${f1q(y0 - k)}`; h += `<path d="${p}" fill="none" stroke="${FCOL.q}" stroke-width="3" stroke-opacity=".4" stroke-linecap="round"/>`; });
  S0.z.forEach(([a]) => { const c = s.last ? FCOL.ok : bad ? R.zs.some(z => near0(z, a)) ? FCOL.ok : FCOL.bad : FCOL.q, t = nu(a), w = 12 + 9 * t.length; h += `<circle cx="${f1q(X(a))}" cy="${f1q(y0)}" r="7" fill="${c}" stroke="#fff" stroke-width="2.4"/><rect x="${f1q(X(a) - w / 2)}" y="${f1q(y0 + 10)}" width="${w}" height="21" rx="7" fill="${c}"/><text x="${f1q(X(a))}" y="${f1q(y0 + 25.5)}" font-size="14.5" text-anchor="middle" fill="#fff">${t}</text>`; });
  return h;
}
const arrowE = (x, y, d, r, on, bad, ok) => `<circle cx="${x}" cy="${y}" r="15" fill="${ok ? FCOL.ok : bad ? FCOL.bad : on ? FCOL.q : "#fff"}" stroke="${on ? "#fff" : "#94a3b8"}" stroke-width="2"/><path d="M${x - r * 5} ${y + d * 6}L${x + r * 5} ${y - d * 6}M${x + r * 5} ${y - d * 6}l${-r * 7.5} ${-d * -.6}M${x + r * 5} ${y - d * 6}l${r * -.4} ${d * 7.5}" stroke="${on ? "#fff" : "#64748b"}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
const skEnds = s => { const done = isDone(s); return [["L", 26], ["R", SKW - 26]].map(([k, x]) => [1, -1].map(d => { const on = s.st[k] === d, bad = done && !s.last && on && s.R.e[k === "L" ? 0 : 1] !== d, y = d > 0 ? 26 : SKH - 26; return `<g class="skE${done ? "" : " go"}" data-en="${k}|${d}"${done ? "" : ` role="button" tabindex="0" aria-pressed="${on}" aria-label="${k === "L" ? "Left" : "Right"}-hand end goes ${d > 0 ? "up" : "down"}"`}>${arrowE(x, y, d, k === "L" ? -1 : 1, on, bad, on && done && !bad)}</g>`; }).join("")).join(""); };
const skTicks = s => { if(isDone(s) || s.giveZ) return ""; const g = skG(s), hf = s.mq.Z.some(z => !isWh(z[0])), st = hf ? .5 : 1; let h = ""; for(let v = g.x0 + 1; v <= g.x1 - 1 + 1e-9; v += st) h += `<rect class="skT" x="${f1q(g.X(v) - Math.min(19, (g.X(st) - g.X(0)) / 2))}" y="${f1q(g.Y(0) - 24)}" width="${f1q(Math.min(38, g.X(st) - g.X(0)))}" height="56" rx="9" fill="transparent" data-z="${v}" role="button" tabindex="0" aria-pressed="${v in s.st.z}" aria-label="A zero at ${nu(v)}"/>`; return h; };
function skRows(s){
  const done = isDone(s), Z = skZ(s), T = new Map(s.R.G); if(!Z.length) return `<div class="skM">Click every zero on the x-axis.</div>`;
  return Z.map(a => { const m = s.st.z[a], t = T.get(a); return `<div class="skR"><b>${nu(a)}</b>${[1, 2, 3].map(j => { const on = m === j, r = done && t === j ? " right" : on && s.marks ? t === j ? " right" : " wrong" : ""; return `<button type="button" class="cfB${on ? " on" : ""}${r}" data-kd="${a}|${j}" aria-pressed="${on}"${done ? " disabled" : ""} aria-label="At ${nu(a)} it ${KINDW[j]}">${kindI(j)}<span>${KINDW[j]}</span></button>`; }).join("")}</div>`; }).join("");
}
const skMsg = s => { const Z = skZ(s); return !Z.length ? "" : Z.some(a => !s.st.z[a]) ? "Now choose what the graph does at each zero." : !s.st.L || !s.st.R ? "Now press an arrow for each end." : s.first !== null ? "" : "This is the graph that your choices make. You can still change anything."; };
function skHTML(it, s){ const done = isDone(s); return `<div class="plotQ skQ${done ? " done" : ""}"><svg class="pcPic plnS skV" id="skV" viewBox="0 0 ${SKW} ${SKH}" role="group" aria-label="The x-axis, with an arrow in each corner"><g id="skG">${skSVG(s)}</g><g id="skT">${skTicks(s)}</g><g id="skE">${skEnds(s)}</g></svg><div class="skB" id="skB">${skRows(s)}</div>${done ? "" : `<div class="plotF"><span id="skM" aria-live="polite">${skMsg(s)}</span><button type="button" class="plotX" id="skX">Start again</button></div>`}</div>`; }
function bindSk(s){
  const svg = $("skV"), redraw = f => { $("skG").innerHTML = skSVG(s); $("skT").innerHTML = skTicks(s); $("skE").innerHTML = skEnds(s); $("skB").innerHTML = skRows(s); $("skM").innerHTML = skMsg(s); bindR(); if(f){ const e = $("qCard").querySelector(f); if(e) e.focus({ preventScroll:true }); } };
  const tz = v => { if(v in s.st.z) delete s.st.z[v]; else s.st.z[v] = 0; redraw(`[data-z="${v}"]`); }, te = z => { const [k, d] = z.split("|"); s.st[k] = s.st[k] === +d ? 0 : +d; redraw(`[data-en="${z}"]`); };
  const bindR = () => $("skB").querySelectorAll("[data-kd]").forEach(b => b.addEventListener("click", () => { const [a, j] = b.dataset.kd.split("|"); s.st.z[a] = +j; redraw(`[data-kd="${a}|${j}"]`); }));
  svg.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-z],[data-en]"); if(!t) return; if(t.dataset.z != null) tz(t.dataset.z); else te(t.dataset.en); });
  svg.addEventListener("keydown", e => { if(e.key !== "Enter" && e.key !== " ") return; const t = e.target.closest && e.target.closest("[data-z],[data-en]"); if(!t) return; e.preventDefault(); if(t.dataset.z != null) tz(t.dataset.z); else te(t.dataset.en); });
  $("skX").addEventListener("click", () => { s.st = { z:{}, L:0, R:0 }; if(s.giveZ) s.R.zs.forEach(a => { s.st.z[a] = 0; }); redraw(); }); bindR();
}
/* the zeroes that are right share a line: what is wrong stands out */
function mkGroup(L, S0, R){
  const T = new Map(R.G), good = S0.z.filter(z => T.get(z[0]) === z[1]); if(good.length < 2 || L.length !== R.zs.length + 2) return L;
  const by = [1, 2, 3].map(m => [m, good.filter(z => z[1] === m).map(z => z[0])]).filter(z => z[1].length), line = [true, `It ${kindsAt(by)}.`], out = []; let put = false;
  L.forEach((l, i) => { const a = i && i <= R.zs.length ? R.zs[i - 1] : null; if(a !== null && good.some(z => z[0] === a)){ if(!put){ out.push(line); put = true; } } else out.push(l); }); return out;
}
/* "crosses at 1 and 2, and touches at 3" */
const kindsAt = G => { const by = G.length && Array.isArray(G[0][1]) ? G : [1, 2, 3].map(m => [m, G.filter(z => z[1] === m).map(z => z[0])]).filter(z => z[1].length), P = by.map(([m, a]) => `${KINDW[m]} at ${listAnd(sortN(a).map(nu))}`); return P.length === 2 && by.some(z => z[1].length > 1) ? P.join(", and ") : listAnd(P); };
function markSk(it, s){
  const S0 = skS(s), R = s.R; if(!S0.z.length) return { invalid:"Click every zero on the x-axis first." }; if(S0.z.some(z => !z[1])) return { invalid:"Choose crosses, touches or bends for every zero." }; if(!s.st.L || !s.st.R) return { invalid:`Press an arrow for ${!s.st.L && !s.st.R ? "each end" : s.st.L ? "the right-hand end" : "the left-hand end"}.` };
  if(!ENG.cb.fitR(S0)){ const w = S0.z.map(z => `${z[1] === 3 ? "crosses" : KINDW[z[1]]} at ${nu(z[0])}`), up = ENG.cb.endS_(S0) > 0; return { nudge:`No graph can do all of that. It starts ${s.st.L > 0 ? "above" : "below"} the axis on the left. It ${listAnd(w)}. So it has to finish ${up ? "above" : "below"} it, but your right-hand end goes ${s.st.R > 0 ? "up" : "down"}.` }; }
  const own = S0.z.map(z => z[0]), T = new Map(R.G), zOK = sameL(own, R.zs), kOK = R.zs.every(a => s.st.z[a] === T.get(a)), eOK = s.st.L === R.e[0] && s.st.R === R.e[1], L = ENG.cb.skMark(S0, R), by = (s.giveZ ? [] : [["gr-skz", zOK]]).concat([["gr-skk", kOK], ["gr-ske", eOK]]), ok = by.every(z => z[1]);
  return { ok, marks:{ ok }, by, got:by.filter(z => z[1]).length, fix:ok ? null : `<ul class="mkL">${mkGroup(L, S0, R).map(z => `<li class="${z[0] ? "y" : "n"}"><b>${z[0] ? "✓" : "✗"}</b><span>${z[1]}</span></li>`).join("")}</ul>` };
}
const isTyped = s => s.t === "poly" || s.t === "list", worthOf = L => L.reduce((n, x) => n + (x.worth || 1), 0);
