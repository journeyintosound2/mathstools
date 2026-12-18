
/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "").replace(/^about/i, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes." };
/* a list of angles: "30, 150", "30° and 150°", "θ = 30°, 150°", "30 150" */
function readAngles(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/θ|x\s*=|=|°|deg(rees)?/gi, " ").replace(/\b(and|or)\b/gi, ",").replace(/[;]/g, ",");
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1").trim();
  if(!s) return { err:"empty" };
  const parts = s.split(/[,\s]+/).filter(Boolean), list = [];
  let dpMax = 0;
  for(const p of parts){
    if(!/^-?(\d+\.?\d*|\.\d+)$/.test(p)) return { err:"angs" };
    list.push(parseFloat(p.startsWith(".") ? "0" + p : p)); dpMax = Math.max(dpMax, dpOfStr(p));
  }
  return { list, dpMax };
}

/* =====================================================================
   READING A TYPED EXACT VALUE (the Surds family's way). The maths box
   gives text like "√(3)" (a root is √ then its digits in brackets); √3
   and r3 are read too. A term is a product of whole numbers and roots.
   The value is worked out exactly enough to compare (to 1e-9), and the
   way it is written is kept for the nudges: a decimal, a root that
   simplifies (√12), a fraction that simplifies (2/4), a whole number
   under a root (√4).
   ===================================================================== */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
const isSquare = n => n >= 0 && Number.isInteger(Math.sqrt(n));
function sqPart(n){ let k = 1, m = n; for(let p = 2; p * p <= m; p++){ while(m % (p * p) === 0){ m /= p * p; k *= p; } } return { k, m }; }
const EX_MSG = { read:"Use numbers, √ and a minus sign, like √3 or 1 over √2.", sign:"There's a sign with nothing after it.", root:"A √ needs a number under it.", zero:"The bottom can't be 0.", bot:"Write the bottom as one number (or one root), like 2 or √3." };
function tokens(text){
  const s = String(text == null ? "" : text).replace(CLEAN_MINUS, "-").replace(/[*·x]/gi, "×").replace(/sqrt/gi, "√").replace(/\s+/g, "");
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
/* a sum of terms: [{ s, c, r, nn (numbers multiplied), nr (roots multiplied) }] */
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
const termX = t => t.s * t.c * Math.sqrt(t.r);
/* the whole answer: the top and (maybe) the bottom; und: the "undefined" key */
function readExact(top, bot, und){
  if(und) return { und:true };
  let T = String(top == null ? "" : top), B = String(bot == null ? "" : bot);
  if(empty(B) && T.includes("/")){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(empty(T)) return { err:"empty" };
  /* a decimal: worked out so the nudge can say so */
  if(/\d?\.\d/.test(T + B)){
    const t = readNum(T.replace(/√\(?(\d+)\)?/g, (m, n) => String(Math.sqrt(+n)))), b = empty(B) ? { x:1 } : readNum(B.replace(/√\(?(\d+)\)?/g, (m, n) => String(Math.sqrt(+n))));
    if(t.err || b.err || !b.x) return { err:"read" };
    return { dec:true, x:t.x / b.x };
  }
  const A = readSum(T); if(A.err) return A;
  let x = A.terms.reduce((s, t) => s + termX(t), 0), bt = null;
  if(!empty(B)){
    const Bs = readSum(B); if(Bs.err) return Bs.err === "empty" ? { err:"read" } : Bs;
    if(Bs.terms.length !== 1) return { err:"bot" };
    bt = Bs.terms[0];
    if(bt.c === 0 || bt.r === 0) return { err:"zero" };
    x /= termX(bt);
  }
  const ts = A.terms.concat(bt ? [bt] : []);
  const info = {
    unsimp:ts.filter(t => t.r > 1 && !isSquare(t.r) && sqPart(t.r).k > 1).map(t => t.r),
    wholeRoot:ts.filter(t => t.r > 1 && isSquare(t.r)).map(t => t.r),
    prod:ts.some(t => t.nn > 1 || t.nr > 1),
    terms:A.terms.length
  };
  /* a fraction that simplifies: a whole number divides every coefficient, top and bottom */
  if(bt && A.terms.length === 1 && !info.unsimp.length && !info.prod){
    const g = gcd(A.terms[0].c, bt.c); info.fracSimp = g > 1 ? g : 0;
    /* √3/√3, 2√2/√2 … the same root top and bottom */
    if(A.terms[0].r > 1 && A.terms[0].r === bt.r) info.sameRoot = true;
  }
  return { x, info };
}

/* =====================================================================
   THE MATHS BOX — an equation editor for a root, like the one in Google
   Docs (copied from the Surds quizzes): √ (or r) starts a square root,
   the digits go under it, → (or any sign) comes back out. s.vals holds
   it as text ("√(3)"), which readExact reads. A transparent <input> on
   top of the box takes the keys (and the phone's keyboard); the box
   draws the maths.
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
const ME = new WeakMap();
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
    if(s.und){ s.und = false; const u = $("qCard").querySelector("[data-und]"); if(u) u.classList.remove("on"); $("qCard").querySelectorAll(".exsIn").forEach(x => x.classList.remove("isUnd")); }
    box.classList.remove("right", "wrong");
    draw();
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
    if(!/[0-9+\-×\/.]/.test(c)) return;
    if(st.g && !/[0-9]/.test(c)){ toRunEnd(); st.g = 0; }
    st.seq.splice(st.pos, 0, { c, g:st.g }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.g && !(st.seq[st.pos - 1] && st.seq[st.pos - 1].g === st.g)){ st.g = 0; return; }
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
      if(st.g){ st.g = 0; return; }
      st.g = nx.g; return;
    }
    if(st.pos <= 0){ st.g = 0; return; }
    const pv = st.seq[st.pos - 1];
    if(pv.g === st.g){ st.pos--; return; }
    if(st.g){ st.g = 0; return; }
    st.g = pv.g;
  }
  const api = { insert, move:d => { move(d); draw(); }, back:() => { back(); commit(); }, clear:() => { clearAll(); s.vals[v] = ""; draw(); },
    focus:() => inp.focus({ preventScroll:true }), get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, 0, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;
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
