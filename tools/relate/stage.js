  /* ================= relate/stage.js: the step story on a board (shared by the Linear and Non-linear series) =================
     Included inside a tool's own function, after util.js. The tool has already set:
       STORE, TABS, SET0 (its settings), TAG {tab: name}, DEFQ {tab: () => question}
     and supplies these functions (anywhere in the same function):
       derive(q) → R · makeQ(tab, set) · okQ(q) → {ok, msg} · qSig(q)
       stepsFor(add, q, R, set)   adds the steps: add(id, title, tip, { dur, lin, w, ask, say, side, view })
            ask = { q, opts:[[value, words, svg?]], ok, also, why:{value: words}, hold, board }   also: [values] other choices that are right too; hold: the choice is only judged later; board: G.hits on the board answer it too
            w = lines of the working: "html", SENT("a sentence"), { h | sent (or a function), ans, tab, end:show at the end of an even step, gate:"id" show once that question is answered, until:"id" }
            say = "a statement"   side(k, e) → html of a live card   lin: play at an even speed (a walk, a tap)
       sceneRaw(k) → sprites      a pure function of step k and G.e (0 to 1), so Back plays every move in reverse
       cardParts() → { t, s, slot, fig, note, ic }   the question card (ic: its own picture in the corner, 24 × 24 lines)
       onAct(act, value)          a button on a card (votes are handled here)
       onVote(id, value, first)   if the tool has one: a choice was made on step id (first: for the first time), so the board can show the answer
       liveOn(), handDown(p, e), handMove(p, e), handUp(), handOver(p) → cursor class   hands on the board
       runStep(dt)                while S.run is set, called every frame with the milliseconds gone; return false to stop
       dynText(key) → html        text inside a card that changes while something runs (data-dyn="key")
       canOwn(tab), ownForm(tab) → { title, html, note }, ownWire(tab), ownParse(tab) → { q } or { err }
       paintRows(tab)             which settings show
       onDraw()                   if the tool has one: called each time the board has been drawn (a table laid over the board, as in Same Graph, Different Story)
     ================= */
  const S = { set:Object.assign({ tab:TABS[0] }, SET0), q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, go:null, run:null, drag:null, calc:false };
  try { const sv = JSON.parse(localStorage.getItem(STORE) || "null"); if(sv && sv.set) Object.assign(S.set, sv.set); } catch(e){}
  if(!TABS.includes(S.set.tab)) S.set.tab = TABS[0];
  /* ?tab=2 opens a tab for this visit only */
  let urlTab = +new URLSearchParams(location.search).get("tab"), savedTab = S.set.tab;
  if(!TABS.includes(urlTab)) urlTab = 0;
  if(urlTab) S.set.tab = urlTab;
  /* a link can choose other settings too, for this visit only: the saved ones are kept until the teacher changes that setting */
  const urlKeep = {}, urlSet = (key, v) => { if(!(key in urlKeep)) urlKeep[key] = S.set[key]; S.set[key] = v; };
  const save = () => { try { const set = Object.assign({}, S.set, urlKeep); if(urlTab) set.tab = savedTab; localStorage.setItem(STORE, JSON.stringify({ set })); } catch(e){} };
  function setTab(t){ S.set.tab = t; urlTab = 0; savedTab = t; save(); }
  /* a later quiz masks answers through this; in a tool it shows everything */
  const HIDE = (k, s) => s;

  /* ---------------- the steps ---------------- */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const idAt = k => ST[k] ? ST[k].id : "";
  const curId = () => idAt(S.step);
  function buildSteps(){
    const st = [], add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, NB(tip)), w:[] }, o || {}));
    add("card", "The question", "");
    stepsFor(add, S.q, S.R, S.set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => WL.push(Object.assign({ s:i }, typeof x === "string" ? { h:x } : x))));
  }
  /* the words under the board: a held choice is judged when the step with verdict:"pred" is reached */
  const tipOf = s => typeof s.tipNow === "function" ? NB(s.tipNow()) : s.tip;

  /* ---------------- the board: sizes, colours ---------------- */
  const G = { W:800, H:500, u:16, e:1, card:false, wide:true, cw:280, hits:[], handles:[] };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155", grid:"#e2e8f0", gridS:"#eef2f7",
    ans:"#15803d", unk:"#db2777", red:"#dc2626", start:"#1d4ed8", step:"#c2410c", stepF:"rgba(249,115,22,.16)", times:"#6d28d9", teal:"#0d9488", tealD:"#0f766e", water:"#0284c7", waterD:"#0369a1", live:"#7c3aed", hi:"#fef08a" };
  /* colours inside a label: [b] start blue, [o] step orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red, [w] water; ^{2} an index; _{2} below the line, as in log_{2}; ~x~ italic; √{21} a root */
  const CC = { b:COL.start, o:COL.step, p:COL.times, e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.tealD, r:COL.red, w:COL.waterD };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(280, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    if(W !== G.W || H !== G.H || fz !== G.fz) REST.clear();
    G.W = W; G.H = H; G.fz = fz; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 600; G.cw = clamp(W * .3, 214, 340);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const CODE = /^\[[bopegmktrw]\]/;
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "", it = false;
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = (col ? ` fill="${CC[col]}"` : "") + (it ? ` font-style="italic"` : "");
      if(sup === -1){ out += `<tspan dy="${up ? ".68em" : ".2em"}" font-size=".66em"${col ? ` fill="${CC[col]}"` : ""}${/~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan><tspan dy="-.132em">\u200b</tspan>`; up = false; }
      else if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}${!it && /~/.test(txt) ? ` font-style="italic"` : ""}>${esc(txt.replace(/~/g, ""))}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "_" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), -1); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      if(c === "~"){ emit(buf, false); buf = ""; it = !it; i++; continue; }
      if(c === "√" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i), f = col ? ` fill="${CC[col]}"` : ""; out += `<tspan${up ? ` dy=".317em"` : ""}${f} style="font-family:var(--uiFont)">√</tspan><tspan${f} style="text-decoration:overline">${esc(src.slice(i + 2, j))}</tspan>`; up = false; i = j + 1; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktrw/]\]|~/g, "").replace(/√\{([^}]*)\}/g, "√$1");
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls; let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), main = plain(s).replace(/[\^_]\{[^}]*\}/g, ""), sup = (plain(s).match(/[\^_]\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      MC.font = `${ui ? 850 : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100;
      if(!(w1 > 0)) w1 = main.length * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }

  /* ---------------- sprite makers (screen points) ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const plS = (k, pts, c, o) => Object.assign({ t:"pl", k, pts, c:c || COL.ink, sw:3, o:1, z:1 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  const linS = (k, p, q, c, o) => Object.assign({ t:"lin", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.4, h0:false, o:1, z:1 }, o || {});
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3 }, o || {});
  const hdlS = (k, p, c, r) => ({ t:"hdl", k, x:p[0], y:p[1], r:r || G.u * .6, c:c || COL.step, o:1, z:4 });
  const dotS = (k, p, c, r, o) => Object.assign({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .3, c:c || COL.ink, o:1, z:3 }, o || {});
  const rawS = (k, svg, o) => Object.assign({ t:"raw", k, svg, o:1, z:1 }, o || {});

  /* ---------------- labels never collide ----------------
     A label may have other places to go (alts); the first free one is taken. While a step plays, a label glides from the
     place it had to the place it will have. A label with fix:true stays where it is (axis numbers) and others keep off it.
     One with drop:true is left out when every place it could go is taken: for a label the page says somewhere else too. */
  const HOLD = new Map();
  const cand = (s, i) => i > 0 && s.alts && s.alts[i - 1] ? s.alts[i - 1] : { x:s.x0 == null ? s.x : s.x0, y:s.y0 == null ? s.y : s.y0 };
  function boxOf(s){
    const fs = s.fs || G.u, w = txW(s.h || "", fs, s.cls || "mt"), dx = s.a === "start" ? w / 2 : s.a === "end" ? -w / 2 : 0, xc = s.x + dx;
    const x = clamp(xc, w / 2 + 3, Math.max(w / 2 + 3, G.W - w / 2 - 3)), y = clamp(s.y, fs * .9, G.H - fs * .24), p = s.bg ? fs * .3 : 0;
    return { x:x - dx, y, x0:x - w / 2 - p, x1:x + w / 2 + p, y0:y - fs * .76 - p * .5, y1:y + fs * .16 + p * .5 };
  }
  const hitB = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
  function onLine(l, b){
    let t0 = 0, t1 = 1; const dx = l.x2 - l.x1, dy = l.y2 - l.y1, m = 2;
    for(const [d, p, lo, hi] of [[dx, l.x1, b.x0 + m, b.x1 - m], [dy, l.y1, b.y0 + m, b.y1 - m]]){
      if(Math.abs(d) < 1e-9){ if(p < lo || p > hi) return false; continue; }
      let a = (lo - p) / d, c = (hi - p) / d; if(a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [], lines = [], nums = [];
    sp.forEach(s => {
      const o = s.o == null ? 1 : s.o; if(o < .3) return;
      if((s.t === "ln" || s.t === "lin") && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) > G.u && s.sw >= 1.8) lines.push(s);
      if(s.t === "pl" && !s.soft) for(let i = 1; i < s.pts.length; i++){ const a = s.pts[i - 1], b = s.pts[i]; lines.push({ x1:a[0], y1:a[1], x2:b[0], y2:b[1] }); }
      if(s.t === "dot" || s.t === "hdl"){ const r = s.r * .9; placed.push({ x0:s.x - r, x1:s.x + r, y0:s.y - r, y1:s.y + r, dot:true }); }
      if(s.keep) placed.push(s.keep);
      if(s.lines) lines.push(...s.lines);
      if(s.t === "nums") s.list.forEach(n => { const w = txW(n.h, s.fs), x = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), g = s.fs * .3; nums.push({ x0:x - g, x1:x + w + g, y0:n.y - s.fs * .55, y1:n.y - 1 }); });
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3)), live = !G.card && S.live && liveOn();
    T.forEach(s => { if(s.fix) placed.push(boxOf(s)); });
    const F = T.filter(s => !s.fix).sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    F.forEach(s => {
      s.x0 = s.x; s.y0 = s.y;
      const n = 1 + (s.alts ? s.alts.length : 0), order = [...Array(n).keys()], hold = live ? HOLD.get(s.k) : null;
      if(hold > 0 && hold < n){ order.splice(hold, 1); order.unshift(hold); }
      let best = order[0], bs = 1e9;
      for(const i of order){
        const c = cand(s, i), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a }), off = Math.abs(b.x - c.x) + Math.abs(b.y - c.y);
        let score = off * .5 + (c.pen || 0);
        if(G.rc && !G.card && (b.x1 > G.rc.x1 + 2 || b.x0 < G.rc.x0 - 2 || b.y0 < G.rc.y0 - 4 || b.y1 > G.rc.y1 + 4)) score += 160;
        placed.forEach(p => { if(hitB(p, b)) score += p.dot ? 40 : 1000; });
        lines.forEach(q => { if(onLine(q, b)) score += 14; });
        nums.forEach(q => { if(hitB(q, b)) score += 9; });
        if(score < bs - 1e-6){ bs = score; best = i; }
        if(score < 1) break;
      }
      const c = cand(s, best), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bg:s.bg, a:s.a });
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b); s.bad = bs >= 1000; if(s.bad && s.drop) s.o = 0;
      if(live) HOLD.set(s.k, best);
    });
    return sp;
  }

  /* ---------------- blending the step before into this one ---------------- */
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  /* A = the step before, at rest; B = this step, at rest (for where its labels go); L = this step as it is now.
     fi / fo on a sprite: when it fades in or out */
  function blend(A, B, L, e){
    const out = [], mA = new Map(), mB = new Map(), mL = new Set(L.map(s => s.k)), O = s => s.o == null ? 1 : s.o;
    A.forEach(s => mA.set(s.k, s)); B.forEach(s => mB.set(s.k, s));
    const fin = seg(e, .35, .95), fout = 1 - seg(e, 0, .4);
    A.forEach(a => { if(!mL.has(a.k)) out.push(Object.assign({}, a, { o:O(a) * (a.fo ? 1 - seg(e, a.fo[0], a.fo[1]) : fout) })); });
    L.forEach(l => {
      const a = mA.get(l.k), b = mB.get(l.k), m = Object.assign({}, l);
      if(l.t === "tx" && l.h && !l.own){
        const ib = b && b.ci != null ? b.ci : a && a.ci != null ? a.ci : 0, ia = a && a.t === "tx" && a.ci != null ? a.ci : ib, p = cand(l, ia), q = cand(l, ib), bx = boxOf({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), h:l.h, fs:l.fs, cls:l.cls, bg:l.bg, a:l.a });
        m.x = bx.x; m.y = bx.y;
      }
      if(!a || a.t !== l.t || (l.t === "pg" && a.pts.length !== l.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:O(a) * fout }));
        m.o = O(l) * (l.fi ? seg(e, l.fi[0], l.fi[1]) : fin); out.push(m); return;
      }
      m.o = lerp(O(a), O(l), e);
      if(a.c) m.c = mixC(a.c, l.c, e);
      if(typeof a.sw === "number" && typeof l.sw === "number") m.sw = lerp(a.sw, l.sw, e);
      if(a.fs && l.fs) m.fs = lerp(a.fs, l.fs, e);
      if(l.t === "tx" && a.h !== l.h && !l.cnt){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  /* a step at rest, kept until something changes */
  const REST = new Map();
  function sceneAt(k){
    if(liveOn() && k === S.step) return declutter(sceneRaw(k));
    let r = REST.get(k); if(r) return r;
    const e = G.e; G.e = 1; r = declutter(sceneRaw(k)); G.e = e; REST.set(k, r); return r;
  }
  const easeOf = k => ST[k] && ST[k].lin ? p => p : ease;
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1), B = sceneAt(k), e = easeOf(k)(S.pr);
    G.e = e; const L = sceneRaw(k); G.e = 1;
    /* an evenly played step still fades its new parts in quickly */
    return blend(A, B, L, ST[k].lin ? seg(e, 0, ST[k].lin === true ? .25 : ST[k].lin) : e);
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  const dashA = s => s.dash ? ` stroke-dasharray="${s.dash}"` : "";
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot){
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(x)} ${f1(y)})"` : "";
    const t = tsp(h), T = (k, col) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${k ? " halo" : ""}" fill="${col || c}" opacity="${op.toFixed(3)}"${tr}>${t}</text>`;
    /* in several parts, such as f(x): the white edge of one part would cover the end of the one before, so all the edges go down first */
    return halo && t.indexOf("<tspan", 1) > 0 ? T(1, "#fff") + T(0) : T(halo);
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u, op = `opacity="${o.toFixed(3)}"`;
    switch(s.t){
      case "pg": return !s.pts || s.pts.length < 3 ? "" : `<polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${dashA(s)} ${op}/>`;
      case "pl": return !s.pts || s.pts.length < 2 ? "" : `<polyline points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="none" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linejoin="round" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "cir": return s.r > 0 ? `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || "none"}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}"${dashA(s)} ${op}/>` : "";
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)} ${op}/>`;
      case "lin": {
        const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); if(L < 1) return "";
        const d = [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L], n = [-d[1], d[0]], hl = Math.min(u * .56, L * .5), w = hl * .46;
        const tip = (x, y, g) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - g * d[0] * hl + n[0] * w)} ${f1(y - g * d[1] * hl + n[1] * w)}L${f1(x - g * d[0] * hl - n[0] * w)} ${f1(y - g * d[1] * hl - n[1] * w)}Z" fill="${s.c}"/>`;
        const i0 = s.h0 === false ? 0 : hl * .8, i1 = s.h1 === false ? 0 : hl * .8;
        return `<g ${op}><line x1="${f1(s.x1 + d[0] * i0)}" y1="${f1(s.y1 + d[1] * i0)}" x2="${f1(s.x2 - d[0] * i1)}" y2="${f1(s.y2 - d[1] * i1)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)}/>${i1 ? tip(s.x2, s.y2, 1) : ""}${i0 ? tip(s.x1, s.y1, -1) : ""}</g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || s.c}" stroke="${s.fill ? s.c : "#fff"}" stroke-width="${s.fill ? 2.6 : 1.8}" ${op}/>`;
      case "tx": {
        const fs = s.fs || u, cls = s.cls || "mt", c = s.c || COL.ink, a = s.a || "middle";
        if(!s.h && !s.h2) return "";
        let bg = "";
        if(s.bg && s.h){ const b = boxOf(s); bg = `<rect x="${f1(b.x0)}" y="${f1(b.y0 - fs * .04)}" width="${f1(b.x1 - b.x0)}" height="${f1(b.y1 - b.y0 + fs * .08)}" rx="${f1(fs * .34)}" fill="${s.bg}" stroke="${s.bc || "none"}" stroke-width="1.4" ${op}/>`; }
        if(s.h2 != null && s.mix < 1 && s.h2 !== s.h) return bg + oneText(s.x, s.y, s.h2, fs, a, cls, c, o * (1 - seg(s.mix, 0, .5)), !s.bg, s.rot) + oneText(s.x, s.y, s.h || "", fs, a, cls, c, o * seg(s.mix, .5, 1), !s.bg, s.rot);
        return bg + oneText(s.x, s.y, s.h, fs, a, cls, c, o, !s.bg && s.halo !== false, s.rot);
      }
      case "hdl": return `<g ${op}><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".16"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g ${op}>${s.svg}</g>`;
      /* axis numbers: one gives way while a little label (fix and bg) or a pill (hide) sits on it */
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${s.c || COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
    }
    return "";
  }
  let lastSvg = "", chips = [];
  /* what the axis numbers give way to: a mark, a line that says so (hide), and any label that ended up on top of one.
     A tool can set G.numGap below 0, so that a number gives way before a label touches it (it is 2 when nothing is said) */
  const chipsOf = sp => sp.filter(s => s.hide || s.t === "tx" && s.h && (s.fix ? s.bg : true)).map(s => { const b = s.hide || boxOf(s), g = s.hide || s.fix ? 0 : G.numGap == null ? 2 : G.numGap; return { b:g ? { x0:b.x0 + g, x1:b.x1 - g, y0:b.y0 + g, y1:b.y1 - g } : b, o:s.o == null ? 1 : s.o }; });
  function renderBoard(){
    const sp = frame(), L = [[], [], [], [], []];
    chips = chipsOf(sp);
    sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.sp = sp; G.handles = sp.filter(s => s.t === "hdl" && s.o > .5).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board: questions, statements, live cards ---------------- */
  const cardWrap = (inner, cls) => `<div class="ovCard${cls ? " " + cls : ""}" style="font-size:${Math.max(G.u * .92, 13.6).toFixed(1)}px">${inner}</div>`;
  const chip = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  /* something to say: in the column on a wide board, or along the top on a narrow one */
  const sayIt = (key, head, body, cls) => G.wide ? { key, place:"side", html:cardWrap((head ? `<div class="vHead">${head}</div>` : "") + body, cls == null ? "sayC" : cls) } : { key, place:"top", html:`<div class="ovRow">${head ? `<span class="ovAsk">${head}</span>` : ""}${body}</div>` };
  /* a question can have more than one right answer (also) */
  const rightA = (a, v) => v === a.ok || !!(a.also && a.also.includes(v));
  /* a letter in front of each choice, for a class that holds its answers up. 1, 2, 3 when the question or a choice names points, bags or angles that are letters already, and all through a tool that sets PTSON, because its pictures have points called A, B and C */
  const abcOf = (L, q) => { const T = L.concat(q || "").map(t => String(t || "").replace(/<[^>]+>/g, "").replace(/°C/g, "°").trim()), num = !T.slice(0, L.length).some(t => /^[1-4](?![\d°])/.test(t)) && (typeof PTSON !== "undefined" || T.some(t => /\bA\b(?! [a-z\d])|\b[B-H]\b|\b(?!([A-H])\1)[A-H]{2,4}\b/.test(t)) || T.filter(t => /^[a-h]$/.test(t)).length > 1); return L.map((t, i) => L.length < 2 ? "" : num ? String(i + 1) : "ABCDEFGH"[i]); };
  /* a choice that isn’t right is marked and answered, and the right one stays hidden until it is pressed or asked for. Not for a prediction (hold), or a step that is done by dragging: those answer in their own way */
  const MISSED = { k:-1, by:{} }, missedOf = id => { if(MISSED.k !== qKey){ MISSED.k = qKey; MISSED.by = {}; } return MISSED.by[id] || (MISSED.by[id] = []); }, lastMissed = id => missedOf(id).slice(-1)[0], pressedOn = id => S.votes[id] != null ? S.votes[id] : lastMissed(id);
  /* may: [values] that are fair but don’t finish the job. They aren’t wrong, the class can carry on from them, and the right one still isn’t shown */
  const mayA = (a, v) => !!(a.may && a.may.includes(v));
  const judgedQ = st => { const a = st && st.ask; return !!a && !a.hold && !st.put && !st.slide && !st.hand && a.opts.length > 1 && a.opts.some(o => rightA(a, o[0])); };
  const canShow = st => judgedQ(st) && S.votes[st.id] == null && missedOf(st.id).length > 0 && st.ask.opts.length - missedOf(st.id).length > 1;
  const showBtn = c => `<button type="button" class="${c}" data-act="showans">Show the answer</button>`, showAnswer = () => { const st = ST[S.step]; if(canShow(st)) vote(st.ask.ok); };
  /* a reply to a wrong choice can work the question out: its last number is covered until the answer is out */
  const replyTo = (a, v, open) => { let w = a.why && a.why[v]; if(!w || open || a.hold || rightA(a, v)) return w; const r = (a.opts.find(o => o[0] === a.ok) || [])[1]; const p = r == null ? "" : r.replace(/<[^>]+>/g, ""); if(!p || p.length > 14) return w; [r, p].forEach(r => ["= ", "=\u00a0", ", then "].forEach(e => { w = w.split(e + r).map((t, i) => i && /^(?![\w½⅓⅔¼¾²³]|[.,\u202f]\d|<su)/.test(t) ? "?" + t : i ? r + t : t).join(e); })); return w; };
  /* for the tools with a picture for each choice (stV): the picture that goes with what has been pressed. After a wrong choice, what that choice looks like, if it has a picture of its own, and never the right one */
  function missPic(s, v){ const A = askOf(s, v); return A && JSON.stringify(A) !== JSON.stringify(askOf(s, s.ask.ok)) ? A : null; }
  function nowPic(s){ const v = S.votes[s.id]; if(v != null) return askOf(s, v); const m = judgedQ(s) ? lastMissed(s.id) : null; return m == null ? null : missPic(s, m); }
  function fromPic(s, v){ return judgedQ(s) && missedOf(s.id).includes(v) ? missPic(s, v) : askOf(s, v); }
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    if(!S.q || !st || G.card) return out;
    if(st.ask){
      const a = st.ask, v = S.votes[st.id], J = judgedQ(st), M = J ? missedOf(st.id) : [], sv = v != null ? v : M[M.length - 1], LT = abcOf(a.opts.map(o => o[1]), a.q), lit = v != null && (J ? !mayA(a, v) : a.opts.length < 2 || rightA(a, v)), cls = o => v == null ? (M.includes(o) ? " no" : "") : a.hold ? (o === v ? " pick" : "") : lit && rightA(a, o) ? " ok" : o === v || M.includes(o) ? " no" : "";
      const gph = a.opts.some(o => o[2]), body = gph ? `<div class="gphs">${a.opts.map(([o, t, svg], i) => `<button type="button" class="ovChip gph${cls(o)}" data-act="vote" data-v="${o}" aria-label="${esc(t || "Graph " + "ABCD"[i])}"><b>${LT[i] || "ABCD"[i]}</b>${svg}</button>`).join("")}</div>` + (a.note ? `<div class="vSay ask">${a.note}</div>` : "")
        : (h => G.wide ? `<div class="askL${a.opts.every(o => o[1].replace(/<[^>]+>/g, "").length < 8) ? " two" : ""}">${h}</div>` : h)(a.opts.map(([o, t], i) => `<button type="button" class="ovChip${LT[i] ? " abc" : ""}${cls(o)}" data-act="vote" data-v="${o}"${LT[i] ? ` data-l="${LT[i]}"` : ""}><span>${NB(t)}</span></button>`).join(""));   // one child: a button is a flex box, and its gap would come between x and its subscript
      const rp = !a.hold && sv != null ? replyTo(a, sv, v != null) : "", why = rp ? `<div class="vSay${rightA(a, sv) ? " good" : ""}">${NB(rp)}</div>${canShow(st) ? `<div class="ovBtns shA">${showBtn("ovChip")}</div>` : ""}` : "";
      out.push(sayIt("ask", a.q, body + (G.wide ? why : ""), ""));
    }
    else if(st.side) out.push({ key:st.sideKey || "side", place:"side", live:true, html:cardWrap(st.side(k, e)) });
    else if(st.say) out.push(sayIt("say", "", `<div class="sayT">${NB(typeof st.say === "function" ? st.say() : st.say)}</div>`));
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [], prog = k === 0 ? 0 : S.pr >= 1 ? 1 : easeOf(k)(S.pr), quick = ST[k] && ST[k].lin;
    const now = ovFor(k, prog), was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [], same = (x, o) => x.key === o.key && (x.html === o.html || x.live && o.live);
    now.forEach(o => { const w = was.find(x => same(x, o)); want.push([o, w ? 1 : quick ? seg(prog, .02, .1) : seg(prog, .35, 1), o.key]); });
    was.forEach(o => { if(!now.some(x => same(x, o))) want.push([o, 1 - (quick ? seg(prog, 0, .06) : seg(prog, 0, .35)), o.key + "~"]); });
    const keep = new Set();
    want.forEach(([o, op, key]) => {
      keep.add(key);
      let el = OVS[key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){
        /* a button that was pressed keeps the focus when its card is painted again */
        const f = el.contains(document.activeElement) ? document.activeElement : null, fk = f && f.dataset ? [f.dataset.act, f.dataset.v] : null;
        el.innerHTML = o.html; el.dataset.sig = o.html; el.fitId = "";
        if(fk && fk[0]){ const n = [...el.querySelectorAll("[data-act]")].filter(x => x.dataset.act === fk[0]), m = n.find(x => x.dataset.v === fk[1]) || n[0]; if(m && !m.disabled) m.focus({ preventScroll:true }); }
      }
      const style = o.place === "top" ? `left:6px;right:6px;top:${(u * .3).toFixed(0)}px;`
        : G.wide ? `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;` : `left:6px;right:6px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", op > .6 && !key.endsWith("~"));
      /* a card taller than the board (large text on a short screen) gets smaller text */
      if(G.wide && o.place === "side"){
        const c = el.firstElementChild, id = [qKey, k, G.H | 0, u.toFixed(2)].join("|"), base = Math.max(u * .92, 13.6); if(el.fitId !== id){ el.fitId = id; el.fitZ = 1; }
        for(let i = 0; i < 12; i++){ if(el.fitZ < 1) c.style.fontSize = (base * el.fitZ).toFixed(1) + "px"; const h = c.offsetHeight, m = G.H - u * .75; if(h <= m || el.fitZ < .55) break; el.fitZ *= clamp(m / h, .8, .98); }
      }
      el.querySelectorAll("[data-dyn]").forEach(d => { const h = dynText(d.dataset.dyn, d); if(h != null && d.dataset.now !== h){ d.innerHTML = h; d.dataset.now = h; } });
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  /* room for what sits beside the picture: the right-hand column on a wide board, a strip on a narrow one */
  let topSig = "", topHs = [];
  function topRes(k){
    const sig = [qKey, Math.round(G.W), G.u.toFixed(2), G.wide, ST.length].join("|");
    if(sig !== topSig){
      topSig = sig;
      const el = document.createElement("div"); el.className = "ov"; el.style.cssText = `visibility:hidden;left:0;top:0;width:${(G.W - 12).toFixed(0)}px;`; $("bOv").appendChild(el);
      topHs = ST.map((s, i) => { const o = ovFor(i).find(x => x.place === "top"); if(!o) return 0; el.innerHTML = o.html; return el.offsetHeight + G.u * .7; });
      el.remove();
    }
    return topHs[k] || 0;
  }
  function resFor(k){
    const r = { top:0, right:0, bot:0 }; if(G.card) return r;
    if(G.wide){ r.right = G.cw + G.u * .9; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key] || OVS[side.key + "~"], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  /* ---------------- the working, the question card, the step text ---------------- */
  let qKey = 0, storySig = "", hintKey = "", workFit = "";
  const introM = () => S.step === 0 ? 0 : S.step === 1 ? S.pr : 1;
  const rowHTML = x => { const v = x.sent != null ? x.sent : x.h; return typeof v === "function" ? NB(v()) : v; };
  function buildWork(){
    $("workIn").innerHTML = WL.map(x => `<div class="wl${x.sent != null ? " sentL" : ""}${x.tab ? " tabL" : ""}"><span class="wx">${rowHTML(x)}</span></div>`).join("");
    workFit = "";
  }
  function fitWork(){
    const col = $("workCol"), inn = $("workIn"), big = col.classList.contains("lensOn");
    const key = big + "/" + qKey + "@" + col.clientWidth + "x" + col.clientHeight + "/" + ($("app").dataset.fsz || "s") + "/" + WL.length + "/" + S.step;
    if(key === workFit) return;
    workFit = key;
    const fz = { s:1, m:1.12, l:1.24 }[$("app").dataset.fsz || "s"] || 1;
    const stacked = !big && col.getBoundingClientRect().top > $("boardWrap").getBoundingClientRect().top + 20;
    const wIn = Math.max(120, big ? inn.parentElement.clientWidth - 40 : inn.clientWidth);
    let f = clamp(Math.min(wIn / 10, big ? 40 : stacked ? 23 : 24) * fz, 13, big ? 46 : 30);
    inn.style.setProperty("--wf", f + "px");
    const mz = document.createElement("div");
    mz.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;display:flex;flex-direction:column;align-items:flex-start;";
    mz.className = "workIn mz"; mz.style.setProperty("--wf", f + "px");
    mz.innerHTML = [...inn.children].filter((c, i) => WL[i] && WL[i].s <= S.step && WL[i].sent == null).map(c => `<div class="${c.className}" style="width:max-content;max-width:none;white-space:nowrap">${c.innerHTML}</div>`).join("");
    col.appendChild(mz);
    let need = 0; [...mz.children].forEach(c => { need = Math.max(need, c.offsetWidth); });
    mz.remove();
    const room = wIn - 6;
    if(need > room && need > 0) f = Math.max(11, f * room / need);
    inn.style.setProperty("--wf", f.toFixed(2) + "px");
    const hRoom = inn.parentElement.clientHeight - 8;
    if(hRoom > 120 && !stacked) for(let i = 0; i < 4 && inn.scrollHeight > hRoom && f > 10; i++){ f = Math.max(10, f * clamp(hRoom / inn.scrollHeight, .7, .985)); inn.style.setProperty("--wf", f.toFixed(2) + "px"); }
  }
  function renderWork(){
    const rows = $("workIn").children;
    WL.forEach((x, i) => { if((x.live || typeof x.h === "function" || typeof x.sent === "function") && rows[i]){ const h = rowHTML(x), wx = rows[i].firstElementChild; if(wx && wx.dataset.h !== h){ wx.innerHTML = h; wx.dataset.h = h; } } });
    let cur = -1, any = false;
    const quick = ST[S.step] && ST[S.step].lin;
    WL.forEach((x, i) => {
      const el = rows[i]; if(!el) return;
      const a = x.s < S.step ? 1 : x.s > S.step ? 0 : quick && x.end ? seg(S.pr, .86, 1) : quick ? seg(S.pr, 0, .12) : seg(S.pr, .35, .9), gone = x.until != null && S.step >= (IDX[x.until] == null ? 1e9 : IDX[x.until]) || x.gate && S.step === x.s && (x.live ? pressedOn(x.gate) : S.votes[x.gate]) == null;
      el.style.opacity = a.toFixed(3);
      el.style.display = a <= .001 && !x.keep || gone ? "none" : "";
      el.setAttribute("aria-hidden", a <= .001 ? "true" : "false");
      el.style.transform = a < 1 ? `translateY(${((1 - a) * 7).toFixed(1)}px)` : "";
      if(a > .5 && !x.tab && !gone) cur = i;
      if(a > .02 && !gone) any = true;
    });
    $("workCol").classList.toggle("blank", !any);
    WL.forEach((x, i) => { const el = rows[i]; if(!el) return; el.classList.toggle("ansL", !!x.ans && S.step >= x.s && S.pr > .3); el.classList.toggle("cur", !x.ans && i === cur); });
    fitWork();
  }
  function paintCard(){
    const P = cardParts();
    $("qAva").innerHTML = P.ic ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P.ic}</svg>` : document.querySelector(`#mode${S.q.tab} .sym`).innerHTML;
    $("qTitle").innerHTML = P.t; $("qSub").innerHTML = P.s; $("qTag").textContent = S.q.own ? "Your own" : P.tag || TAG[S.q.tab];
    $("qSlot").innerHTML = NB(P.slot); $("qFigBox").innerHTML = P.fig || ""; $("qNote").innerHTML = P.note ? NB(P.note) : "";
  }
  function sizeVeil(){
    const tb = document.querySelector(".mmtTopbar"), top = tb && !$("app").classList.contains("fs") ? Math.max(0, tb.getBoundingClientRect().bottom) : 0;
    $("qVeil").style.top = top + "px";
  }
  function renderIntro(){
    sizeVeil();
    const m = introM(), veil = $("qVeil"), box = $("qBox"), fast = ST[1] && ST[1].lin, vo = 1 - ease(seg(m, 0, fast ? .1 : .3));
    veil.style.opacity = vo.toFixed(3); veil.style.visibility = vo > .002 ? "visible" : "hidden";
    if(vo <= .002) veil.classList.remove("pop");
    veil.style.pointerEvents = m < (fast ? .04 : .12) ? "auto" : "none";
    const bo = ease(seg(m, 0, fast ? .07 : .2));
    box.style.opacity = (1 - bo).toFixed(3); box.style.transform = bo > 0 ? `translateY(${(-14 * bo).toFixed(1)}px) scale(${(1 - .05 * bo).toFixed(4)})` : "";
  }
  function popCard(){
    if(reduceMotion) return;
    const v = $("qVeil"); v.classList.remove("pop"); void v.offsetWidth; v.classList.add("pop");
    S.settle = performance.now() + 650; wake();
  }
  $("qVeil").addEventListener("animationend", e => { if(e.target.classList.contains("qPop")) $("qVeil").classList.remove("pop"); });
  /* a tab under the card's cover can still be chosen */
  { const cv = $("qVeil"), under = e => e.target !== cv && !e.target.classList.contains("qPop") ? null : document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest(".modeBtn")).find(n => n && !n.disabled) || null; cv.addEventListener("click", e => { const b = under(e); if(b){ e.stopImmediatePropagation(); b.click(); } }, true); cv.addEventListener("pointermove", e => { cv.style.cursor = under(e) ? "pointer" : ""; }); }
  /* on a narrow board there is no room beside the picture: what an answer means is said here, in place of the tip */
  /* a step may carry back(long): what the class called at the start, said after a right answer; back(true) is its longest form, for the space it needs */
  const whyOf = (s, v, long) => { const a = s.ask, w = !G.wide && a && !a.hold && v != null && replyTo(a, v, S.votes[s.id] != null), r = w && rightA(a, v); return w ? `<span class="hw${r ? " good" : ""}">${NB(w)}</span>${r && s.back ? NB(s.back(long)) : ""}${!r && (long ? judgedQ(s) : canShow(s)) ? " " + showBtn("hShow") : ""}` : ""; };
  const hintHTML = s => `<span><b>${ST.indexOf(s)}. ${s.t}</b> ${whyOf(s, pressedOn(s.id)) || tipOf(s)}</span>`;
  function fitHint(hint){
    const key = qKey + "|" + ST.length + "@" + hint.clientWidth + "/" + getComputedStyle(hint).fontSize + G.wide;
    if(key === hintKey) return;
    hintKey = key;
    const keep = hint.innerHTML; hint.style.minHeight = "";
    let mx = 0; ST.forEach((s, i) => { if(!i) return; [tipOf(s)].concat(s.ask ? s.ask.opts.map(o => whyOf(s, o[0], true)).filter(Boolean) : []).forEach(w => { hint.innerHTML = `<span><b>${i}. ${s.t}</b> ${w}</span>`; mx = Math.max(mx, hint.scrollHeight); }); });
    hint.innerHTML = keep; hint.dataset.sig = "\u0000"; hint.style.minHeight = mx + "px";
  }
  function renderText(){
    const k = S.step, hint = $("bHint"); fitHint(hint);
    const quick = ST[k] && ST[k].lin, handing = k >= 2 && S.pr < (quick ? .05 : .2), n = handing ? k - 1 : k, s = ST[n];
    const o = k === 0 ? 0 : quick ? (handing ? 1 - S.pr / .05 : clamp((S.pr - .05) / .06, 0, 1)) : handing ? 1 - S.pr / .2 : clamp((S.pr - (k === 1 ? .3 : .2)) / .2, 0, 1);
    const h = k === 0 ? "" : hintHTML(s);
    if(hint.dataset.sig !== h){ hint.innerHTML = h; hint.dataset.sig = h; }
    const inn = hint.firstElementChild; if(inn) inn.style.opacity = o.toFixed(3);
    $("board").setAttribute("aria-label", k === 0 ? "The board, waiting for the question" : `Step ${k}: ${s.t.replace(/<[^>]+>/g, "")}`);
  }

  /* ---------------- motion ---------------- */
  function draw(){
    if(!S.q) return;
    layoutBoard(); renderIntro(); renderOverlay(); renderBoard(); renderWork(); renderText();
    if(typeof onDraw === "function") onDraw();   // a tool that lays something of its own over the board
    if(!S.drag) $("boardWrap").classList.remove("grabbing");
    $("boardWrap").classList.toggle("liveB", liveOn());
    const sig = S.step + "|" + ST.length + "|" + qKey;
    if(sig !== storySig){ storySig = sig; shell.story(ST, S.step, { busy:false }); }
  }
  let raf = 0, lastT = 0;
  function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
  function loop(now){
    raf = 0;
    const dt = Math.min(64, Math.max(0, now - lastT)) * (S.speed || 1); lastT = now;
    let busy = false;
    if(S.tw){
      S.pr += S.tw.dir * dt / S.tw.dur;
      if(S.tw.dir > 0 && S.pr >= 1){ S.pr = 1; S.tw = null; stepDone(); }
      else if(S.tw.dir < 0 && S.pr <= 0){ S.step--; S.pr = 1; S.tw = null; }
      else busy = true;
    }
    /* a button beside a live picture: the picture moves to the new place */
    if(S.go && S.live){
      const g = S.go; g.t = Math.min(1, g.t + dt / g.dur); const e = ease(g.t);
      Object.keys(g.to).forEach(p => { S.live[p] = mixV(g.from[p], g.to[p], e); });
      if(g.t >= 1){ Object.assign(S.live, JSON.parse(JSON.stringify(g.to))); S.go = null; if(g.then) g.then(); } else busy = true;
    }
    if(S.run){ if(runStep(dt) === false) S.run = null; else busy = true; }
    if(S.settle && now < S.settle) busy = true;
    draw();
    if(busy && !raf) raf = requestAnimationFrame(loop);
  }
  function stepDone(){ if(typeof onStepDone === "function") onStepDone(curId()); }
  function stopLive(){ S.go = null; S.run = null; S.drag = null; }
  function startTw(dir){
    const st = ST[S.step];
    if(reduceMotion){ if(dir > 0){ S.pr = 1; stepDone(); } else { S.step--; S.pr = 1; } S.tw = null; draw(); return; }
    S.tw = { dir, dur:(st.dur || 1200) * (dir < 0 ? (st.lin ? .45 : .7) : 1) };
    wake();
  }
  function next(){
    stopLive();
    if(S.tw){
      if(S.tw.dir > 0){ S.pr = 1; S.tw = null; stepDone(); draw(); } else { S.tw.dir = 1; wake(); }
      return;
    }
    if(S.step >= lastStep()) return;
    HOLD.clear(); REST.delete(S.step); S.step++; S.pr = 0; startTw(1);
  }
  function back(){
    stopLive();
    if(S.tw){
      if(S.tw.dir < 0){ S.step--; S.pr = 1; S.tw = null; draw(); } else { S.tw.dir = -1; wake(); }
      return;
    }
    if(S.step <= 0) return;
    REST.delete(S.step); S.pr = 1; startTw(-1);
  }
  function again(){ S.tw = null; stopLive(); const was = S.step; S.step = 0; S.pr = 1; S.live = null; HOLD.clear(); if(was) popCard(); draw(); }
  function showAll(){ S.tw = null; stopLive(); S.step = lastStep(); S.pr = 1; draw(); }
  function setQuestion(q){
    S.tw = null; stopLive(); HOLD.clear(); REST.clear();
    S.q = q; S.R = derive(q); S.step = 0; S.pr = 1; S.votes = {}; S.live = null;
    if(S.set.tab !== q.tab){ setTab(q.tab); paintMode(); }
    qKey++; buildSteps(); buildWork(); paintCard(); const tag = $("outTag").textContent; paintTag(); if(tag !== $("outTag").textContent) fitChrome();
    storySig = ""; hintKey = ""; lastSvg = null; topSig = "";
    popCard(); draw();
  }
  /* the same question, worked again (a setting changed) */
  function rework(){
    const atEnd = S.step >= lastStep(), was = ST[S.step] ? ST[S.step].id : "card";
    S.tw = null; stopLive(); REST.clear(); qKey++;
    buildSteps(); buildWork(); paintCard();
    S.step = atEnd && S.step > 1 ? lastStep() : IDX[was] != null ? IDX[was] : Math.min(S.step, lastStep()); S.pr = 1;
    storySig = ""; hintKey = ""; lastSvg = null; topSig = "";
    draw();
  }
  function newQ(){
    closeOwn();
    const t = S.set.tab, cur = S.q ? qSig(S.q) : "";
    let q = null;
    for(let i = 0; i < 30; i++){ q = makeQ(t, S.set); if(q && okQ(q).ok && qSig(q) !== cur) break; }
    setQuestion(q || DEFQ[t]());
  }

  /* ---------------- hands on the board ---------------- */
  const atRest = () => !S.tw && S.pr >= 1;
  const boardPt = e => { const r = $("boardWrap").getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const hitHandle = p => (G.handles || []).map(h => ({ h, d:dist(p, [h.x, h.y]) })).filter(x => x.d < Math.max(x.h.r * 2.2, 24)).sort((a, b) => a.d - b.d).map(x => x.h)[0];
  /* something on the board that answers the question: G.hits = [{ v, pts }], a way to click a part of a graph */
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const hitPart = p => (ST[S.step] && ST[S.step].ask && ST[S.step].ask.board && atRest() ? G.hits : []).map(h => ({ h, d:Math.min(...h.pts.slice(1).map((q, i) => dSeg(p, h.pts[i], q))) })).filter(x => x.d < 22).sort((a, b) => a.d - b.d).map(x => x.h)[0];
  function vote(v){ const st = ST[S.step]; if(!st || !st.ask || !atRest()) return; const a = st.ask, v0 = S.votes[st.id], first = v0 == null, had = first && missedOf(st.id).length, off = (first || mayA(a, v0)) && judgedQ(st) && !rightA(a, v) && !mayA(a, v); if(off){ delete S.votes[st.id]; const M = missedOf(st.id), i = M.indexOf(v); if(i >= 0) M.splice(i, 1); M.push(v); } else S.votes[st.id] = v; hintKey = ""; REST.clear(); topSig = ""; if(typeof onVote === "function" && (!off || st.stV)) onVote(st.id, v, first && !(had && st.stV)); draw(); }
  $("bHint").addEventListener("click", e => { if(e.target.closest("[data-act=showans]")) showAnswer(); });
  $("boardWrap").addEventListener("pointerdown", e => {
    if(e.target.closest(".ov")) return;
    const p = boardPt(e), h = hitPart(p);
    if(h){ vote(h.v); e.preventDefault(); return; }
    if(!atRest() || !handDown(p, e)) return;
    S.go = null; $("boardWrap").classList.add("grabbing"); try { $("boardWrap").setPointerCapture(e.pointerId); } catch(x){} e.preventDefault(); draw();
  });
  $("boardWrap").addEventListener("pointermove", e => {
    const p = boardPt(e);
    if(S.drag){ handMove(p, e); if(!S.run) draw(); return; }
    const c = hitPart(p) ? "pointer" : atRest() ? handOver(p) || "" : "", w = $("boardWrap");
    ["grab", "pointer", "cross"].forEach(x => w.classList.toggle(x, x === c));
  });
  function endDrag(){ if(!S.drag) return; handUp(); S.drag = null; $("boardWrap").classList.remove("grabbing"); draw(); }
  $("boardWrap").addEventListener("pointerup", endDrag);
  $("boardWrap").addEventListener("pointercancel", endDrag);
  /* the live picture moves to a new place */
  function goLive(to, dur, then){
    const L = S.live, from = {}; if(!L) return;
    Object.keys(to).forEach(p => { from[p] = JSON.parse(JSON.stringify(L[p])); });
    if(reduceMotion){ Object.assign(L, to); S.go = null; if(then) then(); draw(); return; }
    S.go = { t:0, dur:dur || 700, from, to, then }; wake();
  }
  $("bOv").addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if(!b || b.disabled) return;
    e.stopPropagation();
    /* pressed while the picture is still arriving: finish the movement, then act, or the press is lost */
    if(S.tw && S.tw.dir > 0){ S.pr = 1; S.tw = null; stepDone(); draw(); }
    if(b.dataset.act === "vote"){ vote(b.dataset.v); return; }
    if(b.dataset.act === "showans"){ showAnswer(); return; }
    onAct(b.dataset.act, b.dataset.v, b);
  });

  /* ---------------- your own ---------------- */
  function openOwn(){
    const t = S.set.tab; if(!canOwn(t)) return;
    const pop = $("ownPop");
    if(!pop.hidden){ closeOwn(); return; }
    if(S.q && curId() === "card"){ next(); setTimeout(openOwn, 0); return; }
    const F = ownForm(t); $("ownTitle").textContent = F.title; $("ownGrid").innerHTML = F.html; $("ownNote").innerHTML = F.note || ""; $("ownMsg").textContent = ""; ownWire(t);
    $("ownGrid").querySelectorAll("input,textarea,select").forEach(i => { i.addEventListener("keydown", e => { if(e.key === "Enter" && i.tagName !== "TEXTAREA"){ e.preventDefault(); useOwn(); } }); i.addEventListener("input", () => { $("ownMsg").textContent = ""; }); });
    pop.style.left = pop.style.right = ""; pop.hidden = false; $("ownBtn").setAttribute("aria-expanded", "true");
    if(innerWidth > 700 && pop.getBoundingClientRect().left < 8){ pop.style.right = "auto"; pop.style.left = "0"; }
    setTimeout(() => { const i = $("ownGrid").querySelector("input,textarea,select"); if(i) i.focus(); }, 0);
  }
  function closeOwn(){ $("ownPop").hidden = true; $("ownBtn").setAttribute("aria-expanded", "false"); }
  function useOwn(){
    const r = ownParse(S.set.tab);
    if(r.err){ $("ownMsg").textContent = r.err; return; }
    const ok = okQ(r.q); if(!ok.ok){ $("ownMsg").textContent = ok.msg; return; }
    closeOwn(); setQuestion(Object.assign(r.q, { own:true }));
  }
  $("ownBtn").addEventListener("click", e => { e.stopPropagation(); openOwn(); });
  $("ownPop").addEventListener("click", e => { e.stopPropagation(); });
  document.addEventListener("click", closeOwn);
  $("ownGo").addEventListener("click", useOwn);
  $("qNew").addEventListener("click", newQ);
  $("qOwn").addEventListener("click", e => { e.stopPropagation(); next(); setTimeout(openOwn, 0); });
  $("qStart").addEventListener("click", next);

  /* ---------------- tabs and settings ---------------- */
  function paintTag(){ const [code, words, path] = outcomeOf(S.q || { tab:S.set.tab }); const t = $("outTag"); t.textContent = code; t.title = words; t.classList.toggle("path", !!path); }
  /* a heading in the settings with nothing under it goes, and so does the line above it */
  function tidySettings(){
    document.querySelectorAll("#settingsMenu .settingsHead").forEach(h => { let any = false; for(let x = h.nextElementSibling; x && !x.classList.contains("settingsRule"); x = x.nextElementSibling) if(!x.hidden) any = true; h.hidden = !any; const r = h.previousElementSibling; if(r && r.classList.contains("settingsRule")) r.hidden = !any; });
  }
  function paintMode(){
    TABS.forEach(t => $("mode" + t).setAttribute("aria-selected", S.set.tab === t ? "true" : "false"));
    const t = S.set.tab, own = canOwn(t); $("ownBtn").disabled = !own; $("qOwn").hidden = !own; $("ownBtn").title = own ? "Your own (Y)" : "Your own: not on this tab";
    paintRows(t); tidySettings(); paintTag();
  }
  function setMode(t){ if(!TABS.includes(t)) return; if(S.set.tab === t && S.q && S.q.tab === t) return; closeOwn(); setTab(t); paintMode(); setQuestion(DEFQ[t]()); }
  TABS.forEach(t => $("mode" + t).addEventListener("click", () => setMode(t)));
  /* a switch or a list in the settings: how = "rework" (same question), "new" (a new one) or a function */
  function wireSet(id, key, how){
    const el = $(id), box = el.type === "checkbox";
    if(box) el.checked = !!S.set[key]; else { el.value = String(S.set[key]); if(el.selectedIndex < 0){ el.selectedIndex = 0; S.set[key] = el.value; } }
    el.addEventListener("change", () => { S.set[key] = box ? el.checked : el.value; delete urlKeep[key]; save(); if(how === "new") newQ(); else if(typeof how === "function") how(); else rework(); });
  }

  /* ---------------- the calculator: the MMT-100AU, docked beside the board (or in its own window on a small screen) ---------------- */
  const CALC_URL = "../../../../calculator/", dockOk = () => window.innerWidth > 980;
  function sizeDock(){ const h = $("boardMain").clientHeight || 500, w = clamp((h - 34) * 10 / 19, 200, 330); $("calcDock").style.width = w.toFixed(0) + "px"; $("calcFrame").style.maxHeight = (w * 1.9).toFixed(0) + "px"; }
  function openCalcWindow(){ let w = null; try { w = window.open(CALC_URL, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(CALC_URL, "_blank"); }
  function setCalc(on){
    if(on && !dockOk()){ openCalcWindow(); return; }
    S.calc = !!on; $("calcDock").hidden = !S.calc; $("calcBtn").classList.toggle("on", S.calc); $("calcBtn").setAttribute("aria-pressed", String(S.calc));
    if(S.calc){ const fr = $("calcFrame"); if(!fr.getAttribute("src")) fr.setAttribute("src", CALC_URL + "?embed=1"); sizeDock(); }
    requestAnimationFrame(() => { fitChrome(); draw(); });
  }
  $("calcBtn").addEventListener("click", e => { e.stopPropagation(); setCalc(!S.calc); });
  $("cdClose").addEventListener("click", () => setCalc(false));
  $("cdPop").addEventListener("click", () => { openCalcWindow(); setCalc(false); });

  /* ---------------- the working opens large ---------------- */
  const lensOpen = () => $("workCol").classList.contains("lensOn");
  /* opened with a click, it gives the focus back when it closes, or the next Enter would open it again instead of asking a new question */
  let lensKey = false;
  function setLens(on, byKey){
    if(on) lensKey = !!byKey; else if(!lensKey && $("workCol").contains(document.activeElement)) document.activeElement.blur();
    $("workCol").classList.toggle("lensOn", on); $("lensBk").hidden = !on; $("workCol").title = on ? "" : "Click to enlarge";
    $("lensBtn").setAttribute("aria-label", on ? "Close" : "Enlarge"); $("lensBtn").innerHTML = on ? "&times;" : $("lensBtn").dataset.ico;
    workFit = ""; fitWork(); wake();
  }
  $("lensBtn").dataset.ico = $("lensBtn").innerHTML;
  $("workCol").addEventListener("click", e => { if(e.target.closest("#lensBtn")){ setLens(!lensOpen()); return; } if(!lensOpen()) setLens(true); });
  $("workCol").addEventListener("keydown", e => { if((e.key === "Enter" || e.key === " ") && e.target === $("workCol")){ e.preventDefault(); e.stopPropagation(); setLens(!lensOpen(), true); } });
  $("lensBk").addEventListener("click", () => setLens(false));
  window.addEventListener("resize", () => { if(lensOpen()){ workFit = ""; fitWork(); } if(S.calc){ if(!dockOk()) setCalc(false); else sizeDock(); } });
  /* the tabs and the tools stay on one row: first the words of the tools go, then the tabs' pictures, then the outcome tag */
  function fitChrome(){
    const app = $("app"), card = $("boardCard"), tr = document.querySelector(".topRight"); if(!card || !tr) return;
    const pop = $("ownPop"), was = pop.hidden, top = card.querySelector(".boardTop"), one = () => innerWidth <= 980 || top.scrollHeight < 66;
    /* measured with transitions off, or a button still changing its padding is measured part-way */
    pop.hidden = true; app.classList.add("noTr"); app.classList.remove("tightA", "noSym", "tightB");
    const over = () => card.scrollWidth > card.clientWidth + 1 || tr.scrollWidth > tr.clientWidth + 1 || $("modeSw").scrollWidth > $("modeSw").clientWidth + 1 || top.scrollHeight > 120;
    if(card.clientWidth < 1180 || over() || !one()) app.classList.add("tightA");
    if(!one()) app.classList.add("noSym");
    if(over() || !one()) app.classList.add("tightB");
    /* two rows whatever we do: then there is room for the outcome */
    if(!one()){ app.classList.remove("tightB"); if(over()) app.classList.add("tightB"); }
    void app.offsetWidth; app.classList.remove("noTr"); pop.hidden = was;
  }
  window.addEventListener("resize", () => requestAnimationFrame(fitChrome));

  /* ---------------- start: called last by the tool ---------------- */
  let shell = { story(){} };
  function startStage(o){
    o = o || {};
    try { if(!localStorage.getItem(STORE + ":shell")) localStorage.setItem(STORE + ":shell", JSON.stringify({ panel:true, fsz:"s" })); } catch(e){}
    const modes = {}; TABS.forEach(t => { modes[String(t)] = () => setMode(t); });
    shell = MMTShell({
      store:STORE, layout:() => { fitChrome(); REST.clear(); }, render:() => draw(), next, back, again, all:showAll, newQ, modes,
      escape:() => { if(lensOpen()){ setLens(false); return; } if(!$("ownPop").hidden) closeOwn(); const f = document.activeElement; if(f && /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName)) f.blur(); },
      key:e => {
        if(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return false;
        if(o.key && o.key(e) === true) return true;
        if(e.key === "y" || e.key === "Y"){ if(!canOwn(S.set.tab)) return true; if(S.step === 0 && $("ownPop").hidden){ next(); setTimeout(openOwn, 0); } else openOwn(); return true; }
        if(e.key === "c" || e.key === "C"){ setCalc(!S.calc); return true; }
        return false;
      }
    });
    window.addEventListener("resize", () => draw());
    if(window.ResizeObserver){ new ResizeObserver(() => draw()).observe($("workCol")); new ResizeObserver(() => draw()).observe($("boardWrap")); }
    paintMode(); fitChrome(); setQuestion(DEFQ[S.set.tab]());
    /* measured again whenever a font arrives, and once the page has settled */
    const refit = () => { TW.clear(); FONTS = null; fitChrome(); workFit = ""; hintKey = ""; lastSvg = null; topSig = ""; REST.clear(); paintCard(); draw(); };
    if(document.fonts && document.fonts.ready){ document.fonts.ready.then(refit); if(document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", refit); }
    if(document.readyState === "complete") requestAnimationFrame(refit); else window.addEventListener("load", () => requestAnimationFrame(refit), { once:true });
  }
