  /* =====================================================================
     THE PAPER: Trigonometry C (tools/trig-c-quiz/ws/common.js), shared by
     the two worksheets (Trigonometry in 3D; Sine, Cosine and Area Rules).
     The quizzes' question makers (above) give the solids, the towers, the
     triangles, the answers and the working; this part sets them out on
     paper: solids, towers and triangles drawn in mm, choices to circle,
     frames of boxes for the numbers (Sweet and Mild) or lines for the
     working, and an answer key that gives the working.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and a story told once a paper if it can be */
  const sigOfIt = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => String(o.h).replace(/<[^>]+>/g, "")).join("/").slice(0, 120) : "");
  const ctxOfIt = it => it && it.ctx ? it.ctx : "";
  function freshIt(used, make){
    let spare = null;
    for(let t = 0; t < 30; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
      if(!it) continue;
      const k = sigOfIt(it), c = ctxOfIt(it);
      if(used.has(k)) continue;
      if(c && used.has("c:" + c)){ if(!spare) spare = it; continue; }
      used.add(k); if(c) used.add("c:" + c); return it;
    }
    if(spare){ used.add(sigOfIt(spare)); return spare; }
    return make();
  }
  /* a square root, drawn: a tick and a bar over what it covers (a typed √ hangs below the line) */
  const SQ = inner => `<span class="sq"><svg class="sqT" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.6 12.4 L3 10.6 L6.2 19 L10 0.9" fill="none" stroke="#111827" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><span class="sqI">${inner}</span></span>`;
  const RADS = s => String(s || "").replace(/√\(([^()]*)\)|√(\d[\d,.]*|[A-Za-z][A-Za-z0-9²]*)/g, (m, a, b) => SQ(a != null ? a : b));
  /* the screen's words, for paper: "Drag the pointer" becomes "Draw" */
  const paperText = s => RADS(String(s || ""));
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper; tall pictures are held to a height instead */
  const mmPic = (h, mm, maxH) => String(h || "").replace(/ data-same="1" data-what="[^"]*"/g, "")
    .replace(/<svg class="pcPic ([^"]*)" viewBox="0 0 ([\d.]+) ([\d.]+)"(?: width="[^"]*" height="[^"]*")?/g, (m, a, w, hh) => {
      let W = mm, H = mm * hh / w;
      if(maxH && H > maxH){ H = maxH; W = maxH * w / hh; }
      return `<svg class="pcPic ${a}" viewBox="0 0 ${w} ${hh}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm"`; });
  const PIC = () => OPTS.density === "roomy" ? 74 : OPTS.density === "tight" ? 56 : 64;
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${RADS(h)}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${RADS(h)}</div>`;
  const SKETCH = mm => `<div class="drawBox sk" style="--drawH:${mm || 32}mm"></div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  function card(q0, n, o, key){
    const L = lvl(q0);
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : (typeof q0.fig === "function" ? q0.fig(L) : q0.fig);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}">${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const MCLET = "ABCD";
  function mcHTML(s, pics){
    if(pics) return `<div class="mcP pics ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${mmPic(o.h, 38, 30)}</span></div>`).join("")}</div>`;
    return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  }
  /* a bearing: three digit boxes (Sweet and Mild); a line after (Medium and Spicy) */
  const bearIn3 = (L, pre) => L <= 1
    ? `<div class="ptAns ind">${pre ? `<span class="wt">${pre}</span>` : ""}<span class="b3">${BX("d")}${BX("d")}${BX("d")}</span><span class="dU">°</span></div>`
    : PLINE(pre || "Bearing:", "°");
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc") return mcHTML(s, it.mcPics) + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    if(s.t === "bear") return (L >= 2 ? wls(L === 2 ? 1 : 2) : "") + bearIn3(L, s.pre ? s.pre : "Bearing:");
    if(s.t === "fields"){
      const lines = it.plines || it.lines;
      if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + lines.map(line => `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`).join("");
      return wls(L === 2 ? 1 : 2) + lines.map(line => `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln sh"></span>`)}</div>`).join("");
    }
    return "";
  }
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return it.mcPics ? `<b>${MCLET[i]}</b>` : `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "bear") return `<b>${tb(s.ans)}</b>`;
    const pre = (it.lines[0].match(/<span class="ansW[^"]*">([\s\S]*?)<\/span>/) || [])[1] || "";
    if(s.dms) return `${pre} <b>${s.dms.d}°${s.dms.m}′</b>`;
    if(s.t === "fields") return it.lines.map(l => l.replace(/@F(\d+)@/g, (_, j) => { const f = s.fields[+j]; return `<b>${f.dp != null && f.dp > 0 ? fx(f.ans, f.dp) : V(f.ans)}</b>`; })).join("&emsp;");
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), work (lines above the boxes), key, whyKey } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", PIC());
    return { it, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why() };
  }
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .figRow, .mcP, .gapP").forEach(el => {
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
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, PC, IB, AT, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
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
  const full = () => 1;
  const at = (i, list) => list[i % list.length];
