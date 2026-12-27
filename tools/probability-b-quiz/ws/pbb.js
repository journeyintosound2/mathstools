  /* =====================================================================
     THE PAPER, PROBABILITY B (tools/probability-b-quiz/ws/pbb.js): what
     Venn Diagrams and Two-way Tables and Conditions and Claims share on
     paper: circles and tables with places to write, a crowd to read, and
     the quizzes' questions set out for a pencil. The boxes, the trees and
     the fractions are Multistage Experiments' (probability-a-quiz/ws/prob.js).
     Colour is never the only clue: every circle, row and column has its name.
     ===================================================================== */
  PWORDS.push([/Tap every region/, "Shade every region"], [/Tap every box/, "Shade every box"], [/Tap every group/, "Shade every group"], [/Tap every ticket/, "Ring every ticket"], [/Tap everyone who/, "Shade everyone who"], [/Tap the region\./, "Shade the region."], [/Tap it\./, "Ring it."], [/Who is green\? The people who…/, "Who is shaded? The people who…"], [/the green box/, "the shaded box"], [/for the <b>(orange|blue)<\/b> circle\?/, "for the circle with a question mark?"], [/Choose your own tickets/, "Ring your own tickets"]);
  /* a Venn diagram. val:{ region:a number, or { bx:answer } }, els in the key are written in green */
  const vnP = (z, key, o) => { o = o || {}; const V = Object.entries(z.val || {}), r = vennS(Object.assign({}, z, { els:null, val:Object.fromEntries(V.filter(([, v]) => !(v && v.bx != null))) })); let s = r.s; V.forEach(([c, v]) => { if(v && v.bx != null){ const [x, y] = r.F.mid[c]; s += nbS(c === "0" ? x - 6 : x, c === "0" ? y - 3 : y, v.bx, key, { w:54, h:31 }); } }); const E = {}; [0, 1, 2, 3, 4, 5, 6, 7].forEach(c => { const L = ((z.els || {})[c] || []).concat(key ? ((z.elK || {})[c] || []).map(t => `<tspan fill="${COLF.ok}">${t}</tspan>`) : []); if(L.length) E[c] = L; }); if(Object.keys(E).length) for(let fs = z.fs || 18; fs > 10; fs--){ const q = Object.assign({}, z, { els:E, fs }), t = elsS(q, r.F); if(!q.tight || fs === 11){ s += t; break; } } return picS(svgQ(r.g.W, r.g.H, s, "vennP", `A Venn diagram: ${z.labs.map(plS).join(", ")}`), o.k || .185, o.mx || HALFW); };
  /* a two-way table. v(i, j) → a number, or { bx:answer } */
  const tbP = (z, key, o) => { o = o || {}; const f = z.v, r = tabS2(Object.assign({}, z, { v:(i, j) => { const v = f(i, j); return v && v.bx != null ? null : v; } })), g = r.g; let s = r.s; if(key) for(let i = 0; i < g.nr + g.k; i++) for(let j = 0; j < g.nc + g.k; j++){ const v = f(i, j); if(v && v.bx != null) s += okT(g.X(j), g.Y(i) + 7, v.bx, fitT(v.bx, 21, g.wd(j) - 10)); } return picS(svgQ(g.W, g.H, s, "tabP", `A two-way table: ${z.R.join(", ")} by ${z.C.join(", ")}`), o.k || .2, o.mx || HALFW); };
  const bxs = (R, ids) => id => ids.includes(id) ? { bx:PCF(R)(R.V[id]) } : undefined, vnBx = (R, ids) => Object.fromEntries([0, 1, 2, 3].map(c => [c, ids.includes(String(c)) ? { bx:PCF(R)(R.n[c]) } : PCF(R)(R.n[c])]));
  /* several things to read off one picture, one under the other */
  const RDP = (L, key) => `<div class="rdP ind">${L.map(([h, a], j) => `<div class="rdR"><span class="rdT2"><span class="dL">${"abcdefgh"[j]}</span>${h}</span>${key ? gK(a) : LNF("w")}</div>`).join("")}</div>`;
  /* a sentence to finish. The start is printed, the rest is written; a first line and then n more */
  const SNT_ = (start, a, key, n) => key ? row(`<b class="gK wdK">${a}</b>`) : `<div class="mrow ind"><span class="wd">${start}</span><span class="ln"></span></div>` + wls(n == null ? 1 : n);
  const CR_ = R => R.P ? `Everyone here is 100%.` : `Here are ${R.N} ${R.ppl === "people" ? "people at the fair" : R.ppl}.`, who1 = R => R.one, pctN = [240, 160, 320, 180, 200, 140];
  const nPp = R => String(R.ppl).replace(/^the /, "");
  const dif = L => new Set(L).size === L.length;
  /* the words for the quizzes' reasons, when the circles are called P and Q */
  const PQ_ = h => String(h).replace(/\bBlue\b/g, "P").replace(/\bOrange\b/g, "Q").replace(/\bblue\b/g, "P").replace(/\borange\b/g, "Q");
  /* the screen's colours, for a paper that may be black and white */
  const BWW = h => typeof h === "string" ? h.replace(/If blue is inside orange, the overlap is all of blue\./, "If one circle is inside the other, the overlap is all of the inner circle.").replace(/If blue is inside orange, there is something in blue only\./, "If one circle is inside the other, there is something in the inner circle only.").replace(/All of blue is in orange\./, "All of the inner circle is in the outer one.").replace(/blue circle/g, "left circle").replace(/orange circle/g, "right circle").replace(/green(<\/b>)? box/g, "shaded$1 box").replace(/^Green: /, "Shaded: ") : h;
  const PPR = f => level => { const it = f(level); if(!it || !it.steps) return it; const s = it.steps[0], w = s.why; it.q = BWW(it.q); if(s.opts) s.opts.forEach(o => { o.h = BWW(o.h); }); if(s.rows) s.rows.forEach(r => { if(r.h) r.h = BWW(r.h); if(r.lab) r.lab = BWW(r.lab); }); if(w) s.why = () => BWW(w()); return it; };
  const PQ1 = (used, L, ...r) => qzQ(used, L.map(PPR), ...r), PQR = (used, L, ...r) => qzR(used, L.map(PPR), ...r);
