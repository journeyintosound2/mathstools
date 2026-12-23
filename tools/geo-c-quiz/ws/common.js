  /* =====================================================================
     THE PAPER (tools/geo-c-quiz/ws/common.js): Congruence and Similarity
     Proofs, and Definitions, Properties and Tests. The quizzes' question
     makers (above) give the figures, the facts, the proofs and the
     answers; this part sets them out on paper: figures drawn in mm,
     choices to circle, and a proof frame that fades with the level
     (Sweet: the statements printed and a bank of reasons; Mild: each line
     half written; Medium: numbered lines with the first and last
     started; Spicy: ruled lines). Every proof is set out the NSW way: name
     the two triangles, one fact a line with its reason in brackets, then
     the last line with the corners in matching order and the test. The
     answer key writes every proof out in full.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same */
  const sigOfIt = it => it.key ? "k:" + it.key : String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + String(it.pic || "").length;
  function freshIt(used, make){
    for(let t = 0; t < 30; t++){
      let it = null; try{ it = make(); } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); it = null; }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      used.add(k); return it;
    }
    let it = null; for(let t = 0; t < 10 && !it; t++){ try{ it = make(); } catch(e){ it = null; } }
    return it;
  }
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper: mm wide, and never more than maxH tall */
  const mmPic = (h, mm, maxH) => String(h || "")
    .replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"(?: width="[^"]*" height="[^"]*")?/g, (m, a, vb) => {
      const v = vb.trim().split(/\s+/).map(Number), w = v[2], hh = v[3];
      let W = mm, H = mm * hh / w; if(maxH && H > maxH){ W = W * maxH / H; H = maxH; }
      return `<svg class="pcPic ${a}" viewBox="${vb}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm"`; });
  const PIC = () => OPTS.density === "roomy" ? 70 : OPTS.density === "tight" ? 52 : 60;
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
    const answer = key ? (q0.key ? keyLine(q0.key) : "") + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : (typeof q0.fig === "function" ? q0.fig(L) : q0.fig);
    const body = key && q0.bodyKey != null ? (typeof q0.bodyKey === "function" ? q0.bodyKey(L) : q0.bodyKey) : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${q0.full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  /* the reasons' words (set by each page: Prove It's or the Definitions tool's) */
  let RSN = k => k;
  /* a chain of reasoning: a line for every step, the angle or length and its reason; at Sweet and Mild the reasons to choose from are printed */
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
  /* a choice to circle, or (from writeAt) the answer written on a line */
  function answerOf(it, L, extra){
    extra = extra || {};
    const s = it.steps[0];
    if(s.t === "mc"){
      if(extra.writeAt != null && L >= extra.writeAt) return PLINE(extra.writeW || "Answer:") + (extra.why ? PLINE("Why:") : "");
      return mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + (extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    }
    if(s.t === "stmt") return `<div class="ptAns ind stmtP">${s.tri ? "△" : ""}${PTN(s.fname)}&ensp;${s.sym}&ensp;${s.tri ? "△" : ""}${s.ans.map(() => BX("s")).join("")}</div>`;
    if(s.t === "chain") return chainHTML(it, L);
    if(s.t === "fields"){
      const lines = it.plines || it.lines;
      if(L <= 1) return lines.map(line => `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`).join("");
      return wls(L === 2 ? 1 : 2) + lines.map(line => `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln sh"></span>`)}</div>`).join("");
    }
    return "";
  }
  function keyOf(it, extra){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return extra && extra.writeAt != null && extra.L >= extra.writeAt ? `<b>${s.opts[i].h}</b>` : `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "stmt") return `${s.tri ? "△" : ""}${s.fname} ${s.sym} ${s.tri ? "△" : ""}<b>${s.ans.join("")}</b>`;
    if(s.t === "chain") return s.rows.map(r => `${NAMEQ(r.name)} = <b>${vsN(r.ans)}${r.unit === "°" ? "°" : r.unit ? " " + r.unit : ""}</b> (${RSN(r.r)})`).join("<br>");
    if(s.t === "fields") return (it.plines || it.lines).map(l => l.replace(/@F(\d+)@/g, (_, j) => `<b>${vsN(s.fields[+j].ans)}</b>`)).join("&emsp;");
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), writeAt (write instead of circle from this level), key, whyKey } */
  function fromItem(it, o, level){
    o = o || {};
    const s = it.steps[0];
    const L0 = level != null ? (OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[level]) : LVI[level]) : 0;
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", PIC(), o.maxH || 46);
    return { it, side:o.side != null ? o.side : !!fig, cc:o.cc || "", ask:o.ask || it.q, fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key != null ? o.key : keyOf(it, Object.assign({ L:L0 }, o)), why:o.whyKey != null ? o.whyKey : s.why(), full:!!o.full };
  }
  /* ---------- the proof frame (the NSW layout), faded by the level ----------
     E: the tool's engine (ENG.prv or ENG.dpt); P: its problem (facts, the two triangles, the test). */
  const rsnOf = (E, P, L) => { const m = String(E.lineHTML(P, L)).match(/<span class="pfR">\(([\s\S]*)\)<\/span>\s*$/); return m ? m[1] : ""; };
  const halfOf = (E, P, L) => { const h = E.stmtHTML(P, L), i = h.indexOf(" = "); return (L.k === "eqS" || L.k === "eqA") && i > 0 ? h.slice(0, i + 3) : null; };
  function proofFrame(E, P, L, o){
    o = o || {};
    const sym = P.sym || "≡", facts = P.facts, n = facts.length, rs = `<span class="pfB">(<span class="ln rs"></span>)</span>`;
    let h = "";
    if(L <= 0){
      const mine = [...new Set(facts.filter(f => f.r).map(f => RSN(f.r)))];
      const more = (o.extraR || []).filter(t => !mine.includes(t));
      const bank = shuffle(mine.concat(more.slice(0, Math.max(2, 5 - mine.length))));
      const tests = sym === "≡" ? ["SSS", "SAS", "AAS", "RHS"] : ["AAA", "SSS", "SAS", "RHS"];
      h += `<div class="rBank ind"><span class="rbH">Reasons to choose from:</span> ${bank.map(t => `<span class="rbI">${t}</span>`).join("")}<span class="rbH">&ensp;Tests:</span> ${tests.map(t => `<span class="rbI">${t}</span>`).join("")}</div>`;
      h += `<div class="pfP ind"><div class="pfL in">${E.inHTML(P)}</div>`;
      facts.forEach(f => { h += `<div class="pfL"><span class="pfS">${E.stmtHTML(P, f)}</span>${f.r ? rs : ""}</div>`; });
      h += `<div class="pfL"><span class="pfS">∴ ${E.nameHTML(P.T1s, P.T2s, sym)}</span>${rs}</div></div>`;
    } else if(L === 1){
      h += `<div class="pfP ind"><div class="pfL in">${E.inHTML(P)}</div>`;
      facts.forEach(f => { const hf = halfOf(E, P, f); h += `<div class="pfL">${hf ? `<span class="pfS">${hf}</span><span class="ln st sh"></span>` : `<span class="ln st"></span>`}${f.r ? rs : ""}</div>`; });
      h += `<div class="pfL"><span class="pfS">∴ △</span>${BX("s")}${BX("s")}${BX("s")}<span class="pfS">&ensp;${sym}&ensp;△</span>${BX("s")}${BX("s")}${BX("s")}<span class="pfB">(${BX("s")}${BX("s")}${BX("s")})</span></div></div>`;
    } else if(L === 2){
      h += `<div class="pfP ind"><div class="pfL"><span class="pfN">1</span><span class="pfS">In △</span><span class="ln sh"></span><span class="pfS">and △</span><span class="ln sh"></span></div>`;
      for(let i = 0; i < n; i++) h += `<div class="pfL"><span class="pfN">${i + 2}</span><span class="ln"></span></div>`;
      h += `<div class="pfL"><span class="pfN">${n + 2}</span><span class="pfS">∴</span><span class="ln"></span></div></div>`;
    } else {
      h += wls(n + 3);
    }
    return h;
  }
  /* the rest of a property's (or a test's) proof, after the congruence: the steps and their reasons */
  const chainKey = (D, pf) => (pf.chain || []).filter(c => !c.sent || c.ans).map(c => `${D.B(c.h)}${c.r ? ` (${D.B(D.RSN[c.r].w(c.p || {}))})` : c.rr ? ` (${c.rr.join("; ")})` : ""}`).join("<br>");
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .chP, .rBank, .pfL, .pfBox .wl").forEach(el => {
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
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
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
