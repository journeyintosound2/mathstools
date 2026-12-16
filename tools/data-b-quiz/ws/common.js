  /* =====================================================================
     THE PAPER: Data Analysis B, Two Variables (tools/data-b-quiz/ws/common.js).
     The quizzes' question makers (above) give the data, the answers and the
     reasons; this part sets them out on paper: the scatter plots in mm,
     choices to circle, words to circle in a sentence (Sweet and Mild) or
     lines to write it on, a printed grid to plot on, and an answer key that
     draws every plot and line and gives the reason.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and a story told once a paper if it can be */
  const sigOfIt = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 160) + "|" + (it.mq ? JSON.stringify(it.mq.P || it.mq.qs || "").slice(0, 120) : String(it.pic || "").length);
  const ctxOfIt = it => it && it.R && it.R.c ? it.R.c.xs + "|" + it.R.c.ys : "";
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
  /* the screen's words, for paper */
  const paperText = s => String(s || "")
    .replace(/ Click it\./g, " Circle it on the graph.")
    .replace(/move the line until it follows the trend through the middle of the points/g, "use a ruler to draw one straight line that follows the trend through the middle of the points")
    .replace(/Plot (the other|the) (\w+) pairs from the table on the grid\./g, "Plot $1 $2 pairs from the table on the grid.");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper */
  const mmPic = (h, mm) => String(h || "").replace(/<svg class="pxPic (sxPic|sxMini)([^"]*)" viewBox="0 0 ([\d.]+) ([\d.]+)"(?: width="[^"]*" height="[^"]*")?/g,
    (m, a, b, w, hh) => `<svg class="pxPic ${a}${b}" viewBox="0 0 ${w} ${hh}" width="${mm}mm" height="${(mm * hh / w).toFixed(1)}mm"`);
  /* the plot's size on paper: half a page across in two columns, a little more on its own */
  const PIC = () => OPTS.density === "roomy" ? 92 : 78, PICS = 78, MINI = 34;   /* PICS: beside a table, the plot keeps its size */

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
  const LETTERS = "ABCD";
  function mcHTML(s, pics){
    if(pics) return `<div class="mcPics ind">${s.opts.map((o, i) => `<figure><figcaption>${LETTERS[i]}</figcaption>${mmPic(o.h, MINI)}</figure>`).join("")}</div>`;
    return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${LETTERS[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  }
  /* a sentence with gaps: Sweet and Mild circle a word in each bracket; Medium and Spicy write it on lines */
  const gapCircle = s => `<div class="gapP ind">${s.tpl.replace(/@G(\d+)@/g, (_, j) => `<span class="gapW">( ${s.gaps[+j].opts.join(" / ")} )</span>`)}</div><div class="circ ind">Circle one word in each bracket.</div>`;
  const gapKey = s => s.tpl.replace(/@G(\d+)@/g, (_, j) => `<b>${s.gaps[+j].ok}</b>`);
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc") return mcHTML(s, it.mcPics) + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    if(s.t === "gaps") return L <= 1 ? gapCircle(s) : wls(3);
    if(s.t === "fields"){
      const line = it.lines[0];
      if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`;
      return wls(L === 2 ? 1 : 2) + `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln"></span>`)}</div>`;
    }
    return "";
  }
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return it.mcPics ? `<b>${LETTERS[i]}</b>` : `<b>${LETTERS[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "gaps") return gapKey(s);
    if(s.t === "fields") return it.lines[0].replace(/@F(\d+)@/g, (_, j) => `<b>${V(s.fields[+j].ans)}</b>`);
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), work (lines above the boxes), key, whyKey } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", it.pic && /sxTwo/.test(it.pic) ? MINI + 6 : PIC());
    return { it, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why() };
  }
  /* the plane for plotting on paper: Sweet and Mild print the scales; Medium the axes only; Spicy a blank grid */
  function gridFor(f, L, key, extra){
    const base = { fr:f.fr, xn:f.xn, yn:f.yn, mx:f.mx, my:f.my, fine:true, mm:PICS };
    if(key) return PX.scatter(Object.assign({}, base, extra || {}));
    if(L <= 1) return PX.scatter(Object.assign({}, base, extra || {}));
    if(L === 2) return PX.scatter(Object.assign({}, base, { scales:false }, extra || {}));
    return PX.scatter(Object.assign({}, base, { axes:false, xn:"", yn:"" }, extra || {}));
  }

  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .figRow, .mcP, .gapP, .mcPics").forEach(el => {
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
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, PX, TV, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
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
