  /* =====================================================================
     NETS AND SURFACE AREA — the paper's sections (tools/area-a-quiz/ws/
     nets.js). The order is the teaching tools': Open It Out (A lengths on
     a net, B is it a net?, C finish the net, D surface area face by face, E
     one strip and two ends), then Unroll It (F the label, G cylinders, H
     joined solids, I pipes and holes), then both: J in context, K spot the
     mistake, L backwards, M true-size nets to cut out and fold (off until
     ticked: a page each), N fluency (off).
     ===================================================================== */
  const oiP = (q, step, o) => picP("oio", q, step, Object.assign({ aria:"The solid for this question" }, o || {}));
  const urP = (q, step, o) => picP("uri", q, step, Object.assign({ aria:"The solid for this question" }, o || {}));
  const nx = n => n > 1 ? `${n} × ` : "";
  /* a box for every number: each different face, then all of them */
  function frameN(it, L){
    const u = oU(it.R);
    return it.R.G.map(g => FRL(g.sh || g.nm, L === 0 ? `${nx(g.n)}${gaps(g.n > 1 && /\+/.test(g.fm) ? `(${g.fm})` : g.fm)} = ${BX("w")}` : lineEl(), UNP(u))).join("");
  }
  function frameU(it, L){
    const R = it.R, u = uU(R);
    let h = it.mq.giv === "d" ? FRL("r", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lineEl("sh"), UNP(R.u)) : "";
    if(R.touch){
      h += FRL(R.D.low, lineEl(), UNP(u)) + FRL(R.D.up, lineEl(), UNP(u)) + FRL("hidden", L === 0 ? `2 × ${gaps(R.touch.fT)} = ${BX("w")}` : `2 × ${lineEl()}`, UNP(u));
      return h;
    }
    return h + R.G.map(g => FRL(L === 0 ? g.nm.replace(/curved surface/, "curved") : g.nm, L === 0 ? `${nx(g.n)}${gaps(g.n > 1 && / − /.test(g.fT) ? `(${g.fT})` : g.fT)} = ${BX("w")}` : lineEl(), UNP(u))).join("");
  }
  /* ---------- A: lengths on a net ---------- */
  function wLenA(level, i, o, used){
    const it = freshIt(used, () => { const x = nLen(level === "spicy" ? "medium" : level); if(x) x.key = "len" + x.R.sol.s.cs; return x; });
    return fromF(it, { full:true, cc:"wsLen", ask:`Here is a ${it.R.sol.nm} and its net. How long is the thick edge, marked <b class="cUnk">?</b> on the net?`, fig:() => ePicN(it.mq), ans:L => (L >= 1 ? wls(1) : "") + `<div class="${L <= 1 ? "ptAns" : "mrow"} ind"><span class="cUnk mpre">?</span> = ${L <= 1 ? BX("w") : `<span class="ln sh"></span>`}${UNP(it.R.u)}</div>`,
      key:`<span class="cUnk">?</span> = <b>${valKey(it.steps[0].fields[0])}</b> ${it.R.u}`, whyKey:it.steps[0].why().replace(/the pink edge/g, "the marked edge") });
  }
  const ePicN = q => picP("oio", q, "lenq", { set:{ pred:true }, hide:{}, W:620, H:250, wide:true, maxW:118, aria:"A solid and its net" });
  /* ---------- B: is it a net? ---------- */
  function wNetB(level, i, o, used){
    if(i % 2 === 1){
      const it = freshIt(used, () => nWhich(level)), s = it.steps[0], k = s.opts.findIndex(x => x.ok);
      return { it, full:true, cc:"wsPics", ask:paperText(it.q) + " Circle the letter.", fig:() => mmSc(it.pic, SCALE() * .95), body:`<div class="picsP">${s.opts.map((x, j) => `<div class="picP"><span class="mcL">${"ABCD"[j]}</span>${mmSc(x.h, .1)}</div>`).join("")}</div>`, ans:() => "", key:`<b>${"ABCD"[k]}</b>`, why:s.opts.map((x, j) => x.ok ? "" : `${"ABCD"[j]}: ${lc(String(x.why || "").replace(/^In that one, /, ""))}`).filter(Boolean).join(" ") };
    }
    const it = freshIt(used, () => nIs(level));
    return fromMC(it, { fig:() => oiP(it.mq, "solid", { H:210 }), why:level !== "sweet" });
  }
  /* ---------- C: finish the net: a face is missing ---------- */
  function wDrawC(level, i, o, used){
    const kinds = { sweet:["cube"], mild:["cube", "box"], medium:["box", "rtri"], spicy:["box", "rtri"] }[level], kd = at(level, i, kinds);
    for(let t = 0; t < 80; t++){
      const s = kd === "cube" ? { cs:"box", p:{ w:2, h:2 }, d:2 } : kd === "box" ? { cs:"box", p:{ w:rnd(2, 4), h:rnd(1, 3) }, d:rnd(2, 4) } : { cs:"rtri", p:{ a:4, b:3 }, d:rnd(2, 4) };
      if(kd === "box" && new Set([s.p.w, s.p.h, s.d]).size < 3) continue;
      const sol = OI.makeSol(s), N = OI.makeNet(s, true), leaf = shuffle(N.tree.filter(x => x.par != null && !N.tree.some(y => y.par === x.f))).find(x => kd !== "rtri" || x.f === sol.F || x.f === sol.K); if(!leaf) continue;
      const L0 = OI.layNet(sol, N.tree), b0 = OI.bbox(L0.map(x => x.pts).flat()), tn = b0.y1 - b0.y0 > b0.x1 - b0.x0 + .1 ? p => p.map(z => [z[1], -z[0]]) : p => p;          /* a tall net is turned to lie across the card */
      const P0 = L0.filter(x => x.f !== leaf.f).map(x => tn(x.pts)), on = z => Math.abs(z * 1 - Math.round(z)) < 1e-6;
      if(!P0.concat([tn(L0.at[leaf.f].pts)]).every(p => p.every(z => on(z[0]) && on(z[1])))) continue;
      const places = [L0.at[leaf.f].pts].concat(OI.docksFor(sol, N.tree, leaf.f).filter(d => OI.checkNet(sol, d.tree).ok).map(d => d.pts)).map(tn); if(!places.some(p => p.every(z => on(z[0]) && on(z[1])))) continue;
      const all = P0.concat(places).flat(), x0 = Math.floor(Math.min(...all.map(p => p[0])) + 1e-6) - 1, x1 = Math.ceil(Math.max(...all.map(p => p[0])) - 1e-6) + 1, y0 = Math.floor(Math.min(...all.map(p => p[1])) + 1e-6) - 1, y1 = Math.ceil(Math.max(...all.map(p => p[1])) - 1e-6) + 1, c = 5; if((x1 - x0) * c > 76) continue;
      const sig = "C" + kd + P0.map(p => p.flat().map(Math.round).join()).join("|"); if(used.has(sig)) continue; used.add(sig);
      const X = p => ((p[0] - x0) * c).toFixed(2) + "," + ((y1 - p[1]) * c).toFixed(2), W = (x1 - x0) * c, H = (y1 - y0) * c;
      const svg = key => { let h = `<svg class="mmGrid" viewBox="-.5 -.5 ${W + 1} ${H + 1}" width="${W + 1}mm" height="${H + 1}mm">`; for(let x = 0; x <= W + .01; x += c) h += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`; for(let y = 0; y <= H + .01; y += c) h += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
        h += P0.map(p => `<polygon class="nF" points="${p.map(X).join(" ")}"/>`).join(""); if(key) h += places.map(p => `<polygon class="nK" points="${p.map(X).join(" ")}"/>`).join(""); return h + "</svg>"; };
      const nm = sol.cube ? "cube" : sol.nm, n = places.length;
      return { it:{ q:sig }, cc:"wsGrid", ask:L => `One face of this net of a ${nm} is missing. Draw it on the grid so that the net folds up.${L >= 1 ? " How many different places could it go?" : ""}`, fig:() => svg(false), figKey:() => svg(true),
        ans:L => L >= 1 ? `<div class="ptAns ind"><span class="wt">Places:</span>${BX("s")}</div>` : "", key:n === 1 ? "There is only one place." : `Any one of these ${n > 12 ? n : wordN(n)} places.`, why:"" };
    }
    return null;
  }
  /* ---------- D: surface area, face by face ---------- */
  function wSAD(level, i, o, used){
    const kinds = { sweet:["box", "rtri", "sq"], mild:["rtri", "box", "itri"], medium:["itri", "trap", "house", "rtri"], spicy:["house", "L", "rtrap", "trap"] }[level], k = at(level, i, kinds);
    const it = freshIt(used, () => { const x = nSA(level, k); if(x) x.key = "sa" + k; return x; }), cube = it.R.sol.cube;
    return fromF(it, { fig:() => oiP(it.mq, "solid", { H:255 }), frame:L => frameN(it, L), lines:L => L <= 1 ? 1 : L + 1 });
  }
  /* ---------- E: one strip and two ends ---------- */
  function wStripE(level, i, o, used){
    if(level === "medium" || level === "spicy"){ const it = freshIt(used, () => nStrip(level)); if(it) return fromF(it, { fig:"", frame:L => FRL("Strip", `${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("Two ends", `2 × ${BX("s")} = ${BX("w")}`), lines:L => L <= 1 ? 1 : L }); }
    for(let t = 0; t < 60; t++){
      const s = oSolid(level, level === "sweet" ? ["rtri"] : ["itri", "rtri", "trap"]); if(!s) continue; const sol = OI.makeSol(s), q = { tab:4, s, nt:[Math.floor(sol.n / 2), 0, 0], u:"cm", py:false }, R = OI.derive(q); if(R.miss && R.miss.length) continue;
      const sig = "E" + JSON.stringify(s); if(used.has(sig)) continue; used.add(sig);
      const per = sol.L.map(vsN).join(" + "), A = rd(sol.per * sol.d, 4), U = "cm²";
      return { it:{ q:sig, R, mq:q }, full:true, cc:"wsLen", ask:`The ${wordN(sol.n)} rectangles of this ${sol.nm} make one long strip. Find the area of the strip, then add the two ends.`, fig:() => picP("oio", q, "strip", { set:{ alt:true }, hide:{}, W:560, H:230, wide:true, maxW:100 }),
        ans:L => L <= 1 ? `<div class="hintR">Around the end:</div>` + FRL("", `${L === 0 ? gaps(per) + " = " : ""}${BX("w")}`, UNP("cm")) + FRL("Strip", `${BX("s")} × ${BX("s")} = ${BX("w")}`, UNP(U)) + FRL("Two ends", `2 × ${BX("s")} = ${BX("w")}`, UNP(U)) + `<div class="ptAns ind"><span class="wt">Surface area =</span>${BX("w")}${UNP(U)}</div>` : wls(3) + PLINE("Surface area =", U),
        key:`Surface area = <b>${vsN(sol.sa)}</b> ${U}`, why:`Around the end: ${per} = ${vsN(sol.per)} cm. Strip: ${vsN(sol.per)} × ${vsN(sol.d)} = ${vsN(A)}. Two ends: 2 × ${sol.endF} = ${vsN(2 * sol.endA)}. ${vsN(A)} + ${vsN(2 * sol.endA)} = ${vsN(sol.sa)} cm².` };
    }
    return null;
  }
  /* ---------- F: the label ---------- */
  function wLabF(level, i, o, used){
    const len = i % 2 === 0 && level !== "spicy", it = freshIt(used, () => { const x = (len ? yLen : yCurved)(level); if(x) x.key = (len ? "len" : "cur") + x.mq.giv + (x.form || ""); return x; }), R = it.R, d = it.mq.giv === "d";
    const rr = L => d ? FRL("r", L === 0 ? `${BX("s")} ÷ 2 = ${BX("s")}` : lineEl("sh"), UNP(R.u)) : "";
    return fromF(it, { fig:() => urP(it.mq, "solid", { H:205 }), frame:L => rr(L) + (L === 0 ? FRL("Length of the label", `2 × π × ${BX("s")}`) + (len ? "" : FRL("Curved surface", `length × ${BX("s")}`)) : lineEl0()), lines:L => L === 2 ? 1 : 2 });
  }
  const lineEl0 = () => wls(1);
  /* ---------- G: cylinders ---------- */
  function wCylG(level, i, o, used){
    const k = at(level, i, { sweet:["closed", "open"], mild:["closed", "half", "open"], medium:["half", "closed", "open"], spicy:["half", "closed", "sleeve"] }[level]), it = freshIt(used, () => { const x = ySA(level, k); if(x) x.key = "cyl" + k; return x; });
    if(it.steps[0].fields.length > 1) return fromF(it, { fig:() => urP(it.mq, "solid", { H:205 }), frame:() => "", ans:L => fieldsP(it, Math.min(L, 1)) });
    return fromF(it, { fig:() => urP(it.mq, "solid", { H:205 }), frame:L => frameU(it, L), lines:L => L <= 1 ? 1 : L });
  }
  /* ---------- H: joined solids ---------- */
  function wJoinH(level, i, o, used){
    const f = at(level, i, { sweet:[yHid, yGiven], mild:[yGiven, yHid, yJoin], medium:[yJoin, yGiven], spicy:[yJoin] }[level]), it = freshIt(used, () => { const x = f(level); if(x) x.key = f.name + x.mq.s.k; return x; });
    return fromF(it, { fig:() => urP(it.mq, "solid", { H:205 }), frame:L => f === yJoin ? frameU(it, L) : f === yHid && L === 0 ? FRL("Hidden", `2 × ${gaps(it.R.touch.fT)}`) : wls(1), lines:L => f === yJoin ? (L === 2 ? 3 : 4) : 2 });
  }
  /* ---------- I: pipes and holes ---------- */
  function wHoleI(level, i, o, used){ const k = i % 2 ? "bh" : "pipe", it = freshIt(used, () => { const x = yHole(level === "spicy" ? "spicy" : "medium", k); if(x) x.key = "hole" + k; return x; }); return fromF(it, { full:true, fig:() => urP(it.mq, "solid", { H:205 }), frame:L => frameU(it, L), lines:L => L <= 1 ? 1 : L + 1 }); }
  /* ---------- J: in context: tick what counts, then find the area ---------- */
  const JLV = { sweet:["n:tank", "u:pool", "n:gift", "u:label"], mild:["n:tent", "u:tank", "n:tank", "u:tunnel"], medium:["u:trough", "n:shed", "n:ramp", "u:cake"], spicy:["u:post", "n:steps", "u:stand", "u:drain"] };
  function wCtxJ(level, i, o, used){
    const [e, c] = at(level, i, JLV[level]).split(":"), it = freshIt(used, () => { const x = e === "n" ? nCtx(level, c) : yCtx(level, c); if(x) x.key = e + c; return x; }), R = it.R, u = e === "n";
    const F = u ? R.sol.faces.map(f => ({ id:f.id, nm:f.nm })) : R.parts.map(p => ({ id:p.id, nm:p.nm })), off = u ? (it.mq.off || []) : R.off;
    const tick = key => `<div class="ticks ind"><span class="wd">Tick what counts:</span>${F.map(f => `<span class="nw2"><i class="tb${key && !off.includes(f.id) ? " on" : ""}"></i>${f.nm}</span>`).join("")}</div>`;
    return fromF(it, { full:true, cc:"wsCtx", ask:paperText(it.q), fig:L => L <= 1 ? (u ? oiP(it.mq, "solid", { H:255 }) : urP(it.mq, "solid", { H:205 })) : `<div class="drawBox sk"></div>`, figKey:() => u ? oiP(it.mq, "solid", { H:255 }) : urP(it.mq, "solid", { H:205 }),
      ans:L => (L <= 1 ? tick(false) + wls(2) : wls(L === 2 ? 3 : 4)) + fieldsP(it, L), key:keyOf(it), whyKey:it.steps[0].why() });
  }
  /* ---------- K: spot the mistake ---------- */
  function wMisK(level, i, o, used){ const f = i % 2 ? yMis : nMis, it = freshIt(used, () => f(level)); return fromMC(it, { fix:true, fig:() => it.R && it.mq ? (it.eng === "oio" ? oiP(it.mq, "solid", { H:255 }) : urP(it.mq, "solid", { H:205 })) : mmSc(it.pic, SCALE()) }); }
  /* ---------- L: backwards ---------- */
  function wBackL(level, i, o, used){ const f = i % 2 ? yBack : nBack, it = freshIt(used, () => f(level === "spicy" ? "spicy" : "medium")); return fromF(it, { fig:it.pic ? (() => mmSc(it.pic, SCALE())) : "", lines:L => L <= 2 ? 2 : 3 }); }

  /* ---------- M: true-size nets, a page each: cut, fold, glue ---------- */
  const MM = 10, TAB = 8;                                /* 1 cm is 10 mm; a tab is 8 mm deep */
  const TN = { cube:{ s:{ cs:"box", p:{ w:4, h:4 }, d:4 }, nm:"cube" }, box:{ s:{ cs:"box", p:{ w:5, h:3 }, d:6 }, nm:"rectangular prism" }, tri:{ s:{ cs:"itri", p:{ b:6, h:4 }, d:7 }, nm:"triangular prism" }, cyl:{ r:2.5, h:7, nm:"cylinder" } };
  /* a glue tab on the edge p → q of a face (the face is on its left) */
  function tabOn(p, q){ const v = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...v), t = [v[0] / l, v[1] / l], n = [t[1], -t[0]], c = Math.min(TAB, l * .8), D = Math.min(TAB, l * .3); return [q, p, [p[0] + t[0] * c + n[0] * D, p[1] + t[1] * c + n[1] * D], [q[0] - t[0] * c + n[0] * D, q[1] - t[1] * c + n[1] * D]]; }
  function netMM(kind){
    const T = TN[kind], sol = OI.makeSol(T.s), mid0 = kind === "tri" ? 1 : 2, tree = OI.stripTree(sol, mid0, kind === "tri" ? 0 : 0, kind === "tri" ? 0 : 0), L = OI.layNet(sol, tree), F = L.map(x => ({ f:x.f, pts:x.pts.map(p => [p[0] * MM, p[1] * MM]) })), at0 = f => F.find(x => x.f === f).pts;
    const used = new Set(); tree.forEach(t => { if(t.par != null){ used.add(t.par + ":" + t.pe); used.add(t.f + ":" + t.ce); } });
    const seen = new Set(), tabs = [], cut = [], fold = [];
    const edge = (f, k) => { const P = at0(f); return [P[k], P[(k + 1) % P.length]]; };
    tree.forEach(t => { if(t.par != null) fold.push(edge(t.par, t.pe)); });
    sol.faces.forEach(f => f.E.forEach((e, k) => {
      const a = f.id + ":" + k, b = e.to[0] + ":" + e.to[1]; if(used.has(a) || seen.has(a)) return; seen.add(a); seen.add(b);
      /* one of the two edges that meet gets the tab: the one with room for it, a rectangle's before an end's */
      const pick2 = [[f.id, k], [e.to[0], e.to[1]]].sort((x, y) => (x[0] >= sol.n) - (y[0] >= sol.n)).map(([g, j]) => { const [p, q] = edge(g, j), P = tabOn(p, q); const hit = F.some(x => OI.ovArea(x.pts, P) > .5) || tabs.some(x => OI.ovArea(x.P, P) > .5); return { g, j, P, hit }; });
      const go = pick2.find(x => !x.hit) || null; if(!go){ cut.push(edge(f.id, k)); cut.push(edge(e.to[0], e.to[1])); return; }
      tabs.push(go); fold.push(edge(go.g, go.j)); const o = pick2.find(x => x !== go); cut.push(edge(o.g, o.j));
    }));
    return { T, sol, F, tabs, cut, fold, missing:0 };
  }
  const pts2 = (P, X) => P.map(X).join(" ");
  function svgNet(kind, L, k){
    k = k || 1;
    if(kind === "cyl") return svgCyl(L, k);
    const N = netMM(kind), all = N.F.map(x => x.pts).flat().concat(N.tabs.map(x => x.P).flat()), x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1])), W = x1 - x0, H = y1 - y0;
    const X = p => (p[0] - x0).toFixed(3) + "," + (y1 - p[1]).toFixed(3), LN = (e, c) => `<line class="${c}" x1="${(e[0][0] - x0).toFixed(3)}" y1="${(y1 - e[0][1]).toFixed(3)}" x2="${(e[1][0] - x0).toFixed(3)}" y2="${(y1 - e[1][1]).toFixed(3)}"/>`;
    let h = N.tabs.map(t => `<polygon class="gT" points="${pts2(t.P, X)}"/>`).join("") + N.F.map(f => `<polygon class="gF${f.f >= N.sol.n ? " e" : ""}" points="${pts2(f.pts, X)}"/>`).join("");
    h += N.cut.map(e => LN(e, "gC")).join("") + N.fold.map(e => LN(e, "gD")).join("");
    const lab = (p, t, c) => `<text class="${c || "gL"}" x="${(p[0] - x0).toFixed(2)}" y="${(y1 - p[1] + 1.4).toFixed(2)}" text-anchor="middle">${t}</text>`, cen = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
    N.F.forEach((f, i) => { const c = cen(f.pts); h += lab(kind === "tri" && L === 0 && f.f === N.sol.F ? [c[0] - 9, c[1]] : c, "ABCDEFGH"[i], "gN"); });
    N.tabs.forEach(t => { const c = cen(t.P), v = [t.P[0][0] - t.P[1][0], t.P[0][1] - t.P[1][1]], up = Math.abs(v[0]) < 1; if(Math.abs(v[0]) > 1 && Math.abs(v[1]) > 1) return; h += `<text class="gG" text-anchor="middle" transform="translate(${(c[0] - x0).toFixed(2)} ${(y1 - c[1]).toFixed(2)})${up ? " rotate(-90)" : ""}" y="1">glue</text>`; });
    if(L === 0){ /* the lengths, inside their edges */
      const inn = (f, j, t) => { const P = N.F.find(x => x.f === f).pts, a = P[j], b = P[(j + 1) % P.length], c = cen(P), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = Math.hypot(c[0] - m[0], c[1] - m[1]) || 1, up = Math.abs(a[0] - b[0]) < 1, g = up ? 3.6 : 4.6, x = m[0] + (c[0] - m[0]) / d * g - x0, y = y1 - (m[1] + (c[1] - m[1]) / d * g); h += up ? `<text class="gL" text-anchor="middle" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(-90)" y="1.4">${t}</text>` : lab([x + x0, y1 - y], t); };
      const S = N.sol; for(let j = 0; j < S.n; j++) if(kind !== "cube" || j === 0) inn(j, 2, `${vsN(S.L[j])} cm`); inn(kind === "tri" ? 2 : S.n - 1, kind === "tri" ? 3 : 3, `${vsN(S.d)} cm`);
      if(kind === "tri"){ const P = N.F.find(x => x.f === S.F).pts, b0 = N.F.find(x => x.f === 0).pts, top = P.reduce((m, p) => Math.abs(p[1] - b0[0][1]) > Math.abs(m[1] - b0[0][1]) ? p : m), ft = [top[0], b0[0][1]]; h += LN([top, ft], "gH") + lab([top[0] + 7, (top[1] + ft[1]) / 2], `${vsN(S.s.p.h)} cm`); }
      if(kind === "box") inn(S.F, 1, "3 cm"); }
    return `<svg class="mmNet" viewBox="-.5 -.5 ${(W + 1).toFixed(2)} ${(H + 1).toFixed(2)}" width="${((W + 1) * k).toFixed(2)}mm" height="${((H + 1) * k).toFixed(2)}mm" data-kind="${kind}">${h}</svg>`;
  }
  function svgCyl(L, k){
    const T = TN.cyl, r = T.r * MM, W = 2 * Math.PI * r, H = T.h * MM, th = 5, n = 16, w = W / n, gap = 7, y0 = th, yc = y0 + H + th + gap + r;
    let h = `<polygon class="gT" points="${W},${y0} ${W + TAB},${y0 + TAB} ${W + TAB},${y0 + H - TAB} ${W},${y0 + H}"/>`;
    for(let i = 0; i < n; i++){ const a = i * w, b = a + w, c = 1.6; h += `<polygon class="gT" points="${a.toFixed(3)},${y0} ${(a + c).toFixed(3)},${y0 - th} ${(b - c).toFixed(3)},${y0 - th} ${b.toFixed(3)},${y0}"/><polygon class="gT" points="${a.toFixed(3)},${y0 + H} ${(a + c).toFixed(3)},${y0 + H + th} ${(b - c).toFixed(3)},${y0 + H + th} ${b.toFixed(3)},${y0 + H}"/>`; }
    h += `<rect class="gF" x="0" y="${y0}" width="${W.toFixed(3)}" height="${H}"/><line class="gC" x1="0" y1="${y0}" x2="0" y2="${y0 + H}"/><line class="gD" x1="0" y1="${y0}" x2="${W.toFixed(3)}" y2="${y0}"/><line class="gD" x1="0" y1="${y0 + H}" x2="${W.toFixed(3)}" y2="${y0 + H}"/><line class="gD" x1="${W.toFixed(3)}" y1="${y0}" x2="${W.toFixed(3)}" y2="${y0 + H}"/>`;
    [r + 6, 3 * r + 22].forEach((cx, i) => { h += `<circle class="gF e gC" cx="${cx}" cy="${yc}" r="${r}"/><circle cx="${cx}" cy="${yc}" r=".6" fill="#111827"/><text class="gN" x="${cx}" y="${yc + 9}" text-anchor="middle">${i ? "bottom" : "top"}</text>` + (L === 0 ? `<line class="gH" x1="${cx}" y1="${yc}" x2="${cx + r}" y2="${yc}"/><text class="gL" x="${cx + r / 2}" y="${yc - 1.8}" text-anchor="middle">${vsN(T.r)} cm</text>` : ""); });
    h += `<text class="gN" x="${W / 2}" y="${y0 + H / 2 + 1.6}" text-anchor="middle">curved surface</text><text class="gG" text-anchor="middle" transform="translate(${W + TAB / 2} ${y0 + H / 2}) rotate(-90)" y="1">glue</text>`;
    if(L === 0) h += `<text class="gL" text-anchor="middle" transform="translate(4 ${y0 + H / 2}) rotate(-90)" y="1.4">${vsN(T.h)} cm</text><text class="gL" x="${W / 2}" y="${y0 + H - 3}" text-anchor="middle">as long as the distance around the circle</text>`;
    const TW = W + TAB, TH = yc + r;
    return `<svg class="mmNet" viewBox="-.5 -.5 ${(TW + 1).toFixed(2)} ${(TH + 1).toFixed(2)}" width="${((TW + 1) * k).toFixed(2)}mm" height="${((TH + 1) * k).toFixed(2)}mm" data-kind="cyl">${h}</svg>`;
  }
  const RUL = `<svg class="mmNet rul" viewBox="-1 -1 52 6" width="52mm" height="6mm"><path d="M0 0V4M50 0V4M0 2H50" fill="none" stroke="#111827" stroke-width=".4"/>${[1, 2, 3, 4].map(i => `<path d="M${i * 10} 1V3" stroke="#111827" stroke-width=".3"/>`).join("")}</svg>`;
  function wMakeM(level, i, o, used){
    const kind = ["cube", "box", "tri", "cyl"][i % 4], T = TN[kind], L0 = LVI[level], sol = kind === "cyl" ? null : OI.makeSol(T.s);
    const SA = kind === "cyl" ? EXq(0, 2 * T.r * T.h + 2 * T.r * T.r) : EXq(sol.sa, 0);
    const ask = L => `<b>Make a ${T.nm}.</b> ${L === 0 ? "The lengths are marked." : "Measure the lengths you need with a ruler."} Find its surface area before you cut it out.`;
    const fr = L => L >= 2 ? wls(2) + PLINE("Surface area =", "cm²") : ({
      cube:() => FRL("Each face", `${BX("s")} × ${BX("s")} = ${BX("w")}`, UNP("cm²")) + FRL("Six faces", `6 × ${BX("s")} = ${BX("w")}`, UNP("cm²")),
      box:() => `<div class="fr2">` + FRL("A and C", `2 × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("B and D", `2 × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("E and F", `2 × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + `<div class="ptAns ind"><span class="wt">Surface area =</span>${BX("w")}${UNP("cm²")}</div></div>`,
      tri:() => `<div class="fr2">` + FRL("Three rectangles", `${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("Two triangles", `2 × ½ × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + `<div class="ptAns ind"><span class="wt">Surface area =</span>${BX("w")}${UNP("cm²")}</div></div>`,
      cyl:() => `<div class="fr2">` + FRL("Curved surface", `2 × π × ${BX("s")} × ${BX("s")} = ${BX("w")}`) + FRL("Two circles", `2 × π × ${SQX} = ${BX("w")}`) + `<div class="ptAns ind"><span class="wt">Surface area ≈</span>${BX("w")}${UNP("cm²")}</div></div>` }[kind])();
    const how = kind === "cyl" ? "Cut out the three pieces along the solid lines. Fold every tab in along the dashed lines. Roll the rectangle and glue its long tab, then glue a circle on each end." : "Cut along the solid lines. Fold every dashed line. Glue the tabs inside.";
    const then = { sweet:"Which faces are opposite each other when it is folded? Colour each pair before you fold.", mild:"Two edges that will meet are the same length. Mark one pair with a ✱ before you fold, then check.", medium:kind === "cyl" ? "Why is the rectangle longer than the circles are wide? Measure both." : "Sketch a different net for the same solid.", spicy:"Design a net for a box that needs exactly the same amount of card (without the tabs)." }[level];
    const th = kind === "cyl" && level === "sweet" ? "Which edge of the rectangle goes around a circle? Colour it before you roll it." : then;
    const why = kind === "cube" ? "6 × 4 × 4 = 96 cm². Opposite faces: A and C, B and D, E and F." : kind === "box" ? "2 × 5 × 6 + 2 × 3 × 6 + 2 × 5 × 3 = 60 + 36 + 30 = 126 cm². Opposite faces: A and C, B and D, E and F." : kind === "tri" ? "Around the triangle: 5 + 5 + 6 = 16 cm, so the rectangles are 16 × 7 = 112 cm². Two triangles: 2 × ½ × 6 × 4 = 24 cm²." : "2 × π × 2.5 × 7 = 35π and 2 × π × 2.5² = 12.5π, so 47.5π cm².";
    return { it:{ q:"make" + kind }, full:true, cc:"wsMake", ask, fig:"", body:L => `<div class="netBox">${svgNet(kind, L)}</div>`, bodyKey:`<div class="netBox">${svgNet(kind, 0, .42)}</div>`,
      ans:L => fr(L) + `<div class="howP ind"><b>Make it:</b> ${how} <b>Then:</b> ${th}</div><div class="rulP ind">${RUL}<span>This line is 5 cm. If it isn’t, print again at 100%.</span></div>`,
      key:`Surface area ${kind === "cyl" ? "≈" : "="} <b>${kind === "cyl" ? V(rd(exV(SA), 1)) : vsN(SA.a)}</b> cm²`, why };
  }
  /* ---------- N: fluency ---------- */
  function wFluN(level, i, o, used){
    const P = [() => { const a = rnd(2, 10); return { q:`Cube, edge ${a} cm:`, a:`${6 * a * a} cm²` }; }, () => { const a = rnd(2, 5), b = rnd(3, 6), c = rnd(6, 9); return { q:`Box ${a} by ${b} by ${c} cm:`, a:`${2 * (a * b + b * c + a * c)} cm²` }; }, () => { const r = rnd(2, 6), h = rnd(3, 10); return { q:`Curved surface, r = ${r}, h = ${h} cm, in terms of π:`, a:`${2 * r * h}π cm²` }; },
      () => { const r = rnd(2, 6); return { q:`Label of a can, radius ${r} cm, how long? In terms of π:`, a:`${2 * r}π cm` }; }, () => { const r = rnd(2, 5), h = rnd(4, 10); return { q:`Closed cylinder, r = ${r}, h = ${h} m, in terms of π:`, a:`${2 * r * h + 2 * r * r}π m²` }; }, () => { const n = pick([["triangular prism", 5], ["rectangular prism", 6], ["pentagonal prism", 7], ["hexagonal prism", 8]]); return { q:`Faces of a ${n[0]}:`, a:String(n[1]) }; }];
    return fluP(shuffle(P.map(f => f())));
  }
  const MED = { na:o => !o.levels.some(l => l === "medium" || l === "spicy"), naWhy:"Tick Medium or Spicy for this section" }, upM = f => (l, i, o, u) => f(LVI[l] < 2 ? "medium" : l, i, o, u);
  const TYPES = [
    { k:"A", col:"#db2777", bg:"#fdf2f8", n:1, title:"Lengths on a net", desc:"A prism and its net: how long is the marked edge? Every length in a net comes from the solid.",
      ex:() => `edges that join are equal`, head:() => "Lengths on a net come from the solid.", cols:two, make:mk(wLenA), card },
    { k:"B", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Is it a net?", desc:"Will it fold up, and if not, why not? Two faces in the same place, a face missing, one too many, or the wrong size. Then choose the net from four.",
      ex:() => `two faces land in the same place`, head:() => "Will it fold up?", cols:two, make:mk(wNetB), card },
    { k:"C", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Finish the net", desc:"One face is missing: draw it on the grid. From Mild: how many places could it go? Cubes, boxes and triangular prisms. The key draws every place.",
      ex:() => `a cube: four places for the last square`, head:() => "Draw the missing face.", cols:two, make:mk(wDrawC), card },
    { k:"D", col:"#2563eb", bg:"#eff6ff", n:2, title:"Surface area, face by face", desc:"Boxes, triangular, trapezium, pentagonal and L-shaped prisms. A frame for each pair of faces at Sweet; a slope to find first (Pythagoras) from Medium.",
      ex:() => `2 × 5 × 4 + 2 × 5 × 2 + 2 × 4 × 2 = 76`, head:() => "Find the area of every face, then add.", cols:two, make:mk(wSAD), card },
    { k:"E", col:"#0d9488", bg:"#f0fdfa", n:1, title:"One strip and two ends", desc:"The sides of a prism make one long strip: the distance around the end × the length. Then add two ends.",
      ex:() => `(6 + 8 + 10) × 7 + 2 × 24 = 216`, head:() => "One long strip, and two ends.", cols:two, make:mk(wStripE), card },
    { k:"F", col:"#1d4ed8", bg:"#eef2ff", n:2, title:"The label of a can", desc:"How long is the label (2 × π × r), and the area of the curved surface. A radius, or a diameter to halve first.",
      ex:() => `2 × π × 4 × 10 = 80π ≈ 251.3 cm²`, head:() => "The curved surface unrolls into a rectangle.", cols:two, make:mk(wLabF), card },
    { k:"G", col:"#ea580c", bg:"#fff7ed", n:2, title:"Surface area of cylinders", desc:"Closed, with no top, a tube with no ends, and half cylinders (with the new flat face). Decimals at Sweet and Mild; answers in terms of π mixed in from Medium.",
      ex:() => `2 × π × 3² + 2 × π × 3 × 5 = 48π`, head:() => "Find the surface area of the cylinder.", cols:two, make:mk(wCylG), card },
    { k:"H", col:"#047857", bg:"#ecfdf5", n:1, title:"Joined solids", desc:"A cylinder on a box, two cylinders, a half cylinder on a box. Two pieces are hidden where they touch: one on each solid.",
      ex:() => `box + cylinder − 2 × circle`, head:() => "Joined solids: two pieces are hidden.", cols:two, make:mk(wJoinH), card },
    { k:"I", col:"#6d28d9", bg:"#f5f3ff", n:1, title:"Pipes and holes", desc:"The outside, the inside and two rings; a box with a round hole right through it. Medium and Spicy only.", na:MED.na, naWhy:MED.naWhy,
      ex:() => `outside + inside + 2 rings`, head:() => "Count the inside too.", cols:two, make:mk(upM(wHoleI)), card },
    { k:"J", col:"#a16207", bg:"#fefce8", n:2, title:"In context", desc:"Fish tanks, tents, ramps, sheds, paddling pools, troughs, cakes and letterboxes. Tick the surfaces that count first; a box to sketch in from Medium.",
      ex:() => `a fish tank has no lid: 5 faces`, head:() => "Which surfaces count?", cols:two, make:mk(wCtxJ), card },
    { k:"K", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake", desc:"Three faces counted instead of six, a triangle not halved, one circle left out, the diameter used for the radius, hidden pieces forgotten. Circle what went wrong, then fix it.",
      ex:() => `one circle? A closed can has two`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisK), card },
    { k:"L", col:"#be185d", bg:"#fdf2f8", n:2, title:"Backwards", desc:"The surface area is given: find an edge, a length, a radius or a height. Medium and Spicy only.", na:MED.na, naWhy:MED.naWhy,
      ex:() => `6 × a² = 150: a² = 25, a = 5`, head:() => "Work backwards from the surface area.", cols:two, make:mk(upM(wBackL)), card },
    { k:"M", col:"#15803d", bg:"#f0fdf4", n:4, max:4, off:true, tag:"make it", tagCls:"extra", title:"Make it: true-size nets", desc:"A cube, a box, a triangular prism and a cylinder with glue tabs: one on each A4 page, at true size. Find the surface area, then cut, fold and glue. Print at 100%, on card if you can.",
      ex:() => `cube 4 cm · box 5 × 3 × 6 cm · prism · can`, head:() => "Find its surface area, then make it.", cols:() => 1, make:mk(wMakeM), card },
    { k:"N", col:"#334155", bg:"#f8fafc", n:1, max:4, off:true, tag:"extra", tagCls:"extra", title:"Fluency", desc:"Six quick ones in words, with no picture: sketch one if it helps.",
      ex:() => `cube, edge 5 cm: 150 cm²`, head:() => "Quick surface areas.", cols:() => 1, make:mk(wFluN), card }
  ];
  function example(o){
    const on = k => { const e = document.getElementById("k" + k); return e && e.checked; }, cyl = !["A", "B", "C", "D", "E"].some(on) && ["F", "G", "H", "I"].some(on), W = t => `<span class="w">${t}</span>`;
    let pic0 = ""; try{ pic0 = cyl ? picP("uri", { tab:2, ty:"closed", s:{ k:"cyl", r:3, h:5, top:"yes", bot:"yes" }, giv:"r", u:"cm" }, "solid", { maxW:28, H:230 }) : picP("oio", { tab:4, s:{ cs:"box", p:{ w:5, h:2 }, d:4 }, nt:[2, 0, 0], u:"cm", py:false }, "solid", { maxW:40, H:230 }); } catch(e){}
    return cyl ? `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example — a closed cylinder</div>`
      + `<div class="exLine"><span class="k">CURVED SURFACE</span><span class="nw">2 × π × 3 × 5 = 30π</span>${W(" the label: around the circle × the height")}</div>`
      + `<div class="exLine"><span class="k">TWO CIRCLES</span><span class="nw">2 × π × 3² = 18π</span></div>`
      + `<div class="exLine"><span class="k">SURFACE AREA</span><span class="nw">30π + 18π = 48π ≈ 150.8 cm²</span></div></div></div>`
      : `<div class="exStrip">${pic0}<div class="exBody"><div class="exHead">Worked example — a rectangular prism</div>`
      + `<div class="exLine"><span class="k">TOP AND BOTTOM</span><span class="nw">2 × 5 × 4 = 40</span></div>`
      + `<div class="exLine"><span class="k">FRONT AND BACK</span><span class="nw">2 × 5 × 2 = 20</span>&emsp;<span class="k">TWO SIDES</span><span class="nw">2 × 4 × 2 = 16</span></div>`
      + `<div class="exLine"><span class="k">SURFACE AREA</span><span class="nw">40 + 20 + 16 = 76 cm²</span></div></div></div>`;
  }
  startPage({ title:"Nets and Surface Area", paper:"Nets and Surface Area", code:"Stage 5 · MA5-ARE-C-01",
    types:TYPES, levels:LV_(["boxes, cubes, right triangles, whole numbers", "more prisms, a diameter, half cylinders", "a slope to find, answers in terms of π, pipes", "several steps, exact answers, backwards"]), example,
    yourTurn:n => [
      `Sketch two different nets of the same box.`,
      `Find a can at home. Measure it and find how much paper is in its label.`,
      `A cube has a surface area of 24 cm². Draw its net.`,
      `Which needs more card: a box 10 cm by 10 cm by 2 cm, or a cube with an edge of 6 cm? Explain.`,
      `Make up a "spot the mistake" question about the surface area of a cylinder, with the answer.`
    ][n % 5],
    api:{ wLenA, wNetB, wDrawC, wSAD, wStripE, wLabF, wCylG, wJoinH, wHoleI, wCtxJ, wMisK, wBackL, wMakeM, netMM, svgNet, TN } });
