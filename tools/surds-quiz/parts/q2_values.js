
/* =====================================================================
   EXACT VALUES: a value is (Σ n·√m) / d with every m square-free
   (m = 1 is a whole number) and d a whole number more than 0, kept in
   lowest terms. Two answers are equal when their values are the same
   object term by term: no decimals, so √8 is never mistaken for 2.83.
   ===================================================================== */
function vNorm(v){
  const t = {};
  Object.keys(v.t).forEach(m => { if(v.t[m]) t[m] = v.t[m]; });
  let d = v.d;
  if(d < 0){ d = -d; Object.keys(t).forEach(m => { t[m] = -t[m]; }); }
  const ks = Object.keys(t);
  if(!ks.length) return { t:{}, d:1 };
  let g = d; ks.forEach(m => { g = gcd(g, t[m]); });
  if(g > 1){ ks.forEach(m => { t[m] /= g; }); d /= g; }
  return { t, d };
}
const vZ = () => ({ t:{}, d:1 });
/* c√r / d */
function vT(c, r, d){ if(r === 0 || c === 0) return vZ(); const p = sqPart(r); return vNorm({ t:{ [p.m]:c * p.k }, d:d || 1 }); }
const vN = n => vT(n, 1);
function vAdd(a, b){
  const t = {};
  Object.keys(a.t).forEach(m => { t[m] = (t[m] || 0) + a.t[m] * b.d; });
  Object.keys(b.t).forEach(m => { t[m] = (t[m] || 0) + b.t[m] * a.d; });
  return vNorm({ t, d:a.d * b.d });
}
const vNeg = a => vNorm({ t:Object.fromEntries(Object.keys(a.t).map(m => [m, -a.t[m]])), d:a.d });
const vSub = (a, b) => vAdd(a, vNeg(b));
function vMul(a, b){
  let out = { t:{}, d:a.d * b.d };
  Object.keys(a.t).forEach(ma => Object.keys(b.t).forEach(mb => {
    const p = sqPart(+ma * +mb);
    out.t[p.m] = (out.t[p.m] || 0) + a.t[ma] * b.t[mb] * p.k;
  }));
  return vNorm(out);
}
const vDiv = (a, k) => vNorm({ t:Object.assign({}, a.t), d:a.d * k });
function vEq(a, b){
  a = vNorm(a); b = vNorm(b);
  if(a.d !== b.d) return false;
  const ka = Object.keys(a.t), kb = Object.keys(b.t);
  return ka.length === kb.length && ka.every(m => a.t[m] === b.t[m]);
}
const vSum = list => list.reduce((s, v) => vAdd(s, v), vZ());
/* a list of { c, m } (the engine's results) as a value */
const vRes = (res, d) => vDiv(vSum(res.map(g => vT(g.c, g.m))), d || 1);
const vVal = v => Object.keys(v.t).reduce((s, m) => s + v.t[m] * Math.sqrt(+m), 0) / v.d;
/* a value as maths: the whole number first, then the surds smallest first */
function vH(v){
  v = vNorm(v);
  const ks = Object.keys(v.t).map(Number).sort((a, b) => a - b);
  if(!ks.length) return "0";
  const top = ks.map((m, i) => surdH(v.t[m], m, i === 0)).join("");
  return v.d === 1 ? top : FR(ks.length > 1 && v.t[ks[0]] < 0 ? top : top, String(v.d));
}
/* text for keys: "3√2+1/2" style, only used to tell values apart */
const vKey = v => { v = vNorm(v); return Object.keys(v.t).sort().map(m => v.t[m] + "r" + m).join(",") + "/" + v.d; };

/* =====================================================================
   READING A TYPED ANSWER. The maths box gives text like "3√(5)+2" (a
   root is √ then its digits in brackets); √5 without brackets and r5 are
   read too. A term is a product of whole numbers and roots, so "√2√3"
   and "2×√3" are read, and flagged as not multiplied out.
   ===================================================================== */
const PARSE_MSG = { read:"Use numbers, √, + and −, like 3√2 + 1.", sign:"There's a sign with nothing after it.", root:"A √ needs a number under it.", zero:"The bottom can't be 0.", bot:"Write the bottom as one number (or one surd), like 2 or 3√2." };
function tokens(text){
  const s = String(text == null ? "" : text).replace(/[−–—]/g, "-").replace(/[*·x]/gi, "×").replace(/sqrt/gi, "√").replace(/\s+/g, "");
  const out = []; let i = 0;
  while(i < s.length){
    const ch = s[i];
    if(/[0-9]/.test(ch)){ let n = ""; while(i < s.length && /[0-9]/.test(s[i])) n += s[i++]; out.push({ k:"n", v:+n }); continue; }
    if(ch === "√" || ch === "r" || ch === "R"){
      i++; let n = "";
      if(s[i] === "("){ const j = s.indexOf(")", i); n = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); i = j < 0 ? s.length : j + 1; if(!/^[0-9]*$/.test(n)) return { err:"read" }; }
      else while(i < s.length && /[0-9]/.test(s[i])) n += s[i++];
      if(n === "") return { err:"root" };
      out.push({ k:"r", v:+n }); continue;
    }
    if(ch === "+" || ch === "-" || ch === "×"){ out.push({ k:ch }); i++; continue; }
    return { err:"read" };
  }
  return { toks:out };
}
/* a sum of terms: [{ s, c, r, n (numbers multiplied), nr (roots multiplied) }] */
function readSum(text){
  const T = tokens(text); if(T.err) return T;
  const toks = T.toks; if(!toks.length) return { err:"empty" };
  const terms = []; let i = 0, sign = 1, first = true;
  while(i < toks.length){
    if(toks[i].k === "+" || toks[i].k === "-"){
      sign = toks[i].k === "-" ? -1 : 1; i++;
      if(i >= toks.length || toks[i].k === "+" || toks[i].k === "-") return { err:"sign" };
    } else if(!first) return { err:"read" };
    let c = 1, r = 1, nn = 0, nr = 0, any = false;
    while(i < toks.length && (toks[i].k === "n" || toks[i].k === "r" || toks[i].k === "×")){
      const tk = toks[i];
      if(tk.k === "×"){ if(!any || i + 1 >= toks.length || (toks[i + 1].k !== "n" && toks[i + 1].k !== "r")) return { err:"read" }; i++; continue; }
      if(tk.k === "n"){ if(nn && toks[i - 1] && toks[i - 1].k === "n") return { err:"read" }; c *= tk.v; nn++; }
      else { r *= tk.v; nr++; }
      any = true; i++;
    }
    if(!any) return { err:"read" };
    terms.push({ s:sign, c, r, nn, nr });
    sign = 1; first = false;
  }
  return { terms };
}
const termV = t => t.r === 0 ? vZ() : vT(t.s * t.c, t.r);
/* the whole answer: the top and (maybe) the bottom of a fraction */
function readAns(top, bot){
  let T = String(top == null ? "" : top), B = String(bot == null ? "" : bot);
  if(empty(B) && T.includes("/")){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(empty(T)) return { err:"empty" };
  const A = readSum(T); if(A.err) return A;
  let v = vSum(A.terms.map(termV)), bt = null, rootBot = false;
  if(!empty(B)){
    const Bs = readSum(B); if(Bs.err) return Bs;
    if(Bs.terms.length !== 1) return { err:"bot" };
    bt = Bs.terms[0];
    if(bt.c === 0 || bt.r === 0) return { err:"zero" };
    if(bt.r > 1 && !isSquare(bt.r)){ rootBot = true; v = vDiv(vMul(v, vT(1, bt.r)), bt.s * bt.c * bt.r); }
    else v = vDiv(v, bt.s * bt.c * Math.round(Math.sqrt(bt.r)));
  }
  /* how it is written (for the nudges) */
  const ts = A.terms, ms = ts.map(t => t.r === 0 ? 0 : sqPart(t.r).m);
  const info = {
    unsimp:ts.filter(t => t.r > 1 && !isSquare(t.r) && sqPart(t.r).k > 1).map(t => t.r),
    wholeRoot:ts.filter(t => t.r > 1 && isSquare(t.r) || t.r === 0).map(t => t.r),
    prod:ts.some(t => t.nn > 1 || t.nr > 1),
    dup:new Set(ms).size < ms.length,
    rootBot,
    botWhole:bt && !rootBot ? bt.c * Math.round(Math.sqrt(bt.r)) : 0,
    one:ts.length === 1 && !bt ? ts[0] : null
  };
  if(bt && !rootBot && !info.unsimp.length && !info.prod){
    let g = Math.abs(info.botWhole); ts.forEach(t => { g = gcd(g, t.c * sqPart(t.r).k); });
    info.fracSimp = g > 1 ? g : 0;
  }
  return { v, info, terms:ts, bot:bt };
}

/* =====================================================================
   THE MATHS BOX — an equation editor for a surd, like the one in Google
   Docs: √ (or r) starts a square root, the digits go under it, → (or any
   sign) comes back out. What is typed is a list of characters, each on
   the line (g = 0) or under root number g. s.vals holds it as text
   ("3√(5)+2"), which readAns reads. A transparent <input> on top of the
   box takes the keys (and the phone's keyboard); the box draws the maths.
   ===================================================================== */
function seqOf(text){
  const s = String(text == null ? "" : text), out = [];
  let i = 0, gid = 0;
  while(i < s.length){
    const ch = s[i];
    if(ch === "√"){
      i++; gid++; let run = "";
      if(s[i] === "("){ const j = s.indexOf(")", i); run = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); i = j < 0 ? s.length : j + 1; }
      else while(i < s.length && /[0-9]/.test(s[i])) run += s[i++];
      [...run].forEach(c => out.push({ c, g:gid }));
      continue;
    }
    if(/\s/.test(ch)){ i++; continue; }
    out.push({ c:ch === "−" ? "-" : ch, g:0 }); i++;
  }
  return out;
}
function textOf(seq){
  let t = "", i = 0;
  while(i < seq.length){
    if(seq[i].g){ const g = seq[i].g; let run = ""; while(i < seq.length && seq[i].g === g) run += seq[i++].c; t += "√(" + run + ")"; }
    else t += seq[i++].c;
  }
  return t;
}
const RSV = `<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg>`;
function meChar(ch, i){
  const c = ch.c;
  if(c === "-") return `<span class="mc op" data-i="${i}">−</span>`;
  if(c === "+") return `<span class="mc op" data-i="${i}">+</span>`;
  if(c === "×" || c === "*") return `<span class="mc op" data-i="${i}">×</span>`;
  return `<span class="mc" data-i="${i}">${esc(c)}</span>`;
}
/* the maths, with the caret at (pos, g) when caret is true */
function meView(seq, pos, g, caret){
  const C = caret ? `<span class="meCar"></span>` : "";
  const emptyRoot = caret && g && !seq.some(ch => ch.g === g);
  const radOpen = `<span class="rad meR">${RSV}<span class="rx">`, radEnd = `</span></span>`;
  let h = "", i = 0;
  while(i <= seq.length){
    if(i === pos && emptyRoot) h += `<span class="rad meR emp">${RSV}<span class="rx">${C}</span></span>`;
    else if(i === pos && !g) h += C;
    if(i === seq.length) break;
    if(seq[i].g){
      const rg = seq[i].g; let run = radOpen;
      while(i < seq.length && seq[i].g === rg){ if(i === pos && g === rg) run += C; run += meChar(seq[i], i); i++; }
      if(i === pos && g === rg) run += C;
      h += run + radEnd;
      if(i === seq.length){ if(i === pos && !g) h += C; break; }
      continue;
    }
    h += meChar(seq[i], i); i++;
  }
  return h;
}
const ME = new WeakMap();         /* the hidden input → its box */
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, g:0, all:false };
  st.pos = st.seq.length;
  let gMax = st.seq.reduce((a, c) => Math.max(a, c.g), 0);
  const focused = () => document.activeElement === inp;
  function draw(){
    view.innerHTML = meView(st.seq, st.pos, st.g, focused());
    box.classList.toggle("all", st.all);
    box.classList.toggle("isEmpty", !st.seq.length && !(focused() && st.g));
  }
  function commit(){
    s.vals[v] = textOf(st.seq);
    box.classList.remove("right", "wrong");
    draw();
    const line = box.closest(".eqLine");
    if(line && line.scrollWidth > line.clientWidth + 1) fitEqs();
  }
  const inRun = i => !!(st.g && st.seq[i] && st.seq[i].g === st.g);
  const toRunEnd = () => { while(inRun(st.pos)) st.pos++; };
  function clearAll(){ st.seq = []; st.pos = 0; st.g = 0; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "√" || c === "r" || c === "R" || c === "s" || c === "S" || c === "\\"){
      if(st.g) toRunEnd();
      st.g = ++gMax; return;
    }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "*" || c === "·" || c === "x" || c === "X") c = "×";
    if(!/[0-9+\-×\/]/.test(c)) return;          /* nothing else belongs in a surd */
    if(st.g && !/[0-9]/.test(c)){ toRunEnd(); st.g = 0; }   /* under a root only digits: a sign comes back out */
    st.seq.splice(st.pos, 0, { c, g:st.g }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.g && !(st.seq[st.pos - 1] && st.seq[st.pos - 1].g === st.g)){ st.g = 0; return; }   /* at the start of the root: out (an empty root goes) */
    if(st.pos === 0) return;
    st.seq.splice(st.pos - 1, 1); st.pos--;
  }
  function del(){
    if(st.all){ clearAll(); return; }
    if(st.pos >= st.seq.length) return;
    st.seq.splice(st.pos, 1);
  }
  function move(d){
    st.all = false;
    if(d > 0){
      if(st.pos >= st.seq.length){ st.g = 0; return; }
      const nx = st.seq[st.pos];
      if(nx.g === st.g){ st.pos++; return; }
      if(st.g){ st.g = 0; return; }                /* out of the root, just after it */
      st.g = nx.g; return;                          /* into the root, at its start */
    }
    if(st.pos <= 0){ st.g = 0; return; }
    const pv = st.seq[st.pos - 1];
    if(pv.g === st.g){ st.pos--; return; }
    if(st.g){ st.g = 0; return; }                  /* out of the root, just before it */
    st.g = pv.g;                                    /* into the root, at its end */
  }
  const api = { insert, move:d => { move(d); draw(); }, back:() => { back(); commit(); },
    focus:() => inp.focus({ preventScroll:true }), get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, 0, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;                      /* the card's own Enter handler checks */
    if((e.metaKey || e.ctrlKey) && (k === "a" || k === "A")){ e.preventDefault(); st.all = !!st.seq.length; draw(); return; }
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    const nav = { ArrowLeft:() => move(-1), ArrowRight:() => move(1), ArrowDown:() => { if(st.g){ toRunEnd(); st.g = 0; } }, ArrowUp:() => {},
      Home:() => { st.pos = 0; st.g = 0; st.all = false; }, End:() => { st.pos = st.seq.length; st.g = 0; st.all = false; } }[k];
    if(nav){ e.preventDefault(); nav(); draw(); return; }
    if(k === "Backspace"){ e.preventDefault(); back(); commit(); return; }
    if(k === "Delete"){ e.preventDefault(); del(); commit(); return; }
  });
  inp.addEventListener("beforeinput", e => {
    const t = e.inputType || "";
    if(t === "insertCompositionText") return;
    if(t.startsWith("delete")){ if(e.cancelable) e.preventDefault(); if(t.includes("Forward")) del(); else back(); commit(); return; }
    if(t.startsWith("insert") && e.data != null){ if(e.cancelable){ e.preventDefault(); insert(e.data); } }
  });
  inp.addEventListener("input", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("compositionend", () => { if(inp.value){ const x = inp.value; inp.value = ""; insert(x); } });
  inp.addEventListener("focus", draw);
  inp.addEventListener("blur", () => { st.all = false; if(st.g && !st.seq.some(ch => ch.g === st.g)) st.g = 0; draw(); });
  inp.addEventListener("click", e => {
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.g = 0; draw(); return; }
    let best = null;
    chars.forEach(sp => {
      const r = sp.getBoundingClientRect(), i = +sp.dataset.i;
      const dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0;
      const dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
      const d = dx * dx + dy * dy * .5;
      if(!best || d < best.d - .01) best = { d, i, after:e.clientX > r.left + r.width / 2 };
    });
    const ch = st.seq[best.i];
    st.pos = best.i + (best.after ? 1 : 0); st.g = ch.g;
    draw();
  });
  draw();
  return api;
}
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ROOT_KEY = `<span class="rad kbR">${RSV}<span class="rx"><span class="kbBox"></span></span></span>`;
