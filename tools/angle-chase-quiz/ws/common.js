  /* =====================================================================
     THE PAPER (tools/angle-chase-quiz/ws/common.js): Angles and Parallel
     Lines. The quizzes' question makers (above) give the figures, the
     answers, the reasons and the working; this part sets them out on
     paper: figures drawn at one scale in mm, a value and a reason for
     every step, a bank of reasons at Sweet and Mild, lines from Medium,
     and an answer key that gives the working and the finished figure.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and as many different kinds as there are */
  const sigOfIt = it => stripT(it.q).slice(0, 220) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + (it.key || "");
  function freshIt(used, make){
    let last = null;
    for(let t = 0; t < 40; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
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
  const paperText = s => String(s || "").replace(/ Work one step at a time, with a reason for each\./, " Give a reason for every step.").replace(/ Give the reason too\./, " Give the reason.").replace(/ Sketch it first\./, "");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* every figure at one scale, so its labels print the same size: mm for each unit of the picture */
  const SCALE = () => OPTS.density === "roomy" ? .21 : OPTS.density === "tight" ? .158 : .18;
  const mmSc = (h, k, maxW) => String(h || "").replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"/g, (m, a, vb) => {
    const v = vb.trim().split(/\s+/).map(Number); let s = k; if(maxW && v[2] * s > maxW) s = maxW / v[2];
    return `<svg class="pcPic ${a}" viewBox="${vb}" width="${(v[2] * s).toFixed(1)}mm" height="${(v[3] * s).toFixed(1)}mm"`; });
  const picP = (mq, R, step, o) => mmSc(ePic(mq, R, step, Object.assign({ W:420, H:300, u:14.5, pad:5 }, o || {})), SCALE() * ((o || {}).k || 1), (o || {}).maxW || (OPTS.density === "roomy" ? 80 : 88));
  /* a question's own figure: as it is asked, and finished (for the key) */
  const endOf = it => it.mq.tab === 6 ? "chain" : it.mq.tab === 2 ? "x" : it.mq.tab === 4 ? (it.mq.no ? "card" : "x") : it.mq.tab === 3 ? (it.R.kind === "bent" ? "x" : (it.only || []).slice(-1)[0] || "z") : "card";
  const figOf = (it, o) => it.R ? picP(it.mq, it.R, it.start === "chain" ? "chain" : it.mq.tab === 6 ? "given" : "card", Object.assign({ maskV:it.maskV, scn:it.scn, aux:it.aux }, o || {})) : "";
  /* finished: every angle has its size. A figure with several has the sizes alone (their letters are in the working), so they fit beside their arcs */
  const sizesOf = R => { const m = {}; Object.keys(R.fig.ang).forEach(k => { if(R.fig.ang[k].show !== "given") m[k] = R.fig.ang[k].val + "°"; }); return m; };
  const figDone = (it, o) => it.R ? picP(it.mq, it.R, endOf(it), Object.assign(it.mq.tab === 6 ? { W:520, H:372, u:13, maxW:it.R.eqn ? 70 : 88, maskV:sizesOf(it.R), scn:{ skip:["ar*"], plain:true }, aux:it.aux } : { settled:true, scn:it.mq.tab === 4 ? { skip:["mv*", "half"], plain:true } : it.scn2 }, it.mq.tab === 4 ? { W:500, H:356, u:13.5, maxW:70 } : {}, o || {})) : "";
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^([A-Za-z]|<span class="chW")/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const ALINE = w => `<div class="mrow ind"><span class="wd">${w}</span><span class="ln"></span></div>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* across the page: several steps, a card with no partner beside it, and everything in large print */
  const isFull = q0 => !!q0.full || !!q0.lone || OPTS.density === "roomy";
  /* a figure is drawn when the card is (its scale follows the spacing), once for each scale */
  const drawn = (q0, k, L) => { const f = q0[k]; if(typeof f !== "function") return f || ""; const c = q0.pics || (q0.pics = {}), id = k + OPTS.density + (f.length ? L : ""); return c[id] != null ? c[id] : (c[id] = f(L)); };
  /* a shuffled bank stays in the order it was measured in: the paper is measured, then drawn */
  const once = (q, k, f) => { const M = q.anMemo || (q.anMemo = {}); return k in M ? M[k] : (M[k] = f()); };
  function card(q0, n, o, key){
    OPTS = o;
    const L = lvl(q0), full = isFull(q0);
    const answer = key ? (q0.key ? keyLine(q0.key) : "") + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? once(q0, L + (o.space || ""), () => q0.ans(L)) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? drawn(q0, "figKey", L) : drawn(q0, "fig", L);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && (q0.side || full)) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a value and a reason for every step ---------- */
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind${s.opts.some(o => stripT(o.h).length > 40) ? " one" : ""}">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  const bankHTML = (list, head) => `<div class="rBank ind"><span class="rbH">${head || "Reasons to choose from:"}</span> ${list.map(t => `<span class="rbI">${t}</span>`).join("")}</div>`;
  const RSL = (cls) => `<span class="pfB">(<span class="ln rs${cls ? " " + cls : ""}"></span>)</span>`;
  const rowName = r => r.name.length > 8 && !r.name.startsWith("∠") ? `<span class="chW">${cap(r.name)}</span>` : NAMEQ(r.name);
  /* the second way to answer: it can't be found */
  const CANTP = `<div class="chP ind cantP"><span class="chW">or ${LT("x")} can’t be found, because</span><span class="ln"></span></div>`;
  function chainP(it, L){
    const st = it.steps[0], rows = st.rows, vr = rows;
    let h = "";
    if(L <= 1){ /* every reason used, and enough others to make it a choice */
      const right = [...new Set(vr.map(r => r.r).filter(Boolean))], others = shuffle([...new Set(vr.flatMap(r => r.opts || []))].filter(x => !right.includes(x))), bank = shuffle(right.concat(others.slice(0, Math.max(right.length + 2, 5) - right.length))); if(bank.length) h += bankHTML(bank.map(RSN), bank.length === 2 && vr.length === 1 ? "The reason is one of these:" : null); }
    if(L >= 3){
      vr.forEach(r => { if(r.pre) h += `<div class="hintP ind">${r.pre}</div>`; });
      const vals = vr.filter(r => !r.st && !r.eq), lastR = vals[vals.length - 1], many = vr.filter(r => !r.r && r.name.length > 8).length > 1;
      return h + wls(vr.length + 1) + (many ? "" : PLINE(`${rowName(lastR)} =`, lastR.unit)) + (st.cant ? CANTP : "");
    }
    vr.forEach(r => {
      if(r.pre) h += `<div class="hintP ind">${r.pre}</div>`;
      /* choose the equation first (Products of Lengths), and a fact that needs only its reason */
      if(r.eq){ h += `<div class="eqP ind"><span class="wt">Circle the right equation:</span>${r.eopts.map(e => `<span class="eqO">${e[1]}</span>`).join("")}</div>${r.r ? `<div class="chP ind"><span class="chW">Reason</span>${RSL()}</div>` : ""}`; return; }
      if(r.st){ h += `<div class="chP ind"><span class="chN">${r.name}</span>${r.r ? RSL() : ""}</div>`; return; }
      h += `<div class="chP ind"><span class="chN">${rowName(r)}</span><span>=</span>${L <= 1 ? BX("w") : `<span class="ln sh"></span>`}<span class="wd">${r.unit}</span>${r.r ? RSL() : ""}</div>`;
    });
    return h + (st.cant ? CANTP : "");
  }
  /* the key: the working, one line for each step, with its reason */
  const solKey = L => L.map(h => `<div class="solL">${h}</div>`).join("");
  function fromFind(it, o){
    o = o || {};
    const s = it.steps[0], nV = s.rows.length;
    return { it, full:o.full != null ? o.full : nV > 1, cc:"chain " + (o.cc || ""), ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : (() => figOf(it)), figKey:o.figKey != null ? o.figKey : (() => figDone(it)),
      ans:o.ans || (L => chainP(it, L)), key:o.key || solKey(it.lines()), why:o.why || "" };
  }
  /* a choice: circle the letter; from the level writeAt the answer is written instead */
  function fromMC(it, o){
    o = o || {};
    const s = it.steps[0], i = s.opts.findIndex(x => x.ok);
    const lines = L => (o.fix && L <= 1 ? PLINE("Fix it:") : "") ;
    return { it, full:!!o.full, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig:o.fig != null ? o.fig : (() => figOf(it)), figKey:o.figKey || null,
      ans:o.ans || (L => o.writeAt != null && L >= o.writeAt ? PLINE(o.writeW || "Answer:") + wls(o.writeN || 0) : mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + lines(L) + (o.why && L >= 1 ? PLINE("Why:") : "")),
      key:o.key || `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`, why:o.whyKey != null ? o.whyKey : s.why() };
  }
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .chP, .rBank, .pfL, .solL, .qGiven").forEach(el => {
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
