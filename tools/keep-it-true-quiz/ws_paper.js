
  /* =====================================================================
     THE WORKSHEET'S OWN BANK (tools/keep-it-true-quiz/ws_paper.js; put
     after the tool's maths by tools/keep-it-true-quiz/build.py)
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  const ANSW = { sweet:"pos", mild:"pos", medium:"neg", spicy:"neg" };
  let OPTS = { space:"fade", work:["moves", "fractions", "words"] };
  const setF = q => { FMT.v = q.v || "x"; FMT.dec = !!q.dec; };
  const keyOf = q => { setF(q); return (q.sid || q.fid || "") + "|" + eqT(q.eq); };
  const maxNum = q => { let m = 0; pathOf(q.eq, null).lines.forEach(e => e.L.concat(e.R).forEach(function w(t){ const c = t.t === "b" || t.t === "f" ? t.k : t.c; m = Math.max(m, Math.abs(qv(c))); (t.in || t.top || []).forEach(w); })); return m; };
  const tame = q => !negT(q.eq.L[0]) && !negT(q.eq.R[0]) && maxNum(q) <= 60;
  function fresh(used, make, key){
    for(let t = 0; t < 400; t++){ const x = make(); if(x == null) continue; const k = key(x); if(used.has(k)) continue; used.add(k); return x; }
    for(let t = 0; t < 60; t++){ const x = make(); if(x != null) return x; }
    return null;
  }
  /* a question from the tool's own maker, kept to what the level and the section want */
  function pq(level, tab, kinds, ok, used){
    return fresh(used, () => {
      const kk = Array.isArray(kinds) ? pick(kinds) : kinds;
      const q = makeQ({ ans:ANSW[level] }, tab, kk);
      if(q.kind !== kk || !okQ(q).ok) return null;
      const st = solveSet(q.eq);
      if(!st.x && kk !== "always") return null;
      if(level === "sweet" && !tame(q)) return null;
      if(level === "mild" && maxNum(q) > 99) return null;
      if(ok && !ok(q)) return null;
      return q;
    }, q => "q" + keyOf(q));
  }
  const cq = (tab, kind, eq) => { const q = { tab, kind, eq, v:"x" }; return okQ(q).ok ? q : null; };
  const sgn = () => Math.random() < .5 ? -1 : 1;
  const qFracTwo = used => fresh(used, () => { const a = rnd(2, 9); let p = 0; while(p === 0 || p % a === 0) p = sgn() * rnd(1, 3 * a); const b = sgn() * rnd(1, 15); return cq(1, "two", { L:[X(a), N(b)], R:[N(qa(Q(p), Q(b)))] }); }, q => "c" + keyOf(q));
  const qFracBoth = used => fresh(used, () => { let a = rnd(2, 9), c = rnd(2, 9); while(Math.abs(a - c) < 2) c = rnd(2, 9); const k = a - c; let p = 0; while(p === 0 || p % k === 0) p = rnd(-12, 12); const b = sgn() * rnd(1, 12), d = p + b; return d ? cq(1, "both", { L:[X(a), N(b)], R:[X(c), N(d)] }) : null; }, q => "c" + keyOf(q));
  const qThree = used => fresh(used, () => { const ds = shuffle([2, 3, 4, 5, 6]).slice(0, 3).sort((a, b) => a - b), L0 = ds.reduce(lcm, 1); if(L0 > 30) return null; const x = L0 * rnd(1, 3) * (Math.random() < .25 ? -1 : 1); return cq(2, "three", { L:ds.map(d => F(1, [X(1)], d)), R:[N(ds.reduce((s, d) => s + x / d, 0))] }); }, q => "c" + keyOf(q));
  function denomsOf(e){ const o = []; e.L.concat(e.R).forEach(t => { if(t.t === "f") o.push(t.d); else if((t.t === "x" || t.t === "n") && t.c.d > 1) o.push(t.c.d); }); return o; }
  /* a formula as HTML (strings and fractions): the tool's fpH */
  function fpH(ps){ return ps.map(p => typeof p === "string" ? itH(p) : p.fr ? FR(itH(p.fr[0]), itH(p.fr[1])) : FR(itH(p.frt[0]), itH(p.frt[1]))).join(" "); }
  const realIdx = q => pathOf(q.eq, null).moves.findIndex(m => !isRewrite(m));
  const moveIdx = (q, k) => pathOf(q.eq, null).moves.findIndex(m => m.k === k);
  const frameOK = e => e.L.concat(e.R).every(t => (t.t === "n" || t.t === "x") ? isInt(t.c) : t.t === "b" && isInt(t.k) && t.in.every(u => isInt(u.c)));

  /* ---------------- the usual mistakes, each a wrong line with its reason ---------------- */
  function wrongLines(Lj, mv){
    const out = [], x = LV(FMT.v), one = applyMove(Lj, mv);
    const push = (eq, msg, kind) => { if(eqT(eq) !== eqT(one)) out.push({ eq, msg, kind }); };
    if(mv.k === "add"){
      const cs = one.L.length < Lj.L.length ? "L" : one.R.length < Lj.R.length ? "R" : null;
      if(cs){
        const opp = applyMove(Lj, { k:"add", x:mv.x, v:qng(mv.v) });
        push(cs === "L" ? { L:one.L, R:opp.R } : { L:opp.L, R:one.R }, `${moveSay(mv)}: the same move on both sides. On one side ${moveT({ k:"add", x:mv.x, v:qng(mv.v) })} was done instead.`, "sign");
        push(cs === "L" ? { L:one.L, R:Lj.R.map(cloneT) } : { L:Lj.L.map(cloneT), R:one.R }, `${moveSay(mv)}: both sides, not just one.`, "one");
      }
    }
    if(mv.k === "div"){
      const xs = isNumS(Lj.R) && Lj.L.length === 1 && Lj.L[0].t === "x" ? "L" : isNumS(Lj.L) && Lj.R.length === 1 && Lj.R[0].t === "x" ? "R" : null;
      if(xs){
        const c = (xs === "L" ? Lj.R : Lj.L)[0].c, a = (xs === "L" ? Lj.L : Lj.R)[0].c;
        push(xs === "L" ? { L:[X(1)], R:[N(qs(c, a))] } : { L:[N(qs(c, a))], R:[X(1)] }, `${numH(a)}${x} means ${numH(a)} × ${x}: divide both sides by ${numH(a)}, don't take ${numH(a)} away.`, "op");
      }
    }
    if(mv.k === "exp"){
      const firstOnly = ts => tidyS(ts.flatMap(t => t.t === "b" ? [{ t:t.in[0].t, c:qm(t.in[0].c, t.k) }].concat(t.in.slice(1).map(cloneT)) : [cloneT(t)]));
      push({ L:firstOnly(Lj.L), R:firstOnly(Lj.R) }, `Only the first term in the bracket was multiplied: multiply each term by the number in front.`, "exp");
    }
    if(mv.k === "lcd"){
      const fr = ts => tidyS(ts.flatMap(t => t.t === "f" || ((t.t === "x" || t.t === "n") && t.c.d > 1) ? mulTerm(t, mv.v) : [cloneT(t)]));
      push({ L:fr(Lj.L), R:fr(Lj.R) }, `Only the fractions were multiplied by ${numT(mv.v)}: every term must be, the whole numbers too.`, "lcd");
    }
    const x0 = solveSet(Lj).x;
    return out.filter(w => solveSet(w.eq).x && x0 && !trueAt(w.eq, x0));
  }
  function mistakeOf(q){
    setF(q);
    const P = pathOf(q.eq, null), c = [];
    P.moves.forEach((mv, j) => wrongLines(P.lines[j], mv).forEach(w => c.push({ j, w })));
    const ok = c.filter(o => { const W = pathOf(o.w.eq, null); return W.ok && W.moves.length <= 5 && solveSet(o.w.eq).x; });
    if(!ok.length) return null;
    const o = pick(ok), W = pathOf(o.w.eq, null);
    return { j:o.j, w:o.w, lines:P.lines.slice(0, o.j + 1).concat(W.lines), moves:P.moves.slice(0, o.j + 1).concat(W.moves), bad:o.j + 1, wx:solveSet(o.w.eq).x };
  }

  /* ---------------- the makers, one per section ---------------- */
  const KIND1 = { sweet:["two", "neg", "brk", "both"], mild:["brk", "both", "bbrk", "neg"], medium:["both", "bbrk", "brk"], spicy:["bbrk", "both"] };
  const KIND2 = { sweet:["over", "one"], mild:["one", "cross"], medium:["two", "cross", "one"], spicy:["two", "cross"] };
  function qDnl(level, i, o, used){
    const q = pq(level, 1, level === "sweet" ? "two" : ["two", "neg"], q0 => { const P = pathOf(q0.eq, null), m = P.moves[0]; return m && m.k === "add" && !m.x && P.lines[0].L.length + P.lines[0].R.length <= 3; }, used);
    return q && { q };
  }
  function qNext(level, i, o, used){
    let q, j;
    if(level === "sweet") q = pq(level, 1, pick(["two", "both"]), null, used), j = 0;
    else if(level === "mild" && i % 2 === 0){ q = pq(level, 1, "bbrk", q0 => moveIdx(q0, "exp") >= 0, used); j = q ? moveIdx(q, "exp") : 0; }
    else { q = pq(level, 1, pick(KIND1[level]), null, used); j = q ? Math.max(0, realIdx(q)) : 0; }
    return q && { q, j };
  }
  function qSolve(level, i, o, used){
    if(level === "spicy" && i % 3 === 0) { const q = i % 2 ? qFracBoth(used) : qFracTwo(used); if(q) return { q }; }
    const q = pq(level, 1, KIND1[level][i % KIND1[level].length], null, used);
    return q && { q };
  }
  function qFrac(level, i, o, used){
    if(level === "spicy" && i % 3 === 2){ const q = qThree(used); if(q) return { q }; }
    const q = pq(level, 2, KIND2[level][i % KIND2[level].length], null, used);
    return q && { q };
  }
  function qMany(level, i, o, used){
    const kind = i % 3 === 2 ? pick(KIND1[level === "sweet" ? "mild" : level].filter(k => k !== "neg")) : "always";
    const q = pq(level === "sweet" ? "mild" : level, 1, kind, null, used);
    return q && { q };
  }
  const SWEET_ST = ["think", "consec", "ages", "fee"], MILD_ST = ["share", "thinkB", "perim", "ages", "fee"], MED_ST = ["tickets", "perim", "plans", "thinkB"], SP_ST = ["plans", "tickets", "share", "perim"];
  function qStory(level, i, o, used){
    const list = [SWEET_ST, MILD_ST, MED_ST, SP_ST][LVI[level]];
    const fresh1 = list.filter(sid => !used.has("sid:" + sid)), pool = fresh1.length ? fresh1 : list;
    return fresh(used, () => { const sid = pick(pool), st = STORIES[sid](), q = { tab:3, kind:"words", sid, st, eq:st.eq, v:"x" }; if(!okQ(q).ok) return null; used.add("sid:" + sid); return { q }; }, x => "s" + keyOf(x.q));
  }
  const FSETS = [["vuat", "line", "perim2"], ["perim", "trap", "vuat", "perim2"], ["temp", "dist", "trap", "line"], ["interest", "tempF", "temp", "dist"]];
  function qForm(level, i, o, used){
    const list = FSETS[LVI[level]];
    const fresh1 = list.filter(f => !used.has("fid:" + f)), pool = fresh1.length ? fresh1 : list;
    return fresh(used, () => { const fid = pick(pool), fo = FORMULAS[fid](), q = { tab:3, kind:"formula", fid, fo, eq:fo.eq, v:fo.letter, dec:!!fo.dec }; if(!okQ(q).ok) return null; used.add("fid:" + fid); return { q }; }, x => "f" + keyOf(x.q));
  }
  const NAMES_P = ["Ava", "Ben", "Zoe", "Leo", "Mia", "Kai", "Priya", "Noah", "Aisha", "Tane", "Grace", "Hassan", "Lily", "Oliver", "Sana", "Marco"];
  function qMis(level, i, o, used){
    const tabs = [o.work.includes("moves") ? 1 : 0, o.work.includes("fractions") ? 2 : 0].filter(Boolean);
    const tab = tabs.length ? tabs[i % tabs.length] : 1;
    for(let t = 0; t < 30; t++){
      const q = tab === 1 ? pq(level, 1, pick(KIND1[level]), null, used) : pq(level, 2, pick(KIND2[level]), null, used);
      if(!q) continue;
      const m = mistakeOf(q); if(m) return { q, m, who:pick(NAMES_P) };
    }
    return null;
  }
  function qPaths(level, i, o, used){
    const tabs = [o.work.includes("moves") ? 1 : 0, o.work.includes("fractions") ? 2 : 0].filter(Boolean), tab = tabs.length ? tabs[i % tabs.length] : 1;
    const okA = q0 => { const R = derive(q0); return !!R.alt && R.alt.at === 0 && R.alt.path.moves.length <= 6 && R.plan.moves.length <= 6; };
    const q = tab === 1 ? pq(level, 1, ["brk", "both", "bbrk"], okA, used) : pq(level, 2, ["one", "over", "two"], okA, used);
    if(!q) return null;
    const R = derive(q);
    return { q, A:R.plan, B:R.alt.path, at:R.alt.at };
  }
  function qBack(level, i, o, used){
    if(level === "spicy" && i % 2 === 1){
      const a = rnd(2, 7); let b = 0; while(!b) b = sgn() * rnd(1, 9); const p = Math.random() < .5 ? rnd(1, 4) : 0;
      return { k:true, a, b, p, ans:a * b };
    }
    const q = pq(level, 1, ["two", "brk", "both"], null, used); if(!q) return null;
    setF(q);
    const x0 = solveSet(q.eq).x, spots = [];
    ["L", "R"].forEach(sd => q.eq[sd].forEach((t, j) => { if(t.t === "n" && !qz(t.c)) spots.push({ sd, j, ans:qab(t.c) }); if(t.t === "b"){ const n0 = t.in.find(u => u.t === "n"); if(!qz(qa(x0, n0 ? n0.c : ZERO))) spots.push({ sd, j, br:true, ans:qab(t.k) }); } }));
    if(!spots.length) return null;
    return { q, sp:pick(spots), x0 };
  }
  function qFlu(level, i, o, used){
    const tabs = [o.work.includes("moves") ? 1 : 0, o.work.includes("fractions") ? 2 : 0].filter(Boolean), tab = tabs.length ? tabs[i % tabs.length] : 1;
    const q = tab === 1 ? pq(level, 1, pick(KIND1[level]), null, used) : pq(level, 2, pick(KIND2[level]), null, used);
    return q && { q };
  }

  /* ---------------- maths on paper ---------------- */
  const EQ = `<span class="eqS">=</span>`;
  const ME = q => { setF(q); return `<span class="mq">${eqH(q.eq)}</span>`; };
  const xEq = (q, v) => `<span class="nw">${LV(q.v || "x")} = ${numH(v)}</span>`;
  function chg(a, b, mv){
    if(mv.k === "swap") return { L:false, R:false, E:true };
    if(!isRewrite(mv)) return { L:true, R:true };
    return { L:sideT(a.L) !== sideT(b.L), R:sideT(a.R) !== sideT(b.R) };
  }
  const pillP = mv => `<span class="pl${isRewrite(mv) ? " rw" : ""}">${isRewrite(mv) ? moveT(mv) : moveH(mv)}</span>`;
  /* the working: = under =, each move a pill under both sides */
  function kGrid(lines, moves, o){
    o = o || {};
    const rows = [], nc = o.num ? `<div class="kN"></div>` : "";
    lines.forEach((e, i) => {
      if(i){ const mv = moves[i - 1], c = chg(lines[i - 1], e, mv), p = pillP(mv); rows.push(`${nc}<div class="kL kM">${c.L ? p : ""}</div><div class="kE kM">${c.E ? p : ""}</div><div class="kR kM">${c.R ? p : ""}</div>`); }
      const turn = i && e.rel && lines[i - 1].rel && e.rel !== lines[i - 1].rel ? " turn" : "", bad = o.bad === i ? " bad" : "";
      rows.push(`${o.num ? `<div class="kN">${i + 1}</div>` : ""}<div class="kL${bad}">${sideH(e.L)}</div><div class="kE${turn}">${relH(e)}</div><div class="kR${bad}">${sideH(e.R)}</div>`);
    });
    return `<div class="kg${o.num ? " num" : ""}${o.cls ? " " + o.cls : ""}">${rows.join("")}</div>`;
  }
  /* blank working for the student: = printed under =, a pill to write each move in (printed where given) */
  function blankGrid(n, pills){
    let h = "";
    for(let i = 0; i < n; i++){
      const p = pills && pills[i];
      h += `<div class="bM">${p ? pillP(p) : `<span class="pl bl"></span>`}</div><div></div><div class="bM">${p ? pillP(p) : `<span class="pl bl"></span>`}</div>`;
      h += `<div class="bL"></div><div class="bE">=</div><div class="bR"></div>`;
    }
    return `<div class="bg">${h}</div>`;
  }
  /* a side as boxes: the signs printed, a box for each number */
  function frameSideP(ts, key){
    return ts.map((t, i) => {
      const neg = negT(t), op = i ? `<span class="opS">${neg ? "−" : "+"}</span>` : "";
      const b = v => key ? `<span class="bx k">${numH(v)}</span>` : `<span class="bx"></span>`;
      if(t.t === "n") return op + b(i ? qab(t.c) : t.c);
      if(t.t === "x"){ const a = qab(t.c); if(qeq(a, ONE)) return (i ? op : neg ? "−" : "") + LV(FMT.v); return op + b(i ? a : t.c) + LV(FMT.v); }
      if(t.t === "b") return op + b(i ? qab(t.k) : t.k) + `(${sideH(t.in)})`;
      return op + absTermH(t);
    }).join("");
  }

  /* ---------------- the double number line (mm) ---------------- */
  const svgTxt = s => esc(String(s)).replace(/[A-Za-z]/g, m => `<tspan font-style="italic">${m}</tspan>`);
  function dnlSVG(q, key, wmm){
    setF(q);
    const P = pathOf(q.eq, null), L0 = P.lines[0], L1 = P.lines[1], mv = P.moves[0], x0 = solveSet(q.eq).x;
    const v0 = qv(valAt(L0.L, x0)), v1 = qv(valAt(L1.L, x0));
    const W = Math.max(70, Math.min(wmm || 90, 110)), H = 41, x0m = 20, x1m = W - 6;
    const lo = Math.min(v0, v1), hi = Math.max(v0, v1), U = v => x0m + 9 + (x1m - x0m - 18) * (hi === lo ? .5 : (v - lo) / (hi - lo));
    const a = U(v0), b = U(v1), yT = 16, yB = 26, mx = (a + b) / 2;
    const lab = (x, y, s, col) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="3.9" class="svT" fill="${col}">${svgTxt(s)}</text>`;
    const box = (x, y) => `<rect x="${x - 7.5}" y="${y}" width="15" height="5.6" rx="1.2" fill="#fff" stroke="#111827" stroke-width=".35"/>`;
    const hop = (y, yc) => `<path d="M${a} ${y} Q${mx} ${yc} ${b} ${y}" fill="none" stroke="#7c3aed" stroke-width=".45" marker-end="url(#ar${q._id})"/>`;
    const pill = y => { const t = moveT(mv), w = 3.4 + t.length * 2.1; return `<rect x="${mx - w / 2}" y="${y - 2.4}" width="${w}" height="4.2" rx="2.1" fill="#f5f3ff" stroke="#a78bfa" stroke-width=".3"/><text x="${mx}" y="${y + .95}" text-anchor="middle" font-size="2.9" class="svT" fill="#6d28d9" font-weight="700">${svgTxt(t)}</text>`; };
    const k1 = key ? [lab(b, yT - 1.8, sideT(L1.L), "#15803d"), lab(b, yB + 5, sideT(L1.R), "#15803d")] : [box(b, yT - 6.6), box(b, yB + 1)];
    return `<svg class="pic" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><defs><marker id="ar${q._id}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L6 3L0 6z" fill="#7c3aed"/></marker></defs>`
      + `<text x="2" y="${yT + 1}" font-size="2.6" class="svL" fill="#1d4ed8">LEFT SIDE</text><text x="2" y="${yB + 1}" font-size="2.6" class="svL" fill="#15803d">RIGHT SIDE</text>`
      + `<line x1="${x0m}" y1="${yT}" x2="${x1m}" y2="${yT}" stroke="#1d4ed8" stroke-width=".5"/><line x1="${x0m}" y1="${yB}" x2="${x1m}" y2="${yB}" stroke="#15803d" stroke-width=".5"/>`
      + [a, b].map(x => `<line x1="${x}" y1="${yT - .9}" x2="${x}" y2="${yB + .9}" stroke="#334155" stroke-width=".4" stroke-dasharray="${x === a ? "0" : ".8 .6"}"/>`).join("")
      + lab(a, yT - 1.8, sideT(L0.L), "#1d4ed8") + lab(a, yB + 5, sideT(L0.R), "#15803d")
      + hop(yT - 7.4, yT - 15.5) + hop(yB + 8, yB + 16) + pill(yT - 11.6) + pill(yB + 12.3)
      + k1.join("") + `</svg>`;
  }
  /* ---------------- the bar model of a story (mm, not to scale) ---------------- */
  function barSVG(q, key, wmm){
    const B = q.st.bars, W = Math.max(60, Math.min(wmm || 90, 110));
    const segW = s => s.k === "x" ? 9 : s.k === "xs" ? 16 : Math.max(8, String(s.v).length * 2.4 + 4);
    const segLab = s => s.k === "x" ? "x" : s.k === "xs" ? s.s + "x" : (B.unit === "$" ? "$" : "") + s.v;
    const draw = (parts, y, h, ox) => {
      ox = ox || 3;
      const pw = p => Math.max(p.segs.reduce((u, s) => u + segW(s), 0), p.lab ? p.lab.length * 1.55 + 3 : 0);
      const tot = parts.reduce((t, p) => t + pw(p), 0), k = Math.min(1.7, (W - ox - 3) / tot);
      let x = 0, out = "";
      parts.forEach(p => {
        const x0 = x, natural = p.segs.reduce((u, s) => u + segW(s), 0), stretch = pw(p) / natural;
        p.segs.forEach(s => { const w = segW(s) * stretch * k; out += `<rect x="${ox + x}" y="${y}" width="${w}" height="${h}" fill="${s.k === "n" ? "#fef3c7" : "#dbeafe"}" stroke="#111827" stroke-width=".35"/><text x="${ox + x + w / 2}" y="${y + h / 2 + 1.3}" text-anchor="middle" font-size="3.4" class="svT">${svgTxt(segLab(s))}</text>`; x += w; });
        if(p.lab) out += `<text x="${ox + (x0 + x) / 2}" y="${y - 1.2}" text-anchor="middle" font-size="2.5" class="svL" fill="#475569">${esc(p.lab)}</text>`;
      });
      return { out, w:x };
    };
    if(B.rows){
      let out = "", y = 4;
      B.rows.forEach(r => { const d = draw([{ lab:"", segs:r.segs }], y, 7, 9); out += `<text x="2" y="${y + 5}" font-size="3" class="svL">${r.lab}</text>` + d.out; y += 11; });
      return `<svg class="pic" width="${W}mm" height="${y + 4}mm" viewBox="0 0 ${W} ${y + 4}">${out}<text x="${W / 2}" y="${y + 2}" text-anchor="middle" font-size="2.6" class="svL" fill="#475569">the same cost when the bars are the same length</text></svg>`;
    }
    const d = draw(B.parts, 5, 8), y2 = 16;
    let tot = "";
    const end = 3 + d.w, start = 3;
    if(B.take){
      const tw = Math.min(12, d.w * .25);
      tot = `<rect x="${end - tw}" y="5" width="${tw}" height="8" fill="url(#hat)" stroke="#dc2626" stroke-width=".35"/><text x="${end - tw / 2}" y="${y2 + 2.6}" text-anchor="middle" font-size="3" class="svT" fill="#dc2626">take ${B.take}</text>`
        + `<path d="M${start} ${y2} v1.6 H${end - tw} v-1.6" fill="none" stroke="#111827" stroke-width=".35"/><text x="${(start + end - tw) / 2}" y="${y2 + 5.2}" text-anchor="middle" font-size="3.4" class="svT">${B.total}</text>`;
    } else tot = `<path d="M${start} ${y2} v1.6 H${end} v-1.6" fill="none" stroke="#111827" stroke-width=".35"/><text x="${(start + end) / 2}" y="${y2 + 5.2}" text-anchor="middle" font-size="3.4" class="svT">${B.unit === "$" ? "$" : ""}${B.total}${B.unit && B.unit !== "$" ? " " + B.unit : ""}</text>`;
    return `<svg class="pic" width="${W}mm" height="25mm" viewBox="0 0 ${W} 25"><defs><pattern id="hat" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="1.6" stroke="#fca5a5" stroke-width=".5"/></pattern></defs>${d.out}${tot}</svg>`;
  }
  let PICN = 0;

  /* ---------------- inequalities (the tool's tab 4) ---------------- */
  const KIND4 = { sweet:["two", "both"], mild:["neg", "two", "brk"], medium:["both", "brk", "neg", "frac"], spicy:["frac", "both", "brk"] };
  const flips = q => pathOf(q.eq, null).moves.some(isFlip);
  const intX = q => isInt(solveSet(q.eq).x);
  const strictW = r => r === "lt" || r === "gt", leftW = r => r === "lt" || r === "le";
  function nlRangeW(b){ const lo = Math.floor(b) - rnd(3, 6); return { lo, hi:lo + 10 }; }
  function qIqLine(level, i, o, used){
    for(let t = 0; t < 40; t++){
      const b = level === "sweet" ? rnd(1, 9) : rnd(-6, 9), rel = pick(["lt", "le", "gt", "ge"]), k = "nl" + b + rel;
      if(used.has(k)) continue; used.add(k);
      return Object.assign({ b, rel, mode:i % 2 ? "draw" : "read" }, nlRangeW(b));
    }
    return null;
  }
  function qIqSolve(level, i, o, used){
    const want = level === "sweet" ? i % 3 === 2 : level === "mild" ? i % 2 === 0 : null;
    const q = pq(level, 4, level === "sweet" && want ? ["neg"] : KIND4[level], q0 => (want == null || flips(q0) === want) && (level === "spicy" || intX(q0)), used);
    return q && Object.assign({ q }, nlRangeW(qv(solveSet(q.eq).x)));
  }
  function qIqFlip(level, i, o, used){
    const want = i % 2 === 0;
    const q = pq(level, 4, KIND4[level].concat(["neg"]), q0 => pathOf(q0.eq, null).moves.some(m => (m.k === "mul" || m.k === "div") && isFlip(m) === want), used);
    if(!q) return null;
    const P = pathOf(q.eq, null), j = P.moves.findIndex(m => (m.k === "mul" || m.k === "div") && isFlip(m) === want);
    return { q, j };
  }
  function qIqMis(level, i, o, used){
    for(let t = 0; t < 20; t++){
      const q = pq(level, 4, level === "medium" || level === "spicy" ? ["both", "brk", "neg"] : ["neg", "both"], q0 => flips(q0) && pathOf(q0.eq, null).moves.length >= 2, used);
      if(!q) continue;
      setF(q);
      const P = pathOf(q.eq, null), j = P.moves.findIndex(isFlip), right = P.lines[j + 1];
      const wrong = { L:right.L.map(cloneT), R:right.R.map(cloneT), rel:P.lines[j].rel }, W = pathOf(wrong, null);
      if(!W.ok) continue;
      return { q, who:pick(NAMES_P), m:{ j, lines:P.lines.slice(0, j + 1).concat(W.lines), moves:P.moves.slice(0, j + 1).concat(W.moves), bad:j + 1, wa:solveSet(wrong) } };
    }
    return null;
  }
  /* a number line in mm: blank (ticks and numbers), or with a graph (the circle, open or closed, and the arrow) */
  function nlSVG(o){
    const W = o.w || 84, H = 12.5, n = o.hi - o.lo, X = k => 5 + (k - o.lo) * (W - 10) / n, y = 5;
    let s = `<svg class="pic nlP" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><line x1="1.2" y1="${y}" x2="${W - 1.2}" y2="${y}" stroke="#111827" stroke-width=".38"/>`
      + `<path d="M.6 ${y}l2.2 -1.3v2.6z M${W - .6} ${y}l-2.2 -1.3v2.6z" fill="#111827"/>`;
    for(let k = o.lo; k <= o.hi; k++) s += `<line x1="${X(k)}" y1="${y - 1.4}" x2="${X(k)}" y2="${y + 1.4}" stroke="#111827" stroke-width=".3"/><text x="${X(k)}" y="${y + 5.6}" text-anchor="middle" font-size="3.1" class="svT" fill="#334155">${k < 0 ? "−" + -k : k}</text>`;
    if(o.show){
      const xb = 5 + (o.b - o.lo) * (W - 10) / n, lt = leftW(o.rel), x1 = lt ? 3.2 : W - 3.2;
      s += `<line class="nlK" x1="${xb}" y1="${y}" x2="${x1 + (lt ? 1.6 : -1.6)}" y2="${y}" stroke="${o.col}" stroke-width="1.1"/><path class="nlKf" d="M${x1} ${y}l${lt ? 2.6 : -2.6} -1.7v3.4z" fill="${o.col}"/>`
        + `<circle class="nlK${strictW(o.rel) ? "" : " nlKf"}" cx="${xb}" cy="${y}" r="1.45" fill="${strictW(o.rel) ? "#fff" : o.col}" stroke="${o.col}" stroke-width=".5"/>`;
    }
    return s + `</svg>`;
  }

  /* ---------------- change the subject (the tool's tab 5) ---------------- */
  const KIND5 = { sweet:["one", "two"], mild:["two", "frac", "one"], medium:["frac", "pow", "two"], spicy:["pow", "twice", "frac"] };
  function q5(kinds, ok, used){
    return fresh(used, () => {
      const q = makeLit(pick(kinds)); if(!q || !q.env || q.env[q.s].pk) return null;
      if(ok && !ok(q)) return null;
      return q;
    }, q => "l" + q.id + "|" + q.s);
  }
  const plan5W = q => { FMT.v = q.s; FMT.dec = !!q.dec; return litDerive(q).plan; };
  function qCs(level, i, o, used){ const q = q5(KIND5[level], null, used); return q && { q }; }
  function qCt(level, i, o, used){ const q = q5(level === "sweet" ? ["one", "two"] : level === "mild" ? ["two", "frac"] : ["frac", "two", "pow"], q0 => q0.kind !== "twice", used); return q && { q }; }
  function qCu(level, i, o, used){
    const q = q5(KIND5[level], q0 => !!litRows(q0, 3), used); if(!q) return null;
    const rows = litRows(q, 3); return rows && { q, rows };
  }
  function qCm(level, i, o, used){
    for(let t = 0; t < 20; t++){
      const q = q5(level === "sweet" || level === "mild" ? ["two", "frac"] : ["two", "frac", "pow"], null, used); if(!q) continue;
      const P = plan5W(q), s = q.s, tries = litMisAll(q, P).filter(x => x.kind === "one" || x.kind === "sign");
      if(!tries.length || P.moves.length > 3) continue;
      const tr = pick(tries), j = tr.j, lines = P.lines.slice(0, j + 1).concat([tr.line]), moves = P.moves.slice(0, j + 1);
      let c = tr.line;
      for(let k = j + 1; k < P.moves.length; k++){ c = lapply(c, P.moves[k], s); lines.push(c); moves.push(P.moves[k]); }
      const end = lines[lines.length - 1]; if(!(end.L.t === "v" && end.L.s === s)) continue;
      return { q, who:pick(NAMES_P), m:{ lines, moves, bad:j + 1, kind:tr.kind, mv:tr.mv, end } };
    }
    return null;
  }
