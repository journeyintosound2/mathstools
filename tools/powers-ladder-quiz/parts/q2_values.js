

/* =====================================================================
   EXACT VALUES
   A value is a fraction p/q of BigInts (q > 0). A power or a root is the
   primes it is made of, each to a fractional index (a "prime map"), so
   8^(2/3), 2² and ∛64 are the same thing, and 1/8 is 2⁻³.
   ===================================================================== */
const rv = (p, q) => { p = BigInt(p); q = BigInt(q == null ? 1 : q); if(q < 0n){ p = -p; q = -q; } const g = gcdB(p, q) || 1n; return { p:p / g, q:q / g }; };
const rvEq = (a, b) => !!a && !!b && a.p * b.q === b.p * a.q;
const rvNum = r => Number(r.p) / Number(r.q);
const rvH = r => (r.p < 0n ? "−" : "") + (r.q === 1n ? thou(r.p < 0n ? -r.p : r.p) : hf(thou(r.p < 0n ? -r.p : r.p), thou(r.q), "sm"));
const rvS = r => (r.p < 0n ? "−" : "") + String(r.p < 0n ? -r.p : r.p) + (r.q === 1n ? "" : "/" + r.q);
/* a value as a decimal when it ends (base 10 questions), else null */
const rvDec = r => r.p < 0n ? (decOf({ p:-r.p, q:r.q }) ? "−" + decOf({ p:-r.p, q:r.q }) : null) : decOf(r);

const fr = (a, b) => { const g = gcd(a, b) || 1; let n = a / g, d = b / g; if(d < 0){ n = -n; d = -d; } return [n, d]; };
function pmOfInt(n){ const o = {}; if(n > 1) primesOf(n).forEach(p => { o[p] = (o[p] || 0) + 1; }); return o; }
function pmPow(n, e){
  const b = pmOfInt(n), o = {};
  for(const p in b){ const v = fr(b[p] * e[0], e[1]); if(v[0]) o[p] = v; }
  return o;
}
function pmMul(a, b){
  const o = {};
  new Set([...Object.keys(a), ...Object.keys(b)]).forEach(p => { const x = a[p] || [0, 1], y = b[p] || [0, 1]; const v = fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]); if(v[0]) o[p] = v; });
  return o;
}
const pmOfRat = r => pmMul(pmPow(Number(r.p), [1, 1]), pmPow(Number(r.q), [-1, 1]));
const pmKey = m => Object.keys(m).map(Number).sort((a, b) => a - b).map(p => p + ":" + m[p][0] + "/" + m[p][1]).join("|");
const pmEq = (a, b) => pmKey(a) === pmKey(b);
/* the value of a prime map, when it is a fraction (every index whole) */
function pmRat(m){
  let p = 1n, q = 1n;
  for(const k in m){ const [n, d] = m[k]; if(d !== 1) return null; if(n > 0) p *= BigInt(k) ** BigInt(n); else q *= BigInt(k) ** BigInt(-n); }
  return { p, q };
}
const pmNum = m => Object.keys(m).reduce((v, k) => v * Math.pow(+k, m[k][0] / m[k][1]), 1);

/* ---------------- reading what is typed ---------------- */
const MINUS = /[−–—]/g;
const clean = raw => String(raw == null ? "" : raw).replace(MINUS, "-").replace(/\s+/g, "");
function readInt(raw){ const s = clean(raw); return /^-?\d+$/.test(s) ? parseInt(s, 10) : null; }
/* a whole number or a decimal, exactly */
function readDec(raw){
  const s = clean(raw);
  const m = s.match(/^(-?)(\d*)(?:\.(\d+))?$/);
  if(!m || (!m[2] && !m[3])) return null;
  const k = (m[3] || "").length, digits = BigInt((m[2] || "0") + (m[3] || ""));
  return rv((m[1] ? -1n : 1n) * digits, 10n ** BigInt(k));
}
/* a value: a top box over a bottom box (an empty bottom is 1); a / in the top box splits it */
function readVal(rawT, rawB){
  let T = clean(rawT), B = clean(rawB);
  if(T.includes("/") && !B){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(!T) return { err:B ? "top" : "empty" };
  const t = readDec(T); if(!t) return { err:"num" };
  if(!B){ return { v:t, dec:/\./.test(T), frac:false, lowest:true }; }
  const b = readDec(B); if(!b) return { err:"num" };
  if(b.p === 0n) return { err:"zero" };
  if(/\./.test(T) || /\./.test(B)) return { err:"decfrac" };
  const tn = BigInt(T), bn = BigInt(B);
  return { v:rv(tn, bn), dec:false, frac:true, lowest:gcdB(tn, bn) === 1n && bn > 0n, botNeg:bn < 0n, one:bn === 1n };
}
/* an index that is a fraction: two small boxes (an empty bottom is a whole number) */
function readFid(rawT, rawB){
  let T = clean(rawT), B = clean(rawB);
  if(T.includes("/") && !B){ const k = T.indexOf("/"); B = T.slice(k + 1); T = T.slice(0, k); }
  if(!T) return { err:B ? "top" : "empty" };
  const t = readInt(T); if(t == null) return { err:"whole" };
  if(!B) return { e:[t, 1], lowest:true, whole:true };
  const b = readInt(B); if(b == null) return { err:"whole" };
  if(b === 0) return { err:"zero" };
  return { e:fr(t, b), lowest:gcd(t, b) === 1 && b > 0, whole:false, botNeg:b < 0 };
}
/* a root: a small box for its index (empty is a square root) and one under it */
function readRt(rawI, rawN){
  const I = clean(rawI), N = clean(rawN);
  if(!N) return { err:I ? "under" : "empty" };
  const n = I ? readInt(I) : 2, x = readInt(N);
  if(n == null || x == null) return { err:"whole" };
  if(n < 2) return { err:"ridx" };
  if(x < 0) return { err:"negroot" };
  return { n, N:x };
}
/* a power typed in the maths box: 8^(2/3), 2^(-5), 10^(-3) */
function readPw(raw){
  const s = clean(raw).replace(/\^\(([^)]*)\)/g, "^$1");
  if(!s) return { err:"empty" };
  const m = s.match(/^(\d+)\^(-?\d+)(?:\/(\d+))?$/);
  if(!m){
    if(/^\d+$/.test(s)) return { err:"nopow" };
    if(s.includes("/") && !s.includes("^")) return { err:"nopowf" };
    if(/^\(?1\/|^1÷/.test(s)) return { err:"one" };
    return { err:"read" };
  }
  const b = +m[1], d = m[3] ? +m[3] : 1;
  if(b < 2) return { err:"base" };
  if(!d) return { err:"zero" };
  return { b, e:fr(+m[2], d), lowest:gcd(+m[2], d) === 1, whole:d === 1 || +m[2] % d === 0 };
}
const PARSE_MSG = {
  empty:"Type your answer first.", top:"Fill in the top too.", num:"Type a whole number or a decimal in each box.", zero:"The bottom can't be 0.",
  decfrac:"Use whole numbers in a fraction (or type a decimal in the top box, with the bottom empty).", whole:"Type a whole number in each box.",
  under:"Fill in the number under the root.", ridx:"The small number on the root is 2 or more (leave it empty for a square root).",
  negroot:"No square or cube of a whole number is negative here: check the number under the root.",
  nopow:"Write it as a power: the base, then ^ to go up into the index.", nopowf:"Write it as one power, not a fraction: the base, then ^ and the index.",
  one:"Write it as one power, with no 1/… in front: a negative index puts it underneath.", read:"Write it as one power, like 2 ^ −5 or 8 ^ 2/3: the base, then ^ and the index.",
  base:"A power needs a base of 2 or more."
};

/* ---------------- maths in the card ---------------- */
const EQ = `<span class="eqS">=</span>`;
const M = h => `<span class="nw">${h}</span>`;
const QX = h => `<span class="qx">${h}</span>`;
const PWQ = (b, n) => M(powH(b, n, true));                 /* 2⁻³ */
const PFQ = (b, m, n) => M(pow4H(b, m, n));                 /* 8 to the power ⅔ */
const RTQ = (x, n) => M(RADH(thou(x), n));                  /* ∛25 */
const FRQ = (a, b) => M(hf(String(a), String(b), "sm"));
const PW_ICON = `<svg class="kbI" viewBox="0 0 26 22" aria-hidden="true"><rect x="2" y="8" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="2" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/></svg>`;
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FR_ICON = `<svg class="kbI" viewBox="0 0 22 24" aria-hidden="true"><rect x="5" y="1.5" width="12" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/><path d="M3 12h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="5" y="14.5" width="12" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/></svg>`;

/* =====================================================================
   THE MATHS BOX (a power typed: ^ goes up into the index, → comes back
   down; in the index a − may start it and a / makes it a fraction)
   ===================================================================== */
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function seqOf(text){
  const s = String(text == null ? "" : text), out = [];
  let i = 0;
  while(i < s.length){
    const c0 = s[i];
    if(c0 === "^"){
      i++;
      if(s[i] === "("){ const j = s.indexOf(")", i), run = j < 0 ? s.slice(i + 1) : s.slice(i + 1, j); [...run].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); i = j < 0 ? s.length : j + 1; }
      else { const st = i; if(s[i] === "-" || s[i] === "−") i++; while(i < s.length && /[0-9/]/.test(s[i])) i++; [...s.slice(st, i)].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); }
      continue;
    }
    if(c0 === "⁻" || SUPS.includes(c0)){ out.push({ c:c0 === "⁻" ? "-" : String(SUPS.indexOf(c0)), up:true }); i++; continue; }
    if(/\s/.test(c0)){ i++; continue; }
    out.push({ c:c0, up:false }); i++;
  }
  return out;
}
function textOf(seq){
  let t = "", i = 0;
  while(i < seq.length){
    if(seq[i].up){ let run = ""; while(i < seq.length && seq[i].up) run += seq[i++].c; t += "^(" + run + ")"; }
    else t += seq[i++].c;
  }
  return t;
}
function meChar(c1, i){
  const c = c1.c;
  if(c === "-" || c === "−") return `<span class="mc" data-i="${i}">−</span>`;
  if(c === "/") return `<span class="mc sl" data-i="${i}">/</span>`;
  return `<span class="mc" data-i="${i}">${esc(c)}</span>`;
}
function meView(seq, pos, up, caret){
  const C = caret ? `<span class="meCar"></span>` : "";
  const emptyUp = caret && up && !(seq[pos] && seq[pos].up) && !(seq[pos - 1] && seq[pos - 1].up);
  let h = "", i = 0;
  while(i <= seq.length){
    if(i === pos && !up) h += C;
    if(i === pos && emptyUp) h += `<sup class="meS emp">${C}</sup>`;
    if(i === seq.length) break;
    if(seq[i].up){
      let run = `<sup class="meS">`;
      while(i < seq.length && seq[i].up){ if(i === pos && up) run += C; run += meChar(seq[i], i); i++; }
      if(i === pos && up) run += C;
      h += run + `</sup>`;
      if(i === seq.length){ if(i === pos && !up) h += C; break; }
      continue;
    }
    h += meChar(seq[i], i); i++;
  }
  return h;
}
const ME = new WeakMap();         /* the hidden input → its box */
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, up:false, all:false };
  st.pos = st.seq.length;
  const focused = () => document.activeElement === inp;
  function draw(){
    view.innerHTML = meView(st.seq, st.pos, st.up, focused());
    box.classList.toggle("all", st.all);
    box.classList.toggle("isEmpty", !st.seq.length);
  }
  function commit(){
    s.vals[v] = textOf(st.seq);
    box.classList.remove("right", "wrong");
    draw();
    preview();
  }
  const isUp = i => !!(st.seq[i] && st.seq[i].up);
  function clearAll(){ st.seq = []; st.pos = 0; st.up = false; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "^"){ if(st.pos > 0 && !st.up) st.up = true; return; }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "÷") c = "/";
    if(SUPS.includes(c) || c === "⁻"){ st.seq.splice(st.pos, 0, { c:c === "⁻" ? "-" : String(SUPS.indexOf(c)), up:true }); st.pos++; st.up = false; return; }
    if(st.up){
      const runStart = !isUp(st.pos - 1);
      const okUp = /[0-9]/.test(c) || (c === "-" && runStart) || (c === "/" && !runStart);
      if(!okUp){ while(isUp(st.pos)) st.pos++; st.up = false; }       /* an index is a number or a fraction: anything else comes back down */
    }
    st.seq.splice(st.pos, 0, { c, up:st.up }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.up && !isUp(st.pos - 1)){ st.up = false; return; }        /* at the start of the index: come back down */
    if(st.pos === 0) return;
    st.seq.splice(st.pos - 1, 1); st.pos--;
    if(st.up && !isUp(st.pos - 1) && !isUp(st.pos)) st.up = !!st.pos;
  }
  function del(){ if(st.all){ clearAll(); return; } if(st.pos >= st.seq.length) return; if(!st.up && isUp(st.pos)) st.up = true; st.seq.splice(st.pos, 1); }
  function move(d){
    st.all = false;
    if(d > 0){ if(st.pos >= st.seq.length){ st.up = false; return; } const nx = st.seq[st.pos]; if(nx.up === st.up){ st.pos++; return; } st.up = nx.up; }
    else { if(st.pos <= 0){ st.up = false; return; } const pv = st.seq[st.pos - 1]; if(pv.up === st.up){ st.pos--; return; } st.up = pv.up; }
  }
  function upDown(goUp){ st.all = false; if(goUp){ if(st.pos > 0 && !st.up) st.up = true; return; } if(st.up){ while(isUp(st.pos)) st.pos++; st.up = false; } }
  const api = { insert, move:d => { move(d); draw(); }, upDown:g => { upDown(g); draw(); }, back:() => { back(); commit(); },
    focus:() => inp.focus({ preventScroll:true }), get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, false, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;                      /* the card's own Enter handler checks */
    if((e.metaKey || e.ctrlKey) && (k === "a" || k === "A")){ e.preventDefault(); st.all = !!st.seq.length; draw(); return; }
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    const nav = { ArrowLeft:() => move(-1), ArrowRight:() => move(1), ArrowUp:() => upDown(true), ArrowDown:() => upDown(false),
      Home:() => { st.pos = 0; st.up = false; st.all = false; }, End:() => { st.pos = st.seq.length; st.up = false; st.all = false; } }[k];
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
  inp.addEventListener("blur", () => { st.all = false; draw(); });
  inp.addEventListener("click", e => {             /* put the caret where the box was clicked */
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.up = false; draw(); return; }
    let best = null;
    chars.forEach(sp => {
      const r = sp.getBoundingClientRect(), i = +sp.dataset.i;
      const dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0;
      const dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
      const d = dx * dx + dy * dy * .5;
      if(!best || d < best.d - .01) best = { d, i, after:e.clientX > r.left + r.width / 2 };
    });
    st.pos = best.i + (best.after ? 1 : 0); st.up = st.seq[best.i].up;
    draw();
  });
  draw();
  return api;
}
