  /* =====================================================================
     THE PAPER (tools/geo-b-quiz/ws/common.js): Congruent and Similar
     Triangles, and Angles in Polygons. The quizzes' question makers (above)
     give the figures, the answers and the working; this part sets them
     out on paper: figures drawn in mm (triangles to construct and to cut
     out at their true size, polygons to measure with a protractor),
     choices to circle, boxes for numbers (Sweet and Mild) or lines to
     write the working on, a reason for every step of a chain, and an
     answer key that gives the working.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same */
  const sigOfIt = it => it.key ? "k:" + it.key : String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + String(it.pic || "").length;
  function freshIt(used, make){
    for(let t = 0; t < 30; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      used.add(k); return it;
    }
    let it = null; for(let t = 0; t < 10 && !it; t++){ try{ it = make(); } catch(e){ it = null; } }
    return it;
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "").replace(/ Work one step at a time: give each angle( \(or side\))? and the reason for it\./, " Give a reason for every step.");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper: mm wide, and never more than maxH tall */
  const mmPic = (h, mm, maxH) => String(h || "")
    .replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"(?: width="[^"]*" height="[^"]*")?/g, (m, a, vb) => {
      const v = vb.trim().split(/\s+/).map(Number), w = v[2], hh = v[3];
      let W = mm, H = mm * hh / w; if(maxH && H > maxH){ W = W * maxH / H; H = maxH; }
      return `<svg class="pcPic ${a}" viewBox="${vb}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm"`; });
  const PIC = () => OPTS.density === "roomy" ? 74 : OPTS.density === "tight" ? 56 : 64;
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* The paper is measured, then drawn. A card is made once for each set of options, so a shuffled bank (or a figure drawn when
     the card is) can't come out a line taller the second time. */
  function card(q0, n, o, key){ const M = q0.made || (q0.made = {}), id = JSON.stringify([n, !!key, o]); return M[id] || (M[id] = cardNow(q0, n, o, key)); }
  function cardNow(q0, n, o, key){
    const L = lvl(q0);
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : (typeof q0.fig === "function" ? q0.fig(L) : q0.fig);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${q0.full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const MCLET = "ABCD";
  function mcHTML(s){
    return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  }
  /* a chain of reasoning: a line for every step, the angle and its reason; at Sweet and Mild the reasons to choose from are printed */
  const RSN = k => (typeof A_RS !== "undefined" && A_RS[k] ? A_RS[k].t : k);
  function chainHTML(it, L){
    const s = it.steps[0];
    let h = "";
    if(L <= 1){
      const bank = shuffle([...new Set(s.rows.flatMap(r => r.opts))]);
      h += `<div class="rBank ind"><span class="rbH">Reasons to choose from:</span> ${bank.map(k => `<span class="rbI">${RSN(k)}</span>`).join("")}</div>`;
    }
    s.rows.forEach(r => {
      if(r.pre && L <= 1) h += `<div class="hintP ind">${r.pre}</div>`;
      h += `<div class="chP ind"><span class="chN">${NAMEQ(r.name)}</span> = ${L <= 1 ? BX("w") : `<span class="ln sh"></span>`}<span class="wd tl">${r.unit}</span><span class="wd">because</span><span class="ln"></span></div>`;
    });
    return h;
  }
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc") return mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    if(s.t === "stmt") return `<div class="ptAns ind stmtP">${s.tri ? "△" : ""}${PTN(s.fname)}&ensp;${s.sym}&ensp;${s.tri ? "△" : ""}${s.ans.map(() => BX("s")).join("")}</div>`;
    if(s.t === "chain") return chainHTML(it, L);
    if(s.t === "fields"){
      const lines = it.plines || it.lines;
      if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + lines.map(line => `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`).join("");
      return wls(L === 2 ? 1 : 2) + lines.map(line => `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln sh"></span>`)}</div>`).join("");
    }
    return "";
  }
  const fracKey = f => f.frac && f.kf && !terminD(f.kf.d / gcdN(Math.round(f.kf.n), Math.round(f.kf.d))) ? (() => { const n = Math.round(f.kf.n), d = Math.round(f.kf.d), g = gcdN(n, d); return `${n / g}/${d / g}`; })() : V(f.ans);
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "stmt") return `${s.tri ? "△" : ""}${s.fname} ${s.sym} ${s.tri ? "△" : ""}<b>${s.ans.join("")}</b>`;
    if(s.t === "chain") return s.rows.map(r => `${NAMEQ(r.name)} = <b>${V(r.ans)}${r.unit === "°" ? "°" : " " + r.unit}</b> (${RSN(r.r)})`).join("<br>");
    if(s.t === "fields") return (it.plines || it.lines).map(l => l.replace(/@F(\d+)@/g, (_, j) => `<b>${fracKey(s.fields[+j])}</b>`)).join("&emsp;");
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), work (lines above the boxes), key, whyKey } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", PIC(), o.maxH || 46);
    return { it, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why(), full:!!o.full };
  }
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .chP, .rBank").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 12 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .92) + "px";
        });
      });
    }
    const PAGE = WSFrame({
      title:c.title,
      paperTitle:(o, key) => c.paper + (key ? " — ANSWERS" : ""),
      code:c.code,
      levels:c.levels, defaultLevels:["sweet", "mild"], types:c.types,
      readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),
      beforeBuild:o => { OPTS = o; },
      redraw:["spaceSel"],
      example:c.example,
      after:o => { OPTS = o; fitAll(); },
      yourTurn:c.yourTurn,
      reset:() => { document.getElementById("spaceSel").value = "fade"; }
    });
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { document.getElementById("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ const ts = URLP.get("types").split(","); c.types.forEach(T => { const on = ts.includes(T.k); document.getElementById("k" + T.k).checked = on; document.getElementById("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt(document.getElementById("n" + T.k).value, 10) > 0)) document.getElementById("n" + T.k).value = T.n; }); ch = true; }
      if(URLP.get("key") === "1"){ document.getElementById("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, GB, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const at = (L, i, list) => list[i % list.length];
