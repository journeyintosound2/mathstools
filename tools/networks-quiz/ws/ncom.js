  /* =====================================================================
     THE PAPER, NETWORKS (tools/networks-quiz/ws/ncom.js): what Networks,
     Trails and Bridges and Planar Graphs and Euler's Formula share on
     paper: a network with boxes beside its vertices, dots to join up, an
     empty box to draw in (the key draws one that works), and questions
     from random networks, so that a long section never runs out. The card,
     the scaffolds and the key are the linear family's (tools/linear-quiz/
     ws/common.js) with the functions family's tables (ws/fcom.js).
     ===================================================================== */
  const GRN = "#15803d", INKP = "#334155", li_ = l => LVI[l];
  /* one that isn't on the paper yet. When there are no more, the section stops there */
  const OUTQ = { out:true }, uq = (used, f, key) => { for(let t = 0; t < 900; t++){ const z = f(); if(!z) continue; const k = key(z); if(used.has(k)) continue; used.add(k); return z; } throw OUTQ; };
  const SAFE = f => (...a) => { try{ return f(...a); } catch(e){ if(e === OUTQ) return null; throw e; } };
  /* a network on paper. k: mm for each unit of the picture */
  const NPS = (N, P, o, k, mx) => mmW(netSVG(N, P, Object.assign({ W:360, H:190, r:14, top:2.2 }, o || {})), (k || .2) * DK(), mx || 176);
  const keyG = { ec:() => GRN, ew:() => 3.2 }, sgN = N => N.n + ":" + N.E.map(e => e.join("")).sort().join(), CLN = "no edges cross";
  /* boxes beside some vertices, and what goes in them */
  const vBox = (N, V, val, key) => g => V.map(v => { const q = tagAt(N, g, v), p = g.Q[v], a = Math.atan2(q[1] - p[1], q[0] - p[0]), x = clamp(p[0] + Math.cos(a) * (g.r + 16), 13, g.W - 13), y = clamp(p[1] + Math.sin(a) * (g.r + 15), 11, g.H - 11); return `<rect x="${f1n(x - 11)}" y="${f1n(y - 10)}" width="22" height="20" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.2"/>${key ? `<text class="ui" x="${f1n(x)}" y="${f1n(y + 5)}" font-size="14.5" text-anchor="middle" fill="${GRN}">${val(v)}</text>` : ""}`; }).join("");
  /* a place to draw: empty, with dots to join, or the key's drawing */
  const DRAWB = (o, key) => { const W = o.W || 360, H = o.H || 190, fr = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="8" fill="#fff" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="6 5"/>`; if(key || o.dots){ const N = key ? o.N : { n:o.N.n, E:o.base || [] }; return mmW(netSVG(N, o.P, Object.assign({ W, H, r:14, top:2.4 }, key ? Object.assign({ ec:i => o.isNew && !o.isNew(i) ? null : GRN }, o.paint ? Object.assign({ paint:"num" }, o.nm === null ? { pad:28 } : {}) : {}) : {}, o.nm !== undefined ? { nm:o.nm } : {})).replace(/(<svg[^>]*>)/, key ? "$1" : `$1${fr}`), (o.k || .2) * DK(), 176); } return mmW(`<svg class="pcPic netP" viewBox="0 0 ${W} ${H}" role="img" aria-label="An empty box to draw in">${fr}</svg>`, (o.k || .2) * DK(), 176); };
  const SENP = (...L) => `<div class="stp ind sen">${L.map(h => `<span class="nwf nw">${h}</span>`).join("")}</div>`, WD0 = t => `<span class="wt">${t}</span>`, BXK = (v, key, c) => key ? gK(v) : `<span class="bx${c ? " " + c : ""}"></span>`;
  /* a number after some words: a box, or its value */
  const NBX = (lab, v, key) => `<div class="stp ind">${WD0(lab)}${BXK(v, key, "s")}</div>`, NB2 = (L, key) => `<div class="stp ind nb2">${L.map(([a, v]) => `<span class="blk2">${WD0(a)}${BXK(v, key, "s")}</span>`).join("")}</div>`;
  const YN = (lab, yes, key, Y, N) => RING(lab, [Y || "Yes", N || "No"], yes ? 0 : 1, key);
  /* figures side by side with a letter under each */
  const FGS = (L, cls) => `<div class="ngr ${cls || ""}">${L.map((h, i) => `<figure>${h}<figcaption>${"abcdefgh"[i]}</figcaption></figure>`).join("")}</div>`;
  /* from a quiz question, with its picture at this family's size */
  const picP = (it, k, mx) => it.pic ? /pairN/.test(it.pic) ? mmW(it.pic.replace('class="pairN"', 'class="ngr"'), .15 * DK()) : mmW(it.pic, (k || .165) * DK(), mx || 176) : "";
  const fromQ = (it, sig, o) => { if(!it) return null; const s = it.steps[0], f = Object.assign({ fig:() => picP(it), n1:1 }, o || {}), q = s.t === "num" ? fromNum(it, f) : fromMC(it, f); q.sigK = sig + stripT(it.q) + (it.pic || "").length; return q; };
  const quizQ = (used, f, sig, o) => { for(let t = 0; t < 60; t++){ const it = f(); if(!it) continue; const s = it.steps[0], k = sig + stripT(it.q) + "|" + (it.pic || "").length; if(!["num", "mc"].includes(s.t) || s.opts && typeof s.opts[0].h !== "string" || used.has(k)) continue; used.add(k); return fromQ(it, sig, o); } throw OUTQ; };
  const exS = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example: <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${m}</span><span class="w">&ensp;${w || ""}</span></div>`).join("")}</div></div>`;
  const turnQ = (P, G) => n => { const L = P.filter(p => [...p[0]].some(onT)).map(p => p[1]); G.forEach(t => { if(!L.includes(t)) L.push(t); }); return L[n % L.length]; };
