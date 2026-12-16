
  /* =====================================================================
     THE PAPER: shared by the three Data Analysis A worksheet creators
     (tools/data-quiz/ws/common.js). The quizzes' question makers (above)
     give the data, the answers and the reasons; this part sets them out on
     paper: the pictures in mm, labelled boxes or lines for the answer (by
     level), "circle the letter" for a choice, a printed scale to draw a box
     plot on, and an answer key that gives the reason.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same */
  const sigOfIt = it => String(it.pic || "").replace(/<[^>]+>/g, "").slice(0, 160) + "|" + String(it.q).replace(/<[^>]+>/g, "").slice(0, 160);
  function freshIt(used, make){
    for(let t = 0; t < 30; t++){ let it = null; try{ it = make(); } catch(e){ it = null; } if(!it) continue; const k = sigOfIt(it); if(!used.has(k)){ used.add(k); return it; } }
    return make();
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "")
    .replace(/Draw the box plot: drag each handle to its value\./g, "Draw the box plot on the scale.")
    .replace(/ Use your calculator's statistics mode if you like\./g, " You may use a calculator.");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");

  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const LINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  function card(q0, n, o, key){
    const L = lvl(q0);
    if(q0.cc === "flu") return `<div class="qCard flu">${HEAD(q0, n, q0.body)}${key ? `<div class="keyAns">${q0.key}</div>` : `<div class="mrow"><span class="ln"></span></div>`}</div>`;
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : LINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : q0.fig;
    const body = key && q0.bodyKey != null ? q0.bodyKey : q0.body;
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}">${HEAD(q0, n, q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const dpNote = f => f.dp != null && f.dp > 0 ? `<span class="wd tl">(to ${wordN(f.dp)} decimal place${f.dp === 1 ? "" : "s"})</span>` : "";
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc"){
      return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${"ABCD"[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`
        + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? LINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    }
    if(s.t === "box") return "";
    const line = it.lines[0];
    if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`;
    return wls(L === 2 ? 2 : 3) + `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln"></span>`)}</div>`;
  }
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return `<b>${"ABCD"[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "box"){ const F = s.fields[0].ans; return `min ${V(F.min)}, Q₁ ${V(F.q1)}, median ${V(F.med)}, Q₃ ${V(F.q3)}, max ${V(F.max)}`; }
    return it.lines[0].replace(/@F(\d+)@/g, (_, j) => `<b>${V(s.fields[+j].ans)}</b>`);
  }
  /* o: { side, cc, fig (replace the picture), body, ans(L) (replace the answer space), why (a Why line under a choice), work (lines above the boxes) } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    let fig = o.fig != null ? o.fig : it.pic || "", figKey = o.figKey || null;
    if(s.t === "box"){
      const f = s.fields[0];
      fig = (fig ? `<div class="figCol">${fig}</div>` : "") + PX.boxes([{ blank:true }], { S:f.S, unit:f.unit, grid:true, fine:true, aria:"a scale to draw the box plot on", W:380 });
      figKey = (it.pic ? `<div class="figCol">${it.pic}</div>` : "") + PX.boxes([{ F:f.ans }], { S:f.S, unit:f.unit, labels:true, fine:true, W:380 });
    }
    return { it, side:!!o.side, cc:o.cc || (s.t === "box" ? "bp" : ""), ask:paperText(o.ask || it.q), fig, figKey, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why() };
  }
  /* "spot the mistake": the item's printed working, then what went wrong */
  const MIS_ANS = L => LINE("What went wrong:") + wls(L >= 2 ? 1 : 0) + LINE("Right answer:");

  /* ---------- the frame, the same for all three pages ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .stW, .stT, .figRow, .mcP, .dataBox, .pxFreq").forEach(el => {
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
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, PX, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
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
