  /* =====================================================================
     THE PAPER (tools/stack-and-fill-quiz/ws/common.js): Volume and
     Capacity. The quizzes' question makers (above) give the
     figures, the answers and the working; this part sets them out on
     paper: figures at one scale in mm, a frame for every step at Sweet
     and Mild, lines from Medium, choices to circle, and an answer key
     that gives the working and the finished figure.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and as many different kinds as there are */
  const sigOfIt = it => stripT(it.q).slice(0, 220) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + (it.key || "") + "|" + JSON.stringify(it.mq || "");
  function freshIt(used, make){
    let last = null;
    for(let t = 0; t < 40; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; if(window.__SFQ_DEBUG__) console.error("make: " + e.message + (e.stack || "").split("\n").slice(1, 4).join("|")); }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      last = it;
      if(t < 12 && it.key && used.has("k:" + it.key)) continue;
      used.add(k); if(it.key) used.add("k:" + it.key); return it;
    }
    if(last){ used.add(sigOfIt(last)); return last; }
    return null;
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "").replace(/ on the board\?/, "?").replace(/ \(Look before you calculate\.\)/, "");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* every figure at one scale, so its labels print the same size: mm for each unit of the picture */
  const SCALE = () => OPTS.density === "roomy" ? .21 : OPTS.density === "tight" ? .158 : .18;
  const mmSc = (h, k, maxW) => String(h || "").replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"/g, (m, a, vb) => {
    const v = vb.trim().split(/\s+/).map(Number); let s = k; if(maxW && v[2] * s > maxW) s = maxW / v[2];
    return `<svg class="pcPic ${a}" viewBox="${vb}" width="${(v[2] * s).toFixed(1)}mm" height="${(v[3] * s).toFixed(1)}mm"`; });
  const PICW = () => OPTS.density === "roomy" ? 80 : 88;
  const picP = (mq, step, o) => mmSc(ePic(mq, step, Object.assign({ W:400, H:210, u:14.5, pad:5 }, o || {})), SCALE() * ((o || {}).k || 1), (o || {}).maxW || PICW());
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${radify(html)}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const ALINE = w => `<div class="mrow ind"><span class="wd">${w}</span><span class="ln"></span></div>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${radify(h)}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${radify(h)}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* across the page: several steps, a card with no partner beside it, and everything in large print */
  const isFull = q0 => !!q0.full || !!q0.lone || OPTS.density === "roomy";
  /* a figure is drawn when the card is (its scale follows the spacing), once for each scale */
  const drawn = (q0, k, L) => { const f = q0[k]; if(typeof f !== "function") return f || ""; const c = q0.pics || (q0.pics = {}), id = k + OPTS.density + (f.length ? L : ""); return c[id] != null ? c[id] : (c[id] = f(L)); };
  function card(q0, n, o, key){
    OPTS = o;
    const L = lvl(q0), full = isFull(q0);
    const answer = key ? (q0.key ? keyLine(q0.key) : "") + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? drawn(q0, "figKey", L) : drawn(q0, "fig", L);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && (q0.side || full)) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- answers on paper ---------- */
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind${s.opts.some(o => stripT(o.h).length > 34) ? " one" : ""}">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${radify(o.h)}</span></div>`).join("")}</div>`;
  /* a line of working with a box for every number: 9 × 3 → □ × □ */
  const SQX = `<span class="sqP">${BX("s")}²</span>`;
  /* (the 2 of 2 × π, the 4 of 4 × π and how many triangles there are belong to the rule: they stay) */
  const gaps = t => { let keep = ""; const s = String(t).replace(/^(2|4|8) × (?=π|½)/, m => { keep = m; return ""; }).replace(/^2 × (½ × )?(?=\d)/, m => { if(!keep && /½/.test(m)){ keep = m; return ""; } return m; }); return keep + s.replace(/(\d[\d.]*)²/g, SQX).replace(/(\d+(?:\.\d+)?)(?![^<]*>)/g, BX("s")); };
  const FRL = (lab, body, tail) => `<div class="frL ind">${lab ? `<span class="frN">${lab}</span><span>=</span>` : ""}${body}${tail || ""}</div>`;
  const UNP = u => `<span class="unP">${u}</span>`;
  const lineEl = c => `<span class="ln${c ? " " + c : ""}"></span>`;
  const linesOf = it => it.plines || it.lines;
  const typeW = f => f.t === "pi" ? "w" : "w";
  function fieldsP(it, L){
    const s = it.steps[0];
    return linesOf(it).map(l => `<div class="${L <= 1 ? "ptAns" : "mrow"} ind">${l.replace(/@F(\d+)@/g, (_, j) => L <= 1 ? BX(typeW(s.fields[+j])) : `<span class="ln sh"></span>&nbsp;`)}</div>`).join("");
  }
  const sp4 = s => String(s).replace(/^(\d{5,})(?=\.|$)/, w => w.replace(/\B(?=(\d{3})+$)/g, "\u202F"));             /* 162 000, spaced as in the working */
  const valKey = f => f.t === "pi" ? exT(f.e) : sp4(f.dp != null ? f.ans.toFixed(f.dp) : V(f.ans));
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    return linesOf(it).map(l => l.replace(/@F(\d+)@/g, (_, j) => `<b>${valKey(s.fields[+j])}</b>`)).join("&emsp;");
  }
  /* a question to work out: o.frame(L) gives the boxes for the working (Sweet, Mild); then lines */
  function fromF(it, o){
    o = o || {};
    const s = it.steps[0];
    return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : it.pic ? (() => mmSc(it.pic, SCALE())) : "", figKey:o.figKey || null,
      ans:o.ans || (L => { const f = o.frame && L <= 1 ? o.frame(L) : ""; return (f || wls(o.lines != null ? (typeof o.lines === "function" ? o.lines(L) : o.lines) : L <= 1 ? 1 : L === 2 ? 2 : 3)) + fieldsP(it, L); }),
      key:o.key || keyOf(it), why:o.whyKey != null ? o.whyKey : s.why() };
  }
  /* a choice: circle the letter (o.why: and say why; o.fix: then fix it) */
  function fromMC(it, o){
    o = o || {};
    const s = it.steps[0];
    return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : it.pic ? (() => mmSc(it.pic, SCALE())) : "", figKey:o.figKey || null,
      ans:o.ans || (L => mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + (o.why && L >= 1 ? PLINE("Why:") : "") + (o.fix ? PLINE("Fix it:") + (L >= 2 ? wls(1) : "") : "")),
      key:o.key || keyOf(it), why:o.whyKey != null ? o.whyKey : s.why() };
  }
  const span9 = (q, o) => 1;
  /* fluency: six short ones */
  const fluP = (parts, one) => { const row = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdefgh"[j]})</span><span class="fQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln"></span>`}</div>`;
    const g = key => `<div class="fGrid ind">${parts.map((p, j) => row(p, j, key)).join("")}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join() }, full:true, cc:"drl", ask:"Quick ones. Draw a small sketch if it helps.", fig:"", body:g(false), bodyKey:g(true), ans:() => "", key:"", why:"" }; };
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .frL, .solL").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 14 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .93) + "px";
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
    const $ = id => document.getElementById(id);
    const setTypes = ts => c.types.forEach(T => { const on = ts.includes(T.k); $("k" + T.k).checked = on; $("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt($("n" + T.k).value, 10) > 0)) $("n" + T.k).value = T.n; });
    /* the sections of one lesson: the buttons above the problem types */
    document.querySelectorAll("[data-set]").forEach(b => b.addEventListener("click", () => { setTypes(b.dataset.set ? b.dataset.set.split(",") : c.types.filter(T => !T.off).map(T => T.k)); PAGE.refreshNA(); PAGE.generate(true); }));
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { $("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ setTypes(URLP.get("types").split(",")); ch = true; }
      if(URLP.get("key") === "1"){ $("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => { let sec = []; return (level, i, n, opts, used) => {
    OPTS = opts; if(i === 0) sec = [];
    const q = fn(level, i, opts, used); if(q){ q.level = q.level || level; sec.push(q); }
    /* a half-width card left on its own goes across the page */
    if(i === n - 1){ const h = sec.filter(x => !x.full); if(h.length % 2) h[h.length - 1].lone = true; }
    return q; }; };
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const at = (L, i, list) => list[i % list.length];
