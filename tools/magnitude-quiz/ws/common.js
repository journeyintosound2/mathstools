
  /* =====================================================================
     THE PAPER: shared by the three Numbers of Any Magnitude worksheet creators
     (ws/common.js). The tool above gives the exact decimals and its question
     makers; this part sets them out on paper.
     ===================================================================== */
  const E0 = ENG.rsf || ENG.err;          /* the decimal helpers: every tool uses the same exact decimals { s, d, e } */
  const { mkD, D, decStr, cmpD, sameD, lead, sigs, roundSig, pow10, mulD, divD, addD, subD, roundAt, truncAt, fixStr, isZ, toF, absD } = E0;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] != null ? WORDS[n] : String(n);
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {}, SVGN = 0, MSEED = 0;
  /* make a tool question that passes the tool's own check and the test */
  function gen(E, tab, kind, test, pre){
    for(let t = 0; t < 200; t++){
      if(pre) pre();
      const q = E.makeQ(tab, kind);
      if(!q || !E.okQ(q).ok) continue;
      if(test && !test(q, E.derive(q))) continue;
      return q;
    }
    return null;
  }
  /* no two questions on a paper the same */
  function fresh(used, key, make){
    for(let t = 0; t < 40; t++){ const q = make(); if(!q) continue; const k = key(q); if(!used.has(k)){ used.add(k); return q; } }
    return make();
  }

  /* ---------- maths on paper ---------- */
  const dS = x => decStr(x);
  const SUPH = n => `<sup>${String(n).replace("-", "−")}</sup>`;
  const M_ = h => `<span class="nw">${h}</span>`;
  const NUMH = x => M_(typeof x === "string" ? x.replace(/-/g, "−") : dS(x));
  const P10H = p => M_(`10${SUPH(p)}`);
  const SCIH = (f, p) => M_(`<span class="fN">${typeof f === "string" ? f : dS(f)}</span> × 10<sup class="pN">${String(p).replace("-", "−")}</sup>`);
  const sciOfD = x => { const p = lead(x); return { f:pow10(x, -p), p }; };
  const SCIX = x => { const o = sciOfD(x); return SCIH(o.f, o.p); };
  const UN = u => u ? `<span class="un">${u === "°C" ? "" : " "}${u}</span>` : "";
  const fx = (x, dp) => fixStr(x, Math.max(0, dp));
  const calcOf = x => { const o = sciOfD(x); return decStr(o.f, false) + "E" + (o.p < 0 ? "-" : "") + Math.abs(o.p); };
  const CALCH = s => `<span class="calcD">${s}</span>`;

  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const LINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? (/^\s*<span/.test(tail) ? tail : `<span class="wd tl">${tail}</span>`) : ""}</div>`;
  const SCIB = (pre, u) => `<div class="ptAns ind">${PRE(pre)}${BX("w")}<span class="tx">× 10</span><sup class="bxS">${BX("s")}</sup>${u ? `<span class="un">${u}</span>` : ""}</div>`;
  const NUMB = (pre, u) => `<div class="ptAns ind">${PRE(pre)}${BX("w")}${u ? `<span class="un">${u}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* a question: { ask, fig?, body?, ans(L) → html, key, why, side? } */
  function card(q0, n, o, key){
    const L = lvl(q0);
    if(q0.cc === "flu") return `<div class="qCard flu">${HEAD(q0, n, q0.body)}${key ? `<div class="keyAns">${q0.key}</div>` : `<div class="mrow"><span class="ln"></span></div>`}</div>`;
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : LINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : q0.fig;
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${q0.body ? `<div>${q0.body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (q0.body ? `<div class="ind">${q0.body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}">${HEAD(q0, n, q0.ask)}${inner}</div>`;
  }
  /* "spot the mistake": someone's working, printed */
  const WORKW = (who, lines) => `<div class="stW"><div class="who">${who}'s working:</div>${lines.map(l => `<div class="ln2${l.bad ? " bad" : ""}">${l.h}</div>`).join("")}</div>`;
  const MIS_ANS = L => LINE("What went wrong:") + wls(1) + LINE("Right answer:");

  /* ---------- the frame, the same for all three pages ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .stW, .nmT, .chips4, .figRow").forEach(el => {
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
      beforeBuild:o => { OPTS = o; SVGN = 0; MSEED = rnd(0, 11); },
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
