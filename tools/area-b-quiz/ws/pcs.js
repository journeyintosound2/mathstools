  /* =====================================================================
     PYRAMIDS, CONES AND SPHERES — the paper's sections (tools/area-b-quiz/
     ws/pcs.js). The order is the teaching tool's (Slant Heights): which
     height is which (A), the right triangle inside (B), another length to
     find (C), square pyramids (D), rectangular pyramids (E, Spicy only),
     the sector a cone opens into (F), cones (G), spheres and half spheres
     (H), which surfaces count (I), in context (J), spot the mistake (K),
     backwards (L), three to make at their true size: a tall cone, a wide
     cone and a square pyramid (M, off), and fluency (N, off).
     ===================================================================== */
  const shP = (q, step, o) => picP("slh", q, step, Object.assign({ aria:"The solid for this question", H:240 }, o || {}));
  const U2 = it => UNP(sU(it.R)), U1 = it => UNP(it.R.u);
  /* ---------- the working, one step on a line: at Sweet a box for every number, at Mild the steps are named ---------- */
  const lnS1 = () => lineEl("sh");
  /* Pythagoras for one length: nm, how it is squared, and how many numbers there are */
  function pyF(T, L, u, nm, half){
    const h0 = half ? FRL(half, L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), UNP(u)) : "";
    return h0 + FRL(`(${nm})²`, L === 0 ? `${SQX} ${T.sq2[2] === "+" ? "+" : "−"} ${SQX} = ${BX("w")}` : lineEl());
  }
  const halfOf = (q, T) => T.pl === "c" ? q.giv === "d" ? "Radius" : null : "Half of the side";
  function frameH(it, L){ const q = it.mq, T = it.R.T, nm = { l:"slant height", h:"perp. height", e:"slant edge", le:"slant height", b:q.k === "co" ? "radius" : "half of the side" }[q.find]; return pyF(T, L, it.R.u, nm, q.find === "b" ? null : halfOf(q, T)); }
  /* the slant heights a surface area needs, when only the perpendicular height is given */
  function slF(it, L){ const q = it.mq, R = it.R; if(q.sl !== "h" || !R.TT && !R.T) return ""; const TT = R.TT || [R.T];
    if(TT.length > 1) return L <= 1 ? TT.map(T => FRL(`Slant height, ${sN(T.pl === "y" ? R.w : R.d)} ${R.u} edge`, lineEl(), UNP(R.u))).join("") : "";
    return pyF(TT[0], L, R.u, "slant height", halfOf(q, TT[0])) + FRL("Slant height", L === 0 ? BX("w") : lnS1(), UNP(R.u)); }
  function frameP(it, L){ const f = (n, s) => FRL(n, L === 0 ? s : lineEl(), U2(it)); return `<div class="fr2 one">` + slF(it, L) + f("Base", `${BX("s")} × ${BX("s")} = ${BX("w")}`) + f("One triangle", `½ × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + f("Four triangles", `4 × ${BX("w")} = ${BX("w")}`) + `</div>`; }
  function frameC(it, L){ const q = it.mq, f = (n, s) => FRL(n, L === 0 ? s : lineEl(), U2(it)), rad = q.giv === "d" && q.sl === "l" ? FRL("Radius", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), U1(it)) : ""; return rad + slF(it, L) + (q.cl ? f("Curved surface", `π × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + f("Circle", `π × ${SQX} = ${BX("w")}`) : L === 0 ? FRL("Curved surface", `π × ${BX("s")} × ${BX("s")}`) : wls(1)); }
  function frameB(it, L){ const q = it.mq, f = (n, s) => FRL(n, L === 0 ? s : lineEl(), U2(it)), rad = q.giv === "d" ? FRL("Radius", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lnS1(), U1(it)) : ""; return rad + (q.k === "sp" ? L === 0 ? FRL("Sphere", `4 × π × ${SQX}`) : wls(1) : q.k === "bo" ? L === 0 ? FRL("Half of a sphere", `2 × π × ${SQX}`) : wls(1) : f("Curved surface", `2 × π × ${SQX} = ${BX("w")}`) + f("Flat circle", `π × ${SQX} = ${BX("w")}`)); }
  const SHX = { cone:"Cone", cyl:"Cylinder", half:"Half sphere", ball:"Two half spheres", tri4:"Four triangles", tri8:"Eight triangles", box4:"Sides of the prism", sq:"Square", circ:"Circle", t1:"Two triangles (longer sides)", t2:"Two triangles (shorter sides)" };
  function frameX(it, L){ const R = it.R; return slF(it, L) + (R.on.length > 1 || L === 0 ? R.on.map(s => FRL(SHX[s.f], L === 0 ? `${gaps(s.t)} = ${BX("w")}` : lineEl(), U2(it))).join("") : wls(1)); }
  /* ---------- A: which height is which? ---------- */
  /* three lines on a solid, each with a letter on it. mk: the letter for h, l and e; key: the lines in their colours */
  const letF = (mk, key) => (sp, E0) => {
    const u = E0.G.u, C = { h:"#7c3aed", l:"#ea580c", e:"#0f766e" }, r = u * .72, co = E0.S.q.k === "co" || E0.S.R.r != null, L = ["h", "l", "e"].map(id => sp.find(s => s.k === "L" + id)); if(L.some(x => !x)) return;
    /* where on each line its letter goes: as far from the other letters, and the other lines, as it can be */
    const at0 = (s, t) => [s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t], far = (p, s) => { const d = [s.x2 - s.x1, s.y2 - s.y1], t = Math.max(0, Math.min(1, ((p[0] - s.x1) * d[0] + (p[1] - s.y1) * d[1]) / (d[0] * d[0] + d[1] * d[1]))); return Math.hypot(p[0] - s.x1 - d[0] * t, p[1] - s.y1 - d[1] * t); }, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), TT = [.4, .5, .6, .7, .8, .88];
    let best = null; TT.forEach(a => TT.forEach(b => (co ? [.4, .5, .6] : TT).forEach(c => { const P = [at0(L[0], a), at0(L[1], b), at0(L[2], c)], z = Math.min(D(P[0], P[1]), D(P[1], P[2]), D(P[0], P[2]), 2 * r * 1.5) + .5 * Math.min(r * 1.6, ...P.flatMap((p, i) => L.map((s, j) => i === j ? 1e9 : far(p, s)))); if(!best || z > best.z) best = { z, P }; })));
    ["h", "l", "e"].forEach((id, i) => { const p = best.P[i], c = id === "e" && co ? "#111827" : C[id]; if(key) L[i].c = c; sp.push({ t:"raw", k:"let" + id, o:1, z:4, svg:`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" stroke="${key ? c : "#334155"}" stroke-width="1.8"/><text x="${p[0].toFixed(1)}" y="${(p[1] + u * .34).toFixed(1)}" font-size="${(u * 1.02).toFixed(1)}" text-anchor="middle" class="mt" fill="${key ? c : "#0f172a"}">${mk[id]}</text>` }); });
  };
  /* both heights in plain ink, so that a colour doesn't choose for the student */
  const plainF = sp => sp.forEach(s => { if(/^(Lh|Ll|Vh|Vl)/.test(s.k || "")) s.c = "#334155"; });
  const HKIND = { sweet:["sq", "co", "sq", "co"], mild:["sq", "co", "re", "sq"], medium:["re", "co", "buoy", "sq"], spicy:["re", "buoy", "gem", "co"] };
  function wNameA(level, i, o, used){
    const L = shuffle(HKIND[level]).map(k => { const cx = ["buoy", "gem"].includes(k); for(let t = 0; t < 60; t++){ const q = cx ? sCtx(k, "sweet", { noRate:true, sl:"l" }) : sQ(1, "sweet", { set:{ s1:k, sf:"l", num:"whole" } }); if(!q) continue; const R = SH.derive(q), h = R.h.v, b = R.r != null ? 2 * R.r : Math.min(R.w, R.d); if(!cx && (h / b < .6 || h / b > 1.35)) continue; const sg = "A" + SH.qSig(q); if(used.has(sg) && t < 40) continue; used.add(sg); return { k, q, m:(a => ({ h:a[0], l:a[1], e:a[2] }))(shuffle(["a", "b", "c"])) }; } return null; }).filter(Boolean);
    const third = LVI[level] >= 1, co = x => ["co", "buoy"].includes(x.k);
    const pic1 = (x, key) => shP(x.q, "solid", { v:{ plainL:true, ln:{ h:1, l:1, e:1 } }, scn:{ skip:["Lw*", "Ld*", "Lr*", "LH*", "V*", "rim*"] }, fix:letF(x.m, key), H:220, W:300, u:13.5, maxW:40, k:.94 });
    const row = (n, x, id, key) => `<div class="hgR"><span>${n}</span>${key ? `<b class="cfK">${x.m[id]}</b>` : BX("s")}</div>`;
    const cell = (x, j, key) => `<div class="shC"><div class="shP">${pic1(x, key)}</div>${row("slant height", x, "l", key)}${row("perpendicular height", x, "h", key)}${third ? row(co(x) ? "radius" : "slant edge", x, "e", key) : ""}</div>`;
    return { it:{ q:"name" + i }, full:true, cc:"wsShade", ask:`Three lengths are drawn on each solid. Write the letter of the slant height and the perpendicular height${third ? ", and of the slant edge or the radius" : ""}. Then go over each slant height in colour.`, fig:"",
      body:() => `<div class="shR">${L.map((x, j) => cell(x, j, false)).join("")}</div>`, get bodyKey(){ return `<div class="shR">${L.map((x, j) => cell(x, j, true)).join("")}</div>`; }, ans:() => "", key:"", why:"The perpendicular height goes straight down inside. The slant height goes down the outside: down the middle of a face, or straight down a cone. A slant edge goes to a corner." };
  }
  /* ---------- B: the right triangle inside ---------- */
  const askP = (it, o) => () => shP(it.mq, "ask", o || {});
  function wTriB(level, i, o, used){
    if(level === "spicy" && i % 2 === 0){ const it = freshIt(used, () => hTwo(level, i % 4 ? "perp" : "edge")); return fromF(it, { fig:() => mmSc(it.pic, SCALE()), lines:3 }); }
    const k = i % 2 ? "co" : "sq", it = freshIt(used, () => { const x = hFind(level, "l", k); if(x) x.key = "B" + k + (x.mq.giv || "") + (x.R.sur ? "s" : ""); return x; });
    return fromF(it, { ask:paperText(it.q), fig:askP(it), figKey:askP(it, { v:{ tri:1, solved:true } }), frame:L => frameH(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- C: another length to find ---------- */
  const FLV = { sweet:["h", "h"], mild:["h", "b"], medium:["b", "h", "e"], spicy:["le", "b", "e"] };
  function wLenC(level, i, o, used){
    if(level !== "sweet" && i % 3 === 2){ const it = freshIt(used, () => hCtx(level)); return fromF(it, { ask:it.q, fig:`<div class="drawBox sk"></div>`, figKey:() => shP(it.mq, "ask", { v:{ tri:1, solved:true } }), lines:L => L <= 1 ? 2 : 2 }); }
    const f = at(level, i, FLV[level]), k = i % 2 && f !== "e" && f !== "le" ? "co" : "sq", it = freshIt(used, () => { const x = hFind(level, f, k); if(x) x.key = "C" + f + k + (x.R.sur ? "s" : ""); return x; });
    return fromF(it, { fig:askP(it), figKey:askP(it, { v:{ tri:1, solved:true, whole:f === "b" } }), frame:L => frameH(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- D: square pyramids ---------- */
  const goOver = level => level === "sweet" ? "Go over the height you need in colour. Then find" : level === "mild" ? "Draw the height of one triangle on the pyramid and find it. Then find" : "Find";
  /* one answer line on paper: the parts have lines of their own */
  const oneSA = (level, f) => { const x = f(level); if(!x) return null; if(x.steps[0].fields.length === 1) return x; const F = x.steps[0].fields, j = F.length - 1, y = Object.assign({}, x, { plines:[(x.plines || x.lines)[j].replace(/@F\d+@/, "@F0@")], steps:[Object.assign({}, x.steps[0], { fields:[F[j]] })] }); return y; };
  function wPyrD(level, i, o, used){
    if(level === "sweet" && i % 3 === 2){ const it = freshIt(used, () => pNet(level)); return fromF(it, { fig:() => shP(it.mq, "net", { H:290, maxW:62 }), frame:L => frameP(it, L), lines:1 }); }
    if(level !== "sweet" && i % 3 === 2){ const it = freshIt(used, () => pRow(level)); return fromF(it, { fig:() => mmSc(it.pic, SCALE() * .86), lines:L => L <= 1 ? 1 : 2 }); }
    const it = freshIt(used, () => { const x = oneSA(level, z => pSA(z, i % 2 && LVI[z] ? "dec" : null)); if(x) x.key = "D" + (x.R.sur ? "s" : "e") + x.R.w; return x; }), dp = it.steps[0].fields[0].dp;
    return fromF(it, { ask:goOver(level) + ` the surface area of this square pyramid.${dpQ(dp)}`, fig:() => shP(it.mq, "solid", it.mq.sl === "l" ? Object.assign({ fix:plainF }, bothV) : {}), figKey:() => shP(it.mq, "solid", { v:{ ln:{ h:1, l:1 }, known:["x"] } }), frame:L => frameP(it, L), lines:L => L <= 1 ? 1 : 3 });
  }
  /* ---------- E: rectangular pyramids (Spicy only: Pythagoras twice) ---------- */
  function wRectE(level, i, o, used){
    const roof = i % 2 === 1, it = freshIt(used, () => { const x = roof ? xSA("pc-ctx", "spicy", "roof") : pRect("spicy"); if(x) x.key = "E" + (roof ? "r" : "") + x.R.w; return x; }), q = it.mq;
    return fromF(it, { full:true, cc:"wsCtx", ask:roof ? it.q : it.q, fig:() => shP(q, "solid", {}), frame:null, ans:L => FRL(`Slant height for the ${sN(it.R.w)} ${it.R.u} edges`, lineEl(), U1(it)) + FRL(`Slant height for the ${sN(it.R.d)} ${it.R.u} edges`, lineEl(), U1(it)) + wls(2) + fieldsP(it, L) });
  }
  /* ---------- F: the sector a cone opens into ---------- */
  const SLV = { sweet:["rad", "arc"], mild:["arc", "rad"], medium:["ang", "arc"], spicy:["back", "backh"] };
  function wSecF(level, i, o, used){
    const k = at(level, i, SLV[level]), it = freshIt(used, () => { const x = cSec(level === "sweet" && k === "arc" ? "mild" : level, k); if(x) x.key = "F" + k + (x.mq ? x.mq.r : ""); return x; });
    if(!it.mq) return fromF(it, { fig:`<div class="drawBox sk"></div>`, lines:2, figKey:"" });
    return fromF(it, { ask:it.q.replace("This cone is cut", "Imagine that this cone is cut"), fig:() => shP(it.mq, "solid", bothV), figKey:() => shP(it.mq, k === "ang" ? "frac" : "arc", { H:260, maxW:70 }), frame:L => k === "arc" ? L === 0 ? FRL("Curved edge", `2 × π × ${BX("s")}`) : wls(1) : k === "ang" ? wls(1) : "", lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- G: cones ---------- */
  function wConeG(level, i, o, used){
    const cl = i % 2 === 1, it = freshIt(used, () => { const x = oneSA(level, z => cl ? cSA(z, LVI[z] >= 2 && i % 4 > 1 ? "any" : null) : cCur(z, LVI[z] >= 2 && i % 4 > 1 ? "any" : null)); if(x) x.key = "G" + cl + (x.R.sur ? "s" : "") + (x.form || ""); return x; }), f = it.steps[0].fields[0];
    return fromF(it, { ask:goOver(level).replace("the height of one triangle on the pyramid", "the slant height on the cone").replace("the height you need", "the length you need") + (cl ? " the surface area of this <b>closed</b> cone." : " the area of the <b>curved surface</b> of this cone.") + (f.t === "pi" ? FORMQ.pi : dpQ(f.dp)), fig:() => shP(it.mq, "solid", it.mq.sl === "l" ? Object.assign({ fix:plainF }, bothV) : {}), figKey:() => shP(it.mq, "solid", { v:{ ln:{ h:1, l:1 }, known:["x"] } }), frame:L => frameC(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- H: spheres and half spheres ---------- */
  const BLV = { sweet:["sp", "bo"], mild:["sp", "he"], medium:["he", "sp"], spicy:["he", "bo"] };
  function wBallH(level, i, o, used){
    if(i % 3 === 2){ const it = freshIt(used, () => level === "sweet" || level === "mild" ? bCirc(level) : bDbl(level)); if(it.steps[0].t === "mc") return fromMC(it, { fig:"" }); return fromF(it, { fig:it.pic ? () => mmSc(it.pic, SCALE() * .9) : "", lines:1 }); }
    const k = at(level, i, BLV[level]), it = freshIt(used, () => { const x = k === "sp" ? bSA(level) : bHalf(level, k); if(x) x.key = "H" + k + x.mq.r + x.mq.giv; return x; });
    return fromF(it, { fig:() => shP(it.mq, "solid", { H:210 }), frame:L => frameB(it, L), lines:L => L <= 1 ? 1 : 2 });
  }
  /* ---------- I: which surfaces count? ---------- */
  const ILV = { sweet:["silo", "post"], mild:["buoy", "silo", "gem"], medium:["gas", "buoy", "silo"], spicy:["buoy", "gas", "silo"] };
  const NMC = { silo:["Tick the surfaces that are painted.", "What area is painted?"], buoy:["Tick the surfaces that are painted.", "What area is painted?"], gas:["Tick the surfaces that are painted.", "What area is painted?"], gem:["Tick the surfaces that are polished.", "What area is polished?"], post:["Tick the surfaces that are varnished.", "What area is varnished?"] };
  function wCoverI(level, i, o, used){
    const c = at(level, i, ILV[level]), it = freshIt(used, () => { const x = xSA("so-add", level, c, { pre:false }); if(x) x.key = "I" + c; return x; }), R = it.R, sf = shuffle(R.sf), row = key => `<div class="ticks ind">${sf.map(s => `<span class="nw2">${key ? `<b class="cfK">${s.on ? "✓" : "✗"}</b>` : BX("s")} ${lc(s.nm)}</span>`).join("")}</div>`, q0 = it.q.replace(NMC[c][1], NMC[c][0] + " " + NMC[c][1]);
    return fromF(it, { full:true, cc:"wsCtx", ask:q0, fig:() => shP(it.mq, "solid", Object.assign({ H:300, k:.92 }, it.mq.sl === "l" && it.mq.h != null ? bothV : {})), figKey:() => shP(it.mq, "cover", { H:300, k:.92, scn:{ skip:["hidn"] } }),
      ans:L => row(false) + (L <= 1 ? frameX(it, L) : wls(3)) + fieldsP(it, L), key:row(true) + keyOf(it) });
  }
  /* ---------- J: in context ---------- */
  const JLV = { sweet:["tent", "dome", "hat"], mild:["lsilo", "hat", "tent"], medium:["lgas", "ctent", "lsilo"], spicy:["croof", "lsilo", "lgas"] };
  function wCtxJ(level, i, o, used){
    const c = at(level, i, JLV[level]), it = freshIt(used, () => { const x = c[0] === "l" ? bLit(level, c.slice(1)) : c === "ctent" || c === "croof" ? pCost(level, c.slice(1)) : xSA("pc-ctx", level, c, { pre:false }); if(x) x.key = "J" + c; return x; }), lit = c[0] === "l", cost = c[0] === "c";
    return fromF(it, { full:true, cc:"wsCtx", ask:L => it.q + (L >= 2 ? " Draw a sketch first." : ""), fig:L => L <= 1 ? shP(it.mq, "solid", Object.assign({ H:270 }, it.mq.sl === "l" && it.mq.h != null ? bothV : {})) : `<div class="drawBox sk"></div>`, figKey:() => shP(it.mq, "solid", { H:270, v:it.mq.h != null && !it.R.C.rect ? { ln:{ h:1, l:1 } } : {} }),
      ans:L => (L <= 1 ? frameX(it, L) + (lit ? FRL("Area", L === 0 ? BX("w") : lineEl(), U2(it)) + FRL("Litres", L === 0 ? `${BX("w")} ÷ ${BX("s")} = ${BX("w")}` : lineEl()) : cost ? FRL("Cost", lineEl()) : "") : wls(4)) + fieldsP(it, L) });
  }
  /* ---------- K: spot the mistake ---------- */
  function wMisK(level, i, o, used){ const f = [pMis, bMis, hMis][i % 3], it = freshIt(used, () => f(level)); return fromMC(it, { fix:true, fig:it.pic ? () => mmSc(it.pic, SCALE() * .86) : "" }); }
  /* ---------- L: backwards (Medium or Spicy) ---------- */
  function wBackL(level, i, o, used){ const f = i % 2 ? bBack : pBack, it = freshIt(used, () => f(level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:"", lines:L => L <= 2 ? 3 : 4 }); }
  /* ---------- M: three to make, a page each, at their true size: cut, roll or fold, glue ---------- */
  const MM = 10, TAB = 8, AT = 5;                         /* 1 cm is 10 mm; a glue tab is 8 mm deep; the small tabs on a curved edge 5 mm */
  /* both cones use exactly the same amount of card for the curved surface, 30π cm²: one stands tall, one is wide */
  const MK = { tall:{ r:2.5, l:12, nm:"tall cone" }, wide:{ r:4, l:7.5, nm:"wide cone" }, pyr:{ b:6, l:5, h:4, nm:"square pyramid" } };
  const pf = p => p[0].toFixed(3) + "," + p[1].toFixed(3);
  function svgCone(kind, L, k){
    k = k || 1; const T = MK[kind], R = T.l * MM, r = T.r * MM, th = 2 * PIN * T.r / T.l, half = th / 2;
    /* the sector hangs from its point: the middle of its curved edge is straight down */
    const mid = PIN / 2, a0 = mid - half, a1 = mid + half, P = (a, d) => [d * Math.cos(a), d * Math.sin(a)], O = [0, 0], A = P(a0, R), B = P(a1, R), big = th > PIN ? 1 : 0;
    const n = Math.max(10, Math.round(R * th / 11)), w = th / n; let h = "", pts = [O, A, B];
    /* small tabs all along the curved edge, to hold the circle */
    for(let i = 0; i < n; i++){ const x = a0 + i * w, y = x + w, c = w * .17; h += `<path class="gT" d="M${pf(P(x, R))} L${pf(P(x + c, R + AT))} L${pf(P(y - c, R + AT))} L${pf(P(y, R))} A${R} ${R} 0 0 0 ${pf(P(x, R))}Z"/>`; pts.push(P(x + c, R + AT), P(y - c, R + AT)); }
    /* one long tab on a straight edge, to close the cone */
    { const v = [Math.cos(a0), Math.sin(a0)], nn = [v[1], -v[0]], q = (d, z) => [v[0] * d + nn[0] * z, v[1] * d + nn[1] * z], t = [q(R * .12, 0), q(R * .2, TAB), q(R * .9, TAB), q(R * .97, 0)]; h += `<polygon class="gT" points="${t.map(pf).join(" ")}"/>`; pts.push(...t); const m = q(R * .56, TAB * .5), deg = Math.atan2(v[1], v[0]) * 180 / PIN; h += `<text class="gG" text-anchor="middle" transform="translate(${m[0].toFixed(2)} ${m[1].toFixed(2)}) rotate(${deg.toFixed(2)})" y="1">glue</text>`; }
    h += `<path class="gF" d="M0 0 L${pf(A)} A${R} ${R} 0 ${big} 1 ${pf(B)}Z"/><path class="gD" fill="none" d="M${pf(A)} A${R} ${R} 0 ${big} 1 ${pf(B)}"/>${[[0, .12, "gC"], [.12, .97, "gD"], [.97, 1, "gC"]].map(([s, e, c]) => `<line class="${c}" x1="${(A[0] * s).toFixed(3)}" y1="${(A[1] * s).toFixed(3)}" x2="${(A[0] * e).toFixed(3)}" y2="${(A[1] * e).toFixed(3)}"/>`).join("")}<line class="gC" x1="0" y1="0" x2="${B[0].toFixed(3)}" y2="${B[1].toFixed(3)}"/>`;
    /* the circle for the base: beside the point of a thin sector, under a wide one */
    const c0 = kind === "tall" ? [-(r + 2.5 + r * Math.sin(half)) / Math.cos(half), r] : [-1.2 * r, Math.sqrt((R + AT + 3 + r) ** 2 - 1.44 * r * r)]; h += `<circle class="gF e gC" cx="${c0[0].toFixed(3)}" cy="${c0[1].toFixed(3)}" r="${r}"/><circle cx="${c0[0].toFixed(3)}" cy="${c0[1].toFixed(3)}" r=".6" fill="#111827"/>`; pts.push([c0[0] - r, c0[1] - r], [c0[0] + r, c0[1] + r]);
    for(let i = 0; i <= 24; i++) pts.push(P(a0 + th * i / 24, R));
    h += `<text class="gN" x="0" y="${(R * .62).toFixed(1)}" text-anchor="middle">curved surface</text><text class="gN" x="${c0[0].toFixed(1)}" y="${(c0[1] + r * .5).toFixed(1)}" text-anchor="middle">base</text>`;
    if(L === 0){ const m = P(a1, R * .55), dg = Math.atan2(-B[1], -B[0]) * 180 / PIN; h += `<text class="gL" text-anchor="middle" transform="translate(${m[0].toFixed(2)} ${m[1].toFixed(2)}) rotate(${(kind === "tall" ? Math.atan2(B[1], B[0]) * 180 / PIN + 180 : dg).toFixed(2)})" y="${kind === "tall" ? 5 : 5}">${sN(T.l)} cm</text><line class="gH" x1="${c0[0].toFixed(3)}" y1="${c0[1].toFixed(3)}" x2="${(c0[0] + r).toFixed(3)}" y2="${c0[1].toFixed(3)}"/><text class="gL" x="${(c0[0] + r / 2).toFixed(2)}" y="${(c0[1] - 1.8).toFixed(2)}" text-anchor="middle">${sN(T.r)} cm</text>`; }
    return boxS(h, pts, k, kind);
  }
  function boxS(h, pts, k, kind){ const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1])), W = x1 - x0 + 1, H = y1 - y0 + 1; return `<svg class="mmNet" viewBox="${(x0 - .5).toFixed(3)} ${(y0 - .5).toFixed(3)} ${W.toFixed(3)} ${H.toFixed(3)}" width="${(W * k).toFixed(3)}mm" height="${(H * k).toFixed(3)}mm" data-kind="${kind}">${h}</svg>`; }
  function svgPyr(L, k){
    k = k || 1; const T = MK.pyr, b = T.b * MM, l = T.l * MM, a = b / 2, Q = [[-a, -a], [a, -a], [a, a], [-a, a]], N = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let h = "", pts = Q.slice(), lines = "";
    N.forEach((n, i) => { const p = Q[i], q = Q[(i + 1) % 4], ap = [n[0] * (a + l), n[1] * (a + l)], v = [ap[0] - q[0], ap[1] - q[1]], len = Math.hypot(...v), d = [v[0] / len, v[1] / len], o = [-d[1], d[0]], s = o[0] * (p[0] - q[0]) + o[1] * (p[1] - q[1]) > 0 ? -1 : 1, z = (t, e) => [q[0] + d[0] * t + o[0] * s * e, q[1] + d[1] * t + o[1] * s * e], tb = [z(2, 0), z(8, TAB * .8), z(len - 13, TAB * .8), z(len - 5, 0)];
      /* each triangle has one glue tab, on the edge it shares with the next one */
      h += `<polygon class="gT" points="${tb.map(pf).join(" ")}"/>`; pts.push(ap, ...tb); const m = z(len * .45, TAB * .4), dg = Math.atan2(d[1], d[0]) * 180 / PIN; h += `<text class="gG" text-anchor="middle" transform="translate(${m[0].toFixed(2)} ${m[1].toFixed(2)}) rotate(${(dg > 90 || dg < -90 ? dg + 180 : dg).toFixed(2)})" y="1">glue</text>`;
      lines += `<polygon class="gF" points="${[p, q, ap].map(pf).join(" ")}"/>` + `<line class="gC" x1="${p[0]}" y1="${p[1]}" x2="${ap[0]}" y2="${ap[1]}"/>${[[0, 2, "gC"], [2, len - 5, "gD"], [len - 5, len, "gC"]].map(([s, e, c]) => { const a1 = z(s, 0), b1 = z(e, 0); return `<line class="${c}" x1="${a1[0].toFixed(3)}" y1="${a1[1].toFixed(3)}" x2="${b1[0].toFixed(3)}" y2="${b1[1].toFixed(3)}"/>`; }).join("")}`; });
    h += `<polygon class="gF e" points="${Q.map(pf).join(" ")}"/>` + lines + Q.map((p, i) => { const q = Q[(i + 1) % 4]; return `<line class="gD" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join("") + `<text class="gN" x="0" y="1.6" text-anchor="middle">base</text>`;
    if(L === 0) h += `<text class="gL" x="0" y="${a - 2}" text-anchor="middle">${sN(T.b)} cm</text><line class="gH" x1="0" y1="${a}" x2="0" y2="${a + l}"/><text class="gL" x="1.6" y="${a + l * .4}">${sN(T.l)} cm</text>`;
    return boxS(h, pts, k, "pyr");
  }
  function wMakeM(level, i, o, used){
    const kind = ["tall", "wide", "pyr"][i % 3], T = MK[kind], pyr = kind === "pyr", svg = pyr ? svgPyr : (L, k) => svgCone(kind, L, k), n = sN, C = pyr ? 0 : T.r * T.l, B = pyr ? 0 : T.r * T.r, hp = pyr ? T.h : Math.sqrt(T.l * T.l - T.r * T.r), sa = pyr ? T.b * T.b + 2 * T.b * T.l : C + B;
    const ask = L => `<b>Make a ${T.nm}.</b> ${L === 0 ? "The lengths are marked." : "Measure the lengths you need with a ruler."} Find its surface area before you cut it out${L >= 1 ? ", and work out how high it will stand" : ""}.`;
    const fr = L => L >= 2 ? kind === "wide" ? "" : wls(pyr ? 2 : 1) : pyr ? `<div class="fr2">` + FRL("Base", `${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("Four triangles", `4 × ½ × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + `</div>` : `<div class="fr2">` + FRL("Curved surface", `π × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("Circle", `π × ${SQX} = ${BX("w")}`) + `</div>`;
    const how = pyr ? "Cut along the solid lines. Fold every dashed line. Glue each tab inside the next triangle." : "Cut along the solid lines. Fold every tab in. Roll the sector until its straight edges meet, and glue the long tab inside. Then glue the circle onto the small tabs.";
    const then = { sweet:pyr ? "Stand it up and measure its height. Is that the slant height or the perpendicular height? Why isn’t it 5 cm?" : "Which edge went around the circle? Stand the cone up and measure its height. Why is it less than the radius of the sector?", mild:"Stand it up and measure its height. How close is your answer?", medium:pyr ? "Stand it up and measure its height, then a slant edge. Check both with Pythagoras’ theorem." : "The tall cone and the wide cone use the same amount of card for their curved surfaces. Show why.", spicy:pyr ? "What slant height would make the surface area exactly twice as big, on the same base?" : "Work out the angle of the sector you would need for a cone with a radius of 3 cm and a perpendicular height of 4 cm. Then make it." }[level];
    const wh = pyr ? `Height: √(5² − 3²) = 4 cm. Slant edge: √(5² + 3²) = √34 ≈ 5.8 cm. Twice the area: 192 = 36 + 12 × l, so l = 13 cm.` : `Height: √(${n(T.l)}² − ${n(T.r)}²) = √${SH.vq(T.l * T.l - T.r * T.r)} ≈ ${n(rd(hp, 1))} cm. Tall: π × 2.5 × 12 = 30π. Wide: π × 4 × 7.5 = 30π. A cone with r = 3 cm and height 4 cm has a slant height of 5 cm, so its sector is 3/5 of a circle: 216°.`;
    return { it:{ q:"make" + kind }, full:true, cc:"wsMake", ask, fig:"", body:L => `<div class="netBox">${svg(L)}${kind === "wide" ? `<div class="mkSide">${L >= 2 ? wls(2) : ""}${RULP}</div>` : ""}</div>`, bodyKey:`<div class="netBox">${svg(0, .42)}</div>`,
      ans:L => fr(L) + `<div class="mk2 ind">${L >= 1 ? `<div class="mrow">${PRE("Height ≈")}<span class="ln"></span><span class="wd tl">cm</span></div>` : ""}<div class="mrow">${PRE("Surface area =")}<span class="ln"></span><span class="wd tl">cm²</span></div></div><div class="howP ind"><b>Make it:</b> ${how} <b>Then:</b> ${then}</div>${kind === "wide" ? "" : RULP}`,
      key:pyr ? `Surface area = <b>96</b> cm²` : `Surface area = <b>${n(C)}π + ${n(B)}π = ${n(sa)}π ≈ ${n(rd(sa * PIN, 1))}</b> cm²`, why:wh };
  }
  const RUL = `<svg class="mmNet rul" viewBox="-1 -1 52 6" width="52mm" height="6mm"><path d="M0 0V4M50 0V4M0 2H50" fill="none" stroke="#111827" stroke-width=".4"/>${[1, 2, 3, 4].map(i => `<path d="M${i * 10} 1V3" stroke="#111827" stroke-width=".3"/>`).join("")}</svg>`;
  const RULP = `<div class="rulP ind">${RUL}<span>This line is 5 cm. If it isn’t, print again at 100%.</span></div>`;
  /* ---------- N: fluency ---------- */
  function wFluN(level, i, o, used){
    const n = sN, P = [() => { const r = rnd(2, 9), l = rnd(r + 1, 15); return { q:`Cone, r = ${r}, l = ${l} cm: curved surface, in terms of π:`, a:`${r * l}π cm²` }; }, () => { const r = rnd(2, 9); return { q:`Sphere, r = ${r} cm, in terms of π:`, a:`${4 * r * r}π cm²` }; }, () => { const r = rnd(2, 8); return { q:`Closed half sphere, r = ${r} m, in terms of π:`, a:`${3 * r * r}π m²` }; }, () => { const b = 2 * rnd(2, 6), l = rnd(b / 2 + 1, 14); return { q:`One triangle, base ${b} cm, slant height ${l} cm:`, a:`${n(b * l / 2)} cm²` }; },
      () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]); return { q:`Cone, r = ${a}, height ${b} cm: slant height:`, a:`${c} cm` }; }, () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 9, 15]]); return { q:`Square pyramid, side ${2 * a}, height ${b} m: slant height:`, a:`${c} m` }; }, () => { const b = 2 * rnd(2, 5), l = rnd(b / 2 + 1, 12); return { q:`Square pyramid, side ${b}, slant height ${l} cm: surface area:`, a:`${b * b + 2 * b * l} cm²` }; }];
    return fluP(shuffle(P.map(f => f())).slice(0, 6));
  }
  const NEEDM = o => !o.levels.some(l => l === "medium" || l === "spicy"), upM = f => mk((l, i, o, u) => f(LVI[l] < 2 ? "medium" : l, i, o, u)), NEEDS2 = o => !o.levels.includes("spicy");
  const TYPES = [
    { k:"A", col:"#7c3aed", bg:"#faf5ff", n:1, title:"Which height is which?", desc:"Four solids with three lengths drawn on each: write the letter of the slant height and the perpendicular height. From Mild, the slant edge or the radius as well.",
      ex:() => `the slant height runs down the outside`, head:() => "Which height is which?", cols:() => 1, make:mk(wNameA), card },
    { k:"B", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Find the slant height", desc:"The right triangle inside: half of the side (or the radius), the perpendicular height, and Pythagoras’ theorem. At Spicy, two triangles in a row.",
      ex:() => radify("√(12² + 5²) = 13"), head:() => "Use the right triangle inside to find the slant height.", cols:two, make:mk(wTriB), card },
    { k:"C", col:"#0f766e", bg:"#f0fdfa", n:2, title:"Another length", desc:"A perpendicular height, a side of the base, a radius or a slant edge. Every third one is in context, with a box to sketch in.",
      ex:() => radify("√(13² − 12²) = 5, so the side is 10"), head:() => "Add the squares, or take away?", cols:two, make:mk(wLenC), card },
    { k:"D", col:"#2563eb", bg:"#eff6ff", n:2, title:"Square pyramids", desc:"Sweet: both heights are given, so choose. Mild: draw the slant height, then find it. Nets, and pyramids with five, six and eight sides.",
      ex:() => `10² + 4 × ½ × 10 × 13 = 360`, head:() => "The base, and four triangles.", cols:two, make:mk(wPyrD), card },
    { k:"E", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Rectangular pyramids", desc:"Two slant heights, so Pythagoras’ theorem twice. Spicy only.", na:NEEDS2, naWhy:"Tick Spicy for this section",
      ex:() => `two slant heights, two pairs of triangles`, head:() => "Find both slant heights first.", cols:() => 1, make:mk((l, i, o, u) => wRectE("spicy", i, o, u)), card },
    { k:"F", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Open a cone", desc:"The sector a cone opens into: its radius, its curved edge, its angle, and at Spicy a sector rolled up into a cone.",
      ex:() => `r = 3, l = 5: the sector is 216°`, head:() => "The sector a cone opens into.", cols:two, make:mk(wSecF), card },
    { k:"G", col:"#0891b2", bg:"#ecfeff", n:2, title:"Cones", desc:"The curved surface, then closed cones. Decimals at Sweet and Mild; answers in terms of π and square roots mixed in from Medium.",
      ex:() => `π × 6 × 10 + π × 6² = 96π`, head:() => "The curved surface is π × r × l.", cols:two, make:mk(wConeG), card },
    { k:"H", col:"#ea580c", bg:"#fff7ed", n:2, title:"Spheres and half spheres", desc:"4 × π × r², half of it, and half of it with the flat circle. Every third one is about four circles, or what a longer radius does.",
      ex:() => `4 × π × 5² = 100π ≈ 314.2`, head:() => "A sphere is four circles.", cols:two, make:mk(wBallH), card },
    { k:"I", col:"#be185d", bg:"#fdf2f8", n:1, title:"Which surfaces count?", desc:"Solids joined together: a silo, a buoy, a gas tank, a bead and a trophy base. Tick the surfaces that count, find each one, then add.",
      ex:() => `the circle where they join is inside`, head:() => "Tick the surfaces that count, then add them.", cols:() => 1, make:mk(wCoverI), card },
    { k:"J", col:"#a16207", bg:"#fefce8", n:1, title:"In context", desc:"Tents, party hats, a glass dome, tiles, and litres of paint to buy (round up). From Medium: a box to sketch in, and costs.",
      ex:() => `7.3 litres are needed: buy 8`, head:() => "Work it out, then answer the question.", cols:() => 1, make:mk(wCtxJ), card },
    { k:"K", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"The height inside used for a triangle, a can’s formula for a cone, a hidden circle counted, the diameter for the radius. Circle what went wrong, then fix it.",
      ex:() => `½ × 10 × 12? 12 is inside the pyramid`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisK), card },
    { k:"L", col:"#9f1239", bg:"#fff1f2", n:2, title:"Backwards", desc:"The area is given (exactly, in terms of π): find a slant height, a radius, a side or a perpendicular height. Medium and Spicy only.", na:NEEDM, naWhy:"Tick Medium or Spicy for this section",
      ex:() => `4 × π × r² = 144π: r² = 36, r = 6`, head:() => "Work backwards from the area.", cols:two, make:upM(wBackL), card },
    { k:"M", col:"#15803d", bg:"#f0fdf4", n:3, max:3, off:true, tag:"make it", tagCls:"extra", title:"Make it: two cones and a pyramid", desc:"Two sectors to cut out and roll, one into a tall cone and one into a wide cone, and a square pyramid to fold, all with glue tabs: one on each A4 page, at true size. Print at 100%, on card if you can.",
      ex:() => `tall cone · wide cone · square pyramid`, head:() => "Find its surface area, then make it.", cols:() => 1, make:mk(wMakeM), card },
    { k:"N", col:"#334155", bg:"#f8fafc", n:1, max:4, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick ones in words, with no picture: sketch one if it helps.",
      ex:() => `sphere, r = 3: 36π`, head:() => "Quick ones.", cols:() => 1, make:mk(wFluN), card }
  ];
  function example(){
    const q = { tab:2, k:"sq", w:10, d:10, h:12, sl:"h", u:"cm" };
    let pic0 = ""; try{ pic0 = shP(q, "solid", { H:230, maxW:40, k:.86, v:{ ln:{ h:1, l:1 } }, scn:{ skip:["Vl"] } }); } catch(e){ if(window.__ABQ_DEBUG__) console.error(e); }
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example</div>`
      + `<div class="exLine"><span class="k">WHICH HEIGHT?</span>${W("Each triangle needs the slant height (orange). 12 cm is the perpendicular height, inside.")}</div>`
      + `<div class="exLine"><span class="k">FIND IT</span><span class="nw">Half of 10 is 5. (slant height)² = 12² + 5² = 169, so it is 13 cm.</span></div>`
      + `<div class="exLine"><span class="k">ADD THE FACES</span><span class="nw">10 × 10 + 4 × ½ × 10 × 13 = 100 + 260 = 360 cm²</span></div></div></div>`;
  }
  startPage({ title:"Pyramids, Cones and Spheres", paper:"Pyramids, Cones and Spheres", code:"Stage 5 · MA5-ARE-P-01",
    types:TYPES, levels:LV_(["the slant height is given, whole numbers, a frame for every step", "find the slant height first, diameters, one decimal place", "square roots, answers in terms of π, contexts", "rectangular pyramids, exact answers, backwards"]), example,
    yourTurn:n => [
      `Find a cone at home: a party hat, a funnel or an ice-cream cone. Measure its radius and its slant height, then find the area of its curved surface.`,
      `Draw a square pyramid. Choose its side and its perpendicular height, then swap with a partner and find each other’s slant height.`,
      `Two cones use the same amount of card, but one has a radius twice as long as the other. What can you say about their slant heights?`,
      `Peel an orange in small pieces and fill circles as wide as the orange with the peel. How many circles can you fill?`,
      `Draw a solid made from a cone and half of a sphere. Which surfaces can you paint? Which one is hidden?`
    ][n % 5],
    api:{ wNameA, wTriB, wLenC, wPyrD, wRectE, wSecF, wConeG, wBallH, wCoverI, wCtxJ, wMisK, wBackL, wMakeM, wFluN, svgCone, svgPyr, MK } });
