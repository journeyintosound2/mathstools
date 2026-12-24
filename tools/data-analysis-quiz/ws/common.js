  /* =====================================================================
     THE PAPER (tools/data-analysis-quiz/ws/common.js): the two data
     analysis worksheets. The quizzes' question makers (above) give the
     data, the answers and the reasons; this part sets them out on paper,
     with frames that fade from Sweet (boxes to fill) to Spicy (lines).
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same, and as many different kinds as there are */
  const sigOfIt = it => stripT(it.q).slice(0, 220) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + (it.key || "") + (it.steps[0].dz ? "|" + dzSig(it.steps[0].dz) : "");
  const dzSig = d => JSON.stringify([(d.clues || []).map(c => stripT(c.t)), d.v || "", d.sol || "", d.ans == null ? "" : d.ans]);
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
const paperText = s => curlyP(String(s || ""));
  const curlyP = h => String(h).replace(/([A-Za-z])\'(?=[a-z])/g, "$1’").replace(/s\' /g, "s’ ");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture printed so many mm wide */
  const mmW = (h, w) => String(h || "").replace(/viewBox="([-\d. ]+)"/, (m, vb) => { const v = vb.trim().split(/\s+/).map(Number); return `viewBox="${vb}" width="${w.toFixed(1)}mm" height="${(w * v[3] / v[2]).toFixed(1)}mm"`; });
  const SPC = () => OPTS.density === "roomy" ? 1.08 : OPTS.density === "tight" ? .88 : 1;
  /* a picture from a teaching tool; a number line, a set of towers or a balance to work on. t: leave the title off */
  const picP = (en, mq, R, w, o) => { o = Object.assign({ W:430, H:270, u:13.5, pad:4 }, o || {}); const h = ePic(en, mq, R, o.at || "fig", Object.assign({ stepId:o.at || null, scn:{ skip:(o.t ? ["gT", "gS"] : ["gS"]).concat(o.skip || []) } }, o)), m = h.match(/data-vw="([\d.]+)"/);
    /* the words are the same size in every picture: a narrow one takes less room */
    return mmW(h, w * (m ? Math.min(1, +m[1] / o.W) : 1)); };
  const dzP = (d, w, o, a) => mmW(dzSVG(d, a == null && d.k !== "bd" ? dzNew(d) : a, Object.assign({ paper:true }, o || {})), w);
  const dzK = (d, w, o) => dzP(d, w, Object.assign({ key:true, ok:true }, o || {}), dzAns(d));
  /* one of a tool's questions in a context this paper hasn't used yet */
  /* (when every context has been used, the one used least, and never the same data twice; a paper of thirty must not hang) */
  const cnt = (used, id) => { let c = 0; while(used.has(id + "#" + c)) c++; return c; };
  function freshQ(used, k, make){
    const full = used.has("full:" + k); let best = null, bn = 1e9;
    for(let t = 0; t < (full ? 5 : 24); t++){
      const q = make(); if(!q) continue; const s = "d:" + k + q.ctx + JSON.stringify([q.v, q.a, q.b, q.f, q.far, q.add, q.rem]); if(used.has(s)) continue;
      const n = cnt(used, "c:" + k + q.ctx); if(n < bn){ bn = n; best = q; best.sg = s; } if(!n) break;
    }
    if(bn > 0) used.add("full:" + k); const q = best || make(); if(q.sg){ used.add(q.sg); delete q.sg; } used.add("c:" + k + q.ctx + "#" + cnt(used, "c:" + k + q.ctx)); return q;
  }
  const cells = n => `<span class="bxs">${'<span class="bx"></span>'.repeat(n)}</span>`;
  const eqL = (...p) => `<div class="ptAns ind">${p.map(x => x === "#" ? BX() : x === "##" ? BX("w") : `<span class="wt">${x}</span>`).join("")}</div>`;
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
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind${s.opts.some(o => stripT(o.h).length > 40) ? " one" : ""}">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  const bankHTML = (list, head) => `<div class="rBank ind"><span class="rbH">${head || "Reasons to choose from:"}</span> ${list.map(t => `<span class="rbI">${t}</span>`).join("")}</div>`;
  const circ = (list, head) => `<div class="ptAns ind cw0"><span class="wt">${head || "Circle one:"}</span> ${list.map(t => `<span class="cw">${t}</span>`).join(" ")}</div>`;
  const lvAt = (level, L) => L[LVI[level]];
  const nth = (used, k) => { const id = "n:" + k; let c = 0; while(used.has(id + c)) c++; used.add(id + c); return c; };
  const nxt = (used, key, list) => list[nth(used, key) % list.length];
  const span9 = q => isFull(q) ? 9 : 1;
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .rBank, .tblP, .dTab").forEach(el => {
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
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:mk(make), card }, x || {});
  /* "Your turn" follows the sections that are ticked */
  const onT = ks => [...ks].some(k => { const e = document.getElementById("k" + k); return !!(e && e.checked); });
  const turns = L => n => { const F = L.filter(x => onT(x[0])), U = F.length ? F : L; return U[n % U.length][1]; };
