  /* ================= relate/hands.js: the class does it first (How Big Is the Bit?, 2 January 2027) =================
     After stage.js, steps.js and parts.js. The tool gives PIC(sp, b, A, B, t), which draws a picture on its way from A to B and leaves G.kn = [{ at(p): something or null, set(p, that, K), id a name when other handles come and go } …], the things on it that can be held, and liveSt(L), Explore as a picture.
       which picture, on which step     st0 before the choice · stV(v) after the choice v · fin() at the end of the step · via [S1, S2] a picture made on the way in
       mv, mvK, mvN, callS, temS        steps that ask something, and change the picture when it is answered
       handS(id, o)                     a step that is done by hand: { body(K) what to do, and a live reading · after, why what is said once it is done · init the state at the start · st(K, held) the picture for a state · fin the last picture · ok(K) true when it is done · ms how long it takes to settle, slow how long “Show me” takes · btn(K) [[words, f(K), greyed], …] buttons that do the same as dragging · up(K) after each let go · show its own words for “Show me” }
                                        its state is FD(id). Anything dragged has a button too, and “Show me” does it for them
       an Explore button on the opening card goes straight to the board that can be played with ================= */
  const jcp = z => JSON.parse(JSON.stringify(z)), Y = (words, why) => [words, /^(No|None|Not|Nothing|Never)\b/.test(words) || /^Yes\b/.test(words) ? `Right: ${why}` : Yes(why)], ms = (n, o) => Object.assign(o, { ms:n }), up1 = z => z.charAt(0).toUpperCase() + z.slice(1), near = (a, b) => Math.abs(a - b) < 1e-7;
  const LN = (T, o) => LINE(`<span class="eqn">${T}</span>`, o), sQ = t => `<b class="stQ">${t}</b>`, ee = s => `<span class="nw eqn">${s}</span>`;
  const nwS = h => typeof h === "string" ? h.replace(/\(?[\d½π][\d.\u202F]*\)?(?: [+\u2212×÷=] (?:\(?[\d½?][\d.\u202F]*π?\)?|2?π?r²?(?![a-zA-Z])|π))+/g, m => m.length < 24 ? m.replace(/ /g, "\u00a0") : m) : h;
  const nwAdd = add => (id, t, tip, o) => { if(o && o.ask && !o.hand){ o.ask.q = nwS(o.ask.q); o.ask.opts.forEach(z => { z[1] = nwS(z[1]); }); const W = o.ask.why || {}; Object.keys(W).forEach(k => { W[k] = nwS(W[k]); }); } add(id, t, nwS(tip), o); };
  const REVEAL = [], live = add => add("live", "Explore", TIP[S.set.tab], liveD());
  const callS = (add, q0, tip, st0, q, W, ok, keep) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok, why:{}, opts:(keep ? z => z : z => shufBy(q0, z, "gs"))(Object.keys(W).map(k => [k, W[k]])) } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));
  const mv = (A, B, ask, t, o) => Object.assign({ st0:A, ask:ms(t || 1400, ask), stV:z => z === "a" ? B : o && o.bad && o.bad[z] || A, fin:() => B }, o || {});
  const askB = (q, L, o) => { const A = askD(q, L.map(z => z && z.slice(0, 2)), o), bad = {}; A.opts.forEach(([id, w]) => { const z = L.find(y => y && y[2] && y[0] === w); if(z && id !== "a") bad[id] = z[2]; }); return [A, bad]; };
  const mvK = (A, B, q, L, t, o) => { const [a, bad] = askB(q, L, o && o.ao); return mv(A, B, a, t, Object.assign({ bad }, o || {})); };

  /* ---------------- done by hand ---------------- */
  const BT = (act, w, v, dis, cls) => `<button type="button" class="ovChip${cls || ""}" data-act="${act}" data-v="${v == null ? 1 : v}"${dis ? " disabled" : ""}>${w}</button>`, TIPB = t => `<div class="bTip">${t}</div>`, READ = t => `<div class="bRead">${t}</div>`;
  /* what the class has done on each step of this question */
  const INI = {};
  function FD(id){ if(!S.fd || S.fd.q !== S.q) S.fd = { q:S.q, by:{} }; return S.fd.by[id] || (S.fd.by[id] = jcp(INI[id])); }
  function handS(id, o){
    INI[id] = o.init;
    const f = z => noOrph(nwS(typeof z === "function" ? z(FD(id)) : z)), A = { keep:true, ok:"done" }, btn = () => { const K = FD(id), L = o.btn ? o.btn(K) : []; return L.length ? `<div class="ovBtns hb">${L.map((z, i) => BT("hb", z[0], i, z[2])).join("")}</div>` : ""; };
    /* done by dragging, it only has to settle. “Show me” goes all the way, and takes its time */
    Object.defineProperty(A, "ms", { get:() => o.ok(FD(id)) ? o.ms || 400 : o.slow || 1900, set(){}, enumerable:true });
    Object.defineProperty(A, "q", { get:() => S.votes[id] != null ? f(o.after) : `${f(o.body)}${btn()}`, set(){}, enumerable:true }); Object.defineProperty(A, "why", { get:() => ({ done:f(o.why) }), set(){}, enumerable:true }); Object.defineProperty(A, "opts", { get:() => [["done", o.show || "Show me"]], set(){}, enumerable:true });
    return { ask:A, hands:true, hand:{ ok:o.ok, btn:o.btn, up:o.up }, st0:() => o.st(FD(id), true), stV:() => f0(o.fin), fin:() => f0(o.fin) };
  }

  /* ---------------- which picture, on which step ---------------- */
  const f0 = z => typeof z === "function" ? z() : z, askOf = (s, v) => s.ask && s.stV && v != null ? f0(s.stV(v)) : null;
  const cardSt = () => { const s = ST[1]; return S.R.card || s && s.st0 && f0(s.st0) || PIC0(); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? f0(ST[k].fin()) : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  function sceneRaw(k){
    G.kn = null; G.hits = []; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    G.rc = { x0:b.x - 2, x1:b.x + b.w + 2, y0:b.y, y1:b.y + b.h }; if(G.card || k === 0){ const c = cardSt(); PIC(sp, b, c, c, 1); G.kn = null; return sp; }
    const s = ST[k];
    if(G.e < 1){ if(s.via){ const V = f0(s.via), m = .45; if(G.e < m) PIC(sp, b, disS(k - 1), V[0], G.e / m); else PIC(sp, b, V[0], V[1], (G.e - m) / (1 - m)); } else PIC(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); G.kn = null; return sp; }
    const L = liveAt(k), lm = k === S.step && S.lm && S.run && S.run.lm ? S.lm : null, D = L ? liveSt(L) : askOf(s, S.votes[s.id]) || preS(k); if(lm){ PIC(sp, b, lm.A, D, ease(lm.t)); G.kn = null; return sp; } if(L){ PIC(sp, b, D, D, 1); return sp; }
    const v = S.votes[s.id], C = askOf(s, v), t = C && RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1){ const B = preS(k); PIC(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, t); G.kn = null; } else PIC(sp, b, D, D, 1); return sp;
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; hintKey = ""; let st = first && s.st0 ? jcp(f0(s.st0)) : null; if(st && st.hd) st.hd = null;
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };

  /* ---------------- hands ---------------- */
  const moved = () => { REST.clear(); topSig = ""; }, resting = () => atRest() && !(S.run && S.run.lm);
  const handNow = () => { const s = ST[S.step]; return s && s.hand && resting() && S.votes[s.id] == null ? s : null; }, canSl = () => liveOn() && isS(S.step, "live") && resting(), heldK = () => { const s = handNow(); return s ? FD(s.id) : canSl() ? needLive() : null; };
  const idK = i => G.kn[i].id == null ? i : G.kn[i].id, kAt = p => { if(!G.kn || !heldK()) return null; for(let i = 0; i < G.kn.length; i++){ const h = G.kn[i].at(p); if(h) return { i:idK(i), h }; } return null; };
  function handDown(p){ const z = kAt(p); if(!z) return false; S.lm = null; S.drag = z; return true; }
  function handMove(p){ const kn = S.drag && G.kn && G.kn.find((z, i) => idK(i) === S.drag.i); if(!kn) return; const K = heldK(); if(!K) return; const w = JSON.stringify(K); kn.set(p, S.drag.h, K); if(JSON.stringify(K) !== w) moved(); }
  function handUp(){ S.drag = null; settled(); }
  /* let go: is it done? */
  function settled(){ const s = handNow(); moved(); if(!s){ if(canSl() && typeof liveUp === "function") liveUp(needLive()); return; } const K = FD(s.id); if(s.hand.up) s.hand.up(K); if(s.hand.ok(K)) vote("done"); else hintKey = ""; }
  function handOver(p){ return kAt(p) ? "grab" : ""; }
  const glide = (A, B, t, then) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms:t, then }; S.run = { lm:true }; wake(); } else if(then) setTimeout(then, 0); };
  runStep = function(dt){
    if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ const f = S.lm.then; S.lm = null; if(f) setTimeout(f, 0); return false; } return true; }
    return runStep0(dt);
  };
  /* a button that does what dragging does */
  function handAct(act, v){ if(act !== "hb") return false; const s = handNow(); if(!s) return true; const K = FD(s.id), L = s.hand.btn(K)[+v]; if(!L || L[2]) return true; const A = preS(S.step); if(A.hd) A.hd = null; L[1](K); glide(A, preS(S.step), L[3] || 420, () => { if(handNow() === s) { settled(); draw(); } }); draw(); return true; }

  /* ---------------- the line across the top, and the rest ---------------- */
  /* the line keeps its height all through a question, so the board doesn’t move when its words change */
  let stSig = "", stK = "", stH = 0;
  function showStory(){ const el = $("storyBar"), t = isS(S.step, "live") ? liveStory() : qLine(S.q, S.R), k = `${qKey}|${innerWidth}|${el.clientWidth}`; if(k !== stK){ stK = k; stH = 0; stSig = ""; el.style.minHeight = ""; } if(t !== stSig){ stSig = t; el.innerHTML = `<div class="stV on">${NB(t)}</div>`; stH = Math.max(stH, el.offsetHeight); el.style.minHeight = stH + "px"; } requestAnimationFrame(() => { if(Math.abs(Math.max(240, $("boardWrap").clientHeight) - G.H) > 1) draw(); }); }
  /* on a narrow board the words of a step done by hand are along the top: the picture doesn’t move when they get shorter */
  const TOPM = new Map(), resFor0 = resFor; resFor = function(k){ const r = resFor0(k), s = ST[k]; if(G.wide || !s || !s.hand) return r; const id = [qKey, k, Math.round(G.W), G.u.toFixed(2)].join("|"), m = Math.max(r.top, TOPM.get(id) || 0); if(TOPM.size > 60) TOPM.clear(); TOPM.set(id, m); return Object.assign({}, r, { top:m }); };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(!(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  const setCalc0 = setCalc; let aside = false;
  setCalc = function(on){
    const was = S.calc; setCalc0(on); if(was === S.calc || !shell) return; const K = STORE + ":shell", put = v => { let k = null; try { k = localStorage.getItem(K); } catch(e){} shell.setPanel(v); try { if(k) localStorage.setItem(K, k); } catch(e){} };
    if(S.calc && shell.panel && $("boardWrap").clientWidth < (shell.S.fsz === "s" ? 560 : 760)){ aside = true; put(false); } else if(!S.calc && aside){ aside = false; if(!shell.panel) put(true); }
  };
  function onDraw(){ showStory(); }
  function dynText(){ return null; }
  function paintRows(){ $("workTitle").textContent = "The working"; }
  const say = s => vsay(s, "good"), LEVS = ["sweet", "mild", "med", "spicy"], qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  /* questions: BANK[kind], MKQ[kind](row), KND[tab] the kinds from Sweet to Spicy (one, or more than one at a level) */
  const from = k => MKQ[k](pick(BANK[k])), FIRST = {}, DEFQ = {};
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = from(pick([].concat(KND[tab][LEVS.indexOf(l)]))); q.tab = tab; q.l = l; return q; }
  /* call this once, after BANK, MKQ and KND, and before startStage() */
  function handsReady(){ TABS.forEach(t => { FIRST[t] = {}; LEVS.forEach((l, i) => { const k = [].concat(KND[t][i])[0]; FIRST[t][l] = MKQ[k](BANK[k][0]); }); DEFQ[t] = () => { const l = S.set.lev === "mix" ? "sweet" : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; }); }
  /* straight to the board that can be played with */
  const goExplore = () => { const i = IDX.live; if(i == null || S.step !== 0) return; S.tw = null; stopLive(); HOLD.clear(); S.step = i; S.pr = 1; draw(); };
  { const b = document.createElement("button"); b.type = "button"; b.className = "small"; b.id = "qPlay"; b.textContent = "Explore"; b.title = "Go straight to the board and play (X)"; $("qOwn").after(b); b.addEventListener("click", goExplore); document.addEventListener("keydown", e => { if((e.key === "x" || e.key === "X") && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) goExplore(); }); }
