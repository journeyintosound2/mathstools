/* =====================================================================
   MMT WORKSHEET FRAME (worksheet audit, 30 Nov 2026)
   The Area of a Trapezium generator's frame, lifted out so every creator
   rebuilt in the audit behaves the same way:
     · level tick-chips (one level, or several for a ladder; each section
       climbs through the ticked ones, easiest first) + quick sets
     · lettered problem types: a switch, what it asks, an e.g., how many
     · rows MEASURED in an off-screen page, then packed into 196 × 281 mm
       pages (the printable area of A4), so the preview is the print
     · worked example on page 1, "Your turn" in whatever a page leaves,
       answer key pages, spacing, colour or black and white, name and date
   A creator calls WSFrame(cfg). Everything it draws is its own; the frame
   only arranges it.
   ===================================================================== */
window.WSFrame = function(cfg){
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const SITE = "https://www.millsmathstools.au";
  const PX_MM = 96 / 25.4;
  const LV = cfg.levels, LVK = Object.fromEntries(LV.map(l => [l.k, l]));
  const TYPES = cfg.types;
  const LT = {}; TYPES.forEach((T, i) => { LT[T.k] = T.letter || String.fromCharCode(65 + i); });
  const COLS = Object.assign({ roomy:2, normal:2, tight:3 }, cfg.cols || {});
  const defaults = cfg.defaultLevels || [LV[Math.min(1, LV.length - 1)].k];
  function levelAt(levels, i, n){ return levels[Math.min(levels.length - 1, Math.floor(i * levels.length / Math.max(1, n)))]; }
  const colsFor = (T, opts) => T.cols ? T.cols(opts) : opts.cols;
  const cardInner = cols => (186 - 3 * (cols - 1)) / cols - 6.6;

  /* ---------------------------------------------------------- options */
  function readOpts(){
    const density = $("densitySel") ? $("densitySel").value : "normal";
    const levels = LV.map(l => l.k).filter(k => $("lv" + k).checked);
    const base = {
      levels:levels.length ? levels : defaults.slice(), density, cols:COLS[density],
      bw:$("colourSel") ? $("colourSel").value === "bw" : false,
      example:$("exToggle") ? $("exToggle").checked : false,
      name:$("nameToggle") ? $("nameToggle").checked : true,
      key:$("keyToggle") ? $("keyToggle").checked : false
    };
    return cfg.readOpts ? cfg.readOpts(base) : base;
  }

  /* ---------------------------------------------------------- questions */
  function buildQuestions(opts){
    const used = new Set(), groups = [];
    let num = 0, total = 0;
    if(cfg.beforeBuild) cfg.beforeBuild(opts, used);
    TYPES.forEach(T => {
      if(!$("k" + T.k).checked) return;
      if(T.na && T.na(opts)) return;
      const n = Math.max(0, Math.min(T.max || 30, parseInt($("n" + T.k).value, 10) || 0));
      if(!n) return;
      const qs = [];
      for(let i = 0; i < n; i++){
        const level = levelAt(opts.levels, i, n);
        const q = T.make(level, i, n, opts, used);
        if(q){ q.sec = T.k; q.level = q.level || level; q.cls = (LVK[q.level] || LVK[level]).cls || q.level; qs.push(q); }
      }
      total += qs.length;
      if(qs.length) groups.push({ T, qs });
    });
    if(!total) return { error:"Tick at least one problem type and give it a number of questions." };
    return { groups };
  }

  /* ---------------------------------------------------------- page furniture */
  function secHeadHTML(g, cont, opts){
    return `<div class="secHead" style="--sc:${g.T.col};--sc-bg:${g.T.bg}"><span class="secLetter">${LT[g.T.k]}</span>`
      + `<span class="secText">${g.T.headHTML ? g.T.headHTML(opts) : esc(g.T.head(opts))}</span>${cont ? '<span class="secCont">continued</span>' : ""}</div>`;
  }
  const levelLabel = opts => opts.levels.map(k => LVK[k].name).join(" → ");
  function pageHTML(inner, opts, key, no, total){
    return `<section class="page d-${opts.density}${opts.bw ? " bw" : ""}${key ? " isKey" : ""}">`
      + '<div class="pageHeader"><div>'
      + `<div class="hdrTitle">${typeof cfg.paperTitle === "function" ? cfg.paperTitle(opts, key) : esc(cfg.paperTitle || cfg.title) + (key ? " — ANSWERS" : "")}</div>`
      + `<div class="hdrSub">${key ? "Answer key · " : ""}${esc(levelLabel(opts))} · ${esc(typeof cfg.code === "function" ? cfg.code(opts) : cfg.code)}</div></div>`
      + (!key && opts.name ? `<div class="nameDate"><div class="lineField"><span class="lineLabel">${cfg.nameLabel ? cfg.nameLabel(opts) : "Name"}</span><span class="lineBox"></span></div>`
        + `<div class="lineField"><span class="lineLabel">${cfg.dateLabel ? cfg.dateLabel(opts) : "Date"}</span><span class="lineBox"></span></div></div>` : "")
      + `</div><div class="sheet">${inner}</div>`
      + `<div class="pageFooter"><span>Page ${no} of ${total}</span><span><a href="${SITE}">www.millsmathstools.au</a></span></div></section>`;
  }
  const exampleOn = (opts, key) => opts.example && !key && cfg.example;
  function cardsHTML(row, g, opts, key){ const c = colsFor(g.T, opts); return row.map(q => g.T.card(q, q.qn, opts, key, cardInner(c))).join(""); }

  /* MEASURED, THEN PACKED: every row of cards is drawn into a real page off screen and its height read back */
  function measureAndPack(groups, opts, key){
    const m = $("measure");
    m.innerHTML = pageHTML("", opts, key, 1, 1);
    const sheet = m.querySelector(".sheet");
    const cs = getComputedStyle(sheet);
    const room = sheet.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 2;
    let stripH = 0;
    if(exampleOn(opts, key)){ sheet.innerHTML = cfg.example(opts); stripH = sheet.firstElementChild ? sheet.firstElementChild.getBoundingClientRect().height + 3 * PX_MM : 0; sheet.innerHTML = ""; }
    const units = [];
    groups.forEach(g => {
      const sec = document.createElement("div"); sec.className = "section";
      sec.innerHTML = secHeadHTML(g, true, opts);
      sheet.appendChild(sec);
      const headH = sec.getBoundingClientRect().height + 3 * PX_MM;
      const gc = colsFor(g.T, opts), rows = [];
      /* a card may span several columns (T.span): rows are filled in order until the next card would not fit */
      let cur = [], usedC = 0;
      g.qs.forEach(q => {
        const s = Math.max(1, Math.min(gc, g.T.span ? g.T.span(q, opts) : 1));
        if(cur.length && usedC + s > gc){ rows.push(cur); cur = []; usedC = 0; }
        cur.push(q); usedC += s;
      });
      if(cur.length) rows.push(cur);
      rows.forEach(r => {
        const grid = document.createElement("div");
        grid.className = "qGrid"; grid.style.setProperty("--cols", gc);
        grid.innerHTML = cardsHTML(r, g, opts, key);
        sec.appendChild(grid);
        const h = grid.getBoundingClientRect().height + 3 * PX_MM;
        grid.remove();
        units.push({ g, row:r, h, headH });
      });
      sec.remove();
    });
    m.innerHTML = "";
    const pages = [];
    let cur = [], used = stripH, lastG = null;
    units.forEach(u => {
      const cost = (lastG === u.g ? 0 : u.headH) + u.h;
      /* used > 0 with no cards yet = the strip at the top of page 1 has left too little room for the first one */
      if((cur.length || used > 0) && used + cost > room){ pages.push(cur); cur = []; used = 0; lastG = null; }
      used += (lastG === u.g ? 0 : u.headH) + u.h; cur.push(u); lastG = u.g;
    });
    if(cur.length) pages.push(cur);
    if(!pages.length) pages.push([]);
    pages.left = pages.map((pu, i) => {
      let u2 = i === 0 && exampleOn(opts, key) ? stripH : 0, l2 = null;
      pu.forEach(u => { u2 += (l2 === u.g ? 0 : u.headH) + u.h; l2 = u.g; });
      return room - u2;
    });
    return pages;
  }
  /* a different "Your turn" on each page that has room */
  function yourTurnHTML(px, n, opts, on){      /* on: the sections on this page */
    const YT = cfg.yourTurn || [];
    if(!YT.length) return "";
    const drawPx = Math.max(18 * PX_MM, Math.min(110 * PX_MM, px - 24 * PX_MM));
    const t = typeof YT === "function" ? YT(n, opts, on) : YT[n % YT.length];
    return `<div class="yourTurn"><div class="ytHead"><span class="star">★</span>${cfg.ytLabel ? cfg.ytLabel(opts) : "Your turn"}</div><div class="ytText">${t}</div>`
      + `<div class="drawBox" style="--drawH:${drawPx.toFixed(0)}px"></div></div>`;
  }
  function pagesHTML(pages, opts, key){
    const seen = new Set(); let ytN = 0;
    return pages.map((pu, i) => {
      let inner = (i === 0 && exampleOn(opts, key)) ? cfg.example(opts) : "";
      let lastG = null, open = false;
      pu.forEach(u => {
        if(u.g !== lastG){
          if(open) inner += "</div>";
          inner += '<div class="section">' + secHeadHTML(u.g, seen.has(u.g), opts);
          seen.add(u.g); open = true; lastG = u.g;
        }
        inner += `<div class="qGrid" style="--cols:${colsFor(u.g.T, opts)}">` + cardsHTML(u.row, u.g, opts, key) + "</div>";
      });
      if(open) inner += "</div>";
      if(!key && pages.left[i] > 44 * PX_MM) inner += yourTurnHTML(pages.left[i] - 4 * PX_MM, ytN++, opts, pu.map(u => u.g.T.k));
      return inner;
    }).map((inner, i, all) => pageHTML(inner, opts, key, i + 1, all.length)).join("");
  }

  let LAST = null;
  /* settings that change WHAT is asked re-roll; settings that change how it looks don't */
  const sigOf = o => [o.levels.join()].concat(cfg.sig ? [cfg.sig(o)] : []).join("|");
  function packOrder(qs, T, opts){
    const gc = colsFor(T, opts), sp = q => Math.max(1, Math.min(gc, T.span(q, opts)));
    const left = qs.slice(), out = [];
    let used = 0;
    while(left.length){
      const i = left.findIndex(q => used + sp(q) <= gc);
      if(i < 0){ used = 0; continue; }
      const q = left.splice(i, 1)[0];
      out.push(q); used += sp(q); if(used >= gc) used = 0;
    }
    return out;
  }
  function generate(reroll){
    const opts = readOpts();
    if(reroll || !LAST || LAST.sig !== sigOf(opts)){
      const b = buildQuestions(opts);
      if(b.error){ $("out").innerHTML = `<p class="note warn">${esc(b.error)}</p>`; LAST = null; return; }
      b.sig = sigOf(opts);
      LAST = b;
    }
    /* cards that span columns are put in an order that fills the rows (deterministic, so the key matches),
       then numbered. The question number lives in q.qn, so a creator is free to use q.n for its own numbers. */
    let num = 0;
    LAST.groups.forEach(g => {
      if(!g.qs0) g.qs0 = g.qs.slice();
      g.qs = g.T.span ? packOrder(g.qs0, g.T, opts) : g.qs0.slice();
      g.qs.forEach(q => { q.qn = ++num; });
    });
    const pages = measureAndPack(LAST.groups, opts, false);
    let html = pagesHTML(pages, opts, false);
    if(opts.key) html += pagesHTML(measureAndPack(LAST.groups, opts, true), opts, true);
    $("out").innerHTML = html;
    fitPass();
    fitPreview();
    if(cfg.after) cfg.after(opts);
  }
  function fitPass(){
    const sel = cfg.shrinkSel || ".expr, .word, .fluAns";
    document.querySelectorAll("#out .qCard").forEach(c => {
      const t = c.querySelector(".qTop"); if(!t) return;
      let guard = 0;
      while(t.scrollWidth > t.clientWidth + 1 && guard++ < 14){
        t.querySelectorAll(sel).forEach(e => { e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * .93) + "px"; });
      }
    });
    document.querySelectorAll("#out .page").forEach(p => {
      const yt = p.querySelector(".yourTurn"); if(!yt) return;
      const sb = p.querySelector(".sheet").getBoundingClientRect().bottom;
      const over = yt.getBoundingClientRect().bottom - sb;
      if(over > -2){
        const db = yt.querySelector(".drawBox");
        const h = db.getBoundingClientRect().height - over - 6;
        if(h < 50) yt.remove(); else db.style.setProperty("--drawH", h + "px");
      }
    });
  }
  /* on a phone the A4 preview is scaled to the screen (screen only: the print is untouched) */
  function fitPreview(){
    const out = $("out"); if(!out) return;
    out.style.zoom = "";
    const pg = out.querySelector(".page"); if(!pg) return;
    const avail = out.clientWidth, w = pg.offsetWidth + 2;
    if(avail && w > avail) out.style.zoom = String(Math.max(.3, avail / w));
  }
  let rT = 0;
  window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(fitPreview, 120); });
  window.addEventListener("beforeprint", () => { const o = $("out"); if(o) o.style.zoom = ""; });
  /* a control that redraws the paper measures it unzoomed: the zoom comes off first, and goes back on after */
  let zT = 0;
  const unzoom = e => { const o = $("out"); if(o && o.style.zoom && !o.contains(e.target)){ o.style.zoom = ""; clearTimeout(zT); zT = setTimeout(fitPreview, 80); } };
  document.addEventListener("change", unzoom, true);
  document.addEventListener("click", unzoom, true);
  window.addEventListener("afterprint", fitPreview);

  /* ---------------------------------------------------------- controls */
  function buildLevels(){
    $("lvChips").innerHTML = LV.map(l =>
      `<label class="lvChip" style="--lc:${l.col}"><input type="checkbox" id="lv${l.k}" value="${l.k}"${defaults.includes(l.k) ? " checked" : ""} /><span class="dot"></span><span class="txt">${esc(l.name)}<small>${esc(l.ex)}</small></span></label>`).join("");
    LV.forEach(l => $("lv" + l.k).addEventListener("change", e => {
      if(!LV.some(x => $("lv" + x.k).checked)) e.target.checked = true;
      refreshNA(); generate(true);
    }));
    document.querySelectorAll(".quick button[data-quick]").forEach(b => b.addEventListener("click", () => {
      const set = new Set(b.dataset.quick.split(","));
      LV.forEach(l => { $("lv" + l.k).checked = set.has(l.k); });
      refreshNA(); generate(true);
    }));
  }
  function buildTypeGrid(){
    $("typeGrid").innerHTML = TYPES.map(T =>
      `<div class="typeOpt${T.off ? "" : " on"}" id="opt${T.k}" style="--tc:${T.col}">`
      + `<div class="typeTop"><span class="typeLetter">${LT[T.k]}</span>`
      + `<label class="sw"><input type="checkbox" id="k${T.k}"${T.off ? "" : " checked"} /><span class="track"></span><span>${esc(T.title)}</span></label>`
      + (T.tag ? `<span class="typeTag ${T.tagCls || ""}">${esc(T.tag)}</span>` : "") + `</div>`
      + `<p class="typeDesc">${T.descHTML || esc(T.desc)}</p>`
      + `<div class="typeEx"><span class="exLab">e.g.</span>${T.ex()}</div>`
      + `<div class="cntRow"><label for="n${T.k}">How many</label><input id="n${T.k}" type="number" min="0" max="${T.max || 30}" value="${T.n}" /></div>`
      + "</div>").join("");
    TYPES.forEach(T => {
      const box_ = $("k" + T.k), cnt = $("n" + T.k), opt = $("opt" + T.k);
      box_.addEventListener("change", () => {
        if(box_.checked && !(parseInt(cnt.value, 10) > 0)) cnt.value = T.n;
        opt.classList.toggle("on", box_.checked); totals(); generate(true);
      });
      cnt.addEventListener("change", () => {
        const v = parseInt(cnt.value, 10) || 0;
        box_.checked = v > 0; opt.classList.toggle("on", v > 0); totals(); generate(true);
      });
    });
  }
  /* a type that the chosen levels cannot ask is greyed (and skipped), never silently half-made */
  function refreshNA(){
    const o = readOpts();
    TYPES.forEach(T => { const na = !!(T.na && T.na(o)); $("opt" + T.k).classList.toggle("na", na); $("opt" + T.k).title = na ? (T.naWhy || "Not at the levels ticked") : ""; });
    totals();
  }
  function totals(){
    let t = 0; const o = readOpts();
    TYPES.forEach(T => { if($("k" + T.k).checked && !(T.na && T.na(o))) t += Math.max(0, parseInt($("n" + T.k).value, 10) || 0); });
    $("totalPill").textContent = t + (t === 1 ? " question" : " questions");
  }
  function reset(){
    LV.forEach(l => { $("lv" + l.k).checked = defaults.includes(l.k); });
    if($("densitySel")) $("densitySel").value = "normal";
    if($("colourSel")) $("colourSel").value = "colour";
    ["exToggle", "nameToggle"].forEach(id => { if($(id)) $(id).checked = true; });
    if($("keyToggle")) $("keyToggle").checked = false;
    TYPES.forEach(T => { $("k" + T.k).checked = !T.off; $("n" + T.k).value = T.n; $("opt" + T.k).classList.toggle("on", !T.off); });
    if(cfg.reset) cfg.reset();
    refreshNA();
    generate(true);
  }

  buildLevels(); buildTypeGrid(); refreshNA();
  (cfg.regen || []).forEach(id => $(id) && $(id).addEventListener("change", () => { refreshNA(); generate(true); }));
  ["densitySel", "colourSel", "exToggle", "nameToggle", "keyToggle"].concat(cfg.redraw || []).forEach(id => $(id) && $(id).addEventListener("change", () => generate(false)));
  $("genBtn").addEventListener("click", () => generate(true));
  $("printBtn").addEventListener("click", () => window.print());
  $("resetBtn").addEventListener("click", reset);
  const go = () => generate(true);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();

  return { generate, readOpts, get last(){ return LAST; }, TYPES, LV, LT, levelAt, cardInner, measureAndPack, refreshNA };
};
