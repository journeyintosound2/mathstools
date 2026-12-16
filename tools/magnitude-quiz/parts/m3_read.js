
/* =====================================================================
   EXACT NUMBERS — the tools' own decimals (value = s × d × 10^e), taken
   from one engine; all three carry the same maths section.
   ===================================================================== */
const X = ENG.err;
const { mkD, D, decStr, cmpD, sameD, lead, sigs, roundSig, pow10, mulD, divD, addD, subD, roundAt, truncAt, fixStr, isZ, toF, absD } = X;
const NB = " ";
const dS = x => decStr(x);                       /* grouped with thin spaces, real minus */
const dP = x => decStr(x, false);                /* plain */
/* how many decimal places a written number has (0.10 → 2) */
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const CLEAN_MINUS = /[−–—]/g;
/* a number typed in a box: spaces and thin spaces between digit groups, a comma for thousands, an ≈ in front and a unit after are all fine */
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d*\.?\d+[eE]-?\d+$/.test(s)) return { err:"enote" };
  if(/[×x*]10\^/.test(s) || /10\^/.test(s)) return { err:"sciNum" };
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  const body = s.replace(/^-/, "").replace(/^0+(?=\d)/, "");
  return { x:D(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(body), str:s, unit };
}
/* scientific notation typed in the maths box: 4.5 × 10^(6), 3.2×10^(−4), or 10^(5) on its own */
function readSci(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/[xX*·]/g, "×");
  if(!s) return { err:"empty" };
  if(/^-?\d*\.?\d+[eE]-?\d+$/.test(s)) return { err:"enote" };
  let m = s.match(/^(-?\d*\.?\d+)×10\^\(?(-?\d+)\)?$/);
  if(!m){ const m2 = s.match(/^10\^\(?(-?\d+)\)?$/); if(m2) m = [s, "1", m2[1]]; }
  if(!m){
    if(/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"plain", x:D(s.replace(/\.$/, "")) };
    if(/×10$/.test(s) || /×10\^\(?\)?$/.test(s)) return { err:"nopow" };
    if(/\^/.test(s) && !/×10\^/.test(s)) return { err:"base" };
    return { err:"read" };
  }
  const f = D(m[1].replace(/^\./, "0.").replace(/^-\./, "-0.")), p = parseInt(m[2], 10);
  if(Math.abs(p) > 99) return { err:"read" };
  return { f, p, x:pow10(f, p), fStr:m[1], ok110:!isZ(f) && lead(f) === 0 };
}
const PARSE_MSG = {
  empty:"Type your answer first.", num:"Type a number, like 0.25 or 4500.", enote:"That is how a calculator writes it. Write it with × 10 and a power, like 3.2 × 10⁻⁴.",
  sciNum:"This answer is a number written out in full (a decimal), not in scientific notation.", read:"Write it like 4.5 × 10⁶: the front number, × 10, then ^ to go up into the power.",
  nopow:"Put the power on the 10: press ^ (or the power key), then type the power.", base:"In scientific notation the base is always 10: front number × 10 ^ power.",
  two:"Fill in both boxes."
};

/* =====================================================================
   MATHS IN THE CARD
   ===================================================================== */
const M = h => `<span class="nw">${h}</span>`;
const SUP = n => { const s = String(n).replace("-", "−"); return `<span class="sp">${s}</span>`; };
const P10H = p => M(`10${SUP(p)}`);
const SCIH = (f, p) => M(`${typeof f === "string" ? f : dS(f)} × 10${SUP(p)}`);
const sciOfD = x => { const p = lead(x); return { f:pow10(x, -p), p }; };
const SCIX = x => { const o = sciOfD(x); return SCIH(o.f, o.p); };
const NUMH = x => M(typeof x === "string" ? x : dS(x));
const CALCH = s => `<span class="calcD">${s}</span>`;
const calcOf = x => { const o = sciOfD(x); return dP(o.f) + "E" + (o.p < 0 ? "-" : "") + Math.abs(o.p); };

/* =====================================================================
   THE MATHS BOX (scientific notation typed: × 10, then ^ goes up into the
   power and → comes back down; only digits and a − at the start go up)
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
      else { const st = i; if(s[i] === "-" || s[i] === "−") i++; while(i < s.length && /[0-9]/.test(s[i])) i++; [...s.slice(st, i)].forEach(c => out.push({ c:c === "−" ? "-" : c, up:true })); }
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
  if(c === "×") return `<span class="mc tx" data-i="${i}">×</span>`;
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
const ME = new WeakMap();
function makeBox(inp, s){
  const box = inp.closest(".me"), view = box.querySelector(".meV"), v = +inp.dataset.v;
  const st = { seq:seqOf(s.vals[v]), pos:0, up:false, all:false };
  st.pos = st.seq.length;
  const focused = () => document.activeElement === inp;
  function draw(){ view.innerHTML = meView(st.seq, st.pos, st.up, focused()); box.classList.toggle("all", st.all); box.classList.toggle("isEmpty", !st.seq.length); }
  function commit(){ s.vals[v] = textOf(st.seq); box.classList.remove("right", "wrong"); draw(); preview(); }
  const isUp = i => !!(st.seq[i] && st.seq[i].up);
  function clearAll(){ st.seq = []; st.pos = 0; st.up = false; st.all = false; }
  function typeChar(c){
    if(st.all) clearAll();
    if(c === "^"){ if(st.pos > 0 && !st.up) st.up = true; return; }
    if(/\s/.test(c)) return;
    if(c === "−" || c === "–") c = "-";
    if(c === "x" || c === "X" || c === "*" || c === "·") c = "×";
    if(SUPS.includes(c) || c === "⁻"){ st.seq.splice(st.pos, 0, { c:c === "⁻" ? "-" : String(SUPS.indexOf(c)), up:true }); st.pos++; st.up = false; return; }
    if(st.up){
      const runStart = !isUp(st.pos - 1);
      const okUp = /[0-9]/.test(c) || (c === "-" && runStart);
      if(!okUp){ while(isUp(st.pos)) st.pos++; st.up = false; }
    }
    if(!st.up && !/[0-9.×\-eE]/.test(c)) return;
    st.seq.splice(st.pos, 0, { c, up:st.up }); st.pos++;
  }
  function insert(text){ for(const c of String(text)) typeChar(c); commit(); }
  function back(){
    if(st.all){ clearAll(); return; }
    if(st.up && !isUp(st.pos - 1)){ st.up = false; return; }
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
  const api = { insert, move:d => { move(d); draw(); }, back:() => { back(); commit(); }, focus:() => inp.focus({ preventScroll:true }),
    set:text => { st.seq = seqOf(text); st.pos = st.seq.length; st.up = false; commit(); }, get text(){ return textOf(st.seq); }, st, draw };
  ME.set(inp, api);
  if(inp.readOnly){ view.innerHTML = meView(st.seq, -1, false, false); box.classList.toggle("isEmpty", !st.seq.length); return api; }
  inp.addEventListener("keydown", e => {
    const k = e.key;
    if(k === "Enter") return;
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
  inp.addEventListener("focus", draw);
  inp.addEventListener("blur", () => { st.all = false; draw(); });
  inp.addEventListener("click", () => {
    st.all = false;
    const chars = [...view.querySelectorAll(".mc")];
    if(!chars.length){ st.pos = 0; st.up = false; draw(); return; }
    st.pos = st.seq.length; st.up = false; draw();
  });
  draw();
  return api;
}
const PW_ICON = `<svg class="kbI" viewBox="0 0 26 22" aria-hidden="true"><rect x="2" y="8" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="16" y="2" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.2 1.6"/></svg>`;
const ARROW_L = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW_R = `<svg class="kbI" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
