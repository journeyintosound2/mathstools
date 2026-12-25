/* =====================================================================
   WHAT THE FOUR PAPERS SHARE: networks on a card, small ones to choose
   from, and the words for what is so. A network is { n, E:[[a, b], …] }
   and its vertices stand at P, places from 0 to 1 (tools/relate/net.js).
   ===================================================================== */
const NX = OJ || EB || UT;
const { NT, LET, degN, oddN, inc, joined, piecesN, dropN, walkN, routeN, bestN, sameN, permN, ringP, ringQ, rndN, layN, okLay, crossN, fitP, edgeP, dSegU, unlike, crossU, SPOTS } = NX;
const LTR = [...LET], cpNet = N => ({ n:N.n, E:N.E.map(e => e.slice()) }), r2P = P => P.map(p => p.map(c => Math.round(c * 1000) / 1000)), sumA = a => a.reduce((x, y) => x + y, 0), upTo = n => [...Array(n).keys()];
const NCOL = { v:"#0f766e", e:"#334155", hot:"#c2410c", pick:"#6d28d9", ok:"#15803d", bad:"#dc2626", q:"#db2777", soft:"#94a3b8" };
const FPAINT = ["#fde68a", "#bfdbfe", "#fbcfe8", "#bbf7d0", "#ddd6fe", "#fed7aa", "#99f6e4", "#fecdd3", "#d9f99d", "#c7d2fe"], FOUT = "#dbe3ee";
const SQP = [[0, 0], [1, 0], [1, 1], [0, 1]], nv = v => vs(v);
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" };
/* the kit's edges bend by the size of the board they are on */
const withU = (u, f) => { const G = NX.G, k = G.u; G.u = u; try{ return f(); } finally { G.u = k; } };
/* words */
const eH = (e, nm) => { const n = nm || LTR; return `<span class="nb">${n[Math.min(e[0], e[1])]}–${n[Math.max(e[0], e[1])]}</span>`; }, joinsQ = (N, nm) => N.E.map(e => [Math.min(e[0], e[1]), Math.max(e[0], e[1])]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(e => eH(e, nm)).join(", ");
const vLst = (L, nm) => listAnd(L.map(v => (nm || LTR)[v])), orLst = (L, nm) => { const z = L.map(v => (nm || LTR)[v]); return z.length < 2 ? z.join("") : z.slice(0, -1).join(", ") + " or " + z[z.length - 1]; }, dList = d => listAnd(d.map(String)), seqN = (V, nm) => V.map(v => (nm || LTR)[v]).join(", ");
const edgW = n => plur(n, "edge", "edges"), vtxW = n => plur(n, "vertex", "vertices"), facW = n => plur(n, "face", "faces"), wN1 = (n, a, b) => `${wordN(n)} ${n === 1 ? a : b}`;
const V1 = LV("v"), E1 = LV("e"), F1 = LV("f"), VEF1 = `${V1} ${MINUS} ${E1} + ${F1}`;
const isSimple = N => N.E.every(([a, b], i) => a !== b && !N.E.some(([c, d], j) => j < i && (c === a && d === b || c === b && d === a)));
const dropEd = (N, i) => ({ n:N.n, E:N.E.filter((x, j) => j !== i) }), plusEd = (N, e) => ({ n:N.n, E:N.E.concat([[Math.min(e[0], e[1]), Math.max(e[0], e[1])]]) });
const gapsQ = N => { const L = []; for(let a = 0; a < N.n; a++) for(let b = a + 1; b < N.n; b++) if(!joined(N, a, b)) L.push([a, b]); return L; };
/* the same network with the letters dealt out again */
const dealN = (N, P) => { const m = shuffle(upTo(N.n)), Q2 = []; m.forEach((w, v) => { Q2[w] = P[v]; }); return { N:permN(N, m), P:Q2, m }; };
/* the degrees, one after another: each letter stays with its number */
const degS = (N, nm) => { const d = degN(N); return upTo(N.n).map(v => `<span class="nb">${(nm || LTR)[v]} ${d[v]}</span>`).join(", "); };
const sortDq = d => d.slice().sort((a, b) => b - a);

/* ---------- a network on a card ----------
   netGeo(N, P, o) → { Q the vertices in pixels, L the points of every edge, W, H, r }. o: W, H, r, nm, top, pad, u
   netSVG(N, P, o): nm the names (letters if it is left out, null for none, long ones in a pill) · vc(v) → { s stroke, f fill, c text } · ec(i), ew(i), ed(i) an edge's colour, thickness, dash · num [[edge, text]] · tag [[vertex, text]] · paint: faces · inner */
function netGeo(N, P, o){
  o = o || {}; const W = o.W || 420, H = o.H || 236, r = o.r || 15, nm = o.nm === undefined ? LTR : o.nm, long = !!(nm && nm.slice(0, N.n).some(x => String(x).length > 2)), lp = N.E.some(e => e[0] === e[1]), f = o.f || 13.5, pw = long ? Math.max(...nm.slice(0, N.n).map(x => String(x).length)) * f * .3 + 9 : r;
  const px = o.pad != null ? o.pad : Math.max(lp ? r + 30 : 0, (long ? pw : r) + 6), py = o.pad != null ? o.pad : lp ? r + 28 : r + 6, Q2 = fitP(P, { x:px + (o.pl || 0), y:py, w:W - 2 * px - (o.pl || 0), h:H - 2 * py }, o.top || 2.2);
  return { Q:Q2, L:withU(o.u || 12.5, () => N.E.map((e, i) => edgeP(N, Q2, i, { gap:o.gap || 15, lk:.95 }))), W, H, r, nm, long, f, px, py };
}
const pthS = L => "M" + L.map(p => f1n(p[0]) + " " + f1n(p[1])).join("L");
const vtxS = (g, v, z, extra) => { const p = g.Q[v], t = g.nm ? String(g.nm[v]) : "", w = g.long ? t.length * g.f * .3 + 9 : g.r; z = z || {}; return `<g${extra || ""} transform="translate(${f1n(p[0])} ${f1n(p[1])})">${g.nm ? g.long ? `<rect class="nvS" x="${f1n(-w)}" y="-13" width="${f1n(2 * w)}" height="26" rx="13" fill="${z.f || "#fff"}" stroke="${z.s || NCOL.v}" stroke-width="${z.w || 2.2}"/>` : `<circle class="nvS" r="${g.r}" fill="${z.f || "#fff"}" stroke="${z.s || NCOL.v}" stroke-width="${z.w || 2.4}"/>` : z.ring ? `<circle class="nvS" r="${f1n(g.r * .8)}" fill="#fff" stroke="${z.s || NCOL.v}" stroke-width="3"/>` : `<circle class="nvS" r="${g.r * .5}" fill="${z.s || NCOL.v}"/>`}${t ? `<text y="${g.long ? 4.8 : g.r * .37}" font-size="${g.long ? g.f : g.r * 1.1}" text-anchor="middle" class="ui" fill="${z.c || "#0f172a"}">${esc(t)}</text>` : ""}</g>`; };
const numS = (p, t, c, r) => `<circle cx="${f1n(p[0])}" cy="${f1n(p[1])}" r="${r || 10}" fill="${c || NCOL.hot}" stroke="#fff" stroke-width="1.6"/><text x="${f1n(p[0])}" y="${f1n(p[1] + 4.3)}" font-size="12.5" text-anchor="middle" class="ui" fill="#fff">${t}</text>`;
/* the faces, painted: the outside is always grey */
function paintQ(N, g, num){
  if(!UT) return ""; const C = UT.linesP(N, g.Q), F = UT.facesD(N.n, N.E, C, g.Q), b = { x:1, y:1, w:g.W - 2, h:g.H - 2 }; let j = 0, h = "", t = ""; F.L.forEach((f, i) => { const out = i === F.outer; h += `<path d="${UT.facePath(F, i, b)}" fill="${out ? FOUT : FPAINT[j++ % FPAINT.length]}" fill-rule="evenodd"/>`; if(num){ const s = UT.spotF(F, i, C, b); t += `<text x="${f1n(s.p[0])}" y="${f1n(s.p[1] + 5)}" font-size="14" text-anchor="middle" class="ui" fill="#334155">${i + 1}</text>`; } }); return h + t;
}
function netInnerS(N, g, o){
  let h = o.paint ? paintQ(N, g, o.paint === "num") : "";
  N.E.forEach((e, i) => { h += `<path d="${pthS(g.L[i])}" fill="none" stroke="${o.ec && o.ec(i) || NCOL.e}" stroke-width="${o.ew && o.ew(i) || 2.8}" stroke-linecap="round"${o.ed && o.ed(i) ? ` stroke-dasharray="${o.ed(i)}"` : ""}/>`; });
  (o.num || []).forEach(([i, t]) => { h += numS(g.L[i][g.L[i].length >> 1], t); }); upTo(N.n).forEach(v => { h += vtxS(g, v, o.vc && o.vc(v)); });
  (o.tag || []).forEach(([v, t, c]) => { const p = g.Q[v], q = tagAt(N, g, v); h += `<text x="${f1n(q[0])}" y="${f1n(q[1] + 5)}" font-size="15" text-anchor="middle" class="halo ui" fill="${c || NCOL.hot}">${t}</text>`; void p; }); return h;
}
/* the widest gap between the edges at a vertex: a number goes there */
function tagAt(N, g, v){ const p = g.Q[v], A = inc(N, v).map(([i, , s]) => { const L = s ? g.L[i].slice().reverse() : g.L[i], q = L.find(z => Math.hypot(z[0] - p[0], z[1] - p[1]) > g.r + 12) || L[L.length - 1]; return Math.atan2(q[1] - p[1], q[0] - p[0]); }), D = g.r + 13, dA = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; }; let b = null; for(let k = 0; k < 24; k++){ const a = k * Math.PI / 12, q = [p[0] + D * Math.cos(a), p[1] + D * Math.sin(a)]; if(q[0] < 9 || q[0] > g.W - 9 || q[1] < 9 || q[1] > g.H - 9) continue; const s = Math.min(1.4, ...A.map(z => dA(z, a))); if(!b || s > b[0]) b = [s, q]; } return b ? b[1] : [p[0], p[1] - D]; }
function netSVG(N, P, o){ o = o || {}; const g = netGeo(N, P, o); return `<svg class="pcPic netP ${o.cls || ""}" viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="${esc(o.aria || netAria(N, g.nm))}"${o.svgA || ""}>${netInnerS(N, g, o)}${o.inner ? o.inner(g) : ""}</svg>`; }
const netAria = (N, nm) => `A network with ${N.n} vertices and ${N.E.length} edges${nm ? ": " + plainT(joinsQ(N, nm)) : ""}`;
/* a small one to choose from. The letter of the choice sits in its top left corner, so no vertex may: turned over if that clears it, or else moved across */
function netMini(N, P, o){ o = Object.assign({ W:170, H:124, r:o && o.nm === null ? 9 : 11, u:9, gap:10 }, o || {}); const hid = g => g.Q.some(q => q[0] < 36 && q[1] < 34) || g.L.some(L => L.some(q => q[0] < 27 && q[1] < 25)), T = [P, P.map(p => [1 - p[0], p[1]]), P.map(p => [p[0], 1 - p[1]]), P.map(p => [1 - p[0], 1 - p[1]])], k = T.findIndex(q => !hid(netGeo(N, q, o))); if(k >= 0) P = T[k]; else o.pl = 26; const g = netGeo(N, P, o); return { svg:`<svg class="miniS" viewBox="0 0 ${g.W} ${g.H}" aria-hidden="true"><rect x=".5" y=".5" width="${g.W - 1}" height="${g.H - 1}" rx="8" fill="#fff"/>${netInnerS(N, g, Object.assign({ ew:() => 2.4 }, o))}</svg>`, name:o.name || netAria(N, g.nm) }; }
/* the places of a network, set out well: with few crossings, or with some (many) */
const layQ = (N, o) => r2P(layN(N, o || {}));
/* a random network in one piece: n vertices, m edges, no vertex of degree more than top */
function netR(n, m, top, ok){ for(let t = 0; t < 900; t++){ const N = rndN(n, m); if(N.E.length !== m || Math.max(...degN(N)) > (top || 4) || ok && !ok(N)) continue; return N; } return null; }
/* a table of who is joined to whom */
const tickT = (N, nm) => `<table class="tq tickT"><tr><th></th>${upTo(N.n).map(v => `<th>${nm[v]}</th>`).join("")}</tr>${upTo(N.n).map(a => `<tr><th>${nm[a]}</th>${upTo(N.n).map(b => `<td>${a === b ? "" : joined(N, a, b) ? "✓" : ""}</td>`).join("")}</tr>`).join("")}</table>`;

/* what stands between the boxes of an answer: each piece of maths stays in one piece, and words look like words */
function partsT(t){ return t.split("|").map(L => L.split(/(@\d@)/).map(z => /^@\d@$/.test(z) || !z.trim() ? z : z.split(/((?:^|\s)[A-Za-z]{2,}(?:[ ,]+[A-Za-z]{2,})*,?(?=\s|$))/).map(w => !w.trim() ? "" : /^\s*[A-Za-z]{2}/.test(w) ? `<span class="tw">${w.trim()}</span>` : `<span class="nw">${w.trim()}</span>`).join("")).join("")).join("|"); }

/* ---------- the lines of a form ---------- */
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.filter(Boolean).map((z, i) => ["abcdef"[i], z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab), neg:true }, o || {})) }, r || {});
const SAYS = (who, h) => `${who} says: “${h}”`;
const plainM = h => plainT(String(h)).replace(/\s/g, "");
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
const slQ = (ans, L) => slipL(ans, L.filter(Boolean).filter(z => z[0] != null && isFinite(z[0]) && z[0] >= 0));
/* the tools' boards */
const mqOf = (eng, mq, o) => Object.assign({ eng, mq:Object.assign({ l:"sweet" }, mq) }, o || {});
/* a choice made of the tool's own words, the right one first */
const CH = (o, L, n) => MC(Object.assign({}, typeof L[0][0] === "string" ? {} : { gph:true, two:true }, o, optsD(L, n || 3)));
/* somebody says something that isn’t right: which reason is the right one? z: { q, L:[[right reason], [wrong, why]…], w, pic } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](), who = pick(PEOPLE); return MC({ cat, key:"m" + k, q:`${SAYS(who, `${z.q}`)}<br>That isn’t right. What went wrong?`, pic:z.pic || "", ...optsD(z.L), why:() => z.w }); };
