  /* =====================================================================
     THE PAPER, TRIANGLES AND QUADRILATERALS (tools/figures-quiz/ws/gcom.js):
     what Triangles and Quadrilaterals and Angles and Sides with Reasons share
     on paper: a size with its reason in brackets, a figure to put marks on,
     dots to join, parts of a figure to go over, and pictures to choose from.
     The card, the scaffolds and the key are the linear family's
     (tools/linear-quiz/ws/common.js), with ws/fcom.js of the functions family
     and ws/frc.js of the fractions family.
     ===================================================================== */
  const FK = .172, isP = h => h && typeof h === "object" && h.svg;
  /* the screen's words, for a pencil */
  const GWORDS = [[/Pull a corner/g, "Move a corner"], [/Click the side/g, "Go over the side"], [/Click side/g, "Go over side"], [/Click the <b>longest side<\/b>/g, "Go over the <b>longest side</b>"], [/Click the <b>two sides<\/b>/g, "Go over the <b>two sides</b>"], [/Click the angle/g, "Shade the angle"], [/Click the corner/g, "Put a ring round the corner"], [/Click the/g, "Mark the"],
    [/Pull (<span class="nw">\w<\/span>) so that it is/g, "Choose a dot for $1, and draw the triangle, so that it is"], [/Pull (<span class="nw">\w<\/span>) so that/g, "Choose a dot for $1, and join it up, so that"], [/Click <b>every<\/b> dot where/g, "Put a ring round <b>every</b> dot on the line where"], [/Pull it, and keep the marks\./g, "The figure is pulled out of shape, but every mark stays true."], [/Pull (<span class="nw">\w<\/span>), and keep/g, "$1 is moved, keeping"], [/Pull it, and keep it/g, "It is pulled out of shape, but it is still"], [/ One line is the first to go wrong\./g, " One line is the first to go wrong."]];
  const gTx = h => GWORDS.reduce((s, [a, b]) => s.replace(a, b), pTx(String(h || "")));
  const picG = (it, k, mx) => it.pic ? picS(it.pic, k || FK, mx) : it.mq && !it.after ? picS(ePic(it.eng, it.mq, it.start), k || FK, mx) : "";
  /* a line for a reason, in brackets */
  const RSNL = (r, key, w) => `<span class="rsP">(${key ? `<b class="gK">${r}</b>` : `<span class="ln rl${w ? " " + w : ""}"></span>`})</span>`;
  const BANKR = L => bankHTML(L.map(k => cap(rtN(k))), "Reasons:");
  function sayP(s, L, key){
    const n = s.L.length, bank = L <= 1 ? BANKR(s.bank) : "";
    if(!key && L >= 3) return wls(n + 1) + `<div class="ind wt0">Write a reason in brackets for every line.</div>`;
    return (key ? "" : bank) + s.L.map((z, i) => `<div class="stp ind syP">${n > 1 ? `<b class="syI">${i + 1}</b>` : ""}<span class="nwf">${z.lhs || z.st || ""}${z.field ? ` ${key ? gK(vs(z.field.ans)) : `<span class="ln sh sz"></span>`}<span class="un">${z.field.unit === "°" ? "°" : " " + (z.field.unit || "")}</span>` : ""}</span>${RSNL(rtN(z.r), key)}</div>`).join("");
  }
  /* pictures to choose from, each with a box */
  const OPTP = (L, ok, key, k) => `<div class="optG ind n${L.length}">${L.map((h, i) => `<div class="optP${key && i === ok ? " hitP" : ""}"><span class="mcL">${MCLET[i]}</span>${mmW(h.svg, (k || .15) * DK())}</div>`).join("")}</div>`;
  const isFull4 = L => L.length > 3;
  /* a figure with something put on it in the key */
  const tapFig = (s, key) => { const q = Object.assign({}, s, { picks:key ? s.ans.slice() : [], mk:null, done:!!key, solved:!!key, last:true }); const D = s.D; return picS(`<svg class="pcPic ePic" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="A figure">${D.inner}${key ? `<g>${q.picks.map(k => partG(q, k, CQ.ok, true)).join("")}</g>` : ""}</svg>`, .16); };
  const markFig = (s, key) => { const m = key ? wantM(s) : { t:{}, ar:{}, bx:{}, a:{} }, D = mkFig(s, m, key ? CQ.ok : null); return picS(`<svg class="pcPic ePic" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="A figure to put marks on">${D.inner}</svg>`, .16); };
  /* a grid of dots 5.2 mm apart: the corners that stay, and in the key the finished shape */
  function dotFig(s, key){
    const g = grdG(s), P = s.t === "dots" ? s.P : s.P0, k = 5.2 / g.c; let h = dotBg(s);
    if(s.t === "dots"){
      h += s.ln ? `<line x1="${f1n(g.X(s.ln[0][0]))}" y1="${f1n(g.Y(s.ln[0][1]))}" x2="${f1n(g.X(s.ln[1][0]))}" y2="${f1n(g.Y(s.ln[1][1]))}" stroke="#f59e0b" stroke-width="2.4" stroke-dasharray="8 6"/>` : "";
      if(key) s.ans.forEach(i => { const c = s.cand[i]; h += `<path d="M${f1n(g.X(P[0][0]))} ${f1n(g.Y(P[0][1]))}L${f1n(g.X(c[0]))} ${f1n(g.Y(c[1]))}L${f1n(g.X(P[1][0]))} ${f1n(g.Y(P[1][1]))}" fill="none" stroke="#86efac" stroke-width="2"/><circle cx="${f1n(g.X(c[0]))}" cy="${f1n(g.Y(c[1]))}" r="9" fill="none" stroke="${CQ.ok}" stroke-width="3"/>`; });
      h += `<path d="M${f1n(g.X(P[0][0]))} ${f1n(g.Y(P[0][1]))}L${f1n(g.X(P[1][0]))} ${f1n(g.Y(P[1][1]))}" stroke="${CQ.line}" stroke-width="3.4" stroke-linecap="round"/>`; P.forEach((p, i) => { h += `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="4.6" fill="${CQ.ink}"/><text class="ui halo" x="${f1n(g.X(p[0]) + (i ? 12 : -12))}" y="${f1n(Math.min(g.H - 3, g.Y(p[1]) + 18))}" font-size="17" text-anchor="middle" fill="${CQ.ink}">${s.n[i]}</text>`; });
    } else {
      const Q = key ? s.sol : P, on = i => !s.mv.includes(i), keep = Q.map((p, i) => i).filter(on), pt = p => f1n(g.X(p[0])) + " " + f1n(g.Y(p[1]));
      if(key) h += `<path d="M${Q.map(pt).join("L")}Z" fill="#dcfce7" fill-opacity=".75" stroke="${CQ.ok}" stroke-width="3" stroke-linejoin="round"/>` + factG(s, Q, g); else h += `<path d="M${keep.map(i => pt(Q[i])).join("L")}" fill="none" stroke="${CQ.line}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      const T = letG(s, Q, g).split("</text>").filter(Boolean); T.forEach((t, i) => { if(key || on(i)) h += t + "</text>"; }); Q.forEach((p, i) => { if(key || on(i)) h += `<circle cx="${f1n(g.X(p[0]))}" cy="${f1n(g.Y(p[1]))}" r="4.6" fill="${key ? CQ.ok : CQ.ink}"/>`; });
    }
    return mmW(`<svg class="pcPic ePic" viewBox="0 0 ${f1n(g.W)} ${f1n(g.H)}" role="img" aria-label="A grid of dots">${h}</svg>`, k * DK(), 176);
  }
  /* a question from these quizzes */
  function fromG(it, sig, o){
    if(!it) return null; const s = it.steps[0], f = Object.assign({}, o || {}), ask = f.ask || gTx(it.q), why = gTx(s.why()), k = sig + it.key + "|" + stripT(it.q) + "|" + (it.sig || "") + "|" + (it.pic || "").length, B = x => drawnQ(k, Object.assign({ ask, why, it }, f, x));
    if(s.t === "say") return B({ fig:() => picG(it), why:"", steps:(L, key) => key ? `<div class="keyS ind">${NB(why)}</div>` : sayP(s, L, key), full:f.full != null ? f.full : s.L.length > 1 });
    if(s.t === "tap") return B({ fig:() => tapFig(s, false), figKey:() => tapFig(s, true), steps:() => "<span></span>" });
    if(s.t === "mark") return B({ fig:() => markFig(s, false), figKey:() => markFig(s, true), steps:() => "<span></span>" });
    if(s.t === "pull" || s.t === "dots") return B({ sigK:sig + it.key + JSON.stringify([s.t === "dots" ? s.P : s.P0.filter((p, i) => !s.mv.includes(i)), s.ans || 0]), fig:() => dotFig(s, false), figKey:() => dotFig(s, true), steps:() => "<span></span>", why:(s.t === "pull" && s.ways !== 1 ? "One way is shown. " : "") + why });
    if(s.t === "mc" && isP(s.opts[0].h)) return B({ fig:() => picG(it), steps:(L, key) => OPTP(s.opts.map(z => z.h), s.opts.findIndex(z => z.ok), key), full:true });
    if(s.t === "form"){ it.steps[0].rows.forEach(r => { r.lab = String(r.lab).replace(/^Because…$/, "Because").replace(/\.$/, "").replace(/ ?=<\/span>$/, "</span> ="); }); if(!o || o.full == null) f.full = true; }
    if(s.t === "num"){ if(/\|/.test(s.tpl)) f.full = true; s.fields.forEach(F0 => { if(!F0.show && F0.unit) F0.show = vs(F0.ans, 4); }); }
    const q = fromQ(Object.assign({}, it, { q:gTx(it.q) }), sig, Object.assign({ fig:() => picG(it) }, f)); if(q) q.sigK = k; return q;
  }
  const gq = (used, L, level, sig, o) => quizQ(used, L, level, sig, o), PIN = (sig, o) => drawnQ(sig, o);
  /* several small figures in a row, a letter under each, and places to write */
  const FIGR = (L, key, o) => { o = o || {}; return `<div class="fgG ind n${L.length}${o.cls ? " " + o.cls : ""}">${L.map((z, i) => `<div class="fgC"><div class="fgP">${mmW(z.svg, (o.k || .15) * DK())}</div>${z.A.map(([lab, a]) => `<div class="fgA">${lab ? WD0(lab) : ""}${key ? `<b class="gK wdK">${a}</b>` : `<span class="ln fw"></span>`}</div>`).join("")}</div>`).join("")}</div>`; };
  const figOf = (F0, o) => { const D = figD(F0, Object.assign({ W:250, H:190, u:15.5, px:22 }, o || {})); return `<svg class="pcPic ePic" viewBox="0 0 ${f1n(D.W)} ${f1n(D.H)}" role="img" aria-label="A figure">${D.inner}</svg>`; };
  /* a worked example: words are set as words, and maths as maths */
  const exG = (fig, head, rows) => exS(fig, head, rows.map(([a, m, w]) => [a, /class="nw"/.test(m) ? m : `<span class="exW">${m}</span>`, w]));
