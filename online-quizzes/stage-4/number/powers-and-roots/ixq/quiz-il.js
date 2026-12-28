/* =====================================================================
   STAGE 4 INDICES — STUDENT QUIZZES (2026-12-29)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/indices-quiz/parts/*.js, what the papers of the equations
   family share (tools/equations-quiz/parts), the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), the maths box
   (tools/quiz-frame/mathbox) and the engines of the teaching tools What Is
   the Little Number Doing? (ENG.ln) and What Is It Made Of? (ENG.mo), cut
   and wrapped by engines.py. Fix an engine in its tool (or in
   tools/relate), then re-run tools/indices-quiz/build.py.

   Two pages, one engine (window.IXQ.scope): Powers and Index Notation (pw)
   and Divisibility and Prime Factors (pf). Each runs Sweet to Spicy, ten
   questions. Stage 4: MA4-IND-C-01.

   Some answers are MADE: a factor tree is built on the screen at Sweet and
   Mild, and from Medium the index form is typed. Any right answer is
   right: it is worked out, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, built
   or chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"pw", tool:"powers-and-index-notation-student-quiz", title:"Powers and Index Notation", short:"Powers", mastery:"powers-and-index-notation" }, window.IXQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const wordN = n => WORDS[n] || String(n);

/* @SHARED@ (the worksheets' banks start here) */
let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — mostly the model stops before the step that gives
   the answer. Where a picture would show it anyway, the question changes
   the picture while it is open (it.scn): skip: parts left off, by the
   start of their keys; say: a label's words changed.
   ===================================================================== */
function sceneFor(sp){
  const o = MQ && (MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  if(o.col) out = out.map(s => o.col[s.k] ? Object.assign({}, s, o.col[s.k]) : s);
  return out;
}
/* the tools' page has buttons, menus and boxes that aren't here: they get a stand-in that does nothing */
const STUB = (() => { const f = function(){ return P; }; const P = new Proxy(f, { get:(t, k) => k === Symbol.toPrimitive ? () => "" : k === "value" || k === "textContent" ? "" : k === "querySelectorAll" ? () => [] : P, set:() => true, apply:() => P }); return P; })();
/* what every teaching tool is told before one of its questions is loaded */
const SETQ = { what:false, tem:false, lev:"mix" };
/* =====================================================================
   THE MATHS BOX (tools/quiz-frame/mathbox): an equation typed as it is
   written. Fractions, square roots and powers are built in place, and the
   arrow keys go in and out of them. See the README in its folder.

   MMT_MATHBOX(input, { row, change, enter, eq, bad, letters, root, pow })
     input   the <input> inside .mbx (MMT_MATHBOX.html makes both)
     row     the row it starts with (kept by the page between paintings)
     change(row, text)  after every change · enter()  the Enter key
     eq()    an = typed: when given, it goes there and isn’t written here
     bad(c)  a key that doesn’t belong
     letters "x": the letters that can be typed · root, pow: are √ and
             powers there? · also: other marks, such as "π±"
   A row is a list: { c } one mark, { f:[top, bottom] }, { r:row }, { p:row }.
   ===================================================================== */
const MMT_MATHBOX = (() => {
  const OPS = "+−×÷=±", isOp = n => !!(n && n.c && (OPS.includes(n.c) || n.c === " or ")), isBox = n => !!(n && !n.c), slots = n => n.f ? n.f : n.r ? [n.r] : n.p ? [n.p] : [], clone = R => JSON.parse(JSON.stringify(R || []));
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const RSV = `<svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg>`;

  /* ---------- as text, for reading: 3x+2=14, (x+3)/2, (1/2)x, √(10), x^(2) ; ☐ is a place with nothing in it ---------- */
  function text(R){
    let s = ""; (R || []).forEach((n, i) => {
      if(n.c){ s += n.c === "−" ? "-" : n.c; return; }
      if(n.f){
        const T = text(n.f[0]) || "☐", B = text(n.f[1]) || "☐", t = /^[\d.]*[a-zA-Zπ☐]?$/.test(T) ? T : `(${T})`, b = /^([\d.]+|[a-zA-Zπ☐])$/.test(B) ? B : `(${B})`, prev = R[i - 1], next = R[i + 1];
        const mix = /(^|[^\d.a-zA-Zπ)])(\d+)$/.exec(s); if(mix && /^[\d]+$/.test(T) && /^\d+$/.test(B)){ s = s.slice(0, s.length - mix[2].length) + `(${mix[2]}+${T}/${B})`; return; }      // 2½ is 2 and a half
        const hug = n => n && (n.c ? !isOp(n) && n.c !== ")" && n.c !== "(" : !n.p), before = prev && (prev.c ? !isOp(prev) && prev.c !== "(" : true), after = next && (hug(next) || next.c === "(" || next.p);
        s += before || after ? `(${t}/${b})` : `${t}/${b}`; return;
      }
      if(n.r){ s += `√(${text(n.r) || "☐"})`; return; } s += `^(${text(n.p) || "☐"})`;
    }); return s;
  }
  /* a row from text such as "2x + 3 = 11", "x/3 + 4 = 9" or "2^(3)×5": as if it had been typed. A power comes back out by itself */
  function row(t, o){ const E = edit([], o || {}); for(const c of String(t).replace(/ or /g, "|").replace(/\^\((\d+)\)/g, "^$1")) E.type(c === "|" ? " or " : c); return E.R; }

  /* ---------- the caret, and what each key does. at: the way in, [[place, slot], …], and i the place in that row ---------- */
  function edit(R0, o){
    const E = { R:clone(R0), at:[], i:0, all:false, o:o || {} }; E.i = E.R.length;
    const rowAt = (p => p.reduce((R, [k, s]) => slots(R[k])[s], E.R)), cur = () => rowAt(E.at), par = () => rowAt(E.at.slice(0, -1)), box = () => { const [k, s] = E.at[E.at.length - 1]; return { n:par()[k], k, s }; };
    const out = after => { const { k } = box(); E.at = E.at.slice(0, -1); E.i = k + (after ? 1 : 0); }, into = (k, s, end) => { const n = cur()[k]; E.at = E.at.concat([[k, s]]); E.i = end ? slots(n)[s].length : 0; };
    const clear = () => { E.R = []; E.at = []; E.i = 0; E.all = false; }, put = n => { cur().splice(E.i, 0, n); E.i++; };
    /* what stands before a / : a number, a letter, 3x, a root, or a bracket (whose marks aren’t needed any more) */
    function before(){
      const R = cur(); let j = E.i; if(j && R[j - 1].c === ")"){ let d = 0, k = j - 1; for(; k >= 0; k--){ if(R[k].c === ")") d++; else if(R[k].c === "("){ d--; if(!d) break; } } if(k >= 0){ const g = R.slice(k + 1, j - 1); R.splice(k, j - k); E.i = k; return g; } return []; }
      while(j > 0 && !R[j - 1].sp && (isBox(R[j - 1]) ? !R[j - 1].f : /[\d.a-zA-Zπ]/.test(R[j - 1].c))) j--; const g = R.splice(j, E.i - j); E.i = j; return g;
    }
    E.type = c => {
      const L = E.o.letters == null ? "x" : E.o.letters; if(E.all) clear(); if(/^[\s\u2061\u00a0]$/.test(c)){ const p = cur()[E.i - 1]; if(p && /\d/.test(p.c || "")) p.sp = true; return true; }      // 2 1/2 is 2 and a half
      /* “or” can be typed: the o brings the word, and the r after it is part of it. “and”, or a comma, between two answers says or as well */
      const oT = E.oT; E.oT = false; if(E.o.or && !L.includes(c)){ if(/^[oa]$/i.test(c)){ E.oT = /o/i.test(c) ? "r" : "nd"; c = " or "; } else if(oT && oT.includes(c.toLowerCase())){ if(oT !== "r") E.oT = oT; return true; } else if(c === ",") c = " or "; }
      if(c === " or "){ const p = E.at.length ? E.R[E.at[0][0]] : cur()[E.i - 1]; if(!p || p.c === " or ") return true; }
      c = { "-":"−", "–":"−", "—":"−", "*":"×", "·":"×", "•":"×", ":":"÷", "[":"(", "]":")", "{":"(", "}":")", ",":"." }[c] || c; if(c === "✓") c = "√";
      if(c === "√" || c === "\\" || /^r$/i.test(c) && E.o.root && !/r/i.test(L)){ if(!E.o.root) return false; put({ r:[] }); into(E.i - 1, 0); return true; }
      if(c === "^" || c === "²" || c === "³"){ if(!E.o.pow) return false; const p = cur()[E.i - 1]; if(!p || isOp(p) || p.c === "(") return true; put({ p:c === "^" ? [] : [{ c:c === "²" ? "2" : "3" }] }); if(c === "^") into(E.i - 1, 0); return true; }
      if(c === "/"){ if(E.o.frac === false) return false; if(E.at.length && box().n.f && box().s === 0 && E.i === cur().length && E.i){ into2(); return true; } const top = before(); put({ f:[top, []] }); into(E.i - 1, top.length ? 1 : 0); return true; }
      if(/^x$/i.test(c) && (E.o.also || "").includes("×")) c = "×";
      if(c !== " or " && /[a-zA-Z]/.test(c)){ if(!L.includes(c)){ const z = [c.toLowerCase(), c.toUpperCase()].find(q => L.includes(q)); if(!z) return false; c = z; } } else if(!/[\d.()+−×÷=]/.test(c) && !(E.o.also || "").includes(c) && !(c === " or " && E.o.or)) return false;
      if(c === "=" && E.o.noEq) return false;
      /* a sign or a letter after the bottom of a fraction, a power or a root comes back out by itself */
      while(E.at.length){ const { n, s } = box(), has = cur().length > 0, sign = /[+−×÷=]|^ or $/.test(c), let_ = c !== " or " && /[a-zA-Z]/.test(c); if(!has) break; if(n.f ? s === 1 && (sign || let_ || c === "(" || c === ")") : n.p ? !/[\d.]/.test(c) : sign || let_ || c === "(" || c === ")"){ if(E.i < cur().length) break; out(true); continue; } if(c === "=" || c === " or "){ out(true); continue; } break; }
      if(E.at.length && box().n.p && !/[\d.]/.test(c)) return true; put({ c }); return true;
    };
    const into2 = () => { E.at = E.at.slice(0, -1).concat([[E.at[E.at.length - 1][0], 1]]); E.i = cur().length; };
    E.back = () => {
      if(E.all){ clear(); return; } const R = cur(); if(E.i > 0){ const n = R[E.i - 1]; if(!isBox(n)){ R.splice(E.i - 1, 1); E.i--; return; } const S = slots(n); if(S.every(z => !z.length)){ R.splice(E.i - 1, 1); E.i--; return; } into(E.i - 1, S.length - 1, true); return; }
      if(!E.at.length) return; const { n, k, s } = box(), P = par(); if(n.f && s === 1 && R.length){ E.at = E.at.slice(0, -1).concat([[k, 0]]); E.i = n.f[0].length; return; }
      if(n.f && s === 0 && n.f[1].length && R.length){ out(false); return; } const keep = n.f ? n.f[0].concat(n.f[1]) : R; E.at = E.at.slice(0, -1); P.splice(k, 1, ...keep); E.i = k + (n.f && s === 1 ? n.f[0].length : 0);
    };
    E.del = () => { if(E.all){ clear(); return; } const R = cur(); if(E.i < R.length){ const n = R[E.i]; if(!isBox(n) || slots(n).every(z => !z.length)) R.splice(E.i, 1); else into(E.i, 0); return; } if(E.at.length) out(true); };
    E.move = d => {
      E.all = false; const R = cur(); if(d > 0){ if(E.i < R.length){ if(isBox(R[E.i])) into(E.i, 0); else E.i++; return true; } if(!E.at.length) return false; const { n, k, s } = box(); if(s + 1 < slots(n).length){ E.at = E.at.slice(0, -1).concat([[k, s + 1]]); E.i = 0; } else out(true); return true; }
      if(E.i > 0){ const n = R[E.i - 1]; if(isBox(n)) into(E.i - 1, slots(n).length - 1, true); else E.i--; return true; } if(!E.at.length) return false; const { n, k, s } = box(); if(s > 0){ E.at = E.at.slice(0, -1).concat([[k, s - 1]]); E.i = slots(n)[s - 1].length; } else out(false); return true;
    };
    E.vert = up => { E.all = false; for(let j = E.at.length - 1; j >= 0; j--){ const P = rowAt(E.at.slice(0, j)), [k, s] = E.at[j], n = P[k]; if(n.f && s === (up ? 1 : 0)){ E.at = E.at.slice(0, j).concat([[k, up ? 0 : 1]]); E.i = Math.min(E.i, cur().length); return true; } if(n.p && !up){ E.at = E.at.slice(0, j); E.i = k + 1; return true; } } return false; };
    E.home = end => { E.all = false; E.at = []; E.i = end ? E.R.length : 0; };
    E.cur = cur; return E;
  }

  /* ---------- as it is written. E: with the caret of this editor ---------- */
  function view(R0, E, on){
    const map = []; const car = `<span class="mbCar"></span>`, here = p => on && E && !E.all && JSON.stringify(p) === JSON.stringify(E.at);
    function go(R, path){
      const me = here(path); let h = ""; if(!R.length && path.length){ map.push({ at:path, i:0, end:true }); return `<span class="mbHole" data-m="${map.length - 1}">${me ? car : ""}</span>`; }
      R.forEach((n, i) => {
        if(me && E.i === i) h += car;
        if(n.c){ const p = R[i - 1], un = (n.c === "−" || n.c === "+" || n.c === "±") && (!p || isOp(p) || p.c === "("); map.push({ at:path, i }); h += /[a-zA-Z]/.test(n.c) && n.c !== " or " ? `<i class="mbC lv" data-m="${map.length - 1}">${esc(n.c)}</i>` : `<span class="mbC${n.c === "=" ? " eq" : n.c === " or " ? " or" : isOp(n) && !un ? " op" : ""}" data-m="${map.length - 1}">${esc(n.c.trim())}</span>`; return; }
        if(n.f) h += `<span class="mbF"><span class="mbT">${go(n.f[0], path.concat([[i, 0]]))}</span><span class="mbB">${go(n.f[1], path.concat([[i, 1]]))}</span></span>`;
        else if(n.r) h += `<span class="mbR">${RSV}<span class="mbX">${go(n.r, path.concat([[i, 0]]))}</span></span>`; else h += `<sup class="mbP">${go(n.p, path.concat([[i, 0]]))}</sup>`;
      }); if(me && E.i === R.length) h += car; return h;
    }
    const h = go(R0 || [], []); return { h, map };
  }

  /* ---------- in the page ---------- */
  const LIVE = new WeakMap(), coarse = () => !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  let last = null;
  function make(inp, o){
    const wrap = inp.closest(".mbx"), pane = wrap.querySelector(".mbV"), E = edit(o.row, o), focused = () => document.activeElement === inp; let map = [];
    const draw = () => { const v = view(E.R, E, focused() && !inp.readOnly); map = v.map; pane.innerHTML = v.h; wrap.classList.toggle("all", E.all); wrap.classList.toggle("empty", !E.R.length); const c = pane.querySelector(".mbCar"); if(c && pane.scrollWidth > pane.clientWidth + 1){ const a = c.getBoundingClientRect(), b = pane.getBoundingClientRect(); if(a.left < b.left + 4) pane.scrollLeft -= b.left - a.left + 12; else if(a.right > b.right - 4) pane.scrollLeft += a.right - b.right + 12; } };
    const done = () => { wrap.classList.remove("right", "wrong"); draw(); if(o.change) o.change(E.R, text(E.R)); };
    const one = c => { if(c === "=" && o.eq){ o.eq(); return; } if(E.R.length && JSON.stringify(E.R).length > 1400) return; if(!E.type(c) && o.bad) o.bad(c); };
    const put = t => { if(t === " or "){ one(t); done(); return; } for(const c of String(t)) one(c); done(); };
    const api = { put, back:() => { E.back(); done(); }, move:d => { const r = E.move(d); draw(); return r; }, vert:u => { E.vert(u); draw(); }, focus:() => inp.focus({ preventScroll:true }), draw, E, get row(){ return E.R; }, get text(){ return text(E.R); }, set:r => { E.R = clone(r); E.at = []; E.i = E.R.length; done(); }, o };
    LIVE.set(inp, api); if(coarse()) inp.setAttribute("inputmode", "none"); if(inp.readOnly){ draw(); return api; }
    inp.addEventListener("keydown", e => {
      const k = e.key; if(k === "Enter"){ if(o.enter){ e.preventDefault(); o.enter(); } return; } if((e.metaKey || e.ctrlKey) && /^a$/i.test(k)){ e.preventDefault(); E.all = !!E.R.length; draw(); return; } if(e.metaKey || e.ctrlKey || e.altKey && k.length > 1) return;
      const f = { ArrowLeft:() => E.move(-1), ArrowRight:() => E.move(1), ArrowUp:() => E.vert(true), ArrowDown:() => E.vert(false), Home:() => E.home(false), End:() => E.home(true) }[k]; if(f){ e.preventDefault(); e.stopPropagation(); const r = f(); if(r === false && o.leave) o.leave(k); draw(); return; }
      if(k === "Backspace"){ e.preventDefault(); if(!E.R.length && o.gone) o.gone(); else { E.back(); done(); } return; } if(k === "Delete"){ e.preventDefault(); E.del(); done(); return; }
      if(k.length === 1 && !e.isComposing){ e.preventDefault(); e.stopPropagation(); one(k); done(); }
    });
    inp.addEventListener("beforeinput", e => { const t = e.inputType || ""; if(t === "insertCompositionText") return; if(t.startsWith("delete")){ if(e.cancelable) e.preventDefault(); if(t.includes("Forward")) E.del(); else E.back(); done(); return; } if(t.startsWith("insert") && e.data != null && e.cancelable){ e.preventDefault(); put(e.data); } });
    const spill = () => { if(inp.value){ const x = inp.value; inp.value = ""; put(x); } }; inp.addEventListener("input", spill); inp.addEventListener("compositionend", spill);
    inp.addEventListener("focus", () => { last = api; draw(); }); inp.addEventListener("blur", () => { E.all = false; draw(); });
    inp.addEventListener("click", e => {
      E.all = false; let b = null; pane.querySelectorAll("[data-m]").forEach(z => { const r = z.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = dx * dx + dy * dy * 1.2; if(!b || d < b.d - .01) b = { d, m:map[+z.dataset.m], a:e.clientX > r.left + r.width / 2 }; });
      if(!b){ E.at = []; E.i = 0; } else { E.at = b.m.at.slice(); E.i = b.m.end ? 0 : b.m.i + (b.a ? 1 : 0); const R = pane.getBoundingClientRect(); if(E.at.length && e.clientX > R.right + 6) E.home(true); } draw();
    });
    draw(); return api;
  }
  /* the box itself: al says what it is for */
  const html = (o, i) => `<span class="mbx${o.cls ? " " + o.cls : ""}${o.lock ? " ro" : ""}"><span class="mbV" aria-hidden="true"></span><input class="mbI" data-mb="${i}" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done"${o.lock ? ' readonly tabindex="-1"' : ""} aria-label="${esc(o.al || "Your answer")}"></span>`;
  /* the keys under it. L: from x ( ) / √ ^ ² + − × = π ± or. On a tablet or a phone the digits are there as well, and the tablet’s own keyboard stays away */
  const FRK = `<span class="mbF k"><span class="mbT"><i class="mbHole"></i></span><span class="mbB"><i class="mbHole"></i></span></span>`, RTK = `<span class="mbR k">${RSV}<span class="mbX"><i class="mbHole"></i></span></span>`;
  const NAME = { "/":"Fraction", "√":"Square root", "^":"Power", "²":"Squared", "+":"Plus", "−":"Minus", "×":"Times", "=":"Equals", "(":"Open bracket", ")":"Close bracket", "π":"pi", "±":"Plus or minus", " or ":"or" };
  const TIPS = { "/":"A fraction ( / )", "√":"A square root", "^":"A power (^)", "=":"=" };
  const keys = (L, o) => { const T = coarse(), K = c => `<button type="button" class="mbK${/[\d.]/.test(c) ? " mbD" : ""}" data-mk="${esc(c)}" aria-label="${NAME[c] || c}"${TIPS[c] ? ` title="${TIPS[c]}"` : ""}>${c === "/" ? FRK : c === "√" ? RTK : c === "²" ? `<span class="mbG">□</span><sup>2</sup>` : c === "^" ? `<span class="mbG">□</span><sup>□</sup>` : /[a-zA-Z]/.test(c) && c !== " or " ? `<i class="lv">${c}</i>` : esc(c.trim())}</button>`, A = (d, t, p) => `<button type="button" class="mbK mv" data-mv="${d}" aria-label="${t}" title="${t}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${p}"/></svg></button>`;
    const mv = A("-1", "Left", "M12.5 4.5 7 10l5.5 5.500") + A("1", "Right", "M7.5 4.5 13 10l-5.5 5.500"), del = A("b", "Delete", "M7 4.500H17V15.500H7L2 10ZM9.500 7.500l5 5M14.500 7.500l-5 5");
    /* on a tablet or a phone: digits on the left like a phone’s, everything else beside them, seven to a row */
    if(T){ const mvs = mv.match(/<button[^]*?<\/button>/g), M = L.map(K), take = c => { const k = L.indexOf(c); if(k < 0) return ""; const z = M[k]; M[k] = ""; return z; }, want = [take(L.find(c => /[a-z]/i.test(c) && c !== " or ") || "x"), take("("), take(")"), del, take("+"), take("−"), take("/"), take("="), K("0"), K("."), ...mvs], more = M.filter(Boolean), one = want.map(z => z || more.shift() || "<i></i>"); let h = ""; [..."789456123"].forEach((c, k) => { h += K(c) + (k % 3 === 2 ? one.slice((k - 2) / 3 * 4, (k - 2) / 3 * 4 + 4).join("") : ""); }); return `<div class="mbKeys touch" role="group" aria-label="Keys for the maths box">${h}${more.join("")}</div>`; }
    return `<div class="mbKeys" role="group" aria-label="Keys for the maths box"><div class="mbRow">${L.map(K).join("")}<span class="mbGap"></span>${mv}${o && o.back ? del : ""}</div></div>`; };
  /* makes the keys in root work the box that was used last (or the first one) */
  function wire(root){
    const now = () => { const all = [...root.querySelectorAll("input[data-mb]:not([readonly])")].map(i => LIVE.get(i)).filter(Boolean); return all.includes(last) ? last : all[0] || null; };
    root.querySelectorAll("[data-mk], [data-mv]").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => { const a = now(); if(!a) return; a.focus(); if(b.dataset.mv) b.dataset.mv === "b" ? a.back() : a.move(+b.dataset.mv); else a.put(b.dataset.mk); }); });
  }
  const api = (inp, o) => make(inp, o || {}); return Object.assign(api, { html, keys, wire, text, row, view:R => view(R).h, of:i => LIVE.get(i) || null, edit });
})();
/* the colours of the tiles, if a teacher has chosen them on this computer */
const tilesOf = () => { try { return JSON.parse(localStorage.getItem("mmt.tileColours.v1") || "null"); } catch(e){ return null; } };
const REAL = { board:1, boardWrap:1, app:1, bOv:1 };
const HOOK = { $:id => REAL[id] ? document.getElementById(id) : STUB, hide:(k, s) => s, scene:sceneFor, on:() => {}, tiles:tilesOf, redraw:() => { if(typeof paintModel === "function") paintModel(); } };

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.bits = (function(){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

  const S = { set:{ form:"frac" } };
  /* ================= relate/bits.js: fractions, points and the small things on a card (shared by the Linear and Non-linear series) =================
     After util.js; used with stage.js (S, G, chip, NB). S.set.form = "dec" writes gradients as decimals.
       rat(a, b) → { n, d, v } in lowest terms (v NaN when b is 0) · ratH as HTML, ratT on the board or in a sentence (¾, 1½), absR its size · FR(a, b) a stacked fraction · RAD a root · SQ squared
       PT (−2, 1) · PN A(−2, 1) · neg (−3) in brackets · decS a decimal, decE with = or ≈ · tabX a table of equal values · O, GR, PU step orange, answer green, purple
       tile, tiles, vsay, tog the parts of a card · cardFig the board, small, for the question card · inp, numV a box to type in and its number · boxAt(k) the room for the picture on step k · uni, mixW windows · unit2 */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  /* a ÷ b in lowest terms (decimals are allowed); b = 0 has no value */
  function rat(a, b){ let n = Math.round(a * 1000), d = Math.round(b * 1000); if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:b === 0 ? NaN : a / b }; }
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SQ = x => `${x}<sup>2</sup>`, neg = x => x < 0 ? `(${vs(x)})` : vs(x);
  const exact = v => isInt(v * 100), decS = v => vs(v, exact(v) ? 3 : 2), decE = v => (exact(v) ? "= " : "≈ ") + decS(v);
  /* a gradient as it's written: 3/4, −2, or a decimal */
  /* as a decimal? A tool that writes equations sets DEC_EXACT, and then a number with no exact decimal (two thirds) stays a fraction */
  const asDec = (r, form) => (form || S.set.form) === "dec" && (typeof DEC_EXACT === "undefined" || isInt(r6(r.v * 1000)));
  const ratH = (r, form) => !isFinite(r.v) ? "undefined" : asDec(r, form) && r.d !== 1 ? decS(r.v) : (r.n < 0 ? MINUS : "") + (r.d === 1 ? vs(Math.abs(r.n)) : FR(vs(Math.abs(r.n)), vs(r.d)));
  const VF = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞" };
  /* on the board or in a sentence: 2, ¾, 1½. A fraction with no character of its own is a decimal */
  const ratT = r => { if(!isFinite(r.v)) return "undefined"; const a = Math.abs(r.n), w = Math.floor(a / r.d), f = VF[(a % r.d) + "/" + r.d], s = r.n < 0 ? MINUS : ""; return r.d === 1 ? s + vs(a) : f && !asDec(r) ? s + (w ? vs(w) : "") + f : decS(r.v); };
  const absR = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const PT = p => `(${vs(p[0])}, ${vs(p[1])})`, PN = (n, p) => `${n}${PT(p)}`, eqP = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const O = x => `<b class="cStep">${x}</b>`, GR = x => `<b class="cG">${x}</b>`, PU = x => `<b class="cTimes">${x}</b>`;
  return { FR, GR, LV, MINUS, NB, NUM, O, PN, PT, PU, RAD, SENT, SQ, VF, absR, asDec, cap, clamp, decE, decS, dist, ease, eqP, esc, exact, gcd, isInt, lerp, lerp2, listAnd, mixV, money, neg, pick, r6, rat, ratH, ratT, reduceMotion, rnd, seg, shuffle, signed, tabX, vs };
})();
ENG.eq = (function(){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

  const S = { set:{ form:"frac" } };
  /* ================= relate/bits.js: fractions, points and the small things on a card (shared by the Linear and Non-linear series) =================
     After util.js; used with stage.js (S, G, chip, NB). S.set.form = "dec" writes gradients as decimals.
       rat(a, b) → { n, d, v } in lowest terms (v NaN when b is 0) · ratH as HTML, ratT on the board or in a sentence (¾, 1½), absR its size · FR(a, b) a stacked fraction · RAD a root · SQ squared
       PT (−2, 1) · PN A(−2, 1) · neg (−3) in brackets · decS a decimal, decE with = or ≈ · tabX a table of equal values · O, GR, PU step orange, answer green, purple
       tile, tiles, vsay, tog the parts of a card · cardFig the board, small, for the question card · inp, numV a box to type in and its number · boxAt(k) the room for the picture on step k · uni, mixW windows · unit2 */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  /* a ÷ b in lowest terms (decimals are allowed); b = 0 has no value */
  function rat(a, b){ let n = Math.round(a * 1000), d = Math.round(b * 1000); if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:b === 0 ? NaN : a / b }; }
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SQ = x => `${x}<sup>2</sup>`, neg = x => x < 0 ? `(${vs(x)})` : vs(x);
  const exact = v => isInt(v * 100), decS = v => vs(v, exact(v) ? 3 : 2), decE = v => (exact(v) ? "= " : "≈ ") + decS(v);
  /* a gradient as it's written: 3/4, −2, or a decimal */
  /* as a decimal? A tool that writes equations sets DEC_EXACT, and then a number with no exact decimal (two thirds) stays a fraction */
  const asDec = (r, form) => (form || S.set.form) === "dec" && (typeof DEC_EXACT === "undefined" || isInt(r6(r.v * 1000)));
  const ratH = (r, form) => !isFinite(r.v) ? "undefined" : asDec(r, form) && r.d !== 1 ? decS(r.v) : (r.n < 0 ? MINUS : "") + (r.d === 1 ? vs(Math.abs(r.n)) : FR(vs(Math.abs(r.n)), vs(r.d)));
  const VF = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞" };
  /* on the board or in a sentence: 2, ¾, 1½. A fraction with no character of its own is a decimal */
  const ratT = r => { if(!isFinite(r.v)) return "undefined"; const a = Math.abs(r.n), w = Math.floor(a / r.d), f = VF[(a % r.d) + "/" + r.d], s = r.n < 0 ? MINUS : ""; return r.d === 1 ? s + vs(a) : f && !asDec(r) ? s + (w ? vs(w) : "") + f : decS(r.v); };
  const absR = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const PT = p => `(${vs(p[0])}, ${vs(p[1])})`, PN = (n, p) => `${n}${PT(p)}`, eqP = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const O = x => `<b class="cStep">${x}</b>`, GR = x => `<b class="cG">${x}</b>`, PU = x => `<b class="cTimes">${x}</b>`;

  /* ================= relate/equ.js: expressions and equations with one letter, kept as they are written (Stage 4 Equations) =================
     After stage.js, bits.js, steps.js and parts.js. An expression is written the way a class types it: "3x + 2", "2(x + 4)", "x/2 + 1", "8 + ?" (? is a gap).
       E_("3x + 2")    reads one (kept, so it is read once) → a tree, or { err } · Q_E("3x + 2 = 14") → [left, right] as strings, or { err }
       valE(e, x)      what it is worth. x: a number for the letter (and the gap), or { S:12, T:2 }
       linE(e)         [a, b] when it is ax + b, or null · letE(e) the letters in it, and "?" for a gap · solE(l, r) the number that makes l = r true, "all" or "none"
       exH(e, o)       written for the page, eqH(l, r, o) an equation. o.x puts a number in place of the letter: 3 × 4 + 2 · o.gap words in the gap
       exK(e, o)       the same as pieces for the board, rowE(sp, key, x, y, pieces, fs, o) draws them with their middle at x, rowW their width
       txE(e)          plain text, with a real minus */
  const isL = c => /[a-zA-Z]/.test(c), ECACHE = new Map();
  function readE(src){
    const s = String(src).replace(/[\u2212\u2013\u2014]/g, "-").replace(/[×✕]/g, "*").replace(/÷/g, ":").replace(/[☐□_]/g, "?").replace(/\s+/g, " ").trim(); let i = 0; const bad = m => { throw { m }; }, sk = () => { while(s[i] === " ") i++; };
    const num = () => { const m = /^\d+(?:\.\d+)?|^\.\d+/.exec(s.slice(i)); if(!m) return null; i += m[0].length; return { t:"n", v:+m[0] }; };
    function atom(){ sk(); const c = s[i]; if(c == null) bad("It stops too early."); if(/[\d.]/.test(c)) return num() || bad("Check the number."); if(c === "?"){ i++; return { t:"g" }; } if(isL(c)){ i++; return { t:"x", s:c }; } if(c === "("){ i++; const e = sum(); sk(); if(s[i] !== ")") bad("A bracket is still open."); i++; return { t:"b", e }; } bad(c === ")" ? "There is a bracket too many." : `“${c}” doesn’t fit there.`); }
    function fac(){ sk(); if(s[i] === "-"){ i++; return { t:"m", e:fac() }; } let a = atom(); for(;;){ const c = s[i]; if(c != null && (isL(c) || c === "(" || c === "?" ) && (a.t !== "x" || c === "(")){ a = { t:"*", a, b:atom(), im:true }; continue; } if(c != null && isL(c) && a.t === "x") bad("Use one letter, not a word."); if(c === "²" || c === "^") bad("Powers aren’t used here."); break; } return a; }
    function term(){ let a = fac(); for(;;){ sk(); const c = s[i]; if(c === "*"){ i++; a = { t:"*", a, b:fac() }; } else if(c === "/"){ i++; a = { t:"/", a, b:fac() }; } else if(c === ":"){ i++; a = { t:":", a, b:fac() }; } else return a; } }
    function sum(){ const L = [{ s:1, e:term() }]; for(;;){ sk(); const c = s[i]; if(c === "+" || c === "-"){ i++; L.push({ s:c === "+" ? 1 : -1, e:term() }); } else break; } return L.length > 1 ? { t:"+", L } : L[0].e; }
    try { if(!s) bad("Type something first."); const e = sum(); sk(); if(i < s.length) bad(`“${s[i]}” doesn’t fit there.`); return e; } catch(x){ if(x && x.m) return { err:x.m }; throw x; }
  }
  function E_(e){ if(typeof e !== "string") return e; let r = ECACHE.get(e); if(!r){ r = readE(e); ECACHE.set(e, r); } return r; }
  function Q_E(src){ const p = String(src).split("="); if(p.length < 2) return { err:"An equation needs an = sign." }; if(p.length > 2) return { err:"Use one = sign." }; if(!p[0].trim() || !p[1].trim()) return { err:"Something is missing on one side of the = sign." }; for(const s of p){ const e = E_(s.trim()); if(e.err) return e; } return p.map(s => s.trim()); }
  function valE(e, x){
    e = E_(e); switch(e.t){ case "n": return e.v; case "x": return x && typeof x === "object" ? x[e.s] : x; case "g": return x && typeof x === "object" ? x["?"] : x; case "b": return valE(e.e, x); case "m": return r6(-valE(e.e, x)); case "*": return r6(valE(e.a, x) * valE(e.b, x)); case "/": case ":": return r6(valE(e.a, x) / valE(e.b, x)); case "+": return r6(e.L.reduce((a, z) => a + z.s * valE(z.e, x), 0)); } return NaN;
  }
  function letE(e, S){ e = E_(e); S = S || new Set(); if(e.t === "x") S.add(e.s); else if(e.t === "g") S.add("?"); else if(e.L) e.L.forEach(z => letE(z.e, S)); else ["a", "b", "e"].forEach(k => { if(e[k]) letE(e[k], S); }); return S; }
  /* exact enough for anything typed: a and b are found at two places and tried at three more */
  const rawV = (e, x) => { e = E_(e); switch(e.t){ case "n": return e.v; case "x": case "g": return x; case "b": return rawV(e.e, x); case "m": return -rawV(e.e, x); case "*": return rawV(e.a, x) * rawV(e.b, x); case "/": case ":": return rawV(e.a, x) / rawV(e.b, x); case "+": return e.L.reduce((a, z) => a + z.s * rawV(z.e, x), 0); } return NaN; };
  function linE(e){ const b = rawV(e, 0), a = rawV(e, 1) - b; return isFinite(a) && isFinite(b) && [2, -3, 7].every(x => Math.abs(rawV(e, x) - a * x - b) < 1e-9 * (1 + Math.abs(a) + Math.abs(b))) ? [a, b] : null; }
  function solE(l, r){ const p = linE(l), q = linE(r); if(!p || !q) return null; const a = p[0] - q[0], b = q[1] - p[1]; return Math.abs(a) < 1e-9 ? Math.abs(b) < 1e-9 ? "all" : "none" : r6(b / a); }

  /* ---------------- written out ---------------- */
  /* pieces: ["t", words], ["x", letter], ["v", a number put in for a letter], ["f", pieces above, pieces below], ["g"] a gap. o.x a number in place of the letter */
  function exK(e, o){
    e = E_(e); o = o || {}; const K = []; let first = true; const T = s => { const z = K[K.length - 1]; if(z && z[0] === "t") z[1] += s; else K.push(["t", s]); }, has = o.x != null, val = s => typeof o.x === "object" ? o.x[s] : o.x, V = s => { const v = val(s), t = vs(v, 4); if(!isInt(r6(v * 1e4)) && typeof frV === "function"){ const q = frV(Math.abs(v)); if(v < 0) T(first ? MINUS : `(${MINUS}`); K.push(["f", [["v", String(q.n)]], [["v", String(q.d)]]]); if(v < 0 && !first) T(")"); return; } if(v < 0 && !first){ T("("); K.push(["v", t]); T(")"); } else K.push(["v", t]); };
    const isX = z => z.t === "x" || z.t === "g", put = z => isX(z) && has && val(z.t === "g" ? "?" : z.s) != null;
    function go(e){
      switch(e.t){
        case "n": T(vs(e.v, 4)); break;
        case "x": if(put(e)) V(e.s); else K.push(["x", e.s]); break;
        case "g": if(put(e)) V("?"); else K.push(["g"]); break;
        case "b": T("("); first = true; go(e.e); T(")"); break;
        case "m": T(MINUS); first = false; go(e.e); break;
        case "*": go(e.a); first = false; if(!e.im || put(e.b) || has && e.b.t === "b" && e.a.t !== "n") T(" × "); else if(put(e.a)) T(" × "); go(e.b); break;
        case ":": go(e.a); first = false; T(" ÷ "); go(e.b); break;
        case "/": { const u = z => z.t === "b" ? z.e : z; K.push(["f", exK(u(e.a), o), exK(u(e.b), o)]); break; }
        case "+": e.L.forEach((z, i) => { if(i) T(z.s > 0 ? " + " : ` ${MINUS} `); else if(z.s < 0) T(MINUS); if(i) first = false; go(z.e); }); break;
      } first = false;
    }
    go(e); return K;
  }
  const kH = K => K.map(z => z[0] === "t" ? esc(z[1]) : z[0] === "x" ? `<i class="lv xL">${z[1]}</i>` : z[0] === "v" ? `<b class="xV">${z[1]}</b>` : z[0] === "g" ? `<span class="gapB"></span>` : `<span class="fr"><span class="fn">${kH(z[1])}</span><span class="fd">${kH(z[2])}</span></span>`).join("");
  const exH0 = (e, o) => kH(exK(e, o)), exH = (e, o) => `<span class="nw eqn">${exH0(e, o)}</span>`, eqH0 = (l, r, o) => `${exH0(l, o)} ${o && o.s || "="} ${exH0(r, o)}`, eqH = (l, r, o) => `<span class="nw eqn">${eqH0(l, r, o)}</span>`;
  const kT = K => K.map(z => z[0] === "f" ? `${kT(z[1])}/${kT(z[2])}` : z[0] === "g" ? "☐" : z[1]).join(""), txE = (e, o) => kT(exK(e, o));
  /* on the board */
  const eqG = (K, c) => K.map(z => z[0] === "f" ? { f:[kB(z[1]), kB(z[2])] } : z[0] === "g" ? { g:1 } : { t:kB([z]) }), kB = K => K.map(z => z[0] === "x" ? `[p]~${z[1]}~[/]` : z[0] === "v" ? `[p]${z[1]}[/]` : z[0] === "t" ? z[1] : "").join("");
  const adjW = (a, fs) => a.g ? fs * 1.05 : a.f ? fracW(a.f[0], a.f[1], fs * .8) + fs * .12 : txW(a.t, fs);
  /* neighbouring words are joined, so that spaces are kept */
  function joinK(K){ const A = []; eqG(K).forEach(z => { const p = A[A.length - 1]; if(z.t != null && p && p.t != null) p.t += z.t; else A.push(Object.assign({}, z)); }); return A; }
  const rowW = (K, fs) => joinK(K).reduce((w, z) => w + adjW(z, fs), 0);
  function rowE(sp, key, x, y, K, fs, o){
    o = o || {}; const op = o.o == null ? 1 : o.o; if(op < .01) return 0; const A = joinK(K), W = A.reduce((w, z) => w + adjW(z, fs), 0); let cx = o.a === "start" ? x : o.a === "end" ? x - W : x - W / 2; const T = { fs, c:o.c || COL.ink, fix:true, own:true, halo:o.halo, o:op, z:o.z == null ? 3 : o.z };
    A.forEach((z, i) => { const w = adjW(z, fs), m = cx + w / 2; if(z.f) fracS(sp, key + i, m, y - fs * .3, z.f[0], z.f[1], { fs:fs * .8, c:T.c, o:op, halo:o.halo, z:T.z }); else if(z.g) sp.push(rawS(key + i, `<rect x="${f1(cx + fs * .12)}" y="${f1(y - fs * .76)}" width="${f1(fs * .8)}" height="${f1(fs * .92)}" rx="${f1(fs * .14)}" fill="#faf5ff" stroke="${COL.times}" stroke-width="${f1(Math.max(1.6, fs * .08))}"/>`, { z:T.z, o:op })); else { const q = plain(z.t), d = (/^ /.test(q) ? 1 : 0) - (/ $/.test(q) ? 1 : 0); sp.push(txS(key + i, m + d * (txW("1 1", fs) - txW("11", fs)) / 2, y, z.t, T)); } cx += w; }); return W;   // a space at the end of a piece isn't drawn, so its place is kept
  }
  return { ECACHE, E_, FR, GR, LV, MINUS, NB, NUM, O, PN, PT, PU, Q_E, RAD, SENT, SQ, VF, absR, adjW, asDec, cap, clamp, decE, decS, dist, ease, eqG, eqH, eqH0, eqP, esc, exH, exH0, exK, exact, gcd, isInt, isL, joinK, kB, kH, kT, lerp, lerp2, letE, linE, listAnd, mixV, money, neg, pick, r6, rat, ratH, ratT, rawV, readE, reduceMotion, rnd, rowE, rowW, seg, shuffle, signed, solE, tabX, txE, valE, vs };
})();
ENG.il = (function(HOOK){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const $ = id => HOOK.$(id);
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];


  /* ================= relate/bits.js: fractions, points and the small things on a card (shared by the Linear and Non-linear series) =================
     After util.js; used with stage.js (S, G, chip, NB). S.set.form = "dec" writes gradients as decimals.
       rat(a, b) → { n, d, v } in lowest terms (v NaN when b is 0) · ratH as HTML, ratT on the board or in a sentence (¾, 1½), absR its size · FR(a, b) a stacked fraction · RAD a root · SQ squared
       PT (−2, 1) · PN A(−2, 1) · neg (−3) in brackets · decS a decimal, decE with = or ≈ · tabX a table of equal values · O, GR, PU step orange, answer green, purple
       tile, tiles, vsay, tog the parts of a card · cardFig the board, small, for the question card · inp, numV a box to type in and its number · boxAt(k) the room for the picture on step k · uni, mixW windows · unit2 */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  /* a ÷ b in lowest terms (decimals are allowed); b = 0 has no value */
  function rat(a, b){ let n = Math.round(a * 1000), d = Math.round(b * 1000); if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:b === 0 ? NaN : a / b }; }
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SQ = x => `${x}<sup>2</sup>`, neg = x => x < 0 ? `(${vs(x)})` : vs(x);
  const exact = v => isInt(v * 100), decS = v => vs(v, exact(v) ? 3 : 2), decE = v => (exact(v) ? "= " : "≈ ") + decS(v);
  /* a gradient as it's written: 3/4, −2, or a decimal */
  /* as a decimal? A tool that writes equations sets DEC_EXACT, and then a number with no exact decimal (two thirds) stays a fraction */
  const asDec = (r, form) => (form || S.set.form) === "dec" && (typeof DEC_EXACT === "undefined" || isInt(r6(r.v * 1000)));
  const ratH = (r, form) => !isFinite(r.v) ? "undefined" : asDec(r, form) && r.d !== 1 ? decS(r.v) : (r.n < 0 ? MINUS : "") + (r.d === 1 ? vs(Math.abs(r.n)) : FR(vs(Math.abs(r.n)), vs(r.d)));
  const VF = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞" };
  /* on the board or in a sentence: 2, ¾, 1½. A fraction with no character of its own is a decimal */
  const ratT = r => { if(!isFinite(r.v)) return "undefined"; const a = Math.abs(r.n), w = Math.floor(a / r.d), f = VF[(a % r.d) + "/" + r.d], s = r.n < 0 ? MINUS : ""; return r.d === 1 ? s + vs(a) : f && !asDec(r) ? s + (w ? vs(w) : "") + f : decS(r.v); };
  const absR = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const PT = p => `(${vs(p[0])}, ${vs(p[1])})`, PN = (n, p) => `${n}${PT(p)}`, eqP = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const O = x => `<b class="cStep">${x}</b>`, GR = x => `<b class="cG">${x}</b>`, PU = x => `<b class="cTimes">${x}</b>`;
  const tile = (t, v, c) => `<div><small>${t}</small><b class="${c || ""}">${v}</b></div>`, tiles = a => `<div class="tiles${a.length === 3 ? " three" : ""}">${a.join("")}</div>`, vsay = (t, c) => `<div class="vSay${c ? " " + c : ""}">${NB(t)}</div>`, tog = (act, on, t) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" aria-pressed="${!!on}">${t}</button>`;
  /* the board, small, on the question card */
  function cardFig(W, H, u){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = "";
    Object.assign(G, { W, H, u, wide:false, card:true, e:1 });
    try { const sp = declutter(sceneRaw(0)), L = [[], [], [], [], []]; chips = chipsOf(sp); sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg class="qFig sc" viewBox="0 0 ${W} ${H}" role="img" aria-label="A picture of the question">${out}</svg>`;
  }
  const inp = (id, v, lab) => `<input id="${id}" value="${esc(v)}" aria-label="${lab}" autocomplete="off" spellcheck="false" inputmode="text">`;
  const numV = id => { const s = $(id).value.trim().replace(/[\u2212\u2013]/g, "-").replace(/[,\s]/g, ""); return s === "" || !isFinite(+s) ? null : +s; };
  const boxAt = k => { const r = resFor(k), u = G.u, g = u * .4; return { x:g, y:r.top + g, w:Math.max(80, G.W - r.right - 2 * g), h:Math.max(80, G.H - r.top - r.bot - 2 * g) }; };
  const uni = (a, b) => ({ x0:Math.min(a.x0, b.x0), x1:Math.max(a.x1, b.x1), y0:Math.min(a.y0, b.y0), y1:Math.max(a.y1, b.y1) });
  const mixW = (a, b, t) => ({ x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:lerp(a.y0, b.y0, t), y1:lerp(a.y1, b.y1, t) });
  const unit2 = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };


  /* =====================================================================
     INDEX LAWS WITH NUMBERS: settings
     ===================================================================== */
  const STORE = "mmt.indexLawsNumbers.v1";
  const TABS = [1, 2, 3, 4];
  const vdt = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}${v === ok ? ", and that is right." : ". Look again."}`; };
  const TAG = { 1:"Join the rows", 2:"Pair them up", 3:"Copies of copies", 4:"Can you join them?" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false };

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
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  /* a later quiz masks answers through this; in a tool it shows everything */
  const HIDE = (k, s) => HOOK.hide(k, s);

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
    G.W = W; G.H = H; G.fz = fz; G.u = clamp(Math.min(W / 38, H / 22), 11.5, 25);
    G.wide = false; G.cw = 0;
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
    let r = REST.get(k); if(r) return r;
    const e = G.e; G.e = 1; r = declutter(HOOK.scene(sceneRaw(k), k)); G.e = e; REST.set(k, r); return r;
  }
  const easeOf = k => ST[k] && ST[k].lin ? p => p : ease;
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1), B = sceneAt(k), e = easeOf(k)(S.pr);
    G.e = e; const L = HOOK.scene(sceneRaw(k), k); G.e = 1;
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
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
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
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    return out;
    if(st.ask){
      const a = st.ask, v = S.votes[st.id], cls = o => v == null ? "" : a.hold ? (o === v ? " pick" : "") : rightA(a, o) ? " ok" : o === v ? " no" : "";
      const gph = a.opts.some(o => o[2]), body = gph ? `<div class="gphs">${a.opts.map(([o, t, svg], i) => `<button type="button" class="ovChip gph${cls(o)}" data-act="vote" data-v="${o}" aria-label="${esc(t || "Graph " + "ABCD"[i])}"><b>${"ABCD"[i]}</b>${svg}</button>`).join("")}</div>` + (a.note ? `<div class="vSay ask">${a.note}</div>` : "")
        : (h => G.wide ? `<div class="askL${a.opts.every(o => o[1].replace(/<[^>]+>/g, "").length < 8) ? " two" : ""}">${h}</div>` : h)(a.opts.map(([o, t]) => chip("vote", o, `<span>${NB(t)}</span>`, cls(o))).join(""));   // one child: a button is a flex box, and its gap would come between x and its subscript
      const why = !a.hold && v != null && a.why && a.why[v] ? `<div class="vSay${rightA(a, v) ? " good" : ""}">${NB(a.why[v])}</div>` : "";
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
    return { top:0, right:0, bot:0 }; const r = {};
    if(G.wide){ r.right = G.cw + G.u * .9; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key] || OVS[side.key + "~"], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


  /* ================= relate/steps.js: what a tool's steps, pictures and cards have in common (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js, bits.js and bars.js. The tool sets const REVEAL = [ids]: the questions whose answer moves in on the board.
       words      shufBy(q, choices, salt) mixes the choices, the same way each time for one question · verdict(id, words, ok) " You said …" for a held prediction · calledBack(id, words, ok) the short form for a narrow board, as a step’s back · EQ an equation as HTML
       tables     cmpT(heads, rows, on) columns side by side · grows([[step, rows] …], f) a table in the record that gets longer · told(id) that question has been answered · doneS(id) that step has finished
       answers    rv(k, id) from 0 to 1 while the answer to a question moves in (ask.ms: how long that takes) · onVote, runStep (stage.js calls them)
       pictures   liveOn (the last step, Explore, and any step with hands:true: things on the board can be moved and the picture is drawn again each time) · lw how thick a graph is · plotAt(k, window, o) the room for a graph on step k · leftM room for the numbers up the side · curveS a curve
       cards      met(…) See also · stepr a number with − and + · gBtn the grapher's button */
  /* the choices keep their order for one question, and it is not always the right one first */
  function shufBy(q, a, salt){ let h = 7; for(const ch of qSig(q) + (salt || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
  const calledBack = (id, words, ok) => long => { const v = S.votes[id], far = Object.values(words).reduce((a, b) => String(b).length > String(a).length ? b : a, ""); return long ? ` Your call: ${far}.` : v == null || !words[v] ? "" : v === ok ? " You called it." : ` Your call: ${words[v]}.`; };
  const EQ = t => `<span class="nw eqn">${t}</span>`;
  /* two or more columns side by side: [head, class] and rows of words */
  const cmpT = (heads, rows, on) => `<table class="cmp"><tr>${heads.map(h => `<th class="${h[1] || ""}">${h[0]}</th>`).join("")}</tr>${rows.map((r, i) => `<tr class="${i === on ? "on" : ""}">${r.map((v, j) => `<td class="${heads[j][1] || ""}">${v}</td>`).join("")}</tr>`).join("")}</table>`;
  /* a table in the record that gets longer: once a step has finished, its rows are there. L = [[step, rows], …] */
  const told = id => S.step > IDX[id] || S.step === IDX[id] && S.votes[id] != null && (RV.id !== id || RV.t >= 1);   /* that question has been answered, and its answer has arrived */
  const doneS = id => IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && S.pr >= .97), grows = (L, f) => () => f((L.filter(x => x[0] === "" || doneS(x[0])).pop() || L[0])[1]);
  function onStepDone(){ workFit = ""; }
  const liveOn = () => !!(S.q && atRest() && ST[S.step] && (ST[S.step].sideKey === "live" || ST[S.step].hands)), lw = () => Math.max(3, G.u * .21);
  /* an answer that has just been given moves in; when a step is seen again it is there at once */
  let RV = { id:"", key:-1, t:1 };
  const rv = (k, id) => { const i = IDX[id]; if(i == null || k < i) return 0; if(k > i) return 1; if(S.votes[id] == null) return 0; return RV.id === id && RV.key === qKey ? ease(RV.t) : 1; };
  function onVote(id, v, first){ workFit = ""; if(!first || reduceMotion || !REVEAL.includes(id)) return; RV = { id, key:qKey, t:0 }; S.run = { rv:true }; wake(); }
  function runStep(dt){ if(S.run && S.run.rv){ RV.t = Math.min(1, RV.t + dt / (ST[IDX[RV.id]].ask.ms || 1100)); REST.clear(); if(RV.t >= 1) workFit = ""; return RV.t < 1; } return false; }
  /* the room for the graph on step k. o = { top, bot rows kept free (in units of the text), l room for the numbers up the side } */
  function plotAt(k, win, o){
    const b = o.box || boxAt(k), u = G.u, T = (o.top == null ? 2.2 : o.top) * u, D = (o.bot == null ? 3 : o.bot) * u, F = plotF({ x:b.x + o.l, y:b.y + T, w:Math.max(70, b.w - o.l - u * 1.5), h:Math.max(60, b.h - T - D) }, win);
    G.rc = { x0:F.x - o.l, x1:F.R + u * 1.4, y0:b.y, y1:b.y + b.h }; return F;
  }
  /* wide enough for every number up the side, at every scale this question uses, so the graph never jumps sideways */
  const LM = new Map();
  function leftM(tops, yf, tag){ const u = G.u, key = [qKey, tag || "", u.toFixed(2), tops.length].join("|"); let v = LM.get(key); if(v == null){ const h = G.H * .6; v = Math.max(...tops.map(y1 => { const st = nice(h / y1, Math.max(30, u * 2.3)); return Math.max(txW(yf(Math.floor(y1 / st) * st), u * .82), txW(yf(st), u * .82)); })) + u * .95; if(LM.size > 80) LM.clear(); LM.set(key, v); } return v; }
  const curveS = (sp, key, F, f, a, b, c, o) => { const n = 72, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n), y = f(x); if(y <= F.y1 * 1.002 && y >= F.y0 - 1e-9 && x >= F.x0 - 1e-6 && x <= F.x1 + 1e-6) P.push([F.X(x), F.Y(y)]); } if(P.length > 1) sp.push(plS(key, P, c, Object.assign({ sw:lw(), z:2, soft:true }, o || {}))); };
  const met = (...a) => `<div class="met">See also: ${a.map(m => `<a href="${m[1]}" target="_blank" rel="noopener">${m[0]}</a>${m[2] ? ` (${m[2]})` : ""}`).join(", ")}</div>`;
  const stepr = (act, words, val, lo, hi) => `<div class="stepr"><span>${words}</span><button type="button" data-act="${act}" data-v="-1" aria-label="less"${lo ? " disabled" : ""}>−</button><b>${val}</b><button type="button" data-act="${act}" data-v="1" aria-label="more"${hi ? " disabled" : ""}>+</button></div>`;
  const gBtn = `<button type="button" class="ovChip" data-act="grapher" data-v="1">On the grapher</button>`;


  /* ================= relate/parts.js: fractions, decimals and percentages as pictures (the Fractions, Decimals and Percentages series) =================
     After stage.js, bits.js and steps.js. Not with net.js or poly.js (they have their own askD).
       numbers    a number is { k, … } with its value kept exactly in q = { n, d, v }: FN(3, 4) a fraction as it is written · MN(1, 1, 2) a mixed number (MN(…, true) below zero) · DN("0.45") a decimal · RN("0.1", "6") recurring · PCN("45") a percentage
                  nmH(x) as HTML, nmS(sp, key, x, y, z, o) on the board, nmW its width · decOf(q) its decimal, exact or with a dot over what repeats · readNum(text) reads one that was typed, or says what is wrong
                  partN(8, 3) eighths, pN(3, 8) 3 eighths, an(8) an · lcm, HC (highest common factor), facs (factors), cmpQ(a, b) (−1, 0, 1), mxH(n, d) an improper fraction as a mixed number, fH(n, d) a fraction as it is written (4/6 stays 4/6)
       pictures   fracS a stacked fraction on the board · barP a bar cut into parts, with more cuts (m, mt) or parts joined into groups (g, gt) · rodS lengths laid end to end, and what is left over · nlS a number line, with X(v) · sumS a row such as 3/4 = 15/20, its parts arriving in turn
       questions  askD(q, [[words, reason], …]) the first is right · Yes · mixAdd(add, q) wraps the kit's add: the choices are mixed
       steps      LINE(html, o) a line of working · liveD the last step, Explore (the tool has liveCard and needLive) · liveAt(k) its state while the board shows it · capS words on the board · wholeS "one whole" above a bar · chalB a challenge and its button
       room       roomK(k) the room for the picture on step k; it glides when a card comes or goes · pg(k, id, a, b) how far step id has gone
     ================= */
  const lcm = (a, b) => a / gcd(a, b) * b, HC = (a, b) => gcd(a, b), facs = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; };
  const wN = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
  /* the names of the parts: 3 quarters, 1 tenth, 5 twenty-firsts */
  const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"], TENS = ["", "", "twent", "thirt", "fort", "fift", "sixt", "sevent", "eight", "ninet"];
  const partW = d => d === 2 ? "half" : d === 4 ? "quarter" : d === 100 ? "hundredth" : d === 1000 ? "thousandth" : d === 10000 ? "ten-thousandth" : d < 20 ? ORD[d] : d < 100 ? TENS[Math.floor(d / 10)] + (d % 10 ? `y-${ORD[d % 10]}` : "ieth") : `${d}th`;
  const partN = (d, n) => n === 1 ? partW(d) : d === 2 ? "halves" : partW(d) + "s", pN = (n, d) => `${n} ${partN(d, n)}`, an = d => /^(8|11|18|8\d)$/.test(String(d)) ? "an" : "a";
  const cmpQ = (a, b) => Math.sign(a.n * b.d - b.n * a.d), eqQ = (a, b) => cmpQ(a, b) === 0;
  const fH = (n, d) => n < 0 ? `<span class="nw">${MINUS}${FR(vs(-n), vs(d))}</span>` : FR(vs(n), vs(d));
  const mxH = (n, d) => { const a = Math.abs(n), w = Math.floor(a / d), r = a % d, s = n < 0 ? MINUS : ""; return r === 0 ? s + vs(w) : w ? `${s}${vs(w)}${FR(r, d)}` : s + FR(r, d); };

  /* ---------------- numbers, as they are written ---------------- */
  const FN = (n, d) => ({ k:"f", n, d, q:rat(n, d) });
  const MN = (w, n, d, neg) => ({ k:"m", w, n, d, neg:!!neg, q:rat((neg ? -1 : 1) * (w * d + n), d) });
  function DN(s){ s = String(s); const neg = /^[-\u2212]/.test(s), t = s.replace(/^[-\u2212]/, ""), dp = (t.split(".")[1] || "").length, p = Math.pow(10, dp), n = Math.round(+t * p); return { k:"d", s:t, neg, dp, q:rat((neg ? -1 : 1) * n, p) }; }
  /* RN("0.1", "6") is 0.1666… */
  function RN(a, rep, neg){ const dp = (a.split(".")[1] || "").length, p = Math.pow(10, dp), m = Math.pow(10, rep.length) - 1, n = Math.round(+a * p) * m + +rep; return { k:"r", a:/\./.test(a) ? a : a + ".", rep, neg:!!neg, q:rat((neg ? -1 : 1) * n, p * m) }; }
  function PCN(s){ const D = DN(s); return { k:"p", s:D.s, neg:D.neg, q:rat(D.q.n, D.q.d * 100) }; }
  /* the digits that repeat have a dot over the first and the last. In a string that dot is the character U+0307 after its digit;
     dotH makes the HTML (parts.css draws the dot, so it never depends on the font) and dtS the board */
  const DOT = "\u0307", noDot = s => String(s).split(DOT).join(""), dotH = s => String(s).replace(/(\d)\u0307/g, `<span class="rd">$1</span>`);
  function dtS(sp, key, x, y, s, fs, o){
    const t = noDot(s), w = txW(t, fs), x0 = o && o.a === "start" ? x : x - w / 2; sp.push(txS(key, x0, y, t, Object.assign({ fs, a:"start", fix:true, own:true }, o, { a:"start" })));
    let i = 0; for(const ch of String(s)){ if(ch === DOT){ const c = x0 + txW(t.slice(0, i - 1), fs) + txW(t[i - 1], fs) / 2; sp.push(rawS(key + "d" + i, `<circle cx="${f1(c)}" cy="${f1(y - fs * .82)}" r="${f1(fs * .085)}" fill="${(o && o.c) || COL.ink}"/>`, { o:!o || o.o == null ? 1 : o.o, z:!o || o.z == null ? 3 : o.z })); } else i++; }
    return w;
  }
  const dots = r => r.length === 1 ? r + DOT : r[0] + DOT + r.slice(1, -1) + r[r.length - 1] + DOT;
  function nmT(x){ const s = x.neg || x.k === "f" && x.n < 0 ? MINUS : ""; return x.k === "d" ? s + x.s : x.k === "r" ? s + x.a + dots(x.rep) : x.k === "p" ? s + x.s + "%" : x.k === "m" ? `${s}${x.w} ${x.n}/${x.d}` : `${s}${Math.abs(x.n)}/${x.d}`; }
  const nmH = x => x.k === "f" ? fH(x.n, x.d) : x.k === "m" ? `<span class="nw">${x.neg ? MINUS : ""}${x.w}${FR(x.n, x.d)}</span>` : `<span class="nw">${dotH(nmT(x))}</span>`;
  /* the decimal for an exact value: { s, rep } */
  function decOf(q){
    const neg = q.n < 0, a = Math.abs(q.n), w = Math.floor(a / q.d); let r = a % q.d, s = ""; const seen = new Map();
    while(r && !seen.has(r) && s.length < 40){ seen.set(r, s.length); r *= 10; s += Math.floor(r / q.d); r %= q.d; }
    const i = r ? seen.get(r) : null; return { neg, w, s:i == null ? s : s.slice(0, i), rep:i == null ? "" : s.slice(i) };
  }
  const decT = q => { const D = decOf(q); return (D.neg ? MINUS : "") + D.w + (D.s || D.rep ? "." + D.s + (D.rep ? dots(D.rep) : "") : ""); };
  const pctT = q => { const D = decT(rat(q.n * 100, q.d)); return D + "%"; };
  const N_ = t => readNum(t).x;   /* a number from the way it is written */
  /* what someone typed: 3/4, 1 1/2, -0.35, 45%, 0.(3) or 0.3... for recurring */
  function readNum(t){
    let s = String(t).trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/,/g, "."); if(!s) return { err:"Type a number, such as 3/4, 0.35 or 45%." };
    const neg = s[0] === "-"; if(neg) s = s.slice(1).trim(); let m, x = null;
    if(m = /^(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[2] === 0) return { err:"You can’t have 0 on the bottom: you can’t cut a whole into no parts." }; x = FN((neg ? -1 : 1) * +m[1], +m[2]); }
    else if(m = /^(\d{1,3})\s+(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[3] === 0) return { err:"You can’t have 0 on the bottom." }; if(+m[2] >= +m[3]) return { err:"In a mixed number the fraction part is less than 1." }; x = MN(+m[1], +m[2], +m[3], neg); }
    else if(m = /^(\d{1,3}(?:\.\d{1,3})?)\s*%$/.exec(s)) x = PCN((neg ? "-" : "") + m[1]);
    else if(m = /^(\d{1,3})?\.(\d{0,3})\((\d{1,3})\)$/.exec(s)){ if(/^(0+|9+)$/.test(m[3])) return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.${m[2]}`, m[3], neg); }
    else if(m = /^(\d{1,3})?\.(\d)(\2{1,8})\.\.\.?$/.exec(s) || /^(\d{1,3})?\.(\d)()\.\.\.$/.exec(s)){ if(m[2] === "0" || m[2] === "9") return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.`, m[2], neg); }
    else if(/^(\d{1,3}(\.\d{1,4})?|\.\d{1,4})$/.test(s)) x = DN((neg ? "-" : "") + (s[0] === "." ? "0" + s : s));
    return x ? { x } : { err:`I can’t read “${esc(String(t).trim())}”. Type 3/4, 1 1/2, 0.35, 45%, or 0.(3) for a recurring decimal.` };
  }

  /* ---------------- on the board ---------------- */
  /* a stacked fraction with its middle at (x, y). o = { fs, c, o, a:"start" | "middle" } → its box */
  function fracS(sp, key, x, y, n, d, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, N = String(n), D = String(d), w = Math.max(txW(N, fs), txW(D, fs)) + fs * .3, x0 = o.a === "start" ? x : x - w / 2, xm = x0 + w / 2, T = { fs, c, o:op, fix:true, own:true, halo:o.halo === false ? false : undefined, z:o.z == null ? 3 : o.z };
    sp.push(txS(key + "n", xm, y - fs * .28, N, T), txS(key + "d", xm, y + fs * .98, D, T), lnS(key + "l", [x0 + 1, y], [x0 + w - 1, y], c, { sw:Math.max(1.5, fs * .085), o:op, z:T.z }));
    return { x0, x1:x0 + w, y0:y - fs * 1.05, y1:y + fs * 1.05, w };
  }
  const fracW = (n, d, fs) => Math.max(txW(String(n), fs), txW(String(d), fs)) + fs * .3;
  function nmW(x, fs){ const s = x.neg || x.k === "f" && x.n < 0 ? txW(MINUS, fs) : 0; return x.k === "f" ? s + fracW(Math.abs(x.n), x.d, fs * .82) : x.k === "m" ? s + txW(String(x.w), fs) + fs * .06 + fracW(x.n, x.d, fs * .74) : txW(noDot(nmT(x)), fs); }
  /* a number as it is written, middle at (x, y) */
  function nmS(sp, key, x, y, z, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, W = nmW(z, fs), T = { fs, c, o:op, fix:true, own:true, halo:false, z:o.z == null ? 3 : o.z }, neg = z.neg || z.k === "f" && z.n < 0; let x0 = x - W / 2;
    if(z.k === "f" || z.k === "m"){
      if(neg){ sp.push(txS(key + "s", x0, y + fs * .34, MINUS, Object.assign({}, T, { a:"start" }))); x0 += txW(MINUS, fs); }
      if(z.k === "m"){ sp.push(txS(key + "w", x0, y + fs * .34, String(z.w), Object.assign({}, T, { a:"start" }))); x0 += txW(String(z.w), fs) + fs * .06; }
      fracS(sp, key, x0, y, Math.abs(z.n), z.d, { fs:fs * (z.k === "m" ? .74 : .82), c, o:op, a:"start", z:T.z, halo:false });
    } else dtS(sp, key + "t", x, y + fs * .34, nmT(z), fs, { c, o:op, halo:false, z:T.z });
    return { x0:x - W / 2, x1:x + W / 2, w:W };
  }
  /* a bar cut into parts. F = { x, y, w (one whole), h }. o = { n of d shaded, W wholes drawn, c colour, f its pale colour, show how much of the shading is there (0 to 1), cut how much of the cuts,
       m each part cut into m more, mt how far those cuts have come · g parts joined into groups of g, gt how far · thin no heavy lines · hat [from, to, colour] hatched · flat the wholes not marked } */
  function barP(sp, key, F, o){
    const W = o.W || 1, d = o.d, m = o.m || 1, mt = o.mt == null ? 0 : o.mt, g = o.g || 1, gt = o.gt == null ? 0 : o.gt, cut = o.cut == null ? 1 : o.cut, show = o.show == null ? 1 : o.show, c = o.c || COL.start, f = o.f || "#bfdbfe", x1 = F.x + F.w * W, r = Math.min(7, F.h * .16); let s = "";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="#fff"/>`;
    const id = `cp${key}${qKey}${G.card ? "c" : ""}`; s += `<clipPath id="${id}"><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}"/></clipPath><g clip-path="url(#${id})">`;
    const nx = o.n / d * F.w * show; if(nx > .2) s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(nx)}" height="${f1(F.h)}" fill="${f}"/>`;
    if(o.hat){ const [a, b, hc] = o.hat, xa = F.x + a * F.w, xb = F.x + b * F.w; s += `<rect x="${f1(xa)}" y="${f1(F.y)}" width="${f1(xb - xa)}" height="${f1(F.h)}" fill="${hc}" opacity=".16"/>`; for(let x = xa - F.h; x < xb; x += 9) s += `<line x1="${f1(Math.max(x, xa))}" y1="${f1(F.y + F.h - Math.max(0, xa - x))}" x2="${f1(Math.min(x + F.h, xb))}" y2="${f1(F.y + F.h - (Math.min(x + F.h, xb) - x))}" stroke="${hc}" stroke-width="1.6" opacity=".7"/>`; }
    const px = F.w / d; let L = "";
    if(cut > .01) for(let i = 1, fine = px < 3.2 && d % 10 === 0; i < d * W - 1e-9; i++){ if(fine && i % 10) continue; const keep = i % d === 0 || g === 1 || i % g === 0, a = keep ? 1 : 1 - gt; if(a < .02) continue; const x = F.x + i * px, wh = i % d === 0 && !o.flat; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * (wh ? 1 : cut))}" stroke="${wh ? COL.ink : c}" stroke-width="${wh ? 2.6 : px < 9 ? 1 : px < 18 ? 1.4 : 2}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}/>`; }
    if(m > 1 && mt > .01 && px / m >= 3.2){ const pm = px / m; for(let i = 0; i < d * W - 1e-9; i++) for(let j = 1; j < m; j++){ const x = F.x + i * px + j * pm; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * mt)}" stroke="${COL.times}" stroke-width="${pm < 5 ? .7 : pm < 9 ? 1 : 1.5}"${pm < 5 ? ` opacity=".7"` : ""}/>`; } }
    s += L + "</g>";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="none" stroke="${o.ed || COL.line}" stroke-width="2.4"/>`;
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o, keep:o.keep === false ? undefined : { x0:F.x, x1, y0:F.y, y1:F.y + F.h } }));
  }
  /* rods of length r laid along a length T, F = { x, y, s (one unit), h }: whole rods, then what is left over */
  function rodS(sp, key, F, T, r, o){
    o = o || {}; const n = Math.floor(T / r + 1e-9), left = r6(T - n * r), upto = o.t == null ? 1 : o.t, c = o.c || COL.tealD; let s = "", shown = upto * (n + (left > 0 ? 1 : 0));
    for(let i = 0; i < n; i++){ const a = clamp(shown - i, 0, 1); if(a <= 0) break; const x = F.x + i * r * F.s; s += `<rect x="${f1(x + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, r * F.s - 1.6))}" height="${f1(F.h)}" rx="${f1(Math.min(5, F.h * .2, r * F.s * .3))}" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${c}" stroke-width="1.5" opacity="${a.toFixed(2)}"/>`; }
    if(left > 0){ const a = clamp(shown - n, 0, 1), xa = F.x + n * r * F.s, xb = F.x + T * F.s; if(a > 0){ s += `<g opacity="${a.toFixed(2)}"><rect x="${f1(xa + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, xb - xa - 1.6))}" height="${f1(F.h)}" fill="#fee2e2" stroke="${COL.red}" stroke-width="1.5" stroke-dasharray="4 3"/></g>`; } }
    sp.push(rawS(key, s, { z:1, o:o.o == null ? 1 : o.o }));
    const fs = Math.min(G.u * .86, F.h * .62), lab = String(r); if(upto >= 1 && r * F.s > txW(lab, fs) + 5) for(let i = 0; i < n; i++) if(n < 13 || i % 2 === 0) sp.push(txS(key + "n" + i, F.x + (i + .5) * r * F.s, F.y + F.h / 2 + fs * .34, lab, { fs, c:"#115e59", fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    if(left > 0 && upto >= 1 && left * F.s > txW(vs(left), fs) + 3) sp.push(txS(key + "L", F.x + (n * r + left / 2) * F.s, F.y + F.h / 2 + fs * .34, vs(left), { fs, c:COL.red, fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    return { n, left };
  }
  /* a number line. F = { x0, x1, y, a, b }: a and b are the numbers at its ends */
  const nlF = (x0, x1, y, a, b) => ({ x0, x1, y, a, b, X:v => x0 + (v - a) / (b - a) * (x1 - x0), V:x => a + (x - x0) / (x1 - x0) * (b - a) });
  /* o = { big:[values with a number], lab(v), small: a mark every so often } */
  function nlS(sp, key, F, o){
    const u = G.u; let s = `<line x1="${f1(F.x0 - u * .5)}" y1="${f1(F.y)}" x2="${f1(F.x1 + u * .5)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`;
    if(o.small){ const px = o.small / (F.b - F.a) * (F.x1 - F.x0); if(px > 4) for(let i = Math.ceil(F.a / o.small - 1e-6); i * o.small <= F.b + 1e-6; i++){ const x = F.X(i * o.small); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .28)}" x2="${f1(x)}" y2="${f1(F.y + u * .28)}" stroke="${COL.soft}" stroke-width="1.5"/>`; } }
    const B = o.big.filter(v => v >= F.a - 1e-9 && v <= F.b + 1e-9); B.forEach(v => { const x = F.X(v); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .5)}" x2="${f1(x)}" y2="${f1(F.y + u * .5)}" stroke="${COL.line}" stroke-width="2.6"/>`; });
    sp.push(rawS(key, s, { z:0, o:o.o == null ? 1 : o.o, lines:[{ x1:F.x0, y1:F.y, x2:F.x1, y2:F.y }] }));
    B.forEach((v, i) => sp.push(txS(key + "b" + r6(v), F.X(v), F.y + u * 1.6, o.lab ? o.lab(v) : vs(v, 3), { fs:u * .92, c:COL.muted, fix:true, own:true, z:2, o:o.o == null ? 1 : o.o })));
  }
  /* a row of numbers and signs with its middle at x. L = [["f", n, d, colour, from], ["x", number, colour, from], ["t", "=", colour, from], …]; from: when it arrives, on the scale of t */
  function sumS(sp, key, x, y, L, fs, t){
    const ws = L.map(z => z[0] === "f" ? fracW(z[1], z[2], fs) : z[0] === "x" ? nmW(z[1], fs * 1.1) : txW(z[1], fs * 1.05) + (z[1].length < 2 ? fs * .5 : fs * .24)), on = L.map(z => { const f = z[0] === "f" ? z[4] : z[3]; return f == null ? 1 : clamp((t == null ? 9 : t) - f, 0, 1); }), tot = ws.reduce((a, w, i) => a + w * on[i], 0); let cx = x - tot / 2;
    L.forEach((z, i) => { const w = ws[i] * on[i], o = seg(on[i], .35, 1); if(o > 0){ if(z[0] === "f") fracS(sp, key + i, cx + w / 2, y, z[1], z[2], { fs, c:z[3], o }); else if(z[0] === "x") nmS(sp, key + i, cx + w / 2, y, z[1], { fs:fs * 1.1, c:z[2], o }); else sp.push(txS(key + i, cx + w / 2, y + fs * .36, z[1], { fs:fs * 1.05, c:z[2] || COL.ink, fix:true, own:true, o })); } cx += w; });
    return tot;
  }

  /* ---------------- questions: the first choice is the right one, then the wrong ones, each with its reason ---------------- */
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  /* a full stop after a fraction never starts the next line */
  const F1 = `<span class="fr"><span class="fn">[^<]*</span><span class="fd">[^<]*</span></span>`, STOP = new RegExp(`((?:<span class="nw">(?:[^<]|${F1}|<span class="rd">[^<]*</span>)*</span>)|${F1})([.,?;:])`, "g"), noOrph = s => typeof s === "string" ? s.replace(/…\./g, "…").replace(STOP, `<span class="nw">$1$2</span>`) : s;
  function mixAdd(add0, q){
    return (id, t, tip, o) => {
      if(o && o.ask){ const a = o.ask; if(!a.keep) a.opts = shufBy(q, a.opts, id); a.q = noOrph(a.q); Object.keys(a.why || {}).forEach(k => { a.why[k] = noOrph(a.why[k]); }); a.opts = a.opts.map(z => [z[0], noOrph(z[1]), ...z.slice(2)]); }
      if(o && typeof o.say === "string") o.say = noOrph(o.say); if(o && o.w) o.w.forEach(x => { if(typeof x.sent === "string") x.sent = noOrph(x.sent); }); add0(id, t, noOrph(tip), o);
    };
  }
  /* ---------------- the room for the picture on step k: it glides when a card comes or goes, and keeps still while something is dragged ---------------- */
  let LASTR = null; const bxM = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  function roomK(k){
    let b;
    if(G.e >= 1 || k === 0){ const id = [qKey, k, G.W, G.H].join("/"); if(k === S.step && S.drag && LASTR && LASTR.id === id) return LASTR.b; b = boxAt(k); if(k === S.step){ if(!G.wide && LASTR && LASTR.id === id && liveOn()) b.h = Math.min(b.h, LASTR.b.h); LASTR = { id, b }; } }   // on a phone a card that grows doesn't make the picture bounce
    else b = bxM(boxAt(k - 1), boxAt(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7)));
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return b;
  }
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };

  /* ---------------- steps, words on the board and challenges ---------------- */
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const LINE = (h, o) => Object.assign({ h }, o || {});
  const liveAt = k => isS(k, "live") && !G.card ? needLive() : null, capS = (sp, key, x, y, t, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .92, c:COL.muted, fix:true, own:true }, o || {})));
  /* one whole, shown above a bar */
  function wholeS(sp, F, o){ const u = G.u, y = F.y - u * .75, op = o == null ? 1 : o; sp.push(rawS("wh1", `<path d="M${f1(F.x)} ${f1(y - u * .3)}V${f1(y + u * .3)}M${f1(F.x)} ${f1(y)}H${f1(F.x + F.w)}M${f1(F.x + F.w)} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.soft}" stroke-width="1.8" fill="none"/>`, { z:0, o:op })); capS(sp, "wh1t", F.x + F.w / 2, y - u * .5, "one whole", { fs:u * .84, o:op }); }
  const chalB = (L, text, done, go) => `${text ? `<div class="chal${done ? " done" : ""}">${done ? `Done ✓ ${text}` : text}</div>` : ""}<div class="ovBtns">${chip("chal", 1, text ? done ? "Another one" : "Skip this one" : "Give me a challenge", text && done ? " go" : "")}${go || ""}</div>`;


  /* ================= relate/sqline.js: a square on the number line (Stage 4 Equations, 28 December 2026) =================
     After parts.js. x is a place on the line. The square stands on the stretch between 0 and x, so its side is how far x is from 0 and its area is x². Both are true to scale.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       sqS  { m:"sq", R, mx, x, al, sl, hd, two, pts, gh, tg }   R: the line goes from −R to R (or lo, hi) · mx the longest side there has to be room for · x where the square is (null: none) · al its area, as words · sl its side
              hd: x can be dragged (G.sl is then the line under the hand) · two:[−3, 3] a square on each side · pts:[{ x, lab, no }] answers under the line · gh:[{ s, lab, at }] dashed squares · tg:{ s, lab } a square of a wanted area
       zmS  { m:"zm", c, rows:[[0, 5], [3, 4], [3.1, 3.2]], n, x, tr, sg, tg, hf, sq }   closing in on a root: one line under another, x below each line and x² above it · n how many rows there will be · tr places tried on the last row
              xq the square of x on the first line · sg:[a, b] the part it is in · tg the wanted area's mark, on every row · hf the halfway mark · sq squares on the first line · nm its name
       cpS  { m:"cp", a, d, lab, tot, one }   a equal squares (or a part 1/d of one) with their area, and one of them picked out · miniC(kind, a) small pictures to choose from
       cvS  { m:"cv", c, R }   the areas stood up side by side: their tops make a curve, and a flat line at c meets it twice, once or never */
  const n9 = v => Math.round(v * 1e9) / 1e9, sqA = v => n9(v * v), nS = v => vs(v, 9), SQC = { f:"#ede9fe", s:"#7c3aed", k:"#5b21b6", t:"#fce7f3", ts:"#db2777", tk:"#9d174d", g:"#dcfce7", gs:"#16a34a", gk:"#14532d" };
  /* pieces with keys: what is in both pictures stays, the rest fades */
  function mixK(sp, A, B, t, op){ const sg = E => JSON.stringify(E.map(s => [s.svg, s.h, s.x, s.y, s.list, s.c])); op = op == null ? 1 : op; Object.keys(A).forEach(k => { if(t < 1 && (!B[k] || sg(A[k]) !== sg(B[k]))) A[k].forEach(s => sp.push(Object.assign({}, s, { k:s.k + "~", o:(s.o == null ? 1 : s.o) * op * (1 - seg(t, 0, .45)), hide:null }))); }); Object.keys(B).forEach(k => { const same = t >= 1 || A[k] && sg(A[k]) === sg(B[k]); B[k].forEach(s => sp.push(Object.assign({}, s, { o:(s.o == null ? 1 : s.o) * op * (same ? 1 : seg(t, .45, 1)) }))); }); }
  const boxR = (x, y, w, h, f, c, sw, d, rx) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}${rx ? ` rx="${rx}"` : ""}/>`;
  const pillS = (k, x, y, h, fs, f, s, c, o) => { const p = txS(k, x, y, h, Object.assign({ fs, bg:f, bc:s, c, fix:true, own:true, z:4 }, o || {})), b = boxOf(p); p.hide = { x0:b.x0 - 5, x1:b.x1 + 5, y0:b.y0, y1:b.y1 }; return p; };

  function sqF(b, M){
    const u = G.u, lo = M.lo == null ? -M.R : M.lo, hi = M.hi == null ? M.R : M.hi, bot = u * 3.6, top = u * 1.7, U = Math.min((b.w - u * 1.4) / (hi - lo), (b.h - bot - top) / M.mx), w = U * (hi - lo), x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - top - M.mx * U) * .45;
    return { U, lo, hi, y, x0, x1:x0 + w, X:v => x0 + (v - lo) * U, V:x => lo + (x - x0) / U };
  }
  /* the square itself, with its unit squares */
  function oneSq(F, x, f, c, k, dash){
    const s = Math.abs(x) * F.U, X0 = F.X(0), l = x < 0 ? X0 - s : X0; if(s < .6) return "";
    let g = ""; if(F.U > 5 && !dash) for(let i = 1; i < Math.abs(x) - 1e-9; i++){ const q = i * F.U, xx = x < 0 ? X0 - q : X0 + q; g += `M${f1(xx)} ${f1(F.y)}V${f1(F.y - s)}M${f1(l)} ${f1(F.y - q)}H${f1(l + s)}`; }
    return boxR(l, F.y - s, s, s, f, c, dash ? 2 : 2.6, dash) + (g ? `<path d="${g}" stroke="${c}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : "");
  }
  function sqLab(sp, key, F, x, al, col, op, small, pair){
    if(!al || op < .02) return; const u = G.u, s = Math.abs(x) * F.U, cx = F.X(x / 2), num = al.replace(/^area /, ""), fit = w => s > w + u * .7; let fs = Math.min(u * (small ? 1.15 : 1.4), 30), h = al; if(!fit(txW(h, fs)) || s < fs * 1.5) h = num;
    const ins = fit(txW(h, fs)) && s > fs * 1.5; if(!ins) h = al; const sd = pair && !ins && txW(h, u * 1.05) > s - 2; sp.push(txS(key, sd ? F.X(0) + (x < 0 ? -4 : 4) : cx, ins ? F.y - s / 2 + fs * .34 : F.y - s - u * .55, h, { fs:ins ? fs : u * 1.05, c:col, a:sd ? x < 0 ? "end" : "start" : "middle", fix:true, own:true, z:3, o:op, halo:!ins }));
  }
  function lineNums(F, fs, sm){ const w = Math.max(txW(nS(Math.ceil(F.lo)), fs), txW(nS(Math.floor(F.hi)), fs)) + 7, st = [1, 2, 5, 10, 20, 50].find(z => z * F.U > w) || 100, L = []; let s = ""; for(let i = Math.ceil(F.lo); i <= F.hi + 1e-9; i++){ const x = F.X(i), big = i % st === 0; s += `<path d="M${f1(x)} ${f1(F.y - (i === 0 ? G.u * .75 : G.u * .3))}V${f1(F.y + (i === 0 ? G.u * .75 : big ? G.u * .42 : G.u * .25))}" stroke="${i === 0 ? COL.ink : COL.line}" stroke-width="${i === 0 ? 3 : 1.8}"/>`; if(big) L.push({ x, y:F.y + G.u * 1.72, h:nS(i), a:"middle" }); if(sm && F.U * sm > 7) for(let j = sm; j < 1 - 1e-9; j += sm) if(i + j < F.hi) s += `<path d="M${f1(F.X(i + j))} ${f1(F.y)}V${f1(F.y + G.u * .2)}" stroke="${COL.soft}" stroke-width="1.3"/>`; } return [s, L]; }
  function sqS(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, mv = (k, d) => A[k] == null && B[k] == null ? d : lerp(A[k] == null ? B[k] : A[k], B[k] == null ? A[k] : B[k], t), M = { R:mv("R", 5), mx:mv("mx", 5) }; if(A.lo != null || B.lo != null) Object.assign(M, { lo:mv("lo", 0), hi:mv("hi", 5) }); const F = sqF(b, M), ky = o.key || "";
    const [ln, L] = lineNums(F, u * .95, B.sm); sp.push(rawS(ky + "sqL", `<path d="M${f1(F.x0 - u * .5)} ${f1(F.y)}H${f1(F.x1 + u * .5)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>${ln}`, { z:2, o:op }), { t:"nums", k:ky + "sqN", list:L, fs:u * .95, o:op, z:1 });
    const parts_ = S1 => { const E = {}; (S1.gh || []).forEach((g, i) => { const s = g.s * F.U, sm = i === 0; E["g" + r6(g.s)] = [rawS(ky + "gh" + r6(g.s), oneSq(F, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), txS(ky + "gl" + r6(g.s), sm ? F.X(0) + u * .55 : F.X(g.s), sm ? F.y - u * .75 : F.y - s - u * .5, g.lab, { fs:u * 1.05, c:"#475569", a:sm ? "start" : "end", fix:true, own:true, z:3 })]; });
      if(S1.tg){ const g = S1.tg, q = []; sqLab(q, ky + "tgl", F, g.s, g.lab, SQC.tk, 1); E.tg = [rawS(ky + "tg", oneSq(F, g.s, SQC.t, SQC.ts, 0), { z:0 })].concat(q); }
      if(S1.two) S1.two.forEach(v => { const q = []; sqLab(q, ky + "twl" + (v < 0 ? "n" : "p"), F, v, S1.al2, SQC.gk, 1, false, S1.two.length > 1); E["w" + r6(v)] = [rawS(ky + "tw" + (v < 0 ? "n" : "p"), oneSq(F, v, SQC.g, SQC.gs, 0), { z:0 })].concat(q); });
      const P = S1.pts || [], close = P.length > 1 && F.X(P[1].x) - F.X(P[0].x) < txW(P[0].lab, u * 1.05) / 2 + txW(P[1].lab, u * 1.05) / 2 + u * 1.3; P.forEach((p, i) => { const x = F.X(p.x), no = p.no, dx = close ? (i ? 1 : -1) * (txW(p.lab, u * 1.05) / 2 + u * .5 - Math.min(u, Math.abs(p.x) * F.U)) : 0; E["p" + r6(p.x) + p.lab + (no ? "n" : "")] = [no ? rawS(ky + "pd" + i, `<path d="M${f1(x - u * .42)} ${f1(F.y - u * .42)}l${f1(u * .84)} ${f1(u * .84)}m0 ${f1(-u * .84)}l${f1(-u * .84)} ${f1(u * .84)}" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/>`, { z:3 }) : dotS(ky + "pd" + i, [x, F.y], COL.ans, u * .42, { z:3 }), pillS(ky + "pl" + i, (w => clamp(x + dx, b.x + w, b.x + b.w - w))(txW(p.lab, u * 1.05) / 2 + u * .4), F.y + u * 2, p.lab, u * 1.05, no ? "#f1f5f9" : "#dcfce7", no ? "#cbd5e1" : "#86efac", no ? "#64748b" : "#14532d")]; });
      if(S1.say) E.say = [txS(ky + "say", b.x + b.w / 2, b.y + u * 1.25, S1.say, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
      return E; };
    mixK(sp, A === B ? {} : parts_(A), parts_(B), A === B ? 1 : t, op);
    /* the square at x: it slides from one place to the other, and its numbers are only there when it is still */
    const xa = A.x == null ? B.x : A.x, xb = B.x == null ? A.x : B.x; if(xb != null){
      const x = lerp(xa, xb, t), qa = A.x == null ? seg(t, .3, .9) : B.x == null ? 1 - seg(t, .1, .7) : 1, go = Math.abs(xa - xb) > 1e-9, la = go ? 1 - seg(t, 0, .15) : 1, lb = go ? seg(t, .85, 1) : 1; sp.push(rawS(ky + "sq", oneSq(F, x, SQC.f, SQC.s, 0), { z:0, o:op * qa }));
      const lab = (M1, xx, q, z) => { if(q < .02) return; sqLab(sp, ky + "sqA" + z, F, xx, M1.al, SQC.k, op * q * qa); if(M1.sl && Math.abs(xx) * F.U > u * 1.5) sp.push(txS(ky + "sqS" + z, F.X(xx) + (xx < 0 ? -1 : 1) * u * .5, F.y - Math.abs(xx) * F.U / 2 + u * .35, M1.sl, { fs:u * 1.05, c:SQC.k, a:xx < 0 ? "end" : "start", fix:true, own:true, z:3, o:op * q * qa })); if(M1.xl !== false) { const h = M1.xl || `~x~ = ${nS(xx)}`, w = txW(h, u * 1.05) / 2 + u * .4, px = clamp(F.X(xx), b.x + w, b.x + b.w - w), low = (M1.pts || []).some(p => Math.abs(F.X(p.x) - px) < w + txW(p.lab, u * 1.05) / 2 + u * .5); sp.push(pillS(ky + "sqX" + z, px, F.y + u * (low ? 3.2 : 1.86), h, u * 1.05, "#f5f3ff", "#c4b5fd", SQC.k, { o:op * q * qa })); } };
      if(!go) { const same = A.al === B.al && A.sl === B.sl; if(same || t >= 1) lab(B, xb, 1, ""); else { lab(A, xa, 1 - seg(t, 0, .5), "a"); lab(B, xb, seg(t, .5, 1), ""); } } else { lab(A, xa, la, "a"); lab(B, xb, lb, ""); }
      if(B.hd && t >= 1){ sp.push(hdlS(ky + "sqH", [F.X(xb), F.y], COL.live, u * .56)); } else sp.push(dotS(ky + "sqD", [F.X(x), F.y], SQC.s, u * .42, { o:op * qa, z:4 }));
    }
    if(B.hd && t >= 1 && op === 1) G.sl = { F, y:F.y, x:xb, h:Math.abs(xb) * F.U };
    return F;
  }

  /* ---------------- closing in: rows of lines, each one ten times closer ---------------- */
  const dpR = r => { const w = r[1] - r[0]; return w > 1.5 ? 0 : w > .5 ? 1 : w > .05 ? 2 : w > .005 ? 3 : 4; }, stR = r => { const w = r[1] - r[0]; return w > 1.5 ? 1 : n9(w / 10); }, fxT = (v, r) => { const d = dpR(r), s = Math.abs(v).toFixed(d); return (v < 0 ? MINUS : "") + (Math.abs(v - r[0]) < 1e-9 || Math.abs(v - r[1]) < 1e-9 ? String(+s) : s); };
  function zmG(b, M){
    const u = G.u, n = M.rows.length, big = M.sq ? b.h * (n > 2 ? .3 : n > 1 ? .42 : .64) : 0, rh = (b.h - big) / n, mL = u * 3.7, mR = u * 1.7, x0 = b.x + mL, x1 = b.x + b.w - mR;
    return M.rows.map((r, i) => { let X0 = x0, X1 = x1; const y = b.y + big + rh * i + (i === 0 && M.sq ? Math.min(rh - u * 2.1, u * (n > 1 ? 1.4 : 2)) : Math.min(rh - u * 2.1, Math.max(u * 3.7, rh * .6))); if(i === 0 && M.sq){ const U = Math.min((x1 - x0) / (r[1] - r[0]), (y - b.y - u * 1.9) / Math.sqrt(M.c) * (Math.sqrt(M.c) / Math.max(Math.sqrt(M.c), M.gm || 0))), w = U * (r[1] - r[0]); X0 = x0 + (x1 - x0 - w) / 2; X1 = X0 + w; } return { r, i, y, x0:X0, x1:X1, U:(X1 - X0) / (r[1] - r[0]), X:v => X0 + (v - r[0]) / (r[1] - r[0]) * (X1 - X0), V:x => r[0] + (x - X0) / (X1 - X0) * (r[1] - r[0]) }; });
  }
  const zmR = f => Object.assign(f, { U:(f.x1 - f.x0) / (f.r[1] - f.r[0]), X:v => f.x0 + (v - f.r[0]) / (f.r[1] - f.r[0]) * (f.x1 - f.x0), V:x => f.r[0] + (x - f.x0) / (f.x1 - f.x0) * (f.r[1] - f.r[0]) });
  function zmE(b, M, F){
    F = F || zmG(b, M); const u = G.u, E = {}, rt = (M.neg ? -1 : 1) * Math.sqrt(M.c), fs = u * .92, cA = v => sqA(v) < M.c ? "#1d4ed8" : sqA(v) > M.c ? "#c2410c" : COL.ans;
    F.forEach((f, i) => {
      const last = i === F.length - 1, st = stR(f.r), N = Math.round((f.r[1] - f.r[0]) / st), px = f.U * st, wL = Math.max(...[f.r[0], f.r[1]].map(v => txW(fxT(v + (dpR(f.r) ? st : 0), f.r), fs))) + 5, every = px > wL ? 1 : px * 2 > wL ? 2 : 5; let s = `<path d="M${f1(f.x0 - u * .35)} ${f1(f.y)}H${f1(f.x1 + u * .35)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const L = [];
      for(let j = 0; j <= N; j++){ const v = n9(f.r[0] + j * st), x = f.X(v), e = j === 0 || j === N || v === 0; s += `<path d="M${f1(x)} ${f1(f.y - u * (e ? .5 : .28))}V${f1(f.y + u * (e ? .5 : .28))}" stroke="${e ? COL.line : COL.soft}" stroke-width="${e ? 2.6 : 1.6}"/>`; if(j % every === 0 && (N - j >= every || j === N) || j === N) L.push({ x, y:f.y + u * 1.55, h:fxT(v, f.r), a:"middle" }); }
      E["r" + i] = [rawS("zr" + i, s, { z:2 }), { t:"nums", k:"zn" + i, list:L, fs, z:1, x:f.x0 }, txS("zx" + i, i === 0 && M.sq ? f.x0 - u * 1.1 : b.x + u * 1.6, f.y + u * 1.55, "~x~", { fs:u * 1.02, c:COL.times, a:"end", fix:true, own:true, z:3 }), ...(i === 0 && M.sq ? [] : [txS("zA" + i, b.x + u * 1.9, f.y - u * .95, "~x~^{2}", { fs:u * 1.02, c:COL.tealD, a:"end", fix:true, own:true, z:3 })])];
      /* the areas above the line: the two ends, and every place that was tried */
      const T = i === 0 && M.sq ? [] : [...new Set([f.r[0], f.r[1]].concat(last ? (M.tr || []).concat(M.x == null ? [] : [M.x], M.sg || []) : F[i + 1] ? F[i + 1].r : []).map(n9))].filter(v => !(last && M.hf === v) && v >= f.r[0] - 1e-9 && v <= f.r[1] + 1e-9).sort((a, c) => a - c); let pv = -1e9, up = 0;
      T.forEach(v => { const h = nS(sqA(v)), w = txW(h, fs), sd = last && M.sg ? v === n9(M.sg[0]) ? -1 : v === n9(M.sg[1]) ? 1 : 0 : last && M.tg && Math.abs(f.X(v) - f.X(rt)) < w / 2 + 5 ? Math.sign(v - rt) : 0, x = f.X(v) + sd * (w / 2 - u * .25); if(x - w / 2 < pv + 5){ up = up ? 0 : 1; } else up = 0; if(!up) pv = x + w / 2; if(up && last && M.hf != null) return; E["a" + i + "_" + v + (up ? "u" : "")] = [txS("za" + i + "_" + v, x, f.y - u * (.95 + up * 1.1), h, { fs, c:cA(v), fix:true, own:true, z:3 })].concat(up ? [rawS("zq" + i + "_" + v, `<path d="M${f1(x)} ${f1(f.y - u * 1.9)}V${f1(f.y - u * .5)}" stroke="#cbd5e1" stroke-width="1.2"/>`, { z:0 })] : []); });
      const sg = last ? M.sg : F[i + 1] && F[i + 1].r; if(sg) E["s" + i + "_" + sg[0] + "_" + sg[1]] = [rawS("zs" + i, `<path d="M${f1(f.X(sg[0]))} ${f1(f.y)}H${f1(f.X(sg[1]))}" stroke="${SQC.ts}" stroke-opacity=".5" stroke-width="${f1(u * .62)}"/>`, { z:1 })];
      if(!last){ const g = F[i + 1], a = f.X(g.r[0]), c = f.X(g.r[1]), y1 = f.y + u * 2, y2 = g.y - u * 2.1; if(y2 > y1 + 3) E["z" + i] = [rawS("zz" + i, `<path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}H${f1(g.x1)}L${f1(c)} ${f1(y1)}Z" fill="${SQC.ts}" fill-opacity=".07"/><path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}M${f1(c)} ${f1(y1)}L${f1(g.x1)} ${f1(y2)}" stroke="${SQC.ts}" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>`, { z:0 })]; }
      if(M.tg && rt >= f.r[0] - 1e-9 && rt <= f.r[1] + 1e-9 && !(i === 0 && M.sq)){ const x = f.X(rt), h = M.nm && last ? M.nm : null; E["t" + i + (h || "")] = [rawS("zt" + i, `<path d="M${f1(x)} ${f1(f.y - u * 2.75)}V${f1(f.y + u * .55)}" stroke="${SQC.ts}" stroke-width="2.8"/>`, { z:3 }), pillS("zp" + i, clamp(x, f.x0, f.x1), f.y - u * 3, nS(M.c), u * .98, SQC.t, "#f9a8d4", SQC.tk)].concat(h ? [pillS("zh" + i, x, f.y + u * 1.72, h, u * 1.02, SQC.t, "#f9a8d4", SQC.tk)] : []); }
      if(last && M.hf != null){ const x = f.X(M.hf), h = nS(sqA(M.hf)); E["h" + i] = [rawS("zf" + i, `<path d="M${f1(x)} ${f1(f.y - u * 1.75)}V${f1(f.y + u * .7)}" stroke="${COL.times}" stroke-width="2.6" stroke-dasharray="4 3"/>`, { z:3 }), pillS("zg" + i, x, f.y - u * 2.02, h, u * .92, "#f5f3ff", "#c4b5fd", SQC.k), pillS("zk" + i, x, f.y + u * 1.62, nS(M.hf), u * .92, "#f5f3ff", "#c4b5fd", SQC.k)]; }
      if(last && M.mk) M.mk.forEach((v, j) => { E["m" + v] = [dotS("zm" + j, [f.X(v), f.y], COL.times, u * .36, { z:3 })]; });
      if(last && M.x != null){ const x = f.X(M.x); E["x"] = [M.hd ? hdlS("zH", [x, f.y], COL.live, u * .52) : dotS("zD", [x, f.y], SQC.s, u * .4, { z:4 }), pillS("zX", x, f.y + u * 1.62, fxT(M.x, f.r), u * .98, "#f5f3ff", "#c4b5fd", SQC.k)]; if(M.hd) G.sl = { F:f, y:f.y, x:M.x, h:0 }; }
      if(i === 0 && M.sq && M.xq && M.x != null && !(M.tq && M.x === 0)){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; sqLab(q, "zXl", S0, M.x, `area ${nS(sqA(M.x))}`, SQC.k, 1); E.xq = [rawS("zXq", oneSq(S0, M.x, SQC.f, SQC.s, 0), { z:0 })].concat(q); }
      if(i === 0 && M.sq){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; (M.gh || []).forEach((g, j) => { E["g" + g.s] = [rawS("zgh" + j, oneSq(S0, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), j === 0 ? txS("zgl0", S0.X(0) + u * .45, f.y - u * .55, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 }) : txS("zgl1", S0.X(g.s) + u * .4, f.y - g.s * S0.U + u * .75, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 })]; }); if(M.tq && M.xq && M.x != null) E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), "none", SQC.ts, 0, "7 5"), { z:1 })]; else if(M.tq){ sqLab(q, "zql", S0, Math.sqrt(M.c), `area ${nS(M.c)}`, SQC.tk, 1, true); E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), SQC.t, SQC.ts, 0), { z:0 })].concat(q); } }
    });
    return E;
  }
  /* the rows that are in both pictures glide to their new places */
  function zmS(sp, b, A, B, t, o){
    if(A === B || t >= 1){ mixK(sp, {}, zmE(b, B), 1, o && o.o); return; }
    const FA = zmG(b, A), FB = zmG(b, B), mix = (P, Q) => P.map((f, i) => { const g = Q[i]; if(!g || g.r[0] !== f.r[0] || g.r[1] !== f.r[1]) return f; const [a, c] = P === FA ? [f, g] : [g, f]; return zmR(Object.assign({}, f, { y:lerp(a.y, c.y, t), x0:lerp(a.x0, c.x0, t), x1:lerp(a.x1, c.x1, t) })); }); mixK(sp, zmE(b, Object.assign({}, A, { hd:false }), mix(FA, FB)), zmE(b, B, mix(FB, FA)), t, o && o.o);
  }

  /* ---------------- equal squares ---------------- */
  function cpG(b, M){ const u = G.u, d = M.d || 0, n = d ? 1 : M.a, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min((b.w - u * 2) / (cols * 1.1), (b.h - u * 6.4) / (rows * 1.1), u * (d ? 15 : 9.5)), g = s * .1, w = cols * s + (cols - 1) * g, h = rows * s + (rows - 1) * g, x0 = b.x + (b.w - w) / 2, y0 = b.y + u * 3.2 + Math.max(0, (b.h - u * 6.4 - h) / 2); return { s, g, w, h, x0, y0, n, d, P:Array.from({ length:n }, (_, i) => [x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g)]) }; }
  function cpE(b, M){
    const u = G.u, g = cpG(b, M), E = {}, fs = Math.min(u * 1.7, g.s * .34);
    if(g.d){ const w = g.s / g.d, all = M.one, [x, y] = g.P[0]; E["d" + (all ? 1 : 0)] = [rawS("cd", boxR(x, y, g.s, g.s, all ? SQC.f : "#fff", SQC.s, 2.6, all ? "" : "7 5") + boxR(x, y, w, g.s, SQC.f, SQC.s, 2.6) + Array.from({ length:g.d - 1 }, (_, i) => `<path d="M${f1(x + w * (i + 1))} ${f1(y)}V${f1(y + g.s)}" stroke="${SQC.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`).join(""), { z:1 }), all ? txS("cl", x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:SQC.k, fix:true, own:true, z:3, bg:"#ede9fe" }) : txS("cl", x + w / 2, y + g.s / 2 + fs * .35, M.lab, { fs:Math.min(fs, w * .5), c:SQC.k, fix:true, own:true, z:3 })]; }
    else g.P.forEach(([x, y], i) => { const off = M.one && i > 0; E["c" + i + (off ? "o" : "") + M.lab] = [rawS("cq" + i, boxR(x, y, g.s, g.s, off ? "#f8fafc" : SQC.f, off ? COL.faint : SQC.s, off ? 2 : 2.6, off ? "6 5" : ""), { z:1 }), txS("ct" + i, x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:off ? COL.soft : SQC.k, fix:true, own:true, z:3, halo:false })]; });
    if(M.tot){ const y = g.y0 - u * .75, x0 = g.x0, x1 = g.d && !M.one ? g.x0 + g.s / g.d : g.x0 + (M.one && !g.d ? g.s : g.w); E["t" + M.tot + (M.one ? 1 : 0)] = [rawS("cb", `<path d="M${f1(x0)} ${f1(y + u * .4)}V${f1(y)}H${f1(x1)}V${f1(y + u * .4)}" stroke="${COL.soft}" stroke-width="2.2" fill="none"/>`, { z:1 }), txS("cT", Math.max((x0 + x1) / 2, b.x + txW(M.tot, u * 1.25) / 2 + 4), y - u * .55, M.tot, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3 })]; }
    if(M.cap) E["k" + M.cap] = [txS("cC", b.x + b.w / 2, g.y0 + g.h + u * 1.9, M.cap, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
    return E;
  }
  const cpS = (sp, b, A, B, t, o) => mixK(sp, A === B || t >= 1 ? {} : cpE(b, A), cpE(b, B), A === B ? 1 : t, o && o.o);
  /* small ones to choose from: n equal squares, one square n times as wide, a strip n wide and x high, part of a square */
  function miniC(kind, n, w, h){
    w = w || 210; h = h || 74; const c = SQC.s, T = (x, y, s, fs) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs}" text-anchor="middle" style="font-family:var(--mathFont);font-weight:700" fill="${SQC.k}">${s}</text>`, x2 = `<tspan font-style="italic">x</tspan><tspan dy="-.42em" font-size=".66em">2</tspan>`, xi = `<tspan font-style="italic">x</tspan>`; let s = "";
    if(kind === "sqs"){ const a = Math.min(h * .62, (w - 12) / (n * 1.14)), W = n * a * 1.14 - a * .14, x0 = (w - W) / 2, y = (h - a) / 2; for(let i = 0; i < n; i++) s += boxR(x0 + i * a * 1.14, y, a, a, SQC.f, c, 2) + (a > 17 ? T(x0 + i * a * 1.14 + a / 2, y + a / 2 + 5, x2, Math.min(16, a * .52).toFixed(1)) : ""); }
    else if(kind === "big"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + a * i / n)} ${f1(y)}V${f1(y + a)}M${f1(x)} ${f1(y + a * i / n)}H${f1(x + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; s += T(x + a / 2, h - 1, n + xi, 13) + T(x + a + 14, y + a / 2 + 4, n + xi, 13); }
    else if(kind === "strip"){ const W = Math.min(w * .7, 26 * n), a = h * .2, x = (w - W) / 2, y = h * .32; s += boxR(x, y, W, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + W * i / n)} ${f1(y)}V${f1(y + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; for(let i = 0; i < n; i++) s += T(x + W * (i + .5) / n, y + a + 15, xi, 14); s += T(x - 10, y + a / 2 + 5, "1", 13); }
    else if(kind === "part"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y, a / n, a, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    else { const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y + a - a / n, a / n, a / n, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  }

  /* ---------------- the areas stood up ---------------- */
  function cvS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, u = G.u, M = B, R = M.R, top = Math.max(R * R, M.c * 1.08), lo = Math.min(0, M.c * 1.5), H = b.h - u * 4.6, k = H / (top - lo), U = (b.w - u * 3.4) / (2 * R), cx = b.x + b.w / 2 + u * .4, y0 = b.y + u * 1.8 + top * k, X = v => cx + v * U, Y = a => y0 - a * k, n = Math.floor(R), st = U * 1 > u * 1.7 ? 1 : 2; let s = "";
    for(let i = -n; i <= n; i++){ const h = i * i * k * seg(t, .1 + .3 * Math.abs(i) / (n + 1), .6 + .3 * Math.abs(i) / (n + 1)); if(i) s += boxR(X(i) - U * .3, y0 - h, U * .6, h, SQC.f, SQC.s, 1.8); }
    s += `<path d="M${f1(X(-R))} ${f1(y0)}H${f1(X(R))}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; sp.push(rawS("cvB", s, { z:0, o:op })); const L = []; for(let i = -n; i <= n; i++) if(i % st === 0) L.push({ x:X(i), y:y0 + u * 1.5, h:nS(i), a:"middle" }); sp.push({ t:"nums", k:"cvN", list:L, fs:u * .95, o:op, z:1 });
    const q = seg(t, .6, 1), P = []; for(let i = 0; i <= 80; i++){ const x = lerp(-R, R, i / 80); P.push([X(x), Y(x * x)]); } sp.push(plS("cvC", P, COL.times, { sw:3.4, z:2, soft:true, o:op * q }));
    sp.push(rawS("cvL", `<path d="M${f1(X(-R))} ${f1(Y(M.c))}H${f1(X(R))}" stroke="${SQC.ts}" stroke-width="3"/>`, { z:2, o:op * q }), txS("cvT", M.c < 0 ? X(-R) : X(0), Y(M.c) - u * (M.c ? .55 : 1.5), `area ${nS(M.c)}`, { fs:u * 1.05, c:SQC.tk, a:M.c < 0 ? "start" : "middle", fix:true, own:true, z:3, o:op * q }));
    if(M.c >= 0){ const r = Math.sqrt(M.c); (r > 1e-9 ? [-r, r] : [0]).forEach((v, i) => { const lb = M.labs ? M.labs[i] : nS(v); sp.push(dotS("cvD" + i, [X(v), Y(M.c)], COL.ans, u * .42, { z:3, o:op * q }), rawS("cvG" + i, `<path d="M${f1(X(v))} ${f1(Y(M.c))}V${f1(y0)}" stroke="${COL.ans}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:2, o:op * q }), pillS("cvP" + i, X(v) + (r > 1e-9 && 2 * r * U < txW(lb, u * 1.02) + u * 1.4 ? (i ? 1 : -1) * (txW(lb, u * 1.02) / 2 + u * .5 - r * U) : 0), y0 + u * 1.6, lb, u * 1.02, "#dcfce7", "#86efac", "#14532d", { o:op * q })); }); }
  }


  /* ================= relate/powers.js: what an index does (Stage 4 Indices, 28 December 2026) =================
     After parts.js and sqline.js. Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       H("2 × 3^2") a row of maths as HTML (^2 or ^{12} an index, ? an empty box) · TB("2^3") the same for the board · pwV(b, n) its value · timesS(b, n) "2 × 2 × 2"
       gcS  { m:"gc", P:[panel, …] }   rings that grow. A panel is { b, n, rg, cap }: b^n dots, b in each ring, b rings in each ring after that; rg:[2, 4] only some of the rings (four 2s ringed in pairs is two 4s)
              or { add:true, b, k, cap }: k rings of b dots side by side, none inside another. From n to n + 1 the whole picture shrinks into the first ring, and the others come out of it
       rsS  { m:"rs", b, n, a, mx, h, d, cap }   b^n small cubes: n = 1 a row, 2 a square, 3 a cube, 4 a row of those cubes, 5 a square of them, 6 a cube of them. mx the highest n there has to be room for (so the size stays the same)
              h, d: how many rows, how many layers there are so far (while a class stacks them) · a copies of it (3 × 10^4) · g:[2, 2, 2] cubes of b^3 in another arrangement
       pvS  { m:"pv", D:[ones, tens, hundreds, thousands], on, cap }   a number in place value blocks, with the power of 10 under each column
       bsS  { m:"bs", P:[panel, …], ex, hl }   squares made of tiles, all to one scale. A panel is { L:[part, …], cap }: part ["sq", n, k] a square with a side of n, cut into squares with a side of k · ["lo", c] c loose tiles · ["sp", a, n] a square with a side of a + n, in its four parts · ["tk", c, n] c tiles with a square of n × n taken away
              ex:[[words, kind], …] the expression above them (kind i: an index), hl:[from, to] what the index belongs to
     mini(kind, b) small pictures to choose from: "row", "sq", "cube", "rowc", "sqc", "cubec" */
  const PWK = { b:"#6d28d9", i:"#c2410c" }, RNG = [["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#ede9fe", "#7c3aed"], ["#dbeafe", "#2563eb"], ["#fce7f3", "#db2777"], ["#dcfce7", "#16a34a"], ["#f1f5f9", "#64748b"]];
  const pwV = (b, n) => Math.round(Math.pow(b, n)), timesS = (b, n) => n < 1 ? "1" : Array(n).fill(nS(b)).join(" × ");
  const H = s => `<span class="nw eqn">${String(s).replace(/-/g, MINUS).replace(/([\d\u202F]+|\)|\?)\^(\{[^}]*\}|\d+|\?)/g, (m, a, n) => { const q = n.replace(/[{}]/g, ""); return `${a === ")" ? a : a === "?" ? '<i class="gapB"></i>' : `<span class="pB">${a}</span>`}<sup class="pI">${q === "?" ? '<i class="gapB sm"></i>' : q}</sup>`; }).replace(/(^|[\s(])\?(?=$|[\s^)])/g, '$1<i class="gapB"></i>')}</span>`;
  const TB = s => String(s).replace(/-/g, MINUS).replace(/\^(\{[^}]*\}|\d+)/g, (m, n) => `^{${n.replace(/[{}]/g, "")}}`);
  /* words on the board that shrink to fit a width */
  const fitS = (sp, key, x, y, h, w, fs, o) => { const f = Math.min(fs, w / Math.max(.5, txW(h, 1, o && o.cls))); sp.push(txS(key, x, y, h, Object.assign({ fs:f, fix:true, own:true, z:3 }, o || {}))); return f; };
  /* two sets of words in one place: the old ones go, then the new ones come */
  const swapC = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .3), "~"); if(b) f(b, seg(t, .6, 1), ""); };

  /* ---------------- rings that grow ---------------- */
  /* b circles that fit in a circle with a radius of 1: their radius and their middles */
  function packC(b){
    if(b === 1) return { r:.72, p:[[0, 0]] };
    const c = b > 6, m = c ? b - 1 : b, s = Math.sin(Math.PI / m), r = s / (1 + s), p = c ? [[0, 0]] : []; for(let i = 0; i < m; i++){ const a = -Math.PI / 2 + i * 2 * Math.PI / m + (b === 4 ? Math.PI / 4 : 0); p.push([(1 - r) * Math.cos(a), (1 - r) * Math.sin(a)]); } return { r, p };
  }
  /* twos are long rings, side by side and then one above the other, so that 64 dots still fit. Sizes with a dot's place as 1 */
  const padB = l => .13 + .06 * l, SZB = [[1, 1]]; for(let l = 1; l < 8; l++){ const [w, h] = SZB[l - 1], p = padB(l); SZB.push(l % 2 ? [2 * w + 3 * p, h + 2 * p] : [w + 2 * p, 2 * h + 3 * p]); }
  const unB = l => 2 / Math.max(...SZB[l]), KDC = new Map(), LAYC = new Map(), dotF = n => n < 4 ? .5 : n === 4 ? .58 : .68;   // dots a little larger when there are many
  /* the b things inside a ring of level l: f how large each one is, p where its middle is. A ring's long side goes from −1 to 1 */
  function kidC(b, l){ const key = b + "/" + l; let k = KDC.get(key); if(k) return k; if(b === 2){ const p = padB(l), [w, h] = SZB[l - 1], u = unB(l), d = ((l % 2 ? w : h) + p) / 2 * u; k = { f:u / unB(l - 1), p:l % 2 ? [[-d, 0], [d, 0]] : [[0, -d], [0, d]] }; } else { const q = packC(b); k = { f:q.r * .92, p:q.p }; } KDC.set(key, k); return k; }
  const extC = (b, n) => b === 2 ? SZB[n].map(v => v * unB(n) / 2) : [1, 1];   // half its width and half its height
  /* everything in a ring: rings by level (1 is the smallest) and dots */
  function layC(b, n){
    const key = b + "/" + n; let L = LAYC.get(key); if(L) return L; L = { rings:{}, dots:[] };
    const rec = (l, x, y, r) => { if(l === 0){ L.dots.push([x, y, r * .5]); L.cr = r; return; } (L.rings[l] = L.rings[l] || []).push([x, y, r]); const k = kidC(b, l); k.p.forEach(q => rec(l - 1, x + q[0] * r, y + q[1] * r, k.f * r)); }; rec(n, 0, 0, 1);
    const f = v => +v.toFixed(5), c = (q, z) => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}"${z}/>`; L.sv = {}; Object.keys(L.rings).forEach(l => { L.sv[l] = L.rings[l].map(q => shpC(b, +l, q)).join(""); }); L.ds = L.dots.map(q => c(q, "")).join(""); LAYC.set(key, L); return L;
  }
  const shpC = (b, l, q, z) => { const f = v => +v.toFixed(5); if(b !== 2) return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}" vector-effect="non-scaling-stroke"/>`; const [w, h] = extC(b, l).map(v => v * q[2]); return `<rect x="${f(q[0] - w)}" y="${f(q[1] - h)}" width="${f(2 * w)}" height="${f(2 * h)}" rx="${f(Math.min(w, h) * (l === 1 ? 1 : .5))}" vector-effect="non-scaling-stroke"/>`; };
  const grpC = (x, y, r, inn) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${r.toFixed(3)})">${inn}</g>`;
  /* one picture of b^n dots, its middle at x, y */
  function oneC(sp, key, x, y, R, b, n, rg, op, rb, tr, df){
    const L = layC(b, n), sw = l => (l === n ? 2.6 : 2).toFixed(1); for(let l = n; l >= 1; l--){ const on = !rg || rg.includes(l) ? 1 : 0, was = !rb || rb.includes(l) ? 1 : 0, o = op * lerp(was, on, tr == null ? 1 : tr); if(o > .01) sp.push(rawS(`${key}r${l}`, grpC(x, y, R, `<g fill="${RNG[l - 1][0]}" stroke="${RNG[l - 1][1]}" stroke-width="${sw(l)}">${L.sv[l]}</g>`), { z:1, o })); }
    const f = (df || dotF(n)) - .5; sp.push(rawS(key + "d", grpC(x, y, R, `<g fill="#1e293b"${f > .001 ? ` stroke="#1e293b" stroke-width="${(f * L.cr).toFixed(5)}"` : ""}>${L.ds}</g>`), { z:1, o:op }));
  }
  const gcBox = (b, P) => { const u = G.u, cp = u * 2.5, n = P.length; if(n === 1) return [{ x:b.x, y:b.y, w:b.w, h:b.h - cp, cy:b.y + b.h - cp }]; const row = b.w > b.h * .72, g = u * 1.2; return P.map((p, i) => row ? { x:b.x + i * (b.w + g) / n, y:b.y, w:(b.w + g) / n - g, h:b.h - cp, cy:b.y + b.h - cp } : { x:b.x, y:b.y + i * b.h / n, w:b.w, h:b.h / n - cp, cy:b.y + (i + 1) * b.h / n - cp }); };
  /* one ring of 2 or 3 on its own is as large as it will be when there are 2 or 3 of them, so nothing shrinks (and two very large dots in a ring look like a face) */
  const cirIn = (q, b, n) => { const e = b ? extC(b, n) : [1, 1], R0 = Math.min(q.w / 2 / e[0], q.h / 2 / e[1]) * .97, R = n === 1 && (b === 2 || b === 3) ? Math.min(R0, cirIn(q, b, 2).R * kidC(b, 2).f) : R0; return { x:q.x + q.w / 2, y:q.y + q.h / 2, R }; };
  const capC = (sp, key, q, a, b, t, op) => swapC(a, b, t, (h, p, k) => { if(p > .02) fitS(sp, key + "c" + k, q.x + q.w / 2, q.cy + G.u * 1.6, TB(h), q.w, G.u * 1.45, { c:COL.ink, o:op * p }); });
  /* k rings of b dots, none inside another: like the smallest rings of the picture beside it, when there is one */
  function addC(sp, key, q, b, k, op, like, ka, t){
    const n = Math.max(k, ka || 0), hy = extC(b, 1)[1], dw = 2.14, dh = 2.14 * hy, fit = c => Math.min(q.w / (c * dw), q.h / (Math.ceil(n / c) * dh)); let best = 0; for(let c = 1; c <= n; c++) best = Math.max(best, fit(c)); let r = Math.min(best, like || 1e9, G.u * 4.4); if(like && r < G.u * .9) r = Math.min(best, G.u * .9);
    const OK = []; for(let c = 1; c <= n; c++) if(fit(c) >= r - 1e-6) OK.push(c); let c = OK[0]; OK.forEach(z => { const a = z => Math.abs(Math.log(z * dw / (Math.ceil(n / z) * dh))) + (n % z ? .35 : 0); if(a(z) < a(c)) c = z; }); if(n <= 5 && OK.includes(n) && hy > .8) c = n; const rw = Math.ceil(n / c), D = r * dw, E = r * dh, y0 = q.y + q.h / 2 - rw * E / 2;
    for(let i = 0; i < n; i++){ const j = Math.floor(i / c), m = j === rw - 1 ? n - j * c : c, x = q.x + q.w / 2 - m * D / 2 + (i % c + .5) * D, y = y0 + (j + .5) * E, o = i < k ? i < (ka == null ? k : ka) ? 1 : seg(t, .3, 1) : 1 - seg(t, 0, .5); if(o > .01) oneC(sp, `${key}a${i}`, x, y, r, b, 1, null, op * o); }
  }
  function gcS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, Pa = A.P, Pb = B.P, Qa = gcBox(b, Pa), Qb = gcBox(b, Pb), z = t >= 1, small = (P, Q) => { const i = P.findIndex(p => !p.add); return i < 0 ? null : cirIn(Q[i], P[i].b, P[i].n).R * layC(P[i].b, P[i].n).rings[1][0][2]; };
    const one = (key, q, p, o1, rb, tr) => { const C = cirIn(q, p.b, p.n); oneC(sp, key, C.x, C.y, C.R, p.b, p.n, p.rg, o1, rb, tr); };
    Pb.forEach((p, i) => {
      const w = Pa[i], qb = Qb[i], qa = w ? Qa[i] : qb, q = z ? qb : { x:lerp(qa.x, qb.x, t), y:lerp(qa.y, qb.y, t), w:lerp(qa.w, qb.w, t), h:lerp(qa.h, qb.h, t), cy:lerp(qa.cy, qb.cy, t) }, key = "g" + i, nw = w ? 1 : seg(t, .4, 1); if(!w && nw < .01) return;
      if(p.add){ if(w && w.add && w.b === p.b) addC(sp, key, q, p.b, p.k, op, small(Pb, Qb), w.k, z ? 1 : t); else { if(w && !z) one(key + "o", q, w, op * (1 - seg(t, 0, .4))); addC(sp, key, q, p.b, p.k, op * (w && !z ? seg(t, .4, 1) : nw), small(Pb, Qb)); } }
      else if(z || !w || w.add || w.b !== p.b || Math.abs(w.n - p.n) > 1){ if(w && !z){ if(w.add) addC(sp, key + "o", q, w.b, w.k, op * (1 - seg(t, 0, .4)), null); else one(key + "o", q, w, op * (1 - seg(t, 0, .4))); } one(key, q, p, op * (w && !z ? seg(t, .4, 1) : nw)); }
      else if(w.n === p.n) one(key, q, p, op, w.rg, seg(t, .1, .9));
      else { const up = p.n > w.n, lo = up ? w.n : p.n, e = up ? t : 1 - t, k = kidC(p.b, lo + 1), Ca = cirIn(q, p.b, lo), Cb = cirIn(q, p.b, lo + 1), a = ease(seg(e, 0, .62)), f = Cb.R * k.f, at = j => [Cb.x + k.p[j][0] * Cb.R, Cb.y + k.p[j][1] * Cb.R], T0 = [lerp(Ca.x, at(0)[0], a), lerp(Ca.y, at(0)[1], a), lerp(Ca.R, f, a)], ro = seg(e, .5, .9);   // the whole picture goes into the first ring, and the others come out of it
        if(ro > .01) sp.push(rawS(`${key}r${lo + 1}`, grpC(Cb.x, Cb.y, Cb.R, `<g fill="${RNG[lo][0]}" stroke="${RNG[lo][1]}" stroke-width="2.6">${shpC(p.b, lo + 1, [0, 0, 1])}</g>`), { z:1, o:op * ro }));
        k.p.forEach((q0, j) => { const m = ease(seg(e, .3, .95)), P = j ? at(j) : null, x = j ? lerp(T0[0], P[0], m) : T0[0], y = j ? lerp(T0[1], P[1], m) : T0[1], r = j ? lerp(T0[2], f, m) : T0[2], oo = j ? seg(e, .3, .5) : 1; if(oo > .01) oneC(sp, `${key}k${j}`, x, y, r, p.b, lo, null, op * oo, null, null, lerp(dotF(lo), dotF(lo + 1), e)); }); }
      capC(sp, key, q, w && w.cap, p.cap, z ? 1 : t, op * nw);
    });
    if(!z) Pa.slice(Pb.length).forEach((w, i) => { const q = Qa[Pb.length + i], oo = op * (1 - seg(t, 0, .4)); if(w.add) addC(sp, "gx" + i, q, w.b, w.k, oo, small(Pa, Qa)); else one("gx" + i, q, w, oo); capC(sp, "gx" + i, q, w.cap, w.cap, 1, oo); });
  }

  /* ---------------- a row, a square, a cube ---------------- */
  const DX = .4, DY = .34, CB = { f:"#ddd6fe", t:"#f5f3ff", s:"#c4b5fd", l:"#6d28d9" };
  /* a block w across, h up and d back, its front corner at x, y (the bottom left); U is the size of a small cube. cells: lines round every small cube */
  function blkO(x, y, U, w, h, d, cells, C){
    C = C || CB; const W = w * U, h1 = h * U, dx = d * U * DX, dy = d * U * DY, p = (a, b) => `${f1(a)} ${f1(b)}`; let s = `<path d="M${p(x, y - h1)}L${p(x + dx, y - h1 - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.t}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${p(x + W, y)}L${p(x + W + dx, y - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.s}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><rect x="${f1(x)}" y="${f1(y - h1)}" width="${f1(W)}" height="${f1(h1)}" fill="${C.f}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if(cells && U >= 2.6){ let g = ""; for(let i = 1; i < w - 1e-6; i++) g += `M${p(x + i * U, y)}V${f1(y - h1)}l${p(dx, -dy)}`; for(let i = 1; i < h - 1e-6; i++) g += `M${p(x, y - i * U)}H${f1(x + W)}l${p(dx, -dy)}`; for(let i = 1; i < d - 1e-6; i++){ const a = i * U * DX, c = i * U * DY; g += `M${p(x + a, y - h1 - c)}h${f1(W)}v${f1(h1)}`; } if(g) s += `<path d="${g}" fill="none" stroke="${C.l}" stroke-opacity="${U < 7 ? .32 : .62}" stroke-width="${U < 7 ? .8 : 1.2}"/>`; }
    return s;
  }
  const spanO = (w, h, d) => [w + d * DX, h + d * DY], tierO = n => n > 3 ? 2 : 1, shpO = (n, b) => { const k = n < 1 ? 0 : (n - 1) % 3 + 1; return [k > 0 ? b : 1, k > 1 ? b : 1, k > 2 ? b : 1]; }, GAPO = .16;
  /* copies of one shape: the arrangement that lets them be largest */
  function copO(a, w, h, W, H){ let best = null; const g = Math.max(w, h) * .12 + .3; for(let c = 1; c <= a; c++){ const r = Math.ceil(a / c), U = Math.min(W / (c * w + (c - 1) * g), H / (r * h + (r - 1) * g)); if(!best || U > best.U + 1e-9) best = { U, c, r, g }; } return best; }
  function rsF(b, M){
    const u = G.u, cap_ = u * 2.5, H = b.h - cap_, W = b.w - u * .6, mx = Math.max(M.mx || M.n, M.n), T = tierO(M.n), S1 = M.b, a = M.a || 1; let w, h, U, full;
    if(M.g){ const big = M.b; full = spanO(M.g[0] * (1 + GAPO) - GAPO, M.g[1] * (1 + GAPO) - GAPO, M.g[2] * (1 + GAPO) - GAPO).map(v => v * big); }
    else if(T === 1){ const e = shpO(Math.min(3, mx), S1); full = spanO(...e); if(a > 1) full = spanO(...shpO(M.n, S1)); }
    else { const e = shpO(M.n, S1); full = spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * S1); }
    const C = copO(a, full[0], full[1], W, H * .98); U = Math.min(C.U, u * (T === 1 && a === 1 ? 4.2 : 9)); return { U, C, full, x:b.x + b.w / 2, y:b.y + H / 2, cy:b.y + H, W:b.w };
  }
  /* the picture itself, as [svg, …] pieces with their opacity. e: 0 → 1 the last kind of growth */
  function rsP(F, M, x0, y0, from, e){
    const S1 = M.b, U = F.U, out = [];
    if(M.g || tierO(M.n) === 2){ const g = M.g || shpO(M.n, S1), D = S1 * U * (1 + GAPO), was = from || g, cells = S1 * S1 * S1 <= 1000 && U >= 2.6 && g[0] * g[1] * g[2] <= 100; for(let k = g[2] - 1; k >= 0; k--) for(let j = 0; j < g[1]; j++) for(let i = 0; i < g[0]; i++){ const nw = i >= was[0] || j >= was[1] || k >= was[2], q = nw ? (i >= was[0] ? i : j >= was[1] ? j : k) / Math.max(1, (i >= was[0] ? g[0] : j >= was[1] ? g[1] : g[2])) : 0, o = nw ? seg(e, q * .7, q * .7 + .3) : 1; if(o > .01) out.push([blkO(x0 + i * D + k * D * DX, y0 - j * D - k * D * DY, U, S1, S1, S1, cells), o]); } return out; }
    const s = shpO(M.n, S1), h = M.h == null ? s[1] : M.h, d = M.d == null ? s[2] : M.d, f = from || [s[0], h, d]; out.push([blkO(x0, y0, U, lerp(f[0], s[0], e), lerp(f[1], h, e), lerp(f[2], d, e), true), 1]); return out;
  }
  const sizO = (F, M) => { const S1 = M.b; if(M.g || tierO(M.n) === 2) return F.full; const s = shpO(M.n, S1); return spanO(s[0], M.h == null ? s[1] : Math.max(1, M.h), M.d == null ? s[2] : Math.max(1, M.d)); };
  function rsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, F = rsF(b, B), Fa = rsF(b, A), a = B.a || 1, put = (key, M, F1, from, e, q) => { const n = M.a || 1, sz = sizO(F1, M), w = sz[0] * F1.U, h = sz[1] * F1.U, C = F1.C, gx = C.g * F1.U, cw = F1.full[0] * F1.U, ch = F1.full[1] * F1.U; let sv = new Map(); for(let i = 0; i < n; i++){ const c = i % C.c, r = Math.floor(i / C.c), m = r === C.r - 1 ? n - r * C.c : C.c, x = n === 1 ? F1.x - w / 2 : F1.x - (m * cw + (m - 1) * gx) / 2 + c * (cw + gx) + (cw - w) / 2, y = n === 1 ? F1.y + h / 2 : F1.y - (C.r * ch + (C.r - 1) * gx) / 2 + r * (ch + gx) + (ch + h) / 2; rsP(F1, M, x, y, from, e).forEach(([s, oo]) => { const k = oo.toFixed(2); sv.set(k, (sv.get(k) || "") + s); }); } let j = 0; sv.forEach((s, k) => { sp.push(rawS(`${key}${j++}`, s, { z:1, o:op * q * +k })); }); };
    const same = JSON.stringify([A.b, A.n, A.a, A.h, A.d, A.g]) === JSON.stringify([B.b, B.n, B.a, B.h, B.d, B.g]);
    if(z || same) put("rs", B, F, null, 1, 1);
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === tierO(B.n) && Math.abs(F.U - Fa.U) < .01 && tierO(B.n) === 1){ const s = shpO(A.n, A.b), f = [s[0], A.h == null ? s[1] : A.h, A.d == null ? s[2] : A.d]; const M = Object.assign({}, B, { h:lerp(f[1], B.h == null ? shpO(B.n, B.b)[1] : B.h, t), d:lerp(f[2], B.d == null ? shpO(B.n, B.b)[2] : B.d, t) }), S0 = Object.assign({}, B, { n:3 }), w = shpO(B.n, B.b)[0], sz = spanO(lerp(f[0], w, t), Math.max(M.h, .01), Math.max(M.d, .01)); sp.push(rawS("rs0", blkO(F.x - sz[0] * F.U / 2, F.y + sz[1] * F.U / 2, F.U, lerp(f[0], w, t), M.h, M.d, true), { z:1, o:op })); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && A.n === 3 && B.n === 4 && A.h == null && A.d == null){   // the cube shrinks into the first of a row of them
      const S1 = B.b, e = ease(seg(t, 0, .55)), sa = sizO(Fa, A), sb = F.full, xa = Fa.x - sa[0] * Fa.U / 2, ya = Fa.y + sa[1] * Fa.U / 2, xb = F.x - sb[0] * F.U / 2, yb = F.y + sb[1] * F.U / 2; if(t < .55) sp.push(rawS("rs0", blkO(lerp(xa, xb, e), lerp(ya, yb, e), lerp(Fa.U, F.U, e), S1, S1, S1, true), { z:1, o:op })); else put("rs", B, F, [1, 1, 1], seg(t, .55, 1), 1); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === 2 && B.n === A.n + 1) { const e = seg(t, .3, 1); if(t < .3) put("rsa", A, Fa, null, 1, 1 - seg(t, .1, .3)); put("rs", B, F, shpO(A.n, A.b), e, seg(t, .1, .3)); }
    else { put("rsa", A, Fa, null, 1, 1 - seg(t, 0, .4)); put("rs", B, F, null, 1, seg(t, .4, .9)); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "rsC" + k, F.x, F.cy + G.u * 1.6, TB(h), F.W, G.u * 1.45, { c:COL.ink, o:op * p }); });
  }
  /* a number in place value blocks */
  function pvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, D = B.D, n = D.length, z = t >= 1, cp = u * 2.6, bw = b.w - u * .6, P = []; const sh = [[1, 1, 1], [1, 10, 1], [10, 10, 1], [10, 10, 10]], sz = sh.map(s => spanO(...s)), ws = D.map((d, i) => i >= 3 ? 2.3 : i === 2 ? 2 : 1.25), tot = ws.reduce((a, v) => a + v, 0); let x = b.x + u * .3; for(let i = n - 1; i >= 0; i--){ const w = bw * ws[i] / tot; P[i] = { x, w }; x += w; }
    const hh = b.h - cp - u * .4, U = Math.min(...D.map((d, i) => d ? i === 0 ? 1e9 : copO(d, sz[i][0], sz[i][1], P[i].w - u * .9, hh).U : 1e9), u * 1.2);
    D.forEach((d, i) => { const q = P[i], on = B.on == null || B.on === i, oa = A.on == null || A.on === i, f = lerp(oa ? 1 : .22, on ? 1 : .22, z ? 1 : t); if(d){ const U1 = i === 0 ? Math.min(U * 1, 40) : U, C = i === 0 ? { c:Math.min(3, d), r:Math.ceil(d / Math.min(3, d)), g:.7 } : copO(d, sz[i][0], sz[i][1], (q.w - u * .9), hh), w = sz[i][0] * U1, h = sz[i][1] * U1, g = C.g * U1; let s = ""; for(let k = 0; k < d; k++){ const c = k % C.c, r = Math.floor(k / C.c), m = r === C.r - 1 ? d - r * C.c : C.c; s += blkO(q.x + q.w / 2 - (m * w + (m - 1) * g) / 2 + c * (w + g), b.y + hh / 2 + (C.r * h + (C.r - 1) * g) / 2 - (C.r - 1 - r) * (h + g), U1, ...sh[i], true); } sp.push(rawS("pv" + i, s, { z:1, o:op * f })); }
      const lab = i === 0 ? nS(d) : `${nS(d)} × 10${i === 1 ? "" : `^{${i}}`}`; fitS(sp, "pvl" + i, q.x + q.w / 2, b.y + hh + u * 1.75, d ? lab : "0", q.w - u * .35, u * 1.3, { c:on && B.on != null ? PWK.i : COL.ink, o:op * Math.max(f, .35) }); });
  }

  /* ---------------- squares made of tiles, and the expression above them ---------------- */
  const loW = c => c > 12 ? 5 : c > 6 ? 4 : c > 3 ? 2 : 1, TL = [["#ede9fe", "#7c3aed"], ["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#fce7f3", "#db2777"]];
  const parW = p => p[0] === "sq" ? [p[1], p[1]] : p[0] === "sp" ? [p[1] + p[2], p[1] + p[2]] : p[0] === "tk" ? [tkW(p[1], p[2]), Math.max(p[2], Math.ceil(p[1] / tkW(p[1], p[2])))] : [loW(p[1]) * 1.14, Math.ceil(p[1] / loW(p[1])) * 1.14], tkW = (c, n) => { for(let w = Math.max(n, Math.ceil(Math.sqrt(c))); w <= c; w++){ const r = Math.ceil(c / w); if(r >= n && c - (r - 1) * w >= (r > n ? 0 : n)) return w; } return c; };
  function tilesO(x, y, U, w, h, C, sw){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x + i * U)} ${f1(y)}v${f1(h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x)} ${f1(y + i * U)}h${f1(w * U)}`; return boxR(x, y, w * U, h * U, C[0], C[1], sw || 2.4) + (g && U > 4 ? `<path d="${g}" stroke="${C[1]}" stroke-opacity=".45" stroke-width="1.2" fill="none"/>` : ""); }
  function parO(p, x, y, U){   // y is the bottom
    const k = p[0]; if(k === "sq"){ let s = tilesO(x, y - p[1] * U, U, p[1], p[1], TL[p[3] || 0]); if(p[2]){ const m = p[1] / p[2]; let g = ""; for(let i = 1; i < m; i++) g += `M${f1(x + i * p[2] * U)} ${f1(y)}v${f1(-p[1] * U)}M${f1(x)} ${f1(y - i * p[2] * U)}h${f1(p[1] * U)}`; s += `<path d="${g}" stroke="#4c1d95" stroke-width="3.4" fill="none"/>`; } return s; }
    if(k === "sp"){ const [, a, n] = p, A1 = a * U, N1 = n * U, y0 = y - A1 - N1; return tilesO(x, y0, U, a, a, TL[1]) + tilesO(x + A1, y0, U, n, a, TL[3]) + tilesO(x, y0 + A1, U, a, n, TL[3]) + tilesO(x + A1, y0 + A1, U, n, n, TL[0]); }
    if(k === "tk"){ const [, c, n] = p, w = tkW(c, n), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++){ const cx = i % w, cy = Math.floor(i / w), out = cx < n && cy < n; s += `<rect x="${f1(x + cx * U + U * .06)}" y="${f1(y - (r - cy) * U + U * .06)}" width="${f1(U * .88)}" height="${f1(U * .88)}" rx="${f1(U * .12)}" fill="${out ? "none" : TL[1][0]}" stroke="${out ? "#dc2626" : TL[1][1]}" stroke-width="${out ? 1.6 : 1.8}"${out ? ' stroke-dasharray="4 3"' : ""}/>`; } return s; }
    const c = p[1], w = loW(c), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++) s += `<rect x="${f1(x + (i % w) * U * 1.14 + U * .06)}" y="${f1(y - (Math.floor(i / w) + 1) * U * 1.14 + U * .1)}" width="${f1(U * .94)}" height="${f1(U * .94)}" rx="${f1(U * .12)}" fill="${TL[1][0]}" stroke="${TL[1][1]}" stroke-width="1.8"/>`; return s;
  }
  const rowsP = P => { const k = P.L.filter(z => z[0] === "sq").length, m = P.L.length; if(k < 5) return [P.L]; const c = Math.ceil(m / 2); return [P.L.slice(0, c), P.L.slice(c)]; };   // five or more squares go in two rows
  const rowW = L => { const W = L.map(parW); return [W.reduce((a, v) => a + v[0], 0) + (L.length - 1) * 1.1, Math.max(...W.map(v => v[1]))]; }, panW = P => { if(!P.L.length) return [0, 0]; const R = rowsP(P).map(rowW); return [Math.max(...R.map(v => v[0])), R.reduce((a, v) => a + v[1], 0) + (R.length - 1) * .8]; };
  /* the row of maths at the top, and a pill round what the index belongs to */
  function exprS(sp, x, y, w, L, hl, op, key){
    const u = G.u, at = k => k === "i" ? .66 : 1, unit = L.map(z => txW(z[0], at(z[1])) + (z[1] === "o" ? .52 : z[1] === "p" ? .04 : z[1] === "i" ? .06 : .02)), tot = unit.reduce((a, v) => a + v, 0), fs = Math.min(u * 2.7, w / tot); let cx = x - tot * fs / 2; const X = [];
    L.forEach((z, i) => { const q = unit[i] * fs; X.push([cx, cx + q]); sp.push(txS(`${key}${i}`, cx + q / 2, y - (z[1] === "i" ? fs * .42 : 0), z[0], { fs:fs * at(z[1]), c:z[1] === "i" ? PWK.i : COL.ink, fix:true, own:true, z:3, o:op })); cx += q; });
    if(hl){ const a = X[hl[0]][0] - fs * .1, c = X[hl[1]][1] + fs * .02; sp.push(rawS(key + "h", `<rect x="${f1(a)}" y="${f1(y - fs * .86)}" width="${f1(c - a)}" height="${f1(fs * 1.12)}" rx="${f1(fs * .26)}" fill="#ffedd5" stroke="#f97316" stroke-width="2.4"/>`, { z:0, o:op * (hl[2] == null ? 1 : hl[2]) })); }
    return fs;
  }
  /* where each panel goes: one scale for all of them, in a row or one under another, whichever lets the tiles be larger */
  function bsL(b, M, top){
    const u = G.u, P = M.P || [], n = P.length; if(!n) return []; const cp = u * 2.5, sz = P.map(panW), W = b.w - u, H = b.h - top, gap = u * 1.6, sw = sz.reduce((a, v) => a + v[0], 0), sh = sz.reduce((a, v) => a + v[1], 0), mh = Math.max(...sz.map(v => v[1])), mw = Math.max(...sz.map(v => v[0])), rowU = Math.min((W - (n - 1) * gap) / sw, (H - cp) / mh), colU = n > 1 ? Math.min(W / mw, (H - n * cp) / sh) : 0, row = rowU >= colU, U = Math.max(2, Math.min(row ? rowU : colU, u * 2.7));
    if(row){ const tot = sw * U + (n - 1) * gap, by = b.y + top + (H - cp - mh * U) / 2 + mh * U; let x = b.x + (b.w - tot) / 2; return sz.map((v, i) => { const w = v[0] * U, cx = x + w / 2; x += w + gap; return { cx, by, U, cw:n > 1 ? Math.max(w + u * 1.3, W / n - u * .4) : W }; }); }
    let y = b.y + top + Math.max(0, H - n * cp - sh * U) / 2; return sz.map(v => { y += v[1] * U; const r = { cx:b.x + b.w / 2, by:y, U, cw:W }; y += cp; return r; });
  }
  function bsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, top = u * 3.9, sig = L => JSON.stringify(L || null), X = b.x + b.w / 2, Y = b.y + u * 2.7, W = b.w - u;
    if(!z && sig(A.ex) !== sig(B.ex)){ if(A.ex) exprS(sp, X, Y, W, A.ex, A.hl, op * (1 - seg(t, 0, .4)), "xa"); if(B.ex) exprS(sp, X, Y, W, B.ex, B.hl, op * seg(t, .5, 1), "xb"); } else if(B.ex) exprS(sp, X, Y, W, B.ex, z || sig(A.hl) === sig(B.hl) ? B.hl : t < .5 ? A.hl && A.hl.slice(0, 2).concat(1 - seg(t, 0, .4)) : B.hl && B.hl.slice(0, 2).concat(seg(t, .5, 1)), op, "xb");
    const PA = A.P || [], PB = B.P || [], LA = bsL(b, A, top), LB = bsL(b, B, top), e = ease(seg(t, 0, .7)), L0 = P => sig(P && P.L);
    const put = (P, l, q, key, cap, q2) => { if(q < .02) return; if(P.L.length){ const R = rowsP(P), pw = panW(P); let py = l.by - pw[1] * l.U, j = 0; R.forEach(L => { const [w, h] = rowW(L); py += h * l.U; let px = l.cx - (R.length > 1 ? pw[0] : w) * l.U / 2; L.forEach(k => { sp.push(rawS(`bs${key}${j++}`, parO(k, px, py, l.U), { z:1, o:op * q })); px += (parW(k)[0] + 1.1) * l.U; }); py += .8 * l.U; }); } if(cap && q2 > .02){ const w = Math.min(l.cw, b.w), fs = Math.min(u * 1.4, w / Math.max(.5, txW(TB(cap), 1))), hw = txW(TB(cap), fs) / 2 + 3; fitS(sp, "bsc" + key, clamp(l.cx, b.x + hw, b.x + b.w - hw), l.by + u * 1.75, TB(cap), w, u * 1.4, { c:COL.ink, o:op * q * q2 }); } };
    PB.forEach((p, i) => { const w = PA[i], l = LB[i]; if(z || !w || L0(w) !== L0(p)){ put(p, l, z ? 1 : seg(t, .45, .95), "b" + i, p.cap, 1); return; } const a = LA[i], m = { cx:lerp(a.cx, l.cx, e), by:lerp(a.by, l.by, e), U:lerp(a.U, l.U, e), cw:lerp(a.cw, l.cw, e) }; put(p, m, 1, "b" + i, null, 0); if(w.cap === p.cap) put({ L:[], cap:p.cap }, m, 1, "c" + i, p.cap, 1); else swapC(w.cap, p.cap, t, (h, q, k) => put({ L:[], cap:h }, m, 1, "c" + i + k, h, q)); });
    if(!z) PA.forEach((w, i) => { if(!PB[i] || L0(w) !== L0(PB[i])) put(w, LA[i], 1 - seg(t, 0, .45), "a" + i, w.cap, 1); });
  }
  /* small pictures to choose from */
  function mini(kind, b){
    const W = 150, Hh = 74, big = /c$/.test(kind) && kind !== "sqc0", n = { row:1, sq:2, cube:3, rowc:4, sqc:5, cubec:6 }[kind], e = shpO(n, b), full = n > 3 ? spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * b) : spanO(...e), U = Math.min((W - 10) / full[0], (Hh - 8) / full[1], 15), x = (W - full[0] * U) / 2, y = (Hh + full[1] * U) / 2; return `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${rsP({ U }, { b, n }, x, y, null, 1).map(z => z[0]).join("")}</svg>`;
  }


  /* ================= relate/primes.js: what a whole number is made of (Stage 4 Indices, 28 December 2026) =================
     After parts.js, sqline.js and powers.js. Every picture is a state, drawn on its way from one state to another: f(sp, b, A, B, t, o).
       numbers   pfs(n) [2, 2, 3] · isP(n) · expo(n) [[2, 2], [3, 1]] · ixT(n) "2^2 × 3" for H() · prT(n) "2 × 2 × 3" · pairsN(n) its factor pairs, not 1 × n · facsN(n) every factor
       trees     mkT(n, id, how, first) the whole tree, { id, v, c:[left, right] }: how "bal" (closest pair first), "min" (smallest prime first) or a list of pairs { 24:[4, 6] } · leavesT(t), allT(t)
       pfS   { m:"pf", T:[{ t, ex, pc, hd, cap, q, hl }, …], G:[{ id, L:[[tile, prime, what], …], box, hd, cap, line, cols }, …], cap }
             T: trees. ex: which numbers have been broken up (ids, or "all") · pc: which primes are shown as tiles ("all", a list of ids, or none) · q ids shown as ? · hl an id with a ring
             G: tiles in groups, a row for each prime (line:true all in one row). what: "g" an empty place a tile has left, "m" a tile that is missing. A tile, or a number in a tree, with the same id glides from one state to the next
       dvS   { m:"dv", D:[ones, tens, hundreds], k, s, pile, cap }   blocks cut into groups of k. s 0 plain, 1 cut (what is left over is orange), 2 the groups fade · pile 1 what is left over comes together, 2 in groups of k
       dgS   { m:"dg", D:["1", "3", null, "4"], on:[places from the right], cap, tk:[[3, true], …] }   the digits on cards (null: a missing one), and a row of ticks
       tkS   { m:"tk", L:[3, 6, …], hl:[…], cap }   a row of numbers, some of them ringed
       gdS   { m:"gd", p, a, q, c, f, cap }   every number that can be made from a 2s … : p^i down, q^j across. f 0 nothing yet, 1 the corner, 2 all */
  const PCO = { 2:"#c2570c", 3:"#2e7d32", 5:"#2563eb", 7:"#7c3aed", 11:"#0f766e", 13:"#dc2626", 17:"#be185d", 19:"#4338ca", 23:"#a16207" }, pcO = p => PCO[p] || "#475569";
  const pfs = n => { const L = []; let m = n; for(let d = 2; d * d <= m; d++) while(m % d === 0){ L.push(d); m /= d; } if(m > 1) L.push(m); return L; }, isP = n => n > 1 && pfs(n).length === 1;
  const expo = n => { const O = []; pfs(n).forEach(p => { const z = O[O.length - 1]; if(z && z[0] === p) z[1]++; else O.push([p, 1]); }); return O; }, prodE = E => E.reduce((a, [p, e]) => a * pwV(p, e), 1);
  const ixE = E => E.filter(z => z[1]).map(([p, e]) => e > 1 ? `${p}^${e}` : String(p)).join(" × ") || "1", ixT = n => ixE(expo(n)), prT = n => pfs(n).join(" × ");
  const pairsN = n => { const L = []; for(let a = 2; a * a <= n; a++) if(n % a === 0) L.push([a, n / a]); return L; }, facsN = n => { const L = []; for(let a = 1; a <= n; a++) if(n % a === 0) L.push(a); return L; };
  function mkT(n, id, how, first){ const P = pairsN(n); if(!P.length) return { id, v:n }; const q = first || (how && typeof how === "object" ? how[n] : null) || (how === "min" ? P[0] : P[P.length - 1]); return { id, v:n, c:[mkT(q[0], id + "0", how), mkT(q[1], id + "1", how)] }; }
  const allT = t => t.c ? [t, ...allT(t.c[0]), ...allT(t.c[1])] : [t], leavesT = t => t.c ? [...leavesT(t.c[0]), ...leavesT(t.c[1])] : [t], depT = t => t.c ? 1 + Math.max(...t.c.map(depT)) : 0;
  const tileIds = (n, k) => { const C = {}; return pfs(n).map(p => { C[p] = (C[p] || 0) + 1; return [`${k || "t"}${p}.${C[p]}`, p]; }); };

  /* one number in a tree, or one tile */
  function nodS(sp, key, z, o){
    const fs = z.s * (String(z.v).length > 2 ? .5 : .6), txt = z.q ? "?" : nS(z.v), w = Math.max(z.s, txW(txt, fs) + z.s * (txt.length > 2 ? .5 : .34)), h = z.s, x = f1(z.x - w / 2), y = f1(z.y - h / 2), rx = f1(h * .24), T = c => `<text x="${f1(z.x)}" y="${f1(z.y + fs * .35)}" text-anchor="middle" font-size="${f1(fs)}" fill="${c}" class="mt" stroke="none">${txt}</text>`, R = (f, c, d, sw) => `<rect x="${x}" y="${y}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${f}" stroke="${c}" stroke-width="${sw || 2}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
    let s = z.w === "g" ? R("none", "#cbd5e1", "4 4", 1.6) : z.w === "m" ? R("#fff1f2", "#e11d48", "5 4", 2.2) + T("#e11d48") : "";
    if(!s){ if(z.pr < 1) s += (z.q ? R("#fdf2f8", "#db2777", "5 4", 2.2) : R("#fff", "#475569")) + T(z.q ? "#db2777" : COL.ink); if(z.pr > 0) s += `<g opacity="${z.pr.toFixed(2)}">${R(pcO(z.v), pcO(z.v))}${T("#fff")}</g>`; }
    if(z.hl) s = `<rect x="${f1(z.x - w / 2 - 5)}" y="${f1(z.y - h / 2 - 5)}" width="${f1(w + 10)}" height="${f1(h + 10)}" rx="${f1(h * .24 + 5)}" fill="none" stroke="#f59e0b" stroke-width="3.4" opacity="${(+z.hl).toFixed(2)}"/>` + s;
    if(o > .01) sp.push(rawS(key, s, { z:2, o }));
  }
  function layPf(M, b){
    let yb = b.y; const u = G.u, N = new Map(), E = [], X = [], C = [], T = M.T || [], Gs = M.G || [], cp = M.cap ? u * 2 : 0, H0 = b.h - cp; let bt = b.y, hT = Gs.length && T.length ? H0 * .66 : H0;
    if(T.length){
      const L = T.map(z => ({ n:leavesT(z.t).length, d:depT(z.t) })), side = T.length < 2 || b.w > hT * 1.05 || L.some(z => z.d > 2), hd = T.some(z => z.hd) ? u * 1.7 : u * .3, ct = T.some(z => z.cap) ? u * 1.9 : u * .2, tn = L.reduce((a, z) => a + z.n + .5, 0), S0 = Math.min(...T.map((z, i) => { const w = side ? b.w * (L[i].n + .5) / tn : b.w, h = (side ? hT : hT / T.length) - hd - ct; return Math.min(w / (L[i].n + .3) * .86, h / (L[i].d * 1.42 + 1), u * (L[i].d ? 2.7 : 4)); })); let x0 = b.x;
      T.forEach((z, i) => { const w = side ? b.w * (L[i].n + .5) / tn : b.w, y0 = side ? bt : bt + i * hT / T.length, h = side ? hT : hT / T.length, ga = Math.min((h - hd - ct - S0) / Math.max(1, L[i].d), S0 * 1.75), st = Math.min(w / (L[i].n + .3), S0 * 1.6), xs = x0 + w / 2 - (L[i].n - 1) * st / 2, dn = L[i].d ? 0 : Math.max(0, (h - hd - ct - S0) / 2); let j = 0;
        const all = z.ex === "all", ex = v => all || (z.ex || []).includes(v.id), pc = v => z.pc === "all" || Array.isArray(z.pc) && z.pc.includes(v.id), P = {}, pos = (v, d) => { const x = v.c ? (pos(v.c[0], d + 1) + pos(v.c[1], d + 1)) / 2 : xs + st * j++; P[v.id] = [x, y0 + dn + hd + S0 / 2 + d * ga]; return x; }; pos(z.t, 0);
        const put = (v, fr, g) => { N.set(v.id, { v:v.v, x:P[v.id][0], y:P[v.id][1], s:S0, pr:pc(v) && isP(v.v) ? 1 : 0, q:(z.q || []).includes(v.id), hl:z.hl === v.id, fr, g }); if(v.c && ex(v)) v.c.forEach(c => { E.push([v.id, c.id]); put(c, v.id, g + 1); }); }; put(z.t, null, 0);
        if(z.hd) C.push(["hd" + z.t.id, clamp(P[z.t.id][0], x0 + u * 2.4, x0 + w - u * 2.4), y0 + dn + u * 1.05, z.hd, u * 5.4, 1.12, true]); if(z.cap) C.push(["cp" + z.t.id, x0 + w / 2, Math.min(y0 + dn + hd + S0 + L[i].d * ga + u * 1.75, y0 + h - u * .3), z.cap, w - u * .5, 1.3]); if(side) x0 += w; });
    }
    if(Gs.length){
      const y0 = T.length ? bt + hT : bt, h = T.length ? H0 - hT : H0, rowsG = g => { if(g.line) return [g.L]; const R = []; g.L.forEach(z => { const r = R.find(x => x[0][1] === z[1]); if(r) r.push(z); else R.push([z]); }); return R; }, I = Gs.map(g => { const R = rowsG(g), c = Math.max(g.cols || 1, ...R.map(r => r.length)), n = Math.max(g.rows || 1, R.length); return { R, c, n }; });
      const hd = Gs.some(g => g.hd) ? u * 1.8 : u * .2, ct = Gs.some(g => g.cap) ? u * 2 : u * .2, pd = Gs.some(g => g.box) ? u * .75 : u * .1, gp = u * .9, fit = across => across ? Math.min((b.w - gp * (Gs.length - 1) - 2 * pd * Gs.length) / I.reduce((a, z) => a + z.c * 1.14, 0), (h - hd - ct - 2 * pd) / (Math.max(...I.map(z => z.n)) * 1.14), u * 3) : Math.min((b.w - 2 * pd) / (Math.max(...I.map(z => z.c)) * 1.14), (h - Gs.length * (hd + ct + 2 * pd)) / (I.reduce((a, z) => a + z.n, 0) * 1.14), u * 3), sa = fit(true), sd = Gs.length > 1 ? fit(false) : 0, ac = M.up ? false : M.across || sa >= sd * .9, s = Math.max(6, ac ? sa : sd), q = s * 1.14;
      const minW = g => Math.max(u * 4.4, g.cap ? Math.min(txW(g.cap, u * 1.2) + u * .6, ac ? (b.w - gp * (Gs.length - 1)) / Gs.length : b.w) : 0), W = I.map((z, i) => Math.max(z.c * q + 2 * pd, Math.min(minW(Gs[i]), b.w))), Hh = I.map(z => z.n * q + 2 * pd), tw = W.reduce((a, v) => a + v, 0) + gp * (Gs.length - 1), th = Hh.reduce((a, v) => a + v, 0) + Gs.length * (hd + ct), mh = Math.max(...Hh); let x = b.x + (b.w - tw) / 2, y = y0 + (h - (ac ? mh + hd + ct : th)) / 2;
      Gs.forEach((g, i) => { const w = W[i], bx = ac ? x : b.x + (b.w - w) / 2, by = y + hd, bh = ac ? mh : Hh[i]; if(g.box) X.push([g.id, bx, by, w, bh, g.box]); const R = I[i].R, ty = by + (bh - R.length * q) / 2;
        R.forEach((r, a) => { const c0 = g.line || g.mid ? bx + (w - r.length * q) / 2 : bx + (w - I[i].c * q) / 2; r.forEach((z, k) => N.set(z[0], { v:z[1], x:c0 + (k + .5) * q, y:ty + (a + .5) * q, s, pr:1, w:z[2], fr:z[3] })); });
        if(g.hd) C.push(["hd" + g.id, bx + w / 2, y + u * 1.15, g.hd, w + gp * .6, 1.12, true]); if(g.cap) C.push(["cp" + g.id, bx + w / 2, by + bh + u * 1.6, g.cap, ac ? Math.max(w, Math.min(w + gp * .7, b.w)) : b.w, 1.2]); yb = Math.max(yb, by + bh + ct); if(ac) x += w + gp; else y += hd + bh + ct; });
    }
    if(T.length) yb = b.y + b.h; if(M.cap) C.push(["cap", b.x + b.w / 2, Math.min(b.y + b.h - u * .55, yb + u * 1.9), M.cap, b.w - u * .5, 1.45]); return { N, E, X, C };
  }
  function pfS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z1 = t >= 1, a = z1 || A === B ? null : layPf(A, b), c = layPf(B, b), P = new Map(), kx = c.X.concat(a ? a.X.filter(z => !c.X.some(y => y[0] === z[0])) : []);
    kx.forEach(z => { const p = a && a.X.find(y => y[0] === z[0]), q = c.X.find(y => y[0] === z[0]), f = q ? p || !a ? 1 : seg(t, .3, .8) : 1 - seg(t, 0, .4), r = p && q ? [1, 2, 3, 4].map(i => lerp(p[i], q[i], ease(t))) : z.slice(1, 5), K = z[5] === "bag" ? ["#fffbeb", "#d97706"] : z[5] === "out" ? ["#eef2ff", "#6366f1"] : ["#f8fafc", "#94a3b8"]; if(f > .01) sp.push(rawS("bx" + z[0], `<rect x="${f1(r[0])}" y="${f1(r[1])}" width="${f1(r[2])}" height="${f1(r[3])}" rx="${f1(G.u * .8)}" fill="${K[0]}" stroke="${K[1]}" stroke-width="2.2"/>`, { z:0, o:op * f })); });
    const gm = a ? Math.max(1, ...[...c.N].filter(([k, v]) => !a.N.has(k)).map(([, v]) => v.g || 0)) : 1, g0 = a ? Math.min(gm, ...[...c.N].filter(([k]) => !a.N.has(k)).map(([, v]) => v.g || 0)) : 0;
    c.N.forEach((v, k) => { const w = a && a.N.get(k); if(!a){ P.set(k, [v.x, v.y, 1]); nodS(sp, "n" + k, v, op); return; }
      if(w){ const e = ease(seg(t, .04, .84)), n = Object.assign({}, v, { x:lerp(w.x, v.x, e), y:lerp(w.y, v.y, e), s:lerp(w.s, v.s, e), pr:w.w || v.w ? v.pr : lerp(w.pr, v.pr, seg(t, .3, .9)), q:t < .55 ? w.q : v.q, hl:lerp(w.hl ? 1 : 0, v.hl ? 1 : 0, t) || false }); P.set(k, [n.x, n.y, 1]); nodS(sp, "n" + k, n, op); return; }
      const m = gm - g0 + 1, i = (v.g || 0) - g0, e = v.g ? ease(seg(t, i / m * .86, (i + 1) / m * .86 + .12)) : seg(t, .4, .9), f = v.fr && (P.get(v.fr) || a.N.has(v.fr) && [a.N.get(v.fr).x, a.N.get(v.fr).y, 1]), n = Object.assign({}, v, f ? { x:lerp(f[0], v.x, e), y:lerp(f[1], v.y, e) } : {}), q = v.g ? Math.min(1, e * 2.5) : e; if(v.g) n.pr = v.pr * seg(e, .7, 1); P.set(k, [n.x, n.y, q]); nodS(sp, "n" + k, n, op * q); });
    if(a) a.N.forEach((v, k) => { if(!c.N.has(k)){ P.set(k, [v.x, v.y, 1 - seg(t, 0, .35)]); nodS(sp, "n" + k, v, op * (1 - seg(t, 0, .35))); } });
    let s = ""; const ln = ([i, j], f) => { const p = P.get(i), q = P.get(j); if(p && q && f * q[2] > .01) s += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="#94a3b8" stroke-width="2.4" opacity="${(f * q[2]).toFixed(2)}"/>`; }; c.E.forEach(e => ln(e, 1)); if(a) a.E.forEach(e => { if(!c.E.some(y => y[0] === e[0] && y[1] === e[1])) ln(e, 1 - seg(t, 0, .3)); }); if(s) sp.push(rawS("pfe", s, { z:1, o:op }));
    const cc = (z, f, k) => { const h2 = Math.min(z[4], txW(z[3], G.u * z[5], z[6] ? "ui" : "mt")) / 2; if(f > .02) fitS(sp, "pc" + z[0] + k, clamp(z[1], b.x + h2, Math.max(b.x + h2, b.x + b.w - h2)), z[2], z[3], z[4], G.u * z[5], { c:z[6] ? COL.muted : COL.ink, cls:z[6] ? "ui" : "mt", o:op * f }); };
    if(!a) c.C.forEach(z => cc(z, 1, "")); else new Set(c.C.concat(a.C).map(z => z[0])).forEach(k => { const p = a.C.find(z => z[0] === k), q = c.C.find(z => z[0] === k), e = ease(t); if(p && q && p[3] === q[3]) cc([k, lerp(p[1], q[1], e), lerp(p[2], q[2], e), q[3], lerp(p[4], q[4], e), q[5], q[6]], 1, ""); else { if(p) cc(p, 1 - seg(t, 0, .3), "~"); if(q) cc(q, seg(t, .65, 1), ""); } });
  }

  /* ---------------- blocks, cut into groups of k ---------------- */
  const CUT = new Map();
  /* the groups of k in one ten (a row of 10) or one hundred (10 rows of 10): boxes [x, y, w, h], and the cells that are left over */
  function cutB(p, k){
    const key = p + "/" + k; let z = CUT.get(key); if(z) return z; const g = [], l = [];
    if(p === 1){ const m = Math.floor(10 / k); for(let i = 0; i < m; i++) g.push([i * k, 0, k, 1]); for(let i = m * k; i < 10; i++) l.push([i, 0]); }
    else if(k === 4) for(let i = 0; i < 25; i++) g.push([i % 5 * 2, Math.floor(i / 5) * 2, 2, 2]);
    else { const m = Math.floor(10 / k), w = m * k; for(let r = 0; r < 10; r++) for(let i = 0; i < m; i++) g.push([i * k, r, k, 1]); for(let c = w; c < 10; c++){ for(let i = 0; i < m; i++) g.push([c, i * k, 1, k]); for(let r = w; r < 10; r++) l.push([c, r]); } }
    z = { g, l }; CUT.set(key, z); return z;
  }
  const VI = { f:"#ede9fe", l:"#7c3aed", d:"#6d28d9" }, ORL = { f:"#fdba74", l:"#c2410c" }, colR = (n, w) => { const c = Math.min(n, w); return [c, Math.ceil(n / Math.max(1, c))]; };
  function layDv(M, b){
    const u = G.u, D = M.D, nz = D.map((d, i) => d ? i : -1).filter(i => i >= 0), one = D.reduce((a, d) => a + d, 0) === 1 && !D[0], ct = u * (M.cap || M.rc ? 2.2 : .4), lb = u * 1.9, H = b.h - ct - lb, W = b.w - u * .4, P = [];
    if(one){ const i = nz[0], U = i === 1 ? Math.min(W / 10.2, u * 3.4, H * .5) : Math.min(W / 10.2, H / 10.2); P.push({ i, x:b.x + b.w / 2 - 5 * U, y:b.y + (H - (i === 1 ? U : 10 * U)) / 2, U, rot:false }); return { P, U, L:[[i, b.x + b.w / 2, P[0].y + (i === 1 ? U : 10 * U) + u * 1.55, W]], ct }; }
    /* hundreds in rows, tens standing up beside each other, ones in threes; each column is at least as wide as its name */
    const h = D[2] || 0, tn = D[1] || 0, on = D[0], nw = i => txW(plc(D[i], i), u * 1.02, "ui") + u * .7, tr0 = r => tn > 5 && r > 1 ? 2 : 1, cols = (c, U) => { const r = Math.ceil(h / c), tc = Math.ceil(tn / tr0(r)); return [h ? Math.max((c * 10.7 - .7) * U, nw(2)) : 0, tn ? Math.max((tc * 1.45 - .45) * U, nw(1)) : 0, Math.max(3.6 * U, nw(0))]; }; let best = null;
    for(let c = 1; c <= Math.max(1, h); c++){ const r = Math.ceil(h / c) || 1, tr = tr0(r), hh = Math.max(h ? r * 10.7 : 0, tn ? tr * 10.7 : 0, 3.9); let U = Math.min(H / hh, u * 1.5); for(let i = 0; i < 60 && cols(c, U).reduce((a, v) => a + v, 0) + 1.8 * U > W; i++) U *= .95; if(!best || U > best.U + 1e-6) best = { U, c, tr }; }
    const { U, c, tr } = best, cw = cols(c, U), gp = .9 * U, tw = cw.filter(v => v).reduce((a, v) => a + v, 0) + gp * (cw.filter(v => v).length - 1), L = [], y0 = b.y, col = rows => y0 + (H - rows * U) / 2; let x = b.x + (b.w - tw) / 2;
    if(h){ const r = Math.ceil(h / c), y = col(r * 10.7 - .7), x0 = x + (cw[0] - (c * 10.7 - .7) * U) / 2; for(let i = 0; i < h; i++){ const rr = Math.floor(i / c), m = rr === r - 1 ? h - rr * c : c; P.push({ i:2, x:x0 + ((c - m) * 5.35 + (i % c) * 10.7) * U, y:y + rr * 10.7 * U, U }); } L.push([2, x + cw[0] / 2, 0, cw[0]]); x += cw[0] + gp; }
    if(tn){ const tc = Math.ceil(tn / tr), y = col(tr * 10.7 - .7), x0 = x + (cw[1] - (tc * 1.45 - .45) * U) / 2; for(let i = 0; i < tn; i++) P.push({ i:1, x:x0 + (i % tc) * 1.45 * U, y:y + Math.floor(i / tc) * 10.7 * U, U, rot:true }); L.push([1, x + cw[1] / 2, 0, cw[1]]); x += cw[1] + gp; }
    { const [cc, rr] = colR(on, 3), y = col(rr * 1.3 - .3), x0 = x + (cw[2] - 3.6 * U) / 2; for(let i = 0; i < on; i++) P.push({ i:0, x:x0 + ((3 - cc) * .65 + (i % cc) * 1.3) * U, y:y + Math.floor(i / cc) * 1.3 * U, U }); L.push([0, x + cw[2] / 2, 0, cw[2]]); }
    const yb = Math.max(b.y + H * .3, ...P.map(q => q.y + (q.i === 0 ? 1 : 10) * q.U)); L.forEach(z => { z[2] = Math.min(b.y + H + u * 1.5, yb + u * 1.75); }); return { P, U, L, ct };
  }
  const PLN = ["one", "ten", "hundred"], plc = (n, i) => `${n} ${PLN[i]}${n === 1 ? "" : "s"}`;
  function dvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, D = B.D, k = B.k, F = layDv(B, b), sv = (M, i) => (Array.isArray(M.s) ? M.s[i] : M.s) || 0, lv = i => z ? sv(B, i) : lerp(sv(A, i), sv(B, i), t), pa = A.pile || 0, pb = B.pile || 0, pq = z ? pb : lerp(pa, pb, t), pl = Math.min(1, pq), left = []; let s0 = "", s1 = "";
    F.P.forEach(q => { const U = q.U, a = lv(q.i), ct = Math.min(1, a), fd = Math.max(0, a - 1) * .86, ox = 1 - pl; const px = (c, r) => q.rot ? [q.x + r * U, q.y + (9 - c) * U] : [q.x + c * U, q.y + r * U], bx = q.i === 0 ? [1, 1] : q.i === 1 ? q.rot ? [1, 10] : [10, 1] : [10, 10];
      const base = (f, l, sw, oo) => `<rect x="${f1(q.x)}" y="${f1(q.y)}" width="${f1(bx[0] * U)}" height="${f1(bx[1] * U)}" fill="${f}" stroke="${l}" stroke-width="${sw}" opacity="${oo.toFixed(2)}"/>`;
      if(q.i === 0){ left.push([q.x, q.y, U, ct]); return; }
      let gr = ""; if(U > 2.4){ for(let i = 1; i < 10; i++){ if(bx[0] === 10) gr += `M${f1(q.x + i * U)} ${f1(q.y)}v${f1(bx[1] * U)}`; if(bx[1] === 10) gr += `M${f1(q.x)} ${f1(q.y + i * U)}h${f1(bx[0] * U)}`; } }
      const C = cutB(q.i, k), vis = (1 - fd) * ox; s0 += base(VI.f, VI.l, 1.6, Math.max(vis, ox * .12)) + (gr ? `<path d="${gr}" stroke="${VI.l}" stroke-opacity="${(.4 * vis).toFixed(2)}" stroke-width="${U < 6 ? .7 : 1}" fill="none"/>` : "");
      if(ct > .01){ let g1 = "", g2 = ""; C.g.forEach((g, j) => { const [x, y] = q.rot ? [q.x, q.y + (10 - g[0] - g[2]) * U] : [q.x + g[0] * U, q.y + g[1] * U], w = (q.rot ? g[3] : g[2]) * U, h = (q.rot ? g[2] : g[3]) * U, e = Math.min(1.2, U * .09), p = `M${f1(x + e)} ${f1(y + e)}h${f1(w - 2 * e)}v${f1(h - 2 * e)}h${f1(-(w - 2 * e))}Z`; if((k === 4 && q.i === 2 ? g[0] / 2 + g[1] / 2 : g[2] === 1 && q.i === 2 && k !== 1 ? g[1] / k : Math.floor(g[0] / k) + g[1]) % 2) g1 += p; else g2 += p; }); const sw = U < 7 ? 1.2 : 2; s0 += `<g opacity="${(ct * vis).toFixed(2)}"><path d="${g1}" fill="#c4b5fd" stroke="${VI.d}" stroke-width="${sw}"/><path d="${g2}" fill="#f5f3ff" stroke="${VI.d}" stroke-width="${sw}"/>${gr ? `<path d="${gr}" stroke="${VI.l}" stroke-opacity=".45" stroke-width="${U < 6 ? .6 : 1}" fill="none"/>` : ""}</g>`; }
      C.l.forEach(c => { const [x, y] = px(c[0], c[1]); left.push([x, y, U, ct, true]); }); });
    if(s0) sp.push(rawS("dvb", s0, { z:0, o:op }));
    /* what is left over: where it is, and its place in the pile */
    const n = left.length, uu = Math.min(u * 1.5, (b.w - u) / 10.5), Hp = b.h - F.ct - u * .5, gN = Math.ceil(n / k) || 1, line = i => { const c = Math.min(10, n), r = Math.ceil(n / c), U = Math.min(uu, Hp / (r * 1.25)); return [b.x + b.w / 2 - c * 1.2 * U / 2 + (i % c) * 1.2 * U, b.y + Hp / 2 - r * 1.2 * U / 2 + Math.floor(i / c) * 1.2 * U, U]; };
    let cb = null; for(let c = 1; c <= gN; c++){ const r = Math.ceil(gN / c), U = Math.min(b.w / (c * (k * 1.12 + 1.1)), Hp / (r * 1.95), u * 2.3); if(!cb || U > cb.U + 1e-6) cb = { U, c, r }; }
    const gx = i => { const { U, c, r } = cb, g = Math.floor(i / k), q = Math.floor(g / c), m = q === r - 1 ? gN - q * c : c, w = k * 1.12 + 1.1; return [b.x + b.w / 2 - m * w * U / 2 + ((g % c) * w + .55 + (i % k) * 1.12) * U, b.y + Hp / 2 - r * 1.95 * U / 2 + (q * 1.95 + .45) * U, U]; }, g2 = clamp(pq - 1, 0, 1);
    if(g2 > .01 && n){ let s = ""; const full = Math.floor(n / k); for(let g = 0; g < gN; g++){ const [x, y, U] = gx(g * k), ok = g < full; s += `<rect x="${f1(x - U * .22)}" y="${f1(y - U * .22)}" width="${f1((k * 1.12 + .32) * U)}" height="${f1(1.44 * U)}" rx="${f1(U * .3)}" fill="${ok ? "#ecfdf5" : "#fff1f2"}" stroke="${ok ? "#059669" : "#e11d48"}" stroke-width="2.4"${ok ? "" : ' stroke-dasharray="6 5"'}/>`; } sp.push(rawS("dvg", s, { z:1, o:op * seg(g2, .4, 1) })); }
    left.forEach((q, i) => { const p1 = line(i), p2 = gx(i), e = z ? pl : ease(clamp(pl * 1.35 - (n > 1 ? i / (n - 1) : 0) * .35, 0, 1)), x = lerp(lerp(q[0], p1[0], e), p2[0], g2), y = lerp(lerp(q[1], p1[1], e), p2[1], g2), U = lerp(lerp(q[2], p1[2], e), p2[2], g2), c = q[3], vis = q[4] ? c : 1; const R = (f, l, oo) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(U)}" height="${f1(U)}" fill="${f}" stroke="${l}" stroke-width="${U < 6 ? 1.2 : 1.8}" opacity="${oo.toFixed(2)}"/>`; if(!q[4] && c < 1) s1 += R(VI.f, VI.l, 1 - c); if(vis * c > .01) s1 += R(ORL.f, ORL.l, c); });
    if(s1) sp.push(rawS("dvl", s1, { z:2, o:op }));
    F.L.forEach(q => { const f = 1 - pl; if(f > .02) fitS(sp, "dvn" + q[0], q[1], q[2], plc(D[q[0]], q[0]), q[3] + u * .1, u * 1.02, { cls:"ui", c:COL.muted, o:op * f }); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "dvC" + kk, b.x + b.w / 2, b.y + b.h - u * .55, h, b.w - u * .5, u * 1.45, { o:op * p }); });
  }

  /* ---------------- the digits on cards ---------------- */
  const PLW = ["ones", "tens", "hundreds", "thousands"];
  function dgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, D = B.D, n = D.length, tk = B.tk || A.tk ? u * 3 : 0, w = Math.min(u * 6, (b.w - u) / n), h = Math.min(w * 1.12, b.h - u * 5.2 - tk), ch = Math.min(h, u * 6.2), cw = Math.min(w * .88, ch * .96), y = b.y + Math.max(0, (b.h - ch - u * 5 - tk) / 2), x0 = b.x + b.w / 2 - n * w / 2, on = M => i => !M.on || M.on.includes(n - 1 - i);
    D.forEach((d, i) => { const e = lerp(on(A)(i) ? 1 : 0, on(B)(i) ? 1 : 0, z ? 1 : t), lit = lerp(A.on && on(A)(i) ? 1 : 0, B.on && on(B)(i) ? 1 : 0, z ? 1 : t), x = x0 + (i + .5) * w, f = lerp(.32, 1, e), R = (fl, l, da) => `<rect x="${f1(x - cw / 2)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(ch)}" rx="${f1(cw * .14)}" fill="${fl}" stroke="${l}" stroke-width="2.4"${da ? ' stroke-dasharray="7 6"' : ""}/>`;
      sp.push(rawS("dg" + i, (d == null ? R("#fdf2f8", "#db2777", true) : R("#fff", "#475569")) + (lit > .01 && d != null ? `<g opacity="${lit.toFixed(2)}">${R("#fff7ed", "#c2410c")}</g>` : ""), { z:1, o:op * f })); const fs = Math.min(ch * .62, cw * .8); sp.push(txS("dgt" + i, x, y + ch / 2 + fs * .34, d == null ? "?" : d, { fs, fix:true, own:true, halo:false, z:2, c:d == null ? "#db2777" : lit > .5 ? ORL.l : COL.ink, o:op * f })); fitS(sp, "dgw" + i, x, y + ch + u * 1.4, PLW[n - 1 - i], w - u * .2, u * .95, { cls:"ui", c:COL.muted, o:op * f }); });
    swapC(A.cap, B.cap, z ? 1 : t, (hh, p, k) => { if(p > .02) fitS(sp, "dgC" + k, b.x + b.w / 2, y + ch + u * 3.8, hh, b.w - u * .5, u * 1.45, { o:op * p }); });
    const Tk = B.tk || A.tk; if(Tk){ const f = z || B.tk && A.tk ? 1 : B.tk ? seg(t, .3, 1) : 1 - seg(t, 0, .4), m = Tk.length, q = Math.min(u * 4.2, (b.w - u * .4) / m), yy = y + ch + u * 5; Tk.forEach(([k, ok], i) => { const x = b.x + b.w / 2 + (i - (m - 1) / 2) * q; sp.push(rawS("tk" + i, `<rect x="${f1(x - q * .46)}" y="${f1(yy)}" width="${f1(q * .92)}" height="${f1(u * 2.1)}" rx="${f1(u * .5)}" fill="${ok ? "#dcfce7" : "#f1f5f9"}" stroke="${ok ? "#16a34a" : "#94a3b8"}" stroke-width="2"/>`, { z:1, o:op * f })); fitS(sp, "tkt" + i, x, yy + u * 1.45, `${k} ${ok ? "✓" : "✗"}`, q * .84, u * 1.15, { c:ok ? "#15803d" : COL.muted, halo:false, o:op * f }); }); }
  }
  /* ---------------- a row of numbers, some of them ringed ---------------- */
  function tkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, L = B.L, n = L.length, ct = u * 2.2; let bs = null; for(let c = 1; c <= n; c++) if(n % c === 0){ const r = n / c, s = Math.min((b.w - u) / (c * 1.14), (b.h - ct) / (r * 1.2), u * 3.6); if(!bs || s > bs.s + 1e-6) bs = { s, c, r }; }
    const { s, c, r } = bs, x0 = b.x + b.w / 2 - c * 1.14 * s / 2, y0 = b.y + (b.h - ct - r * 1.2 * s) / 2, hi = (M, v) => (M.hl || []).includes(v) ? 1 : 0;
    L.forEach((v, i) => { const x = x0 + (i % c + .5) * 1.14 * s, y = y0 + (Math.floor(i / c) + .5) * 1.2 * s, f = lerp(hi(A, v), hi(B, v), z ? 1 : seg(t, i / n * .5, i / n * .5 + .5)), R = (fl, l) => `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .22)}" fill="${fl}" stroke="${l}" stroke-width="2.4"/>`; sp.push(rawS("tr" + i, R("#fff", "#94a3b8") + (f > .01 ? `<g opacity="${f.toFixed(2)}">${R("#ccfbf1", "#0f766e")}</g>` : ""), { z:1, o:op })); sp.push(txS("trt" + i, x, y + s * .18, String(v), { fs:s * .5, fix:true, own:true, halo:false, z:2, c:f > .5 ? "#0f766e" : COL.ink, o:op })); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "trC" + k, b.x + b.w / 2, y0 + r * 1.2 * s + u * 1.7, h, b.w - u * .5, u * 1.35, { o:op * p }); });
  }
  /* ---------------- every number that some tiles can make ---------------- */
  function gdS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, { p, a, q, c } = B, ct = u * 2.2, W = a + 1, R = c + 1, hw = Math.min(b.w * .24, u * 5.4), hh = u * 2.6, sw = Math.min((b.w - hw - u * .4) / W, u * 6), sh = Math.min((b.h - hh - ct) / R, sw * .8, u * 3.6), x0 = b.x + (b.w - hw - W * sw) / 2 + hw, y0 = b.y + (b.h - ct - hh - R * sh) / 2 + hh, wd = (k, v) => v === 0 ? `no ${k}s` : v === 1 ? `one ${k}` : `${wN(v)} ${k}s`;
    for(let i = 0; i < W; i++){ fitS(sp, "gdh" + i, x0 + (i + .5) * sw, y0 - u * .75, wd(p, i), sw - u * .3, u, { cls:"ui", c:pcO(p), o:op }); } for(let j = 0; j < R; j++) fitS(sp, "gdv" + j, x0 - hw / 2, y0 + (j + .5) * sh + u * .35, wd(q, j), hw - u * .4, u, { cls:"ui", c:pcO(q), o:op });
    const sh1 = (M, i, j) => M.f === 2 || M.f === 1 && i + j === 0 ? 1 : 0; let s = ""; for(let j = 0; j < R; j++) for(let i = 0; i < W; i++){ const f = z ? sh1(B, i, j) : lerp(sh1(A, i, j), sh1(B, i, j), seg(t, (i + j * W) / (W * R) * .6, (i + j * W) / (W * R) * .6 + .4)), x = x0 + i * sw, y = y0 + j * sh; s += `<rect x="${f1(x + 2)}" y="${f1(y + 2)}" width="${f1(sw - 4)}" height="${f1(sh - 4)}" rx="${f1(u * .45)}" fill="${f > .5 ? "#eef2ff" : "#fff"}" stroke="${f > .5 ? "#6366f1" : "#cbd5e1"}" stroke-width="2"/>`; if(f > .02) sp.push(txS(`gdt${i}.${j}`, x + sw / 2, y + sh / 2 + Math.min(sh * .5, u * 1.5) * .34, nS(pwV(p, i) * pwV(q, j)), { fs:Math.min(sh * .5, u * 1.5), fix:true, own:true, halo:false, z:2, o:op * f })); } sp.push(rawS("gdr", s, { z:0, o:op }));
    swapC(A.cap, B.cap, z ? 1 : t, (h, v, k) => { if(v > .02) fitS(sp, "gdC" + k, b.x + b.w / 2, y0 + R * sh + u * 1.8, h, b.w - u * .5, u * 1.35, { o:op * v }); });
  }


  /* ================= relate/roots.js: square roots and cube roots (Stage 4 Indices, 29 December 2026) =================
     After parts.js, sqline.js and powers.js. Every picture is a state, drawn on its way from one state to another: f(sp, b, A, B, t, o).
       HX("√{4 × 9} = 6")  a row of maths with roots as HTML (√{…}, ∛{…}, ^2, ? an empty box) · TR(…) the same for a label on the board · rtV(n, m) the root (m 2 or 3) · rtW(n, m) is it whole? · flR(n, m) the whole number just below it
       pkS  { m:"pk", w:"t" tiles | "c" small cubes, N, ar, mx, gh, sep, lab, cap }   N pieces: loose (ar null), in rows ([rows, in each row]) or in a cube ([e, e, e]). Any that don't fit stay beside it, in orange. Each piece glides to its place
              mx the largest edge there has to be room for, so the size stays the same · gh the next size up, dashed · sep the layers lifted apart · lab words on the edge
       ttS  { m:"tt", n, win, dg, rc, sq, al, sl, gh, lf, mk, hd, ru, dt, tq, cap }   a times table chart, n by n, and a square laid on it with its corner at the corner of the chart, true to scale (one cell is 1)
              win [x, y, w] the part that is seen (to zoom in) · dg the square numbers · rc [r, c] a rectangle from the corner · sq the side of the square, al its area, sl words on its edge · gh [4, 5] dashed squares · lf [n, k] k of the 2n + 1 cells round the n by n square
              mk a place marked on the diagonal, hd it can be dragged (G.tt) · ru 0 the columns are numbered in the middle, 1 the lines are numbered, as on a ruler · dt lines a tenth apart · tq [[s, words], …] squares that were tried
       cbS  { m:"cb", e, mx, gh, sl, cap }   a cube whose edge can be any length
       cgS  { m:"cg", a, b, ln, g, w, k, cap }   a × a blocks of b × b tiles: ln in a line, g the gaps between them, w and k words on the whole edge and on one block's edge
       abS  { m:"ab", a, b, p, cap }   a square of a × a and a square of b × b: p 0 side by side, 1 in an (a + b) by (a + b) frame, 2 all the tiles in one square
       exS  { m:"ex", E, hl, bar, pic, cap }   a row with roots, powers and brackets, held as data, and how it changes as each part is worked out (xN, xO, xR, xP, xB make its parts; exNext what comes first; exDo does it; exH writes it; exV its value)
              bar the end of the root’s bar can be dragged (G.ex) · pic { v, sp:[9, 16], pl, el } the tiles that are under the bar, as a square, and what is added after its edge ================= */
  const rtV = (n, m) => m === 3 ? Math.cbrt(n) : Math.sqrt(n), rtW = (n, m) => { const r = Math.round(rtV(n, m)); return pwV(r, m) === n; }, flR = (n, m) => { let r = Math.round(rtV(n, m)); while(pwV(r, m) > n) r--; while(pwV(r + 1, m) <= n) r++; return r; };
  const shutB = (s, i) => { let d = 0; for(let j = i; j < s.length; j++){ if(s[j] === "{") d++; else if(s[j] === "}" && !--d) return j; } return s.length; };
  /* long numbers get their small spaces, and a decimal can have an index */
  const Hin = s => H(s.replace(/(^|[^.\d])(\d{4,})/g, (m, a, n) => a + nS(+n)).replace(/(\d+\.\d+)\^(\d)/g, "\u0001$1\u0002$2\u0003")).slice(21, -7).replace(/\u0001/g, '<span class="pB">').replace(/\u0002/g, '</span><sup class="pI">').replace(/\u0003/g, "</sup>"), RADk = (x, k) => `<span class="rz">${k === 3 ? "∛" : "√"}(</span>${k === 3 ? `<span class="r3"><i aria-hidden="true">3</i>${RAD(x)}</span>` : RAD(x)}<span class="rz">)</span>`;
  function hxI(s){ s = String(s); let o = "", i = 0, buf = ""; const out = () => { if(buf){ const a = /^\s*/.exec(buf)[0], z = /\s*$/.exec(buf)[0]; o += buf.trim() ? a + Hin(buf.trim()) + z : buf; buf = ""; } }; while(i < s.length){ if((s[i] === "√" || s[i] === "∛") && s[i + 1] === "{"){ out(); const j = shutB(s, i + 1); o += RADk(hxI(s.slice(i + 2, j)), s[i] === "∛" ? 3 : 2); i = j + 1; if(s[i] === "^"){ o += `<sup class="pI">${s[i + 1]}</sup>`; i += 2; } continue; } buf += s[i++]; } out(); return o; }
  const HX = s => `<span class="nw eqn">${hxI(s)}</span>`, TR = s => TB(s).replace(/∛\{/g, "^{3}√{"), rtS = (n, m) => `${m === 3 ? "∛" : "√"}{${typeof n === "number" ? nS(n) : n}}`;

  /* ---------------- pieces: tiles or small cubes ---------------- */
  const PKC = { t:["#ede9fe", "#7c3aed"], x:["#ffedd5", "#ea580c"] }, CBX = { f:"#fed7aa", t:"#fff7ed", s:"#fdba74", l:"#c2410c" }, ghoB = (x, y, U, w, h, d, c) => { const W = w * U, H1 = h * U, dx = d * U * DX, dy = d * U * DY; return `<path d="M${f1(x)} ${f1(y)}h${f1(W)}v${f1(-H1)}h${f1(-W)}ZM${f1(x)} ${f1(y - H1)}l${f1(dx)} ${f1(-dy)}h${f1(W)}l${f1(-dx)} ${f1(dy)}M${f1(x + W + dx)} ${f1(y - H1 - dy)}v${f1(H1)}l${f1(-dx)} ${f1(dy)}" fill="none" stroke="${c || COL.muted}" stroke-width="2" stroke-dasharray="7 5"/>`; };
  /* n loose pieces in a box, as large as they can be, but not more than U */
  function looseP(n, X, Y, W, Hh, U, c){ const px = c ? 1.2 + DX : 1.24, py = c ? 1.2 + DY : 1.24; let best = null; for(let k = 1; k <= n; k++){ const r = Math.ceil(n / k), s = Math.min(W / (k * px), Hh / (r * py)); if(!best || s > best.s + 1e-9) best = { s, k, r }; } const s = Math.min(best.s, U); let k = best.k; if(s < best.s){ k = Math.min(n, Math.max(1, Math.floor(W / (s * px)))); const r0 = Math.floor(Hh / (s * py)), sq = Math.ceil(Math.sqrt(n * 1.6)); k = Math.max(Math.ceil(n / Math.max(1, r0)), Math.min(k, sq)); if(k * k === n && n > 1) k = Math.min(n, Math.floor(W / (s * px)), k + 2); } const r = Math.ceil(n / k), x0 = X + W / 2 - k * px * s / 2, y0 = Y + Hh / 2 - r * py * s / 2; return Array.from({ length:n }, (_, i) => ({ x:x0 + (i % k) * px * s, y:y0 + (Math.floor(i / k) + 1) * py * s, u:s })); }
  const pkBox = b => { const u = G.u, bt = u * 4; return { x:b.x + u * .4, y:b.y + u * .3, w:b.w - u * .8, h:b.h - bt - u * .3, cy:b.y + b.h }; };
  function pkL(b, M){
    const u = G.u, R = pkBox(b), c = M.w === "c", A = M.ar, used = A ? A.reduce((a, v) => a * v, 1) : 0, left = Math.max(0, M.N - used); if(!A) return { P:looseP(M.N, R.x, R.y, R.w, R.h, u * (c ? 2.4 : 2.8), c), R, left:0, used:0 };
    const side = R.w > R.h * .95, gapL = u * 1.2, sh = (e, s) => c ? spanO(e, e + (s ? (e - 1) * .75 : 0), e) : [e, e], own = c ? spanO(A[2], A[1] + (M.sep ? (A[1] - 1) * .75 : 0), A[0]) : [A[1], A[0]], big = [Math.max(own[0], M.mx ? sh(M.mx)[0] : 0), Math.max(own[1], M.mx ? sh(M.mx)[1] : 0)], fr = left || M.lo ? (side ? .64 : .68) : 1, W = side ? R.w * fr - (fr < 1 ? gapL : 0) : R.w, Hh = side ? R.h : R.h * fr - (fr < 1 ? gapL : 0);
    const U = Math.min(W / big[0], Hh / big[1], u * 4.4), x0 = R.x + W / 2 - big[0] * U / 2, y0 = R.y + Hh / 2 + big[1] * U / 2, P = [];   // the corner stays where it is while the edge grows
    if(c) for(let i = 0; i < Math.min(used, M.N); i++){ const e = A[0], j = Math.floor(i / (e * e)), k = Math.floor(i % (e * e) / e), q = i % e; P.push({ x:x0 + q * U + k * U * DX, y:y0 - j * U * (1 + (M.sep ? .75 : 0)) - k * U * DY, u:U, d:[-k, j, q] }); } else for(let i = 0; i < Math.min(used, M.N); i++) P.push({ x:x0 + i % A[1] * U, y:y0 - own[1] * U + (Math.floor(i / A[1]) + 1) * U, u:U });
    if(left) looseP(left, side ? R.x + W + gapL : R.x, side ? R.y : R.y + Hh + gapL, side ? R.w - W - gapL : R.w, side ? R.h : R.h - Hh - gapL, Math.min(U, u * 2.4), c).forEach(p => { p.ex = 1; P.push(p); });
    return { P, R, U, x0, y0, own, left, used };
  }
  const pieO = (p, c, ex) => c ? blkO(p.x, p.y, p.u, 1, 1, 1, false, ex ? CBX : null).replace(/stroke-width="1.8"/g, `stroke-width="${p.u < 9 ? .8 : p.u < 16 ? 1.1 : 1.5}"`) : `<rect x="${f1(p.x)}" y="${f1(p.y - p.u)}" width="${f1(p.u)}" height="${f1(p.u)}" rx="${f1(p.u * .08)}" fill="${ex ? PKC.x[0] : PKC.t[0]}" stroke="${ex ? PKC.x[1] : PKC.t[1]}" stroke-width="${p.u < 9 ? .8 : 1.5}"/>`;
  function pkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, c = B.w === "c", La = pkL(b, A), Lb = pkL(b, B), n = Math.max(La.P.length, Lb.P.length), many = c && B.N > 64;
    if(z || !many){ const Q = []; for(let i = 0; i < n; i++){ const p = La.P[i] || Lb.P[i], q = Lb.P[i] || La.P[i], e = z ? 1 : ease(seg(t, .5 * i / n, .5 * i / n + .5)); Q.push({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), u:lerp(p.u, q.u, e), d:q.d || p.d || [0, 0, i], ex:(e > .5 ? q : p).ex }); } if(c) Q.sort((a, d) => a.d[0] - d.d[0] || a.d[1] - d.d[1] || a.d[2] - d.d[2]); sp.push(rawS("pk", Q.map(p => pieO(p, c, p.ex)).join(""), { z:1, o:op })); }
    else { const all = (L, q, k) => { if(q > .01) sp.push(rawS(k, L.P.slice().sort((a, d) => a.d && d.d ? a.d[0] - d.d[0] || a.d[1] - d.d[1] || a.d[2] - d.d[2] : 0).map(p => pieO(p, c, p.ex)).join(""), { z:1, o:op * q })); }; all(La, 1 - seg(t, 0, .5), "pka"); all(Lb, seg(t, .4, .95), "pkb"); }
    const gh = (M, L, q, k) => { if(!M.gh || q < .02 || !L.U) return; const e = M.gh, w = e * L.U; sp.push(rawS("pkg" + k, c ? ghoB(L.x0, L.y0, L.U, e, e, e) : boxR(L.x0, L.y0 - w, w, w, "none", COL.muted, 2, "7 5"), { z:2, o:op * q })); }; if(z) gh(B, Lb, 1, ""); else { gh(A, La, 1 - seg(t, 0, .4), "a"); gh(B, Lb, seg(t, .6, 1), ""); }
    const edge = (M, L, q, k) => { if(!M.lab || q < .02 || !L.U) return; const w = (c ? M.ar[2] : M.ar[1]) * L.U, y = L.y0 + u * .75, h = TR(M.lab); sp.push(rawS("pke" + k, `<path d="M${f1(L.x0)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(L.x0)} ${f1(y)}h${f1(w)}M${f1(L.x0 + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${COL.start}" stroke-width="2.4" fill="none"/>`, { z:2, o:op * q }), txS("pkl" + k, L.x0 + w / 2, y + u * 1.5, h, { fs:u * 1.35, c:COL.start, fix:true, own:true, z:3, o:op * q })); }; const lk = M => M.lab + "|" + JSON.stringify(M.ar); if(z || lk(A) === lk(B) && Math.abs((La.U || 0) - (Lb.U || 0)) < .01) edge(B, Lb, 1, ""); else { edge(A, La, 1 - seg(t, 0, .35), "a"); edge(B, Lb, seg(t, .7, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "pkc" + k, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- a square laid on a times table chart ---------------- */
  function ttF(b, M){ const u = G.u, hs = Math.max(u * 1.7, 19), bt = u * 2.5, S1 = Math.min(b.w - hs - u * .5, b.h - hs - bt), x0 = b.x + (b.w - S1 - hs) / 2 + hs, y0 = b.y + hs + Math.max(0, (b.h - hs - bt - S1) * .4), w = M.win || [0, 0, M.n]; return ttW({ hs, S:S1, x0, y0, cy:y0 + S1 }, w); }
  const ttW = (F, w) => { const k = F.S / w[2]; return Object.assign({}, F, { w, k, X:v => F.x0 + (v - w[0]) * k, Y:v => F.y0 + (v - w[1]) * k, V:p => ((p[0] - F.x0) / k + w[0] + (p[1] - F.y0) / k + w[1]) / 2 }); };
  const TTC = { ln:"#d6e0f0", hd:"#eef2ff", hk:"#1e3a8a", sq:"#bbf7d0", rc:"#fde68a" }, lfC = n => { const L = []; for(let r = 1; r <= n + 1; r++) L.push([r, n + 1]); for(let c = n; c >= 1; c--) L.push([n + 1, c]); return L; };
  const numO = (L, fs, c, w) => `<g text-anchor="middle" fill="${c}">${L.map(n => `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(fs)}" style="font-family:var(--uiFont);font-weight:${w}">${n.h}</text>`).join("")}</g>`;
  function ttS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, F0 = ttF(b, B), wa = A.win || [0, 0, A.n], wb = B.win || [0, 0, B.n], e = z ? 1 : t; let w = wb; if(!z && String(wa) !== String(wb)){ const q = seg(t, 0, .8), W = Math.exp(lerp(Math.log(wa[2]), Math.log(wb[2]), q)), f = Math.abs(wa[2] - wb[2]) > 1e-6 ? (W - wa[2]) / (wb[2] - wa[2]) : q; w = [lerp(wa[0], wb[0], f), lerp(wa[1], wb[1], f), W]; }
    const F = ttW(F0, w), { X, Y, k, S:S1, x0, y0, hs } = F, n = B.n, has = f => { const a = A[f] != null && A[f] !== false, c = B[f] != null && B[f] !== false; return z ? c ? 1 : 0 : a && c && JSON.stringify(A[f]) === JSON.stringify(B[f]) ? 1 : lerp(a ? 1 : 0, c ? 1 : 0, t); }, dat = f => B[f] != null && B[f] !== false ? B[f] : A[f], cid = `tt${qKey}${G.card ? "c" : ""}`, R = (r, c, h, q) => `<rect x="${f1(X(c - 1))}" y="${f1(Y(r - 1))}" width="${f1(k)}" height="${f1(k)}" fill="${h}"${q < 1 ? ` opacity="${q.toFixed(3)}"` : ""}/>`;
    const lo = Math.max(0, Math.floor(w[0] + 1e-6)), hi = Math.min(n, Math.ceil(w[0] + w[2] - 1e-6)), lines = []; let s = `<clipPath id="${cid}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(S1)}" height="${f1(S1)}"/></clipPath>`, g = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(S1)}" height="${f1(S1)}" fill="#fff"/>`;
    const aD = has("dg"); if(aD > .01) for(let i = lo + 1; i <= hi; i++) g += R(i, i, TTC.sq, aD);
    const rc = (M, q) => { if(M.rc && q > .01) for(let r = 1; r <= M.rc[0]; r++) for(let c = 1; c <= M.rc[1]; c++) g += R(r, c, r === M.rc[0] && c === M.rc[1] ? TTC.rc : "#fef9e7", q); }; if(z || JSON.stringify(A.rc) === JSON.stringify(B.rc)) rc(B, 1); else { rc(A, 1 - seg(t, 0, .5)); rc(B, seg(t, .4, 1)); }
    if(has("lf") > .01){ const [m, j, jt] = dat("lf"), q = has("lf"), ja = z || !A.lf ? j : lerp(A.lf[1], j, t); lfC(m).forEach(([r, c], i) => { g += R(r, c, "#ffedd5", q); const f = clamp((A.lf ? ja : j * (z ? 1 : seg(t, .3, 1))) - i, 0, 1); if(f > 0) g += `<rect x="${f1(X(c - 1) + k * .07)}" y="${f1(Y(r - 1) + k * .07)}" width="${f1(k * .86)}" height="${f1(k * .86)}" rx="${f1(k * .08)}" fill="#fb923c" opacity="${(f * q).toFixed(2)}"/>`; }); }
    let L = ""; const inX = v => X(v) > x0 - .5 && X(v) < x0 + S1 + .5, inY = v => Y(v) > y0 - .5 && Y(v) < y0 + S1 + .5; for(let i = lo; i <= hi; i++) L += (inX(i) ? `M${f1(X(i))} ${f1(y0)}v${f1(S1)}` : "") + (inY(i) ? `M${f1(x0)} ${f1(Y(i))}h${f1(S1)}` : ""); const aT = has("dt"); if(aT > .01){ let T = ""; for(let i = Math.ceil(w[0] * 10); i <= (w[0] + w[2]) * 10; i++) if(i % 10) T += (inX(i / 10) ? `M${f1(X(i / 10))} ${f1(y0)}v${f1(S1)}` : "") + (inY(i / 10) ? `M${f1(x0)} ${f1(Y(i / 10))}h${f1(S1)}` : ""); g += `<path d="${T}" stroke="#dbe4f3" stroke-width="1" opacity="${aT.toFixed(2)}"/>`; } g += `<path d="${L}" stroke="${k > 60 ? "#94a3b8" : TTC.ln}" stroke-width="${k > 60 ? 2 : 1.3}"/>`;
    s += `<g clip-path="url(#${cid})">${g}</g><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(S1)}" height="${f1(S1)}" fill="none" stroke="#94a3b8" stroke-width="1.6"/>`;
    s += `<rect x="${f1(x0 - hs)}" y="${f1(y0 - hs)}" width="${f1(S1 + hs)}" height="${f1(hs)}" fill="${TTC.hd}"/><rect x="${f1(x0 - hs)}" y="${f1(y0)}" width="${f1(hs)}" height="${f1(S1)}" fill="${TTC.hd}"/>`; const ru = lerp(A.ru || 0, B.ru || 0, z ? 1 : t); if(ru > .01){ let T = ""; const dv = aT > .5 ? 10 : 1; for(let i = Math.ceil(w[0] * dv - 1e-6); i <= (w[0] + w[2]) * dv + 1e-6; i++){ const q = i % dv ? .22 : .42; T += (inX(i / dv) ? `M${f1(X(i / dv))} ${f1(y0)}v${f1(-hs * q)}` : "") + (inY(i / dv) ? `M${f1(x0)} ${f1(Y(i / dv))}h${f1(-hs * q)}` : ""); } s += `<path d="${T}" stroke="${TTC.hk}" stroke-width="2" opacity="${ru.toFixed(2)}"/>`; }
    sp.push(rawS("ttG", s, { z:0, o:op }));
    /* the numbers in the cells, and along the edges: in the middle of a column, or on the lines */
    const fs = Math.min(k * (G.wide || G.card ? .44 : .52), u * lerp(2.6, 1.9, aT), k / (n > 9 ? 1.95 : 1.5)), list = []; for(let r = lo + 1; r <= hi; r++) for(let c = lo + 1; c <= hi; c++){ const cn = lerp(.5, .17, aT), x = X(c - cn), y = Y(r - lerp(.5, .13, aT)); if(x > x0 && x < x0 + S1 && y > y0 && y < y0 + S1) list.push({ x, y:y + fs * .35, h:String(r * c), a:"middle" }); }
    if(fs > (G.card ? 5 : 7.4)) sp.push(rawS("ttN", numO(list, fs, "#0f172a", 750), { z:1, o:op * lerp(1, .3, aT) }));
    const hf = Math.min(hs * .62, k * .62), hy = ru * hs * .24, HL = []; for(let i = lo; i <= hi; i++){ const v = i - .5 * (1 - ru); if(i === 0 && ru < .98) continue; const x = X(v), y = Y(v); if(x >= x0 - 2 && x <= x0 + S1 + 2) HL.push({ x:clamp(x, x0 + (ru ? 0 : 0), x0 + S1), y:y0 - hs * .5 + hf * .35 - hy, h:String(i), a:"middle" }); if(y >= y0 - 2 && y <= y0 + S1 + 2 && (i || ru < .98)) HL.push({ x:x0 - hs * .5 - hy, y:y + hf * .35, h:String(i), a:"middle" }); }
    sp.push(rawS("ttH", numO(HL, hf, TTC.hk, 850), { z:1, o:op }));
    if(aT > .5 && k * .1 > txW("4.5", hf * .82) + 4){ const T2 = []; for(let i = Math.ceil(w[0] * 10); i <= (w[0] + w[2]) * 10; i++) if(i % 10 && X(i / 10) < x0 + S1 - 3) T2.push({ x:X(i / 10), y:y0 - hs * .5 + hf * .35 - hy, h:(i / 10).toFixed(1), a:"middle" }); sp.push(rawS("ttT", numO(T2, hf * .82, "#475569", 750), { z:1, o:op * seg(aT, .5, 1) })); }
    /* dashed squares, and squares that were tried */
    const box = (v, c, sw, d, f) => { const X1 = Math.max(x0, X(0)), Y1 = Math.max(y0, Y(0)), x2 = Math.min(X(v), x0 + S1), y2 = Math.min(Y(v), y0 + S1); return `<path d="M${f1(X1)} ${f1(Y1)}H${f1(x2)}${X(v) <= x0 + S1 ? `V${f1(y2)}` : `M${f1(x2)} ${f1(y2)}`}${Y(v) <= y0 + S1 ? `H${f1(X1)}` : `M${f1(X1)} ${f1(y2)}`}V${f1(Y1)}" fill="none" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}/>${f ? `<rect x="${f1(X1)}" y="${f1(Y1)}" width="${f1(x2 - X1)}" height="${f1(y2 - Y1)}" fill="${f}"/>` : ""}`; };
    if(has("gh") > .01) sp.push(rawS("ttO", dat("gh").map(v => box(v, "#334155", 2.4, "7 5")).join(""), { z:2, o:op * has("gh") }));
    if(has("tq") > .01) dat("tq").forEach(([v, h, c], i) => { const q = z || A.tq && A.tq[i] ? has("tq") : t, xx = X(v), low = v < (dat("sq") || 99); sp.push(rawS("ttQ" + v, box(v, c || "#0f766e", 2.6, "6 4"), { z:2, o:op * q })); const wq = txW(TR(h || ""), u * 1.05) / 2, sv = dat("sq"), al = (B.sq != null ? B : A).al, tight = low && al && sv && Y(v) - u * .55 < Math.max(y0, Y(0)) + u * 3.3, xs = Math.min(X(sv || 1), x0 + S1), ax = tight ? Math.max(xs, (Math.max(x0, X(0)) + xs) / 2 + txW(TR(al), Math.min(u * 1.3, (X(sv) - x0) / 3.6)) / 2) + u * .9 : 0; if(h) sp.push(pillS("ttq" + v, clamp(tight ? ax + wq : (x0 + xx) / 2, x0 + wq + 8, x0 + S1 - wq - 8), tight ? Math.max(y0, Y(0)) + u * 1.7 : low ? Y(v) - u * .55 : Y(v) + u * 1.35, TR(h), u * 1.05, "#fff", c || "#0f766e", c || "#0f766e", { o:op * q })); });
    /* the square: it slides in from the right */
    const sa = A.sq, sb = B.sq; if(sb != null || !z && sa != null){ const inn = sa == null, out = sb == null, v = z ? sb : inn ? sb : out ? sa : lerp(sa, sb, t), q = z ? 1 : inn ? seg(t, 0, .25) : out ? 1 - t : 1, dx = z || !inn ? 0 : (1 - ease(seg(t, .05, .9))) * (G.W - x0 - 10), M = B.sq != null ? B : A, xe = X(v), ye = Y(v); const X1 = Math.max(x0, X(0)), Y1 = Math.max(y0, Y(0));
      sp.push(rawS("ttS", `<g transform="translate(${f1(dx)} 0)"><rect x="${f1(X1)}" y="${f1(Y1)}" width="${f1(Math.min(xe, x0 + S1) - X1)}" height="${f1(Math.min(ye, y0 + S1) - Y1)}" fill="${RTC.s}" fill-opacity=".17"/>${box(v, RTC.s, 3.4)}</g>`, { z:2, o:op * q }));
      const f2 = z ? 1 : inn ? seg(t, .1, .3) : q, cx = (X1 + Math.min(xe, x0 + S1)) / 2 + dx, cy = (Y1 + Math.min(ye, y0 + S1)) / 2; if(M.al) sp.push(pillS("ttA", cx, k > 60 ? Y1 + u * 1.7 : cy + u * .4, TR(M.al), Math.min(u * 1.3, (xe - x0) / 3.6), "#fff", RTC.s, RTC.k, { o:op * q * f2 }));
      const eg = (h, q2, kk) => { if(!h || q2 < .02) return; const T = TR(h), w2 = txW(T, u * 1.12) / 2 + u * .5; sp.push(rawS("ttE" + kk, `<path d="M${f1(xe)} ${f1(ye)}V${f1(F.cy + u * .45)}" stroke="${RTC.s}" stroke-width="2" stroke-dasharray="3 4"/>`, { z:2, o:op * q2 }), pillS("ttL" + kk, clamp(xe, x0 + w2 - hs, Math.max(x0 + w2, x0 + S1 - w2 + u)), F.cy + u * 1.75, T, u * 1.12, "#ede9fe", RTC.s, RTC.k, { o:op * q2 })); }; if(z || A.sl === B.sl) eg(B.sl, z ? 1 : q, ""); else { eg(A.sl, 1 - seg(t, 0, .35), "a"); eg(B.sl, seg(t, .65, 1), ""); } }
    /* the class's mark on the diagonal */
    const mk = B.mk != null ? B.mk : A.mk; if(mk != null && has("mk") > .01){ const x = X(mk), y = Y(mk), q = has("mk"); if(x <= x0 + S1 + 2 && x >= x0 - 2){ if(B.hd) sp.push(rawS("ttM", `<path d="M${f1(x0)} ${f1(y0)}L${f1(x0 + S1)} ${f1(y0 + S1)}" stroke="${RTC.g}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7"/><path d="M${f1(x0)} ${f1(y)}H${f1(x)}V${f1(y0)}" stroke="${RTC.g}" stroke-width="2.2" fill="none" stroke-dasharray="7 5"/>`, { z:2, o:op * q }), hdlS("ttD", [x, y], RTC.g, u * .7)); else sp.push(rawS("ttP", `<path d="M${f1(x - u * .42)} ${f1(y)}h${f1(u * .84)}M${f1(x)} ${f1(y - u * .42)}v${f1(u * .84)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M${f1(x - u * .42)} ${f1(y)}h${f1(u * .84)}M${f1(x)} ${f1(y - u * .42)}v${f1(u * .84)}" stroke="${RTC.g}" stroke-width="3.6" stroke-linecap="round"/>`, { z:4, o:op * q })); } }
    if(!B.sl || B.cap) swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "ttc" + kk, b.x + b.w / 2, F.cy + u * 1.75, TR(h), b.w - u, u * 1.2, { c:COL.ink, o:op * p }); });
    if(z && op === 1 && !G.card) G.tt = { F, v:mk, s:sb };
    return F;
  }
  const RTC = { s:"#7c3aed", k:"#5b21b6", g:"#db2777" };

  /* ---------------- a cube with an edge of any length ---------------- */
  function cbS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, mx = lerp(A.mx, B.mx, z ? 1 : t), e = lerp(A.e, B.e, z ? 1 : t), R = pkBox(b), full = spanO(mx, mx, mx), U = Math.min(R.w / full[0], R.h / full[1], u * 5), x0 = R.x + R.w / 2 - full[0] * U / 2, y0 = R.y + R.h / 2 + full[1] * U / 2;
    if(B.gh || A.gh){ const q = z ? B.gh ? 1 : 0 : lerp(A.gh ? 1 : 0, B.gh ? 1 : 0, t), g = B.gh || A.gh; if(q > .01) sp.push(rawS("cbG", ghoB(x0, y0, U, g, g, g), { z:0, o:op * q })); } sp.push(rawS("cb", blkO(x0, y0, U, e, e, e, true), { z:1, o:op }));
    if(B.inn) sp.push(rawS("cbI", ghoB(x0, y0, U, B.inn, B.inn, B.inn, "#5b21b6"), { z:2, o:op }));
    const eg = (h, q, k, ee) => { if(!h || q < .02) return; const w = ee * U, y = y0 + u * .75; sp.push(rawS("cbe" + k, `<path d="M${f1(x0)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(x0)} ${f1(y)}h${f1(w)}M${f1(x0 + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${COL.start}" stroke-width="2.4" fill="none"/>`, { z:2, o:op * q }), txS("cbl" + k, x0 + w / 2, y + u * 1.5, TR(h), { fs:u * 1.35, c:COL.start, fix:true, own:true, z:3, o:op * q })); }; if(z || A.sl === B.sl) eg(B.sl, 1, "", e); else { eg(A.sl, 1 - seg(t, 0, .4), "a", e); eg(B.sl, seg(t, .6, 1), "", e); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "cbc" + k, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- a square cut into blocks ---------------- */
  function cgL(b, M){ const u = G.u, a = M.a, k = M.b, R0 = pkBox(b), tp = G.card ? 0 : u * 1.9, R = Object.assign({}, R0, { y:R0.y + tp, h:R0.h - tp }), n = a * a, g = M.g || 0; let c = a, gp = g; if(M.ln){ gp = Math.max(.45, k * .16); let best = 0; for(let i = 1; i <= n; i++){ if(i === a && n > 1) continue; const r = Math.ceil(n / i), s = Math.min(R.w / (i * k + (i - 1) * gp), R.h / (r * k + (r - 1) * gp)); if(s > best + 1e-9){ best = s; c = i; } } } const r = Math.ceil(n / c), W = c * k + (c - 1) * gp, Hh = r * k + (r - 1) * gp, U = Math.min(R.w / Math.max(W, a * k), R.h / Math.max(Hh, a * k), u * 3.4), x0 = R.x + R.w / 2 - W * U / 2, y0 = R.y + R.h / 2 - Hh * U / 2; return { U, R, W, Hh, x0, y0, P:Array.from({ length:n }, (_, i) => [x0 + i % c * (k + gp) * U, y0 + Math.floor(i / c) * (k + gp) * U]) }; }
  function cgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, a = B.a, k = B.b, La = cgL(b, A), Lb = cgL(b, B), n = a * a, U = z ? Lb.U : lerp(La.U, Lb.U, ease(t)); let s = "";
    const cut = lerp(A.g || A.ln ? 1 : A.ct ? 1 : 0, B.g || B.ln ? 1 : B.ct ? 1 : 0, z ? 1 : t); if(cut < .01) s = tilesO(Lb.x0, Lb.y0, U, a * k, a * k, TL[0], 2.7); else for(let i = 0; i < n; i++){ const e = z ? 1 : ease(seg(t, .4 * i / n, .4 * i / n + .6)), x = lerp(La.P[i][0], Lb.P[i][0], e), y = lerp(La.P[i][1], Lb.P[i][1], e), C = cut > .02 && (i % a + Math.floor(i / a)) % 2 ? ["#ddd6fe", TL[0][1]] : TL[0]; s += tilesO(x, y, U, k, k, C, .8 + 1.9 * cut); } sp.push(rawS("cg", s, { z:1, o:op }));
    const lab = (h, x, y, w, q, key, up) => { if(!h || q < .02) return; const T = TR(h); sp.push(rawS("cgb" + key, `<path d="M${f1(x)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(x)} ${f1(y)}h${f1(w)}M${f1(x + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${up ? "#c2410c" : COL.start}" stroke-width="2.4" fill="none"/>`, { z:2, o:op * q }), txS("cgt" + key, clamp(x + w / 2, b.x + txW(T, u * 1.3) / 2, b.x + b.w - txW(T, u * 1.3) / 2), up ? y - u * .6 : y + u * 1.45, T, { fs:u * 1.3, c:up ? "#c2410c" : COL.start, fix:true, own:true, z:3, o:op * q })); };
    const both = (M, L, q, key) => { if(M.w) lab(M.w, L.x0, L.y0 + L.Hh * L.U + u * .7, L.W * L.U, q, "w" + key); if(M.k) lab(M.k, L.x0, L.y0 - u * .55, k * L.U, q, "k" + key, true); }; const sm = JSON.stringify([A.w, A.k, A.g, A.ln]) === JSON.stringify([B.w, B.k, B.g, B.ln]); if(z || sm) both(B, Lb, 1, ""); else { both(A, La, 1 - seg(t, 0, .35), "a"); both(B, Lb, seg(t, .7, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "cgc" + kk, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- two squares, side by side and together ---------------- */
  function abL(b, M){ const u = G.u, { a, b:c } = M, n = a + c, R = pkBox(b), r = Math.sqrt(a * a + c * c), U = Math.min(R.w / n, R.h / n, u * 3.6), x0 = R.x + (R.w - n * U) / 2, yb = R.y + R.h / 2 + n * U / 2, P = [], wh = rtW(a * a + c * c, 2), q = Math.round(r); for(let i = 0; i < a * a; i++){ const cx = i % a, cy = Math.floor(i / a); P.push(M.p === 2 ? wh ? [i % q, Math.floor(i / q)] : null : M.p === 1 ? [cx, cy - n + a] : [cx, cy]); } for(let i = 0; i < c * c; i++){ const j = i + a * a, cx = i % c, cy = Math.floor(i / c); P.push(M.p === 2 ? wh ? [j % q, Math.floor(j / q)] : null : [a + cx, cy]); } const base = M.p === 2 ? q : 0, top = i => M.p === 2 ? q : i < a * a ? a : c; return { U, x0, yb, n, r, wh, P:P.map((p, i) => p && [x0 + p[0] * U, yb - (top(i) - p[1]) * U]) }; }
  function abS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, La = abL(b, A), Lb = abL(b, B), { a, b:c } = B, U = Lb.U, C = i => i < a * a ? TL[1] : TL[2], pc = (x, y, i, q) => `<rect x="${f1(x + .6)}" y="${f1(y + .6)}" width="${f1(U - 1.2)}" height="${f1(U - 1.2)}" rx="${f1(U * .08)}" fill="${C(i)[0]}" stroke="${C(i)[1]}" stroke-width="1.6"${q < 1 ? ` opacity="${q.toFixed(2)}"` : ""}/>`, n = a * a + c * c; let s = "";
    const whole = M => M.p !== 2 || Lb.wh, one = (M, q) => { if(M.p === 2 && !Lb.wh && q > .01) sp.push(rawS("abO", boxR(Lb.x0, Lb.yb - Lb.r * U, Lb.r * U, Lb.r * U, TL[0][0], TL[0][1], 3), { z:1, o:op * q })); };
    if(z || whole(A) && whole(B)){ if(whole(B)) for(let i = 0; i < n; i++){ const e = z ? 1 : ease(seg(t, .4 * i / n, .4 * i / n + .6)); s += pc(lerp(La.P[i][0], Lb.P[i][0], e), lerp(La.P[i][1], Lb.P[i][1], e), i, 1); } one(B, 1); } else { const M = whole(A) ? A : B, L = whole(A) ? La : Lb, q = whole(A) ? 1 - seg(t, 0, .5) : seg(t, .5, 1); for(let i = 0; i < n; i++) s += pc(...L.P[i], i, 1); s = `<g opacity="${q.toFixed(2)}">${s}</g>`; one(M === A ? B : A, 1 - q); } if(s) sp.push(rawS("ab", s, { z:1, o:op }));
    const fr = z ? B.p === 1 ? 1 : 0 : lerp(A.p === 1 ? 1 : 0, B.p === 1 ? 1 : 0, t); if(fr > .01){ const w = Lb.n * U, x0 = Lb.x0, y1 = Lb.yb - w; sp.push(rawS("abF", boxR(x0, y1, w, w, "none", COL.muted, 2.2, "7 5") + boxR(x0 + a * U + 2, y1 + 2, c * U - 4, a * U - 4, "#fff1f2", "#e11d48", 2, "5 4") + boxR(x0 + 2, y1 + a * U + 2, a * U - 4, c * U - 4, "#fff1f2", "#e11d48", 2, "5 4"), { z:0, o:op * fr })); const f = Math.min(u * 1.2, Math.min(a, c) * U * .5); if(f > 8) [[x0 + (a + c / 2) * U, y1 + a * U / 2, "abx"], [x0 + a * U / 2, y1 + (a + c / 2) * U, "aby"]].forEach(([x, y, kk]) => { const h = `${a} × ${c}`, g = Math.min(f, (kk === "abx" ? c : a) * U / txW(h, 1) * .86); sp.push(txS(kk, x, y + g * .34, h, { fs:g, c:"#be123c", fix:true, own:true, z:3, o:op * fr })); }); }
    const bas = (M, q, kk) => { if(q < .02) return; const y = Lb.yb + u * .75, ln = (x, w, h, c0, k2, dy) => sp.push(rawS("abl" + k2 + kk, `<path d="M${f1(x)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(x)} ${f1(y)}h${f1(w)}M${f1(x + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${c0}" stroke-width="2.6" fill="none"/>`, { z:2, o:op * q }), txS("abt" + k2 + kk, x + w / 2, y + u * 1.5, TR(h), { fs:u * 1.3, c:c0, fix:true, own:true, z:3, o:op * q })); if(M.p === 2) ln(Lb.x0, Lb.r * U, M.sl || (Lb.wh ? String(Math.round(Lb.r)) : rtS(n, 2)), COL.start, "o"); else { ln(Lb.x0, a * U, String(a), TL[1][1], "a"); ln(Lb.x0 + a * U, c * U, String(c), TL[2][1], "b"); } }; if(z || A.p === B.p && A.sl === B.sl || A.p !== 2 && B.p !== 2) bas(B, 1, ""); else { bas(A, 1 - seg(t, 0, .35), "a"); bas(B, seg(t, .65, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "abc" + kk, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- a row with roots, powers and brackets ---------------- */
  /* its parts: a number, a sign, a root (k 2 or 3) of a row, a number with an index, a row in brackets. Each has an id, so it can be followed as the row changes */
  let XID = 0; const xid = () => "x" + (++XID), xN = (v, id) => ({ t:"n", v, id:id || xid() }), xO = (v, id) => ({ t:"o", v, id:id || xid() }), xR = (x, k, id) => ({ t:"r", k:k || 2, x, id:id || xid() }), xP = (v, e, id) => ({ t:"p", v, e:e || 2, id:id || xid() }), xB = (x, e, id) => ({ t:"b", x, e:e || 0, id:id || xid() });
  const opF = (a, o, b) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : a / b, n6 = v => Math.round(v * 1e6) / 1e6, atomV = z => z.t === "n" ? z.v : z.t === "p" ? pwV(z.v, z.e) : z.t === "r" ? n9(rtV(exV(z.x), z.k)) : z.e ? pwV(exV(z.x), z.e) : exV(z.x);
  function exV(E){ const V = E.filter((z, i) => i % 2 === 0).map(atomV), O2 = E.filter((z, i) => i % 2).map(z => z.v); for(let i = 0; i < O2.length;) if(/[×÷]/.test(O2[i])){ V.splice(i, 2, opF(V[i], O2[i], V[i + 1])); O2.splice(i, 1); } else i++; return n9(V.reduce((a, v, i) => i ? opF(a, O2[i - 1], v) : v, 0)); }
  const exT = E => E.map(z => z.t === "n" ? nS(z.v) : z.t === "o" ? ` ${z.v} ` : z.t === "p" ? `${nS(z.v)}^${z.e}` : z.t === "r" ? `${z.k === 3 ? "∛" : "√"}{${exT(z.x)}}` : `(${exT(z.x)})${z.e ? `^${z.e}` : ""}`).join(""), exH = E => HX(exT(E));
  /* everything that can be done now: { in: what it is inside, id(s), say }. exNext gives the one that comes first (or several of the same kind that don't touch) */
  const lone = z => z.x.length === 1 && z.x[0].t === "n";
  function exNext(E){
    const deep = E.find(z => (z.t === "r" || z.t === "b") && !lone(z)); if(deep) return Object.assign(exNext(deep.x), { host:deep.id, kind:deep.t });
    const un = E.filter(z => z.t === "p" || (z.t === "r" || z.t === "b") && lone(z)); if(un.length) return { d:"u", at:un.map(z => z.id) }; for(const re of [/[×÷]/, /[+−]/]){ const i = E.findIndex(z => z.t === "o" && re.test(z.v)); if(i > 0) return { d:"o", at:[E[i].id] }; } return null;
  }
  /* the row after those parts are worked out. Brackets with only one number left in them go: (3 + 3)^2 becomes 6^2, and rv keeps what the brackets came to */
  function exDo(E, N){
    const out = []; E.forEach((z, i) => { if(N.at.includes(z.id) && z.t !== "o"){ out.push(Object.assign(xN(n9(atomV(z)), "v" + z.id), { fr:[z.id].concat(z.x ? z.x.map(q => q.id) : []) })); return; } if(z.t === "o" && N.at.includes(z.id)){ const a = out.pop(), c = E[i + 1]; out.push(Object.assign(xN(n9(opF(atomV(a), z.v, atomV(c))), "v" + z.id), { fr:[a.id, z.id, c.id] })); out.skip = c.id; return; } if(out.skip === z.id){ out.skip = null; return; } if(!z.x || lone(z)){ out.push(z); return; } const y = Object.assign({}, z, { x:exDo(z.x, N) }), v = y.x[0]; out.push(z.t === "b" && lone(y) && v.v >= 0 ? Object.assign(z.e ? xP(v.v, z.e, "w" + z.id) : xN(v.v, "w" + z.id), { fr:[z.id].concat(z.x.map(q => q.id), v.fr || []), rv:v }) : y); }); delete out.skip; return out;
  }
  const findX = (E, id) => { for(const z of E){ if(z.id === id) return z; if(z.x){ const r = findX(z.x, id); if(r) return r; } } return null; }, sideX = (E, id) => { for(let i = 0; i < E.length; i++){ if(E[i].id === id) return [E[i - 1], E[i], E[i + 1]]; if(E[i].x){ const r = sideX(E[i].x, id); if(r) return r; } } return null; };
  /* the words for one thing that could be done, as in "√{25}" or "16 + 9" */
  const opW = (E, id) => { const z = findX(E, id); return z.t === "o" ? exT(sideX(E, id)) : exT([z]); }, opsX = E => { const L = []; E.forEach((z, i) => { if(z.t === "o") L.push(z.id); else if(z.t === "p" || z.t === "r" && lone(z)) L.push(z.id); if(z.x) L.push(...opsX(z.x)); }); return L; };
  /* where each part goes, with its left end at 0 and letters of size 1 */
  function exLay(E){
    const G1 = {}, put = (L, x) => { L.forEach(z => { if(z.t === "n"){ const w = txW(nS(z.v), 1); G1[z.id] = { k:"n", h:nS(z.v), x, w, z }; x += w; } else if(z.t === "o"){ const w = txW(z.v, 1) + .5; G1[z.id] = { k:"o", h:z.v, x:x + .25, w:w - .5, z }; x += w; } else if(z.t === "p"){ const w = txW(nS(z.v), 1), e = txW(String(z.e), .62); G1[z.id] = { k:"p", h:nS(z.v), e:String(z.e), x, w:w + e + .03, w0:w, z }; x += w + e + .05; } else if(z.t === "r"){ const x0 = x, k = z.k === 3 ? .2 : 0; const x1 = put(z.x, x + k + .68) + .14; G1[z.id] = { k:"r", x:x0, w:x1 - x0, sh:k, z }; x = x1 + .04; } else { const p = txW("(", 1), x0 = x, x1 = put(z.x, x + p); G1[z.id] = { k:"b", x:x0, w:x1 + p - x0, p, e:z.e, z }; x = x1 + p + (z.e ? .5 : .03); if(z.e) G1[z.id].w0 = x1 + p - x0; } }); return x; }; const w = put(E, 0); return { w, G:G1 };
  }
  const radP = (x, y, fs, w, sh) => { const q = x + sh * fs; return `M${f1(q)} ${f1(y - fs * .28)}l${f1(fs * .13)} ${f1(-fs * .08)}l${f1(fs * .2)} ${f1(fs * .5)}L${f1(q + fs * .6)} ${f1(y - fs * .96)}H${f1(x + w)}`; };
  function exF(b, M){ const u = G.u, L = exLay(M.E), pic = M.pic || M.rm, fs = Math.min(u * 3.1, (b.w - u * 1.6) / Math.max(L.w, M.mw || 0)), top = pic ? b.y + fs * 1.35 : b.y + (b.h - u * 2.4) / 2 + fs * .3, cx = b.x + b.w / 2; return { L, fs, x0:cx - L.w * fs / 2, y:top, py:top + fs * .75 + u * .6 }; }
  function exS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, Fa = exF(b, A), Fb = exF(b, B), fs = z ? Fb.fs : lerp(Fa.fs, Fb.fs, t), y = z ? Fb.y : lerp(Fa.y, Fb.y, t), at = (F, id) => { const g = F.L.G[id]; return g && { x:F.x0 + g.x * F.fs, w:g.w * F.fs, g }; }, ids = [...new Set(Object.keys(Fa.L.G).concat(Object.keys(Fb.L.G)))], to = {}; Object.values(Fb.L.G).forEach(g => (g.z.fr || []).forEach(i => { to[i] = g.z.id; })); const back = {}; Object.values(Fa.L.G).forEach(g => (g.z.fr || []).forEach(i => { back[i] = g.z.id; }));
    const hlq = (M, F, q) => { if(!M.hl || q < .02) return; const X = M.hl.map(i => at(F, i)).filter(Boolean); if(!X.length) return; const a = Math.min(...X.map(v => v.x)) - fs * .12, c = Math.max(...X.map(v => v.x + v.w)) + fs * .1; sp.push(rawS("exh" + (M === A ? "a" : ""), `<rect x="${f1(a)}" y="${f1(F.y - fs * 1.06)}" width="${f1(c - a)}" height="${f1(fs * 1.4)}" rx="${f1(fs * .2)}" fill="#ffedd5" stroke="#f97316" stroke-width="2.4"/>`, { z:0, o:op * q })); };
    if(z || JSON.stringify(A.hl) === JSON.stringify(B.hl) && JSON.stringify(A.E) === JSON.stringify(B.E)) hlq(B, Fb, 1); else { hlq(A, Fa, 1 - seg(t, 0, .3)); hlq(B, Fb, seg(t, .7, 1)); }
    ids.forEach(id => {
      const a = at(Fa, id), c = at(Fb, id), g = (c || a).g, col = COL.ink; let x, w, q = 1; if(z){ if(!c) return; x = c.x; w = c.w; } else if(a && c){ x = lerp(a.x, c.x, ease(t)); w = lerp(a.w, c.w, ease(t)); } else if(a){ const d = to[id] && at(Fb, to[id]); q = 1 - seg(t, .15, .5); w = a.w; x = d ? lerp(a.x, d.x + d.w / 2 - a.w / 2, ease(seg(t, 0, .6))) : a.x; } else { const d = back[id] && at(Fa, back[id]); q = seg(t, .45, .85); w = c.w; x = d ? lerp(d.x + d.w / 2 - c.w / 2, c.x, ease(seg(t, .4, 1))) : c.x; } if(q < .02) return;
      const T = (kk, h, xx, yy, f, cc) => sp.push(txS("ex" + id + kk, xx, yy, h, { fs:f, a:"start", c:cc || col, fix:true, own:true, halo:false, z:3, o:op * q }));
      if(g.k === "n" || g.k === "o") T("", g.h, x, y, fs, g.z.t === "n" && g.z.fr && !z ? COL.ans : null); else if(g.k === "p"){ T("", g.h, x, y, fs, PWK.b); T("e", g.e, x + (g.w0 + .03) * fs, y - fs * .42, fs * .62, PWK.i); } else if(g.k === "r"){ sp.push(rawS("ex" + id, `<path d="${radP(x, y, fs, w, g.sh)}" fill="none" stroke="#0f766e" stroke-width="${f1(Math.max(2.4, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/>`, { z:2, o:op * q })); if(g.z.k === 3) T("3", "3", x + fs * .1, y - fs * .52, fs * .46, "#0f766e"); } else { T("l", "(", x, y, fs); T("r", ")", x + w - (g.e ? (g.w - g.w0) * fs : 0) - g.p * fs, y, fs); if(g.e) T("e", String(g.e), x + (g.w0 + .02) * fs, y - fs * .42, fs * .62, PWK.i); }
    });
    if(B.bar && z && op === 1){ const r = at(Fb, B.bar); if(r){ const hx = r.x + r.w, hy = y - fs * .96; sp.push(hdlS("exB", [hx, hy], COL.live, u * .62)); if(!G.card) G.ex = { F:Fb, x:hx, y:hy, fs }; } }
    const pic = (M, F, q, kk) => { if(!M.pic || q < .02) return; const p = M.pic, bot = b.y + b.h - u * (M.cap ? 2 : .6) - u * 2.1, hh = bot - F.py, e = Math.sqrt(p.v), tot = e + (p.pl || 0), U = Math.min(hh / Math.max(e, 1), (b.w - u * 2) / Math.max(tot, 1), u * 2.6), x0 = b.x + b.w / 2 - tot * U / 2, y1 = F.py + (hh + e * U) / 2; if(U < 1.5) return; let s = ""; const wh = rtW(p.v, 2), r = Math.round(e); if(wh && U > 4) for(let i = 0; i < r * r; i++){ const C = p.sp ? i < p.sp[0] ? TL[1] : TL[2] : TL[0]; s += `<rect x="${f1(x0 + i % r * U + .5)}" y="${f1(y1 - (r - Math.floor(i / r)) * U + .5)}" width="${f1(U - 1)}" height="${f1(U - 1)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="${U < 9 ? .8 : 1.3}"/>`; } else s = boxR(x0, y1 - e * U, e * U, e * U, TL[0][0], TL[0][1], 2.6);
      if(p.pl) for(let i = 0; i < p.pl; i++) s += `<path d="M${f1(x0 + (e + i) * U + 1)} ${f1(y1 + u * .0)}h${f1(U - 2)}" stroke="${COL.step}" stroke-width="${f1(Math.max(4, u * .42))}"/>`;
      const yl = y1 + u * .7, bl = (x, w, h, c, k2) => { s += `<path d="M${f1(x)} ${f1(yl - u * .22)}v${f1(u * .44)}M${f1(x)} ${f1(yl)}h${f1(w)}M${f1(x + w)} ${f1(yl - u * .22)}v${f1(u * .44)}" stroke="${c}" stroke-width="2.2" fill="none"/>`; sp.push(txS("exp" + k2 + kk, x + w / 2, yl + u * 1.35, TR(h), { fs:u * 1.2, c, fix:true, own:true, z:3, o:op * q })); }; bl(x0, e * U, p.el || (wh ? String(r) : rtS(p.v, 2)), COL.start, "e"); if(p.pl) bl(x0 + e * U, p.pl * U, `+ ${nS(p.pl)}`, COL.step, "p"); sp.push(rawS("expS" + kk, s, { z:1, o:op * q })); };
    const ps = M => JSON.stringify(M.pic || null); if(z || ps(A) === ps(B)) pic(B, Fb, 1, ""); else { pic(A, Fa, 1 - seg(t, 0, .4), "a"); pic(B, Fb, seg(t, .5, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "exc" + kk, b.x + b.w / 2, B.pic || B.rm ? b.y + b.h - u * .55 : Fb.y + Fb.fs * 1.5, TR(h), b.w - u, u * 1.6, { c:COL.muted, o:op * p }); });
  }


  /* ================= relate/laws.js: the index laws, with numbers (Stage 4 Indices, 29 December 2026) =================
     After parts.js, sqline.js, powers.js, primes.js and roots.js. A power is a row of tiles, and every law is something that happens to the tiles.
       lwS  { m:"lw", k, … }   drawn on its way from one state to another: f(sp, b, A, B, t, o). Every tile has a name, so it glides from one state to the next
            k "mu"  G:[[2, 3], [2, 4]] groups of tiles, multiplied · p 0 apart, 1 in one row, 2 each 2 with a 5 (the same index) · lab words under each group · tot words under the row · cnt words above each group once they are joined
                    a group [4, 1, [2, 2]] is 4 cut into 2 × 2 · need: a second row with this many tiles under it, and the empty places in the first
            k "dv"  N, D groups on top and underneath (nq, dq: a ? there instead) · p 0 plain, 1 pairs joined by a line, 2 each pair is 1, 3 what is left · tot, lt and lb words
            k "pw"  b, n, c: c copies of a row of n tiles · p 0 one copy, 1 all of them, 2 joined, with what goes across and down · lab, tot · sp the base is cut into [2, 2]
            k "ad"  G, op: powers that are added or subtracted, one row each · lab · p 1 the same tiles as a product: J [2, 2, 2, 3] · tot
       lrS  { m:"lr", L:[{ b, hi, lo, v, q, on, hd }, …], at:[ladder, rung], mv:[[ladder, from, to, words], …], eq }   ladders of powers. Every ladder is drawn to one scale of × and ÷, so numbers that are the same are at the same height
            v how many values are shown, from the top or [rungs] · q rungs with a ? · on rungs with a ring · at where the marker is · mv arrows beside the rungs · eq a line across at this value ================= */
  const LWG = .13, tl1 = 1 + LWG;
  function lwT(L, id, v, x, y, z){ L.T.push(Object.assign({ id, v, x, y }, z || {})); }
  /* a group's tiles: their names and what is on them */
  const grpT = (g, i, k) => { const [b, n, sp] = g, O = []; for(let j = 0; j < n; j++) if(sp) sp.forEach((v, a) => O.push([`${k}${i}.${j}${"abc"[a]}`, v, `${k}${i}.${j}`])); else O.push([`${k}${i}.${j}`, b, `${k}${i}.${j}a`]); return O; };
  function layLw(M, b){
    const L = { T:[], S:[], B:[], V:[], P:[], X:[], w:1, h:1 }, wide = b.w > b.h * 1.15;
    if(M.k === "mu"){
      const Q = M.G.map((g, i) => grpT(g, i, "g")), all = Q.flat();
      if(M.p === 2){ const [A, C] = Q; A.forEach((t, j) => { const x = j * 1.95; L.X.push(["c" + j, x - .16, -.16, 1.32, 2.3 + .02]); lwT(L, t[0], t[1], x, 0, { fr:t[2] }); lwT(L, C[j][0], C[j][1], x, tl1, { fr:C[j][2] }); L.S.push(["ct" + j, M.each || nS(t[1] * C[j][1]), x + .5, 3.12, .78, COL.start]); if(j) L.S.push(["cx" + j, "×", x - .475, 1.3, .62, COL.muted]); }); L.w = A.length * 1.95 - .95; L.h = M.tot ? 4.7 : 3.5; if(M.tot) L.S.push(["tot", M.tot, L.w / 2, 4.5, .95, COL.ans]); return L; }
      if(M.p){ let x = 0; const run = []; Q.forEach((g, i) => { const x0 = x; g.forEach(t => { lwT(L, t[0], t[1], x, 0, { fr:t[2] }); x += tl1; }); if(M.cnt && M.cnt[i] != null) L.B.push(["c" + i, x0, x - LWG, -.2, -1, M.cnt[i], COL.start]); const r = run[run.length - 1]; if(r && r.b === g[0][1] && g.every(t => t[1] === r.b)) r.x1 = x - LWG; else run.push({ b:g[0][1], x0, x1:x - LWG }); }); L.w = x - LWG; L.h = 1; if(M.tot){ const Z = Array.isArray(M.tot) ? M.tot : [M.tot]; if(Z.length === run.length) run.forEach((r, i) => L.B.push(["t" + i, r.x0, r.x1, 1.2, 1, Z[i], COL.ans])); else L.B.push(["t0", 0, L.w, 1.2, 1, Z[0], COL.ans]); } }
      else { const rows = [[]]; let x = 0, y = 0; const w1 = Q.reduce((a, g) => a + g.length * tl1 + .9, -.9), two = !wide && w1 > 9 && Q.length > 1 || w1 > 14 && Q.length > 1; Q.forEach((g, i) => { if(i){ if(two){ y += M.lab ? 3.1 : 1.7; x = 0; L.S.push(["x" + i, M.op || "×", -.75, y + .68, .8, COL.muted]); } else { L.S.push(["x" + i, M.op || "×", x + .32, .68, .8, COL.muted]); x += .9; } } const x0 = x; g.forEach(t => { lwT(L, t[0], t[1], x, y, { fr:t[2] }); x += tl1; }); if(M.lab && M.lab[i] != null) L.B.push(["l" + i, x0, x - LWG, y + 1.2, 1, M.lab[i], COL.ink]); L.w = Math.max(L.w, x - LWG); }); L.h = y + 1; }
      if(M.need){ const n = all.length, y = 2.5; let x = 0; L.T.length = L.S.length = L.B.length = 0; Q.forEach((g, i) => { const x0 = x; g.forEach(t => { lwT(L, t[0], t[1], x, 0, { fr:t[2] }); x += tl1; }); L.B.push(["l" + i, x0, x - LWG, -.2, -1, (M.lab && M.lab[i]) || nS(g.length), COL.start]); }); for(let j = n; j < M.need; j++) lwT(L, "q" + j, M.G[0][0], j * tl1, 0, { w:"g" }); for(let j = 0; j < M.need; j++) lwT(L, "n" + j, M.G[0][0], j * tl1, y, { }); L.w = M.need * tl1 - LWG; L.S.push(["eq", "=", -.75, 1.9, .85, COL.muted]); if(M.q) L.B.push(["q", n * tl1, L.w, -.2, -1, M.q, "#be185d"]); if(M.nl) L.B.push(["nl", 0, L.w, y + 1.2, 1, M.nl, COL.ink]); L.h = y + 1; }
    }
    else if(M.k === "dv"){
      const N = M.N.map((g, i) => grpT(g, i, "n")).flat(), D = M.D.map((g, i) => grpT(g, i, "d")).flat(), m = Math.min(N.length, D.length), w = Math.max(N.length, D.length) * tl1 - LWG, p = M.p || 0;
      if(p === 3){ const R = N.slice(m); if(R.length) R.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, .5, { fr:t[2] })); else lwT(L, "one", 1, 0, .5, { k1:1 }); L.w = Math.max(1, R.length * tl1 - LWG); if(M.tot) L.B.push(["t0", 0, L.w, 1.7, 1, M.tot, COL.ans]); L.h = 1.6; }
      else { const gap = p ? 1.1 : .75, yb = 1 + gap; let x = 0; N.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, 0, { fr:t[2], dim:p === 2 && j < m })); D.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, yb, { fr:t[2], dim:p === 2 && j < m })); L.V.push(["bar", -.15, w + .15, 1 + gap / 2]); if(M.nq) L.S.push(["q", "?", w / 2, .76, 1, "#be185d"]); if(M.dq) L.S.push(["q", "?", w / 2, yb + .76, 1, "#be185d"]); if(p) for(let j = 0; j < m; j++) L.P.push(["p" + j, j * tl1 + .5, .5, yb + .5, p]); if(M.lt) L.B.push(["lt", 0, N.length * tl1 - LWG, -.2, -1, M.lt, COL.ink]); if(M.lb) L.B.push(["lb", 0, D.length * tl1 - LWG, yb + 1.2, 1, M.lb, COL.ink]); L.w = w; L.h = yb + 1; }
    }
    else if(M.k === "pw"){
      const p = M.p || 0, c = p ? M.c : 1, dy = p === 1 ? 1.72 : p ? tl1 : 1; let n = 0; for(let i = 0; i < c; i++){ const T = grpT([M.b, M.n, M.sp], i, "c"); n = T.length; T.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, i * dy, { fr:t[2], fr2:`c0.${t[0].split(".")[1]}` })); const w = n * tl1 - LWG; if(p < 2) L.X.push(["r" + i, -.22, i * dy - .22, w + .44, 1.44]); if(p === 1){ if(M.lab) L.S.push(["v" + i, M.lab, w + .55, i * dy + .7, .8, COL.ink, "start"]); if(i) L.S.push(["x" + i, "×", -.72, i * dy - .18, .72, COL.muted]); } } const w = n * tl1 - LWG; L.w = w; L.h = (c - 1) * dy + 1; if(p === 0 && M.lab) L.B.push(["l0", 0, w, 1.42, 1, M.lab, COL.ink]); if(p === 1){ L.w = w + .6 + txW(M.lab || "", .8); }
      if(p === 2){ L.B.push(["ac", 0, w, -.2, -1, String(n), COL.start]); L.R = [["dn", w + .2, 0, L.h, String(c), "#be185d"]]; L.w = w + 1.5; if(M.tot) L.S.push(["tot", M.tot, w / 2, L.h + 1.1, .95, COL.ans]), L.h += 1.3; }
    }
    else { const Q = M.G.map((g, i) => grpT(g, i, "g"));
      if(M.p){ let x = 0; M.J.forEach((v, j) => { const s = M.keep && j >= M.keep[0] ? `g0.${j - M.keep[0]}` : null; lwT(L, s || "j" + j, v, x, 0, {}); x += tl1; }); L.w = x - LWG; L.h = 1; if(M.tot) L.B.push(["t0", 0, L.w, 1.2, 1, M.tot, M.bad ? "#b91c1c" : COL.ans]); }
      else { const dy = 1.6; let w = 0; Q.forEach((g, i) => { g.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, i * dy, { fr:t[2], dim:M.off === i })); const x = g.length * tl1 + .4; if(M.lab && M.lab[i]) L.S.push(["l" + i, M.lab[i], x, i * dy + .72, .82, COL.ink, "start"]); if(i) L.S.push(["o" + i, M.op, -.72, i * dy + .7, .85, "#be185d"]); w = Math.max(w, x + (M.lab && M.lab[i] ? txW(M.lab[i], .82) : -.5)); }); L.w = w; L.h = (Q.length - 1) * dy + 1; } }
    return L;
  }
  /* the layout in its box: tiles in pixels. sz keeps the size the same from one state to the next: the largest number of tiles across that there has to be room for */
  function fitLw(M, b){
    const L = layLw(M, b), u = G.u, neg = L.S.some(s => s[2] < 0) ? 1.1 : 0, up = L.B.some(z => z[4] < 0) ? 1.35 : 0, dn = L.B.some(z => z[4] > 0 && z[3] >= L.h) ? 1.65 : L.B.some(z => z[4] > 0) ? 1.65 : 0, W = Math.max(L.w + neg, M.mw || 0), Hh = L.h + up + dn, s = Math.min((b.w - u) / W, (b.h - u * .6) / Hh, u * 3.1), x0 = b.x + (b.w - (L.w + neg) * s) / 2 + neg * s, y0 = b.y + (b.h - Hh * s) / 2 + up * s;
    return { L, s, X:x => x0 + x * s, Y:y => y0 + y * s };
  }
  function tileS(z, x, y, s){
    if(z.w === "g") return `<rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="${f1(s - 2)}" height="${f1(s - 2)}" rx="${f1(s * .22)}" fill="#fdf2f8" stroke="#db2777" stroke-width="2" stroke-dasharray="5 4"/>`;
    const one = z.k1, c = one ? "#15803d" : pcO(z.v), t = nS(z.v), fs = s * (t.length > 2 ? .44 : t.length > 1 ? .56 : .64), pr = one || PCO[z.v]; return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .22)}" fill="${pr ? c : "#fff"}" stroke="${pr ? c : "#475569"}" stroke-width="2"/><text x="${f1(x + s / 2)}" y="${f1(y + s / 2 + fs * .35)}" text-anchor="middle" font-size="${f1(fs)}" fill="${pr ? "#fff" : COL.ink}" class="mt" stroke="none">${t}</text>`;
  }
  const braceP = (x0, x1, y, d, r) => { const m = (x0 + x1) / 2, k = Math.min(r, (x1 - x0) / 4), h = d * r; return `M${f1(x0)} ${f1(y)}q0 ${f1(h)} ${f1(k)} ${f1(h)}H${f1(m - k)}q${f1(k)} 0 ${f1(k)} ${f1(h)}q0 ${f1(-h)} ${f1(k)} ${f1(-h)}H${f1(x1 - k)}q${f1(k)} 0 ${f1(k)} ${f1(-h)}`; };
  function lwS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1 || A === B, F = fitLw(B, b), E = z ? null : fitLw(A, b), u = G.u, e = z ? 1 : ease(seg(t, .08, .86)), TA = new Map(E ? E.L.T.map(q => [q.id, q]) : []), TB_ = new Map(F.L.T.map(q => [q.id, q])), at = (Fz, q) => [Fz.X(q.x), Fz.Y(q.y), Fz.s];
    const box = (Fz, q) => rawS("lwx" + q[0], `<rect x="${f1(Fz.X(q[1]))}" y="${f1(Fz.Y(q[2]))}" width="${f1(q[3] * Fz.s)}" height="${f1(q[4] * Fz.s)}" rx="${f1(Fz.s * .3)}" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>`, { z:0, o:0 }), two = (P, Q, draw) => { Q.forEach(q => { const p = P && P.find(y => y[0] === q[0]); draw(q, F, P ? p && JSON.stringify(p) === JSON.stringify(q) && Math.abs(E.s - F.s) < .5 && Math.abs(E.X(0) - F.X(0)) < 1 && Math.abs(E.Y(0) - F.Y(0)) < 1 ? 1 : seg(t, .7, 1) : 1, ""); }); if(P) P.forEach(p => { const q = Q.find(y => y[0] === p[0]); if(!(q && JSON.stringify(p) === JSON.stringify(q) && Math.abs(E.s - F.s) < .5 && Math.abs(E.X(0) - F.X(0)) < 1 && Math.abs(E.Y(0) - F.Y(0)) < 1)) draw(p, E, 1 - seg(t, 0, .25), "~"); }); };
    const push = (s, f) => { if(f * op > .01){ s.o = f * op; sp.push(s); } };
    two(E && E.L.X, F.L.X, (q, Z, f, k) => { const s = box(Z, q); s.k += k; push(s, f); });
    two(E && E.L.V, F.L.V, (q, Z, f, k) => push(rawS("lwv" + q[0] + k, `<path d="M${f1(Z.X(q[1]))} ${f1(Z.Y(q[3]))}H${f1(Z.X(q[2]))}" stroke="${COL.ink}" stroke-width="${f1(Math.max(2.4, Z.s * .07))}" stroke-linecap="round"/>`, { z:1, o:1 }), f));
    const pr = (q, Z, f, k) => { const x = Z.X(q[1]), ym = Z.Y((q[2] + q[3]) / 2); push(rawS("lwp" + q[0] + k, q[4] === 1 ? `<rect x="${f1(x - Z.s * .565 + 1)}" y="${f1(Z.Y(q[2] - .6))}" width="${f1(Z.s * 1.13 - 4)}" height="${f1(Z.s * (q[3] - q[2] + 1.2))}" rx="${f1(Z.s * .36)}" fill="none" stroke="#15803d" stroke-width="2.6"/>` : `<circle cx="${f1(x)}" cy="${f1(ym)}" r="${f1(Z.s * .43)}" fill="#dcfce7" stroke="#15803d" stroke-width="2.4"/><text x="${f1(x)}" y="${f1(ym + Z.s * .2)}" text-anchor="middle" font-size="${f1(Z.s * .58)}" fill="#14532d" class="mt" stroke="none">1</text>`, { z:4, o:1 }), f); }; two(E && E.L.P, F.L.P, pr);
    /* tiles: the same name glides; a new one comes out of the one it was cut from */
    F.L.T.forEach((q, i) => { let [x, y, s] = at(F, q), f = 1; const p = TA.get(q.id), h = !z && !p && (TA.get(q.fr) || TA.get(q.fr2)); if(!z){ const c = p || h; if(c){ const w = at(E, c); x = lerp(w[0], x, e); y = lerp(w[1], y, e); s = lerp(w[2], s, e); if(!p) f = seg(t, 0, .2); } else f = seg(t, .5, .95); } const d = q.dim ? z || !p ? .22 : lerp(p.dim ? .22 : 1, .22, t) : p && p.dim && !z ? lerp(.22, 1, t) : 1; push(rawS("lwt" + q.id, tileS(q, x, y, s), { z:2, o:1 }), f * d); });
    if(E) E.L.T.forEach(p => { if(!TB_.has(p.id)){ const c = F.L.T.find(q => q.fr === p.id), f = 1 - seg(t, c ? .12 : 0, c ? .3 : .4), w = at(E, p); push(rawS("lwt" + p.id, tileS(p, w[0], w[1], w[2]), { z:2, o:1 }), f * (p.dim ? .22 : 1)); } });
    two(E && E.L.S, F.L.S, (q, Z, f, k) => { if(f > .01){ const fs = Math.min(q[4] * Z.s, u * 2.1); sp.push(txS("lws" + q[0] + k, Z.X(q[2]), Z.Y(q[3]), TR(q[1]), { fs, c:q[5], a:q[6] || "middle", fix:true, own:true, z:3, o:f * op })); } });
    two(E && E.L.B, F.L.B, (q, Z, f, k) => { if(f < .01) return; const d = q[4], x0 = Z.X(q[1]), x1 = Z.X(q[2]), y = Z.Y(q[3]), r = Math.min(Z.s * .22, u * .55), fs = Math.min(Z.s * .82, u * 1.55); push(rawS("lwb" + q[0] + k, `<path d="${braceP(x0, x1, y, d, r)}" fill="none" stroke="${q[6]}" stroke-width="2.4"/>`, { z:1, o:1 }), f); const h = TR(q[5]), w = txW(h, fs) / 2 + 4; sp.push(txS("lwbt" + q[0] + k, clamp((x0 + x1) / 2, b.x + w, Math.max(b.x + w, b.x + b.w - w)), y + d * r * 2 + (d > 0 ? fs * .95 : -fs * .28), h, { fs, c:q[6], fix:true, own:true, z:3, o:f * op })); });
    two(E && E.L.R || (E ? [] : null), F.L.R || [], (q, Z, f, k) => { if(f < .01) return; const x = Z.X(q[1]), y0 = Z.Y(q[2]), y1 = Z.Y(q[3]), r = Math.min(Z.s * .22, u * .55), m = (y0 + y1) / 2, kk = Math.min(r, (y1 - y0) / 4), fs = Math.min(Z.s * .82, u * 1.55); push(rawS("lwr" + q[0] + k, `<path d="M${f1(x)} ${f1(y0)}q${f1(r)} 0 ${f1(r)} ${f1(kk)}V${f1(m - kk)}q0 ${f1(kk)} ${f1(r)} ${f1(kk)}q${f1(-r)} 0 ${f1(-r)} ${f1(kk)}V${f1(y1 - kk)}q0 ${f1(kk)} ${f1(-r)} ${f1(kk)}" fill="none" stroke="${q[5]}" stroke-width="2.4"/>`, { z:1, o:1 }), f); sp.push(txS("lwrt" + q[0] + k, x + r * 2 + fs * .55, m + fs * .35, q[4], { fs, c:q[5], fix:true, own:true, z:3, o:f * op })); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "lwc" + k, b.x + b.w / 2, b.y + b.h - u * .4, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- ladders of powers ---------------- */
  const LDC = [["#b45309", "#92400e"], ["#0f766e", "#115e59"], ["#4338ca", "#3730a3"]];
  function layLr(M, b){
    const u = G.u, top = Math.max(...M.L.map(z => z.hi * Math.log(z.b))), hd = M.L.some(z => z.hd) ? u * 1.9 : u * .4, bt = u * (M.cap ? 3.1 : 1.6), y0 = b.y + b.h - bt, H = b.h - bt - hd - u * .9, n = M.L.length, cw = b.w / n, one = n === 1;
    return { y0, Y:lg => y0 - lg / top * H, L:M.L.map((z, i) => { const lw = Math.min(u * 3.6, cw * .22), fs = Math.min(u * 1.5, H / Math.max(1, z.hi) * .82), wv = Math.max(txW(nS(pwV(z.b, z.hi)), fs), u * 1.6) + u * .9, wi = txW(TB(`${z.b}^${z.hi}`), fs) + u * .5, tot = wi + lw + wv, mx = b.x + cw * (i + .5) - (one && M.mv ? u * 2 : 0), x0 = mx - tot / 2 + wi; return { x0, lw, fs, wv, wi, mx }; }) };
  }
  function lrS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1 || A === B, u = G.u, F = layLr(B, b), E = z ? F : layLr(A, b), e = z ? 1 : ease(t); let gr = `<path d="M${f1(b.x + u * .4)} ${f1(F.y0 + u * .9)}H${f1(b.x + b.w - u * .4)}" stroke="#4d7c0f" stroke-width="3"/>`; sp.push(rawS("lrg", gr, { z:0, o:op }));
    B.L.forEach((l, i) => { const a = A.L[i] || l, P = F.L[i], Q = E.L[i] || P, lg = Math.log(l.b), Y = n => lerp(E.Y(n * lg), F.Y(n * lg), e), x0 = lerp(Q.x0, P.x0, e), lw = lerp(Q.lw, P.lw, e), fs = lerp(Q.fs, P.fs, e), C = LDC[(l.c == null ? i : l.c) % 3], sh = (q, n) => !q.v && q.v !== 0 ? true : Array.isArray(q.v) ? q.v.includes(n) : n > q.hi - q.v, inL = (q, k, n) => (q[k] || []).includes(n); let s = `<path d="M${f1(x0)} ${f1(F.y0 + u * .9)}V${f1(Y(l.hi) - u * .8)}M${f1(x0 + lw)} ${f1(F.y0 + u * .9)}V${f1(Y(l.hi) - u * .8)}" stroke="${C[0]}" stroke-width="${f1(u * .34)}" stroke-linecap="round"/>`;
      for(let n = l.lo || 0; n <= l.hi; n++) s += `<path d="M${f1(x0)} ${f1(Y(n))}h${f1(lw)}" stroke="${n ? C[1] : "#4d7c0f"}" stroke-width="${f1(u * .24)}"/>`; sp.push(rawS("lrl" + i, s, { z:1, o:op }));
      const bh = Math.min(fs * 1.24, Math.abs(Y(0) - Y(1)) * .97); for(let n = l.lo || 0; n <= l.hi; n++){ const y = Y(n) + fs * .35, xi = x0 - u * .5, xv = x0 + lw + u * .45, v = nS(pwV(l.b, n)), wv = Math.max(txW(v, fs), fs) + u * .5; sp.push(txS(`lri${i}.${n}`, xi, y, TB(`${l.b}^${n}`), { fs, a:"end", c:n ? COL.ink : "#3f6212", fix:true, own:true, z:3, o:op }));
        const ga = sh(a, n) ? 1 : 0, gb = sh(l, n) ? 1 : 0, f = z ? gb : lerp(ga, gb, seg(t, .3, .9)), ha = inL(a, "on", n) ? 1 : 0, hb = inL(l, "on", n) ? 1 : 0, h = z ? hb : lerp(ha, hb, t), qb = inL(l, "q", n); if(h > .01) sp.push(rawS(`lrh${i}.${n}`, `<rect x="${f1(xi - txW(TB(`${l.b}^${n}`), fs) - u * .35)}" y="${f1(Y(n) - bh / 2)}" width="${f1(xv + wv - xi + txW(TB(`${l.b}^${n}`), fs) + u * .55)}" height="${f1(bh)}" rx="${f1(bh * .32)}" fill="#fef9c3" stroke="#d97706" stroke-width="2.4"/>`, { z:0, o:op * h }));
        if(f > .01) sp.push(txS(`lrv${i}.${n}`, xv + u * .2, y, v, { fs, a:"start", c:COL.ans, fix:true, own:true, z:3, o:op * f })); if(qb && f < .99) sp.push(rawS(`lrq${i}.${n}`, `<rect x="${f1(xv + u * .1)}" y="${f1(Y(n) - fs * .52)}" width="${f1(fs * 1.3)}" height="${f1(fs * 1.04)}" rx="${f1(fs * .28)}" fill="#fdf2f8" stroke="#db2777" stroke-width="2" stroke-dasharray="4 3"/><text x="${f1(xv + u * .1 + fs * .65)}" y="${f1(y)}" text-anchor="middle" font-size="${f1(fs * .84)}" fill="#db2777" class="mt" stroke="none">?</text>`, { z:3, o:op * (1 - f) })); }
      if(l.hd) sp.push(txS("lrt" + i, P.mx, b.y + u * 1.15, l.hd, { fs:u * 1.05, cls:"ui", c:C[1], fix:true, own:true, z:3, o:op })); });
    const mva = z ? [] : A.mv || [], arr = (m, f, k) => { if(f < .02) return; const l = B.L[m[0]] || A.L[m[0]], P = F.L[m[0]], lg = Math.log(l.b), y0 = F.Y(m[1] * lg), y1 = F.Y(m[2] * lg), x = P.x0 + P.lw + P.wv + u * .5, d = Math.min(u * 1.7, Math.abs(y1 - y0) * .5 + u * .5), s = Math.sign(y1 - y0) || 1, c = m[4] || (m[2] < m[1] ? "#7c3aed" : "#0f766e"), yy = y1 - s * u * .22; sp.push(rawS(`lrm${k}${m[0]}.${m[1]}.${m[2]}`, `<path d="M${f1(x)} ${f1(y0 + s * u * .22)}C${f1(x + d)} ${f1(y0 + s * u * .22)} ${f1(x + d)} ${f1(yy)} ${f1(x + u * .12)} ${f1(yy)}" fill="none" stroke="${c}" stroke-width="2.8"/><path d="M${f1(x - u * .1)} ${f1(yy)}l${f1(u * .62)} ${f1(-u * .38)}v${f1(u * .76)}Z" fill="${c}"/>`, { z:2, o:op * f })); if(m[3]) sp.push(txS(`lrn${k}${m[0]}.${m[1]}.${m[2]}`, x + d * .8 + u * .25, (y0 + y1) / 2 + u * .45, TB(m[3]), { fs:Math.min(u * 1.25, Math.abs(y1 - y0) * .9 + u * .3), a:"start", c, fix:true, own:true, z:3, o:op * f })); };
    (B.mv || []).forEach(m => { const p = mva.some(q => JSON.stringify(q) === JSON.stringify(m)); arr(m, z || p ? 1 : seg(t, .35, .9), ""); }); mva.forEach(m => { if(!(B.mv || []).some(q => JSON.stringify(q) === JSON.stringify(m))) arr(m, 1 - seg(t, 0, .3), "~"); });
    const pa = A.at, pb = B.at; if(pb){ const q = pa && pa[0] === pb[0] ? pa : pb, l = B.L[pb[0]], r = z ? pb[1] : lerp(q[1], pb[1], e), y = F.Y(r * Math.log(l.b)), P = F.L[pb[0]]; sp.push(rawS("lrp", `<circle cx="${f1(P.x0 + P.lw / 2)}" cy="${f1(y - u * .62)}" r="${f1(u * .58)}" fill="#2563eb" stroke="#fff" stroke-width="2.4"/>`, { z:4, o:op })); }
    const eq = (v, f, k) => { if(f < .02) return; const y = F.Y(Math.log(v)); sp.push(rawS("lre" + k, `<path d="M${f1(b.x + u * .5)} ${f1(y)}H${f1(b.x + b.w - u * .5)}" stroke="#d97706" stroke-width="2.6" stroke-dasharray="8 6"/>`, { z:0, o:op * f })); }; if(z || A.eq === B.eq){ if(B.eq) eq(B.eq, 1, ""); } else { if(A.eq) eq(A.eq, 1 - seg(t, 0, .4), "~"); if(B.eq) eq(B.eq, seg(t, .5, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "lrc" + k, b.x + b.w / 2, b.y + b.h - u * .35, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Ben", "Priya", "Noah", "Zara", "Leo", "Isla"], up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* a question with numbers for answers: the right one, then wrong ones ([number, why]); any that come to the same number are left out */
  function askV(q, v, yes, L){ const seen = new Set([v]), out = [[nS(v), Yes(yes)]]; L.forEach(z => { if(!z || !isInt(z[0]) || z[0] < 0 || seen.has(z[0]) || out.length > 2) return; seen.add(z[0]); out.push([nS(z[0]), z[1]]); }); return askD(q, out); }
  /* a question with powers for answers: [base, index, why]. Powers that are worth the same are left out (4^2 is 2^4) */
  const pwH = (b, n) => HX(`${b}^${n}`), big = (b, n) => n * Math.log(b);
  function pwL(v, L){ const seen = [big(v[0], v[1])], out = []; L.forEach(z => { if(!z || !isInt(z[0]) || !isInt(z[1]) || z[1] < 0 || z[0] < 1 || out.length > 1) return; const x = big(z[0], z[1]); if(seen.some(s => Math.abs(s - x) < 1e-9)) return; seen.push(x); out.push(z); }); return out; }
  const askP = (q, b, n, yes, L) => askD(q, [[pwH(b, n), Yes(yes)], ...pwL([b, n], L).map(z => [pwH(z[0], z[1]), z[2]])]);
  /* a prediction that is only judged later: the first choice is the right one */
  const callQ = (q, L) => { const Z = "abc", seen = new Set(), K = L.filter(z => { const k = String(z).replace(/<[^>]+>/g, "|"); if(seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3); return { q, opts:K.map((z, i) => [Z[i], z]), ok:"a", hold:true, why:{} }; };
  const callP = (q, b, n, L) => [pwH(b, n), ...pwL([b, n], L).map(z => pwH(z[0], z[1]))];
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  const isAre = n => n === 1 ? "is" : "are", W3 = (a, b, c) => ({ a, b, c }), BA = (id, W) => calledBack(id, W, "a");
  /* 2s, 3s, 10s: and one 2, three 2s */
  const wX = n => n < 13 ? wN(n) : ["thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"][n - 13] || String(n), tmW = n => n === 2 ? "twice" : `${wN(n)} times`, tS = (n, b) => n === 1 ? `one ${b}` : `${wX(n)} ${b}s`,
    frT = b => ({ 2:"half of it", 3:"a third of it", 4:"a quarter of it", 5:"a fifth of it", 7:"a seventh of it", 10:"a tenth of it" })[b] || `the answer divided by ${b}`, mlT = b => b === 2 ? "double the answer" : `${wN(b)} times the answer`, sum = L => L.reduce((a, v) => a + v, 0), prd = L => L.reduce((a, v) => a * v, 1);

  /* =====================================================================
     THE QUESTIONS
     1  { k:"mu", b, n:[3, 4] } 2^3 × 2^4 (two or three powers) · { k:"ms", b, a, t } 2^3 × 2^? = 2^8 · { k:"cb", b, e, n } 2^e × 2^n with 2^e written as a number: 4 × 2^3
     2  { k:"dv", b, n, d } 2^5 ÷ 2^2 · { k:"dz", b, n } 5^3 ÷ 5^3 · { k:"dx", b, n:[3, 4], d } 2^3 × 2^4 ÷ 2^5 · { k:"dm", b, n, d, w } the index of the top (w "t") or of the bottom (w "b") is missing · { k:"dc", b, e, n, d } 4^3 ÷ 2^4: the base of the top is b^e
     3  { k:"pp", b, n, c } (2^3)^2 · { k:"pc", b, n, c } 2^3 × 2^2 and (2^3)^2 · { k:"pm", b, n, c } (2^?)^3 = 2^12 · { k:"px", b, n, c, d } (2^3)^2 × 2^4 · { k:"pn", b, e, c } 8^2 as a power of 2
     4  { k:"wl", b, n, d } 2^4 × 2^2, 2^4 ÷ 2^2, (2^4)^2 · { k:"cj", A:[2, 3], C:[3, 2], o, w } can they be joined? w: "sb" same base × · "db" different bases × · "pl" added · "si" the same index × · "eq" equal powers added · "mi" 2^5 − 2^4
     ===================================================================== */
  const MU2_ = [[2, [3, 4]], [2, [2, 3]], [2, [2, 5]], [2, [3, 5]], [3, [2, 2]], [3, [2, 3]], [3, [3, 2]], [5, [2, 2]], [5, [2, 3]], [10, [2, 3]], [10, [3, 4]], [2, [4, 2]], [2, [4, 4]], [10, [2, 4]]];
  const MU1_ = [[2, [4, 1]], [3, [1, 3]], [5, [2, 1]], [2, [1, 6]], [10, [3, 1]], [2, [2, 3, 2]], [2, [3, 1, 4]], [3, [2, 1, 2]], [3, [1, 2, 1]], [5, [1, 2, 1]], [2, [2, 2, 3]], [10, [2, 1, 3]], [7, [1, 2]]];
  const MS_ = [[2, 3, 8], [2, 5, 9], [3, 2, 6], [2, 4, 10], [5, 2, 5], [10, 3, 7], [3, 4, 7], [2, 1, 6], [3, 1, 5], [5, 3, 6], [2, 6, 10], [10, 2, 6]], CB_ = [[2, 2, 3], [2, 3, 2], [2, 3, 4], [2, 4, 2], [2, 2, 5], [2, 5, 3], [3, 2, 3], [3, 2, 2], [3, 3, 2], [5, 2, 2], [5, 2, 3], [10, 2, 3], [10, 3, 4], [2, 4, 3]];
  const DV_ = [[2, 5, 2], [2, 6, 2], [2, 7, 4], [2, 5, 3], [2, 6, 4], [3, 4, 2], [3, 5, 2], [3, 5, 3], [5, 4, 2], [5, 3, 1], [10, 5, 2], [10, 6, 4], [2, 8, 5], [2, 4, 1], [3, 4, 1], [10, 4, 1]], DZ_ = [[5, 3], [2, 4], [3, 3], [10, 2], [7, 2], [2, 5], [4, 3], [6, 2], [10, 4], [3, 4]];
  const DX_ = [[2, [3, 4], 5], [2, [2, 5], 4], [2, [4, 4], 6], [3, [2, 3], 4], [3, [2, 3], 3], [5, [2, 2], 3], [10, [3, 2], 4], [2, [3, 3], 4], [2, [5, 1], 3], [3, [4, 1], 3], [5, [3, 1], 2], [10, [2, 4], 3]], DC_ = [[2, 2, 3, 4], [2, 3, 2, 4], [3, 2, 2, 3], [2, 2, 4, 5], [2, 3, 2, 3], [5, 2, 2, 3], [3, 2, 3, 4], [10, 2, 2, 3], [2, 2, 3, 2], [3, 3, 2, 4]];
  const PP_ = [[2, 3, 2], [2, 2, 3], [3, 2, 2], [2, 2, 2], [2, 4, 2], [5, 2, 2], [10, 2, 2], [10, 3, 2], [10, 2, 3], [3, 3, 2], [3, 2, 3], [2, 2, 4], [2, 3, 3], [2, 5, 2]], PC_ = [[2, 3, 2], [2, 4, 2], [2, 2, 3], [3, 2, 3], [3, 3, 2], [10, 3, 2], [10, 2, 3], [2, 5, 2], [2, 3, 3], [5, 3, 2]];
  const PM_ = [[2, 4, 3], [2, 5, 2], [3, 2, 3], [3, 3, 2], [2, 2, 5], [2, 3, 3], [10, 3, 2], [10, 2, 4], [5, 2, 2], [2, 3, 4], [2, 6, 2]], PX_ = [[2, 3, 2, 4], [2, 2, 3, 1], [2, 2, 2, 3], [3, 2, 2, 1], [3, 2, 2, 2], [10, 2, 2, 3], [5, 2, 2, 1], [2, 3, 2, 2], [2, 4, 2, 1], [10, 3, 2, 1]], PN_ = [[2, 3, 2], [2, 2, 3], [2, 2, 4], [2, 3, 3], [3, 2, 2], [3, 2, 3], [2, 4, 2], [5, 2, 2], [2, 2, 5], [3, 3, 2], [10, 2, 3], [10, 3, 2], [2, 5, 2]];
  const WL_ = [[2, 4, 2], [2, 3, 2], [2, 5, 2], [3, 3, 2], [2, 4, 3], [10, 3, 2], [10, 4, 2], [3, 4, 2], [5, 3, 2], [2, 6, 2]];
  const CJ_ = {
    sb:[[[2, 3], [2, 2]], [[3, 2], [3, 2]], [[2, 4], [2, 3]], [[5, 2], [5, 1]], [[10, 2], [10, 3]], [[2, 1], [2, 5]]], db:[[[2, 3], [3, 2]], [[2, 2], [5, 3]], [[2, 4], [3, 1]], [[3, 2], [5, 1]], [[2, 3], [5, 2]], [[2, 2], [3, 3]], [[2, 4], [5, 1]], [[2, 2], [7, 1]]], pl:[[[2, 3], [2, 4]], [[2, 2], [2, 4]], [[3, 2], [3, 4]], [[2, 3], [2, 2]], [[2, 4], [2, 1]], [[3, 1], [3, 2]], [[5, 2], [5, 1]], [[10, 2], [10, 3]], [[2, 5], [2, 3]]],
    si:[[[2, 3], [5, 3]], [[2, 2], [3, 2]], [[2, 2], [5, 2]], [[3, 2], [5, 2]], [[2, 3], [3, 3]], [[2, 4], [5, 4]], [[2, 2], [7, 2]]], eq:[[[2, 3], [2, 3]], [[2, 4], [2, 4]], [[2, 2], [2, 2]], [[2, 5], [2, 5]], [[3, 2], [3, 2], [3, 2]], [[3, 1], [3, 1], [3, 1]], [[3, 3], [3, 3], [3, 3]]], mi:[[[2, 5], [2, 4]], [[2, 4], [2, 3]], [[2, 6], [2, 5]], [[2, 3], [2, 2]], [[2, 7], [2, 6]]] };
  const cjq = w => { const L = pick(CJ_[w]).map(z => z.slice()); return { k:"cj", w, G:L, o:w === "pl" || w === "eq" ? "+" : w === "mi" ? "−" : "×" }; };
  const Q3 = (k, L, N) => { const z = pick(L), q = { k }; N.forEach((n, i) => { q[n] = Array.isArray(z[i]) ? z[i].slice() : z[i]; }); return q; };
  function mk1(l){ if(l === "sweet") return Q3("mu", MU2_, ["b", "n"]); if(l === "mild") return Q3("mu", MU1_, ["b", "n"]); if(l === "med") return Q3("ms", MS_, ["b", "a", "t"]); return Q3("cb", CB_, ["b", "e", "n"]); }
  function mk2(l){ if(l === "sweet") return Q3("dv", DV_, ["b", "n", "d"]); if(l === "mild") return Math.random() < .6 ? Q3("dz", DZ_, ["b", "n"]) : Q3("dv", DV_, ["b", "n", "d"]); if(l === "med") return Math.random() < .5 ? Q3("dx", DX_, ["b", "n", "d"]) : Object.assign(Q3("dm", DV_.filter(z => z[1] - z[2] > 0), ["b", "n", "d"]), { w:pick(["t", "b"]) }); return Q3("dc", DC_, ["b", "e", "n", "d"]); }
  function mk3(l){ if(l === "sweet") return Q3("pp", PP_, ["b", "n", "c"]); if(l === "mild") return Q3("pc", PC_, ["b", "n", "c"]); if(l === "med") return Math.random() < .5 ? Q3("pm", PM_, ["b", "n", "c"]) : Q3("px", PX_, ["b", "n", "c", "d"]); return Q3("pn", PN_, ["b", "e", "c"]); }
  function mk4(l){ if(l === "sweet") return Q3("wl", WL_, ["b", "n", "d"]); return cjq(pick(l === "mild" ? ["sb", "db", "db", "pl", "pl"] : l === "med" ? ["pl", "db", "si", "si"] : ["eq", "eq", "mi", "si"])); }
  function derive(q){
    const { b, n, d, c, e } = q; switch(q.k){
      case "mu": { const T = sum(n), V = n.map(i => pwV(b, i)); return { T, V, v:pwV(b, T) }; } case "ms": return { m:q.t - q.a, va:pwV(b, q.a), vm:pwV(b, q.t - q.a), v:pwV(b, q.t) }; case "cb": return { N:pwV(b, e), T:e + n, vn:pwV(b, n), v:pwV(b, e + n) };
      case "dv": case "dm": return { r:n - d, vn:pwV(b, n), vd:pwV(b, d), v:pwV(b, n - d) }; case "dz": return { v:pwV(b, n) }; case "dx": { const T = sum(n); return { T, r:T - d, V:n.map(i => pwV(b, i)), vd:pwV(b, d), v:pwV(b, T - d) }; } case "dc": return { N:pwV(b, e), T:e * n, r:e * n - d, vt:pwV(b, e * n), vd:pwV(b, d), v:pwV(b, e * n - d) };
      case "pp": case "pm": return { T:n * c, vi:pwV(b, n), v:pwV(b, n * c) }; case "pc": return { A:n + c, T:n * c, vi:pwV(b, n), vc:pwV(b, c), va:pwV(b, n + c), v:pwV(b, n * c) }; case "px": return { I:n * c, T:n * c + d, vi:pwV(b, n), v:pwV(b, n * c + d) }; case "pn": return { N:pwV(b, e), T:e * c, v:pwV(b, e * c) };
      case "wl": return { a:n + d, s:n - d, m:n * d, va:pwV(b, n + d), vs:pwV(b, n - d), vm:pwV(b, n * d) };
      default: { const V = q.G.map(z => pwV(z[0], z[1])), v = q.o === "×" ? prd(V) : q.o === "+" ? sum(V) : V[0] - V[1], [A, C] = q.G; return { V, v, yes:!/^(db|pl)$/.test(q.w), P:q.w === "sb" ? [A[0], A[1] + C[1]] : q.w === "si" ? [A[0] * C[0], A[1]] : q.w === "eq" ? [A[0], A[1] + 1] : q.w === "mi" ? [2, C[1]] : null }; }
    }
  }
  /* the question as a row of maths */
  const rowOf = q => { const { b, n, d, c, e } = q; switch(q.k){ case "mu": return n.map(i => i === 1 ? b : `${b}^${i}`).join(" × "); case "ms": return `${b}^${q.a} × ${b}^? = ${b}^${q.t}`; case "cb": return `${pwV(b, e)} × ${b}^${n}`; case "dv": return `${b}^${n} ÷ ${d === 1 ? b : `${b}^${d}`}`; case "dz": return `${b}^${n} ÷ ${b}^${n}`; case "dx": return `${n.map(i => i === 1 ? b : `${b}^${i}`).join(" × ")} ÷ ${b}^${d}`; case "dm": return q.w === "t" ? `${b}^? ÷ ${b}^${d} = ${b}^${n - d}` : `${b}^${n} ÷ ${b}^? = ${b}^${n - d}`; case "dc": return `${pwV(b, e)}^${n} ÷ ${b}^${d}`; case "pp": return `(${b}^${n})^${c}`; case "pc": return `${b}^${n} × ${b}^${c}`; case "pm": return `(${b}^?)^${c} = ${b}^${n * c}`; case "px": return `(${b}^${n})^${c} × ${d === 1 ? b : `${b}^${d}`}`; case "pn": return `${pwV(b, e)}^${c}`; case "wl": return `${b}^${n} × ${b}^${d}`; default: return q.G.map(z => z[1] === 1 ? z[0] : `${z[0]}^${z[1]}`).join(` ${q.o} `); } };
  const qSig = q => JSON.stringify([q.tab, q.k, q.b, q.n, q.a, q.t, q.e, q.d, q.c, q.w, q.G, q.o]);
  const okQ = () => ({ ok:true });
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = {
    1:{ sweet:{ k:"mu", b:2, n:[3, 4] }, mild:{ k:"mu", b:2, n:[4, 1] }, med:{ k:"ms", b:2, a:3, t:8 }, spicy:{ k:"cb", b:2, e:2, n:3 } },
    2:{ sweet:{ k:"dv", b:2, n:5, d:2 }, mild:{ k:"dz", b:5, n:3 }, med:{ k:"dx", b:2, n:[3, 4], d:5 }, spicy:{ k:"dc", b:2, e:2, n:3, d:4 } },
    3:{ sweet:{ k:"pp", b:2, n:3, c:2 }, mild:{ k:"pc", b:2, n:3, c:2 }, med:{ k:"pm", b:2, n:4, c:3 }, spicy:{ k:"pn", b:2, e:3, c:2 } },
    4:{ sweet:{ k:"wl", b:2, n:4, d:2 }, mild:{ k:"cj", w:"db", G:[[2, 3], [3, 2]], o:"×" }, med:{ k:"cj", w:"pl", G:[[2, 3], [2, 4]], o:"+" }, spicy:{ k:"cj", w:"eq", G:[[2, 3], [2, 3]], o:"+" } }
  };
  function atLev(t, l, i){ if(!FIRST[1][l]) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = () => ["MA4-IND-C-01", "The index laws with numbers: multiplying, dividing, a power of a power, and the zero index"];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a && typeof (Object.getOwnPropertyDescriptor(a, "q") || {}).value === "string") a.q = nwS(a.q); if(a && a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); if(o && typeof o.say === "string") o.say = nwS(o.say); add1(id, t, tip, o); }; ({ mu:muStep, ms:msStep, cb:cbStep, dv:dvStep, dz:dzStep, dx:dxStep, dm:dmStep, dc:dcStep, pp:ppStep, pc:pcStep, pm:pmStep, px:pxStep, pn:pnStep, wl:wlStep, cj:cjStep })[q.k](add, q, R, set); add("live", "Explore", ["Change the base and the two indices.", "Change how many are on top and underneath.", "Change the row, and how many copies.", "Change anything. Is it one power?"][q.tab - 1], liveD()); }
  const LX = (k, o) => Object.assign({ m:"lw", k }, o || {}), wp = (b, n) => n === 1 ? nS(b) : `${b}^${n}`, eqv = (b, n) => n === 1 ? nS(b) : `${b}^${n} = ${nS(pwV(b, n))}`, who = q => WHO[hsh(qSig(q)) % 6], ln = (s, g, o) => LINE(HX(s), Object.assign({ gate:g }, o || {}));
  const powW = (b, n) => n > 20 ? `That is a row of ${n} tiles` : `That is ${tS(n, nS(b))} multiplied`, valW = (b, n) => `${HX(wp(b, n))} = ${nS(pwV(b, n))}`, RULE = { "×":"Same base, multiplied: <b>add</b> the indices.", "÷":"Same base, divided: <b>subtract</b> the indices.", "^":"A power of a power: <b>multiply</b> the indices." };
  /* 2^3 × 2^4 in words: 2 × 2 × 2 */
  const powsT = (b, n) => { const L = listB(b, n); return n > 8 ? `…, ${L.slice(-5).join(", ")}` : L.join(", "); }, cutD = x => { const k = Math.floor(x * 100 + 1e-7) / 100; return `${vs(k)}${Math.abs(k - x) < 1e-9 ? "" : "…"}`; }, mtT = (b, n) => n === 1 ? `one ${b} is ${b} as well` : `${valW(b, n)} as well`, listB = (b, n) => { const L = []; for(let i = 1; i <= n; i++) L.push(nS(pwV(b, i))); return L; }, small = (b, n) => pwV(b, n) <= 1100;

  /* ---------------- 1: join the rows ---------------- */
  function muStep(add, q, R, set){
    const { b, n } = q, { T, V, v } = R, G = n.map(i => [b, i]), Q = rowOf(q), hid = n.includes(1), three = n.length > 2, P = (p, o) => LX("mu", Object.assign({ G, p }, o)), lab = n.map(i => eqv(b, i)), wr = [hid ? [b, T - n.filter(i => i === 1).length, `A ${b} on its own is one ${b} as well.`] : [b, prd(n), `${powW(b, prd(n))}, but there are only ${T}.`], [Math.pow(b, n.length), T, `${powW(Math.pow(b, n.length), T)}. The tiles are all ${b}s.`], [b, prd(n), `${powW(b, prd(n))}, but there are only ${T}.`]], cw = callP(HX(Q), b, T, wr), CW = W3(...cw);
    add("call", "Say what you think", "As one power.", { st0:P(0), dur:500, ask:callQ(`What is ${HX(Q)} as a single power?`, cw) });
    add("val", "Work it out first", "No rule yet.", { st0:P(0, { lab }), dur:700, ask:askV(`${n.map((i, j) => i === 1 ? "" : `${HX(`${b}^${i}`)} is ${nS(V[j])}. `).join("")}What is ${V.map(nS).join(" × ")}?`, v, `${V.map(nS).join(" × ")} = ${nS(v)}.`, [[sum(V), `That is ${V.map(nS).join(" + ")}. The powers are multiplied.`], [v / b, `That is only ${frT(b)}.`], [v * b, `That is ${mlT(b)}.`]]), w:[LINE(HX(`${Q} = ${V.map(nS).join(" × ")}`)), ln(`= ${nS(v)}`, "val")] });
    add("tl", `Look at the ${b}s`, "Every tile is multiplied.", { st0:P(0), dur:300, ask:Object.assign(askV(`How many ${b}s are multiplied altogether?`, T, `${n.join(" + ")} = ${T}.`, [[prd(n), `${n.join(" × ")} = ${prd(n)}, but count the tiles.`], [n.length, `That is how many powers there are. Count the tiles.`], [T - 1, `Count again. ${hid ? `The ${b} on its own is a tile too.` : ""}`], [T + 1, "Count again."]]), { ms:1500 }), stV:() => P(1, { cnt:n.map(String), tot:nS(T) }), w:[ln(`= ${timesS(b, T)}`, "tl")] });
    add("nm", "Write it as one power", "The index counts the tiles.", { dur:200, back:BA("call", CW), ask:askP(`So how is ${HX(Q)} written as a single power?`, b, T, `${tS(T, b)} multiplied.`, wr), stV:() => P(1, { cnt:n.map(String), tot:`${b}^${T}` }), fin:() => P(1, { cnt:n.map(String), tot:`${b}^${T}` }), w:[ln(`= ${b}^${T}`, "nm", { ans:true })] });
    { const L = small(b, T) ? `${listB(b, T).slice(0, -1).join(", ")}, …` : ""; add("ck", "Work out the other side", "Do the two sides match?", { st0:P(1, { cnt:n.map(String), tot:`${b}^${T}` }), dur:200, ask:askV(`What is ${HX(`${b}^${T}`)}? ${L ? `Keep multiplying by ${b}: ${L}` : ""}`, v, `both sides are ${nS(v)}.`, [[b * T, `${T} × ${b} adds ${tS(T, b)}. They are multiplied.`], [v / b, `That is ${HX(`${b}^${T - 1}`)}. Multiply by ${b} once more.`], [v * b, `That is ${HX(`${b}^${T + 1}`)}, one ${b} too many.`]]), stV:() => P(1, { cnt:n.map(String), tot:`${b}^${T} = ${nS(v)}` }), w:[ln(`${b}^${T} = ${nS(v)}`, "ck")] }); }
    add("ru", "Say it in words", "The same base every time.", { dur:200, ask:askD(`When powers with the same base are multiplied, what happens to the indices?`, [["Add them", Yes(`${n.join(" + ")} = ${T}, because the rows join into one.`)], n.length === 2 && n[0] * n[1] === T ? ["Subtract them", `${n[0]} − ${n[1]} = ${n[0] - n[1]}, but there are ${T} tiles.`] : ["Multiply them", `${n.join(" × ")} = ${prd(n)}, but there are ${T} tiles.`], ["Add them, and multiply the bases", `The tiles are all still ${b}s, so the base stays ${b}.`]]), w:[SENT(RULE["×"], { gate:"ru" })] });
    { const u = hsh(qSig(q)) % 4, [B, i, j] = [[5, 8, 6], [3, 9, 7], [7, 6, 5], [2, 20, 30]][u][0] === b ? [6, 8, 4] : [[5, 8, 6], [3, 9, 7], [7, 6, 5], [2, 20, 30]][u]; add("use", "Now a larger one", "You don’t have to work it out.", { dur:200, ask:askP(`What is ${HX(`${B}^${i} × ${B}^${j}`)}?`, B, i + j, `${i} + ${j} = ${i + j}.`, [[B, i * j, `${i} × ${j} = ${i * j}, but the rows are joined, so add.`], [B * B, i + j, `The tiles are all ${B}s, so the base stays ${B}.`]]) }); }
    if(set.what){ if(hid){ const c = 3; add("wh", "What if every power is the same?", "Use the rule more than once.", { dur:200, ask:askP(`What is ${HX(Array(c).fill(`${b}^2`).join(" × "))}?`, b, 2 * c, `${Array(c).fill(2).join(" + ")} = ${2 * c}.`, [[b, Math.pow(2, c), `${Array(c).fill(2).join(" × ")} = ${Math.pow(2, c)}, but the indices are added.`], [b, 2 * c - 2, `There are ${wN(c)} 2s to add, not ${wN(c - 1)}.`]]) }); } else add("wh", `What if there is only one ${b}?`, "It has no index written on it.", { st0:P(1, { cnt:n.map(String), tot:`${b}^${T} = ${nS(v)}` }), dur:400, ask:askP(`What is ${HX(`${b}^${n[0]} × ${b}`)}?`, b, n[0] + 1, `${b} on its own is one ${b}, so ${n[0]} + 1 = ${n[0] + 1}.`, [[b, n[0], `That leaves out the last ${b}.`], [b * b, n[0], `The tiles are all ${b}s, so the base stays ${b}.`]]), stV:() => LX("mu", { G:[[b, n[0]], [b, 1]], p:1, cnt:[String(n[0]), "1"], tot:`${b}^${n[0] + 1}` }) }); }
    if(set.tem){ const B = Math.pow(b, n.length); add("bad", "A tempting answer", "Look at what is on the tiles.", { st0:P(1, { cnt:n.map(String), tot:`${b}^${T} = ${nS(v)}` }), dur:400, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`${B}^${T}`)}.” What went wrong?`, [["The bases were multiplied", `That’s right: ${HX(`${B}^${T}`)} is ${tS(T, B)}. The tiles are all ${b}s.`], ["The indices were added", `That part is right: ${n.join(" + ")} = ${T}. Look at the base.`], ["Nothing", `${HX(`${B}^${T}`)} is ${tS(T, B)}. The tiles are all ${b}s.`]]) }); }
  }
  function msStep(add, q, R, set){
    const { b, a, t } = q, { m, va, vm, v } = R, Q = `${b}^${a} × ${b}^? = ${b}^${t}`, P = o => LX("mu", Object.assign({ G:[[b, a]], need:t, nl:`${b}^${t}` }, o)), wr = [[isInt(t / a) && a > 1 ? t / a : t + a, isInt(t / a) && a > 1 ? `${a} × ${t / a} = ${t}, but the indices are added when powers are multiplied.` : `${a} + ${t + a} is much more than ${t}.`], [t, `${b}^${t} is the whole row. ${a} of the ${b}s are there already.`], [m + 1, `${a} + ${m + 1} = ${a + m + 1}, not ${t}.`]].map(z => [z[0], nwS(z[1]).replace(`${b}^${t}`, HX(`${b}^${t}`))]), cw = [m, ...wr.map(z => z[0])].filter((x, i, L) => L.indexOf(x) === i).map(String), CW = W3(...cw);
    add("call", "Say what you think", "One index is missing.", { st0:P(), dur:500, ask:callQ(`${HX(Q)}. What is the missing index?`, cw) });
    add("tl", `Count the ${b}s`, "The top row must match the row underneath.", { st0:P({ q:"?" }), dur:300, back:BA("call", CW), ask:Object.assign(askV(`There ${isAre(a)} ${tS(a, b)} so far. How many more ${b}s are needed to make ${tS(t, b)}?`, m, `${a} + ${m} = ${t}.`, wr), { ms:900 }), stV:() => LX("mu", { G:[[b, a], [b, m]], need:t, nl:`${b}^${t}` }), w:[LINE(HX(`${a} + ? = ${t}`)), ln(`? = ${m}`, "tl")] });
    add("nm", "Write it in", "Then read it back.", { dur:200, say:`${HX(`${wp(b, a)} × ${wp(b, m)} = ${b}^${t}`)}.`, w:[LINE(HX(`${wp(b, a)} × ${wp(b, m)} = ${b}^${t}`), { ans:true })] });
    add("ck", "Work out both sides", "Do they match?", { dur:200, ask:askV(`${a === 1 ? "" : `${valW(b, a)} and `}${valW(b, m)}. What is ${nS(va)} × ${nS(vm)}?`, v, `${mtT(b, t)}.`, [[va + vm, `That is ${nS(va)} + ${nS(vm)}. The powers are multiplied.`], [v / b, `That is only ${frT(b)}.`], [v * b, `That is ${mlT(b)}.`]]), w:[ln(`${nS(va)} × ${nS(vm)} = ${nS(v)}`, "ck")] });
    add("ru", "How did you find it?", "Think about the indices only.", { dur:200, ask:askD("How can you find a missing index in a product?", [["Subtract the index you know from the index of the answer", Yes(`${t} − ${a} = ${m}.`)], ["Divide the index of the answer by the one you know", `${t} ÷ ${a} = ${cutD(t / a)}. The indices are added, not multiplied.`], ["Add the two indices", `${t} + ${a} = ${t + a}. That is more than the whole row.`]].slice(0, a === 1 ? 3 : 3).filter(z => !(a === 1 && z[0][0] === "D"))) });
    { const z = [[3, 5, 9], [7, 4, 12], [5, 6, 20], [2, 15, 40]][hsh(qSig(q)) % 4]; add("use", "Another one", "You don’t have to work it out.", { dur:200, ask:askV(`${HX(`${z[0]}^? × ${z[0]}^${z[1]} = ${z[0]}^${z[2]}`)}. What is the missing index?`, z[2] - z[1], `${z[2] - z[1]} + ${z[1]} = ${z[2]}.`, [[z[2] + z[1], `${z[2] + z[1]} + ${z[1]} is more than ${z[2]}.`], [z[2] / z[1], `The indices are added, not multiplied.`], [z[2] - z[1] - 1, `${z[2] - z[1] - 1} + ${z[1]} = ${z[2] - 1}.`]]) }); }
    if(set.what) add("wh", "What if both indices are the same?", "Share the row equally.", { dur:200, ask:askV(`${HX(`${b}^? × ${b}^? = ${b}^{${t % 2 ? t + 1 : t}}`)}. The two missing indices are the same number. What is it?`, (t % 2 ? t + 1 : t) / 2, `${(t % 2 ? t + 1 : t) / 2} + ${(t % 2 ? t + 1 : t) / 2} = ${t % 2 ? t + 1 : t}.`, [[t % 2 ? t + 1 : t, "That is the whole row. Share it between two."], [2, `2 + 2 = 4, not ${t % 2 ? t + 1 : t}.`], [(t % 2 ? t + 1 : t) / 2 + 1, "Add them to check."]]) });
    if(set.tem) add("bad", "A tempting answer", "Check it.", { dur:200, ask:askD(`${who(q)} says: “The missing index is ${t + a}, because ${t} + ${a} = ${t + a}.” What went wrong?`, [["That row would be too long", `That’s right: ${a} + ${t + a} = ${t + 2 * a}, not ${t}.`], [`${t} + ${a} isn’t ${t + a}`, `It is. But put ${t + a} in and add: ${a} + ${t + a} = ${t + 2 * a}.`], ["Nothing", `Put ${t + a} in and add: ${a} + ${t + a} = ${t + 2 * a}, not ${t}.`]]) });
  }
  function cbStep(add, q, R, set){
    const { b, e, n } = q, { N, T, vn, v } = R, Q = `${nS(N)} × ${b}^${n}`, sp = Array(e).fill(b), G0 = [[N, 1], [b, n]], G1 = [[N, 1, sp], [b, n]], P = (G, p, o) => LX("mu", Object.assign({ G, p }, o)), Y = W3("yes", "no");
    add("call", "Say what you think", "Look at the tiles.", { st0:P(G0, 0), dur:500, ask:{ q:`Can ${HX(Q)} be written as one power of ${b}?`, opts:[["a", "Yes"], ["b", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("val", "Work it out first", "No rule yet.", { st0:P(G0, 0, { lab:[nS(N), eqv(b, n)] }), dur:600, ask:askV(`${valW(b, n)}. What is ${nS(N)} × ${nS(vn)}?`, v, `${nS(N)} × ${nS(vn)} = ${nS(v)}.`, [[N + vn, `That is ${nS(N)} + ${nS(vn)}.`], [v / b, `That is only ${frT(b)}.`], [v * b, `That is ${mlT(b)}.`]]), w:[LINE(HX(`${Q} = ${nS(N)} × ${nS(vn)}`)), ln(`= ${nS(v)}`, "val")] });
    add("sp", `Write ${nS(N)} with ${b}s`, "Cut the tile.", { st0:P(G0, 0), dur:300, ask:Object.assign(askP(`What is ${nS(N)} as a power of ${b}?`, b, e, `${timesS(b, e)} = ${nS(N)}.`, [[b, N / b, N / b > 16 ? `${powW(b, N / b)}. ${nS(N)} is ${nS(N / b)} × ${b}.` : `${powW(b, N / b)}, and that is ${nS(pwV(b, N / b))}.`], [b, e + 1, `That is ${nS(pwV(b, e + 1))}.`], [b, e - 1, `That is ${nS(pwV(b, e - 1))}.`]]), { ms:1000 }), stV:() => P(G1, 0), fin:() => P(G1, 0), w:[ln(`${nS(N)} = ${b}^${e}`, "sp")] });
    add("tl", "Join the rows", `Now every tile is a ${b}.`, { st0:P(G1, 0), dur:200, back:BA("call", Y), ask:Object.assign(askP(`So what is ${HX(Q)} as one power of ${b}?`, b, T, `${e} + ${n} = ${T}.`, [[b, e * n, `${e} × ${n} = ${e * n}, but there are ${T} tiles.`], [b, n + 1, `${nS(N)} is ${tS(e, b)}, not one.`], [N * b, n, `The index ${n} belongs only to the ${b}.`]]), { ms:1400 }), stV:() => P(G1, 1, { cnt:[String(e), String(n)], tot:`${b}^${T}` }), fin:() => P(G1, 1, { cnt:[String(e), String(n)], tot:`${b}^${T}` }), w:[ln(`${Q} = ${b}^${e} × ${b}^${n}`, "tl"), ln(`= ${b}^${T}`, "tl", { ans:true })] });
    add("ck", "Do both sides match?", "Work out the single power.", { dur:300, say:() => `${HX(`${b}^${T}`)} = ${nS(v)}, and ${nS(N)} × ${nS(vn)} = ${nS(v)}.${vdt("call", Y, "a")}`, st0:P(G1, 1, { cnt:[String(e), String(n)], tot:`${b}^${T} = ${nS(v)}` }), w:[LINE(HX(`${b}^${T} = ${nS(v)}`))] });
    { const L = [[9, 3, 2, 4], [25, 5, 2, 3], [8, 2, 3, 5], [27, 3, 3, 2], [100, 10, 2, 4]].filter(z => z[0] !== N), z = L[hsh(qSig(q)) % L.length]; add("use", "Another one", "Change the base first.", { dur:200, ask:askP(`What is ${HX(`${z[0]} × ${z[1]}^${z[3]}`)} as one power of ${z[1]}?`, z[1], z[2] + z[3], `${HX(`${z[0]} = ${z[1]}^${z[2]}`)}, and ${z[2]} + ${z[3]} = ${z[2] + z[3]}.`, [[z[1], z[3] + 1, `${z[0]} is ${tS(z[2], z[1])}, not one.`], [z[1], z[2] * z[3], `${HX(`${z[0]} = ${z[1]}^${z[2]}`)}. The rows join, so add.`], [z[0] * z[1], z[3], `The index ${z[3]} belongs only to the ${z[1]}.`]]) }); }
    if(set.what){ const x = [6, 10, 12][hsh(q.n + q.b) % 3], y = x === b ? 6 : x; add("wh", `What about ${y} × a power of ${b}?`, "Which tiles does it have?", { dur:200, ask:askD(`Can ${HX(`${y} × ${b}^${n}`)} be written as one power of ${b}?`, [["No", `That’s right: ${y} = ${prT(y)}, so it has a tile that isn’t a ${b}.`], ["Yes", `${y} = ${prT(y)}, so it has a tile that isn’t a ${b}.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "What does the index belong to?", { dur:200, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`${nS(N * b)}^${n}`)}, because ${nS(N)} × ${b} = ${nS(N * b)}.” What went wrong?`, [[`The index ${n} belongs only to the ${b}`, `That’s right: ${HX(`${nS(N * b)}^${n}`)} would use ${nS(N)} ${tmW(n)}, not once.`], [`${nS(N)} × ${b} isn’t ${nS(N * b)}`, `It is. But the index ${n} belongs only to the ${b}.`], ["Nothing", `The index ${n} belongs only to the ${b}, so ${nS(N)} is used once.`]]) });
  }

  /* ---------------- 2: pair them up ---------------- */
  const dvP = (b, n, d, p, o) => LX("dv", Object.assign({ N:[[b, n]], D:[[b, d]], p }, o || {}));
  /* the four steps every division shares: the fraction, the pairs, each pair is 1, what is left */
  function pairA(add, q, o){
    const { b, T, d, r, st, v } = o; add("fr", "Write it as a fraction", "On top and underneath.", { st0:st(0), dur:500, ask:Object.assign(askV(`A ${b} on top and a ${b} underneath make a pair. How many pairs are there?`, d, `there ${isAre(d)} ${tS(d, b)} underneath, ${d === 1 ? "and it has" : "and each one has"} a partner on top.`, [[T, `There are ${T} on top, but only ${d} underneath.`], [r, `That is how many are left without a partner.`], [d + 1, "Count the tiles underneath."]].filter(z => T !== d || z[0] !== T)), { ms:700 }), stV:() => st(1), fin:() => st(1), w:[LINE(FR(timesS(b, T).length > 24 ? HX(`${b}^${T}`) : HX(timesS(b, T)), HX(timesS(b, d))))] });
    add("on", "What is each pair worth?", `${b} ÷ ${b}.`, { st0:st(1), dur:200, ask:Object.assign(askV(`What is ${b} ÷ ${b}?`, 1, `every pair is worth 1, and multiplying by 1 changes nothing.`, [[0, `${b} ÷ ${b} asks how many ${b}s are in ${b}. There is one.`], [b, `${b} ÷ 1 is ${b}. Here it is ${b} ÷ ${b}.`]]), { ms:800 }), stV:() => st(2), fin:() => st(2), w:[ln(`${b} ÷ ${b} = 1`, "on")] });
  }
  function dvStep(add, q, R, set){
    const { b, n, d } = q, { r, vn, vd, v } = R, Q = rowOf(q), st = (p, o) => dvP(b, n, d, p, p === 3 ? Object.assign({ tot:wp(b, r) }, o) : o), wr = [[1, r, `${b} ÷ ${b} is 1 for each pair, but the tiles that are left are still ${b}s.`], [b, n + d, `${powW(b, n + d)}. Dividing makes it smaller.`], [b, n / d, `${n} ÷ ${d} = ${n / d}, but ${n - d} ${isAre(n - d)} left.`]], cw = [HX(wp(b, r)), ...(r > 0 ? [HX(`1^${r}`)] : []), HX(`${b}^${n + d}`)].slice(0, 3), CW = W3(...cw);
    add("call", "Say what you think", "As one power.", { st0:st(0), dur:500, ask:callQ(`What is ${HX(Q)} as a single power?`, cw) });
    add("val", "Work it out first", "No rule yet.", { st0:st(0, { lt:eqv(b, n), lb:eqv(b, d) }), dur:600, ask:askV(`${valW(b, n)}${d === 1 ? "" : ` and ${valW(b, d)}`}. What is ${nS(vn)} ÷ ${nS(vd)}?`, v, `${nS(vd)} × ${nS(v)} = ${nS(vn)}.`, [[vn - vd, `That is ${nS(vn)} − ${nS(vd)}.`], [v * b, `${nS(vd)} × ${nS(v * b)} = ${nS(vn * b)}, which is too large.`], [v / b, `${nS(vd)} × ${nS(v / b)} = ${nS(vn / b)}, which is too small.`]]), w:[LINE(HX(`${Q} = ${nS(vn)} ÷ ${nS(vd)}`)), ln(`= ${nS(v)}`, "val")] });
    pairA(add, q, { b, T:n, d, r, st, v });
    add("lf", "What is left?", "The tiles with no partner.", { st0:st(2), dur:200, back:BA("call", CW), ask:Object.assign(askD(`So what is ${HX(Q)} as a single power?`, [[HX(wp(b, r)), Yes(`${n} on top, and ${d} of them ${d === 1 ? "has a partner" : "have partners"}, so ${r} ${isAre(r)} left.`)], [HX(`1^${r}`), `The pairs are 1. The tiles that are left are still ${b}s.`], [HX(`${b}^${n + d}`), `That is all the tiles, on top and underneath.`]].filter(z => r > 0 || !/1/.test(z[0]))), { ms:1300 }), stV:() => st(3), fin:() => st(3), w:[ln(`${Q} = ${wp(b, r)}`, "lf", { ans:true })] });
    add("ck", "Do both sides match?", "Work out the single power.", { st0:st(3, { tot:eqv(b, r) }), dur:300, say:`${r === 1 ? `One ${b} is left, and that is ${b}` : valW(b, r)}, and ${nS(vn)} ÷ ${nS(vd)} = ${nS(v)} as well.`, w:[LINE(HX(`${nS(vn)} ÷ ${nS(vd)} = ${nS(v)}`))] });
    add("ru", "Say it in words", "The same base, on top and underneath.", { dur:200, ask:askD("When powers with the same base are divided, what happens to the indices?", [["Subtract them", Yes(`${n} − ${d} = ${r}, because each tile underneath takes one from the top.`)], n / d === r ? ["Add them", `${n} + ${d} = ${n + d}, but only ${r} ${isAre(r)} left.`] : ["Divide them", `${n} ÷ ${d} = ${cutD(n / d)}, but ${r} ${isAre(r)} left.`], ["Subtract them, and divide the bases", `The tiles that are left are still ${b}s, so the base stays ${b}.`]]), w:[SENT(RULE["÷"], { gate:"ru" })] });
    { const L = [[7, 9, 4], [5, 12, 8], [3, 20, 6], [2, 50, 20]].filter(z => z[0] !== b), [B, i, j] = L[hsh(qSig(q)) % L.length]; add("use", "Now a larger one", "You don’t have to work it out.", { dur:200, ask:askP(`What is ${HX(`${B}^${i} ÷ ${B}^${j}`)}?`, B, i - j, `${i} − ${j} = ${i - j}.`, [[B, i + j, "That is the rule for multiplying."], [1, i - j, `The tiles that are left are still ${B}s.`], [B, i / j, `The indices are subtracted, not divided.`]]) }); }
    if(set.what){ if(d === 1) add("wh", "What if it is written as a fraction?", "The line means divide.", { dur:200, ask:askP(`What is ${FR(HX(`${b}^${n + 2}`), HX(`${b}^2`))}?`, b, n, `${n + 2} − 2 = ${n}.`, [[b, n + 4, "That adds the indices. The line means divide."], [1, n, `The tiles that are left are still ${b}s.`]]) }); else add("wh", `What if there is only one ${b} underneath?`, "It has no index written on it.", { st0:st(3, { tot:eqv(b, r) }), dur:300, ask:askP(`What is ${HX(`${b}^${n} ÷ ${b}`)}?`, b, n - 1, `one ${b} underneath has one partner, so ${n} − 1 = ${n - 1}.`, [[b, n, `One of the ${b}s has a partner underneath.`], [1, n, `The tiles that are left are still ${b}s.`]]), stV:() => dvP(b, n, 1, 1) }); }
    if(set.tem) add("bad", "A tempting answer", "What is left on the board?", { st0:st(3, { tot:eqv(b, r) }), dur:300, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`1^${r}`)}, because ${b} ÷ ${b} = 1.” What went wrong?`, [[`The tiles that are left are still ${b}s`, `That’s right: only the pairs are 1. ${tS(r, b).replace(/^./, z => z.toUpperCase())} ${isAre(r)} left.`], [`${b} ÷ ${b} isn’t 1`, `It is, for each pair. But ${tS(r, b)} ${r === 1 ? "has" : "have"} no partner.`], ["Nothing", `${HX(`1^${r}`)} = 1, but ${nS(vn)} ÷ ${nS(vd)} = ${nS(v)}.`]]) });
  }
  function dzStep(add, q, R, set){
    const { b, n } = q, { v } = R, Q = rowOf(q), st = (p, o) => dvP(b, n, n, p, o), cw = ["1", "0", nS(b)], CW = W3(...cw);
    add("call", "Say what you think", "The same on top and underneath.", { st0:st(0), dur:500, ask:callQ(`What is ${HX(Q)}?`, cw) });
    add("val", "Work it out first", "No rule yet.", { st0:st(0, { lt:eqv(b, n), lb:eqv(b, n) }), dur:600, ask:askV(`${valW(b, n)}. What is ${nS(v)} ÷ ${nS(v)}?`, 1, `any number divided by itself is 1, except 0.`, [[0, `${nS(v)} − ${nS(v)} is 0. Dividing asks how many ${nS(v)}s are in ${nS(v)}.`], [b, `${nS(v)} × ${b} = ${nS(v * b)}, not ${nS(v)}.`]]), w:[LINE(HX(`${Q} = ${nS(v)} ÷ ${nS(v)}`)), ln("= 1", "val")] });
    pairA(add, q, { b, T:n, d:n, r:0, st, v:1 });
    add("lf", "What is left?", "Every tile had a partner.", { st0:st(2), dur:200, back:BA("call", CW), ask:Object.assign(askV(`Every pair is 1. So what is the whole answer?`, 1, `${n < 6 ? `${Array(n).fill(1).join(" × ")} = 1` : "1s multiplied together make 1"}.`, [[0, "The tiles are gone, but every pair is worth 1, not 0."], [n, `The 1s are multiplied, not added.`]]), { ms:1100 }), stV:() => st(3, { tot:"1" }), fin:() => st(3, { tot:"1" }), w:[ln(`${Q} = 1`, "lf", { ans:true })] });
    add("ru", "What does the rule say?", "Subtract the indices.", { dur:200, ask:askD(`When you divide, subtract the indices: ${n} − ${n} = 0. So what must ${HX(`${b}^0`)} be?`, [["1", Yes(`the pairs and the rule must agree, so ${HX(`${b}^0 = 1`)}.`)], ["0", `But ${nS(v)} ÷ ${nS(v)} is 1. The two ways must agree.`], [nS(b), `But ${nS(v)} ÷ ${nS(v)} is 1. The two ways must agree.`]]), stV:() => st(3, { tot:`${b}^0 = 1` }), fin:() => st(3, { tot:`${b}^0 = 1` }), w:[ln(`${Q} = ${b}^0`, "ru"), ln(`${b}^0 = 1`, "ru", { ans:true })] });
    { const z = [12, 7, 100, 9][hsh(qSig(q)) % 4], B = z === b ? 8 : z; add("use", "Another base", "Does it matter which number it is?", { dur:200, ask:askV(`What is ${HX(`${B}^0`)}?`, 1, `${HX(`${B}^2 ÷ ${B}^2`)} is 1, and 2 − 2 = 0.`, [[0, `An index of 0 means there are no ${B}s to multiply. It doesn’t make the answer 0.`], [B, `That is ${HX(`${B}^1`)}, one ${B}.`]]), w:[SENT("Any number except 0, to the power of 0, is <b>1</b>.", { gate:"use" })] }); }
    if(set.what) add("wh", "Which is larger?", "Work out each one.", { dur:200, ask:askD(`Which is larger, ${HX(`${b}^0`)} or ${HX("100^0")}?`, [["They are the same", Yes("both are 1.")], [HX("100^0"), "Both are 1. With an index of 0, there are none of the base to multiply."], [HX(`${b}^0`), "Both are 1. With an index of 0, there are none of the base to multiply."]]) });
    if(set.tem) add("bad", "A tempting answer", "Test it.", { st0:st(3, { tot:`${b}^0 = 1` }), dur:200, ask:askD(`${who(q)} says: “${HX(`${b}^0`)} is 0, because there are no ${b}s.” What went wrong?`, [["No tiles are left, but the pairs are worth 1", `That’s right: ${nS(v)} ÷ ${nS(v)} = 1.`], [`There are some ${b}s left`, `There are none left. But every pair is worth 1.`], ["Nothing", `${HX(Q)} is ${nS(v)} ÷ ${nS(v)}, and that is 1.`]]) });
  }
  function dxStep(add, q, R, set){
    const { b, n, d } = q, { T, r, V, vd, v } = R, Q = rowOf(q), G = n.map(i => [b, i]), st = (p, o) => LX("dv", Object.assign({ N:G, D:[[b, d]], p }, o)), top = n.map(i => wp(b, i)).join(" × "), wr = [[b, T + d, `${powW(b, T + d)}. The ones underneath are divided.`], [b, r + 1, `Count the tiles on top again: ${n.join(" + ")} = ${T}.`], [b, Math.abs(prd(n) - d), `${n.join(" × ")} = ${prd(n)}, but there are ${T} on top.`]], cw = callP("", b, r, wr).map((z, i) => i ? z : HX(wp(b, r))), CW = W3(...cw);
    add("call", "Say what you think", "Multiply, then divide.", { st0:st(0), dur:500, ask:callQ(`What is ${HX(Q)} as a single power?`, cw) });
    add("up", "Join the rows on top", "They are multiplied.", { st0:st(0), dur:200, ask:askV(`How many ${b}s are on top?`, T, `${n.join(" + ")} = ${T}.`, [[prd(n), `${n.join(" × ")} = ${prd(n)}, but count the tiles.`], [T + d, "That counts the ones underneath as well."], [T - 1, "Count again."]]), stV:() => st(0, { lt:`${b}^${T}`, lb:wp(b, d) }), fin:() => st(0, { lt:`${b}^${T}`, lb:wp(b, d) }), w:[ln(`${top} = ${b}^${T}`, "up")] });
    pairA(add, q, { b, T, d, r, st, v });
    add("lf", "What is left?", "The tiles with no partner.", { st0:st(2), dur:200, back:BA("call", CW), ask:Object.assign(askD(`So what is ${HX(Q)} as a single power?`, [[HX(wp(b, r)), Yes(`${T} − ${d} = ${r}.`)], ...pwL([b, r], wr).map(z => [pwH(z[0], z[1]), z[2]])]), { ms:1200 }), stV:() => st(3, { tot:wp(b, r) }), fin:() => st(3, { tot:wp(b, r) }), w:[ln(`${Q} = ${wp(b, r)}`, "lf", { ans:true })] });
    add("ck", "Work out both sides", "Do they match?", { st0:st(3, { tot:eqv(b, r) }), dur:300, ask:askV(`${V.map(nS).join(" × ")} = ${nS(prd(V))}. What is ${nS(prd(V))} ÷ ${nS(vd)}?`, v, `${mtT(b, r)}.`, [[v * b, `${nS(vd)} × ${nS(v * b)} = ${nS(vd * v * b)}.`], [prd(V) - vd, "That is a subtraction."], [v / b, `${nS(vd)} × ${nS(v / b)} = ${nS(vd * v / b)}.`]]), w:[ln(`${nS(prd(V))} ÷ ${nS(vd)} = ${nS(v)}`, "ck")] });
    add("ru", "Which moves were used?", "Two rules, one after the other.", { dur:200, ask:askD("What happened to the indices?", [["Add them, then subtract", Yes(`${n.join(" + ")} − ${d} = ${r}.`)], ["Multiply them, then divide", `${n.join(" × ")} = ${prd(n)}, but there are ${T} tiles on top.`], ["Add them all", `The tiles underneath are divided, so they take away from the top.`]]), w:[SENT(RULE["×"], { gate:"ru" }), SENT(RULE["÷"], { gate:"ru" })] });
    { const L = [[7, 5, 6, 9], [3, 10, 4, 12], [5, 8, 8, 13], [2, 30, 10, 35]].filter(z => z[0] !== b), [B, i, j, k] = L[hsh(qSig(q)) % L.length]; add("use", "Now a larger one", "You don’t have to work it out.", { dur:200, ask:askP(`What is ${HX(`${B}^${i} × ${B}^${j} ÷ ${B}^${k}`)}?`, B, i + j - k, `${i} + ${j} − ${k} = ${i + j - k}.`, [[B, i + j + k, "The last one is divided, so subtract."], [B, i * j - k, `${i} × ${j} = ${i * j}. The first two are joined, so add.`], [1, i + j - k, `The tiles that are left are still ${B}s.`]]) }); }
    if(set.what) add("wh", "Can you divide first?", `${HX(`${wp(b, n[0])} × (${wp(b, n[1])} ÷ ${wp(b, d)})`)}?`, { dur:200, ask:askD("Does it matter if you make the pairs before you join the rows on top?", [["No", `That’s right: every tile on top is multiplied, so any of them can be a partner.`], ["Yes", "Every tile on top is multiplied, so any of them can be a partner. The same number is left."]]) });
    if(set.tem) add("bad", "A tempting answer", "Where are the last tiles?", { dur:200, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`${b}^${T + d}`)}.” What went wrong?`, [[`The last ${d === 1 ? "tile is" : "tiles are"} divided, not multiplied`, `That’s right: they go underneath, so ${T} − ${d} = ${r}.`], [`${n.join(" + ")} isn’t ${T}`, `It is. But the last power is divided.`], ["Nothing", `The last power is divided, so its tiles go underneath.`]]) });
  }
  function dmStep(add, q, R, set){
    const { b, n, d, w } = q, { r, vn, vd, v } = R, Q = rowOf(q), top = w === "t", x = top ? n : d, wr = top ? [[r, `${r} − ${d} = ${String(r - d).replace("-", "−")}, not ${r}.`], [Math.abs(r - d), `Then there would be fewer on top than you need.`], [r * d, `${r * d} − ${d} = ${r * d - d}, not ${r}.`]] : [[n + r, `That is more tiles underneath than on top.`], [r, `${n} − ${r} = ${n - r}, not ${r}.`], [isInt(n / r) ? n / r : d + 1, `${n} − ${isInt(n / r) ? n / r : d + 1} = ${n - (isInt(n / r) ? n / r : d + 1)}, not ${r}.`]], good = wr.filter(z => z[0] !== x && z[0] > 0 && (top ? z[0] - d !== r : n - z[0] !== r)), cw = [x, ...good.map(z => z[0])].filter((y, i, L) => L.indexOf(y) === i).map(String), CW = W3(...cw);
    const S0 = top ? LX("dv", { N:[], D:[[b, d]], p:0, nq:1, wt:n, lb:wp(b, d) }) : LX("dv", { N:[[b, n]], D:[], p:0, dq:1, lt:wp(b, n) }), S1 = dvP(b, n, d, 1), S2 = dvP(b, n, d, 1, { hr:1 });
    add("call", "Say what you think", "One index is missing.", { st0:S0, dur:500, ask:callQ(`${HX(Q)}. What is the missing index?`, cw) });
    add("tl", "Use the pairs", top ? "Some have partners, and some are left." : "The ones that aren’t left had partners.", { st0:S0, dur:200, back:BA("call", CW), ask:Object.assign(top ? askV(`${tS(d, b).replace(/^./, z => z.toUpperCase())} underneath ${d === 1 ? "needs a partner" : "need partners"}, and ${tS(r, b)} must be left. How many ${b}s are on top?`, n, `${r} + ${d} = ${n}.`, good) : askV(`There are ${tS(n, b)} on top, and ${tS(r, b)} must be left. How many had partners underneath?`, d, `${n} − ${r} = ${d}.`, good), { ms:900 }), stV:() => S1, fin:() => S1, w:[LINE(HX(top ? `? − ${d} = ${r}` : `${n} − ? = ${r}`)), ln(`? = ${x}`, "tl")] });
    add("nm", "Write it in", "Then read it back.", { st0:S1, dur:200, say:`${HX(`${wp(b, n)} ÷ ${wp(b, d)} = ${wp(b, r)}`)}.`, w:[LINE(HX(`${wp(b, n)} ÷ ${wp(b, d)} = ${wp(b, r)}`), { ans:true })] });
    add("ck", "Work out both sides", "Do they match?", { dur:200, ask:askV(`${valW(b, n)}${d === 1 ? "" : ` and ${valW(b, d)}`}. What is ${nS(vn)} ÷ ${nS(vd)}?`, v, `${mtT(b, r)}.`, [[vn - vd, "That is a subtraction."], [v * b, `${nS(vd)} × ${nS(v * b)} = ${nS(vn * b)}.`], [v / b, `${nS(vd)} × ${nS(v / b)} = ${nS(vn / b)}.`]]), w:[ln(`${nS(vn)} ÷ ${nS(vd)} = ${nS(v)}`, "ck")] });
    { const z = top ? [[5, 7, 6], [3, 9, 4], [7, 5, 8]] : [[5, 12, 7], [3, 15, 9], [7, 20, 6]], y = z[hsh(qSig(q)) % 3]; add("use", "Another one", "You don’t have to work it out.", { dur:200, ask:top ? askV(`${HX(`${y[0]}^? ÷ ${y[0]}^${y[1]} = ${y[0]}^${y[2]}`)}. What is the missing index?`, y[1] + y[2], `${y[1] + y[2]} − ${y[1]} = ${y[2]}.`, [[Math.abs(y[1] - y[2]), "There must be more on top than underneath."], [y[1] * y[2], `${y[1] * y[2]} − ${y[1]} = ${y[1] * y[2] - y[1]}.`], [y[2], `${y[2]} would leave fewer than ${y[2]}.`]]) : askV(`${HX(`${y[0]}^${y[1]} ÷ ${y[0]}^? = ${y[0]}^${y[2]}`)}. What is the missing index?`, y[1] - y[2], `${y[1]} − ${y[1] - y[2]} = ${y[2]}.`, [[y[1] + y[2], "That is more underneath than on top."], [y[2], `${y[1]} − ${y[2]} = ${y[1] - y[2]}, not ${y[2]}.`], [y[1], "Then every tile would have a partner, and 1 would be left."]]) }); }
    if(set.what) add("wh", "What if nothing is left?", "Every tile has a partner.", { dur:200, ask:askV(`${HX(`${b}^${n} ÷ ${b}^? = 1`)}. What is the missing index?`, n, `every ${b} on top has a partner, and ${n} − ${n} = 0.`, [[0, `Then nothing underneath has a partner, and ${HX(`${b}^${n}`)} is left.`], [1, `Then ${HX(wp(b, n - 1))} is left.`], [n - 1, `Then one ${b} is left.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Put it back in.", { dur:200, ask:top ? askD(`${who(q)} says: “The missing index is ${Math.abs(r - d) || r}.” What does that leave on top?`, [["Not enough tiles", `That’s right: ${d} need partners and ${r} must be left, so ${n} are needed.`], ["Too many tiles", `${d} need partners and ${r} must be left, so ${n} are needed. ${Math.abs(r - d) || r} is less than ${n}.`]]) : askD(`${who(q)} says: “The missing index is ${n + r}, because ${n} + ${r} = ${n + r}.” What went wrong?`, [["There can’t be more partners than there are tiles on top", `That’s right: only ${d} of the ${n} had partners.`], [`${n} + ${r} isn’t ${n + r}`, "It is. But put it back in, and subtract."], ["Nothing", `Put it back in: ${n} − ${n + r} is less than 0.`]]) });
  }
  function dcStep(add, q, R, set){
    const { b, e, n, d } = q, { N, T, r, vt, vd, v } = R, Q = rowOf(q), sp = Array(e).fill(b), st = (c, p, o) => LX("dv", Object.assign({ N:[c ? [N, n, sp] : [N, n]], D:[[b, d]], p }, o)), Y = W3("no", "yes"), un = [[b, n * e + d, `That is all the tiles, on top and underneath.`], [b, Math.abs(n - d) || n + 1, `Each ${nS(N)} on top is ${tS(e, b)}, so there are ${tS(T, b)} on top.`], [b, r + 1, `Count again: ${T} − ${d} = ${r}.`]];
    add("call", "Say what you think", "Look at the bases.", { st0:st(0, 0), dur:500, ask:{ q:`Can you subtract the indices in ${HX(Q)} as it is?`, opts:[["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("sp", `Write ${nS(N)} with ${b}s`, "Cut every tile on top.", { st0:st(0, 0), dur:200, back:BA("call", Y), ask:Object.assign(askV(`The bases are different, so the tiles can’t make pairs yet. Each ${nS(N)} is ${timesS(b, e)}. How many ${b}s are on top?`, T, `${n} × ${e} = ${T}.`, [[n + e, `There are ${n} tiles, and each one is ${tS(e, b)}: ${n} × ${e}.`], [n, `That is how many ${nS(N)}s there are.`], [T + 1, "Count again."]]), { ms:1100 }), stV:() => st(1, 0, { lt:`${b}^${T}` }), fin:() => st(1, 0, { lt:`${b}^${T}` }), w:[ln(`${nS(N)} = ${b}^${e}`, "sp"), ln(`${nS(N)}^${n} = ${b}^${T}`, "sp")] });
    pairA(add, q, { b, T, d, r, st:p => st(1, p), v });
    add("lf", "What is left?", "The tiles with no partner.", { st0:st(1, 2), dur:200, ask:Object.assign(askD(`So what is ${HX(Q)} as a power of ${b}?`, [[HX(wp(b, r)), Yes(`${T} − ${d} = ${r}.`)], ...pwL([b, r], un).map(z => [pwH(z[0], z[1]), z[2]])]), { ms:1200 }), stV:() => st(1, 3, { tot:wp(b, r) }), fin:() => st(1, 3, { tot:wp(b, r) }), w:[ln(`${Q} = ${wp(b, r)}`, "lf", { ans:true })] });
    add("ck", "Work out both sides", "Do they match?", { st0:st(1, 3, { tot:eqv(b, r) }), dur:300, ask:askV(`${HX(`${nS(N)}^${n}`)} = ${nS(vt)}${d === 1 ? "" : ` and ${valW(b, d)}`}. What is ${nS(vt)} ÷ ${nS(vd)}?`, v, `${mtT(b, r)}.`, [[v * b, `${nS(vd)} × ${nS(v * b)} = ${nS(vt * b)}.`], [vt - vd, "That is a subtraction."], [v / b, `${nS(vd)} × ${nS(v / b)} = ${nS(vt / b)}.`]]), w:[ln(`${nS(vt)} ÷ ${nS(vd)} = ${nS(v)}`, "ck")] });
    { const L = [[9, 3, 2, 3, 4], [4, 2, 2, 5, 7], [25, 5, 2, 3, 2], [8, 2, 3, 3, 6]].filter(z => z[0] !== N), z = L[hsh(qSig(q)) % L.length], u = z[2] * z[3] - z[4]; add("use", "Another one", "Change the base first.", { dur:200, ask:askP(`What is ${HX(`${z[0]}^${z[3]} ÷ ${z[1]}^${z[4]}`)} as a power of ${z[1]}?`, z[1], u, `${HX(`${z[0]}^${z[3]} = ${z[1]}^${z[2] * z[3]}`)}, and ${z[2] * z[3]} − ${z[4]} = ${u}.`, [[z[1], z[2] + z[3] - z[4], `Each ${z[0]} is ${tS(z[2], z[1])}, so there are ${z[3]} × ${z[2]} of them.`], [z[1], z[2] * z[3] + z[4], "The second power is divided, so subtract."], [z[1], u + 1, `Count again: ${z[2] * z[3]} − ${z[4]}.`]]) }); }
    if(set.what) add("wh", "Which way is quicker?", "Two ways to the same answer.", { dur:200, ask:askD(`${HX(`${nS(N)}^{10} ÷ ${b}^{${10 * e - 2}}`)}. Which way would you choose?`, [["Change the base, then subtract the indices", Yes(`it is ${HX(`${b}^{${10 * e}} ÷ ${b}^{${10 * e - 2}}`)}, so ${HX(`${b}^2 = ${b * b}`)}.`)], ["Work out both powers, then divide", `${HX(`${nS(N)}^{10}`)} is ${nS(pwV(N, 10)) .length > 14 ? "a very long number" : nS(pwV(N, 10))}. The indices are much quicker.`]]) });
    if(set.tem) add("bad", "A tempting answer", "What is on the tiles?", { dur:200, ask:askD(`${who(q)} counts ${n} tiles on top and ${d} underneath, and says you can’t take ${d} from ${n}, so it can’t be done. What did ${who(q)} miss?`.replace(/you can’t take (\d+) from (\d+), so it can’t be done/, (m, x, y) => +x > +y ? m : `${y} − ${x} = ${y - x}`), [[`Each tile on top is ${tS(e, b)}`, `That’s right: there are ${tS(T, b)} on top.`], ["The tiles underneath are worth more", `One ${nS(N)} is worth ${tS(e, b)} multiplied, so the tiles on top are worth more.`], ["Nothing", `Each ${nS(N)} is ${timesS(b, e)}, so there are ${tS(T, b)} on top.`]]) });
  }

  /* ---------------- 3: copies of copies ---------------- */
  const pwP = (b, n, c, p, o) => LX("pw", Object.assign({ b, n, c, p }, o || {}));
  function ppStep(add, q, R, set){
    const { b, n, c } = q, { T, vi, v } = R, Q = rowOf(q), st = (p, o) => pwP(b, n, c, p, Object.assign({ lab:p === 0 ? `${b}^${n}` : `${b}^${n}` }, o)), wr = [[b, n + c, `${n} + ${c} = ${n + c}, but there are ${T} tiles.`], [b, Math.pow(n, c), `${powW(b, Math.pow(n, c))}, but there are only ${T}.`], [b, T + 1, "Count again."]], cw = callP("", b, T, wr), CW = W3(...cw);
    add("call", "Say what you think", "As one power.", { st0:st(0), dur:500, ask:callQ(`What is ${HX(Q)} as a single power?`, cw) });
    add("val", "Work it out first", "The brackets first.", { st0:st(0, { lab:eqv(b, n) }), dur:500, ask:askV(`${valW(b, n)}. So what is ${HX(`${nS(vi)}^${c}`)}?`, v, `${timesS(vi, c)} = ${nS(v)}.`, [[vi * c, `That is ${nS(vi)} × ${c}. The index says ${tS(c, nS(vi))}, multiplied.`], [vi + c, `That is ${nS(vi)} + ${c}.`], [v * b, `That is ${mlT(b)}.`], [v / b, `That is only ${frT(b)}.`]]), w:[LINE(HX(`${Q} = ${nS(vi)}^${c}`)), ln(`= ${nS(v)}`, "val")] });
    add("cp", "What does the outside index count?", "Read it slowly.", { st0:st(0), dur:200, ask:Object.assign(askD(`In ${HX(Q)}, what does the ${c} outside the brackets tell you to do?`, [[`Multiply ${wN(c)} copies of ${HX(`${b}^${n}`)}`, Yes(`${HX(Array(c).fill(`${b}^${n}`).join(" × "))}.`)], [`Multiply ${HX(`${b}^${n}`)} by ${c}`, `${nS(vi)} × ${c} = ${nS(vi * c)}. An index counts copies.`], [`Put ${wN(c)} more ${b}s in the row`, `The brackets hold the whole row, so the whole row is copied.`]]), { ms:1200 }), stV:() => st(1), fin:() => st(1), w:[ln(`= ${Array(c).fill(`${b}^${n}`).join(" × ")}`, "cp")] });
    add("tl", `Count the ${b}s`, `${up1(wN(c))} rows of ${n}.`, { st0:st(1), dur:200, ask:Object.assign(askV(`How many ${b}s are multiplied altogether?`, T, `${c} rows of ${n} make ${T}.`, [[n + c, `${n} + ${c} = ${n + c}, but count the tiles.`], [n, "That is only one row."], [T + 1, "Count again."], [T - 1, "Count again."]]), { ms:1200 }), stV:() => st(2, { tot:nS(T) }), fin:() => st(2, { tot:nS(T) }) });
    add("nm", "Write it as one power", "The index counts the tiles.", { dur:200, back:BA("call", CW), ask:askP(`So how is ${HX(Q)} written as a single power?`, b, T, `${tS(T, b)} multiplied.`, wr), stV:() => st(2, { tot:`${b}^${T}` }), fin:() => st(2, { tot:`${b}^${T}` }), w:[ln(`= ${b}^${T}`, "nm", { ans:true })] });
    add("ck", "Do both sides match?", "Work out the single power.", { st0:st(2, { tot:`${b}^${T} = ${nS(v)}` }), dur:300, say:`${valW(b, T)}, and ${HX(`${nS(vi)}^${c}`)} = ${nS(v)} as well.`, w:[LINE(HX(`${b}^${T} = ${nS(v)}`))] });
    add("ru", "Say it in words", "Rows and columns.", { dur:200, ask:askD("For a power of a power, what happens to the indices?", [["Multiply them", Yes(`${n} × ${c} = ${T}, because there are ${wN(c)} equal rows.`)], n + c === T ? ["Subtract them", `${n} − ${c} = ${n - c}, but there are ${T} tiles.`] : ["Add them", `${n} + ${c} = ${n + c}. Add when two rows are joined. Here the whole row is copied.`], ["Multiply them, and multiply the bases", `The tiles are all still ${b}s, so the base stays ${b}.`]]), w:[SENT(RULE["^"], { gate:"ru" })] });
    { const L = [[7, 4, 5], [5, 6, 3], [3, 8, 4], [2, 10, 6]].filter(z => z[0] !== b), [B, i, j] = L[hsh(qSig(q)) % L.length]; add("use", "Now a larger one", "You don’t have to work it out.", { dur:200, ask:askP(`What is ${HX(`(${B}^${i})^${j}`)}?`, B, i * j, `${i} × ${j} = ${i * j}.`, [[B, i + j, `There are ${j} copies of the whole row, so multiply.`], [B * j, i, `The outside index isn’t part of the base.`]]) }); }
    if(set.what) add("wh", "Swap the two indices", `${HX(`(${b}^${c})^${n}`)} beside ${HX(Q)}.`, { dur:200, ask:n === c ? askP(`${HX(Q)} is ${HX(`${b}^${T}`)}. What if there is one more copy: ${HX(`(${b}^${n})^${c + 1}`)}?`, b, n * (c + 1), `${n} × ${c + 1} = ${n * (c + 1)}: one more row of ${n}.`, [[b, T + 1, `One more copy is a whole row of ${n}, not one tile.`], [b, n + c + 1, "The indices are multiplied."]]) : askD(`Which is larger, ${HX(Q)} or ${HX(`(${b}^${c})^${n}`)}?`, [["They are the same", Yes(`${n} × ${c} and ${c} × ${n} are both ${T}. Turn the rows into columns.`)], [HX(Q), `${n} × ${c} and ${c} × ${n} are both ${T}.`], [HX(`(${b}^${c})^${n}`), `${n} × ${c} and ${c} × ${n} are both ${T}.`]]) });
    if(set.tem && n + c !== T) add("bad", "A tempting answer", "Add, or multiply?", { st0:st(2, { tot:`${b}^${T} = ${nS(v)}` }), dur:200, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`${b}^${n + c}`)}, because ${n} + ${c} = ${n + c}.” What went wrong?`, [["The row was copied, not made longer", `That’s right: ${wN(c)} rows of ${n} make ${T}.`], [`${n} + ${c} isn’t ${n + c}`, "It is. But count the tiles."], ["Nothing", `${valW(b, n + c)}, but ${HX(`${nS(vi)}^${c}`)} = ${nS(v)}.`]]) });
  }
  function pcStep(add, q, R, set){
    const { b, n, c } = q, { A, T, vi, vc, va, v } = R, Q1 = `${b}^${n} × ${wp(b, c)}`, Q2 = `(${b}^${n})^${c}`, M = (p, o) => LX("mu", Object.assign({ G:[[b, n], [b, c]], p }, o)), st = (p, o) => pwP(b, n, c, p, Object.assign({ lab:`${b}^${n}` }, o)), Y = W3("no", "yes");
    add("call", "Say what you think", "The same numbers in both.", { st0:M(0), dur:500, ask:{ q:`Are ${HX(Q1)} and ${HX(Q2)} worth the same?`, opts:[["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("v1", `Work out ${HX(Q1)}`, "Two powers, multiplied.", { st0:M(0, { lab:[eqv(b, n), eqv(b, c)] }), dur:500, ask:askV(`What is ${nS(vi)} × ${nS(vc)}?`, va, `${nS(vi)} × ${nS(vc)} = ${nS(va)}.`, [[vi + vc, `That is ${nS(vi)} + ${nS(vc)}.`], [vi * c, `The second power is ${nS(vc)}, not ${c}.`], [va * b, `That is ${mlT(b)}.`], [va / b, `That is only ${frT(b)}.`]]), w:[ln(`${Q1} = ${nS(va)}`, "v1")] });
    add("v2", `Work out ${HX(Q2)}`, "The brackets first.", { st0:st(0, { lab:eqv(b, n) }), dur:700, back:BA("call", Y), ask:askV(`${valW(b, n)}. So what is ${HX(`${nS(vi)}^${c}`)}?`, v, `${timesS(vi, c)} = ${nS(v)}. So the two aren’t the same.`, [[vi * c, `That is ${nS(vi)} × ${c}. The index counts copies, multiplied.`], [va, `That is ${HX(Q1)}. Here the ${c} is outside the brackets.`], [v * b, `That is ${mlT(b)}.`]]), w:[ln(`${Q2} = ${nS(v)}`, "v2")] });
    add("t1", `Join the rows`, HX(Q1), { st0:M(0), dur:600, ask:Object.assign(askP(`Count the ${b}s. What is ${HX(Q1)} as a single power?`, b, A, `${n} + ${c} = ${A}.`, [[b, T, `${n} × ${c} = ${T}, but there are ${A} tiles.`], [b, A + 1, "Count again."], [b, A - 1, "Count again."]]), { ms:1200 }), stV:() => M(1, { cnt:[String(n), String(c)], tot:`${b}^${A}` }), fin:() => M(1, { cnt:[String(n), String(c)], tot:`${b}^${A}` }), w:[ln(`${Q1} = ${b}^${A}`, "t1", { ans:true })] });
    add("t2", `Copy the row`, HX(Q2), { st0:st(1), dur:800, ask:Object.assign(askP(`Count the ${b}s. What is ${HX(Q2)} as a single power?`, b, T, `${wN(c)} rows of ${n} make ${T}.`, [[b, A, `${n} + ${c} = ${A}, but there are ${wN(c)} whole rows of ${n}.`], [b, T + 1, "Count again."], [b, T - 1, "Count again."]]), { ms:1200 }), stV:() => st(2, { tot:`${b}^${T}` }), fin:() => st(2, { tot:`${b}^${T}` }), w:[ln(`${Q2} = ${b}^${T}`, "t2", { ans:true })] });
    add("ru", "What is the difference?", "Look at where the second index is.", { dur:200, ask:askD("When do you <b>multiply</b> the indices?", [["When a whole power is copied: the index is outside brackets", Yes(`the row of ${n} is copied ${tmW(c)}.`)], ["When two powers are multiplied", `Then the rows join, and the indices are added: ${n} + ${c}.`]]), w:[SENT(RULE["×"], { gate:"ru" }), SENT(RULE["^"], { gate:"ru" })] });
    { const L = [[5, 6, 3], [3, 7, 2], [7, 4, 5], [2, 9, 4]].filter(z => z[0] !== b), [B, i, j] = L[hsh(qSig(q)) % L.length], w = hsh(qSig(q) + "u") % 2; add("use", "Which rule is it?", "Look for the brackets.", { dur:200, ask:w ? askP(`What is ${HX(`(${B}^${i})^${j}`)}?`, B, i * j, `the whole row is copied: ${i} × ${j} = ${i * j}.`, [[B, i + j, "That is for two powers that are multiplied."], [B * j, i, "The outside index isn’t part of the base."]]) : askP(`What is ${HX(`${B}^${i} × ${B}^${j}`)}?`, B, i + j, `the rows join: ${i} + ${j} = ${i + j}.`, [[B, i * j, "That is for a power of a power."], [B * B, i + j, `The tiles are all ${B}s.`]]) }); }
    if(set.what) add("wh", "Are they ever the same?", "Try small numbers.", { dur:200, ask:askD("Which of these pairs <b>are</b> worth the same?", [[`${HX("2^2 × 2^2")} and ${HX("(2^2)^2")}`, Yes("2 + 2 and 2 × 2 are both 4.")], [`${HX("2^3 × 2^3")} and ${HX("(2^3)^3")}`, "3 + 3 = 6, but 3 × 3 = 9."], [`${HX("2^3 × 2^4")} and ${HX("(2^3)^4")}`, "3 + 4 = 7, but 3 × 4 = 12."]]) });
    if(set.tem) add("bad", "A tempting answer", "Is the row copied, or made longer?", { dur:200, ask:askD(`${who(q)} says: “${HX(Q1)} is ${HX(`${b}^${T}`)}, because the powers are multiplied, so the indices are multiplied.” What went wrong?`, [["Two rows are joined, so the indices are added", `That’s right: ${n} + ${c} = ${A}.`], ["The powers aren’t multiplied", `They are. But two rows are joined, so count the tiles: ${n} + ${c}.`], ["Nothing", `${valW(b, T)}, but ${nS(vi)} × ${nS(vc)} = ${nS(va)}.`]]) });
  }
  function pmStep(add, q, R, set){
    const { b, n, c } = q, { T, vi, v } = R, Q = rowOf(q), pool = LX("mu", { G:[[b, T]], p:0, lab:[`${b}^${T}`] }), st = (p, o) => pwP(b, n, c, p, Object.assign({ lab:`${b}^${n}` }, o)), wr = [[T - c, `${T - c} × ${c} = ${(T - c) * c}, not ${T}.`], [T, `Then one row would hold all ${T}.`], [n + 1, `${n + 1} × ${c} = ${(n + 1) * c}, not ${T}.`], [c, `${c} × ${c} = ${c * c}, not ${T}.`]].filter(z => z[0] * c !== T && z[0] > 0), cw = [n, ...wr.map(z => z[0])].filter((y, i, L) => L.indexOf(y) === i).map(String), CW = W3(...cw);
    add("call", "Say what you think", "One index is missing.", { st0:pool, dur:500, ask:callQ(`${HX(Q)}. What is the missing index?`, cw) });
    add("tl", "Share the tiles", `${up1(wN(c))} equal rows.`, { st0:pool, dur:200, back:BA("call", CW), ask:Object.assign(askV(`The ${c} outside says there are ${wN(c)} equal rows. There are ${T} tiles. How many are in each row?`, n, `${T} ÷ ${c} = ${n}.`, wr), { ms:1400 }), stV:() => st(2, { tot:`${b}^${T}` }), fin:() => st(2, { tot:`${b}^${T}` }), w:[LINE(HX(`? × ${c} = ${T}`)), ln(`? = ${n}`, "tl")] });
    add("nm", "Write it in", "Then read it back.", { st0:st(1), dur:600, say:`${HX(`(${b}^${n})^${c} = ${b}^${T}`)}.`, w:[LINE(HX(`(${b}^${n})^${c} = ${b}^${T}`), { ans:true })] });
    add("ck", "Work out both sides", "Do they match?", { dur:200, ask:askV(`${valW(b, n)}. What is ${HX(`${nS(vi)}^${c}`)}?`, v, `${mtT(b, T)}.`, [[vi * c, `That is ${nS(vi)} × ${c}.`], [v / b, `That is only ${frT(b)}.`], [v * b, `That is ${mlT(b)}.`]]), w:[ln(`${nS(vi)}^${c} = ${nS(v)}`, "ck")] });
    { const L = [[5, 4, 20], [3, 6, 18], [7, 3, 15], [2, 5, 40]], z = L[hsh(qSig(q)) % 4]; add("use", "Another one", "You don’t have to work it out.", { dur:200, ask:askV(`${HX(`(${z[0]}^?)^${z[1]} = ${z[0]}^${z[2]}`)}. What is the missing index?`, z[2] / z[1], `${z[2] / z[1]} × ${z[1]} = ${z[2]}.`, [[z[2] - z[1], `${z[2] - z[1]} × ${z[1]} = ${(z[2] - z[1]) * z[1]}, not ${z[2]}.`], [z[2] * z[1], `That would be far more than ${z[2]}.`], [z[2] / z[1] + 1, `${z[2] / z[1] + 1} × ${z[1]} = ${z[2] + z[1]}.`]]) }); }
    if(set.what){ const ways = facs(T).filter(x => x > 1 && x < T), K = ways.length; add("wh", "How many other ways are there?", `Rows of ${T} tiles.`, { dur:200, ask:askD(`Which of these is also ${HX(`${b}^${T}`)}?`, [[HX(K > 1 ? `(${b}^${ways.find(x => x !== n) || n})^${T / (ways.find(x => x !== n) || n)}` : `${b}^${n} × ${wp(b, T - n)}`), Yes(K > 1 ? `${ways.find(x => x !== n) || n} × ${T / (ways.find(x => x !== n) || n)} = ${T}.` : `${n} + ${T - n} = ${T}.`)], [HX(`(${b}^${T - 1})^2`), `${T - 1} × 2 = ${2 * (T - 1)}.`], [HX(`(${b}^${T})^2`), `${T} × 2 = ${2 * T}.`]]) }); }
    if(set.tem && (T - c) * c !== T) add("bad", "A tempting answer", "Put it back in.", { dur:200, ask:askD(`${who(q)} says: “The missing index is ${T - c}, because ${T - c} + ${c} = ${T}.” What went wrong?`, [["The rows are copied, so the indices are multiplied", `That’s right: ${wN(c)} rows of ${n} make ${T}.`], [`${T - c} + ${c} isn’t ${T}`, "It is. But the outside index counts copies of the whole row."], ["Nothing", `${wN(c).replace(/^./, z => z.toUpperCase())} rows of ${T - c} would be ${(T - c) * c} tiles.`]]) });
  }
  function pxStep(add, q, R, set){
    const { b, n, c, d } = q, { I, T, vi, v } = R, Q = rowOf(q), G = [...Array(c).fill(0).map(() => [b, n]), [b, d]], P = (p, o) => LX("mu", Object.assign({ G, p }, o)), wr = [[b, n + c + d, `${n} + ${c} + ${d} = ${n + c + d}. The brackets are copied ${wN(c)} times.`], [b, n * c * d, `${n} × ${c} × ${d} = ${n * c * d}. The last row is joined on, so add.`], [b, n * (c + d), `Only the brackets are copied.`], [b, T + 1, "Count again."]], cw = callP("", b, T, wr), CW = W3(...cw);
    add("call", "Say what you think", "Two rules in one row.", { st0:pwP(b, n, c, 0, { lab:`${b}^${n}` }), dur:500, ask:callQ(`What is ${HX(Q)} as a single power?`, cw) });
    add("cp", "The brackets first", "Copy the row.", { st0:pwP(b, n, c, 0, { lab:`${b}^${n}` }), dur:200, ask:Object.assign(askP(`What is ${HX(`(${b}^${n})^${c}`)} as a single power?`, b, I, `${wN(c)} rows of ${n} make ${I}.`, [[b, n + c, `${n} + ${c} = ${n + c}. The whole row is copied.`], [b, I + d, `That is with the last power as well.`], [b, I + 1, "Count again."]]), { ms:1200 }), stV:() => pwP(b, n, c, 2, { tot:`${b}^${I}` }), fin:() => pwP(b, n, c, 2, { tot:`${b}^${I}` }), w:[ln(`(${b}^${n})^${c} = ${b}^${I}`, "cp")] });
    add("jn", "Then join the last row", "It is multiplied.", { st0:P(0), dur:800, back:BA("call", CW), ask:Object.assign(askP(`Now ${HX(`${b}^${I} × ${wp(b, d)}`)}. What is it as a single power?`, b, T, `${I} + ${d} = ${T}.`, [[b, I * d, `${I} × ${d} = ${I * d}. The rows are joined, so add.`], [b, I, `That leaves out the last ${d === 1 ? b : "row"}.`], [b, T + 1, "Count again."]]), { ms:1300 }), stV:() => P(1, { cnt:G.map(z => String(z[1])), tot:`${b}^${T}` }), fin:() => P(1, { cnt:G.map(z => String(z[1])), tot:`${b}^${T}` }), w:[ln(`${b}^${I} × ${wp(b, d)} = ${b}^${T}`, "jn", { ans:true })] });
    add("ck", "Work out both sides", "Do they match?", { st0:P(1, { cnt:G.map(z => String(z[1])), tot:`${b}^${T} = ${nS(v)}` }), dur:300, ask:askV(`${HX(`(${b}^${n})^${c}`)} = ${HX(`${nS(vi)}^${c}`)} = ${nS(pwV(b, I))}. What is ${nS(pwV(b, I))} × ${nS(pwV(b, d))}?`, v, `${mtT(b, T)}.`, [[pwV(b, I) + pwV(b, d), "That is a sum."], [v / b, `That is only ${frT(b)}.`], [v * b, `That is ${mlT(b)}.`]]), w:[ln(`${nS(pwV(b, I))} × ${nS(pwV(b, d))} = ${nS(v)}`, "ck")] });
    add("ru", "Which moves were used?", "In order.", { dur:200, ask:askD("What happened to the indices?", [["Multiply, then add", Yes(`${n} × ${c} + ${d} = ${T}.`)], ["Add, then multiply", `Only the brackets are copied. The last row is joined on.`], ["Multiply them all", `The last row is joined on, so its index is added.`]]), w:[SENT(RULE["^"], { gate:"ru" }), SENT(RULE["×"], { gate:"ru" })] });
    { const L = [[7, 3, 4, 5], [3, 5, 2, 6], [5, 4, 3, 2], [2, 8, 2, 7]].filter(z => z[0] !== b), [B, i, j, k] = L[hsh(qSig(q)) % L.length]; add("use", "Now a larger one", "You don’t have to work it out.", { dur:200, ask:askP(`What is ${HX(`(${B}^${i})^${j} × ${B}^${k}`)}?`, B, i * j + k, `${i} × ${j} + ${k} = ${i * j + k}.`, [[B, i + j + k, "The row in the brackets is copied, so multiply first."], [B, i * j * k, "The last row is joined on, so add."]]) }); }
    if(set.what) add("wh", "What if the last power is divided?", HX(`(${b}^${n})^${c} ÷ ${wp(b, d)}`), { dur:200, ask:askD(`What is ${HX(`(${b}^${n})^${c} ÷ ${wp(b, d)}`)}?`, [[HX(I === d ? `${b}^0 = 1` : wp(b, I - d)), Yes(`${I} − ${d} = ${I - d}.`)], [HX(`${b}^${T}`), "That is for multiplying."], [HX(`${b}^${I - d + 1}`), `${I} − ${d} is ${I - d}.`]].filter((z, i) => i < 2 || I - d + 1 !== T)) });
    if(set.tem && n + c !== I) add("bad", "A tempting answer", "Which row is copied?", { dur:200, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`${b}^${n + c + d}`)}.” What went wrong?`, [["The outside index was added, not multiplied", `That’s right: ${n} × ${c} + ${d} = ${T}.`], ["The last index was added", `That part is right: the last row is joined on. Look at the brackets.`], ["Nothing", `${valW(b, n + c + d)}, but the answer is ${nS(v)}.`]]) });
  }
  function pnStep(add, q, R, set){
    const { b, e, c } = q, { N, T, v } = R, Q = `${nS(N)}^${c}`, sp = Array(e).fill(b), st = (cut, p, o) => LX("pw", Object.assign({ b:N, n:1, c, p, lab:"" }, cut ? { sp } : {}, o)), wr = [[b, e + c, `Each of the ${c} tiles is ${tS(e, b)}, so multiply: ${c} × ${e}.`], [b, N / b * c, `Each ${nS(N)} is ${timesS(b, e)}, not ${tS(N / b, b)}.`], [b, T + 1, "Count again."]], cw = callP("", b, T, wr), CW = W3(...cw);
    add("call", "Say what you think", "A different base.", { st0:st(0, 1), dur:500, ask:callQ(`What is ${HX(Q)} as a power of ${b}?`, cw) });
    add("sp", `Write ${nS(N)} with ${b}s`, "Cut every tile.", { st0:st(0, 1), dur:200, ask:Object.assign(askP(`What is ${nS(N)} as a power of ${b}?`, b, e, `${timesS(b, e)} = ${nS(N)}.`, [[N / b <= 12 ? b : NaN, N / b, `${nS(N)} is ${nS(N / b)} × ${b}, but ${valW(b, N / b)}.`], [b, e + 1, `That is ${nS(pwV(b, e + 1))}.`], [b, e - 1, `That is ${nS(pwV(b, e - 1))}.`]]), { ms:1000 }), stV:() => st(1, 1, { lab:`${b}^${e}` }), fin:() => st(1, 1, { lab:`${b}^${e}` }), w:[ln(`${nS(N)} = ${b}^${e}`, "sp"), ln(`${Q} = (${b}^${e})^${c}`, "sp")] });
    add("tl", `Count the ${b}s`, `${up1(wN(c))} rows of ${e}.`, { st0:st(1, 1, { lab:`${b}^${e}` }), dur:200, back:BA("call", CW), ask:Object.assign(askP(`So what is ${HX(Q)} as a power of ${b}?`, b, T, `${e} × ${c} = ${T}.`, wr), { ms:1200 }), stV:() => st(1, 2, { tot:`${b}^${T}` }), fin:() => st(1, 2, { tot:`${b}^${T}` }), w:[ln(`${Q} = ${b}^${T}`, "tl", { ans:true })] });
    add("ck", "Work out both sides", "Do they match?", { st0:st(1, 2, { tot:`${b}^${T} = ${nS(v)}` }), dur:300, ask:askV(`What is ${HX(Q)}?`, v, `${timesS(N, c)} = ${nS(v)}, and ${valW(b, T)}.`, [[N * c, `That is ${nS(N)} × ${c}.`], [v / b, `That is only ${frT(b)}.`], [v * b, `That is ${mlT(b)}.`]]), w:[ln(`${Q} = ${nS(v)}`, "ck")] });
    { const L = [[4, 2, 2, 5], [9, 3, 2, 6], [27, 3, 3, 4], [25, 5, 2, 7], [8, 2, 3, 5]].filter(z => z[0] !== N), z = L[hsh(qSig(q)) % L.length]; add("use", "Another one", "Change the base.", { dur:200, ask:askP(`What is ${HX(`${z[0]}^${z[3]}`)} as a power of ${z[1]}?`, z[1], z[2] * z[3], `${HX(`${z[0]} = ${z[1]}^${z[2]}`)}, and ${z[2]} × ${z[3]} = ${z[2] * z[3]}.`, [[z[1], z[2] + z[3], `There are ${z[3]} tiles, and each one is ${tS(z[2], z[1])}.`], [z[1], z[2] * z[3] + 1, "Count again."]]) }); }
    if(set.what) add("wh", "Which is larger?", "Give them the same base.", { dur:200, ask:askD(`Which is larger, ${HX("4^5")} or ${HX("2^9")}? Write both with 2s.`, [[HX("4^5"), Yes(`${HX("4^5 = 2^{10}")}, one more 2 than ${HX("2^9")}.`)], [HX("2^9"), `${HX("4^5 = 2^{10}")}, and that is one more 2.`], ["They are the same", `${HX("4^5 = 2^{10}")}, and ${HX("2^9")} has only nine 2s.`]]) });
    if(set.tem && e + c !== T) add("bad", "A tempting answer", "What is one tile worth?", { dur:200, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`${b}^${e + c}`)}, because ${HX(`${nS(N)} = ${b}^${e}`)} and ${e} + ${c} = ${e + c}.” What went wrong?`, [[`Every ${nS(N)} is ${tS(e, b)}, so there are ${c} rows of ${e}`, `That’s right: ${c} × ${e} = ${T}.`], [`${nS(N)} isn’t ${HX(`${b}^${e}`)}`, `It is: ${timesS(b, e)} = ${nS(N)}.`], ["Nothing", `${valW(b, e + c)}, but ${HX(Q)} = ${nS(v)}.`]]) });
  }

  /* ---------------- 4: can you join them? ---------------- */
  function wlStep(add, q, R, set){
    const { b, n, d } = q, { a, s, m, va, vs, vm } = R, Q = [`${b}^${n} × ${b}^${d}`, `${b}^${n} ÷ ${b}^${d}`, `(${b}^${n})^${d}`], M = (p, o) => LX("mu", Object.assign({ G:[[b, n], [b, d]], p }, o)), st = (p, o) => pwP(b, n, d, p, Object.assign({ lab:`${b}^${n}` }, o)), cw = [HX(Q[2]), HX(Q[0]), HX(Q[1])], CW = W3(...cw), T3 = i => grows([["", [[HX(Q[0]), "?", "?"], [HX(Q[1]), "?", "?"], [HX(Q[2]), "?", "?"]]], ["m1", [[HX(Q[0]), `${n} + ${d}`, HX(`${b}^${a}`)], [HX(Q[1]), "?", "?"], [HX(Q[2]), "?", "?"]]], ["d1", [[HX(Q[0]), `${n} + ${d}`, HX(`${b}^${a}`)], [HX(Q[1]), `${n} − ${d}`, HX(wp(b, s))], [HX(Q[2]), "?", "?"]]], ["p1", [[HX(Q[0]), `${n} + ${d}`, HX(`${b}^${a}`)], [HX(Q[1]), `${n} − ${d}`, HX(wp(b, s))], [HX(Q[2]), `${n} × ${d}`, HX(`${b}^${m}`)]]]], r => cmpT([["Row"], ["Indices"], ["One power"]], r));
    add("call", "Say what you think", "The same numbers, three times.", { st0:M(0), dur:500, ask:callQ(`${HX(Q[0])}, ${HX(Q[1])} and ${HX(Q[2])}. Which is worth the most?`, cw), w:[{ h:T3() }] });
    add("m1", HX(Q[0]), "Multiplied.", { st0:M(0), dur:200, ask:Object.assign(askP(`Join the rows. What is ${HX(Q[0])} as one power?`, b, a, `${n} + ${d} = ${a}.`, [[b, m, `${n} × ${d} = ${m}, but there are ${a} tiles.`], [b, s, "That is for dividing."], [b, a + 1, "Count again."]]), { ms:1200 }), stV:() => M(1, { cnt:[String(n), String(d)], tot:eqv(b, a) }), fin:() => M(1, { cnt:[String(n), String(d)], tot:eqv(b, a) }) });
    add("d1", HX(Q[1]), "Divided.", { st0:dvP(b, n, d, 1), dur:700, ask:Object.assign(askD(`Pair them up. What is ${HX(Q[1])} as one power?`, [[HX(wp(b, s)), Yes(`${n} − ${d} = ${s}.`)], [HX(`${b}^${a}`), "That is for multiplying."], [HX(`1^${s}`), `The tiles that are left are still ${b}s.`]]), { ms:1200 }), stV:() => dvP(b, n, d, 3, { tot:eqv(b, s) }), fin:() => dvP(b, n, d, 3, { tot:eqv(b, s) }) });
    add("p1", HX(Q[2]), "Copied.", { st0:st(1), dur:700, back:BA("call", CW), ask:Object.assign(askP(`Copy the row. What is ${HX(Q[2])} as one power?`, b, m, `${wN(d)} rows of ${n} make ${m}.`, [[b, a, `${n} + ${d} = ${a}. The whole row is copied.`], [b, Math.pow(n, d), `There are ${wN(d)} rows of ${n}: ${n} × ${d}.`], [b, m + 1, "Count again."]]), { ms:1200 }), stV:() => st(2, { tot:eqv(b, m) }), fin:() => st(2, { tot:eqv(b, m) }) });
    add("cmp", "Which is worth the most?", "The one with the most tiles.", { dur:200, say:() => `${HX(`${b}^${m}`)} has the most ${b}s, so ${HX(Q[2])} is worth the most: ${nS(vm)}.${vdt("call", CW, "a")}`, w:[LINE(HX(`${nS(vm)} > ${nS(va)} > ${nS(vs)}`), { ans:true })] });
    { const L = [[3, 12, 4], [5, 10, 2], [7, 8, 4], [2, 20, 5]].filter(z => z[0] !== b), [B, i, j] = L[hsh(qSig(q)) % L.length], k = hsh(qSig(q) + "k") % 3, X = [[`${B}^${i} × ${B}^${j}`, i + j, "+"], [`${B}^${i} ÷ ${B}^${j}`, i - j, "−"], [`(${B}^${i})^${j}`, i * j, "×"]][k], wy = { "+":"Add when powers are multiplied.", "−":"Subtract when powers are divided.", "×":"Multiply for a power of a power." }; add("use", "Which one is it now?", "Choose the rule, then use it.", { dur:200, ask:askP(`What is ${HX(X[0])}?`, B, X[1], `${i} ${X[2]} ${j} = ${X[1]}.`, [["+", i + j], ["−", i - j], ["×", i * j]].filter(z => z[0] !== X[2]).map(z => [B, z[1], wy[z[0]]])) }); }
    if(set.what) add("wh", "What if the second index is 1?", `${HX(`${b}^${n} × ${b}`)}, ${HX(`${b}^${n} ÷ ${b}`)} and ${HX(`(${b}^${n})^1`)}.`, { dur:200, ask:askD("Which one changes nothing?", [[HX(`(${b}^${n})^1`), Yes("one copy of the row is the row itself.")], [HX(`${b}^${n} × ${b}`), `One more ${b} is joined on: ${HX(`${b}^${n + 1}`)}.`], [HX(`${b}^${n} ÷ ${b}`), `One ${b} finds a partner: ${HX(wp(b, n - 1))}.`]]) });
    if(set.tem) add("bad", "A tempting answer", "What does the sign do to the tiles?", { dur:200, ask:askD(`${who(q)} says: “In ${HX(Q[0])} there is a multiplication sign, so multiply the indices.” What would you say?`, [["The sign multiplies the powers. The index counts the tiles.", `That’s right: ${n} tiles and ${d} more tiles make ${a}.`], [`That’s right, it is ${HX(`${b}^${m}`)}`, `${valW(b, m)}, but ${HX(Q[0])} = ${nS(va)}.`], ["There is no multiplication sign", `There is one between the two powers. But the index counts the tiles.`]]) });
  }
  /* is v a power of b? the two powers on each side of it */
  const roundP = (b, v) => { let n = 1; while(pwV(b, n + 1) <= v) n++; return [n, pwV(b, n), pwV(b, n + 1)]; };
  function cjStep(add, q, R, set){
    const { G, o, w } = q, { V, v, yes, P } = R, Q = rowOf(q), [A, C] = G, b = A[0], lab = G.map(z => eqv(z[0], z[1])), Y = yes ? W3("yes", "no") : W3("no", "yes"), prodQ = o === "×", S0 = prodQ ? LX("mu", { G, p:0 }) : LX("ad", { G, op:o, p:0 }), S1 = prodQ ? LX("mu", { G, p:0, lab }) : LX("ad", { G, op:o, p:0, lab });
    add("call", "Say what you think", "Yes or no.", { st0:S0, dur:500, ask:{ q:`Can ${HX(Q)} be written as <b>one power</b>, with a single base and a single index of 2 or more?`, opts:yes ? [["a", "Yes"], ["b", "No"]] : [["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("val", "Work it out first", "What is it worth?", { st0:S1, dur:600, ask:askV(`${G.filter(z => z[1] > 1).filter((z, i, L) => L.findIndex(y => String(y) === String(z)) === i).map(z => valW(z[0], z[1])).join(" and ")}. What is ${V.map(nS).join(` ${o} `)}?`, v, `${V.map(nS).join(` ${o} `)} = ${nS(v)}.`, o === "×" ? [[sum(V), "That is the sum. The powers are multiplied."], [v + V[0], `Check: ${V.map(nS).join(" × ")}.`], [v - V[0], `Check: ${V.map(nS).join(" × ")}.`]] : o === "+" ? [[prd(V), "That is the product. The powers are added."], [v + b, `Check: ${V.map(nS).join(" + ")}.`], [v - b, `Check: ${V.map(nS).join(" + ")}.`]] : [[V[0] + V[1], "That is the sum. One is taken from the other."], [v + b, `Check: ${V.map(nS).join(" − ")}.`], [V[0] / V[1], "That is for dividing."]]), w:[LINE(HX(`${Q} = ${V.map(nS).join(` ${o} `)}`)), ln(`= ${nS(v)}`, "val")] });
    if(w === "sb"){ const T = P[1]; add("tl", "Look at the tiles", "Are they all the same?", { st0:S0, dur:300, back:BA("call", Y), ask:Object.assign(askD("What do you see?", [[`${up1(tS(T, b))}, all multiplied`, Yes(`it is one power, ${HX(`${b}^${T}`)}.`)], ["Two different numbers", `Every tile is a ${b}.`], ["Tiles that are added", "There is a multiplication sign between the rows, so every tile is multiplied."]]), { ms:1300 }), stV:() => LX("mu", { G, p:1, cnt:G.map(z => String(z[1])), tot:`${b}^${T} = ${nS(v)}` }), fin:() => LX("mu", { G, p:1, cnt:G.map(z => String(z[1])), tot:`${b}^${T} = ${nS(v)}` }), w:[ln(`${Q} = ${b}^${T}`, "tl", { ans:true })] }); }
    if(w === "db"){ const B = C[0], J = LX("mu", { G, p:1, tot:G.map(z => wp(z[0], z[1])) }); add("tl", "Look at the tiles", "Are they all the same?", { st0:S0, dur:300, ask:Object.assign(askD("The tiles are all multiplied, so they can go in one row. What stops you from writing one base with one index?", [["The tiles aren’t all the same number", Yes(`there are ${tS(A[1], A[0])} and ${tS(C[1], B)}. An index can count only one kind.`)], ["There are too many tiles", "An index can be any size. Look at the numbers on the tiles."], ["The two indices are different", A[1] === C[1] ? "They are the same here. Look at the numbers on the tiles." : `${HX("2^3 × 2^4")} has different indices, and it can be joined. Look at the numbers on the tiles.`]]), { ms:1300 }), stV:() => J, fin:() => J });
      const [k, lo, hi] = roundP(b, v); add("ck", `Is ${nS(v)} a power of ${b}?`, "Test it.", { dur:200, back:BA("call", Y), ask:askD(`The powers of ${b} are ${powsT(b, k + 1)}, and so on. Is ${nS(v)} one of them?`, [["No", `That’s right: ${nS(v)} is between ${nS(lo)} and ${nS(hi)}. It has a ${B} in it.`], ["Yes", `${nS(v)} is between ${nS(lo)} and ${nS(hi)}. It has a ${B} in it.`]]), w:[SENT(`${HX(Q)} stays as it is.`, { gate:"ck", ans:true })] }); }
    if(w === "pl"){ const lo = Math.min(A[1], C[1]), hi = Math.max(A[1], C[1]), f = pwV(b, hi - lo) + 1, f0 = pfs(f), J = LX("ad", { G, op:o, p:1, J:[...f0, ...Array(lo).fill(b)], keep:[f0.length, 0], tot:nS(v) }), t = A[1] + C[1], [k, a1, a2] = roundP(b, v); add("tl", "Look at the sign", "Is every tile multiplied?", { st0:S0, dur:300, ask:askD(`Why can’t these ${b}s go into one long row?`, [["The two rows are added, not multiplied", Yes(`in one long row every tile would be multiplied. That would be ${HX(`${b}^${t}`)} = ${nS(pwV(b, t))}.`)], ["The indices are different", `${HX("2^3 × 2^4")} has different indices, and it can be joined. Look at the sign.`], ["The bases are different", `Both bases are ${b}. Look at the sign.`]]) });
      add("ck", `Is ${nS(v)} a power of ${b}?`, "Test it.", { dur:200, back:BA("call", Y), ask:Object.assign(askD(`The powers of ${b} are ${powsT(b, k + 1)}, and so on. Is ${nS(v)} one of them?`, [["No", `That’s right: ${nS(v)} is between ${nS(a1)} and ${nS(a2)}.`], ["Yes", `${nS(v)} is between ${nS(a1)} and ${nS(a2)}.`]]), { ms:900 }), w:[SENT(`${HX(Q)} can’t be joined. Work it out: ${nS(v)}.`, { gate:"ck", ans:true })] });
      add("pf", `What is ${nS(v)} made of?`, "Its prime factors.", { st0:J, dur:900, say:`${HX(`${nS(v)} = ${ixT(v)}`)}. ${f0.some(x => x !== b) ? `The tiles can’t be shared into equal groups, so it isn’t one power.` : ""}` }); }
    if(w === "si"){ const [x, y] = [A[0], C[0]], n = A[1], B = x * y; add("tl", "The bases are different", "But look at how many there are.", { st0:S0, dur:300, ask:Object.assign(askD(`There are ${tS(n, x)} and ${tS(n, y)}. What can you do with them?`, [[`Put each ${x} with a ${y}`, Yes(`that makes ${wN(n)} equal pairs.`)], [`Add the indices`, `Then the row would need one kind of tile.`], ["Nothing", `The same number of each means they can be paired.`]]), { ms:1300 }), stV:() => LX("mu", { G, p:2, each:"?" }), fin:() => LX("mu", { G, p:2, each:"?" }), w:[ln(`${Q} = ${Array(n).fill(`(${x} × ${y})`).join(" × ")}`, "tl")] });
      add("ea", "What is each pair worth?", `${x} × ${y}.`, { st0:LX("mu", { G, p:2, each:"?" }), dur:200, back:BA("call", Y), ask:Object.assign(askP(`Each pair is ${x} × ${y} = ${B}. So what is ${HX(Q)} as one power?`, B, n, `${tS(n, B)} multiplied.`, [[B, 2 * n, `There are ${n} pairs, so there are ${tS(n, B)}.`], [x + y, n, `${x} and ${y} are multiplied, not added.`]]), { ms:700 }), stV:() => LX("mu", { G, p:2, tot:`${B}^${n} = ${nS(v)}` }), fin:() => LX("mu", { G, p:2, tot:`${B}^${n} = ${nS(v)}` }), w:[ln(`${Q} = ${B}^${n}`, "ea", { ans:true })] }); }
    if(w === "eq"){ const n = A[1], c = G.length, J = LX("ad", { G, op:o, p:1, J:Array(n + 1).fill(b), keep:[1, 0], tot:`${b}^${n + 1} = ${nS(v)}` }); add("tl", "How many lots?", "They are all the same.", { st0:S0, dur:300, ask:askD(`${HX(Q)} is ${wN(c)} equal amounts, added. How else can you write it?`, [[HX(`${c} × ${wp(b, n)}`), Yes(`${wN(c)} lots of ${HX(wp(b, n))}.`)], [HX(`${b}^${n * c}`), `That is for ${wN(c)} rows that are multiplied.`], b === c ? [HX(`${c} + ${wp(b, n)}`), `That is only ${c} more. There are ${wN(c)} lots.`] : [HX(`${b * c}^${n}`), n === 1 ? `Try it: ${nS(pwV(b * c, n))}.` : `${HX(`${b * c}^${n}`)} = ${nS(pwV(b * c, n))}, not ${nS(v)}.`]].filter(z => !(n === 1 && z[0] === HX(`${b * c}^${n}`)) && !(n * c === n + 1 && z[0] === HX(`${b}^${n * c}`)))), w:[ln(`${Q} = ${c} × ${wp(b, n)}`, "tl")] });
      add("jn", "Now it is a product", `The ${c} in front joins the row.`, { st0:S0, dur:200, back:BA("call", Y), ask:Object.assign(askP(`So what is ${HX(`${c} × ${wp(b, n)}`)} as one power?`, b, n + 1, `one more ${b} in the row: ${n} + 1 = ${n + 1}.`, [[b, 2 * n, `That is ${HX(`${wp(b, n)} × ${wp(b, n)}`)}.`], [b * b, n, `The index belongs only to the ${b} it is on.`], [b, n + 2, "Only one more tile is joined on."]]), { ms:1300 }), stV:() => J, fin:() => J, w:[ln(`= ${b}^${n + 1}`, "jn", { ans:true })] }); }
    if(w === "mi"){ const n = C[1], half = LX("ad", { G:[[b, n], [b, n]], op:"−", p:0, lab:[wp(b, n), wp(b, n)] }); add("tl", "How many lots?", `Compare ${HX(wp(b, A[1]))} with ${HX(wp(b, n))}.`, { st0:S1, dur:300, ask:askD(`How many lots of ${HX(wp(b, n))} are in ${HX(wp(b, A[1]))}?`, [["2", Yes(`${HX(`${b}^${A[1]} = 2 × ${wp(b, n)}`)}: ${nS(V[0])} is twice ${nS(V[1])}.`)], ["1", `${nS(V[0])} is more than ${nS(V[1])}.`], [String(A[1]), `${nS(V[1])} × ${A[1]} = ${nS(V[1] * A[1])}, not ${nS(V[0])}.`]]), w:[ln(`${b}^${A[1]} = 2 × ${wp(b, n)}`, "tl")] });
      add("jn", "Take one lot away", "Two lots, less one.", { dur:200, back:BA("call", Y), ask:Object.assign(askP(`Two lots of ${HX(wp(b, n))}, take away one lot. What is left?`, b, n, `one lot of ${HX(wp(b, n))}, and that is ${nS(v)}.`, [[b, 1, `${A[1]} − ${n} = 1 would be for dividing: ${nS(V[0])} ÷ ${nS(V[1])} = 2.`], [b, A[1], "One lot has been taken away."], [b, 0, "One lot is still there."]]), { ms:900 }), stV:() => LX("mu", { G:[C], p:1, tot:eqv(b, n) }), fin:() => LX("mu", { G:[C], p:1, tot:eqv(b, n) }), w:[ln(`${Q} = ${wp(b, n)}`, "jn", { ans:true })] }); }
    { const U = { sb:[["5^4 × 5^2", "5^6"], ["5^4 × 3^3", "The tiles aren’t all the same."], ["5^4 + 5^2", "The rows are added, not multiplied."]], db:[["3^5 × 3^2", "3^7"], ["3^5 × 2^3", "The tiles aren’t all the same."], ["3^5 + 3^2", "The rows are added, not multiplied."]], pl:[["7^2 × 7^3", "7^5"], ["7^2 + 7^3", "The rows are added, not multiplied."], ["7^2 × 5^3", "The tiles aren’t all the same, and they can’t be paired."]], si:[["3^4 × 7^4", "21^4"], ["3^4 × 7^3", "There aren’t the same number of each, so one 3 has no partner."], ["3^4 + 7^4", "The rows are added, not multiplied."]], eq:[["2^9 + 2^9", "2^10"], ["2^9 + 2^8", "They aren’t equal lots, so they don’t make 2 lots of one power."], ["5^3 + 5^3", "That is 2 × 5^3, and 2 isn’t a 5."]], mi:[["2^9 − 2^8", "2^8"], ["2^9 − 2^6", "That is 512 − 64 = 448, and 448 = 2^6 × 7."], ["3^5 − 3^4", "That is 2 × 3^4, and 2 isn’t a 3."]] }[w]; add("use", "Which one can you join?", "Look at the bases, the indices and the sign.", { dur:200, ask:askD("Which of these can be written as one power?", [[HX(U[0][0]), Yes(`it is ${HX(U[0][1].replace(/\^(\d\d)/, "^{$1}"))}.`)], ...U.slice(1).map(z => [HX(z[0]), z[1].replace(/(\d+\^\d+)/g, m => HX(m))])]) }); }
    if(set.what){ const Z = { sb:["What if the sign changes?", `${HX(`${wp(b, A[1])} + ${wp(b, C[1])}`)}: can it be joined?`, [["No", `That’s right: ${nS(V[0])} + ${nS(V[1])} = ${nS(sum(V))}${A[1] === C[1] ? `, two lots of ${nS(V[0])}, and 2 isn’t a ${b}` : ", and the rows aren’t multiplied"}.`], ["Yes", `${nS(V[0])} + ${nS(V[1])} = ${nS(sum(V))}${A[1] === C[1] ? `, two lots of ${nS(V[0])}, and 2 isn’t a ${b}` : ", and the rows aren’t multiplied"}.`]]], db:["What if you only want it shorter?", `Which of these is ${HX(`${wp(A[0], A[1])} × ${wp(C[0], C[1])} × ${A[0]}`)}?`, [[HX(`${A[0]}^${A[1] + 1} × ${wp(C[0], C[1])}`), Yes(`join the ${A[0]}s, and leave the ${C[0]}${C[1] > 1 ? "s" : ""} beside them.`)], [HX(`${A[0]}^${A[1]} × ${C[0]}^${C[1] + 1}`), `The new tile is a ${A[0]}, not a ${C[0]}.`], [HX(`${A[0] * C[0]}^${A[1] + C[1] + 1}`), "The tiles aren’t all the same."]]], pl:["What if it is multiplied?", `What is ${HX(`${wp(b, A[1])} × ${wp(b, C[1])}`)}?`, [[HX(`${b}^${A[1] + C[1]}`), Yes("now every tile is multiplied, so the rows join.")], [nS(v), "That is the sum."], ["It can’t be joined", "It can: every tile is multiplied, and they are all the same."]]], si:["Go back the other way", `Which of these is ${HX("6^5")}?`, [[HX("2^5 × 3^5"), Yes("each 6 is a 2 and a 3.")], [HX("2^5 + 3^5"), "Each 6 is 2 × 3, so they are multiplied."], [HX("3^5 × 3^5"), `3 + 3 is 6, but 3 × 3 is 9. That is ${HX("9^5")}.`]]], eq:["How many are needed?", `How many lots of ${HX("5^3")} must be added to make ${HX("5^4")}?`, [["5", Yes(`${HX("5 × 5^3 = 5^4")}.`)], ["2", `Two lots is ${HX("2 × 5^3")}, and 2 isn’t a 5.`], ["4", `${HX("5^4")} has one more 5 than ${HX("5^3")}, so it is five lots.`]]], mi:["Does it work with 3s?", `What is ${HX("3^3 − 3^2")}?`, [["18", Yes(`27 − 9 = 18, which is two lots of ${HX("3^2")}. 18 isn’t a power of 3.`)], [HX("3^2"), `${HX("3^3")} is three lots of ${HX("3^2")}. Take one away and two are left.`], ["3", "That is 27 ÷ 9."]]] }[w]; add("wh", Z[0], "One more thing.", { dur:200, ask:askD(Z[1], Z[2]) }); }
    if(set.tem){ const t = A[1] + C[1], Z = { sb:[`${b * b}^${t}`, "The bases were multiplied", `the tiles are all ${b}s`, "The indices were added", "That part is right. Look at the base."], db:[`${A[0] * C[0]}^${t}`, "The tiles were counted as if they were all the same", `${HX(`${A[0] * C[0]}^${t}`)} is ${nS(pwV(A[0] * C[0], t))}, not ${nS(v)}`, "It should be a sum", "It is a product. But the tiles aren’t all the same."], pl:[`${b}^${t}`, "The rows were joined, but they are added", `${HX(`${b}^${t}`)} is ${nS(pwV(b, t))}, not ${nS(v)}`, "The base should be " + 2 * b, `${HX(`${2 * b}^${t}`)} is even larger. Look at the sign.`], si:[`${A[0] * C[0]}^${2 * A[1]}`, "The pairs were counted twice", `there are ${A[1]} pairs, not ${2 * A[1]}`, `The base should be ${A[0] + C[0]}`, "The base is right. Look at how many pairs there are."], eq:[`${b}^${A[1] * G.length}`, "The rows were joined, but they are added", `${HX(`${b}^${A[1] * G.length}`)} is ${nS(pwV(b, A[1] * G.length))}, not ${nS(v)}`, "Nothing can be done with it", `Something can: it is ${wN(G.length)} lots of ${HX(wp(b, A[1]))}.`], mi:[`${b}^${A[1] - C[1]}`, "That is for dividing, and these are subtracted", `${nS(V[0])} − ${nS(V[1])} = ${nS(v)}`, `${A[1]} − ${C[1]} isn’t ${A[1] - C[1]}`, "It is. But these powers are subtracted, not divided."] }[w], same = Z[0].split("^"); if(Math.abs(pwV(+same[0], +same[1]) - v) > .5) add("bad", "A tempting answer", "Work it out and see.", { dur:200, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(+same[1] === 1 ? same[0] : Z[0])}.” What went wrong?`, [[Z[1], `That’s right: ${Z[2]}.`], [Z[3], Z[4]], ["Nothing", +same[1] === 1 ? `It is worth ${nS(v)}, not ${same[0]}.` : `It is worth ${nS(v)}, and ${HX(Z[0])} is ${nS(pwV(+same[0], +same[1]))}.`]].filter((z, i) => i !== 2 || +same[1] !== 1 || +same[0] !== v)) }); }
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const q = S.q, { b, n, d, c, e } = q; switch(q.k){
    case "mu": return LX("mu", { G:n.map(i => [b, i]), p:0 }); case "ms": return LX("mu", { G:[[b, q.a]], need:q.t, nl:`${b}^${q.t}` }); case "cb": return LX("mu", { G:[[pwV(b, e), 1], [b, n]], p:0 });
    case "dv": return dvP(b, n, d, 0); case "dz": return dvP(b, n, n, 0); case "dx": return LX("dv", { N:n.map(i => [b, i]), D:[[b, d]], p:0 }); case "dm": return q.w === "t" ? LX("dv", { N:[], D:[[b, d]], p:0, nq:1, lb:wp(b, d) }) : LX("dv", { N:[[b, n]], D:[], p:0, dq:1, lt:wp(b, n) }); case "dc": return LX("dv", { N:[[pwV(b, e), n]], D:[[b, d]], p:0 });
    case "pp": case "px": return pwP(b, n, c, 0, { lab:`${b}^${n}` }); case "pc": return LX("mu", { G:[[b, n], [b, c]], p:0 }); case "pm": return LX("mu", { G:[[b, n * c]], p:0, lab:[`${b}^${n * c}`] }); case "pn": return LX("pw", { b:pwV(b, e), n:1, c, p:1, lab:"" });
    case "wl": return LX("mu", { G:[[b, n], [b, d]], p:0 }); default: return q.o === "×" ? LX("mu", { G:q.G, p:0 }) : LX("ad", { G:q.G, op:q.o, p:0 }); } };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { lw:lwS };
  const same = (A, B) => A.k === B.k && (A.k !== "dv" || !(A.nq || A.dq) === !(B.nq || B.dq));
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* nothing is dragged in this tool */
  const hnd = () => null, handDown = () => false, handMove = () => {}, handUp = () => {}, handOver = () => "", moved = () => { REST.clear(); topSig = ""; };
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const Q = HX(rowOf(q)), k = q.k; if(k === "wl") return `${Q}, ${HX(`${q.b}^${q.n} ÷ ${q.b}^${q.d}`)} and ${HX(`(${q.b}^${q.n})^${q.d}`)}. ${sQ("What happens to the indices?")}`; if(k === "pc") return `${Q} and ${HX(`(${q.b}^${q.n})^${q.c}`)}. ${sQ("Are they the same?")}`;
    return `${Q}. ${sQ({ ms:"What is the missing index?", dm:"What is the missing index?", pm:"What is the missing index?", cb:`Can it be one power of ${q.b}?`, dc:`What is it as a power of ${q.b}?`, pn:`What is it as a power of ${q.b}?`, cj:"Can it be written as one power?", dz:"What is it worth?" }[k] || "What is it as a single power?")}`;
  }
  function cardParts(){
    const q = S.q, R = S.R, k = q.k, T = { mu:["Work it out, then look again", "No rule yet. Find one that is always true."], ms:["One index is missing", "How long must the row be?"], cb:["Two different bases", "Can one of them be cut up?"], dv:["Work it out, then look again", "No rule yet. Find one that is always true."], dz:["The same on top and underneath", "Work it out first."], dx:["Multiply, then divide", "Which tiles have a partner?"], dm:["One index is missing", "Some tiles have partners, and some are left."], dc:["Two different bases", "The tiles must match before they can make pairs."],
      pp:["A power of a power", "Work out the brackets first."], pc:["Inside, or outside?", "The same numbers, in two different places."], pm:["One index is missing", "Share the tiles between the rows."], px:["Two rules in one row", "Start with the brackets."], pn:["Change the base", "What is each tile made of?"], wl:["The same numbers, three times", "Watch the tiles each time."], cj:["Yes, or no?", "Say what you think, then test it."] }[k];
    const h = qLine(q, R), m = h.match(/^(.*?)(\.?) (<b class="stQ">.*<\/b>)$/), big = /^<span class="nw eqn">/.test(m[1]) && m[1].replace(/<[^>]+>/g, "").length < 26 && !/ and /.test(m[1]); return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigE">${m[1]}</div><div class="prb">${m[3]}</div>` : `<div class="prb">${h}</div>`, fig:cardFig(440, 150, 10.5), note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const BS = [2, 3, 4, 5, 6, 7, 8, 9, 10], OPJ = ["×", "+", "−"], MXT = () => G.wide ? 14 : 12;
  function firstLive(){
    const q = S.q, t = q.tab, b = q.b || 2, F = { 1:() => q.k === "mu" ? [b, q.n[0], Math.min(8, sum(q.n.slice(1)))] : q.k === "ms" ? [b, q.a, q.t - q.a] : [b, q.e, q.n], 2:() => q.k === "dx" ? [b, sum(q.n), q.d] : q.k === "dc" ? [b, q.e * q.n, q.d] : q.k === "dz" ? [b, q.n, q.n] : [b, q.n, q.d], 3:() => q.k === "pn" ? [b, q.e, q.c] : [b, q.n, q.c] };
    if(t === 4){ const Gq = q.k === "cj" ? q.G : [[q.b, q.n], [q.b, q.d]]; return { b:Gq[0][0], n:clamp(Gq[0][1], 1, 6), B:Gq[1][0], N:clamp(Gq[1][1], 1, 6), o:q.k === "cj" ? q.o : "×", ch:null }; } const [x, n, d] = F[t](); return { b:x, n, d, p:t === 3 ? 2 : t === 2 ? 1 : 1, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  /* a whole number as one power, with an index of 2 or more: the smallest base, or null */
  function onePow(v){ if(v < 4) return null; for(let e = Math.floor(Math.log2(v) + 1e-9); e >= 2; e--){ const b = Math.round(Math.pow(v, 1 / e)); if(b > 1 && pwV(b, e) === v) return [b, e]; } return null; }
  const valL = L => { const a = pwV(L.b, L.n), c = pwV(L.B, L.N); return L.o === "×" ? a * c : L.o === "+" ? a + c : a - c; };
  function liveSt(L){
    const t = S.set.tab, { b, n, d, p } = L; if(t === 1) return LX("mu", { G:[[b, n], [b, d]], p, cnt:p ? [String(n), String(d)] : null, lab:p ? null : [wp(b, n), wp(b, d)], tot:p ? `${b}^${n + d}` : null }); if(t === 2) return dvP(b, n, d, p, p === 3 ? { tot:n === d ? `${b}^0 = 1` : wp(b, n - d) } : {});
    if(t === 3) return pwP(b, n, d, p, { lab:wp(b, n), tot:p === 2 ? `${b}^${n * d}` : null }); const Gq = [[L.b, L.n], [L.B, L.N]], ab = Gq.map(z => eqv(z[0], z[1])); return L.o === "×" ? LX("mu", { G:Gq, p:0, lab:ab }) : LX("ad", { G:Gq, op:L.o, p:0, lab:ab });
  }
  const rowL = L => { const t = S.set.tab; return t === 1 ? `${wp(L.b, L.n)} × ${wp(L.b, L.d)}` : t === 2 ? `${wp(L.b, L.n)} ÷ ${wp(L.b, L.d)}` : t === 3 ? `(${L.b}^${L.n})^${L.d}` : `${wp(L.b, L.n)} ${L.o} ${wp(L.B, L.N)}`; };
  function liveStory(){ const L = needLive(), t = S.set.tab; return `${HX(rowL(L))}. ${sQ(["How many tiles are in the row?", "How many are left?", "How many tiles are there?", "Is it one power?"][t - 1])}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const eqL = (l, v) => v > 9999999999 ? `${HX(l)} is a very large number` : HX(`${l} = ${nS(v)}`);
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)), { b, n, d } = L, mx = MXT(); let h = "";
    if(t === 1) h = `${seg2("p", [[0, "Apart"], [1, "Joined"]], L.p)}${stepr("b", "Base", nS(b), b <= 2, b >= 10)}${stepr("n", "First index", String(n), n <= 1, n + d >= mx)}${stepr("d", "Second index", String(d), d <= 1, n + d >= mx)}${vsay(eqL(`${nS(pwV(b, n))} × ${nS(pwV(b, d))}`, pwV(b, n + d)), "ask")}${vsay(eqL(`${b}^${n + d}`, pwV(b, n + d)), "good")}`;
    else if(t === 2) h = `${seg2("p", [[1, "Pairs"], [2, "Each is 1"], [3, "What is left"]], L.p)}${stepr("b", "Base", nS(b), b <= 2, b >= 10)}${stepr("n", "On top", String(n), n <= d, n >= Math.min(mx, 10))}${stepr("d", "Underneath", String(d), d <= 1, d >= n)}${vsay(HX(`${nS(pwV(b, n))} ÷ ${nS(pwV(b, d))} = ${nS(pwV(b, n - d))}`), "ask")}${vsay(HX(`${b}^${n - d} = ${nS(pwV(b, n - d))}`), "good")}`;
    else if(t === 3) h = `${seg2("p", [[1, "Copies"], [2, "Count them"]], L.p)}${stepr("b", "Base", nS(b), b <= 2, b >= 10)}${stepr("n", "In each row", String(n), n <= 1, n >= 6 || (n + 1) * d > 20)}${stepr("d", "Copies", String(d), d <= 1, d >= 5 || n * (d + 1) > 20)}${vsay(eqL(`${nS(pwV(b, n))}^${d}`, pwV(b, n * d)), "ask")}${vsay(eqL(`${b}^${n * d}`, pwV(b, n * d)), "good")}`;
    else { const v = valL(L), P = onePow(v); h = `<div class="rnd">${stepr("b", "Base", nS(L.b), L.b <= 2, L.b >= 10)}${stepr("n", "Index", String(L.n), L.n <= 1, L.n >= 6)}</div><div class="opR"><span>Sign</span><button type="button" class="ovChip opB" data-act="o" data-v="1" aria-label="Change the sign">${L.o}</button></div><div class="rnd">${stepr("B", "Base", nS(L.B), L.B <= 2, L.B >= 10)}${stepr("N", "Index", String(L.N), L.N <= 1, L.N >= 6)}</div>${v < 0 ? vsay("The second power is larger, so the answer is negative.", "") : vsay(HX(`${nS(pwV(L.b, L.n))} ${L.o} ${nS(pwV(L.B, L.N))} = ${nS(v)}`), "ask") + (v === 0 ? vsay("Nothing is left, and 0 isn’t a power of these bases.", "") : v === 1 ? vsay("It is 1.", "") : P ? vsay(`One power: ${HX(`${nS(v)} = ${P[0]}^${P[1]}`)}`, "good") : vsay(`${nS(v)} = ${HX(ixT(v))}. No single base has an index of 2 or more.`, ""))}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do */
  const CH = {
    1:[() => { const [b, T] = pick([[2, 9], [3, 6], [5, 7], [10, 8], [7, 5], [2, 11]]); return { h:`Make ${HX(`${b}^${T}`)} from two powers.`, chk:L => L.b === b && L.n + L.d === T }; }, () => { const v = pick([64, 81, 128, 243, 1000, 256, 625, 100000]); return { h:`Make <b>${nS(v)}</b> from two powers with the same base.`, chk:L => pwV(L.b, L.n + L.d) === v }; }, () => ({ h:`Make <b>64</b> with a base that isn’t 2.`, chk:L => L.b !== 2 && pwV(L.b, L.n + L.d) === 64 }), () => { const k = pick([1000, 5000, 100000]); return { h:`Use base <b>3</b>. Find the smallest answer that is more than <b>${nS(k)}</b>.`, chk:L => L.b === 3 && pwV(3, L.n + L.d) > k && pwV(3, L.n + L.d - 1) <= k }; }, () => { const T = pick([6, 8, 10]); return { h:`Make ${HX(`2^${T}`)} from two powers that are <b>the same</b>.`, chk:L => L.b === 2 && L.n === L.d && 2 * L.n === T }; }, () => ({ h:`Find two powers with indices that <b>multiply</b> to 12, and make ${HX("5^7")}.`, chk:L => L.b === 5 && L.n + L.d === 7 && L.n * L.d === 12 })],
    2:[() => ({ h:"Make the answer exactly <b>1</b>, and show what is left.", chk:L => L.n === L.d && L.p === 3 }), () => { const [b, r] = pick([[2, 4], [3, 3], [5, 2], [10, 3], [2, 5]]); return { h:`Make <b>${nS(pwV(b, r))}</b> by dividing powers of ${b}, with more than one tile underneath.`, chk:L => L.b === b && L.n - L.d === r && L.d > 1 }; }, () => { const b = pick([2, 3, 7, 10]); return { h:`Use base <b>${b}</b>, and leave just <b>one</b> tile on top.`, chk:L => L.b === b && L.n - L.d === 1 && L.d > 0 }; }, () => ({ h:`Make ${HX("2^3")} with as <b>many</b> pairs as you can.`, chk:L => L.b === 2 && L.n - L.d === 3 && L.n >= Math.min(MXT(), 10) }), () => ({ h:"Make <b>16</b> with a base that isn’t 2.", chk:L => L.b !== 2 && pwV(L.b, L.n - L.d) === 16 }), () => { const k = pick([50, 90, 200]); return { h:`Divide so that the answer is between <b>${k}</b> and <b>${k * 3}</b>.`, chk:L => { const v = pwV(L.b, L.n - L.d); return v > k && v < 3 * k; } }; }],
    3:[() => { const T = pick([12, 8, 6]); return { h:`Make ${HX(`2^${T}`)} with <b>more than two</b> copies.`, chk:L => L.b === 2 && L.d > 2 && L.n * L.d === T }; }, () => { const T = pick([12, 10, 6]); return { h:`Make ${HX(`3^${T}`)} with exactly <b>two</b> copies.`, chk:L => L.b === 3 && L.d === 2 && L.n * 2 === T }; }, () => ({ h:"Make <b>1,000,000</b> from copies of a power of 10.".replace("1,000,000", nS(1000000)), chk:L => L.b === 10 && L.n * L.d === 6 && L.d > 1 }), () => ({ h:"Make <b>64</b> with three copies.", chk:L => L.d === 3 && pwV(L.b, L.n * 3) === 64 }), () => ({ h:"Make <b>256</b> with a base that isn’t 2.", chk:L => L.b !== 2 && pwV(L.b, L.n * L.d) === 256 && L.d > 1 }), () => ({ h:"Find a power of a power where <b>adding</b> the indices gives the same number.", chk:L => L.n > 1 && L.n + L.d === L.n * L.d })],
    4:[() => ({ h:"<b>Add</b> two powers that make one power.", chk:L => L.o === "+" && !!onePow(valL(L)) }), () => ({ h:"<b>Subtract</b> two powers that make one power.", chk:L => L.o === "−" && valL(L) > 1 && !!onePow(valL(L)) }), () => ({ h:"Use two <b>different bases</b>, multiply, and make one power.", chk:L => L.o === "×" && L.b !== L.B && L.n > 1 && L.N > 1 && !!onePow(valL(L)) }), () => ({ h:"Use two <b>different bases</b> and the <b>same index</b>, and multiply.", chk:L => L.o === "×" && L.b !== L.B && L.n === L.N && L.n > 1 }), () => ({ h:"Multiply two powers that <b>can’t</b> be made into one power.", chk:L => L.o === "×" && !onePow(valL(L)) }), () => ({ h:`Make ${HX("6^2")} from a 2 and a 3 with indices.`, chk:L => L.o === "×" && valL(L) === 36 && L.b + L.B === 5 })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L), mx = MXT(); REST.clear(); S.lm = null; let ms = 500;
    if(act === "chal") L.ch = newChal(L); else if(act === "p"){ L.p = +v; ms = 1100; } else if(act === "o"){ L.o = OPJ[(OPJ.indexOf(L.o) + 1) % 3]; } else if(act === "b" || act === "B") L[act] = clamp(L[act] + +v, 2, 10);
    else if(act === "n" || act === "d" || act === "N"){ const w = Object.assign({}, L, { [act]:L[act] + +v }), ok = w.n >= 1 && (t === 4 ? w.n <= 6 && w.N >= 1 && w.N <= 6 : w.d >= 1 && (t === 1 ? w.n + w.d <= mx : t === 2 ? w.d <= w.n && w.n <= Math.min(mx, 10) : w.n <= 6 && w.d <= 5 && w.n * w.d <= 20)); if(ok) L[act] = w[act]; }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0){ st = Object.assign({}, f0(s.st0)); }
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BA(){ return BA; },
      get BS(){ return BS; },
      get CB(){ return CB; },
      get CBX(){ return CBX; },
      get CB_(){ return CB_; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CJ_(){ return CJ_; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CUT(){ return CUT; },
      get DC_(){ return DC_; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DV_(){ return DV_; },
      get DX(){ return DX; },
      get DX_(){ return DX_; },
      get DY(){ return DY; },
      get DZ_(){ return DZ_; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GAPO(){ return GAPO; },
      get GR(){ return GR; },
      get H(){ return H; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HX(){ return HX; },
      get Hin(){ return Hin; },
      get IDX(){ return IDX; },
      get KDC(){ return KDC; },
      get LASTR(){ return LASTR; },
      get LAYC(){ return LAYC; },
      get LDC(){ return LDC; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get LWG(){ return LWG; },
      get LX(){ return LX; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MS_(){ return MS_; },
      get MU1_(){ return MU1_; },
      get MU2_(){ return MU2_; },
      get MXT(){ return MXT; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPJ(){ return OPJ; },
      get ORD(){ return ORD; },
      get ORL(){ return ORL; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PCO(){ return PCO; },
      get PC_(){ return PC_; },
      get PKC(){ return PKC; },
      get PLN(){ return PLN; },
      get PLW(){ return PLW; },
      get PM_(){ return PM_; },
      get PN(){ return PN; },
      get PN_(){ return PN_; },
      get PP_(){ return PP_; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWK(){ return PWK; },
      get PX_(){ return PX_; },
      get Q3(){ return Q3; },
      get RAD(){ return RAD; },
      get RADk(){ return RADk; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RNG(){ return RNG; },
      get RTC(){ return RTC; },
      get RULE(){ return RULE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SZB(){ return SZB; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TB(){ return TB; },
      get TENS(){ return TENS; },
      get TL(){ return TL; },
      get TR(){ return TR; },
      get TTC(){ return TTC; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VI(){ return VI; },
      get W3(){ return W3; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get WL_(){ return WL_; },
      get XID(){ return XID; },
      get Yes(){ return Yes; },
      get abL(){ return abL; },
      get abS(){ return abS; },
      get absR(){ return absR; },
      get addC(){ return addC; },
      get allT(){ return allT; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askP(){ return askP; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get atomV(){ return atomV; },
      get barP(){ return barP; },
      get big(){ return big; },
      get blend(){ return blend; },
      get blkO(){ return blkO; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get braceP(){ return braceP; },
      get bsL(){ return bsL; },
      get bsS(){ return bsS; },
      get buildSteps(){ return buildSteps; },
      get callP(){ return callP; },
      get callQ(){ return callQ; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capC(){ return capC; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cbS(){ return cbS; },
      get cbStep(){ return cbStep; },
      get cgL(){ return cgL; },
      get cgS(){ return cgS; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirIn(){ return cirIn; },
      get cjStep(){ return cjStep; },
      get cjq(){ return cjq; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colR(){ return colR; },
      get copO(){ return copO; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutB(){ return cutB; },
      get cutD(){ return cutD; },
      get cvS(){ return cvS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get dcStep(){ return dcStep; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get depT(){ return depT; },
      get derive(){ return derive; },
      get dgS(){ return dgS; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get dmStep(){ return dmStep; },
      get doneS(){ return doneS; },
      get dotF(){ return dotF; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dvP(){ return dvP; },
      get dvS(){ return dvS; },
      get dvStep(){ return dvStep; },
      get dxStep(){ return dxStep; },
      get dynText(){ return dynText; },
      get dzStep(){ return dzStep; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqL(){ return eqL; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqv(){ return eqv; },
      get esc(){ return esc; },
      get exDo(){ return exDo; },
      get exF(){ return exF; },
      get exH(){ return exH; },
      get exLay(){ return exLay; },
      get exNext(){ return exNext; },
      get exS(){ return exS; },
      get exT(){ return exT; },
      get exV(){ return exV; },
      get exact(){ return exact; },
      get expo(){ return expo; },
      get exprS(){ return exprS; },
      get extC(){ return extC; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get facsN(){ return facsN; },
      get finS(){ return finS; },
      get findX(){ return findX; },
      get firstLive(){ return firstLive; },
      get fitLw(){ return fitLw; },
      get fitS(){ return fitS; },
      get flR(){ return flR; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gcBox(){ return gcBox; },
      get gcS(){ return gcS; },
      get gcd(){ return gcd; },
      get gdS(){ return gdS; },
      get ghoB(){ return ghoB; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get grpT(){ return grpT; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hnd(){ return hnd; },
      get hsh(){ return hsh; },
      get hxI(){ return hxI; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isAre(){ return isAre; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP(){ return isP; },
      get isS(){ return isS; },
      get ixE(){ return ixE; },
      get ixT(){ return ixT; },
      get kidC(){ return kidC; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layC(){ return layC; },
      get layDv(){ return layDv; },
      get layLr(){ return layLr; },
      get layLw(){ return layLw; },
      get layPf(){ return layPf; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leavesT(){ return leavesT; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lfC(){ return lfC; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get listB(){ return listB; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get ln(){ return ln; },
      get lnS(){ return lnS; },
      get loW(){ return loW; },
      get lone(){ return lone; },
      get looseP(){ return looseP; },
      get lrS(){ return lrS; },
      get lw(){ return lw; },
      get lwS(){ return lwS; },
      get lwT(){ return lwT; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mini(){ return mini; },
      get miniC(){ return miniC; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkT(){ return mkT; },
      get money(){ return money; },
      get moved(){ return moved; },
      get msStep(){ return msStep; },
      get mtT(){ return mtT; },
      get muStep(){ return muStep; },
      get mxH(){ return mxH; },
      get n6(){ return n6; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nodS(){ return nodS; },
      get numO(){ return numO; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneC(){ return oneC; },
      get onePow(){ return onePow; },
      get oneSq(){ return oneSq; },
      get oneText(){ return oneText; },
      get opF(){ return opF; },
      get opW(){ return opW; },
      get opsX(){ return opsX; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get packC(){ return packC; },
      get padB(){ return padB; },
      get pairA(){ return pairA; },
      get pairsN(){ return pairsN; },
      get panW(){ return panW; },
      get parO(){ return parO; },
      get parW(){ return parW; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcO(){ return pcO; },
      get pcStep(){ return pcStep; },
      get pctT(){ return pctT; },
      get pfS(){ return pfS; },
      get pfs(){ return pfs; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pieO(){ return pieO; },
      get pillS(){ return pillS; },
      get pkBox(){ return pkBox; },
      get pkL(){ return pkL; },
      get pkS(){ return pkS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plc(){ return plc; },
      get plotAt(){ return plotAt; },
      get pmStep(){ return pmStep; },
      get pnStep(){ return pnStep; },
      get powW(){ return powW; },
      get powsT(){ return powsT; },
      get ppStep(){ return ppStep; },
      get prT(){ return prT; },
      get preS(){ return preS; },
      get prodE(){ return prodE; },
      get pvS(){ return pvS; },
      get pwH(){ return pwH; },
      get pwL(){ return pwL; },
      get pwP(){ return pwP; },
      get pwV(){ return pwV; },
      get pxStep(){ return pxStep; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get radP(){ return radP; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get roundP(){ return roundP; },
      get rowL(){ return rowL; },
      get rowOf(){ return rowOf; },
      get rowW(){ return rowW; },
      get rowsP(){ return rowsP; },
      get rsF(){ return rsF; },
      get rsP(){ return rsP; },
      get rsS(){ return rsS; },
      get rtV(){ return rtV; },
      get rtW(){ return rtW; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get showStory(){ return showStory; },
      get shpC(){ return shpC; },
      get shpO(){ return shpO; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get shutB(){ return shutB; },
      get sideX(){ return sideX; },
      get signed(){ return signed; },
      get sizO(){ return sizO; },
      get small(){ return small; },
      get spanO(){ return spanO; },
      get sqA(){ return sqA; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqS(){ return sqS; },
      get stR(){ return stR; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swapC(){ return swapC; },
      get tS(){ return tS; },
      get tabX(){ return tabX; },
      get tierO(){ return tierO; },
      get tile(){ return tile; },
      get tileIds(){ return tileIds; },
      get tileS(){ return tileS; },
      get tiles(){ return tiles; },
      get tilesO(){ return tilesO; },
      get timesS(){ return timesS; },
      get tipOf(){ return tipOf; },
      get tkS(){ return tkS; },
      get tkW(){ return tkW; },
      get tl1(){ return tl1; },
      get tmW(){ return tmW; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get ttF(){ return ttF; },
      get ttS(){ return ttS; },
      get ttW(){ return ttW; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unB(){ return unB; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get valL(){ return valL; },
      get valW(){ return valW; },
      get vdt(){ return vdt; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wX(){ return wX; },
      get wake(){ return wake; },
      get who(){ return who; },
      get wholeS(){ return wholeS; },
      get wlStep(){ return wlStep; },
      get wp(){ return wp; },
      get zmE(){ return zmE; },
      get zmG(){ return zmG; },
      get zmR(){ return zmR; },
      get zmS(){ return zmS; }
  };
})(HOOK);
ENG.pl = (function(HOOK){
  "use strict";
  /* ================= relate/util.js: small helpers (shared by the Linear and Non-linear series) ================= */
  const $ = id => HOOK.$(id);
  const reduceMotion = !!(typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "\u2212";
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mixV = (a, b, e) => typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places (dp to allow more); a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x, dp){
    dp = dp == null ? 2 : dp;
    const r = Math.round(x * Math.pow(10, dp)) / Math.pow(10, dp);
    let t = isInt(r) ? String(Math.round(r)) : String(+r.toFixed(dp));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  }
  /* money: cents only when there are cents, commas in the thousands (as in Income Tax) */
  function money(v){
    const a = Math.round(Math.abs(v) * 100) / 100, c = isInt(a) ? String(Math.round(a)) : a.toFixed(2);
    const [ip, d] = c.split(".");
    return (v < 0 && a > 0 ? MINUS : "") + "$" + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d ? "." + d : "");
  }
  const signed = (v, dp) => (v > 0 ? "+" : v < 0 ? MINUS : "+") + vs(Math.abs(v), dp);
  /* maths as HTML; a measurement or an equals sign never breaks across lines */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const NB = s => String(s).replace(/ ([=≈×÷]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km|mL|L|kJ|kWh|g|kg|MB|mm|°C|km\/h|m\/s|min|h|s|c|V|A|Ω)(?![A-Za-z])/g, "$1\u00a0$2");
  const SENT = (t, o) => Object.assign({ sent:typeof t === "function" ? t : NB(t) }, o || {});
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const listAnd = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];


  /* ================= relate/bits.js: fractions, points and the small things on a card (shared by the Linear and Non-linear series) =================
     After util.js; used with stage.js (S, G, chip, NB). S.set.form = "dec" writes gradients as decimals.
       rat(a, b) → { n, d, v } in lowest terms (v NaN when b is 0) · ratH as HTML, ratT on the board or in a sentence (¾, 1½), absR its size · FR(a, b) a stacked fraction · RAD a root · SQ squared
       PT (−2, 1) · PN A(−2, 1) · neg (−3) in brackets · decS a decimal, decE with = or ≈ · tabX a table of equal values · O, GR, PU step orange, answer green, purple
       tile, tiles, vsay, tog the parts of a card · cardFig the board, small, for the question card · inp, numV a box to type in and its number · boxAt(k) the room for the picture on step k · uni, mixW windows · unit2 */
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  /* a ÷ b in lowest terms (decimals are allowed); b = 0 has no value */
  function rat(a, b){ let n = Math.round(a * 1000), d = Math.round(b * 1000); if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:b === 0 ? NaN : a / b }; }
  const FR = (a, b) => `<span class="fr"><span class="fn">${a}</span><span class="fd">${b}</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  const SQ = x => `${x}<sup>2</sup>`, neg = x => x < 0 ? `(${vs(x)})` : vs(x);
  const exact = v => isInt(v * 100), decS = v => vs(v, exact(v) ? 3 : 2), decE = v => (exact(v) ? "= " : "≈ ") + decS(v);
  /* a gradient as it's written: 3/4, −2, or a decimal */
  /* as a decimal? A tool that writes equations sets DEC_EXACT, and then a number with no exact decimal (two thirds) stays a fraction */
  const asDec = (r, form) => (form || S.set.form) === "dec" && (typeof DEC_EXACT === "undefined" || isInt(r6(r.v * 1000)));
  const ratH = (r, form) => !isFinite(r.v) ? "undefined" : asDec(r, form) && r.d !== 1 ? decS(r.v) : (r.n < 0 ? MINUS : "") + (r.d === 1 ? vs(Math.abs(r.n)) : FR(vs(Math.abs(r.n)), vs(r.d)));
  const VF = { "1/2":"½", "1/3":"⅓", "2/3":"⅔", "1/4":"¼", "3/4":"¾", "1/5":"⅕", "2/5":"⅖", "3/5":"⅗", "4/5":"⅘", "1/6":"⅙", "5/6":"⅚", "1/8":"⅛", "3/8":"⅜", "5/8":"⅝", "7/8":"⅞" };
  /* on the board or in a sentence: 2, ¾, 1½. A fraction with no character of its own is a decimal */
  const ratT = r => { if(!isFinite(r.v)) return "undefined"; const a = Math.abs(r.n), w = Math.floor(a / r.d), f = VF[(a % r.d) + "/" + r.d], s = r.n < 0 ? MINUS : ""; return r.d === 1 ? s + vs(a) : f && !asDec(r) ? s + (w ? vs(w) : "") + f : decS(r.v); };
  const absR = r => ({ n:Math.abs(r.n), d:r.d, v:Math.abs(r.v) });
  const PT = p => `(${vs(p[0])}, ${vs(p[1])})`, PN = (n, p) => `${n}${PT(p)}`, eqP = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
  const tabX = (rows, head) => `<table class="rtx">${head ? `<tr class="hd"><th>${head[0]}</th><th>${head[1]}</th></tr>` : ""}${rows.map((r, i) => `<tr><td>${NB(r[0])}</td><td>${NB(r[1])}</td>${rows[i][2] ? `<td class="ar" rowspan="2">${r[2]}</td>` : ""}</tr>`).join("")}</table>`;
  const O = x => `<b class="cStep">${x}</b>`, GR = x => `<b class="cG">${x}</b>`, PU = x => `<b class="cTimes">${x}</b>`;
  const tile = (t, v, c) => `<div><small>${t}</small><b class="${c || ""}">${v}</b></div>`, tiles = a => `<div class="tiles${a.length === 3 ? " three" : ""}">${a.join("")}</div>`, vsay = (t, c) => `<div class="vSay${c ? " " + c : ""}">${NB(t)}</div>`, tog = (act, on, t) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" aria-pressed="${!!on}">${t}</button>`;
  /* the board, small, on the question card */
  function cardFig(W, H, u){
    const sv = { W:G.W, H:G.H, u:G.u, wide:G.wide, card:G.card, rc:G.rc, e:G.e }, ch = chips; let out = "";
    Object.assign(G, { W, H, u, wide:false, card:true, e:1 });
    try { const sp = declutter(sceneRaw(0)), L = [[], [], [], [], []]; chips = chipsOf(sp); sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); }); out = L.map(a => a.join("")).join(""); } finally { Object.assign(G, sv); chips = ch; }
    return `<svg class="qFig sc" viewBox="0 0 ${W} ${H}" role="img" aria-label="A picture of the question">${out}</svg>`;
  }
  const inp = (id, v, lab) => `<input id="${id}" value="${esc(v)}" aria-label="${lab}" autocomplete="off" spellcheck="false" inputmode="text">`;
  const numV = id => { const s = $(id).value.trim().replace(/[\u2212\u2013]/g, "-").replace(/[,\s]/g, ""); return s === "" || !isFinite(+s) ? null : +s; };
  const boxAt = k => { const r = resFor(k), u = G.u, g = u * .4; return { x:g, y:r.top + g, w:Math.max(80, G.W - r.right - 2 * g), h:Math.max(80, G.H - r.top - r.bot - 2 * g) }; };
  const uni = (a, b) => ({ x0:Math.min(a.x0, b.x0), x1:Math.max(a.x1, b.x1), y0:Math.min(a.y0, b.y0), y1:Math.max(a.y1, b.y1) });
  const mixW = (a, b, t) => ({ x0:lerp(a.x0, b.x0, t), x1:lerp(a.x1, b.x1, t), y0:lerp(a.y0, b.y0, t), y1:lerp(a.y1, b.y1, t) });
  const unit2 = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };


  /* =====================================================================
     THE POWERS LADDER WITH NUMBERS: settings
     ===================================================================== */
  const STORE = "mmt.powersLadderNumbers.v1";
  const TABS = [1, 2, 3];
  const vdt = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}${v === ok ? ", and that is right." : ". Look again."}`; };
  const TAG = { 1:"Down to 0", 2:"Climb and step down", 3:"Many ladders" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false };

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
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  /* a later quiz masks answers through this; in a tool it shows everything */
  const HIDE = (k, s) => HOOK.hide(k, s);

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
    G.W = W; G.H = H; G.fz = fz; G.u = clamp(Math.min(W / 38, H / 22), 11.5, 25);
    G.wide = false; G.cw = 0;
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
    let r = REST.get(k); if(r) return r;
    const e = G.e; G.e = 1; r = declutter(HOOK.scene(sceneRaw(k), k)); G.e = e; REST.set(k, r); return r;
  }
  const easeOf = k => ST[k] && ST[k].lin ? p => p : ease;
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1), B = sceneAt(k), e = easeOf(k)(S.pr);
    G.e = e; const L = HOOK.scene(sceneRaw(k), k); G.e = 1;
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
      case "nums": return s.list.map(n => { const w = txW(n.h, s.fs), x0 = n.x - (n.a === "end" ? w : n.a === "middle" ? w / 2 : 0), b = { x0, x1:x0 + w, y0:n.y - s.fs * .7, y1:n.y }, z = o * (1 - Math.max(0, ...chips.filter(c => hitB(c.b, b)).map(c => c.o))); return z > .01 ? `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(s.fs)}" text-anchor="${n.a}" class="mt${n.halo ? " halo" : ""}" fill="${COL.muted}"${z < 1 ? ` opacity="${z.toFixed(3)}"` : ""}>${esc(n.h)}</text>` : ""; }).join("");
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
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    return out;
    if(st.ask){
      const a = st.ask, v = S.votes[st.id], cls = o => v == null ? "" : a.hold ? (o === v ? " pick" : "") : rightA(a, o) ? " ok" : o === v ? " no" : "";
      const gph = a.opts.some(o => o[2]), body = gph ? `<div class="gphs">${a.opts.map(([o, t, svg], i) => `<button type="button" class="ovChip gph${cls(o)}" data-act="vote" data-v="${o}" aria-label="${esc(t || "Graph " + "ABCD"[i])}"><b>${"ABCD"[i]}</b>${svg}</button>`).join("")}</div>` + (a.note ? `<div class="vSay ask">${a.note}</div>` : "")
        : (h => G.wide ? `<div class="askL${a.opts.every(o => o[1].replace(/<[^>]+>/g, "").length < 8) ? " two" : ""}">${h}</div>` : h)(a.opts.map(([o, t]) => chip("vote", o, `<span>${NB(t)}</span>`, cls(o))).join(""));   // one child: a button is a flex box, and its gap would come between x and its subscript
      const why = !a.hold && v != null && a.why && a.why[v] ? `<div class="vSay${rightA(a, v) ? " good" : ""}">${NB(a.why[v])}</div>` : "";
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
    return { top:0, right:0, bot:0 }; const r = {};
    if(G.wide){ r.right = G.cw + G.u * .9; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key] || OVS[side.key + "~"], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 9; }
    else r.top = topRes(k);
    return r;
  }

  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;
  const setChips = sp => { chips = chipsOf(sp); };
  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };


  /* ================= relate/steps.js: what a tool's steps, pictures and cards have in common (shared by the Linear and Non-linear series) =================
     After stage.js, graph.js, bits.js and bars.js. The tool sets const REVEAL = [ids]: the questions whose answer moves in on the board.
       words      shufBy(q, choices, salt) mixes the choices, the same way each time for one question · verdict(id, words, ok) " You said …" for a held prediction · calledBack(id, words, ok) the short form for a narrow board, as a step’s back · EQ an equation as HTML
       tables     cmpT(heads, rows, on) columns side by side · grows([[step, rows] …], f) a table in the record that gets longer · told(id) that question has been answered · doneS(id) that step has finished
       answers    rv(k, id) from 0 to 1 while the answer to a question moves in (ask.ms: how long that takes) · onVote, runStep (stage.js calls them)
       pictures   liveOn (the last step, Explore, and any step with hands:true: things on the board can be moved and the picture is drawn again each time) · lw how thick a graph is · plotAt(k, window, o) the room for a graph on step k · leftM room for the numbers up the side · curveS a curve
       cards      met(…) See also · stepr a number with − and + · gBtn the grapher's button */
  /* the choices keep their order for one question, and it is not always the right one first */
  function shufBy(q, a, salt){ let h = 7; for(const ch of qSig(q) + (salt || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const verdict = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}. ${v === ok ? "Yes." : "Look again."}`; };
  const calledBack = (id, words, ok) => long => { const v = S.votes[id], far = Object.values(words).reduce((a, b) => String(b).length > String(a).length ? b : a, ""); return long ? ` Your call: ${far}.` : v == null || !words[v] ? "" : v === ok ? " You called it." : ` Your call: ${words[v]}.`; };
  const EQ = t => `<span class="nw eqn">${t}</span>`;
  /* two or more columns side by side: [head, class] and rows of words */
  const cmpT = (heads, rows, on) => `<table class="cmp"><tr>${heads.map(h => `<th class="${h[1] || ""}">${h[0]}</th>`).join("")}</tr>${rows.map((r, i) => `<tr class="${i === on ? "on" : ""}">${r.map((v, j) => `<td class="${heads[j][1] || ""}">${v}</td>`).join("")}</tr>`).join("")}</table>`;
  /* a table in the record that gets longer: once a step has finished, its rows are there. L = [[step, rows], …] */
  const told = id => S.step > IDX[id] || S.step === IDX[id] && S.votes[id] != null && (RV.id !== id || RV.t >= 1);   /* that question has been answered, and its answer has arrived */
  const doneS = id => IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && S.pr >= .97), grows = (L, f) => () => f((L.filter(x => x[0] === "" || doneS(x[0])).pop() || L[0])[1]);
  function onStepDone(){ workFit = ""; }
  const liveOn = () => !!(S.q && atRest() && ST[S.step] && (ST[S.step].sideKey === "live" || ST[S.step].hands)), lw = () => Math.max(3, G.u * .21);
  /* an answer that has just been given moves in; when a step is seen again it is there at once */
  let RV = { id:"", key:-1, t:1 };
  const rv = (k, id) => { const i = IDX[id]; if(i == null || k < i) return 0; if(k > i) return 1; if(S.votes[id] == null) return 0; return RV.id === id && RV.key === qKey ? ease(RV.t) : 1; };
  function onVote(id, v, first){ workFit = ""; if(!first || reduceMotion || !REVEAL.includes(id)) return; RV = { id, key:qKey, t:0 }; S.run = { rv:true }; wake(); }
  function runStep(dt){ if(S.run && S.run.rv){ RV.t = Math.min(1, RV.t + dt / (ST[IDX[RV.id]].ask.ms || 1100)); REST.clear(); if(RV.t >= 1) workFit = ""; return RV.t < 1; } return false; }
  /* the room for the graph on step k. o = { top, bot rows kept free (in units of the text), l room for the numbers up the side } */
  function plotAt(k, win, o){
    const b = o.box || boxAt(k), u = G.u, T = (o.top == null ? 2.2 : o.top) * u, D = (o.bot == null ? 3 : o.bot) * u, F = plotF({ x:b.x + o.l, y:b.y + T, w:Math.max(70, b.w - o.l - u * 1.5), h:Math.max(60, b.h - T - D) }, win);
    G.rc = { x0:F.x - o.l, x1:F.R + u * 1.4, y0:b.y, y1:b.y + b.h }; return F;
  }
  /* wide enough for every number up the side, at every scale this question uses, so the graph never jumps sideways */
  const LM = new Map();
  function leftM(tops, yf, tag){ const u = G.u, key = [qKey, tag || "", u.toFixed(2), tops.length].join("|"); let v = LM.get(key); if(v == null){ const h = G.H * .6; v = Math.max(...tops.map(y1 => { const st = nice(h / y1, Math.max(30, u * 2.3)); return Math.max(txW(yf(Math.floor(y1 / st) * st), u * .82), txW(yf(st), u * .82)); })) + u * .95; if(LM.size > 80) LM.clear(); LM.set(key, v); } return v; }
  const curveS = (sp, key, F, f, a, b, c, o) => { const n = 72, P = []; for(let i = 0; i <= n; i++){ const x = lerp(a, b, i / n), y = f(x); if(y <= F.y1 * 1.002 && y >= F.y0 - 1e-9 && x >= F.x0 - 1e-6 && x <= F.x1 + 1e-6) P.push([F.X(x), F.Y(y)]); } if(P.length > 1) sp.push(plS(key, P, c, Object.assign({ sw:lw(), z:2, soft:true }, o || {}))); };
  const met = (...a) => `<div class="met">See also: ${a.map(m => `<a href="${m[1]}" target="_blank" rel="noopener">${m[0]}</a>${m[2] ? ` (${m[2]})` : ""}`).join(", ")}</div>`;
  const stepr = (act, words, val, lo, hi) => `<div class="stepr"><span>${words}</span><button type="button" data-act="${act}" data-v="-1" aria-label="less"${lo ? " disabled" : ""}>−</button><b>${val}</b><button type="button" data-act="${act}" data-v="1" aria-label="more"${hi ? " disabled" : ""}>+</button></div>`;
  const gBtn = `<button type="button" class="ovChip" data-act="grapher" data-v="1">On the grapher</button>`;


  /* ================= relate/parts.js: fractions, decimals and percentages as pictures (the Fractions, Decimals and Percentages series) =================
     After stage.js, bits.js and steps.js. Not with net.js or poly.js (they have their own askD).
       numbers    a number is { k, … } with its value kept exactly in q = { n, d, v }: FN(3, 4) a fraction as it is written · MN(1, 1, 2) a mixed number (MN(…, true) below zero) · DN("0.45") a decimal · RN("0.1", "6") recurring · PCN("45") a percentage
                  nmH(x) as HTML, nmS(sp, key, x, y, z, o) on the board, nmW its width · decOf(q) its decimal, exact or with a dot over what repeats · readNum(text) reads one that was typed, or says what is wrong
                  partN(8, 3) eighths, pN(3, 8) 3 eighths, an(8) an · lcm, HC (highest common factor), facs (factors), cmpQ(a, b) (−1, 0, 1), mxH(n, d) an improper fraction as a mixed number, fH(n, d) a fraction as it is written (4/6 stays 4/6)
       pictures   fracS a stacked fraction on the board · barP a bar cut into parts, with more cuts (m, mt) or parts joined into groups (g, gt) · rodS lengths laid end to end, and what is left over · nlS a number line, with X(v) · sumS a row such as 3/4 = 15/20, its parts arriving in turn
       questions  askD(q, [[words, reason], …]) the first is right · Yes · mixAdd(add, q) wraps the kit's add: the choices are mixed
       steps      LINE(html, o) a line of working · liveD the last step, Explore (the tool has liveCard and needLive) · liveAt(k) its state while the board shows it · capS words on the board · wholeS "one whole" above a bar · chalB a challenge and its button
       room       roomK(k) the room for the picture on step k; it glides when a card comes or goes · pg(k, id, a, b) how far step id has gone
     ================= */
  const lcm = (a, b) => a / gcd(a, b) * b, HC = (a, b) => gcd(a, b), facs = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; };
  const wN = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
  /* the names of the parts: 3 quarters, 1 tenth, 5 twenty-firsts */
  const ORD = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"], TENS = ["", "", "twent", "thirt", "fort", "fift", "sixt", "sevent", "eight", "ninet"];
  const partW = d => d === 2 ? "half" : d === 4 ? "quarter" : d === 100 ? "hundredth" : d === 1000 ? "thousandth" : d === 10000 ? "ten-thousandth" : d < 20 ? ORD[d] : d < 100 ? TENS[Math.floor(d / 10)] + (d % 10 ? `y-${ORD[d % 10]}` : "ieth") : `${d}th`;
  const partN = (d, n) => n === 1 ? partW(d) : d === 2 ? "halves" : partW(d) + "s", pN = (n, d) => `${n} ${partN(d, n)}`, an = d => /^(8|11|18|8\d)$/.test(String(d)) ? "an" : "a";
  const cmpQ = (a, b) => Math.sign(a.n * b.d - b.n * a.d), eqQ = (a, b) => cmpQ(a, b) === 0;
  const fH = (n, d) => n < 0 ? `<span class="nw">${MINUS}${FR(vs(-n), vs(d))}</span>` : FR(vs(n), vs(d));
  const mxH = (n, d) => { const a = Math.abs(n), w = Math.floor(a / d), r = a % d, s = n < 0 ? MINUS : ""; return r === 0 ? s + vs(w) : w ? `${s}${vs(w)}${FR(r, d)}` : s + FR(r, d); };

  /* ---------------- numbers, as they are written ---------------- */
  const FN = (n, d) => ({ k:"f", n, d, q:rat(n, d) });
  const MN = (w, n, d, neg) => ({ k:"m", w, n, d, neg:!!neg, q:rat((neg ? -1 : 1) * (w * d + n), d) });
  function DN(s){ s = String(s); const neg = /^[-\u2212]/.test(s), t = s.replace(/^[-\u2212]/, ""), dp = (t.split(".")[1] || "").length, p = Math.pow(10, dp), n = Math.round(+t * p); return { k:"d", s:t, neg, dp, q:rat((neg ? -1 : 1) * n, p) }; }
  /* RN("0.1", "6") is 0.1666… */
  function RN(a, rep, neg){ const dp = (a.split(".")[1] || "").length, p = Math.pow(10, dp), m = Math.pow(10, rep.length) - 1, n = Math.round(+a * p) * m + +rep; return { k:"r", a:/\./.test(a) ? a : a + ".", rep, neg:!!neg, q:rat((neg ? -1 : 1) * n, p * m) }; }
  function PCN(s){ const D = DN(s); return { k:"p", s:D.s, neg:D.neg, q:rat(D.q.n, D.q.d * 100) }; }
  /* the digits that repeat have a dot over the first and the last. In a string that dot is the character U+0307 after its digit;
     dotH makes the HTML (parts.css draws the dot, so it never depends on the font) and dtS the board */
  const DOT = "\u0307", noDot = s => String(s).split(DOT).join(""), dotH = s => String(s).replace(/(\d)\u0307/g, `<span class="rd">$1</span>`);
  function dtS(sp, key, x, y, s, fs, o){
    const t = noDot(s), w = txW(t, fs), x0 = o && o.a === "start" ? x : x - w / 2; sp.push(txS(key, x0, y, t, Object.assign({ fs, a:"start", fix:true, own:true }, o, { a:"start" })));
    let i = 0; for(const ch of String(s)){ if(ch === DOT){ const c = x0 + txW(t.slice(0, i - 1), fs) + txW(t[i - 1], fs) / 2; sp.push(rawS(key + "d" + i, `<circle cx="${f1(c)}" cy="${f1(y - fs * .82)}" r="${f1(fs * .085)}" fill="${(o && o.c) || COL.ink}"/>`, { o:!o || o.o == null ? 1 : o.o, z:!o || o.z == null ? 3 : o.z })); } else i++; }
    return w;
  }
  const dots = r => r.length === 1 ? r + DOT : r[0] + DOT + r.slice(1, -1) + r[r.length - 1] + DOT;
  function nmT(x){ const s = x.neg || x.k === "f" && x.n < 0 ? MINUS : ""; return x.k === "d" ? s + x.s : x.k === "r" ? s + x.a + dots(x.rep) : x.k === "p" ? s + x.s + "%" : x.k === "m" ? `${s}${x.w} ${x.n}/${x.d}` : `${s}${Math.abs(x.n)}/${x.d}`; }
  const nmH = x => x.k === "f" ? fH(x.n, x.d) : x.k === "m" ? `<span class="nw">${x.neg ? MINUS : ""}${x.w}${FR(x.n, x.d)}</span>` : `<span class="nw">${dotH(nmT(x))}</span>`;
  /* the decimal for an exact value: { s, rep } */
  function decOf(q){
    const neg = q.n < 0, a = Math.abs(q.n), w = Math.floor(a / q.d); let r = a % q.d, s = ""; const seen = new Map();
    while(r && !seen.has(r) && s.length < 40){ seen.set(r, s.length); r *= 10; s += Math.floor(r / q.d); r %= q.d; }
    const i = r ? seen.get(r) : null; return { neg, w, s:i == null ? s : s.slice(0, i), rep:i == null ? "" : s.slice(i) };
  }
  const decT = q => { const D = decOf(q); return (D.neg ? MINUS : "") + D.w + (D.s || D.rep ? "." + D.s + (D.rep ? dots(D.rep) : "") : ""); };
  const pctT = q => { const D = decT(rat(q.n * 100, q.d)); return D + "%"; };
  const N_ = t => readNum(t).x;   /* a number from the way it is written */
  /* what someone typed: 3/4, 1 1/2, -0.35, 45%, 0.(3) or 0.3... for recurring */
  function readNum(t){
    let s = String(t).trim().replace(/[\u2212\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/,/g, "."); if(!s) return { err:"Type a number, such as 3/4, 0.35 or 45%." };
    const neg = s[0] === "-"; if(neg) s = s.slice(1).trim(); let m, x = null;
    if(m = /^(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[2] === 0) return { err:"You can’t have 0 on the bottom: you can’t cut a whole into no parts." }; x = FN((neg ? -1 : 1) * +m[1], +m[2]); }
    else if(m = /^(\d{1,3})\s+(\d{1,3})\s*\/\s*(\d{1,4})$/.exec(s)){ if(+m[3] === 0) return { err:"You can’t have 0 on the bottom." }; if(+m[2] >= +m[3]) return { err:"In a mixed number the fraction part is less than 1." }; x = MN(+m[1], +m[2], +m[3], neg); }
    else if(m = /^(\d{1,3}(?:\.\d{1,3})?)\s*%$/.exec(s)) x = PCN((neg ? "-" : "") + m[1]);
    else if(m = /^(\d{1,3})?\.(\d{0,3})\((\d{1,3})\)$/.exec(s)){ if(/^(0+|9+)$/.test(m[3])) return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.${m[2]}`, m[3], neg); }
    else if(m = /^(\d{1,3})?\.(\d)(\2{1,8})\.\.\.?$/.exec(s) || /^(\d{1,3})?\.(\d)()\.\.\.$/.exec(s)){ if(m[2] === "0" || m[2] === "9") return { err:"Choose other digits to repeat." }; x = RN(`${m[1] || "0"}.`, m[2], neg); }
    else if(/^(\d{1,3}(\.\d{1,4})?|\.\d{1,4})$/.test(s)) x = DN((neg ? "-" : "") + (s[0] === "." ? "0" + s : s));
    return x ? { x } : { err:`I can’t read “${esc(String(t).trim())}”. Type 3/4, 1 1/2, 0.35, 45%, or 0.(3) for a recurring decimal.` };
  }

  /* ---------------- on the board ---------------- */
  /* a stacked fraction with its middle at (x, y). o = { fs, c, o, a:"start" | "middle" } → its box */
  function fracS(sp, key, x, y, n, d, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, N = String(n), D = String(d), w = Math.max(txW(N, fs), txW(D, fs)) + fs * .3, x0 = o.a === "start" ? x : x - w / 2, xm = x0 + w / 2, T = { fs, c, o:op, fix:true, own:true, halo:o.halo === false ? false : undefined, z:o.z == null ? 3 : o.z };
    sp.push(txS(key + "n", xm, y - fs * .28, N, T), txS(key + "d", xm, y + fs * .98, D, T), lnS(key + "l", [x0 + 1, y], [x0 + w - 1, y], c, { sw:Math.max(1.5, fs * .085), o:op, z:T.z }));
    return { x0, x1:x0 + w, y0:y - fs * 1.05, y1:y + fs * 1.05, w };
  }
  const fracW = (n, d, fs) => Math.max(txW(String(n), fs), txW(String(d), fs)) + fs * .3;
  function nmW(x, fs){ const s = x.neg || x.k === "f" && x.n < 0 ? txW(MINUS, fs) : 0; return x.k === "f" ? s + fracW(Math.abs(x.n), x.d, fs * .82) : x.k === "m" ? s + txW(String(x.w), fs) + fs * .06 + fracW(x.n, x.d, fs * .74) : txW(noDot(nmT(x)), fs); }
  /* a number as it is written, middle at (x, y) */
  function nmS(sp, key, x, y, z, o){
    o = o || {}; const fs = o.fs || G.u, c = o.c || COL.ink, op = o.o == null ? 1 : o.o, W = nmW(z, fs), T = { fs, c, o:op, fix:true, own:true, halo:false, z:o.z == null ? 3 : o.z }, neg = z.neg || z.k === "f" && z.n < 0; let x0 = x - W / 2;
    if(z.k === "f" || z.k === "m"){
      if(neg){ sp.push(txS(key + "s", x0, y + fs * .34, MINUS, Object.assign({}, T, { a:"start" }))); x0 += txW(MINUS, fs); }
      if(z.k === "m"){ sp.push(txS(key + "w", x0, y + fs * .34, String(z.w), Object.assign({}, T, { a:"start" }))); x0 += txW(String(z.w), fs) + fs * .06; }
      fracS(sp, key, x0, y, Math.abs(z.n), z.d, { fs:fs * (z.k === "m" ? .74 : .82), c, o:op, a:"start", z:T.z, halo:false });
    } else dtS(sp, key + "t", x, y + fs * .34, nmT(z), fs, { c, o:op, halo:false, z:T.z });
    return { x0:x - W / 2, x1:x + W / 2, w:W };
  }
  /* a bar cut into parts. F = { x, y, w (one whole), h }. o = { n of d shaded, W wholes drawn, c colour, f its pale colour, show how much of the shading is there (0 to 1), cut how much of the cuts,
       m each part cut into m more, mt how far those cuts have come · g parts joined into groups of g, gt how far · thin no heavy lines · hat [from, to, colour] hatched · flat the wholes not marked } */
  function barP(sp, key, F, o){
    const W = o.W || 1, d = o.d, m = o.m || 1, mt = o.mt == null ? 0 : o.mt, g = o.g || 1, gt = o.gt == null ? 0 : o.gt, cut = o.cut == null ? 1 : o.cut, show = o.show == null ? 1 : o.show, c = o.c || COL.start, f = o.f || "#bfdbfe", x1 = F.x + F.w * W, r = Math.min(7, F.h * .16); let s = "";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="#fff"/>`;
    const id = `cp${key}${qKey}${G.card ? "c" : ""}`; s += `<clipPath id="${id}"><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}"/></clipPath><g clip-path="url(#${id})">`;
    const nx = o.n / d * F.w * show; if(nx > .2) s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(nx)}" height="${f1(F.h)}" fill="${f}"/>`;
    if(o.hat){ const [a, b, hc] = o.hat, xa = F.x + a * F.w, xb = F.x + b * F.w; s += `<rect x="${f1(xa)}" y="${f1(F.y)}" width="${f1(xb - xa)}" height="${f1(F.h)}" fill="${hc}" opacity=".16"/>`; for(let x = xa - F.h; x < xb; x += 9) s += `<line x1="${f1(Math.max(x, xa))}" y1="${f1(F.y + F.h - Math.max(0, xa - x))}" x2="${f1(Math.min(x + F.h, xb))}" y2="${f1(F.y + F.h - (Math.min(x + F.h, xb) - x))}" stroke="${hc}" stroke-width="1.6" opacity=".7"/>`; }
    const px = F.w / d; let L = "";
    if(cut > .01) for(let i = 1, fine = px < 3.2 && d % 10 === 0; i < d * W - 1e-9; i++){ if(fine && i % 10) continue; const keep = i % d === 0 || g === 1 || i % g === 0, a = keep ? 1 : 1 - gt; if(a < .02) continue; const x = F.x + i * px, wh = i % d === 0 && !o.flat; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * (wh ? 1 : cut))}" stroke="${wh ? COL.ink : c}" stroke-width="${wh ? 2.6 : px < 9 ? 1 : px < 18 ? 1.4 : 2}"${a < 1 ? ` opacity="${a.toFixed(2)}"` : ""}/>`; }
    if(m > 1 && mt > .01 && px / m >= 3.2){ const pm = px / m; for(let i = 0; i < d * W - 1e-9; i++) for(let j = 1; j < m; j++){ const x = F.x + i * px + j * pm; L += `<line x1="${f1(x)}" y1="${f1(F.y)}" x2="${f1(x)}" y2="${f1(F.y + F.h * mt)}" stroke="${COL.times}" stroke-width="${pm < 5 ? .7 : pm < 9 ? 1 : 1.5}"${pm < 5 ? ` opacity=".7"` : ""}/>`; } }
    s += L + "</g>";
    s += `<rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(F.w * W)}" height="${f1(F.h)}" rx="${f1(r)}" fill="none" stroke="${o.ed || COL.line}" stroke-width="2.4"/>`;
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o, keep:o.keep === false ? undefined : { x0:F.x, x1, y0:F.y, y1:F.y + F.h } }));
  }
  /* rods of length r laid along a length T, F = { x, y, s (one unit), h }: whole rods, then what is left over */
  function rodS(sp, key, F, T, r, o){
    o = o || {}; const n = Math.floor(T / r + 1e-9), left = r6(T - n * r), upto = o.t == null ? 1 : o.t, c = o.c || COL.tealD; let s = "", shown = upto * (n + (left > 0 ? 1 : 0));
    for(let i = 0; i < n; i++){ const a = clamp(shown - i, 0, 1); if(a <= 0) break; const x = F.x + i * r * F.s; s += `<rect x="${f1(x + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, r * F.s - 1.6))}" height="${f1(F.h)}" rx="${f1(Math.min(5, F.h * .2, r * F.s * .3))}" fill="${i % 2 ? "#5eead4" : "#99f6e4"}" stroke="${c}" stroke-width="1.5" opacity="${a.toFixed(2)}"/>`; }
    if(left > 0){ const a = clamp(shown - n, 0, 1), xa = F.x + n * r * F.s, xb = F.x + T * F.s; if(a > 0){ s += `<g opacity="${a.toFixed(2)}"><rect x="${f1(xa + .8)}" y="${f1(F.y)}" width="${f1(Math.max(.5, xb - xa - 1.6))}" height="${f1(F.h)}" fill="#fee2e2" stroke="${COL.red}" stroke-width="1.5" stroke-dasharray="4 3"/></g>`; } }
    sp.push(rawS(key, s, { z:1, o:o.o == null ? 1 : o.o }));
    const fs = Math.min(G.u * .86, F.h * .62), lab = String(r); if(upto >= 1 && r * F.s > txW(lab, fs) + 5) for(let i = 0; i < n; i++) if(n < 13 || i % 2 === 0) sp.push(txS(key + "n" + i, F.x + (i + .5) * r * F.s, F.y + F.h / 2 + fs * .34, lab, { fs, c:"#115e59", fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    if(left > 0 && upto >= 1 && left * F.s > txW(vs(left), fs) + 3) sp.push(txS(key + "L", F.x + (n * r + left / 2) * F.s, F.y + F.h / 2 + fs * .34, vs(left), { fs, c:COL.red, fix:true, own:true, halo:false, z:2, o:o.o == null ? 1 : o.o }));
    return { n, left };
  }
  /* a number line. F = { x0, x1, y, a, b }: a and b are the numbers at its ends */
  const nlF = (x0, x1, y, a, b) => ({ x0, x1, y, a, b, X:v => x0 + (v - a) / (b - a) * (x1 - x0), V:x => a + (x - x0) / (x1 - x0) * (b - a) });
  /* o = { big:[values with a number], lab(v), small: a mark every so often } */
  function nlS(sp, key, F, o){
    const u = G.u; let s = `<line x1="${f1(F.x0 - u * .5)}" y1="${f1(F.y)}" x2="${f1(F.x1 + u * .5)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`;
    if(o.small){ const px = o.small / (F.b - F.a) * (F.x1 - F.x0); if(px > 4) for(let i = Math.ceil(F.a / o.small - 1e-6); i * o.small <= F.b + 1e-6; i++){ const x = F.X(i * o.small); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .28)}" x2="${f1(x)}" y2="${f1(F.y + u * .28)}" stroke="${COL.soft}" stroke-width="1.5"/>`; } }
    const B = o.big.filter(v => v >= F.a - 1e-9 && v <= F.b + 1e-9); B.forEach(v => { const x = F.X(v); s += `<line x1="${f1(x)}" y1="${f1(F.y - u * .5)}" x2="${f1(x)}" y2="${f1(F.y + u * .5)}" stroke="${COL.line}" stroke-width="2.6"/>`; });
    sp.push(rawS(key, s, { z:0, o:o.o == null ? 1 : o.o, lines:[{ x1:F.x0, y1:F.y, x2:F.x1, y2:F.y }] }));
    B.forEach((v, i) => sp.push(txS(key + "b" + r6(v), F.X(v), F.y + u * 1.6, o.lab ? o.lab(v) : vs(v, 3), { fs:u * .92, c:COL.muted, fix:true, own:true, z:2, o:o.o == null ? 1 : o.o })));
  }
  /* a row of numbers and signs with its middle at x. L = [["f", n, d, colour, from], ["x", number, colour, from], ["t", "=", colour, from], …]; from: when it arrives, on the scale of t */
  function sumS(sp, key, x, y, L, fs, t){
    const ws = L.map(z => z[0] === "f" ? fracW(z[1], z[2], fs) : z[0] === "x" ? nmW(z[1], fs * 1.1) : txW(z[1], fs * 1.05) + (z[1].length < 2 ? fs * .5 : fs * .24)), on = L.map(z => { const f = z[0] === "f" ? z[4] : z[3]; return f == null ? 1 : clamp((t == null ? 9 : t) - f, 0, 1); }), tot = ws.reduce((a, w, i) => a + w * on[i], 0); let cx = x - tot / 2;
    L.forEach((z, i) => { const w = ws[i] * on[i], o = seg(on[i], .35, 1); if(o > 0){ if(z[0] === "f") fracS(sp, key + i, cx + w / 2, y, z[1], z[2], { fs, c:z[3], o }); else if(z[0] === "x") nmS(sp, key + i, cx + w / 2, y, z[1], { fs:fs * 1.1, c:z[2], o }); else sp.push(txS(key + i, cx + w / 2, y + fs * .36, z[1], { fs:fs * 1.05, c:z[2] || COL.ink, fix:true, own:true, o })); } cx += w; });
    return tot;
  }

  /* ---------------- questions: the first choice is the right one, then the wrong ones, each with its reason ---------------- */
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcd"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
  const askD = (q, L, o) => Object.assign({ q, ms:1300 }, optsL(L, o && o.n), o || {}), Yes = t => `Yes: ${t}`;
  /* a full stop after a fraction never starts the next line */
  const F1 = `<span class="fr"><span class="fn">[^<]*</span><span class="fd">[^<]*</span></span>`, STOP = new RegExp(`((?:<span class="nw">(?:[^<]|${F1}|<span class="rd">[^<]*</span>)*</span>)|${F1})([.,?;:])`, "g"), noOrph = s => typeof s === "string" ? s.replace(/…\./g, "…").replace(STOP, `<span class="nw">$1$2</span>`) : s;
  function mixAdd(add0, q){
    return (id, t, tip, o) => {
      if(o && o.ask){ const a = o.ask; if(!a.keep) a.opts = shufBy(q, a.opts, id); a.q = noOrph(a.q); Object.keys(a.why || {}).forEach(k => { a.why[k] = noOrph(a.why[k]); }); a.opts = a.opts.map(z => [z[0], noOrph(z[1]), ...z.slice(2)]); }
      if(o && typeof o.say === "string") o.say = noOrph(o.say); if(o && o.w) o.w.forEach(x => { if(typeof x.sent === "string") x.sent = noOrph(x.sent); }); add0(id, t, noOrph(tip), o);
    };
  }
  /* ---------------- the room for the picture on step k: it glides when a card comes or goes, and keeps still while something is dragged ---------------- */
  let LASTR = null; const bxM = (a, b, t) => ({ x:lerp(a.x, b.x, t), y:lerp(a.y, b.y, t), w:lerp(a.w, b.w, t), h:lerp(a.h, b.h, t) });
  function roomK(k){
    let b;
    if(G.e >= 1 || k === 0){ const id = [qKey, k, G.W, G.H].join("/"); if(k === S.step && S.drag && LASTR && LASTR.id === id) return LASTR.b; b = boxAt(k); if(k === S.step){ if(!G.wide && LASTR && LASTR.id === id && liveOn()) b.h = Math.min(b.h, LASTR.b.h); LASTR = { id, b }; } }   // on a phone a card that grows doesn't make the picture bounce
    else b = bxM(boxAt(k - 1), boxAt(k), ease(seg(G.e, 0, ST[k].lin ? .14 : .7)));
    G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; return b;
  }
  const pg = (k, id, a, b) => { const i = IDX[id]; return i == null || k < i ? 0 : k > i ? 1 : seg(G.e, a || 0, b == null ? 1 : b); };

  /* ---------------- steps, words on the board and challenges ---------------- */
  const liveD = o => Object.assign({ dur:900, side:liveCard, sideKey:"live" }, o || {});
  const LINE = (h, o) => Object.assign({ h }, o || {});
  const liveAt = k => isS(k, "live") && !G.card ? needLive() : null, capS = (sp, key, x, y, t, o) => sp.push(txS(key, x, y, t, Object.assign({ cls:"ui", fs:G.u * .92, c:COL.muted, fix:true, own:true }, o || {})));
  /* one whole, shown above a bar */
  function wholeS(sp, F, o){ const u = G.u, y = F.y - u * .75, op = o == null ? 1 : o; sp.push(rawS("wh1", `<path d="M${f1(F.x)} ${f1(y - u * .3)}V${f1(y + u * .3)}M${f1(F.x)} ${f1(y)}H${f1(F.x + F.w)}M${f1(F.x + F.w)} ${f1(y - u * .3)}V${f1(y + u * .3)}" stroke="${COL.soft}" stroke-width="1.8" fill="none"/>`, { z:0, o:op })); capS(sp, "wh1t", F.x + F.w / 2, y - u * .5, "one whole", { fs:u * .84, o:op }); }
  const chalB = (L, text, done, go) => `${text ? `<div class="chal${done ? " done" : ""}">${done ? `Done ✓ ${text}` : text}</div>` : ""}<div class="ovBtns">${chip("chal", 1, text ? done ? "Another one" : "Skip this one" : "Give me a challenge", text && done ? " go" : "")}${go || ""}</div>`;


  /* ================= relate/sqline.js: a square on the number line (Stage 4 Equations, 28 December 2026) =================
     After parts.js. x is a place on the line. The square stands on the stretch between 0 and x, so its side is how far x is from 0 and its area is x². Both are true to scale.
     Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       sqS  { m:"sq", R, mx, x, al, sl, hd, two, pts, gh, tg }   R: the line goes from −R to R (or lo, hi) · mx the longest side there has to be room for · x where the square is (null: none) · al its area, as words · sl its side
              hd: x can be dragged (G.sl is then the line under the hand) · two:[−3, 3] a square on each side · pts:[{ x, lab, no }] answers under the line · gh:[{ s, lab, at }] dashed squares · tg:{ s, lab } a square of a wanted area
       zmS  { m:"zm", c, rows:[[0, 5], [3, 4], [3.1, 3.2]], n, x, tr, sg, tg, hf, sq }   closing in on a root: one line under another, x below each line and x² above it · n how many rows there will be · tr places tried on the last row
              xq the square of x on the first line · sg:[a, b] the part it is in · tg the wanted area's mark, on every row · hf the halfway mark · sq squares on the first line · nm its name
       cpS  { m:"cp", a, d, lab, tot, one }   a equal squares (or a part 1/d of one) with their area, and one of them picked out · miniC(kind, a) small pictures to choose from
       cvS  { m:"cv", c, R }   the areas stood up side by side: their tops make a curve, and a flat line at c meets it twice, once or never */
  const n9 = v => Math.round(v * 1e9) / 1e9, sqA = v => n9(v * v), nS = v => vs(v, 9), SQC = { f:"#ede9fe", s:"#7c3aed", k:"#5b21b6", t:"#fce7f3", ts:"#db2777", tk:"#9d174d", g:"#dcfce7", gs:"#16a34a", gk:"#14532d" };
  /* pieces with keys: what is in both pictures stays, the rest fades */
  function mixK(sp, A, B, t, op){ const sg = E => JSON.stringify(E.map(s => [s.svg, s.h, s.x, s.y, s.list, s.c])); op = op == null ? 1 : op; Object.keys(A).forEach(k => { if(t < 1 && (!B[k] || sg(A[k]) !== sg(B[k]))) A[k].forEach(s => sp.push(Object.assign({}, s, { k:s.k + "~", o:(s.o == null ? 1 : s.o) * op * (1 - seg(t, 0, .45)), hide:null }))); }); Object.keys(B).forEach(k => { const same = t >= 1 || A[k] && sg(A[k]) === sg(B[k]); B[k].forEach(s => sp.push(Object.assign({}, s, { o:(s.o == null ? 1 : s.o) * op * (same ? 1 : seg(t, .45, 1)) }))); }); }
  const boxR = (x, y, w, h, f, c, sw, d, rx) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}" fill="${f}" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}${rx ? ` rx="${rx}"` : ""}/>`;
  const pillS = (k, x, y, h, fs, f, s, c, o) => { const p = txS(k, x, y, h, Object.assign({ fs, bg:f, bc:s, c, fix:true, own:true, z:4 }, o || {})), b = boxOf(p); p.hide = { x0:b.x0 - 5, x1:b.x1 + 5, y0:b.y0, y1:b.y1 }; return p; };

  function sqF(b, M){
    const u = G.u, lo = M.lo == null ? -M.R : M.lo, hi = M.hi == null ? M.R : M.hi, bot = u * 3.6, top = u * 1.7, U = Math.min((b.w - u * 1.4) / (hi - lo), (b.h - bot - top) / M.mx), w = U * (hi - lo), x0 = b.x + (b.w - w) / 2, y = b.y + b.h - bot - Math.max(0, b.h - bot - top - M.mx * U) * .45;
    return { U, lo, hi, y, x0, x1:x0 + w, X:v => x0 + (v - lo) * U, V:x => lo + (x - x0) / U };
  }
  /* the square itself, with its unit squares */
  function oneSq(F, x, f, c, k, dash){
    const s = Math.abs(x) * F.U, X0 = F.X(0), l = x < 0 ? X0 - s : X0; if(s < .6) return "";
    let g = ""; if(F.U > 5 && !dash) for(let i = 1; i < Math.abs(x) - 1e-9; i++){ const q = i * F.U, xx = x < 0 ? X0 - q : X0 + q; g += `M${f1(xx)} ${f1(F.y)}V${f1(F.y - s)}M${f1(l)} ${f1(F.y - q)}H${f1(l + s)}`; }
    return boxR(l, F.y - s, s, s, f, c, dash ? 2 : 2.6, dash) + (g ? `<path d="${g}" stroke="${c}" stroke-opacity=".34" stroke-width="1.2" fill="none"/>` : "");
  }
  function sqLab(sp, key, F, x, al, col, op, small, pair){
    if(!al || op < .02) return; const u = G.u, s = Math.abs(x) * F.U, cx = F.X(x / 2), num = al.replace(/^area /, ""), fit = w => s > w + u * .7; let fs = Math.min(u * (small ? 1.15 : 1.4), 30), h = al; if(!fit(txW(h, fs)) || s < fs * 1.5) h = num;
    const ins = fit(txW(h, fs)) && s > fs * 1.5; if(!ins) h = al; const sd = pair && !ins && txW(h, u * 1.05) > s - 2; sp.push(txS(key, sd ? F.X(0) + (x < 0 ? -4 : 4) : cx, ins ? F.y - s / 2 + fs * .34 : F.y - s - u * .55, h, { fs:ins ? fs : u * 1.05, c:col, a:sd ? x < 0 ? "end" : "start" : "middle", fix:true, own:true, z:3, o:op, halo:!ins }));
  }
  function lineNums(F, fs, sm){ const w = Math.max(txW(nS(Math.ceil(F.lo)), fs), txW(nS(Math.floor(F.hi)), fs)) + 7, st = [1, 2, 5, 10, 20, 50].find(z => z * F.U > w) || 100, L = []; let s = ""; for(let i = Math.ceil(F.lo); i <= F.hi + 1e-9; i++){ const x = F.X(i), big = i % st === 0; s += `<path d="M${f1(x)} ${f1(F.y - (i === 0 ? G.u * .75 : G.u * .3))}V${f1(F.y + (i === 0 ? G.u * .75 : big ? G.u * .42 : G.u * .25))}" stroke="${i === 0 ? COL.ink : COL.line}" stroke-width="${i === 0 ? 3 : 1.8}"/>`; if(big) L.push({ x, y:F.y + G.u * 1.72, h:nS(i), a:"middle" }); if(sm && F.U * sm > 7) for(let j = sm; j < 1 - 1e-9; j += sm) if(i + j < F.hi) s += `<path d="M${f1(F.X(i + j))} ${f1(F.y)}V${f1(F.y + G.u * .2)}" stroke="${COL.soft}" stroke-width="1.3"/>`; } return [s, L]; }
  function sqS(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, mv = (k, d) => A[k] == null && B[k] == null ? d : lerp(A[k] == null ? B[k] : A[k], B[k] == null ? A[k] : B[k], t), M = { R:mv("R", 5), mx:mv("mx", 5) }; if(A.lo != null || B.lo != null) Object.assign(M, { lo:mv("lo", 0), hi:mv("hi", 5) }); const F = sqF(b, M), ky = o.key || "";
    const [ln, L] = lineNums(F, u * .95, B.sm); sp.push(rawS(ky + "sqL", `<path d="M${f1(F.x0 - u * .5)} ${f1(F.y)}H${f1(F.x1 + u * .5)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>${ln}`, { z:2, o:op }), { t:"nums", k:ky + "sqN", list:L, fs:u * .95, o:op, z:1 });
    const parts_ = S1 => { const E = {}; (S1.gh || []).forEach((g, i) => { const s = g.s * F.U, sm = i === 0; E["g" + r6(g.s)] = [rawS(ky + "gh" + r6(g.s), oneSq(F, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), txS(ky + "gl" + r6(g.s), sm ? F.X(0) + u * .55 : F.X(g.s), sm ? F.y - u * .75 : F.y - s - u * .5, g.lab, { fs:u * 1.05, c:"#475569", a:sm ? "start" : "end", fix:true, own:true, z:3 })]; });
      if(S1.tg){ const g = S1.tg, q = []; sqLab(q, ky + "tgl", F, g.s, g.lab, SQC.tk, 1); E.tg = [rawS(ky + "tg", oneSq(F, g.s, SQC.t, SQC.ts, 0), { z:0 })].concat(q); }
      if(S1.two) S1.two.forEach(v => { const q = []; sqLab(q, ky + "twl" + (v < 0 ? "n" : "p"), F, v, S1.al2, SQC.gk, 1, false, S1.two.length > 1); E["w" + r6(v)] = [rawS(ky + "tw" + (v < 0 ? "n" : "p"), oneSq(F, v, SQC.g, SQC.gs, 0), { z:0 })].concat(q); });
      const P = S1.pts || [], close = P.length > 1 && F.X(P[1].x) - F.X(P[0].x) < txW(P[0].lab, u * 1.05) / 2 + txW(P[1].lab, u * 1.05) / 2 + u * 1.3; P.forEach((p, i) => { const x = F.X(p.x), no = p.no, dx = close ? (i ? 1 : -1) * (txW(p.lab, u * 1.05) / 2 + u * .5 - Math.min(u, Math.abs(p.x) * F.U)) : 0; E["p" + r6(p.x) + p.lab + (no ? "n" : "")] = [no ? rawS(ky + "pd" + i, `<path d="M${f1(x - u * .42)} ${f1(F.y - u * .42)}l${f1(u * .84)} ${f1(u * .84)}m0 ${f1(-u * .84)}l${f1(-u * .84)} ${f1(u * .84)}" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round"/>`, { z:3 }) : dotS(ky + "pd" + i, [x, F.y], COL.ans, u * .42, { z:3 }), pillS(ky + "pl" + i, (w => clamp(x + dx, b.x + w, b.x + b.w - w))(txW(p.lab, u * 1.05) / 2 + u * .4), F.y + u * 2, p.lab, u * 1.05, no ? "#f1f5f9" : "#dcfce7", no ? "#cbd5e1" : "#86efac", no ? "#64748b" : "#14532d")]; });
      if(S1.say) E.say = [txS(ky + "say", b.x + b.w / 2, b.y + u * 1.25, S1.say, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
      return E; };
    mixK(sp, A === B ? {} : parts_(A), parts_(B), A === B ? 1 : t, op);
    /* the square at x: it slides from one place to the other, and its numbers are only there when it is still */
    const xa = A.x == null ? B.x : A.x, xb = B.x == null ? A.x : B.x; if(xb != null){
      const x = lerp(xa, xb, t), qa = A.x == null ? seg(t, .3, .9) : B.x == null ? 1 - seg(t, .1, .7) : 1, go = Math.abs(xa - xb) > 1e-9, la = go ? 1 - seg(t, 0, .15) : 1, lb = go ? seg(t, .85, 1) : 1; sp.push(rawS(ky + "sq", oneSq(F, x, SQC.f, SQC.s, 0), { z:0, o:op * qa }));
      const lab = (M1, xx, q, z) => { if(q < .02) return; sqLab(sp, ky + "sqA" + z, F, xx, M1.al, SQC.k, op * q * qa); if(M1.sl && Math.abs(xx) * F.U > u * 1.5) sp.push(txS(ky + "sqS" + z, F.X(xx) + (xx < 0 ? -1 : 1) * u * .5, F.y - Math.abs(xx) * F.U / 2 + u * .35, M1.sl, { fs:u * 1.05, c:SQC.k, a:xx < 0 ? "end" : "start", fix:true, own:true, z:3, o:op * q * qa })); if(M1.xl !== false) { const h = M1.xl || `~x~ = ${nS(xx)}`, w = txW(h, u * 1.05) / 2 + u * .4, px = clamp(F.X(xx), b.x + w, b.x + b.w - w), low = (M1.pts || []).some(p => Math.abs(F.X(p.x) - px) < w + txW(p.lab, u * 1.05) / 2 + u * .5); sp.push(pillS(ky + "sqX" + z, px, F.y + u * (low ? 3.2 : 1.86), h, u * 1.05, "#f5f3ff", "#c4b5fd", SQC.k, { o:op * q * qa })); } };
      if(!go) { const same = A.al === B.al && A.sl === B.sl; if(same || t >= 1) lab(B, xb, 1, ""); else { lab(A, xa, 1 - seg(t, 0, .5), "a"); lab(B, xb, seg(t, .5, 1), ""); } } else { lab(A, xa, la, "a"); lab(B, xb, lb, ""); }
      if(B.hd && t >= 1){ sp.push(hdlS(ky + "sqH", [F.X(xb), F.y], COL.live, u * .56)); } else sp.push(dotS(ky + "sqD", [F.X(x), F.y], SQC.s, u * .42, { o:op * qa, z:4 }));
    }
    if(B.hd && t >= 1 && op === 1) G.sl = { F, y:F.y, x:xb, h:Math.abs(xb) * F.U };
    return F;
  }

  /* ---------------- closing in: rows of lines, each one ten times closer ---------------- */
  const dpR = r => { const w = r[1] - r[0]; return w > 1.5 ? 0 : w > .5 ? 1 : w > .05 ? 2 : w > .005 ? 3 : 4; }, stR = r => { const w = r[1] - r[0]; return w > 1.5 ? 1 : n9(w / 10); }, fxT = (v, r) => { const d = dpR(r), s = Math.abs(v).toFixed(d); return (v < 0 ? MINUS : "") + (Math.abs(v - r[0]) < 1e-9 || Math.abs(v - r[1]) < 1e-9 ? String(+s) : s); };
  function zmG(b, M){
    const u = G.u, n = M.rows.length, big = M.sq ? b.h * (n > 2 ? .3 : n > 1 ? .42 : .64) : 0, rh = (b.h - big) / n, mL = u * 3.7, mR = u * 1.7, x0 = b.x + mL, x1 = b.x + b.w - mR;
    return M.rows.map((r, i) => { let X0 = x0, X1 = x1; const y = b.y + big + rh * i + (i === 0 && M.sq ? Math.min(rh - u * 2.1, u * (n > 1 ? 1.4 : 2)) : Math.min(rh - u * 2.1, Math.max(u * 3.7, rh * .6))); if(i === 0 && M.sq){ const U = Math.min((x1 - x0) / (r[1] - r[0]), (y - b.y - u * 1.9) / Math.sqrt(M.c) * (Math.sqrt(M.c) / Math.max(Math.sqrt(M.c), M.gm || 0))), w = U * (r[1] - r[0]); X0 = x0 + (x1 - x0 - w) / 2; X1 = X0 + w; } return { r, i, y, x0:X0, x1:X1, U:(X1 - X0) / (r[1] - r[0]), X:v => X0 + (v - r[0]) / (r[1] - r[0]) * (X1 - X0), V:x => r[0] + (x - X0) / (X1 - X0) * (r[1] - r[0]) }; });
  }
  const zmR = f => Object.assign(f, { U:(f.x1 - f.x0) / (f.r[1] - f.r[0]), X:v => f.x0 + (v - f.r[0]) / (f.r[1] - f.r[0]) * (f.x1 - f.x0), V:x => f.r[0] + (x - f.x0) / (f.x1 - f.x0) * (f.r[1] - f.r[0]) });
  function zmE(b, M, F){
    F = F || zmG(b, M); const u = G.u, E = {}, rt = (M.neg ? -1 : 1) * Math.sqrt(M.c), fs = u * .92, cA = v => sqA(v) < M.c ? "#1d4ed8" : sqA(v) > M.c ? "#c2410c" : COL.ans;
    F.forEach((f, i) => {
      const last = i === F.length - 1, st = stR(f.r), N = Math.round((f.r[1] - f.r[0]) / st), px = f.U * st, wL = Math.max(...[f.r[0], f.r[1]].map(v => txW(fxT(v + (dpR(f.r) ? st : 0), f.r), fs))) + 5, every = px > wL ? 1 : px * 2 > wL ? 2 : 5; let s = `<path d="M${f1(f.x0 - u * .35)} ${f1(f.y)}H${f1(f.x1 + u * .35)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; const L = [];
      for(let j = 0; j <= N; j++){ const v = n9(f.r[0] + j * st), x = f.X(v), e = j === 0 || j === N || v === 0; s += `<path d="M${f1(x)} ${f1(f.y - u * (e ? .5 : .28))}V${f1(f.y + u * (e ? .5 : .28))}" stroke="${e ? COL.line : COL.soft}" stroke-width="${e ? 2.6 : 1.6}"/>`; if(j % every === 0 && (N - j >= every || j === N) || j === N) L.push({ x, y:f.y + u * 1.55, h:fxT(v, f.r), a:"middle" }); }
      E["r" + i] = [rawS("zr" + i, s, { z:2 }), { t:"nums", k:"zn" + i, list:L, fs, z:1, x:f.x0 }, txS("zx" + i, i === 0 && M.sq ? f.x0 - u * 1.1 : b.x + u * 1.6, f.y + u * 1.55, "~x~", { fs:u * 1.02, c:COL.times, a:"end", fix:true, own:true, z:3 }), ...(i === 0 && M.sq ? [] : [txS("zA" + i, b.x + u * 1.9, f.y - u * .95, "~x~^{2}", { fs:u * 1.02, c:COL.tealD, a:"end", fix:true, own:true, z:3 })])];
      /* the areas above the line: the two ends, and every place that was tried */
      const T = i === 0 && M.sq ? [] : [...new Set([f.r[0], f.r[1]].concat(last ? (M.tr || []).concat(M.x == null ? [] : [M.x], M.sg || []) : F[i + 1] ? F[i + 1].r : []).map(n9))].filter(v => !(last && M.hf === v) && v >= f.r[0] - 1e-9 && v <= f.r[1] + 1e-9).sort((a, c) => a - c); let pv = -1e9, up = 0;
      T.forEach(v => { const h = nS(sqA(v)), w = txW(h, fs), sd = last && M.sg ? v === n9(M.sg[0]) ? -1 : v === n9(M.sg[1]) ? 1 : 0 : last && M.tg && Math.abs(f.X(v) - f.X(rt)) < w / 2 + 5 ? Math.sign(v - rt) : 0, x = f.X(v) + sd * (w / 2 - u * .25); if(x - w / 2 < pv + 5){ up = up ? 0 : 1; } else up = 0; if(!up) pv = x + w / 2; if(up && last && M.hf != null) return; E["a" + i + "_" + v + (up ? "u" : "")] = [txS("za" + i + "_" + v, x, f.y - u * (.95 + up * 1.1), h, { fs, c:cA(v), fix:true, own:true, z:3 })].concat(up ? [rawS("zq" + i + "_" + v, `<path d="M${f1(x)} ${f1(f.y - u * 1.9)}V${f1(f.y - u * .5)}" stroke="#cbd5e1" stroke-width="1.2"/>`, { z:0 })] : []); });
      const sg = last ? M.sg : F[i + 1] && F[i + 1].r; if(sg) E["s" + i + "_" + sg[0] + "_" + sg[1]] = [rawS("zs" + i, `<path d="M${f1(f.X(sg[0]))} ${f1(f.y)}H${f1(f.X(sg[1]))}" stroke="${SQC.ts}" stroke-opacity=".5" stroke-width="${f1(u * .62)}"/>`, { z:1 })];
      if(!last){ const g = F[i + 1], a = f.X(g.r[0]), c = f.X(g.r[1]), y1 = f.y + u * 2, y2 = g.y - u * 2.1; if(y2 > y1 + 3) E["z" + i] = [rawS("zz" + i, `<path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}H${f1(g.x1)}L${f1(c)} ${f1(y1)}Z" fill="${SQC.ts}" fill-opacity=".07"/><path d="M${f1(a)} ${f1(y1)}L${f1(g.x0)} ${f1(y2)}M${f1(c)} ${f1(y1)}L${f1(g.x1)} ${f1(y2)}" stroke="${SQC.ts}" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 5" fill="none"/>`, { z:0 })]; }
      if(M.tg && rt >= f.r[0] - 1e-9 && rt <= f.r[1] + 1e-9 && !(i === 0 && M.sq)){ const x = f.X(rt), h = M.nm && last ? M.nm : null; E["t" + i + (h || "")] = [rawS("zt" + i, `<path d="M${f1(x)} ${f1(f.y - u * 2.75)}V${f1(f.y + u * .55)}" stroke="${SQC.ts}" stroke-width="2.8"/>`, { z:3 }), pillS("zp" + i, clamp(x, f.x0, f.x1), f.y - u * 3, nS(M.c), u * .98, SQC.t, "#f9a8d4", SQC.tk)].concat(h ? [pillS("zh" + i, x, f.y + u * 1.72, h, u * 1.02, SQC.t, "#f9a8d4", SQC.tk)] : []); }
      if(last && M.hf != null){ const x = f.X(M.hf), h = nS(sqA(M.hf)); E["h" + i] = [rawS("zf" + i, `<path d="M${f1(x)} ${f1(f.y - u * 1.75)}V${f1(f.y + u * .7)}" stroke="${COL.times}" stroke-width="2.6" stroke-dasharray="4 3"/>`, { z:3 }), pillS("zg" + i, x, f.y - u * 2.02, h, u * .92, "#f5f3ff", "#c4b5fd", SQC.k), pillS("zk" + i, x, f.y + u * 1.62, nS(M.hf), u * .92, "#f5f3ff", "#c4b5fd", SQC.k)]; }
      if(last && M.mk) M.mk.forEach((v, j) => { E["m" + v] = [dotS("zm" + j, [f.X(v), f.y], COL.times, u * .36, { z:3 })]; });
      if(last && M.x != null){ const x = f.X(M.x); E["x"] = [M.hd ? hdlS("zH", [x, f.y], COL.live, u * .52) : dotS("zD", [x, f.y], SQC.s, u * .4, { z:4 }), pillS("zX", x, f.y + u * 1.62, fxT(M.x, f.r), u * .98, "#f5f3ff", "#c4b5fd", SQC.k)]; if(M.hd) G.sl = { F:f, y:f.y, x:M.x, h:0 }; }
      if(i === 0 && M.sq && M.xq && M.x != null && !(M.tq && M.x === 0)){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; sqLab(q, "zXl", S0, M.x, `area ${nS(sqA(M.x))}`, SQC.k, 1); E.xq = [rawS("zXq", oneSq(S0, M.x, SQC.f, SQC.s, 0), { z:0 })].concat(q); }
      if(i === 0 && M.sq){ const S0 = Object.assign({}, f, { lo:f.r[0], hi:f.r[1] }), q = []; (M.gh || []).forEach((g, j) => { E["g" + g.s] = [rawS("zgh" + j, oneSq(S0, g.s, "none", COL.soft, 0, "7 5"), { z:1 }), j === 0 ? txS("zgl0", S0.X(0) + u * .45, f.y - u * .55, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 }) : txS("zgl1", S0.X(g.s) + u * .4, f.y - g.s * S0.U + u * .75, g.lab, { fs, c:"#475569", a:"start", fix:true, own:true, z:3 })]; }); if(M.tq && M.xq && M.x != null) E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), "none", SQC.ts, 0, "7 5"), { z:1 })]; else if(M.tq){ sqLab(q, "zql", S0, Math.sqrt(M.c), `area ${nS(M.c)}`, SQC.tk, 1, true); E.tq = [rawS("ztq", oneSq(S0, Math.sqrt(M.c), SQC.t, SQC.ts, 0), { z:0 })].concat(q); } }
    });
    return E;
  }
  /* the rows that are in both pictures glide to their new places */
  function zmS(sp, b, A, B, t, o){
    if(A === B || t >= 1){ mixK(sp, {}, zmE(b, B), 1, o && o.o); return; }
    const FA = zmG(b, A), FB = zmG(b, B), mix = (P, Q) => P.map((f, i) => { const g = Q[i]; if(!g || g.r[0] !== f.r[0] || g.r[1] !== f.r[1]) return f; const [a, c] = P === FA ? [f, g] : [g, f]; return zmR(Object.assign({}, f, { y:lerp(a.y, c.y, t), x0:lerp(a.x0, c.x0, t), x1:lerp(a.x1, c.x1, t) })); }); mixK(sp, zmE(b, Object.assign({}, A, { hd:false }), mix(FA, FB)), zmE(b, B, mix(FB, FA)), t, o && o.o);
  }

  /* ---------------- equal squares ---------------- */
  function cpG(b, M){ const u = G.u, d = M.d || 0, n = d ? 1 : M.a, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2, s = Math.min((b.w - u * 2) / (cols * 1.1), (b.h - u * 6.4) / (rows * 1.1), u * (d ? 15 : 9.5)), g = s * .1, w = cols * s + (cols - 1) * g, h = rows * s + (rows - 1) * g, x0 = b.x + (b.w - w) / 2, y0 = b.y + u * 3.2 + Math.max(0, (b.h - u * 6.4 - h) / 2); return { s, g, w, h, x0, y0, n, d, P:Array.from({ length:n }, (_, i) => [x0 + (i % cols) * (s + g), y0 + Math.floor(i / cols) * (s + g)]) }; }
  function cpE(b, M){
    const u = G.u, g = cpG(b, M), E = {}, fs = Math.min(u * 1.7, g.s * .34);
    if(g.d){ const w = g.s / g.d, all = M.one, [x, y] = g.P[0]; E["d" + (all ? 1 : 0)] = [rawS("cd", boxR(x, y, g.s, g.s, all ? SQC.f : "#fff", SQC.s, 2.6, all ? "" : "7 5") + boxR(x, y, w, g.s, SQC.f, SQC.s, 2.6) + Array.from({ length:g.d - 1 }, (_, i) => `<path d="M${f1(x + w * (i + 1))} ${f1(y)}V${f1(y + g.s)}" stroke="${SQC.s}" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="6 5"/>`).join(""), { z:1 }), all ? txS("cl", x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:SQC.k, fix:true, own:true, z:3, bg:"#ede9fe" }) : txS("cl", x + w / 2, y + g.s / 2 + fs * .35, M.lab, { fs:Math.min(fs, w * .5), c:SQC.k, fix:true, own:true, z:3 })]; }
    else g.P.forEach(([x, y], i) => { const off = M.one && i > 0; E["c" + i + (off ? "o" : "") + M.lab] = [rawS("cq" + i, boxR(x, y, g.s, g.s, off ? "#f8fafc" : SQC.f, off ? COL.faint : SQC.s, off ? 2 : 2.6, off ? "6 5" : ""), { z:1 }), txS("ct" + i, x + g.s / 2, y + g.s / 2 + fs * .35, M.lab, { fs, c:off ? COL.soft : SQC.k, fix:true, own:true, z:3, halo:false })]; });
    if(M.tot){ const y = g.y0 - u * .75, x0 = g.x0, x1 = g.d && !M.one ? g.x0 + g.s / g.d : g.x0 + (M.one && !g.d ? g.s : g.w); E["t" + M.tot + (M.one ? 1 : 0)] = [rawS("cb", `<path d="M${f1(x0)} ${f1(y + u * .4)}V${f1(y)}H${f1(x1)}V${f1(y + u * .4)}" stroke="${COL.soft}" stroke-width="2.2" fill="none"/>`, { z:1 }), txS("cT", Math.max((x0 + x1) / 2, b.x + txW(M.tot, u * 1.25) / 2 + 4), y - u * .55, M.tot, { fs:u * 1.25, c:COL.ink, fix:true, own:true, z:3 })]; }
    if(M.cap) E["k" + M.cap] = [txS("cC", b.x + b.w / 2, g.y0 + g.h + u * 1.9, M.cap, { cls:"ui", fs:u * 1.02, c:COL.muted, fix:true, own:true, z:3 })];
    return E;
  }
  const cpS = (sp, b, A, B, t, o) => mixK(sp, A === B || t >= 1 ? {} : cpE(b, A), cpE(b, B), A === B ? 1 : t, o && o.o);
  /* small ones to choose from: n equal squares, one square n times as wide, a strip n wide and x high, part of a square */
  function miniC(kind, n, w, h){
    w = w || 210; h = h || 74; const c = SQC.s, T = (x, y, s, fs) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs}" text-anchor="middle" style="font-family:var(--mathFont);font-weight:700" fill="${SQC.k}">${s}</text>`, x2 = `<tspan font-style="italic">x</tspan><tspan dy="-.42em" font-size=".66em">2</tspan>`, xi = `<tspan font-style="italic">x</tspan>`; let s = "";
    if(kind === "sqs"){ const a = Math.min(h * .62, (w - 12) / (n * 1.14)), W = n * a * 1.14 - a * .14, x0 = (w - W) / 2, y = (h - a) / 2; for(let i = 0; i < n; i++) s += boxR(x0 + i * a * 1.14, y, a, a, SQC.f, c, 2) + (a > 17 ? T(x0 + i * a * 1.14 + a / 2, y + a / 2 + 5, x2, Math.min(16, a * .52).toFixed(1)) : ""); }
    else if(kind === "big"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + a * i / n)} ${f1(y)}V${f1(y + a)}M${f1(x)} ${f1(y + a * i / n)}H${f1(x + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; s += T(x + a / 2, h - 1, n + xi, 13) + T(x + a + 14, y + a / 2 + 4, n + xi, 13); }
    else if(kind === "strip"){ const W = Math.min(w * .7, 26 * n), a = h * .2, x = (w - W) / 2, y = h * .32; s += boxR(x, y, W, a, SQC.f, c, 2); for(let i = 1; i < n; i++) s += `<path d="M${f1(x + W * i / n)} ${f1(y)}V${f1(y + a)}" stroke="${c}" stroke-opacity=".4" stroke-width="1.2"/>`; for(let i = 0; i < n; i++) s += T(x + W * (i + .5) / n, y + a + 15, xi, 14); s += T(x - 10, y + a / 2 + 5, "1", 13); }
    else if(kind === "part"){ const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y, a / n, a, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    else { const a = h * .8, x = (w - a) / 2, y = h * .06; s += boxR(x, y, a, a, "#fff", c, 1.8, "5 4") + boxR(x, y + a - a / n, a / n, a / n, SQC.f, c, 2) + T(x + a / 2, h - 1, xi, 14) + T(x + a + 9, y + a / 2 + 4, xi, 14); }
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
  }

  /* ---------------- the areas stood up ---------------- */
  function cvS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, u = G.u, M = B, R = M.R, top = Math.max(R * R, M.c * 1.08), lo = Math.min(0, M.c * 1.5), H = b.h - u * 4.6, k = H / (top - lo), U = (b.w - u * 3.4) / (2 * R), cx = b.x + b.w / 2 + u * .4, y0 = b.y + u * 1.8 + top * k, X = v => cx + v * U, Y = a => y0 - a * k, n = Math.floor(R), st = U * 1 > u * 1.7 ? 1 : 2; let s = "";
    for(let i = -n; i <= n; i++){ const h = i * i * k * seg(t, .1 + .3 * Math.abs(i) / (n + 1), .6 + .3 * Math.abs(i) / (n + 1)); if(i) s += boxR(X(i) - U * .3, y0 - h, U * .6, h, SQC.f, SQC.s, 1.8); }
    s += `<path d="M${f1(X(-R))} ${f1(y0)}H${f1(X(R))}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`; sp.push(rawS("cvB", s, { z:0, o:op })); const L = []; for(let i = -n; i <= n; i++) if(i % st === 0) L.push({ x:X(i), y:y0 + u * 1.5, h:nS(i), a:"middle" }); sp.push({ t:"nums", k:"cvN", list:L, fs:u * .95, o:op, z:1 });
    const q = seg(t, .6, 1), P = []; for(let i = 0; i <= 80; i++){ const x = lerp(-R, R, i / 80); P.push([X(x), Y(x * x)]); } sp.push(plS("cvC", P, COL.times, { sw:3.4, z:2, soft:true, o:op * q }));
    sp.push(rawS("cvL", `<path d="M${f1(X(-R))} ${f1(Y(M.c))}H${f1(X(R))}" stroke="${SQC.ts}" stroke-width="3"/>`, { z:2, o:op * q }), txS("cvT", M.c < 0 ? X(-R) : X(0), Y(M.c) - u * (M.c ? .55 : 1.5), `area ${nS(M.c)}`, { fs:u * 1.05, c:SQC.tk, a:M.c < 0 ? "start" : "middle", fix:true, own:true, z:3, o:op * q }));
    if(M.c >= 0){ const r = Math.sqrt(M.c); (r > 1e-9 ? [-r, r] : [0]).forEach((v, i) => { const lb = M.labs ? M.labs[i] : nS(v); sp.push(dotS("cvD" + i, [X(v), Y(M.c)], COL.ans, u * .42, { z:3, o:op * q }), rawS("cvG" + i, `<path d="M${f1(X(v))} ${f1(Y(M.c))}V${f1(y0)}" stroke="${COL.ans}" stroke-width="2" stroke-dasharray="4 4"/>`, { z:2, o:op * q }), pillS("cvP" + i, X(v) + (r > 1e-9 && 2 * r * U < txW(lb, u * 1.02) + u * 1.4 ? (i ? 1 : -1) * (txW(lb, u * 1.02) / 2 + u * .5 - r * U) : 0), y0 + u * 1.6, lb, u * 1.02, "#dcfce7", "#86efac", "#14532d", { o:op * q })); }); }
  }


  /* ================= relate/powers.js: what an index does (Stage 4 Indices, 28 December 2026) =================
     After parts.js and sqline.js. Every picture is a state, and is drawn on its way from one state to another: f(sp, b, A, B, t, o).
       H("2 × 3^2") a row of maths as HTML (^2 or ^{12} an index, ? an empty box) · TB("2^3") the same for the board · pwV(b, n) its value · timesS(b, n) "2 × 2 × 2"
       gcS  { m:"gc", P:[panel, …] }   rings that grow. A panel is { b, n, rg, cap }: b^n dots, b in each ring, b rings in each ring after that; rg:[2, 4] only some of the rings (four 2s ringed in pairs is two 4s)
              or { add:true, b, k, cap }: k rings of b dots side by side, none inside another. From n to n + 1 the whole picture shrinks into the first ring, and the others come out of it
       rsS  { m:"rs", b, n, a, mx, h, d, cap }   b^n small cubes: n = 1 a row, 2 a square, 3 a cube, 4 a row of those cubes, 5 a square of them, 6 a cube of them. mx the highest n there has to be room for (so the size stays the same)
              h, d: how many rows, how many layers there are so far (while a class stacks them) · a copies of it (3 × 10^4) · g:[2, 2, 2] cubes of b^3 in another arrangement
       pvS  { m:"pv", D:[ones, tens, hundreds, thousands], on, cap }   a number in place value blocks, with the power of 10 under each column
       bsS  { m:"bs", P:[panel, …], ex, hl }   squares made of tiles, all to one scale. A panel is { L:[part, …], cap }: part ["sq", n, k] a square with a side of n, cut into squares with a side of k · ["lo", c] c loose tiles · ["sp", a, n] a square with a side of a + n, in its four parts · ["tk", c, n] c tiles with a square of n × n taken away
              ex:[[words, kind], …] the expression above them (kind i: an index), hl:[from, to] what the index belongs to
     mini(kind, b) small pictures to choose from: "row", "sq", "cube", "rowc", "sqc", "cubec" */
  const PWK = { b:"#6d28d9", i:"#c2410c" }, RNG = [["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#ede9fe", "#7c3aed"], ["#dbeafe", "#2563eb"], ["#fce7f3", "#db2777"], ["#dcfce7", "#16a34a"], ["#f1f5f9", "#64748b"]];
  const pwV = (b, n) => Math.round(Math.pow(b, n)), timesS = (b, n) => n < 1 ? "1" : Array(n).fill(nS(b)).join(" × ");
  const H = s => `<span class="nw eqn">${String(s).replace(/-/g, MINUS).replace(/([\d\u202F]+|\)|\?)\^(\{[^}]*\}|\d+|\?)/g, (m, a, n) => { const q = n.replace(/[{}]/g, ""); return `${a === ")" ? a : a === "?" ? '<i class="gapB"></i>' : `<span class="pB">${a}</span>`}<sup class="pI">${q === "?" ? '<i class="gapB sm"></i>' : q}</sup>`; }).replace(/(^|[\s(])\?(?=$|[\s^)])/g, '$1<i class="gapB"></i>')}</span>`;
  const TB = s => String(s).replace(/-/g, MINUS).replace(/\^(\{[^}]*\}|\d+)/g, (m, n) => `^{${n.replace(/[{}]/g, "")}}`);
  /* words on the board that shrink to fit a width */
  const fitS = (sp, key, x, y, h, w, fs, o) => { const f = Math.min(fs, w / Math.max(.5, txW(h, 1, o && o.cls))); sp.push(txS(key, x, y, h, Object.assign({ fs:f, fix:true, own:true, z:3 }, o || {}))); return f; };
  /* two sets of words in one place: the old ones go, then the new ones come */
  const swapC = (a, b, t, f) => { if(a === b || t >= 1){ if(b) f(b, 1, ""); return; } if(a) f(a, 1 - seg(t, 0, .3), "~"); if(b) f(b, seg(t, .6, 1), ""); };

  /* ---------------- rings that grow ---------------- */
  /* b circles that fit in a circle with a radius of 1: their radius and their middles */
  function packC(b){
    if(b === 1) return { r:.72, p:[[0, 0]] };
    const c = b > 6, m = c ? b - 1 : b, s = Math.sin(Math.PI / m), r = s / (1 + s), p = c ? [[0, 0]] : []; for(let i = 0; i < m; i++){ const a = -Math.PI / 2 + i * 2 * Math.PI / m + (b === 4 ? Math.PI / 4 : 0); p.push([(1 - r) * Math.cos(a), (1 - r) * Math.sin(a)]); } return { r, p };
  }
  /* twos are long rings, side by side and then one above the other, so that 64 dots still fit. Sizes with a dot's place as 1 */
  const padB = l => .13 + .06 * l, SZB = [[1, 1]]; for(let l = 1; l < 8; l++){ const [w, h] = SZB[l - 1], p = padB(l); SZB.push(l % 2 ? [2 * w + 3 * p, h + 2 * p] : [w + 2 * p, 2 * h + 3 * p]); }
  const unB = l => 2 / Math.max(...SZB[l]), KDC = new Map(), LAYC = new Map(), dotF = n => n < 4 ? .5 : n === 4 ? .58 : .68;   // dots a little larger when there are many
  /* the b things inside a ring of level l: f how large each one is, p where its middle is. A ring's long side goes from −1 to 1 */
  function kidC(b, l){ const key = b + "/" + l; let k = KDC.get(key); if(k) return k; if(b === 2){ const p = padB(l), [w, h] = SZB[l - 1], u = unB(l), d = ((l % 2 ? w : h) + p) / 2 * u; k = { f:u / unB(l - 1), p:l % 2 ? [[-d, 0], [d, 0]] : [[0, -d], [0, d]] }; } else { const q = packC(b); k = { f:q.r * .92, p:q.p }; } KDC.set(key, k); return k; }
  const extC = (b, n) => b === 2 ? SZB[n].map(v => v * unB(n) / 2) : [1, 1];   // half its width and half its height
  /* everything in a ring: rings by level (1 is the smallest) and dots */
  function layC(b, n){
    const key = b + "/" + n; let L = LAYC.get(key); if(L) return L; L = { rings:{}, dots:[] };
    const rec = (l, x, y, r) => { if(l === 0){ L.dots.push([x, y, r * .5]); L.cr = r; return; } (L.rings[l] = L.rings[l] || []).push([x, y, r]); const k = kidC(b, l); k.p.forEach(q => rec(l - 1, x + q[0] * r, y + q[1] * r, k.f * r)); }; rec(n, 0, 0, 1);
    const f = v => +v.toFixed(5), c = (q, z) => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}"${z}/>`; L.sv = {}; Object.keys(L.rings).forEach(l => { L.sv[l] = L.rings[l].map(q => shpC(b, +l, q)).join(""); }); L.ds = L.dots.map(q => c(q, "")).join(""); LAYC.set(key, L); return L;
  }
  const shpC = (b, l, q, z) => { const f = v => +v.toFixed(5); if(b !== 2) return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(q[2])}" vector-effect="non-scaling-stroke"/>`; const [w, h] = extC(b, l).map(v => v * q[2]); return `<rect x="${f(q[0] - w)}" y="${f(q[1] - h)}" width="${f(2 * w)}" height="${f(2 * h)}" rx="${f(Math.min(w, h) * (l === 1 ? 1 : .5))}" vector-effect="non-scaling-stroke"/>`; };
  const grpC = (x, y, r, inn) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${r.toFixed(3)})">${inn}</g>`;
  /* one picture of b^n dots, its middle at x, y */
  function oneC(sp, key, x, y, R, b, n, rg, op, rb, tr, df){
    const L = layC(b, n), sw = l => (l === n ? 2.6 : 2).toFixed(1); for(let l = n; l >= 1; l--){ const on = !rg || rg.includes(l) ? 1 : 0, was = !rb || rb.includes(l) ? 1 : 0, o = op * lerp(was, on, tr == null ? 1 : tr); if(o > .01) sp.push(rawS(`${key}r${l}`, grpC(x, y, R, `<g fill="${RNG[l - 1][0]}" stroke="${RNG[l - 1][1]}" stroke-width="${sw(l)}">${L.sv[l]}</g>`), { z:1, o })); }
    const f = (df || dotF(n)) - .5; sp.push(rawS(key + "d", grpC(x, y, R, `<g fill="#1e293b"${f > .001 ? ` stroke="#1e293b" stroke-width="${(f * L.cr).toFixed(5)}"` : ""}>${L.ds}</g>`), { z:1, o:op }));
  }
  const gcBox = (b, P) => { const u = G.u, cp = u * 2.5, n = P.length; if(n === 1) return [{ x:b.x, y:b.y, w:b.w, h:b.h - cp, cy:b.y + b.h - cp }]; const row = b.w > b.h * .72, g = u * 1.2; return P.map((p, i) => row ? { x:b.x + i * (b.w + g) / n, y:b.y, w:(b.w + g) / n - g, h:b.h - cp, cy:b.y + b.h - cp } : { x:b.x, y:b.y + i * b.h / n, w:b.w, h:b.h / n - cp, cy:b.y + (i + 1) * b.h / n - cp }); };
  /* one ring of 2 or 3 on its own is as large as it will be when there are 2 or 3 of them, so nothing shrinks (and two very large dots in a ring look like a face) */
  const cirIn = (q, b, n) => { const e = b ? extC(b, n) : [1, 1], R0 = Math.min(q.w / 2 / e[0], q.h / 2 / e[1]) * .97, R = n === 1 && (b === 2 || b === 3) ? Math.min(R0, cirIn(q, b, 2).R * kidC(b, 2).f) : R0; return { x:q.x + q.w / 2, y:q.y + q.h / 2, R }; };
  const capC = (sp, key, q, a, b, t, op) => swapC(a, b, t, (h, p, k) => { if(p > .02) fitS(sp, key + "c" + k, q.x + q.w / 2, q.cy + G.u * 1.6, TB(h), q.w, G.u * 1.45, { c:COL.ink, o:op * p }); });
  /* k rings of b dots, none inside another: like the smallest rings of the picture beside it, when there is one */
  function addC(sp, key, q, b, k, op, like, ka, t){
    const n = Math.max(k, ka || 0), hy = extC(b, 1)[1], dw = 2.14, dh = 2.14 * hy, fit = c => Math.min(q.w / (c * dw), q.h / (Math.ceil(n / c) * dh)); let best = 0; for(let c = 1; c <= n; c++) best = Math.max(best, fit(c)); let r = Math.min(best, like || 1e9, G.u * 4.4); if(like && r < G.u * .9) r = Math.min(best, G.u * .9);
    const OK = []; for(let c = 1; c <= n; c++) if(fit(c) >= r - 1e-6) OK.push(c); let c = OK[0]; OK.forEach(z => { const a = z => Math.abs(Math.log(z * dw / (Math.ceil(n / z) * dh))) + (n % z ? .35 : 0); if(a(z) < a(c)) c = z; }); if(n <= 5 && OK.includes(n) && hy > .8) c = n; const rw = Math.ceil(n / c), D = r * dw, E = r * dh, y0 = q.y + q.h / 2 - rw * E / 2;
    for(let i = 0; i < n; i++){ const j = Math.floor(i / c), m = j === rw - 1 ? n - j * c : c, x = q.x + q.w / 2 - m * D / 2 + (i % c + .5) * D, y = y0 + (j + .5) * E, o = i < k ? i < (ka == null ? k : ka) ? 1 : seg(t, .3, 1) : 1 - seg(t, 0, .5); if(o > .01) oneC(sp, `${key}a${i}`, x, y, r, b, 1, null, op * o); }
  }
  function gcS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, Pa = A.P, Pb = B.P, Qa = gcBox(b, Pa), Qb = gcBox(b, Pb), z = t >= 1, small = (P, Q) => { const i = P.findIndex(p => !p.add); return i < 0 ? null : cirIn(Q[i], P[i].b, P[i].n).R * layC(P[i].b, P[i].n).rings[1][0][2]; };
    const one = (key, q, p, o1, rb, tr) => { const C = cirIn(q, p.b, p.n); oneC(sp, key, C.x, C.y, C.R, p.b, p.n, p.rg, o1, rb, tr); };
    Pb.forEach((p, i) => {
      const w = Pa[i], qb = Qb[i], qa = w ? Qa[i] : qb, q = z ? qb : { x:lerp(qa.x, qb.x, t), y:lerp(qa.y, qb.y, t), w:lerp(qa.w, qb.w, t), h:lerp(qa.h, qb.h, t), cy:lerp(qa.cy, qb.cy, t) }, key = "g" + i, nw = w ? 1 : seg(t, .4, 1); if(!w && nw < .01) return;
      if(p.add){ if(w && w.add && w.b === p.b) addC(sp, key, q, p.b, p.k, op, small(Pb, Qb), w.k, z ? 1 : t); else { if(w && !z) one(key + "o", q, w, op * (1 - seg(t, 0, .4))); addC(sp, key, q, p.b, p.k, op * (w && !z ? seg(t, .4, 1) : nw), small(Pb, Qb)); } }
      else if(z || !w || w.add || w.b !== p.b || Math.abs(w.n - p.n) > 1){ if(w && !z){ if(w.add) addC(sp, key + "o", q, w.b, w.k, op * (1 - seg(t, 0, .4)), null); else one(key + "o", q, w, op * (1 - seg(t, 0, .4))); } one(key, q, p, op * (w && !z ? seg(t, .4, 1) : nw)); }
      else if(w.n === p.n) one(key, q, p, op, w.rg, seg(t, .1, .9));
      else { const up = p.n > w.n, lo = up ? w.n : p.n, e = up ? t : 1 - t, k = kidC(p.b, lo + 1), Ca = cirIn(q, p.b, lo), Cb = cirIn(q, p.b, lo + 1), a = ease(seg(e, 0, .62)), f = Cb.R * k.f, at = j => [Cb.x + k.p[j][0] * Cb.R, Cb.y + k.p[j][1] * Cb.R], T0 = [lerp(Ca.x, at(0)[0], a), lerp(Ca.y, at(0)[1], a), lerp(Ca.R, f, a)], ro = seg(e, .5, .9);   // the whole picture goes into the first ring, and the others come out of it
        if(ro > .01) sp.push(rawS(`${key}r${lo + 1}`, grpC(Cb.x, Cb.y, Cb.R, `<g fill="${RNG[lo][0]}" stroke="${RNG[lo][1]}" stroke-width="2.6">${shpC(p.b, lo + 1, [0, 0, 1])}</g>`), { z:1, o:op * ro }));
        k.p.forEach((q0, j) => { const m = ease(seg(e, .3, .95)), P = j ? at(j) : null, x = j ? lerp(T0[0], P[0], m) : T0[0], y = j ? lerp(T0[1], P[1], m) : T0[1], r = j ? lerp(T0[2], f, m) : T0[2], oo = j ? seg(e, .3, .5) : 1; if(oo > .01) oneC(sp, `${key}k${j}`, x, y, r, p.b, lo, null, op * oo, null, null, lerp(dotF(lo), dotF(lo + 1), e)); }); }
      capC(sp, key, q, w && w.cap, p.cap, z ? 1 : t, op * nw);
    });
    if(!z) Pa.slice(Pb.length).forEach((w, i) => { const q = Qa[Pb.length + i], oo = op * (1 - seg(t, 0, .4)); if(w.add) addC(sp, "gx" + i, q, w.b, w.k, oo, small(Pa, Qa)); else one("gx" + i, q, w, oo); capC(sp, "gx" + i, q, w.cap, w.cap, 1, oo); });
  }

  /* ---------------- a row, a square, a cube ---------------- */
  const DX = .4, DY = .34, CB = { f:"#ddd6fe", t:"#f5f3ff", s:"#c4b5fd", l:"#6d28d9" };
  /* a block w across, h up and d back, its front corner at x, y (the bottom left); U is the size of a small cube. cells: lines round every small cube */
  function blkO(x, y, U, w, h, d, cells, C){
    C = C || CB; const W = w * U, h1 = h * U, dx = d * U * DX, dy = d * U * DY, p = (a, b) => `${f1(a)} ${f1(b)}`; let s = `<path d="M${p(x, y - h1)}L${p(x + dx, y - h1 - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.t}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${p(x + W, y)}L${p(x + W + dx, y - dy)}L${p(x + W + dx, y - h1 - dy)}L${p(x + W, y - h1)}Z" fill="${C.s}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/><rect x="${f1(x)}" y="${f1(y - h1)}" width="${f1(W)}" height="${f1(h1)}" fill="${C.f}" stroke="${C.l}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if(cells && U >= 2.6){ let g = ""; for(let i = 1; i < w - 1e-6; i++) g += `M${p(x + i * U, y)}V${f1(y - h1)}l${p(dx, -dy)}`; for(let i = 1; i < h - 1e-6; i++) g += `M${p(x, y - i * U)}H${f1(x + W)}l${p(dx, -dy)}`; for(let i = 1; i < d - 1e-6; i++){ const a = i * U * DX, c = i * U * DY; g += `M${p(x + a, y - h1 - c)}h${f1(W)}v${f1(h1)}`; } if(g) s += `<path d="${g}" fill="none" stroke="${C.l}" stroke-opacity="${U < 7 ? .32 : .62}" stroke-width="${U < 7 ? .8 : 1.2}"/>`; }
    return s;
  }
  const spanO = (w, h, d) => [w + d * DX, h + d * DY], tierO = n => n > 3 ? 2 : 1, shpO = (n, b) => { const k = n < 1 ? 0 : (n - 1) % 3 + 1; return [k > 0 ? b : 1, k > 1 ? b : 1, k > 2 ? b : 1]; }, GAPO = .16;
  /* copies of one shape: the arrangement that lets them be largest */
  function copO(a, w, h, W, H){ let best = null; const g = Math.max(w, h) * .12 + .3; for(let c = 1; c <= a; c++){ const r = Math.ceil(a / c), U = Math.min(W / (c * w + (c - 1) * g), H / (r * h + (r - 1) * g)); if(!best || U > best.U + 1e-9) best = { U, c, r, g }; } return best; }
  function rsF(b, M){
    const u = G.u, cap_ = u * 2.5, H = b.h - cap_, W = b.w - u * .6, mx = Math.max(M.mx || M.n, M.n), T = tierO(M.n), S1 = M.b, a = M.a || 1; let w, h, U, full;
    if(M.g){ const big = M.b; full = spanO(M.g[0] * (1 + GAPO) - GAPO, M.g[1] * (1 + GAPO) - GAPO, M.g[2] * (1 + GAPO) - GAPO).map(v => v * big); }
    else if(T === 1){ const e = shpO(Math.min(3, mx), S1); full = spanO(...e); if(a > 1) full = spanO(...shpO(M.n, S1)); }
    else { const e = shpO(M.n, S1); full = spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * S1); }
    const C = copO(a, full[0], full[1], W, H * .98); U = Math.min(C.U, u * (T === 1 && a === 1 ? 4.2 : 9)); return { U, C, full, x:b.x + b.w / 2, y:b.y + H / 2, cy:b.y + H, W:b.w };
  }
  /* the picture itself, as [svg, …] pieces with their opacity. e: 0 → 1 the last kind of growth */
  function rsP(F, M, x0, y0, from, e){
    const S1 = M.b, U = F.U, out = [];
    if(M.g || tierO(M.n) === 2){ const g = M.g || shpO(M.n, S1), D = S1 * U * (1 + GAPO), was = from || g, cells = S1 * S1 * S1 <= 1000 && U >= 2.6 && g[0] * g[1] * g[2] <= 100; for(let k = g[2] - 1; k >= 0; k--) for(let j = 0; j < g[1]; j++) for(let i = 0; i < g[0]; i++){ const nw = i >= was[0] || j >= was[1] || k >= was[2], q = nw ? (i >= was[0] ? i : j >= was[1] ? j : k) / Math.max(1, (i >= was[0] ? g[0] : j >= was[1] ? g[1] : g[2])) : 0, o = nw ? seg(e, q * .7, q * .7 + .3) : 1; if(o > .01) out.push([blkO(x0 + i * D + k * D * DX, y0 - j * D - k * D * DY, U, S1, S1, S1, cells), o]); } return out; }
    const s = shpO(M.n, S1), h = M.h == null ? s[1] : M.h, d = M.d == null ? s[2] : M.d, f = from || [s[0], h, d]; out.push([blkO(x0, y0, U, lerp(f[0], s[0], e), lerp(f[1], h, e), lerp(f[2], d, e), true), 1]); return out;
  }
  const sizO = (F, M) => { const S1 = M.b; if(M.g || tierO(M.n) === 2) return F.full; const s = shpO(M.n, S1); return spanO(s[0], M.h == null ? s[1] : Math.max(1, M.h), M.d == null ? s[2] : Math.max(1, M.d)); };
  function rsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1, F = rsF(b, B), Fa = rsF(b, A), a = B.a || 1, put = (key, M, F1, from, e, q) => { const n = M.a || 1, sz = sizO(F1, M), w = sz[0] * F1.U, h = sz[1] * F1.U, C = F1.C, gx = C.g * F1.U, cw = F1.full[0] * F1.U, ch = F1.full[1] * F1.U; let sv = new Map(); for(let i = 0; i < n; i++){ const c = i % C.c, r = Math.floor(i / C.c), m = r === C.r - 1 ? n - r * C.c : C.c, x = n === 1 ? F1.x - w / 2 : F1.x - (m * cw + (m - 1) * gx) / 2 + c * (cw + gx) + (cw - w) / 2, y = n === 1 ? F1.y + h / 2 : F1.y - (C.r * ch + (C.r - 1) * gx) / 2 + r * (ch + gx) + (ch + h) / 2; rsP(F1, M, x, y, from, e).forEach(([s, oo]) => { const k = oo.toFixed(2); sv.set(k, (sv.get(k) || "") + s); }); } let j = 0; sv.forEach((s, k) => { sp.push(rawS(`${key}${j++}`, s, { z:1, o:op * q * +k })); }); };
    const same = JSON.stringify([A.b, A.n, A.a, A.h, A.d, A.g]) === JSON.stringify([B.b, B.n, B.a, B.h, B.d, B.g]);
    if(z || same) put("rs", B, F, null, 1, 1);
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === tierO(B.n) && Math.abs(F.U - Fa.U) < .01 && tierO(B.n) === 1){ const s = shpO(A.n, A.b), f = [s[0], A.h == null ? s[1] : A.h, A.d == null ? s[2] : A.d]; const M = Object.assign({}, B, { h:lerp(f[1], B.h == null ? shpO(B.n, B.b)[1] : B.h, t), d:lerp(f[2], B.d == null ? shpO(B.n, B.b)[2] : B.d, t) }), S0 = Object.assign({}, B, { n:3 }), w = shpO(B.n, B.b)[0], sz = spanO(lerp(f[0], w, t), Math.max(M.h, .01), Math.max(M.d, .01)); sp.push(rawS("rs0", blkO(F.x - sz[0] * F.U / 2, F.y + sz[1] * F.U / 2, F.U, lerp(f[0], w, t), M.h, M.d, true), { z:1, o:op })); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && A.n === 3 && B.n === 4 && A.h == null && A.d == null){   // the cube shrinks into the first of a row of them
      const S1 = B.b, e = ease(seg(t, 0, .55)), sa = sizO(Fa, A), sb = F.full, xa = Fa.x - sa[0] * Fa.U / 2, ya = Fa.y + sa[1] * Fa.U / 2, xb = F.x - sb[0] * F.U / 2, yb = F.y + sb[1] * F.U / 2; if(t < .55) sp.push(rawS("rs0", blkO(lerp(xa, xb, e), lerp(ya, yb, e), lerp(Fa.U, F.U, e), S1, S1, S1, true), { z:1, o:op })); else put("rs", B, F, [1, 1, 1], seg(t, .55, 1), 1); }
    else if(A.b === B.b && !A.g && !B.g && (A.a || 1) === 1 && a === 1 && tierO(A.n) === 2 && B.n === A.n + 1) { const e = seg(t, .3, 1); if(t < .3) put("rsa", A, Fa, null, 1, 1 - seg(t, .1, .3)); put("rs", B, F, shpO(A.n, A.b), e, seg(t, .1, .3)); }
    else { put("rsa", A, Fa, null, 1, 1 - seg(t, 0, .4)); put("rs", B, F, null, 1, seg(t, .4, .9)); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "rsC" + k, F.x, F.cy + G.u * 1.6, TB(h), F.W, G.u * 1.45, { c:COL.ink, o:op * p }); });
  }
  /* a number in place value blocks */
  function pvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, D = B.D, n = D.length, z = t >= 1, cp = u * 2.6, bw = b.w - u * .6, P = []; const sh = [[1, 1, 1], [1, 10, 1], [10, 10, 1], [10, 10, 10]], sz = sh.map(s => spanO(...s)), ws = D.map((d, i) => i >= 3 ? 2.3 : i === 2 ? 2 : 1.25), tot = ws.reduce((a, v) => a + v, 0); let x = b.x + u * .3; for(let i = n - 1; i >= 0; i--){ const w = bw * ws[i] / tot; P[i] = { x, w }; x += w; }
    const hh = b.h - cp - u * .4, U = Math.min(...D.map((d, i) => d ? i === 0 ? 1e9 : copO(d, sz[i][0], sz[i][1], P[i].w - u * .9, hh).U : 1e9), u * 1.2);
    D.forEach((d, i) => { const q = P[i], on = B.on == null || B.on === i, oa = A.on == null || A.on === i, f = lerp(oa ? 1 : .22, on ? 1 : .22, z ? 1 : t); if(d){ const U1 = i === 0 ? Math.min(U * 1, 40) : U, C = i === 0 ? { c:Math.min(3, d), r:Math.ceil(d / Math.min(3, d)), g:.7 } : copO(d, sz[i][0], sz[i][1], (q.w - u * .9), hh), w = sz[i][0] * U1, h = sz[i][1] * U1, g = C.g * U1; let s = ""; for(let k = 0; k < d; k++){ const c = k % C.c, r = Math.floor(k / C.c), m = r === C.r - 1 ? d - r * C.c : C.c; s += blkO(q.x + q.w / 2 - (m * w + (m - 1) * g) / 2 + c * (w + g), b.y + hh / 2 + (C.r * h + (C.r - 1) * g) / 2 - (C.r - 1 - r) * (h + g), U1, ...sh[i], true); } sp.push(rawS("pv" + i, s, { z:1, o:op * f })); }
      const lab = i === 0 ? nS(d) : `${nS(d)} × 10${i === 1 ? "" : `^{${i}}`}`; fitS(sp, "pvl" + i, q.x + q.w / 2, b.y + hh + u * 1.75, d ? lab : "0", q.w - u * .35, u * 1.3, { c:on && B.on != null ? PWK.i : COL.ink, o:op * Math.max(f, .35) }); });
  }

  /* ---------------- squares made of tiles, and the expression above them ---------------- */
  const loW = c => c > 12 ? 5 : c > 6 ? 4 : c > 3 ? 2 : 1, TL = [["#ede9fe", "#7c3aed"], ["#fef3c7", "#d97706"], ["#ccfbf1", "#0d9488"], ["#fce7f3", "#db2777"]];
  const parW = p => p[0] === "sq" ? [p[1], p[1]] : p[0] === "sp" ? [p[1] + p[2], p[1] + p[2]] : p[0] === "tk" ? [tkW(p[1], p[2]), Math.max(p[2], Math.ceil(p[1] / tkW(p[1], p[2])))] : [loW(p[1]) * 1.14, Math.ceil(p[1] / loW(p[1])) * 1.14], tkW = (c, n) => { for(let w = Math.max(n, Math.ceil(Math.sqrt(c))); w <= c; w++){ const r = Math.ceil(c / w); if(r >= n && c - (r - 1) * w >= (r > n ? 0 : n)) return w; } return c; };
  function tilesO(x, y, U, w, h, C, sw){ let g = ""; for(let i = 1; i < w - 1e-9; i++) g += `M${f1(x + i * U)} ${f1(y)}v${f1(h * U)}`; for(let i = 1; i < h - 1e-9; i++) g += `M${f1(x)} ${f1(y + i * U)}h${f1(w * U)}`; return boxR(x, y, w * U, h * U, C[0], C[1], sw || 2.4) + (g && U > 4 ? `<path d="${g}" stroke="${C[1]}" stroke-opacity=".45" stroke-width="1.2" fill="none"/>` : ""); }
  function parO(p, x, y, U){   // y is the bottom
    const k = p[0]; if(k === "sq"){ let s = tilesO(x, y - p[1] * U, U, p[1], p[1], TL[p[3] || 0]); if(p[2]){ const m = p[1] / p[2]; let g = ""; for(let i = 1; i < m; i++) g += `M${f1(x + i * p[2] * U)} ${f1(y)}v${f1(-p[1] * U)}M${f1(x)} ${f1(y - i * p[2] * U)}h${f1(p[1] * U)}`; s += `<path d="${g}" stroke="#4c1d95" stroke-width="3.4" fill="none"/>`; } return s; }
    if(k === "sp"){ const [, a, n] = p, A1 = a * U, N1 = n * U, y0 = y - A1 - N1; return tilesO(x, y0, U, a, a, TL[1]) + tilesO(x + A1, y0, U, n, a, TL[3]) + tilesO(x, y0 + A1, U, a, n, TL[3]) + tilesO(x + A1, y0 + A1, U, n, n, TL[0]); }
    if(k === "tk"){ const [, c, n] = p, w = tkW(c, n), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++){ const cx = i % w, cy = Math.floor(i / w), out = cx < n && cy < n; s += `<rect x="${f1(x + cx * U + U * .06)}" y="${f1(y - (r - cy) * U + U * .06)}" width="${f1(U * .88)}" height="${f1(U * .88)}" rx="${f1(U * .12)}" fill="${out ? "none" : TL[1][0]}" stroke="${out ? "#dc2626" : TL[1][1]}" stroke-width="${out ? 1.6 : 1.8}"${out ? ' stroke-dasharray="4 3"' : ""}/>`; } return s; }
    const c = p[1], w = loW(c), r = Math.ceil(c / w); let s = ""; for(let i = 0; i < c; i++) s += `<rect x="${f1(x + (i % w) * U * 1.14 + U * .06)}" y="${f1(y - (Math.floor(i / w) + 1) * U * 1.14 + U * .1)}" width="${f1(U * .94)}" height="${f1(U * .94)}" rx="${f1(U * .12)}" fill="${TL[1][0]}" stroke="${TL[1][1]}" stroke-width="1.8"/>`; return s;
  }
  const rowsP = P => { const k = P.L.filter(z => z[0] === "sq").length, m = P.L.length; if(k < 5) return [P.L]; const c = Math.ceil(m / 2); return [P.L.slice(0, c), P.L.slice(c)]; };   // five or more squares go in two rows
  const rowW = L => { const W = L.map(parW); return [W.reduce((a, v) => a + v[0], 0) + (L.length - 1) * 1.1, Math.max(...W.map(v => v[1]))]; }, panW = P => { if(!P.L.length) return [0, 0]; const R = rowsP(P).map(rowW); return [Math.max(...R.map(v => v[0])), R.reduce((a, v) => a + v[1], 0) + (R.length - 1) * .8]; };
  /* the row of maths at the top, and a pill round what the index belongs to */
  function exprS(sp, x, y, w, L, hl, op, key){
    const u = G.u, at = k => k === "i" ? .66 : 1, unit = L.map(z => txW(z[0], at(z[1])) + (z[1] === "o" ? .52 : z[1] === "p" ? .04 : z[1] === "i" ? .06 : .02)), tot = unit.reduce((a, v) => a + v, 0), fs = Math.min(u * 2.7, w / tot); let cx = x - tot * fs / 2; const X = [];
    L.forEach((z, i) => { const q = unit[i] * fs; X.push([cx, cx + q]); sp.push(txS(`${key}${i}`, cx + q / 2, y - (z[1] === "i" ? fs * .42 : 0), z[0], { fs:fs * at(z[1]), c:z[1] === "i" ? PWK.i : COL.ink, fix:true, own:true, z:3, o:op })); cx += q; });
    if(hl){ const a = X[hl[0]][0] - fs * .1, c = X[hl[1]][1] + fs * .02; sp.push(rawS(key + "h", `<rect x="${f1(a)}" y="${f1(y - fs * .86)}" width="${f1(c - a)}" height="${f1(fs * 1.12)}" rx="${f1(fs * .26)}" fill="#ffedd5" stroke="#f97316" stroke-width="2.4"/>`, { z:0, o:op * (hl[2] == null ? 1 : hl[2]) })); }
    return fs;
  }
  /* where each panel goes: one scale for all of them, in a row or one under another, whichever lets the tiles be larger */
  function bsL(b, M, top){
    const u = G.u, P = M.P || [], n = P.length; if(!n) return []; const cp = u * 2.5, sz = P.map(panW), W = b.w - u, H = b.h - top, gap = u * 1.6, sw = sz.reduce((a, v) => a + v[0], 0), sh = sz.reduce((a, v) => a + v[1], 0), mh = Math.max(...sz.map(v => v[1])), mw = Math.max(...sz.map(v => v[0])), rowU = Math.min((W - (n - 1) * gap) / sw, (H - cp) / mh), colU = n > 1 ? Math.min(W / mw, (H - n * cp) / sh) : 0, row = rowU >= colU, U = Math.max(2, Math.min(row ? rowU : colU, u * 2.7));
    if(row){ const tot = sw * U + (n - 1) * gap, by = b.y + top + (H - cp - mh * U) / 2 + mh * U; let x = b.x + (b.w - tot) / 2; return sz.map((v, i) => { const w = v[0] * U, cx = x + w / 2; x += w + gap; return { cx, by, U, cw:n > 1 ? Math.max(w + u * 1.3, W / n - u * .4) : W }; }); }
    let y = b.y + top + Math.max(0, H - n * cp - sh * U) / 2; return sz.map(v => { y += v[1] * U; const r = { cx:b.x + b.w / 2, by:y, U, cw:W }; y += cp; return r; });
  }
  function bsS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, top = u * 3.9, sig = L => JSON.stringify(L || null), X = b.x + b.w / 2, Y = b.y + u * 2.7, W = b.w - u;
    if(!z && sig(A.ex) !== sig(B.ex)){ if(A.ex) exprS(sp, X, Y, W, A.ex, A.hl, op * (1 - seg(t, 0, .4)), "xa"); if(B.ex) exprS(sp, X, Y, W, B.ex, B.hl, op * seg(t, .5, 1), "xb"); } else if(B.ex) exprS(sp, X, Y, W, B.ex, z || sig(A.hl) === sig(B.hl) ? B.hl : t < .5 ? A.hl && A.hl.slice(0, 2).concat(1 - seg(t, 0, .4)) : B.hl && B.hl.slice(0, 2).concat(seg(t, .5, 1)), op, "xb");
    const PA = A.P || [], PB = B.P || [], LA = bsL(b, A, top), LB = bsL(b, B, top), e = ease(seg(t, 0, .7)), L0 = P => sig(P && P.L);
    const put = (P, l, q, key, cap, q2) => { if(q < .02) return; if(P.L.length){ const R = rowsP(P), pw = panW(P); let py = l.by - pw[1] * l.U, j = 0; R.forEach(L => { const [w, h] = rowW(L); py += h * l.U; let px = l.cx - (R.length > 1 ? pw[0] : w) * l.U / 2; L.forEach(k => { sp.push(rawS(`bs${key}${j++}`, parO(k, px, py, l.U), { z:1, o:op * q })); px += (parW(k)[0] + 1.1) * l.U; }); py += .8 * l.U; }); } if(cap && q2 > .02){ const w = Math.min(l.cw, b.w), fs = Math.min(u * 1.4, w / Math.max(.5, txW(TB(cap), 1))), hw = txW(TB(cap), fs) / 2 + 3; fitS(sp, "bsc" + key, clamp(l.cx, b.x + hw, b.x + b.w - hw), l.by + u * 1.75, TB(cap), w, u * 1.4, { c:COL.ink, o:op * q * q2 }); } };
    PB.forEach((p, i) => { const w = PA[i], l = LB[i]; if(z || !w || L0(w) !== L0(p)){ put(p, l, z ? 1 : seg(t, .45, .95), "b" + i, p.cap, 1); return; } const a = LA[i], m = { cx:lerp(a.cx, l.cx, e), by:lerp(a.by, l.by, e), U:lerp(a.U, l.U, e), cw:lerp(a.cw, l.cw, e) }; put(p, m, 1, "b" + i, null, 0); if(w.cap === p.cap) put({ L:[], cap:p.cap }, m, 1, "c" + i, p.cap, 1); else swapC(w.cap, p.cap, t, (h, q, k) => put({ L:[], cap:h }, m, 1, "c" + i + k, h, q)); });
    if(!z) PA.forEach((w, i) => { if(!PB[i] || L0(w) !== L0(PB[i])) put(w, LA[i], 1 - seg(t, 0, .45), "a" + i, w.cap, 1); });
  }
  /* small pictures to choose from */
  function mini(kind, b){
    const W = 150, Hh = 74, big = /c$/.test(kind) && kind !== "sqc0", n = { row:1, sq:2, cube:3, rowc:4, sqc:5, cubec:6 }[kind], e = shpO(n, b), full = n > 3 ? spanO(...e.map(v => v * (1 + GAPO) - GAPO)).map(v => v * b) : spanO(...e), U = Math.min((W - 10) / full[0], (Hh - 8) / full[1], 15), x = (W - full[0] * U) / 2, y = (Hh + full[1] * U) / 2; return `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${rsP({ U }, { b, n }, x, y, null, 1).map(z => z[0]).join("")}</svg>`;
  }


  /* ================= relate/primes.js: what a whole number is made of (Stage 4 Indices, 28 December 2026) =================
     After parts.js, sqline.js and powers.js. Every picture is a state, drawn on its way from one state to another: f(sp, b, A, B, t, o).
       numbers   pfs(n) [2, 2, 3] · isP(n) · expo(n) [[2, 2], [3, 1]] · ixT(n) "2^2 × 3" for H() · prT(n) "2 × 2 × 3" · pairsN(n) its factor pairs, not 1 × n · facsN(n) every factor
       trees     mkT(n, id, how, first) the whole tree, { id, v, c:[left, right] }: how "bal" (closest pair first), "min" (smallest prime first) or a list of pairs { 24:[4, 6] } · leavesT(t), allT(t)
       pfS   { m:"pf", T:[{ t, ex, pc, hd, cap, q, hl }, …], G:[{ id, L:[[tile, prime, what], …], box, hd, cap, line, cols }, …], cap }
             T: trees. ex: which numbers have been broken up (ids, or "all") · pc: which primes are shown as tiles ("all", a list of ids, or none) · q ids shown as ? · hl an id with a ring
             G: tiles in groups, a row for each prime (line:true all in one row). what: "g" an empty place a tile has left, "m" a tile that is missing. A tile, or a number in a tree, with the same id glides from one state to the next
       dvS   { m:"dv", D:[ones, tens, hundreds], k, s, pile, cap }   blocks cut into groups of k. s 0 plain, 1 cut (what is left over is orange), 2 the groups fade · pile 1 what is left over comes together, 2 in groups of k
       dgS   { m:"dg", D:["1", "3", null, "4"], on:[places from the right], cap, tk:[[3, true], …] }   the digits on cards (null: a missing one), and a row of ticks
       tkS   { m:"tk", L:[3, 6, …], hl:[…], cap }   a row of numbers, some of them ringed
       gdS   { m:"gd", p, a, q, c, f, cap }   every number that can be made from a 2s … : p^i down, q^j across. f 0 nothing yet, 1 the corner, 2 all */
  const PCO = { 2:"#c2570c", 3:"#2e7d32", 5:"#2563eb", 7:"#7c3aed", 11:"#0f766e", 13:"#dc2626", 17:"#be185d", 19:"#4338ca", 23:"#a16207" }, pcO = p => PCO[p] || "#475569";
  const pfs = n => { const L = []; let m = n; for(let d = 2; d * d <= m; d++) while(m % d === 0){ L.push(d); m /= d; } if(m > 1) L.push(m); return L; }, isP = n => n > 1 && pfs(n).length === 1;
  const expo = n => { const O = []; pfs(n).forEach(p => { const z = O[O.length - 1]; if(z && z[0] === p) z[1]++; else O.push([p, 1]); }); return O; }, prodE = E => E.reduce((a, [p, e]) => a * pwV(p, e), 1);
  const ixE = E => E.filter(z => z[1]).map(([p, e]) => e > 1 ? `${p}^${e}` : String(p)).join(" × ") || "1", ixT = n => ixE(expo(n)), prT = n => pfs(n).join(" × ");
  const pairsN = n => { const L = []; for(let a = 2; a * a <= n; a++) if(n % a === 0) L.push([a, n / a]); return L; }, facsN = n => { const L = []; for(let a = 1; a <= n; a++) if(n % a === 0) L.push(a); return L; };
  function mkT(n, id, how, first){ const P = pairsN(n); if(!P.length) return { id, v:n }; const q = first || (how && typeof how === "object" ? how[n] : null) || (how === "min" ? P[0] : P[P.length - 1]); return { id, v:n, c:[mkT(q[0], id + "0", how), mkT(q[1], id + "1", how)] }; }
  const allT = t => t.c ? [t, ...allT(t.c[0]), ...allT(t.c[1])] : [t], leavesT = t => t.c ? [...leavesT(t.c[0]), ...leavesT(t.c[1])] : [t], depT = t => t.c ? 1 + Math.max(...t.c.map(depT)) : 0;
  const tileIds = (n, k) => { const C = {}; return pfs(n).map(p => { C[p] = (C[p] || 0) + 1; return [`${k || "t"}${p}.${C[p]}`, p]; }); };

  /* one number in a tree, or one tile */
  function nodS(sp, key, z, o){
    const fs = z.s * (String(z.v).length > 2 ? .5 : .6), txt = z.q ? "?" : nS(z.v), w = Math.max(z.s, txW(txt, fs) + z.s * (txt.length > 2 ? .5 : .34)), h = z.s, x = f1(z.x - w / 2), y = f1(z.y - h / 2), rx = f1(h * .24), T = c => `<text x="${f1(z.x)}" y="${f1(z.y + fs * .35)}" text-anchor="middle" font-size="${f1(fs)}" fill="${c}" class="mt" stroke="none">${txt}</text>`, R = (f, c, d, sw) => `<rect x="${x}" y="${y}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${f}" stroke="${c}" stroke-width="${sw || 2}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
    let s = z.w === "g" ? R("none", "#cbd5e1", "4 4", 1.6) : z.w === "m" ? R("#fff1f2", "#e11d48", "5 4", 2.2) + T("#e11d48") : "";
    if(!s){ if(z.pr < 1) s += (z.q ? R("#fdf2f8", "#db2777", "5 4", 2.2) : R("#fff", "#475569")) + T(z.q ? "#db2777" : COL.ink); if(z.pr > 0) s += `<g opacity="${z.pr.toFixed(2)}">${R(pcO(z.v), pcO(z.v))}${T("#fff")}</g>`; }
    if(z.hl) s = `<rect x="${f1(z.x - w / 2 - 5)}" y="${f1(z.y - h / 2 - 5)}" width="${f1(w + 10)}" height="${f1(h + 10)}" rx="${f1(h * .24 + 5)}" fill="none" stroke="#f59e0b" stroke-width="3.4" opacity="${(+z.hl).toFixed(2)}"/>` + s;
    if(o > .01) sp.push(rawS(key, s, { z:2, o }));
  }
  function layPf(M, b){
    let yb = b.y; const u = G.u, N = new Map(), E = [], X = [], C = [], T = M.T || [], Gs = M.G || [], cp = M.cap ? u * 2 : 0, H0 = b.h - cp; let bt = b.y, hT = Gs.length && T.length ? H0 * .66 : H0;
    if(T.length){
      const L = T.map(z => ({ n:leavesT(z.t).length, d:depT(z.t) })), side = T.length < 2 || b.w > hT * 1.05 || L.some(z => z.d > 2), hd = T.some(z => z.hd) ? u * 1.7 : u * .3, ct = T.some(z => z.cap) ? u * 1.9 : u * .2, tn = L.reduce((a, z) => a + z.n + .5, 0), S0 = Math.min(...T.map((z, i) => { const w = side ? b.w * (L[i].n + .5) / tn : b.w, h = (side ? hT : hT / T.length) - hd - ct; return Math.min(w / (L[i].n + .3) * .86, h / (L[i].d * 1.42 + 1), u * (L[i].d ? 2.7 : 4)); })); let x0 = b.x;
      T.forEach((z, i) => { const w = side ? b.w * (L[i].n + .5) / tn : b.w, y0 = side ? bt : bt + i * hT / T.length, h = side ? hT : hT / T.length, ga = Math.min((h - hd - ct - S0) / Math.max(1, L[i].d), S0 * 1.75), st = Math.min(w / (L[i].n + .3), S0 * 1.6), xs = x0 + w / 2 - (L[i].n - 1) * st / 2, dn = L[i].d ? 0 : Math.max(0, (h - hd - ct - S0) / 2); let j = 0;
        const all = z.ex === "all", ex = v => all || (z.ex || []).includes(v.id), pc = v => z.pc === "all" || Array.isArray(z.pc) && z.pc.includes(v.id), P = {}, pos = (v, d) => { const x = v.c ? (pos(v.c[0], d + 1) + pos(v.c[1], d + 1)) / 2 : xs + st * j++; P[v.id] = [x, y0 + dn + hd + S0 / 2 + d * ga]; return x; }; pos(z.t, 0);
        const put = (v, fr, g) => { N.set(v.id, { v:v.v, x:P[v.id][0], y:P[v.id][1], s:S0, pr:pc(v) && isP(v.v) ? 1 : 0, q:(z.q || []).includes(v.id), hl:z.hl === v.id, fr, g }); if(v.c && ex(v)) v.c.forEach(c => { E.push([v.id, c.id]); put(c, v.id, g + 1); }); }; put(z.t, null, 0);
        if(z.hd) C.push(["hd" + z.t.id, clamp(P[z.t.id][0], x0 + u * 2.4, x0 + w - u * 2.4), y0 + dn + u * 1.05, z.hd, u * 5.4, 1.12, true]); if(z.cap) C.push(["cp" + z.t.id, x0 + w / 2, Math.min(y0 + dn + hd + S0 + L[i].d * ga + u * 1.75, y0 + h - u * .3), z.cap, w - u * .5, 1.3]); if(side) x0 += w; });
    }
    if(Gs.length){
      const y0 = T.length ? bt + hT : bt, h = T.length ? H0 - hT : H0, rowsG = g => { if(g.line) return [g.L]; const R = []; g.L.forEach(z => { const r = R.find(x => x[0][1] === z[1]); if(r) r.push(z); else R.push([z]); }); return R; }, I = Gs.map(g => { const R = rowsG(g), c = Math.max(g.cols || 1, ...R.map(r => r.length)), n = Math.max(g.rows || 1, R.length); return { R, c, n }; });
      const hd = Gs.some(g => g.hd) ? u * 1.8 : u * .2, ct = Gs.some(g => g.cap) ? u * 2 : u * .2, pd = Gs.some(g => g.box) ? u * .75 : u * .1, gp = u * .9, fit = across => across ? Math.min((b.w - gp * (Gs.length - 1) - 2 * pd * Gs.length) / I.reduce((a, z) => a + z.c * 1.14, 0), (h - hd - ct - 2 * pd) / (Math.max(...I.map(z => z.n)) * 1.14), u * 3) : Math.min((b.w - 2 * pd) / (Math.max(...I.map(z => z.c)) * 1.14), (h - Gs.length * (hd + ct + 2 * pd)) / (I.reduce((a, z) => a + z.n, 0) * 1.14), u * 3), sa = fit(true), sd = Gs.length > 1 ? fit(false) : 0, ac = M.up ? false : M.across || sa >= sd * .9, s = Math.max(6, ac ? sa : sd), q = s * 1.14;
      const minW = g => Math.max(u * 4.4, g.cap ? Math.min(txW(g.cap, u * 1.2) + u * .6, ac ? (b.w - gp * (Gs.length - 1)) / Gs.length : b.w) : 0), W = I.map((z, i) => Math.max(z.c * q + 2 * pd, Math.min(minW(Gs[i]), b.w))), Hh = I.map(z => z.n * q + 2 * pd), tw = W.reduce((a, v) => a + v, 0) + gp * (Gs.length - 1), th = Hh.reduce((a, v) => a + v, 0) + Gs.length * (hd + ct), mh = Math.max(...Hh); let x = b.x + (b.w - tw) / 2, y = y0 + (h - (ac ? mh + hd + ct : th)) / 2;
      Gs.forEach((g, i) => { const w = W[i], bx = ac ? x : b.x + (b.w - w) / 2, by = y + hd, bh = ac ? mh : Hh[i]; if(g.box) X.push([g.id, bx, by, w, bh, g.box]); const R = I[i].R, ty = by + (bh - R.length * q) / 2;
        R.forEach((r, a) => { const c0 = g.line || g.mid ? bx + (w - r.length * q) / 2 : bx + (w - I[i].c * q) / 2; r.forEach((z, k) => N.set(z[0], { v:z[1], x:c0 + (k + .5) * q, y:ty + (a + .5) * q, s, pr:1, w:z[2], fr:z[3] })); });
        if(g.hd) C.push(["hd" + g.id, bx + w / 2, y + u * 1.15, g.hd, w + gp * .6, 1.12, true]); if(g.cap) C.push(["cp" + g.id, bx + w / 2, by + bh + u * 1.6, g.cap, ac ? Math.max(w, Math.min(w + gp * .7, b.w)) : b.w, 1.2]); yb = Math.max(yb, by + bh + ct); if(ac) x += w + gp; else y += hd + bh + ct; });
    }
    if(T.length) yb = b.y + b.h; if(M.cap) C.push(["cap", b.x + b.w / 2, Math.min(b.y + b.h - u * .55, yb + u * 1.9), M.cap, b.w - u * .5, 1.45]); return { N, E, X, C };
  }
  function pfS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z1 = t >= 1, a = z1 || A === B ? null : layPf(A, b), c = layPf(B, b), P = new Map(), kx = c.X.concat(a ? a.X.filter(z => !c.X.some(y => y[0] === z[0])) : []);
    kx.forEach(z => { const p = a && a.X.find(y => y[0] === z[0]), q = c.X.find(y => y[0] === z[0]), f = q ? p || !a ? 1 : seg(t, .3, .8) : 1 - seg(t, 0, .4), r = p && q ? [1, 2, 3, 4].map(i => lerp(p[i], q[i], ease(t))) : z.slice(1, 5), K = z[5] === "bag" ? ["#fffbeb", "#d97706"] : z[5] === "out" ? ["#eef2ff", "#6366f1"] : ["#f8fafc", "#94a3b8"]; if(f > .01) sp.push(rawS("bx" + z[0], `<rect x="${f1(r[0])}" y="${f1(r[1])}" width="${f1(r[2])}" height="${f1(r[3])}" rx="${f1(G.u * .8)}" fill="${K[0]}" stroke="${K[1]}" stroke-width="2.2"/>`, { z:0, o:op * f })); });
    const gm = a ? Math.max(1, ...[...c.N].filter(([k, v]) => !a.N.has(k)).map(([, v]) => v.g || 0)) : 1, g0 = a ? Math.min(gm, ...[...c.N].filter(([k]) => !a.N.has(k)).map(([, v]) => v.g || 0)) : 0;
    c.N.forEach((v, k) => { const w = a && a.N.get(k); if(!a){ P.set(k, [v.x, v.y, 1]); nodS(sp, "n" + k, v, op); return; }
      if(w){ const e = ease(seg(t, .04, .84)), n = Object.assign({}, v, { x:lerp(w.x, v.x, e), y:lerp(w.y, v.y, e), s:lerp(w.s, v.s, e), pr:w.w || v.w ? v.pr : lerp(w.pr, v.pr, seg(t, .3, .9)), q:t < .55 ? w.q : v.q, hl:lerp(w.hl ? 1 : 0, v.hl ? 1 : 0, t) || false }); P.set(k, [n.x, n.y, 1]); nodS(sp, "n" + k, n, op); return; }
      const m = gm - g0 + 1, i = (v.g || 0) - g0, e = v.g ? ease(seg(t, i / m * .86, (i + 1) / m * .86 + .12)) : seg(t, .4, .9), f = v.fr && (P.get(v.fr) || a.N.has(v.fr) && [a.N.get(v.fr).x, a.N.get(v.fr).y, 1]), n = Object.assign({}, v, f ? { x:lerp(f[0], v.x, e), y:lerp(f[1], v.y, e) } : {}), q = v.g ? Math.min(1, e * 2.5) : e; if(v.g) n.pr = v.pr * seg(e, .7, 1); P.set(k, [n.x, n.y, q]); nodS(sp, "n" + k, n, op * q); });
    if(a) a.N.forEach((v, k) => { if(!c.N.has(k)){ P.set(k, [v.x, v.y, 1 - seg(t, 0, .35)]); nodS(sp, "n" + k, v, op * (1 - seg(t, 0, .35))); } });
    let s = ""; const ln = ([i, j], f) => { const p = P.get(i), q = P.get(j); if(p && q && f * q[2] > .01) s += `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="#94a3b8" stroke-width="2.4" opacity="${(f * q[2]).toFixed(2)}"/>`; }; c.E.forEach(e => ln(e, 1)); if(a) a.E.forEach(e => { if(!c.E.some(y => y[0] === e[0] && y[1] === e[1])) ln(e, 1 - seg(t, 0, .3)); }); if(s) sp.push(rawS("pfe", s, { z:1, o:op }));
    const cc = (z, f, k) => { const h2 = Math.min(z[4], txW(z[3], G.u * z[5], z[6] ? "ui" : "mt")) / 2; if(f > .02) fitS(sp, "pc" + z[0] + k, clamp(z[1], b.x + h2, Math.max(b.x + h2, b.x + b.w - h2)), z[2], z[3], z[4], G.u * z[5], { c:z[6] ? COL.muted : COL.ink, cls:z[6] ? "ui" : "mt", o:op * f }); };
    if(!a) c.C.forEach(z => cc(z, 1, "")); else new Set(c.C.concat(a.C).map(z => z[0])).forEach(k => { const p = a.C.find(z => z[0] === k), q = c.C.find(z => z[0] === k), e = ease(t); if(p && q && p[3] === q[3]) cc([k, lerp(p[1], q[1], e), lerp(p[2], q[2], e), q[3], lerp(p[4], q[4], e), q[5], q[6]], 1, ""); else { if(p) cc(p, 1 - seg(t, 0, .3), "~"); if(q) cc(q, seg(t, .65, 1), ""); } });
  }

  /* ---------------- blocks, cut into groups of k ---------------- */
  const CUT = new Map();
  /* the groups of k in one ten (a row of 10) or one hundred (10 rows of 10): boxes [x, y, w, h], and the cells that are left over */
  function cutB(p, k){
    const key = p + "/" + k; let z = CUT.get(key); if(z) return z; const g = [], l = [];
    if(p === 1){ const m = Math.floor(10 / k); for(let i = 0; i < m; i++) g.push([i * k, 0, k, 1]); for(let i = m * k; i < 10; i++) l.push([i, 0]); }
    else if(k === 4) for(let i = 0; i < 25; i++) g.push([i % 5 * 2, Math.floor(i / 5) * 2, 2, 2]);
    else { const m = Math.floor(10 / k), w = m * k; for(let r = 0; r < 10; r++) for(let i = 0; i < m; i++) g.push([i * k, r, k, 1]); for(let c = w; c < 10; c++){ for(let i = 0; i < m; i++) g.push([c, i * k, 1, k]); for(let r = w; r < 10; r++) l.push([c, r]); } }
    z = { g, l }; CUT.set(key, z); return z;
  }
  const VI = { f:"#ede9fe", l:"#7c3aed", d:"#6d28d9" }, ORL = { f:"#fdba74", l:"#c2410c" }, colR = (n, w) => { const c = Math.min(n, w); return [c, Math.ceil(n / Math.max(1, c))]; };
  function layDv(M, b){
    const u = G.u, D = M.D, nz = D.map((d, i) => d ? i : -1).filter(i => i >= 0), one = D.reduce((a, d) => a + d, 0) === 1 && !D[0], ct = u * (M.cap || M.rc ? 2.2 : .4), lb = u * 1.9, H = b.h - ct - lb, W = b.w - u * .4, P = [];
    if(one){ const i = nz[0], U = i === 1 ? Math.min(W / 10.2, u * 3.4, H * .5) : Math.min(W / 10.2, H / 10.2); P.push({ i, x:b.x + b.w / 2 - 5 * U, y:b.y + (H - (i === 1 ? U : 10 * U)) / 2, U, rot:false }); return { P, U, L:[[i, b.x + b.w / 2, P[0].y + (i === 1 ? U : 10 * U) + u * 1.55, W]], ct }; }
    /* hundreds in rows, tens standing up beside each other, ones in threes; each column is at least as wide as its name */
    const h = D[2] || 0, tn = D[1] || 0, on = D[0], nw = i => txW(plc(D[i], i), u * 1.02, "ui") + u * .7, tr0 = r => tn > 5 && r > 1 ? 2 : 1, cols = (c, U) => { const r = Math.ceil(h / c), tc = Math.ceil(tn / tr0(r)); return [h ? Math.max((c * 10.7 - .7) * U, nw(2)) : 0, tn ? Math.max((tc * 1.45 - .45) * U, nw(1)) : 0, Math.max(3.6 * U, nw(0))]; }; let best = null;
    for(let c = 1; c <= Math.max(1, h); c++){ const r = Math.ceil(h / c) || 1, tr = tr0(r), hh = Math.max(h ? r * 10.7 : 0, tn ? tr * 10.7 : 0, 3.9); let U = Math.min(H / hh, u * 1.5); for(let i = 0; i < 60 && cols(c, U).reduce((a, v) => a + v, 0) + 1.8 * U > W; i++) U *= .95; if(!best || U > best.U + 1e-6) best = { U, c, tr }; }
    const { U, c, tr } = best, cw = cols(c, U), gp = .9 * U, tw = cw.filter(v => v).reduce((a, v) => a + v, 0) + gp * (cw.filter(v => v).length - 1), L = [], y0 = b.y, col = rows => y0 + (H - rows * U) / 2; let x = b.x + (b.w - tw) / 2;
    if(h){ const r = Math.ceil(h / c), y = col(r * 10.7 - .7), x0 = x + (cw[0] - (c * 10.7 - .7) * U) / 2; for(let i = 0; i < h; i++){ const rr = Math.floor(i / c), m = rr === r - 1 ? h - rr * c : c; P.push({ i:2, x:x0 + ((c - m) * 5.35 + (i % c) * 10.7) * U, y:y + rr * 10.7 * U, U }); } L.push([2, x + cw[0] / 2, 0, cw[0]]); x += cw[0] + gp; }
    if(tn){ const tc = Math.ceil(tn / tr), y = col(tr * 10.7 - .7), x0 = x + (cw[1] - (tc * 1.45 - .45) * U) / 2; for(let i = 0; i < tn; i++) P.push({ i:1, x:x0 + (i % tc) * 1.45 * U, y:y + Math.floor(i / tc) * 10.7 * U, U, rot:true }); L.push([1, x + cw[1] / 2, 0, cw[1]]); x += cw[1] + gp; }
    { const [cc, rr] = colR(on, 3), y = col(rr * 1.3 - .3), x0 = x + (cw[2] - 3.6 * U) / 2; for(let i = 0; i < on; i++) P.push({ i:0, x:x0 + ((3 - cc) * .65 + (i % cc) * 1.3) * U, y:y + Math.floor(i / cc) * 1.3 * U, U }); L.push([0, x + cw[2] / 2, 0, cw[2]]); }
    const yb = Math.max(b.y + H * .3, ...P.map(q => q.y + (q.i === 0 ? 1 : 10) * q.U)); L.forEach(z => { z[2] = Math.min(b.y + H + u * 1.5, yb + u * 1.75); }); return { P, U, L, ct };
  }
  const PLN = ["one", "ten", "hundred"], plc = (n, i) => `${n} ${PLN[i]}${n === 1 ? "" : "s"}`;
  function dvS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, D = B.D, k = B.k, F = layDv(B, b), sv = (M, i) => (Array.isArray(M.s) ? M.s[i] : M.s) || 0, lv = i => z ? sv(B, i) : lerp(sv(A, i), sv(B, i), t), pa = A.pile || 0, pb = B.pile || 0, pq = z ? pb : lerp(pa, pb, t), pl = Math.min(1, pq), left = []; let s0 = "", s1 = "";
    F.P.forEach(q => { const U = q.U, a = lv(q.i), ct = Math.min(1, a), fd = Math.max(0, a - 1) * .86, ox = 1 - pl; const px = (c, r) => q.rot ? [q.x + r * U, q.y + (9 - c) * U] : [q.x + c * U, q.y + r * U], bx = q.i === 0 ? [1, 1] : q.i === 1 ? q.rot ? [1, 10] : [10, 1] : [10, 10];
      const base = (f, l, sw, oo) => `<rect x="${f1(q.x)}" y="${f1(q.y)}" width="${f1(bx[0] * U)}" height="${f1(bx[1] * U)}" fill="${f}" stroke="${l}" stroke-width="${sw}" opacity="${oo.toFixed(2)}"/>`;
      if(q.i === 0){ left.push([q.x, q.y, U, ct]); return; }
      let gr = ""; if(U > 2.4){ for(let i = 1; i < 10; i++){ if(bx[0] === 10) gr += `M${f1(q.x + i * U)} ${f1(q.y)}v${f1(bx[1] * U)}`; if(bx[1] === 10) gr += `M${f1(q.x)} ${f1(q.y + i * U)}h${f1(bx[0] * U)}`; } }
      const C = cutB(q.i, k), vis = (1 - fd) * ox; s0 += base(VI.f, VI.l, 1.6, Math.max(vis, ox * .12)) + (gr ? `<path d="${gr}" stroke="${VI.l}" stroke-opacity="${(.4 * vis).toFixed(2)}" stroke-width="${U < 6 ? .7 : 1}" fill="none"/>` : "");
      if(ct > .01){ let g1 = "", g2 = ""; C.g.forEach((g, j) => { const [x, y] = q.rot ? [q.x, q.y + (10 - g[0] - g[2]) * U] : [q.x + g[0] * U, q.y + g[1] * U], w = (q.rot ? g[3] : g[2]) * U, h = (q.rot ? g[2] : g[3]) * U, e = Math.min(1.2, U * .09), p = `M${f1(x + e)} ${f1(y + e)}h${f1(w - 2 * e)}v${f1(h - 2 * e)}h${f1(-(w - 2 * e))}Z`; if((k === 4 && q.i === 2 ? g[0] / 2 + g[1] / 2 : g[2] === 1 && q.i === 2 && k !== 1 ? g[1] / k : Math.floor(g[0] / k) + g[1]) % 2) g1 += p; else g2 += p; }); const sw = U < 7 ? 1.2 : 2; s0 += `<g opacity="${(ct * vis).toFixed(2)}"><path d="${g1}" fill="#c4b5fd" stroke="${VI.d}" stroke-width="${sw}"/><path d="${g2}" fill="#f5f3ff" stroke="${VI.d}" stroke-width="${sw}"/>${gr ? `<path d="${gr}" stroke="${VI.l}" stroke-opacity=".45" stroke-width="${U < 6 ? .6 : 1}" fill="none"/>` : ""}</g>`; }
      C.l.forEach(c => { const [x, y] = px(c[0], c[1]); left.push([x, y, U, ct, true]); }); });
    if(s0) sp.push(rawS("dvb", s0, { z:0, o:op }));
    /* what is left over: where it is, and its place in the pile */
    const n = left.length, uu = Math.min(u * 1.5, (b.w - u) / 10.5), Hp = b.h - F.ct - u * .5, gN = Math.ceil(n / k) || 1, line = i => { const c = Math.min(10, n), r = Math.ceil(n / c), U = Math.min(uu, Hp / (r * 1.25)); return [b.x + b.w / 2 - c * 1.2 * U / 2 + (i % c) * 1.2 * U, b.y + Hp / 2 - r * 1.2 * U / 2 + Math.floor(i / c) * 1.2 * U, U]; };
    let cb = null; for(let c = 1; c <= gN; c++){ const r = Math.ceil(gN / c), U = Math.min(b.w / (c * (k * 1.12 + 1.1)), Hp / (r * 1.95), u * 2.3); if(!cb || U > cb.U + 1e-6) cb = { U, c, r }; }
    const gx = i => { const { U, c, r } = cb, g = Math.floor(i / k), q = Math.floor(g / c), m = q === r - 1 ? gN - q * c : c, w = k * 1.12 + 1.1; return [b.x + b.w / 2 - m * w * U / 2 + ((g % c) * w + .55 + (i % k) * 1.12) * U, b.y + Hp / 2 - r * 1.95 * U / 2 + (q * 1.95 + .45) * U, U]; }, g2 = clamp(pq - 1, 0, 1);
    if(g2 > .01 && n){ let s = ""; const full = Math.floor(n / k); for(let g = 0; g < gN; g++){ const [x, y, U] = gx(g * k), ok = g < full; s += `<rect x="${f1(x - U * .22)}" y="${f1(y - U * .22)}" width="${f1((k * 1.12 + .32) * U)}" height="${f1(1.44 * U)}" rx="${f1(U * .3)}" fill="${ok ? "#ecfdf5" : "#fff1f2"}" stroke="${ok ? "#059669" : "#e11d48"}" stroke-width="2.4"${ok ? "" : ' stroke-dasharray="6 5"'}/>`; } sp.push(rawS("dvg", s, { z:1, o:op * seg(g2, .4, 1) })); }
    left.forEach((q, i) => { const p1 = line(i), p2 = gx(i), e = z ? pl : ease(clamp(pl * 1.35 - (n > 1 ? i / (n - 1) : 0) * .35, 0, 1)), x = lerp(lerp(q[0], p1[0], e), p2[0], g2), y = lerp(lerp(q[1], p1[1], e), p2[1], g2), U = lerp(lerp(q[2], p1[2], e), p2[2], g2), c = q[3], vis = q[4] ? c : 1; const R = (f, l, oo) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(U)}" height="${f1(U)}" fill="${f}" stroke="${l}" stroke-width="${U < 6 ? 1.2 : 1.8}" opacity="${oo.toFixed(2)}"/>`; if(!q[4] && c < 1) s1 += R(VI.f, VI.l, 1 - c); if(vis * c > .01) s1 += R(ORL.f, ORL.l, c); });
    if(s1) sp.push(rawS("dvl", s1, { z:2, o:op }));
    F.L.forEach(q => { const f = 1 - pl; if(f > .02) fitS(sp, "dvn" + q[0], q[1], q[2], plc(D[q[0]], q[0]), q[3] + u * .1, u * 1.02, { cls:"ui", c:COL.muted, o:op * f }); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "dvC" + kk, b.x + b.w / 2, b.y + b.h - u * .55, h, b.w - u * .5, u * 1.45, { o:op * p }); });
  }

  /* ---------------- the digits on cards ---------------- */
  const PLW = ["ones", "tens", "hundreds", "thousands"];
  function dgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, D = B.D, n = D.length, tk = B.tk || A.tk ? u * 3 : 0, w = Math.min(u * 6, (b.w - u) / n), h = Math.min(w * 1.12, b.h - u * 5.2 - tk), ch = Math.min(h, u * 6.2), cw = Math.min(w * .88, ch * .96), y = b.y + Math.max(0, (b.h - ch - u * 5 - tk) / 2), x0 = b.x + b.w / 2 - n * w / 2, on = M => i => !M.on || M.on.includes(n - 1 - i);
    D.forEach((d, i) => { const e = lerp(on(A)(i) ? 1 : 0, on(B)(i) ? 1 : 0, z ? 1 : t), lit = lerp(A.on && on(A)(i) ? 1 : 0, B.on && on(B)(i) ? 1 : 0, z ? 1 : t), x = x0 + (i + .5) * w, f = lerp(.32, 1, e), R = (fl, l, da) => `<rect x="${f1(x - cw / 2)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(ch)}" rx="${f1(cw * .14)}" fill="${fl}" stroke="${l}" stroke-width="2.4"${da ? ' stroke-dasharray="7 6"' : ""}/>`;
      sp.push(rawS("dg" + i, (d == null ? R("#fdf2f8", "#db2777", true) : R("#fff", "#475569")) + (lit > .01 && d != null ? `<g opacity="${lit.toFixed(2)}">${R("#fff7ed", "#c2410c")}</g>` : ""), { z:1, o:op * f })); const fs = Math.min(ch * .62, cw * .8); sp.push(txS("dgt" + i, x, y + ch / 2 + fs * .34, d == null ? "?" : d, { fs, fix:true, own:true, halo:false, z:2, c:d == null ? "#db2777" : lit > .5 ? ORL.l : COL.ink, o:op * f })); fitS(sp, "dgw" + i, x, y + ch + u * 1.4, PLW[n - 1 - i], w - u * .2, u * .95, { cls:"ui", c:COL.muted, o:op * f }); });
    swapC(A.cap, B.cap, z ? 1 : t, (hh, p, k) => { if(p > .02) fitS(sp, "dgC" + k, b.x + b.w / 2, y + ch + u * 3.8, hh, b.w - u * .5, u * 1.45, { o:op * p }); });
    const Tk = B.tk || A.tk; if(Tk){ const f = z || B.tk && A.tk ? 1 : B.tk ? seg(t, .3, 1) : 1 - seg(t, 0, .4), m = Tk.length, q = Math.min(u * 4.2, (b.w - u * .4) / m), yy = y + ch + u * 5; Tk.forEach(([k, ok], i) => { const x = b.x + b.w / 2 + (i - (m - 1) / 2) * q; sp.push(rawS("tk" + i, `<rect x="${f1(x - q * .46)}" y="${f1(yy)}" width="${f1(q * .92)}" height="${f1(u * 2.1)}" rx="${f1(u * .5)}" fill="${ok ? "#dcfce7" : "#f1f5f9"}" stroke="${ok ? "#16a34a" : "#94a3b8"}" stroke-width="2"/>`, { z:1, o:op * f })); fitS(sp, "tkt" + i, x, yy + u * 1.45, `${k} ${ok ? "✓" : "✗"}`, q * .84, u * 1.15, { c:ok ? "#15803d" : COL.muted, halo:false, o:op * f }); }); }
  }
  /* ---------------- a row of numbers, some of them ringed ---------------- */
  function tkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, L = B.L, n = L.length, ct = u * 2.2; let bs = null; for(let c = 1; c <= n; c++) if(n % c === 0){ const r = n / c, s = Math.min((b.w - u) / (c * 1.14), (b.h - ct) / (r * 1.2), u * 3.6); if(!bs || s > bs.s + 1e-6) bs = { s, c, r }; }
    const { s, c, r } = bs, x0 = b.x + b.w / 2 - c * 1.14 * s / 2, y0 = b.y + (b.h - ct - r * 1.2 * s) / 2, hi = (M, v) => (M.hl || []).includes(v) ? 1 : 0;
    L.forEach((v, i) => { const x = x0 + (i % c + .5) * 1.14 * s, y = y0 + (Math.floor(i / c) + .5) * 1.2 * s, f = lerp(hi(A, v), hi(B, v), z ? 1 : seg(t, i / n * .5, i / n * .5 + .5)), R = (fl, l) => `<rect x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .22)}" fill="${fl}" stroke="${l}" stroke-width="2.4"/>`; sp.push(rawS("tr" + i, R("#fff", "#94a3b8") + (f > .01 ? `<g opacity="${f.toFixed(2)}">${R("#ccfbf1", "#0f766e")}</g>` : ""), { z:1, o:op })); sp.push(txS("trt" + i, x, y + s * .18, String(v), { fs:s * .5, fix:true, own:true, halo:false, z:2, c:f > .5 ? "#0f766e" : COL.ink, o:op })); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "trC" + k, b.x + b.w / 2, y0 + r * 1.2 * s + u * 1.7, h, b.w - u * .5, u * 1.35, { o:op * p }); });
  }
  /* ---------------- every number that some tiles can make ---------------- */
  function gdS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1, { p, a, q, c } = B, ct = u * 2.2, W = a + 1, R = c + 1, hw = Math.min(b.w * .24, u * 5.4), hh = u * 2.6, sw = Math.min((b.w - hw - u * .4) / W, u * 6), sh = Math.min((b.h - hh - ct) / R, sw * .8, u * 3.6), x0 = b.x + (b.w - hw - W * sw) / 2 + hw, y0 = b.y + (b.h - ct - hh - R * sh) / 2 + hh, wd = (k, v) => v === 0 ? `no ${k}s` : v === 1 ? `one ${k}` : `${wN(v)} ${k}s`;
    for(let i = 0; i < W; i++){ fitS(sp, "gdh" + i, x0 + (i + .5) * sw, y0 - u * .75, wd(p, i), sw - u * .3, u, { cls:"ui", c:pcO(p), o:op }); } for(let j = 0; j < R; j++) fitS(sp, "gdv" + j, x0 - hw / 2, y0 + (j + .5) * sh + u * .35, wd(q, j), hw - u * .4, u, { cls:"ui", c:pcO(q), o:op });
    const sh1 = (M, i, j) => M.f === 2 || M.f === 1 && i + j === 0 ? 1 : 0; let s = ""; for(let j = 0; j < R; j++) for(let i = 0; i < W; i++){ const f = z ? sh1(B, i, j) : lerp(sh1(A, i, j), sh1(B, i, j), seg(t, (i + j * W) / (W * R) * .6, (i + j * W) / (W * R) * .6 + .4)), x = x0 + i * sw, y = y0 + j * sh; s += `<rect x="${f1(x + 2)}" y="${f1(y + 2)}" width="${f1(sw - 4)}" height="${f1(sh - 4)}" rx="${f1(u * .45)}" fill="${f > .5 ? "#eef2ff" : "#fff"}" stroke="${f > .5 ? "#6366f1" : "#cbd5e1"}" stroke-width="2"/>`; if(f > .02) sp.push(txS(`gdt${i}.${j}`, x + sw / 2, y + sh / 2 + Math.min(sh * .5, u * 1.5) * .34, nS(pwV(p, i) * pwV(q, j)), { fs:Math.min(sh * .5, u * 1.5), fix:true, own:true, halo:false, z:2, o:op * f })); } sp.push(rawS("gdr", s, { z:0, o:op }));
    swapC(A.cap, B.cap, z ? 1 : t, (h, v, k) => { if(v > .02) fitS(sp, "gdC" + k, b.x + b.w / 2, y0 + R * sh + u * 1.8, h, b.w - u * .5, u * 1.35, { o:op * v }); });
  }


  /* ================= relate/roots.js: square roots and cube roots (Stage 4 Indices, 29 December 2026) =================
     After parts.js, sqline.js and powers.js. Every picture is a state, drawn on its way from one state to another: f(sp, b, A, B, t, o).
       HX("√{4 × 9} = 6")  a row of maths with roots as HTML (√{…}, ∛{…}, ^2, ? an empty box) · TR(…) the same for a label on the board · rtV(n, m) the root (m 2 or 3) · rtW(n, m) is it whole? · flR(n, m) the whole number just below it
       pkS  { m:"pk", w:"t" tiles | "c" small cubes, N, ar, mx, gh, sep, lab, cap }   N pieces: loose (ar null), in rows ([rows, in each row]) or in a cube ([e, e, e]). Any that don't fit stay beside it, in orange. Each piece glides to its place
              mx the largest edge there has to be room for, so the size stays the same · gh the next size up, dashed · sep the layers lifted apart · lab words on the edge
       ttS  { m:"tt", n, win, dg, rc, sq, al, sl, gh, lf, mk, hd, ru, dt, tq, cap }   a times table chart, n by n, and a square laid on it with its corner at the corner of the chart, true to scale (one cell is 1)
              win [x, y, w] the part that is seen (to zoom in) · dg the square numbers · rc [r, c] a rectangle from the corner · sq the side of the square, al its area, sl words on its edge · gh [4, 5] dashed squares · lf [n, k] k of the 2n + 1 cells round the n by n square
              mk a place marked on the diagonal, hd it can be dragged (G.tt) · ru 0 the columns are numbered in the middle, 1 the lines are numbered, as on a ruler · dt lines a tenth apart · tq [[s, words], …] squares that were tried
       cbS  { m:"cb", e, mx, gh, sl, cap }   a cube whose edge can be any length
       cgS  { m:"cg", a, b, ln, g, w, k, cap }   a × a blocks of b × b tiles: ln in a line, g the gaps between them, w and k words on the whole edge and on one block's edge
       abS  { m:"ab", a, b, p, cap }   a square of a × a and a square of b × b: p 0 side by side, 1 in an (a + b) by (a + b) frame, 2 all the tiles in one square
       exS  { m:"ex", E, hl, bar, pic, cap }   a row with roots, powers and brackets, held as data, and how it changes as each part is worked out (xN, xO, xR, xP, xB make its parts; exNext what comes first; exDo does it; exH writes it; exV its value)
              bar the end of the root’s bar can be dragged (G.ex) · pic { v, sp:[9, 16], pl, el } the tiles that are under the bar, as a square, and what is added after its edge ================= */
  const rtV = (n, m) => m === 3 ? Math.cbrt(n) : Math.sqrt(n), rtW = (n, m) => { const r = Math.round(rtV(n, m)); return pwV(r, m) === n; }, flR = (n, m) => { let r = Math.round(rtV(n, m)); while(pwV(r, m) > n) r--; while(pwV(r + 1, m) <= n) r++; return r; };
  const shutB = (s, i) => { let d = 0; for(let j = i; j < s.length; j++){ if(s[j] === "{") d++; else if(s[j] === "}" && !--d) return j; } return s.length; };
  /* long numbers get their small spaces, and a decimal can have an index */
  const Hin = s => H(s.replace(/(^|[^.\d])(\d{4,})/g, (m, a, n) => a + nS(+n)).replace(/(\d+\.\d+)\^(\d)/g, "\u0001$1\u0002$2\u0003")).slice(21, -7).replace(/\u0001/g, '<span class="pB">').replace(/\u0002/g, '</span><sup class="pI">').replace(/\u0003/g, "</sup>"), RADk = (x, k) => `<span class="rz">${k === 3 ? "∛" : "√"}(</span>${k === 3 ? `<span class="r3"><i aria-hidden="true">3</i>${RAD(x)}</span>` : RAD(x)}<span class="rz">)</span>`;
  function hxI(s){ s = String(s); let o = "", i = 0, buf = ""; const out = () => { if(buf){ const a = /^\s*/.exec(buf)[0], z = /\s*$/.exec(buf)[0]; o += buf.trim() ? a + Hin(buf.trim()) + z : buf; buf = ""; } }; while(i < s.length){ if((s[i] === "√" || s[i] === "∛") && s[i + 1] === "{"){ out(); const j = shutB(s, i + 1); o += RADk(hxI(s.slice(i + 2, j)), s[i] === "∛" ? 3 : 2); i = j + 1; if(s[i] === "^"){ o += `<sup class="pI">${s[i + 1]}</sup>`; i += 2; } continue; } buf += s[i++]; } out(); return o; }
  const HX = s => `<span class="nw eqn">${hxI(s)}</span>`, TR = s => TB(s).replace(/∛\{/g, "^{3}√{"), rtS = (n, m) => `${m === 3 ? "∛" : "√"}{${typeof n === "number" ? nS(n) : n}}`;

  /* ---------------- pieces: tiles or small cubes ---------------- */
  const PKC = { t:["#ede9fe", "#7c3aed"], x:["#ffedd5", "#ea580c"] }, CBX = { f:"#fed7aa", t:"#fff7ed", s:"#fdba74", l:"#c2410c" }, ghoB = (x, y, U, w, h, d, c) => { const W = w * U, H1 = h * U, dx = d * U * DX, dy = d * U * DY; return `<path d="M${f1(x)} ${f1(y)}h${f1(W)}v${f1(-H1)}h${f1(-W)}ZM${f1(x)} ${f1(y - H1)}l${f1(dx)} ${f1(-dy)}h${f1(W)}l${f1(-dx)} ${f1(dy)}M${f1(x + W + dx)} ${f1(y - H1 - dy)}v${f1(H1)}l${f1(-dx)} ${f1(dy)}" fill="none" stroke="${c || COL.muted}" stroke-width="2" stroke-dasharray="7 5"/>`; };
  /* n loose pieces in a box, as large as they can be, but not more than U */
  function looseP(n, X, Y, W, Hh, U, c){ const px = c ? 1.2 + DX : 1.24, py = c ? 1.2 + DY : 1.24; let best = null; for(let k = 1; k <= n; k++){ const r = Math.ceil(n / k), s = Math.min(W / (k * px), Hh / (r * py)); if(!best || s > best.s + 1e-9) best = { s, k, r }; } const s = Math.min(best.s, U); let k = best.k; if(s < best.s){ k = Math.min(n, Math.max(1, Math.floor(W / (s * px)))); const r0 = Math.floor(Hh / (s * py)), sq = Math.ceil(Math.sqrt(n * 1.6)); k = Math.max(Math.ceil(n / Math.max(1, r0)), Math.min(k, sq)); if(k * k === n && n > 1) k = Math.min(n, Math.floor(W / (s * px)), k + 2); } const r = Math.ceil(n / k), x0 = X + W / 2 - k * px * s / 2, y0 = Y + Hh / 2 - r * py * s / 2; return Array.from({ length:n }, (_, i) => ({ x:x0 + (i % k) * px * s, y:y0 + (Math.floor(i / k) + 1) * py * s, u:s })); }
  const pkBox = b => { const u = G.u, bt = u * 4; return { x:b.x + u * .4, y:b.y + u * .3, w:b.w - u * .8, h:b.h - bt - u * .3, cy:b.y + b.h }; };
  function pkL(b, M){
    const u = G.u, R = pkBox(b), c = M.w === "c", A = M.ar, used = A ? A.reduce((a, v) => a * v, 1) : 0, left = Math.max(0, M.N - used); if(!A) return { P:looseP(M.N, R.x, R.y, R.w, R.h, u * (c ? 2.4 : 2.8), c), R, left:0, used:0 };
    const side = R.w > R.h * .95, gapL = u * 1.2, sh = (e, s) => c ? spanO(e, e + (s ? (e - 1) * .75 : 0), e) : [e, e], own = c ? spanO(A[2], A[1] + (M.sep ? (A[1] - 1) * .75 : 0), A[0]) : [A[1], A[0]], big = [Math.max(own[0], M.mx ? sh(M.mx)[0] : 0), Math.max(own[1], M.mx ? sh(M.mx)[1] : 0)], fr = left || M.lo ? (side ? .64 : .68) : 1, W = side ? R.w * fr - (fr < 1 ? gapL : 0) : R.w, Hh = side ? R.h : R.h * fr - (fr < 1 ? gapL : 0);
    const U = Math.min(W / big[0], Hh / big[1], u * 4.4), x0 = R.x + W / 2 - big[0] * U / 2, y0 = R.y + Hh / 2 + big[1] * U / 2, P = [];   // the corner stays where it is while the edge grows
    if(c) for(let i = 0; i < Math.min(used, M.N); i++){ const e = A[0], j = Math.floor(i / (e * e)), k = Math.floor(i % (e * e) / e), q = i % e; P.push({ x:x0 + q * U + k * U * DX, y:y0 - j * U * (1 + (M.sep ? .75 : 0)) - k * U * DY, u:U, d:[-k, j, q] }); } else for(let i = 0; i < Math.min(used, M.N); i++) P.push({ x:x0 + i % A[1] * U, y:y0 - own[1] * U + (Math.floor(i / A[1]) + 1) * U, u:U });
    if(left) looseP(left, side ? R.x + W + gapL : R.x, side ? R.y : R.y + Hh + gapL, side ? R.w - W - gapL : R.w, side ? R.h : R.h - Hh - gapL, Math.min(U, u * 2.4), c).forEach(p => { p.ex = 1; P.push(p); });
    return { P, R, U, x0, y0, own, left, used };
  }
  const pieO = (p, c, ex) => c ? blkO(p.x, p.y, p.u, 1, 1, 1, false, ex ? CBX : null).replace(/stroke-width="1.8"/g, `stroke-width="${p.u < 9 ? .8 : p.u < 16 ? 1.1 : 1.5}"`) : `<rect x="${f1(p.x)}" y="${f1(p.y - p.u)}" width="${f1(p.u)}" height="${f1(p.u)}" rx="${f1(p.u * .08)}" fill="${ex ? PKC.x[0] : PKC.t[0]}" stroke="${ex ? PKC.x[1] : PKC.t[1]}" stroke-width="${p.u < 9 ? .8 : 1.5}"/>`;
  function pkS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, c = B.w === "c", La = pkL(b, A), Lb = pkL(b, B), n = Math.max(La.P.length, Lb.P.length), many = c && B.N > 64;
    if(z || !many){ const Q = []; for(let i = 0; i < n; i++){ const p = La.P[i] || Lb.P[i], q = Lb.P[i] || La.P[i], e = z ? 1 : ease(seg(t, .5 * i / n, .5 * i / n + .5)); Q.push({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), u:lerp(p.u, q.u, e), d:q.d || p.d || [0, 0, i], ex:(e > .5 ? q : p).ex }); } if(c) Q.sort((a, d) => a.d[0] - d.d[0] || a.d[1] - d.d[1] || a.d[2] - d.d[2]); sp.push(rawS("pk", Q.map(p => pieO(p, c, p.ex)).join(""), { z:1, o:op })); }
    else { const all = (L, q, k) => { if(q > .01) sp.push(rawS(k, L.P.slice().sort((a, d) => a.d && d.d ? a.d[0] - d.d[0] || a.d[1] - d.d[1] || a.d[2] - d.d[2] : 0).map(p => pieO(p, c, p.ex)).join(""), { z:1, o:op * q })); }; all(La, 1 - seg(t, 0, .5), "pka"); all(Lb, seg(t, .4, .95), "pkb"); }
    const gh = (M, L, q, k) => { if(!M.gh || q < .02 || !L.U) return; const e = M.gh, w = e * L.U; sp.push(rawS("pkg" + k, c ? ghoB(L.x0, L.y0, L.U, e, e, e) : boxR(L.x0, L.y0 - w, w, w, "none", COL.muted, 2, "7 5"), { z:2, o:op * q })); }; if(z) gh(B, Lb, 1, ""); else { gh(A, La, 1 - seg(t, 0, .4), "a"); gh(B, Lb, seg(t, .6, 1), ""); }
    const edge = (M, L, q, k) => { if(!M.lab || q < .02 || !L.U) return; const w = (c ? M.ar[2] : M.ar[1]) * L.U, y = L.y0 + u * .75, h = TR(M.lab); sp.push(rawS("pke" + k, `<path d="M${f1(L.x0)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(L.x0)} ${f1(y)}h${f1(w)}M${f1(L.x0 + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${COL.start}" stroke-width="2.4" fill="none"/>`, { z:2, o:op * q }), txS("pkl" + k, L.x0 + w / 2, y + u * 1.5, h, { fs:u * 1.35, c:COL.start, fix:true, own:true, z:3, o:op * q })); }; const lk = M => M.lab + "|" + JSON.stringify(M.ar); if(z || lk(A) === lk(B) && Math.abs((La.U || 0) - (Lb.U || 0)) < .01) edge(B, Lb, 1, ""); else { edge(A, La, 1 - seg(t, 0, .35), "a"); edge(B, Lb, seg(t, .7, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "pkc" + k, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- a square laid on a times table chart ---------------- */
  function ttF(b, M){ const u = G.u, hs = Math.max(u * 1.7, 19), bt = u * 2.5, S1 = Math.min(b.w - hs - u * .5, b.h - hs - bt), x0 = b.x + (b.w - S1 - hs) / 2 + hs, y0 = b.y + hs + Math.max(0, (b.h - hs - bt - S1) * .4), w = M.win || [0, 0, M.n]; return ttW({ hs, S:S1, x0, y0, cy:y0 + S1 }, w); }
  const ttW = (F, w) => { const k = F.S / w[2]; return Object.assign({}, F, { w, k, X:v => F.x0 + (v - w[0]) * k, Y:v => F.y0 + (v - w[1]) * k, V:p => ((p[0] - F.x0) / k + w[0] + (p[1] - F.y0) / k + w[1]) / 2 }); };
  const TTC = { ln:"#d6e0f0", hd:"#eef2ff", hk:"#1e3a8a", sq:"#bbf7d0", rc:"#fde68a" }, lfC = n => { const L = []; for(let r = 1; r <= n + 1; r++) L.push([r, n + 1]); for(let c = n; c >= 1; c--) L.push([n + 1, c]); return L; };
  const numO = (L, fs, c, w) => `<g text-anchor="middle" fill="${c}">${L.map(n => `<text x="${f1(n.x)}" y="${f1(n.y)}" font-size="${f1(fs)}" style="font-family:var(--uiFont);font-weight:${w}">${n.h}</text>`).join("")}</g>`;
  function ttS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, F0 = ttF(b, B), wa = A.win || [0, 0, A.n], wb = B.win || [0, 0, B.n], e = z ? 1 : t; let w = wb; if(!z && String(wa) !== String(wb)){ const q = seg(t, 0, .8), W = Math.exp(lerp(Math.log(wa[2]), Math.log(wb[2]), q)), f = Math.abs(wa[2] - wb[2]) > 1e-6 ? (W - wa[2]) / (wb[2] - wa[2]) : q; w = [lerp(wa[0], wb[0], f), lerp(wa[1], wb[1], f), W]; }
    const F = ttW(F0, w), { X, Y, k, S:S1, x0, y0, hs } = F, n = B.n, has = f => { const a = A[f] != null && A[f] !== false, c = B[f] != null && B[f] !== false; return z ? c ? 1 : 0 : a && c && JSON.stringify(A[f]) === JSON.stringify(B[f]) ? 1 : lerp(a ? 1 : 0, c ? 1 : 0, t); }, dat = f => B[f] != null && B[f] !== false ? B[f] : A[f], cid = `tt${qKey}${G.card ? "c" : ""}`, R = (r, c, h, q) => `<rect x="${f1(X(c - 1))}" y="${f1(Y(r - 1))}" width="${f1(k)}" height="${f1(k)}" fill="${h}"${q < 1 ? ` opacity="${q.toFixed(3)}"` : ""}/>`;
    const lo = Math.max(0, Math.floor(w[0] + 1e-6)), hi = Math.min(n, Math.ceil(w[0] + w[2] - 1e-6)), lines = []; let s = `<clipPath id="${cid}"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(S1)}" height="${f1(S1)}"/></clipPath>`, g = `<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(S1)}" height="${f1(S1)}" fill="#fff"/>`;
    const aD = has("dg"); if(aD > .01) for(let i = lo + 1; i <= hi; i++) g += R(i, i, TTC.sq, aD);
    const rc = (M, q) => { if(M.rc && q > .01) for(let r = 1; r <= M.rc[0]; r++) for(let c = 1; c <= M.rc[1]; c++) g += R(r, c, r === M.rc[0] && c === M.rc[1] ? TTC.rc : "#fef9e7", q); }; if(z || JSON.stringify(A.rc) === JSON.stringify(B.rc)) rc(B, 1); else { rc(A, 1 - seg(t, 0, .5)); rc(B, seg(t, .4, 1)); }
    if(has("lf") > .01){ const [m, j, jt] = dat("lf"), q = has("lf"), ja = z || !A.lf ? j : lerp(A.lf[1], j, t); lfC(m).forEach(([r, c], i) => { g += R(r, c, "#ffedd5", q); const f = clamp((A.lf ? ja : j * (z ? 1 : seg(t, .3, 1))) - i, 0, 1); if(f > 0) g += `<rect x="${f1(X(c - 1) + k * .07)}" y="${f1(Y(r - 1) + k * .07)}" width="${f1(k * .86)}" height="${f1(k * .86)}" rx="${f1(k * .08)}" fill="#fb923c" opacity="${(f * q).toFixed(2)}"/>`; }); }
    let L = ""; const inX = v => X(v) > x0 - .5 && X(v) < x0 + S1 + .5, inY = v => Y(v) > y0 - .5 && Y(v) < y0 + S1 + .5; for(let i = lo; i <= hi; i++) L += (inX(i) ? `M${f1(X(i))} ${f1(y0)}v${f1(S1)}` : "") + (inY(i) ? `M${f1(x0)} ${f1(Y(i))}h${f1(S1)}` : ""); const aT = has("dt"); if(aT > .01){ let T = ""; for(let i = Math.ceil(w[0] * 10); i <= (w[0] + w[2]) * 10; i++) if(i % 10) T += (inX(i / 10) ? `M${f1(X(i / 10))} ${f1(y0)}v${f1(S1)}` : "") + (inY(i / 10) ? `M${f1(x0)} ${f1(Y(i / 10))}h${f1(S1)}` : ""); g += `<path d="${T}" stroke="#dbe4f3" stroke-width="1" opacity="${aT.toFixed(2)}"/>`; } g += `<path d="${L}" stroke="${k > 60 ? "#94a3b8" : TTC.ln}" stroke-width="${k > 60 ? 2 : 1.3}"/>`;
    s += `<g clip-path="url(#${cid})">${g}</g><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(S1)}" height="${f1(S1)}" fill="none" stroke="#94a3b8" stroke-width="1.6"/>`;
    s += `<rect x="${f1(x0 - hs)}" y="${f1(y0 - hs)}" width="${f1(S1 + hs)}" height="${f1(hs)}" fill="${TTC.hd}"/><rect x="${f1(x0 - hs)}" y="${f1(y0)}" width="${f1(hs)}" height="${f1(S1)}" fill="${TTC.hd}"/>`; const ru = lerp(A.ru || 0, B.ru || 0, z ? 1 : t); if(ru > .01){ let T = ""; const dv = aT > .5 ? 10 : 1; for(let i = Math.ceil(w[0] * dv - 1e-6); i <= (w[0] + w[2]) * dv + 1e-6; i++){ const q = i % dv ? .22 : .42; T += (inX(i / dv) ? `M${f1(X(i / dv))} ${f1(y0)}v${f1(-hs * q)}` : "") + (inY(i / dv) ? `M${f1(x0)} ${f1(Y(i / dv))}h${f1(-hs * q)}` : ""); } s += `<path d="${T}" stroke="${TTC.hk}" stroke-width="2" opacity="${ru.toFixed(2)}"/>`; }
    sp.push(rawS("ttG", s, { z:0, o:op }));
    /* the numbers in the cells, and along the edges: in the middle of a column, or on the lines */
    const fs = Math.min(k * (G.wide || G.card ? .44 : .52), u * lerp(2.6, 1.9, aT), k / (n > 9 ? 1.95 : 1.5)), list = []; for(let r = lo + 1; r <= hi; r++) for(let c = lo + 1; c <= hi; c++){ const cn = lerp(.5, .17, aT), x = X(c - cn), y = Y(r - lerp(.5, .13, aT)); if(x > x0 && x < x0 + S1 && y > y0 && y < y0 + S1) list.push({ x, y:y + fs * .35, h:String(r * c), a:"middle" }); }
    if(fs > (G.card ? 5 : 7.4)) sp.push(rawS("ttN", numO(list, fs, "#0f172a", 750), { z:1, o:op * lerp(1, .3, aT) }));
    const hf = Math.min(hs * .62, k * .62), hy = ru * hs * .24, HL = []; for(let i = lo; i <= hi; i++){ const v = i - .5 * (1 - ru); if(i === 0 && ru < .98) continue; const x = X(v), y = Y(v); if(x >= x0 - 2 && x <= x0 + S1 + 2) HL.push({ x:clamp(x, x0 + (ru ? 0 : 0), x0 + S1), y:y0 - hs * .5 + hf * .35 - hy, h:String(i), a:"middle" }); if(y >= y0 - 2 && y <= y0 + S1 + 2 && (i || ru < .98)) HL.push({ x:x0 - hs * .5 - hy, y:y + hf * .35, h:String(i), a:"middle" }); }
    sp.push(rawS("ttH", numO(HL, hf, TTC.hk, 850), { z:1, o:op }));
    if(aT > .5 && k * .1 > txW("4.5", hf * .82) + 4){ const T2 = []; for(let i = Math.ceil(w[0] * 10); i <= (w[0] + w[2]) * 10; i++) if(i % 10 && X(i / 10) < x0 + S1 - 3) T2.push({ x:X(i / 10), y:y0 - hs * .5 + hf * .35 - hy, h:(i / 10).toFixed(1), a:"middle" }); sp.push(rawS("ttT", numO(T2, hf * .82, "#475569", 750), { z:1, o:op * seg(aT, .5, 1) })); }
    /* dashed squares, and squares that were tried */
    const box = (v, c, sw, d, f) => { const X1 = Math.max(x0, X(0)), Y1 = Math.max(y0, Y(0)), x2 = Math.min(X(v), x0 + S1), y2 = Math.min(Y(v), y0 + S1); return `<path d="M${f1(X1)} ${f1(Y1)}H${f1(x2)}${X(v) <= x0 + S1 ? `V${f1(y2)}` : `M${f1(x2)} ${f1(y2)}`}${Y(v) <= y0 + S1 ? `H${f1(X1)}` : `M${f1(X1)} ${f1(y2)}`}V${f1(Y1)}" fill="none" stroke="${c}" stroke-width="${sw}"${d ? ` stroke-dasharray="${d}"` : ""}/>${f ? `<rect x="${f1(X1)}" y="${f1(Y1)}" width="${f1(x2 - X1)}" height="${f1(y2 - Y1)}" fill="${f}"/>` : ""}`; };
    if(has("gh") > .01) sp.push(rawS("ttO", dat("gh").map(v => box(v, "#334155", 2.4, "7 5")).join(""), { z:2, o:op * has("gh") }));
    if(has("tq") > .01) dat("tq").forEach(([v, h, c], i) => { const q = z || A.tq && A.tq[i] ? has("tq") : t, xx = X(v), low = v < (dat("sq") || 99); sp.push(rawS("ttQ" + v, box(v, c || "#0f766e", 2.6, "6 4"), { z:2, o:op * q })); const wq = txW(TR(h || ""), u * 1.05) / 2, sv = dat("sq"), al = (B.sq != null ? B : A).al, tight = low && al && sv && Y(v) - u * .55 < Math.max(y0, Y(0)) + u * 3.3, xs = Math.min(X(sv || 1), x0 + S1), ax = tight ? Math.max(xs, (Math.max(x0, X(0)) + xs) / 2 + txW(TR(al), Math.min(u * 1.3, (X(sv) - x0) / 3.6)) / 2) + u * .9 : 0; if(h) sp.push(pillS("ttq" + v, clamp(tight ? ax + wq : (x0 + xx) / 2, x0 + wq + 8, x0 + S1 - wq - 8), tight ? Math.max(y0, Y(0)) + u * 1.7 : low ? Y(v) - u * .55 : Y(v) + u * 1.35, TR(h), u * 1.05, "#fff", c || "#0f766e", c || "#0f766e", { o:op * q })); });
    /* the square: it slides in from the right */
    const sa = A.sq, sb = B.sq; if(sb != null || !z && sa != null){ const inn = sa == null, out = sb == null, v = z ? sb : inn ? sb : out ? sa : lerp(sa, sb, t), q = z ? 1 : inn ? seg(t, 0, .25) : out ? 1 - t : 1, dx = z || !inn ? 0 : (1 - ease(seg(t, .05, .9))) * (G.W - x0 - 10), M = B.sq != null ? B : A, xe = X(v), ye = Y(v); const X1 = Math.max(x0, X(0)), Y1 = Math.max(y0, Y(0));
      sp.push(rawS("ttS", `<g transform="translate(${f1(dx)} 0)"><rect x="${f1(X1)}" y="${f1(Y1)}" width="${f1(Math.min(xe, x0 + S1) - X1)}" height="${f1(Math.min(ye, y0 + S1) - Y1)}" fill="${RTC.s}" fill-opacity=".17"/>${box(v, RTC.s, 3.4)}</g>`, { z:2, o:op * q }));
      const f2 = z ? 1 : inn ? seg(t, .1, .3) : q, cx = (X1 + Math.min(xe, x0 + S1)) / 2 + dx, cy = (Y1 + Math.min(ye, y0 + S1)) / 2; if(M.al) sp.push(pillS("ttA", cx, k > 60 ? Y1 + u * 1.7 : cy + u * .4, TR(M.al), Math.min(u * 1.3, (xe - x0) / 3.6), "#fff", RTC.s, RTC.k, { o:op * q * f2 }));
      const eg = (h, q2, kk) => { if(!h || q2 < .02) return; const T = TR(h), w2 = txW(T, u * 1.12) / 2 + u * .5; sp.push(rawS("ttE" + kk, `<path d="M${f1(xe)} ${f1(ye)}V${f1(F.cy + u * .45)}" stroke="${RTC.s}" stroke-width="2" stroke-dasharray="3 4"/>`, { z:2, o:op * q2 }), pillS("ttL" + kk, clamp(xe, x0 + w2 - hs, Math.max(x0 + w2, x0 + S1 - w2 + u)), F.cy + u * 1.75, T, u * 1.12, "#ede9fe", RTC.s, RTC.k, { o:op * q2 })); }; if(z || A.sl === B.sl) eg(B.sl, z ? 1 : q, ""); else { eg(A.sl, 1 - seg(t, 0, .35), "a"); eg(B.sl, seg(t, .65, 1), ""); } }
    /* the class's mark on the diagonal */
    const mk = B.mk != null ? B.mk : A.mk; if(mk != null && has("mk") > .01){ const x = X(mk), y = Y(mk), q = has("mk"); if(x <= x0 + S1 + 2 && x >= x0 - 2){ if(B.hd) sp.push(rawS("ttM", `<path d="M${f1(x0)} ${f1(y0)}L${f1(x0 + S1)} ${f1(y0 + S1)}" stroke="${RTC.g}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7"/><path d="M${f1(x0)} ${f1(y)}H${f1(x)}V${f1(y0)}" stroke="${RTC.g}" stroke-width="2.2" fill="none" stroke-dasharray="7 5"/>`, { z:2, o:op * q }), hdlS("ttD", [x, y], RTC.g, u * .7)); else sp.push(rawS("ttP", `<path d="M${f1(x - u * .42)} ${f1(y)}h${f1(u * .84)}M${f1(x)} ${f1(y - u * .42)}v${f1(u * .84)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M${f1(x - u * .42)} ${f1(y)}h${f1(u * .84)}M${f1(x)} ${f1(y - u * .42)}v${f1(u * .84)}" stroke="${RTC.g}" stroke-width="3.6" stroke-linecap="round"/>`, { z:4, o:op * q })); } }
    if(!B.sl || B.cap) swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "ttc" + kk, b.x + b.w / 2, F.cy + u * 1.75, TR(h), b.w - u, u * 1.2, { c:COL.ink, o:op * p }); });
    if(z && op === 1 && !G.card) G.tt = { F, v:mk, s:sb };
    return F;
  }
  const RTC = { s:"#7c3aed", k:"#5b21b6", g:"#db2777" };

  /* ---------------- a cube with an edge of any length ---------------- */
  function cbS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, mx = lerp(A.mx, B.mx, z ? 1 : t), e = lerp(A.e, B.e, z ? 1 : t), R = pkBox(b), full = spanO(mx, mx, mx), U = Math.min(R.w / full[0], R.h / full[1], u * 5), x0 = R.x + R.w / 2 - full[0] * U / 2, y0 = R.y + R.h / 2 + full[1] * U / 2;
    if(B.gh || A.gh){ const q = z ? B.gh ? 1 : 0 : lerp(A.gh ? 1 : 0, B.gh ? 1 : 0, t), g = B.gh || A.gh; if(q > .01) sp.push(rawS("cbG", ghoB(x0, y0, U, g, g, g), { z:0, o:op * q })); } sp.push(rawS("cb", blkO(x0, y0, U, e, e, e, true), { z:1, o:op }));
    if(B.inn) sp.push(rawS("cbI", ghoB(x0, y0, U, B.inn, B.inn, B.inn, "#5b21b6"), { z:2, o:op }));
    const eg = (h, q, k, ee) => { if(!h || q < .02) return; const w = ee * U, y = y0 + u * .75; sp.push(rawS("cbe" + k, `<path d="M${f1(x0)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(x0)} ${f1(y)}h${f1(w)}M${f1(x0 + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${COL.start}" stroke-width="2.4" fill="none"/>`, { z:2, o:op * q }), txS("cbl" + k, x0 + w / 2, y + u * 1.5, TR(h), { fs:u * 1.35, c:COL.start, fix:true, own:true, z:3, o:op * q })); }; if(z || A.sl === B.sl) eg(B.sl, 1, "", e); else { eg(A.sl, 1 - seg(t, 0, .4), "a", e); eg(B.sl, seg(t, .6, 1), "", e); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "cbc" + k, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- a square cut into blocks ---------------- */
  function cgL(b, M){ const u = G.u, a = M.a, k = M.b, R0 = pkBox(b), tp = G.card ? 0 : u * 1.9, R = Object.assign({}, R0, { y:R0.y + tp, h:R0.h - tp }), n = a * a, g = M.g || 0; let c = a, gp = g; if(M.ln){ gp = Math.max(.45, k * .16); let best = 0; for(let i = 1; i <= n; i++){ if(i === a && n > 1) continue; const r = Math.ceil(n / i), s = Math.min(R.w / (i * k + (i - 1) * gp), R.h / (r * k + (r - 1) * gp)); if(s > best + 1e-9){ best = s; c = i; } } } const r = Math.ceil(n / c), W = c * k + (c - 1) * gp, Hh = r * k + (r - 1) * gp, U = Math.min(R.w / Math.max(W, a * k), R.h / Math.max(Hh, a * k), u * 3.4), x0 = R.x + R.w / 2 - W * U / 2, y0 = R.y + R.h / 2 - Hh * U / 2; return { U, R, W, Hh, x0, y0, P:Array.from({ length:n }, (_, i) => [x0 + i % c * (k + gp) * U, y0 + Math.floor(i / c) * (k + gp) * U]) }; }
  function cgS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, a = B.a, k = B.b, La = cgL(b, A), Lb = cgL(b, B), n = a * a, U = z ? Lb.U : lerp(La.U, Lb.U, ease(t)); let s = "";
    const cut = lerp(A.g || A.ln ? 1 : A.ct ? 1 : 0, B.g || B.ln ? 1 : B.ct ? 1 : 0, z ? 1 : t); if(cut < .01) s = tilesO(Lb.x0, Lb.y0, U, a * k, a * k, TL[0], 2.7); else for(let i = 0; i < n; i++){ const e = z ? 1 : ease(seg(t, .4 * i / n, .4 * i / n + .6)), x = lerp(La.P[i][0], Lb.P[i][0], e), y = lerp(La.P[i][1], Lb.P[i][1], e), C = cut > .02 && (i % a + Math.floor(i / a)) % 2 ? ["#ddd6fe", TL[0][1]] : TL[0]; s += tilesO(x, y, U, k, k, C, .8 + 1.9 * cut); } sp.push(rawS("cg", s, { z:1, o:op }));
    const lab = (h, x, y, w, q, key, up) => { if(!h || q < .02) return; const T = TR(h); sp.push(rawS("cgb" + key, `<path d="M${f1(x)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(x)} ${f1(y)}h${f1(w)}M${f1(x + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${up ? "#c2410c" : COL.start}" stroke-width="2.4" fill="none"/>`, { z:2, o:op * q }), txS("cgt" + key, clamp(x + w / 2, b.x + txW(T, u * 1.3) / 2, b.x + b.w - txW(T, u * 1.3) / 2), up ? y - u * .6 : y + u * 1.45, T, { fs:u * 1.3, c:up ? "#c2410c" : COL.start, fix:true, own:true, z:3, o:op * q })); };
    const both = (M, L, q, key) => { if(M.w) lab(M.w, L.x0, L.y0 + L.Hh * L.U + u * .7, L.W * L.U, q, "w" + key); if(M.k) lab(M.k, L.x0, L.y0 - u * .55, k * L.U, q, "k" + key, true); }; const sm = JSON.stringify([A.w, A.k, A.g, A.ln]) === JSON.stringify([B.w, B.k, B.g, B.ln]); if(z || sm) both(B, Lb, 1, ""); else { both(A, La, 1 - seg(t, 0, .35), "a"); both(B, Lb, seg(t, .7, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "cgc" + kk, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- two squares, side by side and together ---------------- */
  function abL(b, M){ const u = G.u, { a, b:c } = M, n = a + c, R = pkBox(b), r = Math.sqrt(a * a + c * c), U = Math.min(R.w / n, R.h / n, u * 3.6), x0 = R.x + (R.w - n * U) / 2, yb = R.y + R.h / 2 + n * U / 2, P = [], wh = rtW(a * a + c * c, 2), q = Math.round(r); for(let i = 0; i < a * a; i++){ const cx = i % a, cy = Math.floor(i / a); P.push(M.p === 2 ? wh ? [i % q, Math.floor(i / q)] : null : M.p === 1 ? [cx, cy - n + a] : [cx, cy]); } for(let i = 0; i < c * c; i++){ const j = i + a * a, cx = i % c, cy = Math.floor(i / c); P.push(M.p === 2 ? wh ? [j % q, Math.floor(j / q)] : null : [a + cx, cy]); } const base = M.p === 2 ? q : 0, top = i => M.p === 2 ? q : i < a * a ? a : c; return { U, x0, yb, n, r, wh, P:P.map((p, i) => p && [x0 + p[0] * U, yb - (top(i) - p[1]) * U]) }; }
  function abS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, La = abL(b, A), Lb = abL(b, B), { a, b:c } = B, U = Lb.U, C = i => i < a * a ? TL[1] : TL[2], pc = (x, y, i, q) => `<rect x="${f1(x + .6)}" y="${f1(y + .6)}" width="${f1(U - 1.2)}" height="${f1(U - 1.2)}" rx="${f1(U * .08)}" fill="${C(i)[0]}" stroke="${C(i)[1]}" stroke-width="1.6"${q < 1 ? ` opacity="${q.toFixed(2)}"` : ""}/>`, n = a * a + c * c; let s = "";
    const whole = M => M.p !== 2 || Lb.wh, one = (M, q) => { if(M.p === 2 && !Lb.wh && q > .01) sp.push(rawS("abO", boxR(Lb.x0, Lb.yb - Lb.r * U, Lb.r * U, Lb.r * U, TL[0][0], TL[0][1], 3), { z:1, o:op * q })); };
    if(z || whole(A) && whole(B)){ if(whole(B)) for(let i = 0; i < n; i++){ const e = z ? 1 : ease(seg(t, .4 * i / n, .4 * i / n + .6)); s += pc(lerp(La.P[i][0], Lb.P[i][0], e), lerp(La.P[i][1], Lb.P[i][1], e), i, 1); } one(B, 1); } else { const M = whole(A) ? A : B, L = whole(A) ? La : Lb, q = whole(A) ? 1 - seg(t, 0, .5) : seg(t, .5, 1); for(let i = 0; i < n; i++) s += pc(...L.P[i], i, 1); s = `<g opacity="${q.toFixed(2)}">${s}</g>`; one(M === A ? B : A, 1 - q); } if(s) sp.push(rawS("ab", s, { z:1, o:op }));
    const fr = z ? B.p === 1 ? 1 : 0 : lerp(A.p === 1 ? 1 : 0, B.p === 1 ? 1 : 0, t); if(fr > .01){ const w = Lb.n * U, x0 = Lb.x0, y1 = Lb.yb - w; sp.push(rawS("abF", boxR(x0, y1, w, w, "none", COL.muted, 2.2, "7 5") + boxR(x0 + a * U + 2, y1 + 2, c * U - 4, a * U - 4, "#fff1f2", "#e11d48", 2, "5 4") + boxR(x0 + 2, y1 + a * U + 2, a * U - 4, c * U - 4, "#fff1f2", "#e11d48", 2, "5 4"), { z:0, o:op * fr })); const f = Math.min(u * 1.2, Math.min(a, c) * U * .5); if(f > 8) [[x0 + (a + c / 2) * U, y1 + a * U / 2, "abx"], [x0 + a * U / 2, y1 + (a + c / 2) * U, "aby"]].forEach(([x, y, kk]) => { const h = `${a} × ${c}`, g = Math.min(f, (kk === "abx" ? c : a) * U / txW(h, 1) * .86); sp.push(txS(kk, x, y + g * .34, h, { fs:g, c:"#be123c", fix:true, own:true, z:3, o:op * fr })); }); }
    const bas = (M, q, kk) => { if(q < .02) return; const y = Lb.yb + u * .75, ln = (x, w, h, c0, k2, dy) => sp.push(rawS("abl" + k2 + kk, `<path d="M${f1(x)} ${f1(y - u * .3)}v${f1(u * .6)}M${f1(x)} ${f1(y)}h${f1(w)}M${f1(x + w)} ${f1(y - u * .3)}v${f1(u * .6)}" stroke="${c0}" stroke-width="2.6" fill="none"/>`, { z:2, o:op * q }), txS("abt" + k2 + kk, x + w / 2, y + u * 1.5, TR(h), { fs:u * 1.3, c:c0, fix:true, own:true, z:3, o:op * q })); if(M.p === 2) ln(Lb.x0, Lb.r * U, M.sl || (Lb.wh ? String(Math.round(Lb.r)) : rtS(n, 2)), COL.start, "o"); else { ln(Lb.x0, a * U, String(a), TL[1][1], "a"); ln(Lb.x0 + a * U, c * U, String(c), TL[2][1], "b"); } }; if(z || A.p === B.p && A.sl === B.sl || A.p !== 2 && B.p !== 2) bas(B, 1, ""); else { bas(A, 1 - seg(t, 0, .35), "a"); bas(B, seg(t, .65, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "abc" + kk, b.x + b.w / 2, b.y + b.h - u * .55, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- a row with roots, powers and brackets ---------------- */
  /* its parts: a number, a sign, a root (k 2 or 3) of a row, a number with an index, a row in brackets. Each has an id, so it can be followed as the row changes */
  let XID = 0; const xid = () => "x" + (++XID), xN = (v, id) => ({ t:"n", v, id:id || xid() }), xO = (v, id) => ({ t:"o", v, id:id || xid() }), xR = (x, k, id) => ({ t:"r", k:k || 2, x, id:id || xid() }), xP = (v, e, id) => ({ t:"p", v, e:e || 2, id:id || xid() }), xB = (x, e, id) => ({ t:"b", x, e:e || 0, id:id || xid() });
  const opF = (a, o, b) => o === "+" ? a + b : o === "−" ? a - b : o === "×" ? a * b : a / b, n6 = v => Math.round(v * 1e6) / 1e6, atomV = z => z.t === "n" ? z.v : z.t === "p" ? pwV(z.v, z.e) : z.t === "r" ? n9(rtV(exV(z.x), z.k)) : z.e ? pwV(exV(z.x), z.e) : exV(z.x);
  function exV(E){ const V = E.filter((z, i) => i % 2 === 0).map(atomV), O2 = E.filter((z, i) => i % 2).map(z => z.v); for(let i = 0; i < O2.length;) if(/[×÷]/.test(O2[i])){ V.splice(i, 2, opF(V[i], O2[i], V[i + 1])); O2.splice(i, 1); } else i++; return n9(V.reduce((a, v, i) => i ? opF(a, O2[i - 1], v) : v, 0)); }
  const exT = E => E.map(z => z.t === "n" ? nS(z.v) : z.t === "o" ? ` ${z.v} ` : z.t === "p" ? `${nS(z.v)}^${z.e}` : z.t === "r" ? `${z.k === 3 ? "∛" : "√"}{${exT(z.x)}}` : `(${exT(z.x)})${z.e ? `^${z.e}` : ""}`).join(""), exH = E => HX(exT(E));
  /* everything that can be done now: { in: what it is inside, id(s), say }. exNext gives the one that comes first (or several of the same kind that don't touch) */
  const lone = z => z.x.length === 1 && z.x[0].t === "n";
  function exNext(E){
    const deep = E.find(z => (z.t === "r" || z.t === "b") && !lone(z)); if(deep) return Object.assign(exNext(deep.x), { host:deep.id, kind:deep.t });
    const un = E.filter(z => z.t === "p" || (z.t === "r" || z.t === "b") && lone(z)); if(un.length) return { d:"u", at:un.map(z => z.id) }; for(const re of [/[×÷]/, /[+−]/]){ const i = E.findIndex(z => z.t === "o" && re.test(z.v)); if(i > 0) return { d:"o", at:[E[i].id] }; } return null;
  }
  /* the row after those parts are worked out. Brackets with only one number left in them go: (3 + 3)^2 becomes 6^2, and rv keeps what the brackets came to */
  function exDo(E, N){
    const out = []; E.forEach((z, i) => { if(N.at.includes(z.id) && z.t !== "o"){ out.push(Object.assign(xN(n9(atomV(z)), "v" + z.id), { fr:[z.id].concat(z.x ? z.x.map(q => q.id) : []) })); return; } if(z.t === "o" && N.at.includes(z.id)){ const a = out.pop(), c = E[i + 1]; out.push(Object.assign(xN(n9(opF(atomV(a), z.v, atomV(c))), "v" + z.id), { fr:[a.id, z.id, c.id] })); out.skip = c.id; return; } if(out.skip === z.id){ out.skip = null; return; } if(!z.x || lone(z)){ out.push(z); return; } const y = Object.assign({}, z, { x:exDo(z.x, N) }), v = y.x[0]; out.push(z.t === "b" && lone(y) && v.v >= 0 ? Object.assign(z.e ? xP(v.v, z.e, "w" + z.id) : xN(v.v, "w" + z.id), { fr:[z.id].concat(z.x.map(q => q.id), v.fr || []), rv:v }) : y); }); delete out.skip; return out;
  }
  const findX = (E, id) => { for(const z of E){ if(z.id === id) return z; if(z.x){ const r = findX(z.x, id); if(r) return r; } } return null; }, sideX = (E, id) => { for(let i = 0; i < E.length; i++){ if(E[i].id === id) return [E[i - 1], E[i], E[i + 1]]; if(E[i].x){ const r = sideX(E[i].x, id); if(r) return r; } } return null; };
  /* the words for one thing that could be done, as in "√{25}" or "16 + 9" */
  const opW = (E, id) => { const z = findX(E, id); return z.t === "o" ? exT(sideX(E, id)) : exT([z]); }, opsX = E => { const L = []; E.forEach((z, i) => { if(z.t === "o") L.push(z.id); else if(z.t === "p" || z.t === "r" && lone(z)) L.push(z.id); if(z.x) L.push(...opsX(z.x)); }); return L; };
  /* where each part goes, with its left end at 0 and letters of size 1 */
  function exLay(E){
    const G1 = {}, put = (L, x) => { L.forEach(z => { if(z.t === "n"){ const w = txW(nS(z.v), 1); G1[z.id] = { k:"n", h:nS(z.v), x, w, z }; x += w; } else if(z.t === "o"){ const w = txW(z.v, 1) + .5; G1[z.id] = { k:"o", h:z.v, x:x + .25, w:w - .5, z }; x += w; } else if(z.t === "p"){ const w = txW(nS(z.v), 1), e = txW(String(z.e), .62); G1[z.id] = { k:"p", h:nS(z.v), e:String(z.e), x, w:w + e + .03, w0:w, z }; x += w + e + .05; } else if(z.t === "r"){ const x0 = x, k = z.k === 3 ? .2 : 0; const x1 = put(z.x, x + k + .68) + .14; G1[z.id] = { k:"r", x:x0, w:x1 - x0, sh:k, z }; x = x1 + .04; } else { const p = txW("(", 1), x0 = x, x1 = put(z.x, x + p); G1[z.id] = { k:"b", x:x0, w:x1 + p - x0, p, e:z.e, z }; x = x1 + p + (z.e ? .5 : .03); if(z.e) G1[z.id].w0 = x1 + p - x0; } }); return x; }; const w = put(E, 0); return { w, G:G1 };
  }
  const radP = (x, y, fs, w, sh) => { const q = x + sh * fs; return `M${f1(q)} ${f1(y - fs * .28)}l${f1(fs * .13)} ${f1(-fs * .08)}l${f1(fs * .2)} ${f1(fs * .5)}L${f1(q + fs * .6)} ${f1(y - fs * .96)}H${f1(x + w)}`; };
  function exF(b, M){ const u = G.u, L = exLay(M.E), pic = M.pic || M.rm, fs = Math.min(u * 3.1, (b.w - u * 1.6) / Math.max(L.w, M.mw || 0)), top = pic ? b.y + fs * 1.35 : b.y + (b.h - u * 2.4) / 2 + fs * .3, cx = b.x + b.w / 2; return { L, fs, x0:cx - L.w * fs / 2, y:top, py:top + fs * .75 + u * .6 }; }
  function exS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, z = t >= 1 || A === B, Fa = exF(b, A), Fb = exF(b, B), fs = z ? Fb.fs : lerp(Fa.fs, Fb.fs, t), y = z ? Fb.y : lerp(Fa.y, Fb.y, t), at = (F, id) => { const g = F.L.G[id]; return g && { x:F.x0 + g.x * F.fs, w:g.w * F.fs, g }; }, ids = [...new Set(Object.keys(Fa.L.G).concat(Object.keys(Fb.L.G)))], to = {}; Object.values(Fb.L.G).forEach(g => (g.z.fr || []).forEach(i => { to[i] = g.z.id; })); const back = {}; Object.values(Fa.L.G).forEach(g => (g.z.fr || []).forEach(i => { back[i] = g.z.id; }));
    const hlq = (M, F, q) => { if(!M.hl || q < .02) return; const X = M.hl.map(i => at(F, i)).filter(Boolean); if(!X.length) return; const a = Math.min(...X.map(v => v.x)) - fs * .12, c = Math.max(...X.map(v => v.x + v.w)) + fs * .1; sp.push(rawS("exh" + (M === A ? "a" : ""), `<rect x="${f1(a)}" y="${f1(F.y - fs * 1.06)}" width="${f1(c - a)}" height="${f1(fs * 1.4)}" rx="${f1(fs * .2)}" fill="#ffedd5" stroke="#f97316" stroke-width="2.4"/>`, { z:0, o:op * q })); };
    if(z || JSON.stringify(A.hl) === JSON.stringify(B.hl) && JSON.stringify(A.E) === JSON.stringify(B.E)) hlq(B, Fb, 1); else { hlq(A, Fa, 1 - seg(t, 0, .3)); hlq(B, Fb, seg(t, .7, 1)); }
    ids.forEach(id => {
      const a = at(Fa, id), c = at(Fb, id), g = (c || a).g, col = COL.ink; let x, w, q = 1; if(z){ if(!c) return; x = c.x; w = c.w; } else if(a && c){ x = lerp(a.x, c.x, ease(t)); w = lerp(a.w, c.w, ease(t)); } else if(a){ const d = to[id] && at(Fb, to[id]); q = 1 - seg(t, .15, .5); w = a.w; x = d ? lerp(a.x, d.x + d.w / 2 - a.w / 2, ease(seg(t, 0, .6))) : a.x; } else { const d = back[id] && at(Fa, back[id]); q = seg(t, .45, .85); w = c.w; x = d ? lerp(d.x + d.w / 2 - c.w / 2, c.x, ease(seg(t, .4, 1))) : c.x; } if(q < .02) return;
      const T = (kk, h, xx, yy, f, cc) => sp.push(txS("ex" + id + kk, xx, yy, h, { fs:f, a:"start", c:cc || col, fix:true, own:true, halo:false, z:3, o:op * q }));
      if(g.k === "n" || g.k === "o") T("", g.h, x, y, fs, g.z.t === "n" && g.z.fr && !z ? COL.ans : null); else if(g.k === "p"){ T("", g.h, x, y, fs, PWK.b); T("e", g.e, x + (g.w0 + .03) * fs, y - fs * .42, fs * .62, PWK.i); } else if(g.k === "r"){ sp.push(rawS("ex" + id, `<path d="${radP(x, y, fs, w, g.sh)}" fill="none" stroke="#0f766e" stroke-width="${f1(Math.max(2.4, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/>`, { z:2, o:op * q })); if(g.z.k === 3) T("3", "3", x + fs * .1, y - fs * .52, fs * .46, "#0f766e"); } else { T("l", "(", x, y, fs); T("r", ")", x + w - (g.e ? (g.w - g.w0) * fs : 0) - g.p * fs, y, fs); if(g.e) T("e", String(g.e), x + (g.w0 + .02) * fs, y - fs * .42, fs * .62, PWK.i); }
    });
    if(B.bar && z && op === 1){ const r = at(Fb, B.bar); if(r){ const hx = r.x + r.w, hy = y - fs * .96; sp.push(hdlS("exB", [hx, hy], COL.live, u * .62)); if(!G.card) G.ex = { F:Fb, x:hx, y:hy, fs }; } }
    const pic = (M, F, q, kk) => { if(!M.pic || q < .02) return; const p = M.pic, bot = b.y + b.h - u * (M.cap ? 2 : .6) - u * 2.1, hh = bot - F.py, e = Math.sqrt(p.v), tot = e + (p.pl || 0), U = Math.min(hh / Math.max(e, 1), (b.w - u * 2) / Math.max(tot, 1), u * 2.6), x0 = b.x + b.w / 2 - tot * U / 2, y1 = F.py + (hh + e * U) / 2; if(U < 1.5) return; let s = ""; const wh = rtW(p.v, 2), r = Math.round(e); if(wh && U > 4) for(let i = 0; i < r * r; i++){ const C = p.sp ? i < p.sp[0] ? TL[1] : TL[2] : TL[0]; s += `<rect x="${f1(x0 + i % r * U + .5)}" y="${f1(y1 - (r - Math.floor(i / r)) * U + .5)}" width="${f1(U - 1)}" height="${f1(U - 1)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="${U < 9 ? .8 : 1.3}"/>`; } else s = boxR(x0, y1 - e * U, e * U, e * U, TL[0][0], TL[0][1], 2.6);
      if(p.pl) for(let i = 0; i < p.pl; i++) s += `<path d="M${f1(x0 + (e + i) * U + 1)} ${f1(y1 + u * .0)}h${f1(U - 2)}" stroke="${COL.step}" stroke-width="${f1(Math.max(4, u * .42))}"/>`;
      const yl = y1 + u * .7, bl = (x, w, h, c, k2) => { s += `<path d="M${f1(x)} ${f1(yl - u * .22)}v${f1(u * .44)}M${f1(x)} ${f1(yl)}h${f1(w)}M${f1(x + w)} ${f1(yl - u * .22)}v${f1(u * .44)}" stroke="${c}" stroke-width="2.2" fill="none"/>`; sp.push(txS("exp" + k2 + kk, x + w / 2, yl + u * 1.35, TR(h), { fs:u * 1.2, c, fix:true, own:true, z:3, o:op * q })); }; bl(x0, e * U, p.el || (wh ? String(r) : rtS(p.v, 2)), COL.start, "e"); if(p.pl) bl(x0 + e * U, p.pl * U, `+ ${nS(p.pl)}`, COL.step, "p"); sp.push(rawS("expS" + kk, s, { z:1, o:op * q })); };
    const ps = M => JSON.stringify(M.pic || null); if(z || ps(A) === ps(B)) pic(B, Fb, 1, ""); else { pic(A, Fa, 1 - seg(t, 0, .4), "a"); pic(B, Fb, seg(t, .5, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, kk) => { if(p > .02) fitS(sp, "exc" + kk, b.x + b.w / 2, B.pic || B.rm ? b.y + b.h - u * .55 : Fb.y + Fb.fs * 1.5, TR(h), b.w - u, u * 1.6, { c:COL.muted, o:op * p }); });
  }


  /* ================= relate/laws.js: the index laws, with numbers (Stage 4 Indices, 29 December 2026) =================
     After parts.js, sqline.js, powers.js, primes.js and roots.js. A power is a row of tiles, and every law is something that happens to the tiles.
       lwS  { m:"lw", k, … }   drawn on its way from one state to another: f(sp, b, A, B, t, o). Every tile has a name, so it glides from one state to the next
            k "mu"  G:[[2, 3], [2, 4]] groups of tiles, multiplied · p 0 apart, 1 in one row, 2 each 2 with a 5 (the same index) · lab words under each group · tot words under the row · cnt words above each group once they are joined
                    a group [4, 1, [2, 2]] is 4 cut into 2 × 2 · need: a second row with this many tiles under it, and the empty places in the first
            k "dv"  N, D groups on top and underneath (nq, dq: a ? there instead) · p 0 plain, 1 pairs joined by a line, 2 each pair is 1, 3 what is left · tot, lt and lb words
            k "pw"  b, n, c: c copies of a row of n tiles · p 0 one copy, 1 all of them, 2 joined, with what goes across and down · lab, tot · sp the base is cut into [2, 2]
            k "ad"  G, op: powers that are added or subtracted, one row each · lab · p 1 the same tiles as a product: J [2, 2, 2, 3] · tot
       lrS  { m:"lr", L:[{ b, hi, lo, v, q, on, hd }, …], at:[ladder, rung], mv:[[ladder, from, to, words], …], eq }   ladders of powers. Every ladder is drawn to one scale of × and ÷, so numbers that are the same are at the same height
            v how many values are shown, from the top or [rungs] · q rungs with a ? · on rungs with a ring · at where the marker is · mv arrows beside the rungs · eq a line across at this value ================= */
  const LWG = .13, tl1 = 1 + LWG;
  function lwT(L, id, v, x, y, z){ L.T.push(Object.assign({ id, v, x, y }, z || {})); }
  /* a group's tiles: their names and what is on them */
  const grpT = (g, i, k) => { const [b, n, sp] = g, O = []; for(let j = 0; j < n; j++) if(sp) sp.forEach((v, a) => O.push([`${k}${i}.${j}${"abc"[a]}`, v, `${k}${i}.${j}`])); else O.push([`${k}${i}.${j}`, b, `${k}${i}.${j}a`]); return O; };
  function layLw(M, b){
    const L = { T:[], S:[], B:[], V:[], P:[], X:[], w:1, h:1 }, wide = b.w > b.h * 1.15;
    if(M.k === "mu"){
      const Q = M.G.map((g, i) => grpT(g, i, "g")), all = Q.flat();
      if(M.p === 2){ const [A, C] = Q; A.forEach((t, j) => { const x = j * 1.95; L.X.push(["c" + j, x - .16, -.16, 1.32, 2.3 + .02]); lwT(L, t[0], t[1], x, 0, { fr:t[2] }); lwT(L, C[j][0], C[j][1], x, tl1, { fr:C[j][2] }); L.S.push(["ct" + j, M.each || nS(t[1] * C[j][1]), x + .5, 3.12, .78, COL.start]); if(j) L.S.push(["cx" + j, "×", x - .475, 1.3, .62, COL.muted]); }); L.w = A.length * 1.95 - .95; L.h = M.tot ? 4.7 : 3.5; if(M.tot) L.S.push(["tot", M.tot, L.w / 2, 4.5, .95, COL.ans]); return L; }
      if(M.p){ let x = 0; const run = []; Q.forEach((g, i) => { const x0 = x; g.forEach(t => { lwT(L, t[0], t[1], x, 0, { fr:t[2] }); x += tl1; }); if(M.cnt && M.cnt[i] != null) L.B.push(["c" + i, x0, x - LWG, -.2, -1, M.cnt[i], COL.start]); const r = run[run.length - 1]; if(r && r.b === g[0][1] && g.every(t => t[1] === r.b)) r.x1 = x - LWG; else run.push({ b:g[0][1], x0, x1:x - LWG }); }); L.w = x - LWG; L.h = 1; if(M.tot){ const Z = Array.isArray(M.tot) ? M.tot : [M.tot]; if(Z.length === run.length) run.forEach((r, i) => L.B.push(["t" + i, r.x0, r.x1, 1.2, 1, Z[i], COL.ans])); else L.B.push(["t0", 0, L.w, 1.2, 1, Z[0], COL.ans]); } }
      else { const rows = [[]]; let x = 0, y = 0; const w1 = Q.reduce((a, g) => a + g.length * tl1 + .9, -.9), two = !wide && w1 > 9 && Q.length > 1 || w1 > 14 && Q.length > 1; Q.forEach((g, i) => { if(i){ if(two){ y += M.lab ? 3.1 : 1.7; x = 0; L.S.push(["x" + i, M.op || "×", -.75, y + .68, .8, COL.muted]); } else { L.S.push(["x" + i, M.op || "×", x + .32, .68, .8, COL.muted]); x += .9; } } const x0 = x; g.forEach(t => { lwT(L, t[0], t[1], x, y, { fr:t[2] }); x += tl1; }); if(M.lab && M.lab[i] != null) L.B.push(["l" + i, x0, x - LWG, y + 1.2, 1, M.lab[i], COL.ink]); L.w = Math.max(L.w, x - LWG); }); L.h = y + 1; }
      if(M.need){ const n = all.length, y = 2.5; let x = 0; L.T.length = L.S.length = L.B.length = 0; Q.forEach((g, i) => { const x0 = x; g.forEach(t => { lwT(L, t[0], t[1], x, 0, { fr:t[2] }); x += tl1; }); L.B.push(["l" + i, x0, x - LWG, -.2, -1, (M.lab && M.lab[i]) || nS(g.length), COL.start]); }); for(let j = n; j < M.need; j++) lwT(L, "q" + j, M.G[0][0], j * tl1, 0, { w:"g" }); for(let j = 0; j < M.need; j++) lwT(L, "n" + j, M.G[0][0], j * tl1, y, { }); L.w = M.need * tl1 - LWG; L.S.push(["eq", "=", -.75, 1.9, .85, COL.muted]); if(M.q) L.B.push(["q", n * tl1, L.w, -.2, -1, M.q, "#be185d"]); if(M.nl) L.B.push(["nl", 0, L.w, y + 1.2, 1, M.nl, COL.ink]); L.h = y + 1; }
    }
    else if(M.k === "dv"){
      const N = M.N.map((g, i) => grpT(g, i, "n")).flat(), D = M.D.map((g, i) => grpT(g, i, "d")).flat(), m = Math.min(N.length, D.length), w = Math.max(N.length, D.length) * tl1 - LWG, p = M.p || 0;
      if(p === 3){ const R = N.slice(m); if(R.length) R.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, .5, { fr:t[2] })); else lwT(L, "one", 1, 0, .5, { k1:1 }); L.w = Math.max(1, R.length * tl1 - LWG); if(M.tot) L.B.push(["t0", 0, L.w, 1.7, 1, M.tot, COL.ans]); L.h = 1.6; }
      else { const gap = p ? 1.1 : .75, yb = 1 + gap; let x = 0; N.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, 0, { fr:t[2], dim:p === 2 && j < m })); D.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, yb, { fr:t[2], dim:p === 2 && j < m })); L.V.push(["bar", -.15, w + .15, 1 + gap / 2]); if(M.nq) L.S.push(["q", "?", w / 2, .76, 1, "#be185d"]); if(M.dq) L.S.push(["q", "?", w / 2, yb + .76, 1, "#be185d"]); if(p) for(let j = 0; j < m; j++) L.P.push(["p" + j, j * tl1 + .5, .5, yb + .5, p]); if(M.lt) L.B.push(["lt", 0, N.length * tl1 - LWG, -.2, -1, M.lt, COL.ink]); if(M.lb) L.B.push(["lb", 0, D.length * tl1 - LWG, yb + 1.2, 1, M.lb, COL.ink]); L.w = w; L.h = yb + 1; }
    }
    else if(M.k === "pw"){
      const p = M.p || 0, c = p ? M.c : 1, dy = p === 1 ? 1.72 : p ? tl1 : 1; let n = 0; for(let i = 0; i < c; i++){ const T = grpT([M.b, M.n, M.sp], i, "c"); n = T.length; T.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, i * dy, { fr:t[2], fr2:`c0.${t[0].split(".")[1]}` })); const w = n * tl1 - LWG; if(p < 2) L.X.push(["r" + i, -.22, i * dy - .22, w + .44, 1.44]); if(p === 1){ if(M.lab) L.S.push(["v" + i, M.lab, w + .55, i * dy + .7, .8, COL.ink, "start"]); if(i) L.S.push(["x" + i, "×", -.72, i * dy - .18, .72, COL.muted]); } } const w = n * tl1 - LWG; L.w = w; L.h = (c - 1) * dy + 1; if(p === 0 && M.lab) L.B.push(["l0", 0, w, 1.42, 1, M.lab, COL.ink]); if(p === 1){ L.w = w + .6 + txW(M.lab || "", .8); }
      if(p === 2){ L.B.push(["ac", 0, w, -.2, -1, String(n), COL.start]); L.R = [["dn", w + .2, 0, L.h, String(c), "#be185d"]]; L.w = w + 1.5; if(M.tot) L.S.push(["tot", M.tot, w / 2, L.h + 1.1, .95, COL.ans]), L.h += 1.3; }
    }
    else { const Q = M.G.map((g, i) => grpT(g, i, "g"));
      if(M.p){ let x = 0; M.J.forEach((v, j) => { const s = M.keep && j >= M.keep[0] ? `g0.${j - M.keep[0]}` : null; lwT(L, s || "j" + j, v, x, 0, {}); x += tl1; }); L.w = x - LWG; L.h = 1; if(M.tot) L.B.push(["t0", 0, L.w, 1.2, 1, M.tot, M.bad ? "#b91c1c" : COL.ans]); }
      else { const dy = 1.6; let w = 0; Q.forEach((g, i) => { g.forEach((t, j) => lwT(L, t[0], t[1], j * tl1, i * dy, { fr:t[2], dim:M.off === i })); const x = g.length * tl1 + .4; if(M.lab && M.lab[i]) L.S.push(["l" + i, M.lab[i], x, i * dy + .72, .82, COL.ink, "start"]); if(i) L.S.push(["o" + i, M.op, -.72, i * dy + .7, .85, "#be185d"]); w = Math.max(w, x + (M.lab && M.lab[i] ? txW(M.lab[i], .82) : -.5)); }); L.w = w; L.h = (Q.length - 1) * dy + 1; } }
    return L;
  }
  /* the layout in its box: tiles in pixels. sz keeps the size the same from one state to the next: the largest number of tiles across that there has to be room for */
  function fitLw(M, b){
    const L = layLw(M, b), u = G.u, neg = L.S.some(s => s[2] < 0) ? 1.1 : 0, up = L.B.some(z => z[4] < 0) ? 1.35 : 0, dn = L.B.some(z => z[4] > 0 && z[3] >= L.h) ? 1.65 : L.B.some(z => z[4] > 0) ? 1.65 : 0, W = Math.max(L.w + neg, M.mw || 0), Hh = L.h + up + dn, s = Math.min((b.w - u) / W, (b.h - u * .6) / Hh, u * 3.1), x0 = b.x + (b.w - (L.w + neg) * s) / 2 + neg * s, y0 = b.y + (b.h - Hh * s) / 2 + up * s;
    return { L, s, X:x => x0 + x * s, Y:y => y0 + y * s };
  }
  function tileS(z, x, y, s){
    if(z.w === "g") return `<rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="${f1(s - 2)}" height="${f1(s - 2)}" rx="${f1(s * .22)}" fill="#fdf2f8" stroke="#db2777" stroke-width="2" stroke-dasharray="5 4"/>`;
    const one = z.k1, c = one ? "#15803d" : pcO(z.v), t = nS(z.v), fs = s * (t.length > 2 ? .44 : t.length > 1 ? .56 : .64), pr = one || PCO[z.v]; return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(s)}" height="${f1(s)}" rx="${f1(s * .22)}" fill="${pr ? c : "#fff"}" stroke="${pr ? c : "#475569"}" stroke-width="2"/><text x="${f1(x + s / 2)}" y="${f1(y + s / 2 + fs * .35)}" text-anchor="middle" font-size="${f1(fs)}" fill="${pr ? "#fff" : COL.ink}" class="mt" stroke="none">${t}</text>`;
  }
  const braceP = (x0, x1, y, d, r) => { const m = (x0 + x1) / 2, k = Math.min(r, (x1 - x0) / 4), h = d * r; return `M${f1(x0)} ${f1(y)}q0 ${f1(h)} ${f1(k)} ${f1(h)}H${f1(m - k)}q${f1(k)} 0 ${f1(k)} ${f1(h)}q0 ${f1(-h)} ${f1(k)} ${f1(-h)}H${f1(x1 - k)}q${f1(k)} 0 ${f1(k)} ${f1(-h)}`; };
  function lwS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1 || A === B, F = fitLw(B, b), E = z ? null : fitLw(A, b), u = G.u, e = z ? 1 : ease(seg(t, .08, .86)), TA = new Map(E ? E.L.T.map(q => [q.id, q]) : []), TB_ = new Map(F.L.T.map(q => [q.id, q])), at = (Fz, q) => [Fz.X(q.x), Fz.Y(q.y), Fz.s];
    const box = (Fz, q) => rawS("lwx" + q[0], `<rect x="${f1(Fz.X(q[1]))}" y="${f1(Fz.Y(q[2]))}" width="${f1(q[3] * Fz.s)}" height="${f1(q[4] * Fz.s)}" rx="${f1(Fz.s * .3)}" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>`, { z:0, o:0 }), two = (P, Q, draw) => { Q.forEach(q => { const p = P && P.find(y => y[0] === q[0]); draw(q, F, P ? p && JSON.stringify(p) === JSON.stringify(q) && Math.abs(E.s - F.s) < .5 && Math.abs(E.X(0) - F.X(0)) < 1 && Math.abs(E.Y(0) - F.Y(0)) < 1 ? 1 : seg(t, .7, 1) : 1, ""); }); if(P) P.forEach(p => { const q = Q.find(y => y[0] === p[0]); if(!(q && JSON.stringify(p) === JSON.stringify(q) && Math.abs(E.s - F.s) < .5 && Math.abs(E.X(0) - F.X(0)) < 1 && Math.abs(E.Y(0) - F.Y(0)) < 1)) draw(p, E, 1 - seg(t, 0, .25), "~"); }); };
    const push = (s, f) => { if(f * op > .01){ s.o = f * op; sp.push(s); } };
    two(E && E.L.X, F.L.X, (q, Z, f, k) => { const s = box(Z, q); s.k += k; push(s, f); });
    two(E && E.L.V, F.L.V, (q, Z, f, k) => push(rawS("lwv" + q[0] + k, `<path d="M${f1(Z.X(q[1]))} ${f1(Z.Y(q[3]))}H${f1(Z.X(q[2]))}" stroke="${COL.ink}" stroke-width="${f1(Math.max(2.4, Z.s * .07))}" stroke-linecap="round"/>`, { z:1, o:1 }), f));
    const pr = (q, Z, f, k) => { const x = Z.X(q[1]), ym = Z.Y((q[2] + q[3]) / 2); push(rawS("lwp" + q[0] + k, q[4] === 1 ? `<rect x="${f1(x - Z.s * .565 + 1)}" y="${f1(Z.Y(q[2] - .6))}" width="${f1(Z.s * 1.13 - 4)}" height="${f1(Z.s * (q[3] - q[2] + 1.2))}" rx="${f1(Z.s * .36)}" fill="none" stroke="#15803d" stroke-width="2.6"/>` : `<circle cx="${f1(x)}" cy="${f1(ym)}" r="${f1(Z.s * .43)}" fill="#dcfce7" stroke="#15803d" stroke-width="2.4"/><text x="${f1(x)}" y="${f1(ym + Z.s * .2)}" text-anchor="middle" font-size="${f1(Z.s * .58)}" fill="#14532d" class="mt" stroke="none">1</text>`, { z:4, o:1 }), f); }; two(E && E.L.P, F.L.P, pr);
    /* tiles: the same name glides; a new one comes out of the one it was cut from */
    F.L.T.forEach((q, i) => { let [x, y, s] = at(F, q), f = 1; const p = TA.get(q.id), h = !z && !p && (TA.get(q.fr) || TA.get(q.fr2)); if(!z){ const c = p || h; if(c){ const w = at(E, c); x = lerp(w[0], x, e); y = lerp(w[1], y, e); s = lerp(w[2], s, e); if(!p) f = seg(t, 0, .2); } else f = seg(t, .5, .95); } const d = q.dim ? z || !p ? .22 : lerp(p.dim ? .22 : 1, .22, t) : p && p.dim && !z ? lerp(.22, 1, t) : 1; push(rawS("lwt" + q.id, tileS(q, x, y, s), { z:2, o:1 }), f * d); });
    if(E) E.L.T.forEach(p => { if(!TB_.has(p.id)){ const c = F.L.T.find(q => q.fr === p.id), f = 1 - seg(t, c ? .12 : 0, c ? .3 : .4), w = at(E, p); push(rawS("lwt" + p.id, tileS(p, w[0], w[1], w[2]), { z:2, o:1 }), f * (p.dim ? .22 : 1)); } });
    two(E && E.L.S, F.L.S, (q, Z, f, k) => { if(f > .01){ const fs = Math.min(q[4] * Z.s, u * 2.1); sp.push(txS("lws" + q[0] + k, Z.X(q[2]), Z.Y(q[3]), TR(q[1]), { fs, c:q[5], a:q[6] || "middle", fix:true, own:true, z:3, o:f * op })); } });
    two(E && E.L.B, F.L.B, (q, Z, f, k) => { if(f < .01) return; const d = q[4], x0 = Z.X(q[1]), x1 = Z.X(q[2]), y = Z.Y(q[3]), r = Math.min(Z.s * .22, u * .55), fs = Math.min(Z.s * .82, u * 1.55); push(rawS("lwb" + q[0] + k, `<path d="${braceP(x0, x1, y, d, r)}" fill="none" stroke="${q[6]}" stroke-width="2.4"/>`, { z:1, o:1 }), f); const h = TR(q[5]), w = txW(h, fs) / 2 + 4; sp.push(txS("lwbt" + q[0] + k, clamp((x0 + x1) / 2, b.x + w, Math.max(b.x + w, b.x + b.w - w)), y + d * r * 2 + (d > 0 ? fs * .95 : -fs * .28), h, { fs, c:q[6], fix:true, own:true, z:3, o:f * op })); });
    two(E && E.L.R || (E ? [] : null), F.L.R || [], (q, Z, f, k) => { if(f < .01) return; const x = Z.X(q[1]), y0 = Z.Y(q[2]), y1 = Z.Y(q[3]), r = Math.min(Z.s * .22, u * .55), m = (y0 + y1) / 2, kk = Math.min(r, (y1 - y0) / 4), fs = Math.min(Z.s * .82, u * 1.55); push(rawS("lwr" + q[0] + k, `<path d="M${f1(x)} ${f1(y0)}q${f1(r)} 0 ${f1(r)} ${f1(kk)}V${f1(m - kk)}q0 ${f1(kk)} ${f1(r)} ${f1(kk)}q${f1(-r)} 0 ${f1(-r)} ${f1(kk)}V${f1(y1 - kk)}q0 ${f1(kk)} ${f1(-r)} ${f1(kk)}" fill="none" stroke="${q[5]}" stroke-width="2.4"/>`, { z:1, o:1 }), f); sp.push(txS("lwrt" + q[0] + k, x + r * 2 + fs * .55, m + fs * .35, q[4], { fs, c:q[5], fix:true, own:true, z:3, o:f * op })); });
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "lwc" + k, b.x + b.w / 2, b.y + b.h - u * .4, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }

  /* ---------------- ladders of powers ---------------- */
  const LDC = [["#b45309", "#92400e"], ["#0f766e", "#115e59"], ["#4338ca", "#3730a3"]];
  function layLr(M, b){
    const u = G.u, top = Math.max(...M.L.map(z => z.hi * Math.log(z.b))), hd = M.L.some(z => z.hd) ? u * 1.9 : u * .4, bt = u * (M.cap ? 3.1 : 1.6), y0 = b.y + b.h - bt, H = b.h - bt - hd - u * .9, n = M.L.length, cw = b.w / n, one = n === 1;
    return { y0, Y:lg => y0 - lg / top * H, L:M.L.map((z, i) => { const lw = Math.min(u * 3.6, cw * .22), fs = Math.min(u * 1.5, H / Math.max(1, z.hi) * .82), wv = Math.max(txW(nS(pwV(z.b, z.hi)), fs), u * 1.6) + u * .9, wi = txW(TB(`${z.b}^${z.hi}`), fs) + u * .5, tot = wi + lw + wv, mx = b.x + cw * (i + .5) - (one && M.mv ? u * 2 : 0), x0 = mx - tot / 2 + wi; return { x0, lw, fs, wv, wi, mx }; }) };
  }
  function lrS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, z = t >= 1 || A === B, u = G.u, F = layLr(B, b), E = z ? F : layLr(A, b), e = z ? 1 : ease(t); let gr = `<path d="M${f1(b.x + u * .4)} ${f1(F.y0 + u * .9)}H${f1(b.x + b.w - u * .4)}" stroke="#4d7c0f" stroke-width="3"/>`; sp.push(rawS("lrg", gr, { z:0, o:op }));
    B.L.forEach((l, i) => { const a = A.L[i] || l, P = F.L[i], Q = E.L[i] || P, lg = Math.log(l.b), Y = n => lerp(E.Y(n * lg), F.Y(n * lg), e), x0 = lerp(Q.x0, P.x0, e), lw = lerp(Q.lw, P.lw, e), fs = lerp(Q.fs, P.fs, e), C = LDC[(l.c == null ? i : l.c) % 3], sh = (q, n) => !q.v && q.v !== 0 ? true : Array.isArray(q.v) ? q.v.includes(n) : n > q.hi - q.v, inL = (q, k, n) => (q[k] || []).includes(n); let s = `<path d="M${f1(x0)} ${f1(F.y0 + u * .9)}V${f1(Y(l.hi) - u * .8)}M${f1(x0 + lw)} ${f1(F.y0 + u * .9)}V${f1(Y(l.hi) - u * .8)}" stroke="${C[0]}" stroke-width="${f1(u * .34)}" stroke-linecap="round"/>`;
      for(let n = l.lo || 0; n <= l.hi; n++) s += `<path d="M${f1(x0)} ${f1(Y(n))}h${f1(lw)}" stroke="${n ? C[1] : "#4d7c0f"}" stroke-width="${f1(u * .24)}"/>`; sp.push(rawS("lrl" + i, s, { z:1, o:op }));
      const bh = Math.min(fs * 1.24, Math.abs(Y(0) - Y(1)) * .97); for(let n = l.lo || 0; n <= l.hi; n++){ const y = Y(n) + fs * .35, xi = x0 - u * .5, xv = x0 + lw + u * .45, v = nS(pwV(l.b, n)), wv = Math.max(txW(v, fs), fs) + u * .5; sp.push(txS(`lri${i}.${n}`, xi, y, TB(`${l.b}^${n}`), { fs, a:"end", c:n ? COL.ink : "#3f6212", fix:true, own:true, z:3, o:op }));
        const ga = sh(a, n) ? 1 : 0, gb = sh(l, n) ? 1 : 0, f = z ? gb : lerp(ga, gb, seg(t, .3, .9)), ha = inL(a, "on", n) ? 1 : 0, hb = inL(l, "on", n) ? 1 : 0, h = z ? hb : lerp(ha, hb, t), qb = inL(l, "q", n); if(h > .01) sp.push(rawS(`lrh${i}.${n}`, `<rect x="${f1(xi - txW(TB(`${l.b}^${n}`), fs) - u * .35)}" y="${f1(Y(n) - bh / 2)}" width="${f1(xv + wv - xi + txW(TB(`${l.b}^${n}`), fs) + u * .55)}" height="${f1(bh)}" rx="${f1(bh * .32)}" fill="#fef9c3" stroke="#d97706" stroke-width="2.4"/>`, { z:0, o:op * h }));
        if(f > .01) sp.push(txS(`lrv${i}.${n}`, xv + u * .2, y, v, { fs, a:"start", c:COL.ans, fix:true, own:true, z:3, o:op * f })); if(qb && f < .99) sp.push(rawS(`lrq${i}.${n}`, `<rect x="${f1(xv + u * .1)}" y="${f1(Y(n) - fs * .52)}" width="${f1(fs * 1.3)}" height="${f1(fs * 1.04)}" rx="${f1(fs * .28)}" fill="#fdf2f8" stroke="#db2777" stroke-width="2" stroke-dasharray="4 3"/><text x="${f1(xv + u * .1 + fs * .65)}" y="${f1(y)}" text-anchor="middle" font-size="${f1(fs * .84)}" fill="#db2777" class="mt" stroke="none">?</text>`, { z:3, o:op * (1 - f) })); }
      if(l.hd) sp.push(txS("lrt" + i, P.mx, b.y + u * 1.15, l.hd, { fs:u * 1.05, cls:"ui", c:C[1], fix:true, own:true, z:3, o:op })); });
    const mva = z ? [] : A.mv || [], arr = (m, f, k) => { if(f < .02) return; const l = B.L[m[0]] || A.L[m[0]], P = F.L[m[0]], lg = Math.log(l.b), y0 = F.Y(m[1] * lg), y1 = F.Y(m[2] * lg), x = P.x0 + P.lw + P.wv + u * .5, d = Math.min(u * 1.7, Math.abs(y1 - y0) * .5 + u * .5), s = Math.sign(y1 - y0) || 1, c = m[4] || (m[2] < m[1] ? "#7c3aed" : "#0f766e"), yy = y1 - s * u * .22; sp.push(rawS(`lrm${k}${m[0]}.${m[1]}.${m[2]}`, `<path d="M${f1(x)} ${f1(y0 + s * u * .22)}C${f1(x + d)} ${f1(y0 + s * u * .22)} ${f1(x + d)} ${f1(yy)} ${f1(x + u * .12)} ${f1(yy)}" fill="none" stroke="${c}" stroke-width="2.8"/><path d="M${f1(x - u * .1)} ${f1(yy)}l${f1(u * .62)} ${f1(-u * .38)}v${f1(u * .76)}Z" fill="${c}"/>`, { z:2, o:op * f })); if(m[3]) sp.push(txS(`lrn${k}${m[0]}.${m[1]}.${m[2]}`, x + d * .8 + u * .25, (y0 + y1) / 2 + u * .45, TB(m[3]), { fs:Math.min(u * 1.25, Math.abs(y1 - y0) * .9 + u * .3), a:"start", c, fix:true, own:true, z:3, o:op * f })); };
    (B.mv || []).forEach(m => { const p = mva.some(q => JSON.stringify(q) === JSON.stringify(m)); arr(m, z || p ? 1 : seg(t, .35, .9), ""); }); mva.forEach(m => { if(!(B.mv || []).some(q => JSON.stringify(q) === JSON.stringify(m))) arr(m, 1 - seg(t, 0, .3), "~"); });
    const pa = A.at, pb = B.at; if(pb){ const q = pa && pa[0] === pb[0] ? pa : pb, l = B.L[pb[0]], r = z ? pb[1] : lerp(q[1], pb[1], e), y = F.Y(r * Math.log(l.b)), P = F.L[pb[0]]; sp.push(rawS("lrp", `<circle cx="${f1(P.x0 + P.lw / 2)}" cy="${f1(y - u * .62)}" r="${f1(u * .58)}" fill="#2563eb" stroke="#fff" stroke-width="2.4"/>`, { z:4, o:op })); }
    const eq = (v, f, k) => { if(f < .02) return; const y = F.Y(Math.log(v)); sp.push(rawS("lre" + k, `<path d="M${f1(b.x + u * .5)} ${f1(y)}H${f1(b.x + b.w - u * .5)}" stroke="#d97706" stroke-width="2.6" stroke-dasharray="8 6"/>`, { z:0, o:op * f })); }; if(z || A.eq === B.eq){ if(B.eq) eq(B.eq, 1, ""); } else { if(A.eq) eq(A.eq, 1 - seg(t, 0, .4), "~"); if(B.eq) eq(B.eq, seg(t, .5, 1), ""); }
    swapC(A.cap, B.cap, z ? 1 : t, (h, p, k) => { if(p > .02) fitS(sp, "lrc" + k, b.x + b.w / 2, b.y + b.h - u * .35, TR(h), b.w - u, u * 1.35, { c:COL.ink, o:op * p }); });
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Ben", "Priya", "Noah", "Zara", "Leo", "Isla"], up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* a question with numbers for answers: the right one, then wrong ones ([number, why]); any that come to the same number are left out */
  function askV(q, v, yes, L){ const seen = new Set([v]), out = [[nS(v), Yes(yes)]]; L.forEach(z => { if(!z || !isInt(z[0]) || z[0] < 0 || seen.has(z[0]) || out.length > 2) return; seen.add(z[0]); out.push([nS(z[0]), z[1]]); }); return askD(q, out); }
  /* a question with powers for answers: [base, index, why]. Powers that are worth the same are left out (4^2 is 2^4) */
  const pwH = (b, n) => HX(`${b}^${n}`), big = (b, n) => n * Math.log(b);
  function pwL(v, L){ const seen = [big(v[0], v[1])], out = []; L.forEach(z => { if(!z || !isInt(z[0]) || !isInt(z[1]) || z[1] < 0 || z[0] < 1 || out.length > 1) return; const x = big(z[0], z[1]); if(seen.some(s => Math.abs(s - x) < 1e-9)) return; seen.push(x); out.push(z); }); return out; }
  const askP = (q, b, n, yes, L) => askD(q, [[pwH(b, n), Yes(yes)], ...pwL([b, n], L).map(z => [pwH(z[0], z[1]), z[2]])]);
  /* a prediction that is only judged later: the first choice is the right one */
  const callQ = (q, L) => { const Z = "abc", seen = new Set(), K = L.filter(z => { const k = String(z).replace(/<[^>]+>/g, "|"); if(seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3); return { q, opts:K.map((z, i) => [Z[i], z]), ok:"a", hold:true, why:{} }; };
  const callP = (q, b, n, L) => [pwH(b, n), ...pwL([b, n], L).map(z => pwH(z[0], z[1]))];
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  const isAre = n => n === 1 ? "is" : "are", W3 = (a, b, c) => ({ a, b, c }), BA = (id, W) => calledBack(id, W, "a");
  /* 2s, 3s, 10s: and one 2, three 2s */
  const wX = n => n < 13 ? wN(n) : ["thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"][n - 13] || String(n), tmW = n => n === 2 ? "twice" : `${wN(n)} times`, tS = (n, b) => n === 1 ? `one ${b}` : `${wX(n)} ${b}s`,
    frT = b => ({ 2:"half of it", 3:"a third of it", 4:"a quarter of it", 5:"a fifth of it", 7:"a seventh of it", 10:"a tenth of it" })[b] || `the answer divided by ${b}`, mlT = b => b === 2 ? "double the answer" : `${wN(b)} times the answer`, sum = L => L.reduce((a, v) => a + v, 0), prd = L => L.reduce((a, v) => a * v, 1);

  /* =====================================================================
     THE QUESTIONS
     1  { k:"dn", b, hi, x } the ladder of b, with rungs x, …, 1, 0 empty · { k:"cf", c, b } 4 × 3^0 · { k:"sm", a, b, n, o } 5^0 + 2^3 (o "−": 2^3 − 5^0) · { k:"br", b, n, c } (2^3 × 5)^0 and 2^3 × 5^0
     2  { k:"cl", b, n, m } 2^3 × 2^2: from rung 3, climb 2 · { k:"st", b, n, m } 2^5 ÷ 2^2 · { k:"lk", b, n, m, o } 16 × 64, read from the ladder · { k:"wh", b, n, m, o, W } 81 × 27: which ladder has both? W the ladders to choose from
     3  { k:"ml", v, B } 64 on the ladders of 2, 4 and 8 · { k:"cp", A:[2, 5], C:[5, 2] } which is larger? · { k:"or", P } three powers in order · { k:"sb", A:[4, 5], C:[2, 9], b, e } compare after changing the base of A (= b^e)
     ===================================================================== */
  const DN1_ = [[3, 3, 0], [2, 4, 0], [2, 5, 1], [3, 4, 1], [10, 3, 0], [5, 3, 0], [4, 3, 0]], DN2_ = [[10, 4, 1], [5, 4, 1], [7, 3, 1], [6, 3, 1], [4, 4, 2], [2, 6, 2], [3, 5, 2], [8, 3, 1], [10, 5, 2], [9, 3, 1]];
  const CF_ = [[4, 3], [5, 2], [7, 10], [6, 5], [9, 4], [8, 3], [2, 7], [3, 8], [10, 6]], SM_ = [[5, 2, 3, "+"], [3, 4, 2, "+"], [7, 3, 2, "+"], [10, 2, 4, "+"], [6, 5, 2, "−"], [4, 2, 5, "−"], [8, 3, 3, "−"], [2, 10, 2, "−"], [9, 6, 2, "+"]], BR_ = [[2, 3, 5], [3, 2, 4], [2, 4, 3], [5, 2, 2], [2, 2, 7], [10, 2, 3], [3, 3, 2]];
  const CL_ = [[2, 3, 2], [2, 2, 3], [2, 4, 1], [3, 1, 3], [3, 2, 2], [10, 1, 2], [5, 1, 2], [2, 3, 3], [2, 1, 4], [10, 2, 2], [3, 2, 1]], ST_ = [[2, 5, 2], [2, 6, 4], [3, 4, 3], [3, 4, 2], [10, 5, 3], [2, 4, 4], [5, 3, 2], [3, 3, 3], [2, 6, 3], [10, 4, 1], [5, 3, 3]];
  const LK_ = [[2, 4, 6, "×"], [2, 5, 3, "×"], [2, 3, 7, "×"], [2, 9, 5, "÷"], [2, 10, 6, "÷"], [2, 8, 4, "÷"], [2, 5, 5, "×"], [3, 3, 3, "×"], [3, 2, 4, "×"], [3, 6, 4, "÷"], [2, 10, 3, "÷"], [2, 4, 5, "×"]], WH_ = [[3, 4, 3, "×", [2, 9]], [5, 3, 2, "×", [10, 25]], [2, 5, 7, "×", [4, 8]], [3, 7, 4, "÷", [2, 9]], [7, 2, 3, "×", [2, 49]], [2, 11, 7, "÷", [4, 10]], [5, 5, 3, "÷", [10, 25]], [3, 3, 5, "×", [9, 27]]];
  const ML_ = [[64, [2, 4, 8]], [16, [2, 4]], [81, [3, 9]], [256, [2, 4, 16]], [729, [3, 9, 27]], [625, [5, 25]], [10000, [10, 100]]], CP_ = [[2, 5], [2, 3], [3, 4], [2, 6], [2, 4], [3, 5], [2, 7], [2, 10], [4, 5]], OR_ = [[[2, 6], [3, 4], [5, 2]], [[2, 5], [3, 3], [5, 2]], [[2, 7], [5, 3], [10, 2]], [[2, 4], [3, 2], [5, 2]], [[2, 8], [3, 5], [6, 3]], [[4, 3], [3, 4], [7, 2]], [[2, 10], [10, 3], [3, 6]], [[2, 3], [3, 2], [4, 2]]];
  const SB_ = [[4, 5, 2, 9, 2, 2], [8, 3, 2, 10, 2, 3], [9, 4, 3, 7, 3, 2], [4, 4, 2, 7, 2, 2], [27, 2, 3, 7, 3, 3], [16, 2, 2, 9, 2, 4], [25, 3, 5, 5, 5, 2], [9, 3, 3, 6, 3, 2], [100, 3, 10, 7, 10, 2]];
  const Q3 = (k, L, N) => { const z = pick(L), q = { k }; N.forEach((n, i) => { q[n] = Array.isArray(z[i]) ? JSON.parse(JSON.stringify(z[i])) : z[i]; }); return q; };
  function mk1(l){ if(l === "sweet") return Q3("dn", DN1_, ["b", "hi", "x"]); if(l === "mild") return Q3("dn", DN2_, ["b", "hi", "x"]); if(l === "med") return Math.random() < .5 ? Q3("cf", CF_, ["c", "b"]) : Q3("sm", SM_, ["a", "b", "n", "o"]); return Q3("br", BR_, ["b", "n", "c"]); }
  function mk2(l){ if(l === "sweet") return Q3("cl", CL_, ["b", "n", "m"]); if(l === "mild") return Q3("st", ST_, ["b", "n", "m"]); if(l === "med") return Q3("lk", LK_, ["b", "n", "m", "o"]); return Q3("wh", WH_, ["b", "n", "m", "o", "W"]); }
  function mk3(l){ if(l === "sweet") return Q3("ml", ML_, ["v", "B"]); if(l === "mild"){ const [a, b] = pick(CP_), f = Math.random() < .5; return { k:"cp", A:f ? [a, b] : [b, a], C:f ? [b, a] : [a, b] }; } if(l === "med") return { k:"or", P:shuf(pick(OR_).map(z => z.slice())) }; const z = pick(SB_); return { k:"sb", A:[z[0], z[1]], C:[z[2], z[3]], b:z[4], e:z[5] }; }
  const shuf = L => { L = L.slice(); for(let i = L.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  /* which rung of the ladder of b is v on? */
  const rungOf = (b, v) => { let n = 0; while(pwV(b, n) < v) n++; return pwV(b, n) === v ? n : null; };
  function derive(q){
    const { b, n, m, c } = q; switch(q.k){
      case "dn": return { v:1 }; case "cf": return { v:c }; case "sm": return { p:pwV(b, n), v:q.o === "+" ? 1 + pwV(b, n) : pwV(b, n) - 1 }; case "br": return { p:pwV(b, n), i:pwV(b, n) * c, v:1, w:pwV(b, n) };
      case "cl": return { T:n + m, x:pwV(b, n), y:pwV(b, m), v:pwV(b, n + m) }; case "st": return { T:n - m, x:pwV(b, n), y:pwV(b, m), v:pwV(b, n - m) }; case "lk": case "wh": { const T = q.o === "×" ? n + m : n - m; return { T, x:pwV(b, n), y:pwV(b, m), v:pwV(b, T) }; }
      case "ml": return { N:q.B.map(z => rungOf(z, q.v)) }; case "cp": case "sb": { const x = pwV(q.A[0], q.A[1]), y = pwV(q.C[0], q.C[1]); return { x, y, g:x > y ? 0 : x < y ? 1 : 2, T:q.k === "sb" ? q.e * q.A[1] : 0 }; } default: { const V = q.P.map(z => pwV(z[0], z[1])); return { V, O:V.map((v, i) => i).sort((i, j) => V[i] - V[j]) }; }
    }
  }
  const pT = z => z[1] === 1 ? String(z[0]) : `${z[0]}^${z[1]}`;
  /* the question as a row of maths */
  const rowOf = q => { const { b, n, m, c } = q; switch(q.k){ case "dn": return `${b}^0`; case "cf": return `${c} × ${b}^0`; case "sm": return q.o === "+" ? `${q.a}^0 + ${b}^${n}` : `${b}^${n} − ${q.a}^0`; case "br": return `(${b}^${n} × ${c})^0`; case "cl": return `${pT([b, n])} × ${pT([b, m])}`; case "st": return `${pT([b, n])} ÷ ${pT([b, m])}`; case "lk": case "wh": return `${nS(pwV(b, n))} ${q.o} ${nS(pwV(b, m))}`; case "ml": return String(q.v); case "cp": case "sb": return `${pT(q.A)} or ${pT(q.C)}`; default: return q.P.map(pT).join(", "); } };
  const qSig = q => JSON.stringify([q.tab, q.k, q.b, q.n, q.m, q.hi, q.x, q.c, q.a, q.o, q.v, q.B, q.A, q.C, q.P]);
  const okQ = () => ({ ok:true });
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = {
    1:{ sweet:{ k:"dn", b:3, hi:3, x:0 }, mild:{ k:"dn", b:10, hi:4, x:1 }, med:{ k:"cf", c:4, b:3 }, spicy:{ k:"br", b:2, n:3, c:5 } },
    2:{ sweet:{ k:"cl", b:2, n:3, m:2 }, mild:{ k:"st", b:2, n:5, m:2 }, med:{ k:"lk", b:2, n:4, m:6, o:"×" }, spicy:{ k:"wh", b:3, n:4, m:3, o:"×", W:[2, 9] } },
    3:{ sweet:{ k:"ml", v:64, B:[2, 4, 8] }, mild:{ k:"cp", A:[2, 5], C:[5, 2] }, med:{ k:"or", P:[[2, 6], [3, 4], [5, 2]] }, spicy:{ k:"sb", A:[4, 5], C:[2, 9], b:2, e:2 } }
  };
  function atLev(t, l, i){ if(!FIRST[1][l]) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = () => ["MA4-IND-C-01", "The zero index, and multiplying, dividing and comparing powers with numbers"];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a && typeof (Object.getOwnPropertyDescriptor(a, "q") || {}).value === "string") a.q = nwS(a.q); if(a && a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); if(o && typeof o.say === "string") o.say = nwS(o.say); add1(id, t, tip, o); }; ({ dn:dnStep, cf:cfStep, sm:smStep, br:brStep, cl:clStep, st:stStep, lk:lkStep, wh:whStep, ml:mlStep, cp:cpStep, or:orStep, sb:sbStep })[q.k](add, q, R, set); add("live", "Explore", ["Move down the ladder, one rung at a time.", "Choose a rung, then climb or step down.", "Two ladders, side by side."][q.tab - 1], liveD()); }
  const LR = (L, o) => Object.assign({ m:"lr", L:Array.isArray(L) ? L : [L] }, o || {}), wp = (b, n) => n === 1 ? nS(b) : `${b}^${n}`, eqv = (b, n) => n === 1 ? nS(b) : `${b}^${n} = ${nS(pwV(b, n))}`, who = q => WHO[hsh(qSig(q)) % 6], ln = (s, g, o) => LINE(HX(s), Object.assign({ gate:g }, o || {})), rng = (a, b) => { const L = []; for(let i = a; i <= b; i++) L.push(i); return L; };
  const rgW = n => `rung ${n}`, rgs = n => n === 1 ? "1 rung" : `${n} rungs`, times = n => n === 2 ? "twice" : `${wN(n)} times`, valW = (b, n) => `${HX(`${b}^${n}`)} = ${nS(pwV(b, n))}`, ZERO = "Any number except 0, to the power of 0, is <b>1</b>.";
  const dnA = (b, a, z) => rng(z, a - 1).reverse().map(i => [0, i + 1, i, `÷ ${b}`]), upA = (b, a, z) => rng(a, z - 1).map(i => [0, i, i + 1, `× ${b}`]), wLess = b => ({ 2:"half", 3:"a third", 4:"a quarter", 5:"a fifth", 10:"a tenth" })[b];

  /* ---------------- 1: down to 0 ---------------- */
  function dnStep(add, q, R, set){
    const { b, hi, x } = q, all = rng(0, hi), given = all.filter(n => n > x), st = (k, o) => LR({ b, hi, v:all.filter(n => n > x || n >= k), q:all.filter(n => n <= x && n < k) }, o), Y = W3("1", "0", nS(b)), top = [...given].reverse().map(n => nS(pwV(b, n)));
    add("call", "Say what you think", "The bottom rung.", { st0:st(x + 1), dur:500, ask:callQ(`This is the ladder of ${b}. What is on the bottom rung, ${HX(`${b}^0`)}?`, ["1", "0", nS(b)]) });
    const a = pwV(b, hi), c = pwV(b, hi - 1); add("dwn", "Go down one rung", "What happens to the number?", { st0:st(x + 1), dur:200, ask:Object.assign(askD(`The numbers go ${top.join(", ")}. What happens each time you go down one rung?`, [[`Divide by ${b}`, Yes(`${nS(a)} ÷ ${b} = ${nS(c)}. One ${b} fewer is multiplied.`)], [`Subtract ${b}`, `${nS(a)} − ${b} = ${nS(a - b)}, not ${nS(c)}.`], ["Subtract 1", `That is what happens to the index. The number goes from ${nS(a)} to ${nS(c)}.`]]), { ms:1000 }), stV:() => st(x + 1, { mv:dnA(b, hi, x + 1) }), fin:() => st(x + 1, { mv:dnA(b, hi, x + 1) }), w:[SENT(`Go down one rung: <b>divide by ${b}</b>.`, { gate:"dwn" })] });
    for(let n = x; n >= 1; n--){ const v = pwV(b, n), u = pwV(b, n + 1); add("r" + n, "Keep going down", `Divide by ${b} again.`, { st0:st(n + 1, { mv:dnA(b, hi, n + 1), at:[0, n + 1] }), dur:200, ask:Object.assign(askV(`You are at ${nS(u)}. Go down one rung. What is ${HX(`${b}^${n}`)}?`, v, `${nS(u)} ÷ ${b} = ${nS(v)}.`, [[u - b, `That is ${nS(u)} − ${b}. Going down divides by ${b}.`], [b * n, `${b} × ${n} = ${nS(b * n)}. Divide ${nS(u)} by ${b}.`], [n, "That is the index."], [0, `${nS(u)} ÷ ${b} isn’t 0.`], [u, "That is the rung above."]]), { ms:900 }), stV:() => st(n, { mv:dnA(b, hi, n), at:[0, n] }), fin:() => st(n, { mv:dnA(b, hi, n), at:[0, n] }), w:[ln(`${b}^${n} = ${nS(u)} ÷ ${b} = ${nS(v)}`, "r" + n)] }); }
    add("r0", "One more rung", `Divide by ${b} again.`, { st0:st(1, { mv:dnA(b, hi, 1), at:[0, 1] }), dur:300, back:BA("call", Y), ask:Object.assign(askV(`You are at ${b}. Go down one more rung. What is ${HX(`${b}^0`)}?`, 1, `${b} ÷ ${b} = 1.`, [[0, `${b} − ${b} is 0. Going down divides, and ${b} ÷ ${b} is 1.`], [b, `That is the rung above. Divide it by ${b}.`]]), { ms:900 }), stV:() => st(0, { mv:dnA(b, hi, 0), at:[0, 0] }), fin:() => st(0, { mv:dnA(b, hi, 0), at:[0, 0] }), w:[ln(`${b}^0 = ${b} ÷ ${b}`, "r0"), ln("= 1", "r0", { ans:true })] });
    add("ck", "Check it another way", "Step down as far as you climbed.", { st0:LR({ b, hi, on:[2, 0] }, { mv:[[0, 2, 0, `÷ ${b}^2`]], at:[0, 0] }), dur:700, ask:askD(`From rung 2, ${HX(`÷ ${b}^2`)} goes down 2 rungs, to ${rgW(0)}. What is ${b * b} ÷ ${b * b}?`, [["1", Yes("any number divided by itself is 1, except 0. The two ways agree.")], ["0", `${b * b} − ${b * b} is 0. How many ${b * b}s are in ${b * b}?`]]), w:[ln(`${b}^2 ÷ ${b}^2 = ${b * b} ÷ ${b * b} = 1`, "ck")] });
    { const B = [12, 7, 100, 8][hsh(qSig(q)) % 4], c = B === b ? 15 : B; add("use", "Another ladder", "Does it matter which number it is?", { dur:200, ask:askV(`What is ${HX(`${c}^0`)}?`, 1, `the rung above is ${c}, and ${c} ÷ ${c} = 1.`, [[0, `The rung above is ${c}. What is ${c} ÷ ${c}?`], [c, `That is ${HX(`${c}^1`)}, one rung up.`]]), w:[SENT(ZERO, { gate:"use" })] }); }
    if(set.what){ const L = [2, 3, 5, 10].filter(z => z !== b).slice(0, 2); add("wh", "Where do the ladders start?", "Look at the bottom rungs.", { st0:LR([L[0], b, L[1]].sort((i, j) => i - j).map(z => ({ b:z, hi:2, on:[0] }))), dur:600, ask:askD("What is the same on every ladder?", [["The bottom rung is 1", Yes("one rung below the base is the base divided by itself.")], ["The first rung is 1", "The first rung is the base. The bottom rung, with an index of 0, is 1."], ["The rungs go up by the same amount", `On the ladder of ${b} they go ${nS(1)}, ${nS(b)}, ${nS(b * b)}: each one is ${times(b)} the one below.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "What does the index count?", { st0:st(0, { mv:dnA(b, hi, 0), at:[0, 0] }), dur:600, ask:askD(`${who(q)} says: “${HX(`${b}^0`)} is 0, because ${b} × 0 = 0.” What went wrong?`, [["The index isn’t a number to multiply by", `That’s right: ${valW(b, 2)}, not ${b} × 2. And one rung below ${b} is ${b} ÷ ${b} = 1.`], [`${b} × 0 isn’t 0`, "It is. But an index isn’t a number to multiply by."], ["Nothing", `One rung below ${b} is ${b} ÷ ${b}, and that is 1.`]]) });
  }
  function cfStep(add, q, R, set){
    const { c, b } = q, Q = `${c} × ${b}^0`, L = { b, hi:2, v:[1, 2], q:[0] }, L1 = { b, hi:2, on:[0] }, cw = [nS(c), "1", "0"], CW = W3(...cw);
    add("call", "Say what you think", "Read it slowly.", { st0:LR(L, { cap:Q }), dur:500, ask:callQ(`What is ${HX(Q)}?`, cw) });
    add("bl", "What does the index belong to?", "The number it is written on.", { dur:200, ask:askD(`In ${HX(Q)}, what does the 0 belong to?`, [[`Only the ${b}`, Yes(`it is written on the ${b}. There are no brackets.`)], [`Both the ${c} and the ${b}`, `That would be written ${HX(`(${c} × ${b})^0`)}, with brackets.`], [`Only the ${c}`, `The 0 is written on the ${b}.`]]) });
    add("z", `Work out ${HX(`${b}^0`)}`, "The bottom rung.", { st0:LR(L, { cap:Q, at:[0, 1] }), dur:300, ask:Object.assign(askV(`What is ${HX(`${b}^0`)}?`, 1, `one rung below ${b} is ${b} ÷ ${b} = 1.`, [[0, `One rung below ${b} is ${b} ÷ ${b}. What is that?`], [b, `That is ${HX(`${b}^1`)}.`]]), { ms:900 }), stV:() => LR(L1, { cap:`${c} × 1`, at:[0, 0], mv:[[0, 1, 0, `÷ ${b}`]] }), fin:() => LR(L1, { cap:`${c} × 1`, at:[0, 0], mv:[[0, 1, 0, `÷ ${b}`]] }), w:[LINE(HX(`${b}^0 = 1`), { gate:"z" }), ln(`${Q} = ${c} × 1`, "z")] });
    add("ml", "Now multiply", `${c} × 1.`, { dur:200, back:BA("call", CW), ask:askV(`So what is ${HX(Q)}?`, c, `${c} × 1 = ${c}.`, [[1, `${HX(`${b}^0`)} is 1, and then it is multiplied by ${c}.`], [0, `${HX(`${b}^0`)} is 1, not 0.`], [c + 1, `That is ${c} + 1.`]]), stV:() => LR(L1, { cap:`${Q} = ${c}`, at:[0, 0] }), fin:() => LR(L1, { cap:`${Q} = ${c}`, at:[0, 0] }), w:[ln(`= ${c}`, "ml", { ans:true })] });
    { const L = [[9, 2], [3, 7], [12, 5], [8, 10]], [i, j] = L[hsh(qSig(q)) % 4]; add("use", "Another one", "Which number has the 0?", { dur:200, ask:askV(`What is ${HX(`${j}^0 × ${i}`)}?`, i, `1 × ${i} = ${i}.`, [[0, `${HX(`${j}^0`)} is 1, not 0.`], [1, `${HX(`${j}^0`)} is 1, and then it is multiplied by ${i}.`], [i * j, `${HX(`${j}^0`)} is 1, not ${j}.`]]) }); }
    if(set.what) add("wh", "What if there are brackets?", HX(`(${c} × ${b})^0`), { st0:LR({ b:c * b, hi:1, on:[0] }, { cap:`(${c} × ${b})^0 = ${nS(c * b)}^0` }), dur:500, ask:askV(`What is ${HX(`(${c} × ${b})^0`)}?`, 1, `the brackets come first: ${c} × ${b} = ${nS(c * b)}, and ${HX(`${nS(c * b)}^0`)} is 1.`, [[c, `Now the 0 belongs to everything in the brackets: ${HX(`${nS(c * b)}^0`)}.`], [0, `${HX(`${nS(c * b)}^0`)} is the bottom rung of a ladder. That is 1.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Where are the brackets?", { st0:LR(L1, { cap:`${Q} = ${c}`, at:[0, 0] }), dur:400, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(`${nS(c * b)}^0`)}, and that is 1.” What went wrong?`, [[`The ${c} and the ${b} were multiplied first`, `That’s right: the 0 belongs only to the ${b}, so work out ${HX(`${b}^0`)} first.`], [`${HX(`${nS(c * b)}^0`)} isn’t 1`, `It is. But there are no brackets, so the 0 belongs only to the ${b}.`], ["Nothing", `There are no brackets, so the 0 belongs only to the ${b}: ${c} × 1 = ${c}.`]]) });
  }
  function smStep(add, q, R, set){
    const { a, b, n, o } = q, { p, v } = R, Q = rowOf(q), pl = o === "+", ord = pl ? [{ b:a, hi:1 }, { b, hi:n }] : [{ b, hi:n }, { b:a, hi:1 }], ia = pl ? 0 : 1, st = (za, zp, cap) => LR(ord.map((l, i) => i === ia ? Object.assign({}, l, za ? { on:[0] } : { v:[1], q:[0] }) : Object.assign({}, l, zp ? { on:[n] } : { v:rng(0, n - 1), q:[n] })), { cap:cap || Q }), cw = [nS(v), nS(pl ? p : p), nS(pl ? p + a : p - a)], CW = W3(...cw);
    add("call", "Say what you think", pl ? "Two powers, added." : "One power is taken from the other.", { st0:st(0, 0), dur:500, ask:callQ(`What is ${HX(Q)}?`, cw) });
    add("z", `Work out ${HX(`${a}^0`)}`, "The bottom rung.", { st0:st(0, 0), dur:200, ask:askV(`What is ${HX(`${a}^0`)}?`, 1, `one rung below ${a} is ${a} ÷ ${a} = 1.`, [[0, `One rung below ${a} is ${a} ÷ ${a}. What is that?`], [a, `That is ${HX(`${a}^1`)}.`]]), stV:() => st(1, 0), fin:() => st(1, 0), w:[ln(`${a}^0 = 1`, "z")] });
    add("p", `Work out ${HX(`${b}^${n}`)}`, `Climb the ladder of ${b}.`, { st0:st(1, 0), dur:200, ask:askV(`What is ${HX(`${b}^${n}`)}?`, p, `${timesS(b, n)} = ${nS(p)}.`, [[b * n, `That is ${b} × ${n}. The index counts how many ${b}s are multiplied.`], [p / b, `That is one rung lower.`], [p * b, "That is one rung higher."]]), stV:() => st(1, 1), fin:() => st(1, 1), w:[ln(`${b}^${n} = ${nS(p)}`, "p")] });
    add("ad", pl ? "Now add" : "Now subtract", "The powers come first.", { dur:200, back:BA("call", CW), ask:askV(`So what is ${HX(Q)}?`, v, pl ? `1 + ${nS(p)} = ${nS(v)}.` : `${nS(p)} − 1 = ${nS(v)}.`, [[p, `That uses 0 for ${HX(`${a}^0`)}. It is 1.`], [pl ? p + a : p - a, `That uses ${a} for ${HX(`${a}^0`)}. It is 1.`], [pl ? p - 1 : p + 1, pl ? "The powers are added." : "One is taken from the other."]]), stV:() => st(1, 1, `${Q} = ${nS(v)}`), fin:() => st(1, 1, `${Q} = ${nS(v)}`), w:[LINE(HX(`${Q} = ${pl ? `1 + ${nS(p)}` : `${nS(p)} − 1`}`), { gate:"ad" }), ln(`= ${nS(v)}`, "ad", { ans:true })] });
    { const L = [["6^0 + 7^0", 2, "1 + 1 = 2.", [[0, "Each one is 1, not 0."], [1, "There are two of them."], [13, "Each one is 1."]]], ["3^2 + 9^0", 10, "9 + 1 = 10.", [[9, `${HX("9^0")} is 1, not 0.`], [18, `${HX("9^0")} is 1, not 9.`]]], ["10^2 − 8^0", 99, "100 − 1 = 99.", [[100, `${HX("8^0")} is 1, not 0.`], [92, `${HX("8^0")} is 1, not 8.`]]], ["2^4 − 3^0", 15, "16 − 1 = 15.", [[16, `${HX("3^0")} is 1, not 0.`], [13, `${HX("3^0")} is 1, not 3.`]]]], z = L[hsh(qSig(q)) % 4]; add("use", "Another one", "The powers come first.", { dur:200, ask:askV(`What is ${HX(z[0])}?`, z[1], z[2], z[3]) }); }
    if(set.what) add("wh", "What if the two bases are swapped?", `${HX(`${b}^0`)} ${o} ${HX(`${a}^${n}`)}`.replace(/^(.*) − (.*)$/, "$2 − $1"), { dur:200, ask:askV(`What is ${HX(pl ? `${b}^0 + ${a}^${n}` : `${a}^${n} − ${b}^0`)}?`, pl ? 1 + pwV(a, n) : pwV(a, n) - 1, pl ? `1 + ${nS(pwV(a, n))} = ${nS(1 + pwV(a, n))}.` : `${nS(pwV(a, n))} − 1 = ${nS(pwV(a, n) - 1)}.`, [[v, `That is ${HX(Q)}. Now the ${a} has the index ${n}.`], [pwV(a, n), `${HX(`${b}^0`)} is 1, not 0.`], [pl ? 1 + a * n : a * n - 1, `${HX(`${a}^${n}`)} is ${timesS(a, n)}.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Check the bottom rung.", { dur:200, ask:askD(`${who(q)} says: “${HX(Q)} is ${nS(p)}, because ${HX(`${a}^0`)} is nothing.” What went wrong?`, [[`${HX(`${a}^0`)} is 1`, `That’s right: ${a} ÷ ${a} = 1, so the answer is ${nS(v)}.`], [`${HX(`${b}^${n}`)} isn’t ${nS(p)}`, `It is: ${timesS(b, n)} = ${nS(p)}.`], ["Nothing", `One rung below ${a} is ${a} ÷ ${a} = 1.`]]) });
  }
  function brStep(add, q, R, set){
    const { b, n, c } = q, { p, i } = R, Q1 = `(${b}^${n} × ${c})^0`, Q2 = `${b}^${n} × ${c}^0`, A = o => LR(Object.assign({ b:i, hi:1 }, o ? { on:[0] } : { v:[1], q:[0] }), { cap:o ? `${Q1} = 1` : `${Q1} = ${nS(i)}^0` }), B = o => LR([Object.assign({ b, hi:n }, { on:[n] }), Object.assign({ b:c, hi:1 }, o ? { on:[0] } : { v:[1], q:[0] })], { cap:o ? `${Q2} = ${nS(p)}` : Q2 }), S0 = LR([{ b, hi:n, on:[n] }, { b:c, hi:1, v:[1], q:[0] }], { cap:Q1 }), Y = W3("no", "yes");
    add("call", "Say what you think", "Look at the brackets.", { st0:S0, dur:500, ask:{ q:`Are ${HX(Q1)} and ${HX(Q2)} worth the same?`, opts:[["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("in", "Inside the brackets first", HX(Q1), { st0:S0, dur:200, ask:Object.assign(askV(`What is inside the brackets: ${HX(`${b}^${n} × ${c}`)}?`, i, `${nS(p)} × ${c} = ${nS(i)}.`, [[b * n * c, `${HX(`${b}^${n}`)} is ${timesS(b, n)} = ${nS(p)}, not ${b} × ${n}.`], [p + c, `That is ${nS(p)} + ${c}.`], [p, `Then multiply by ${c}.`]]), { ms:900 }), stV:() => A(0), fin:() => A(0), w:[LINE(HX(`${Q1} = (${nS(p)} × ${c})^0`)), ln(`= ${nS(i)}^0`, "in")] });
    add("z", `Work out ${HX(`${nS(i)}^0`)}`, `The bottom rung of the ladder of ${nS(i)}.`, { st0:A(0), dur:200, ask:askV(`What is ${HX(`${nS(i)}^0`)}?`, 1, `${nS(i)} ÷ ${nS(i)} = 1. The size of the number doesn’t matter.`, [[0, `One rung below ${nS(i)} is ${nS(i)} ÷ ${nS(i)}.`], [i, `That is ${HX(`${nS(i)}^1`)}.`]]), stV:() => A(1), fin:() => A(1), w:[ln("= 1", "z", { ans:true })] });
    add("ot", "Now without the brackets", HX(Q2), { st0:B(0), dur:600, back:BA("call", Y), ask:askV(`What is ${HX(Q2)}?`, p, `${nS(p)} × 1 = ${nS(p)}. So the two aren’t the same.`, [[1, `Now the 0 belongs only to the ${c}.`], [0, `${HX(`${c}^0`)} is 1, not 0.`], [i, `${HX(`${c}^0`)} is 1, not ${c}.`]]), stV:() => B(1), fin:() => B(1), w:[ln(`${Q2} = ${nS(p)} × 1`, "ot"), ln(`= ${nS(p)}`, "ot", { ans:true })] });
    add("ru", "What is the difference?", "What does the 0 belong to?", { dur:200, ask:askD(`In ${HX(Q1)}, what does the index 0 belong to?`, [["Everything in the brackets", Yes("the brackets make one number, and that number has the index 0.")], [`Only the ${c}`, `That is ${HX(Q2)}, without brackets.`], [`Only the ${HX(`${b}^${n}`)}`, "The 0 is outside the brackets, so it belongs to all of it."]]), w:[SENT(ZERO, { gate:"ru" })] });
    { const L = [["(3^2 + 4)^0", 1, "9 + 4 = 13, and one rung below 13 is 13 ÷ 13.", [[13, "That is the number inside. It has an index of 0."], [0, "It is 13 ÷ 13, not 13 − 13."], [10, "The 0 belongs to everything in the brackets."]]], ["5 × (2^3)^0", 5, `${HX("8^0")} is 1, and 5 × 1 = 5.`, [[1, "The 5 is outside the brackets."], [0, `${HX("8^0")} is 1, not 0.`], [40, `${HX("8^0")} is 1, not 8.`]]], ["(10 − 7)^0 + 2", 3, `${HX("3^0")} is 1, and 1 + 2 = 3.`, [[2, `${HX("3^0")} is 1, not 0.`], [5, `${HX("3^0")} is 1, not 3.`], [1, "The 2 is outside the brackets."]]]], z = L[hsh(qSig(q)) % 3]; add("use", "Another one", "The brackets first.", { dur:200, ask:askV(`What is ${HX(z[0])}?`, z[1], z[2], z[3]) }); }
    if(set.what) add("wh", "Which is larger?", "Work out each one.", { dur:200, ask:askD(`Which is larger, ${HX("100^0")} or ${HX("1^{100}")}?`, [["They are the same", Yes("both are 1. A row of a hundred 1s, all multiplied, is still 1.")], [HX("100^0"), `It is 1. What do you get when you multiply a hundred 1s?`], [HX("1^{100}"), "Multiplying by 1 changes nothing, however many times you do it."]]) });
    if(set.tem) add("bad", "A tempting answer", "Test it.", { st0:A(1), dur:500, ask:askD(`${who(q)} says: “${HX(Q1)} must be large, because ${nS(i)} is large.” What went wrong?`, [["The bottom rung is 1 on every ladder", `That’s right: ${nS(i)} ÷ ${nS(i)} = 1.`], [`${nS(i)} isn’t inside the brackets`, `It is: ${nS(p)} × ${c} = ${nS(i)}. But the index is 0.`], ["Nothing", `${nS(i)} ÷ ${nS(i)} = 1.`]]) });
  }

  /* ---------------- 2: climb and step down ---------------- */
  const EX = (q, r, L) => { const z = L[hsh(qSig(q)) % L.length]; return z; };
  function clStep(add, q, R, set){
    const { b, n, m } = q, { T, x, y, v } = R, Q = rowOf(q), hi = T + (T < 6 ? 1 : 0), S = o => LR({ b, hi, on:[n] }, Object.assign({ at:[0, n] }, o)), E_ = o => LR({ b, hi, on:[n, T] }, Object.assign({ at:[0, T], mv:upA(b, n, T) }, o)), wr = [[b, n * m, `${n} × ${m} = ${n * m}. Climb ${rgs(m)} from ${rgW(n)}.`], [b * b, T, `You stay on the ladder of ${b}.`], [b, T + 1, `Count the rungs again: ${n} + ${m}.`]], cw = callP("", b, T, wr), CW = W3(...cw);
    add("call", "Say what you think", "Which rung will you land on?", { st0:S(), dur:500, ask:callQ(`Start on ${rgW(n)} and multiply by ${HX(pT([b, m]))}. Where do you land?`, cw) });
    add("cl", "How far do you climb?", `Each rung up is × ${b}.`, { st0:S(), dur:200, ask:Object.assign(askD(`${m === 1 ? `× ${b}` : `${HX(`× ${b}^${m}`)} is ${Array(m).fill(`× ${b}`).join(" ")}`}. How many rungs is that?`, [[String(m), Yes(m === 1 ? "one step up." : `${wN(m)} steps up, one for each ${b}.`)], m === y || y > 40 ? [String(m + 1), `Count the ${b}s.`] : [nS(y), `${HX(`${b}^${m}`)} is ${nS(y)}, but one rung up is × ${b}. Count the ${b}s.`], [String(n + m), `That is where you land. How many rungs do you climb?`]].filter((z, i, L) => L.findIndex(w => w[0] === z[0]) === i)), { ms:1100 }), stV:() => E_({ at:[0, T] }), fin:() => E_() });
    add("ld", "Where do you land?", "Read the rung.", { dur:200, back:BA("call", CW), ask:askP(`So what is ${HX(Q)} as a single power?`, b, T, `${rgW(n)}, up ${m}, is ${rgW(T)}.`, wr), w:[ln(`${Q} = ${b}^${T}`, "ld", { ans:true })] });
    add("ck", "Check the numbers", "Work out both sides.", { dur:200, ask:askV(`What is ${nS(x)} × ${nS(y)}?`, v, `${rgW(T)} is ${nS(v)} as well.`, [[x + y, `That is ${nS(x)} + ${nS(y)}.`], [v / b, `That is one rung too low.`], [v * b, `That is one rung too high.`]]), w:[ln(`${nS(x)} × ${nS(y)} = ${nS(v)}`, "ck")] });
    add("ru", "Say it in words", "What happens to the index?", { dur:200, ask:askD("Multiplying by a power climbs the ladder. So what happens to the indices?", [["Add them", Yes(`${n} + ${m} = ${T}.`)], n * m === T ? ["Subtract them", "That goes down the ladder."] : ["Multiply them", `${n} × ${m} = ${n * m}, but you land on ${rgW(T)}.`]]), w:[SENT("Multiply by a power: climb, and <b>add</b> the indices.", { gate:"ru" })] });
    { const z = EX(q, R, [[7, 6, 5], [5, 9, 4], [3, 12, 8], [6, 20, 3]]); add("use", "A taller ladder", "You don’t have to draw it.", { dur:200, ask:askP(`From ${rgW(z[1])} of the ladder of ${z[0]}, climb ${rgs(z[2])}: ${HX(`${z[0]}^${z[1]} × ${z[0]}^${z[2]}`)}. Where do you land?`, z[0], z[1] + z[2], `${z[1]} + ${z[2]} = ${z[1] + z[2]}.`, [[z[0], z[1] * z[2], "Climb the rungs one at a time. That adds."], [z[0], z[1] - z[2], "That goes down the ladder."]]) }); }
    if(set.what) add("wh", "What if you start on the bottom rung?", HX(`${b}^0 × ${pT([b, m])}`), { st0:LR({ b, hi, on:[0, m] }, { at:[0, m], mv:upA(b, 0, m) }), dur:500, ask:askP(`What is ${HX(`${b}^0 × ${pT([b, m])}`)}?`, b, m, `1 × ${nS(y)} = ${nS(y)}. The bottom rung is 1, and multiplying by 1 changes nothing.`, [[b, 0, `You climb ${rgs(m)} from the bottom.`], [b, m + 1, `Start on rung 0, not rung 1.`]]) });
    if(set.tem && n * m !== T) add("bad", "A tempting answer", "Count the rungs.", { st0:E_(), dur:500, ask:askD(`${who(q)} says: “${HX(Q)} is ${HX(wp(b, n * m))}, because ${n} × ${m} = ${n * m}.” What went wrong?`, [["Climbing adds rungs", `That’s right: ${rgW(n)}, up ${m}, is ${rgW(T)}.`], [`${n} × ${m} isn’t ${n * m}`, `It is. But you climb ${rgs(m)} from ${rgW(n)}.`], ["Nothing", `${up1(eqW(b, n * m))}, but ${nS(x)} × ${nS(y)} = ${nS(v)}.`]]) });
  }
  const eqW = (b, n) => n === 1 ? `${rgW(1)} is ${nS(b)}` : valW(b, n);
  function stStep(add, q, R, set){
    const { b, n, m } = q, { T, x, y, v } = R, Q = rowOf(q), S = o => LR({ b, hi:n, on:[n] }, Object.assign({ at:[0, n] }, o)), E_ = o => LR({ b, hi:n, on:[n, T] }, Object.assign({ at:[0, T], mv:dnA(b, n, T) }, o)), wr = [[b, n / m, `${n} ÷ ${m} = ${n / m}. Step down ${rgs(m)} from ${rgW(n)}.`], [1, T, `You stay on the ladder of ${b}.`], [b, n + m, "That climbs. Dividing goes down."], [b, T + 1, `Count the rungs again: ${n} − ${m}.`]], ps = (B, k) => HX(k === 0 ? `${B}^0` : wp(B, k)), cw = [ps(b, T), ...pwL([b, T], wr.filter(z => !(z[0] === 1))).map(z => ps(z[0], z[1]))], CW = W3(...cw);
    add("call", "Say what you think", "Which rung will you land on?", { st0:S(), dur:500, ask:callQ(`Start on ${rgW(n)} and divide by ${HX(pT([b, m]))}. Where do you land?`, cw) });
    add("cl", "How far do you go down?", `Each rung down is ÷ ${b}.`, { st0:S(), dur:200, ask:Object.assign(askD(`${m === 1 ? `÷ ${b}` : `${HX(`÷ ${b}^${m}`)} is ${Array(m).fill(`÷ ${b}`).join(" ")}`}. How many rungs down is that?`, [[String(m), Yes(m === 1 ? "one step down." : `${wN(m)} steps down, one for each ${b}.`)], m === y || y > 40 ? [String(m + 1), `Count the ${b}s.`] : [nS(y), `${HX(`${b}^${m}`)} is ${nS(y)}, but one rung down is ÷ ${b}. Count the ${b}s.`], [String(T), "That is where you land. How many rungs do you go down?"]].filter((z, i, L) => L.findIndex(w => w[0] === z[0]) === i)), { ms:1100 }), stV:() => E_(), fin:() => E_() });
    add("ld", "Where do you land?", "Read the rung.", { dur:200, back:BA("call", CW), ask:askD(`So what is ${HX(Q)} as a power of ${b}?`, [[ps(b, T), Yes(`${rgW(n)}, down ${m}, is ${rgW(T)}.`)], ...pwL([b, T], wr.filter(z => !(z[0] === 1))).map(z => [ps(z[0], z[1]), z[2]])]), w:[ln(T === 0 ? `${Q} = ${b}^0` : `${Q} = ${wp(b, T)}`, "ld", { ans:true })] });
    add("ck", "Check the numbers", "Work out both sides.", { dur:200, ask:askV(`What is ${nS(x)} ÷ ${nS(y)}?`, v, `${rgW(T)} is ${nS(v)} as well.`, [[x - y, `That is ${nS(x)} − ${nS(y)}.`], [v * b, "That is one rung too high."], [v / b, "That is one rung too low."]]), w:[ln(`${nS(x)} ÷ ${nS(y)} = ${nS(v)}`, "ck")] });
    add("ru", "Say it in words", "What happens to the index?", { dur:200, ask:askD("Dividing by a power steps down the ladder. So what happens to the indices?", [["Subtract them", Yes(`${n} − ${m} = ${T}.`)], n / m === T ? ["Add them", "That climbs the ladder."] : ["Divide them", `${n} ÷ ${m} = ${cutD(n / m)}, but you land on ${rgW(T)}.`]]), w:[SENT("Divide by a power: step down, and <b>subtract</b> the indices.", { gate:"ru" })] });
    { const z = EX(q, R, [[7, 9, 4], [5, 12, 5], [3, 20, 8], [6, 10, 3]]); add("use", "A taller ladder", "You don’t have to draw it.", { dur:200, ask:askP(`From ${rgW(z[1])} of the ladder of ${z[0]}, step down ${rgs(z[2])}: ${HX(`${z[0]}^${z[1]} ÷ ${z[0]}^${z[2]}`)}. Where do you land?`, z[0], z[1] - z[2], `${z[1]} − ${z[2]} = ${z[1] - z[2]}.`, [[z[0], z[1] + z[2], "That climbs the ladder."], [z[0], z[1] / z[2], "Step down the rungs one at a time. That subtracts."], [z[0], z[1] - z[2] + 1, "Count the rungs again."]]) }); }
    if(set.what) add("wh", T === 0 ? "What if you step down one rung less?" : "What if you step down all the way?", T === 0 ? HX(`${b}^${n} ÷ ${wp(b, n - 1)}`) : HX(`${b}^${n} ÷ ${b}^${n}`), T === 0 ? { dur:200, ask:askV(`What is ${HX(`${b}^${n} ÷ ${wp(b, n - 1)}`)}?`, b, `you land on ${rgW(1)}, and that is ${b}.`, [[1, `That is ${rgW(0)}. Now you stop one rung sooner.`], [0, "There is no 0 anywhere on a ladder."]]) } : { st0:LR({ b, hi:n, on:[n, 0] }, { at:[0, 0], mv:dnA(b, n, 0) }), dur:500, ask:askV(`What is ${HX(`${b}^${n} ÷ ${b}^${n}`)}?`, 1, `you land on ${rgW(0)}, and ${HX(`${b}^0 = 1`)}.`, [[0, `The bottom rung is ${HX(`${b}^0`)}, and that is 1.`], [b, `That is ${rgW(1)}. There is one more rung to go down.`]]) });
    if(set.tem && n / m !== T) add("bad", "A tempting answer", "Work it out and see.", { st0:E_(), dur:500, ask:askD(`${who(q)} says: “${HX(Q)} is ${ps(1, Math.max(1, T)).replace(/<[^>]+>/g, "") === "1" ? "1" : HX(`1^${T}`)}, because ${b} ÷ ${b} = 1.” What went wrong?`, T === 0 ? [["Nothing", `That’s right: ${nS(x)} ÷ ${nS(y)} = 1. Every ${b} is divided by a ${b}.`], ["You can’t land on the bottom rung", "You can. The bottom rung is 1."]] : [[`You are still on the ladder of ${b}`, `That’s right: ${rgW(T)} of the ladder of ${b} is ${nS(v)}.`], [`${b} ÷ ${b} isn’t 1`, `It is. But you land on ${rgW(T)} of the ladder of ${b}.`], ["Nothing", `${nS(x)} ÷ ${nS(y)} = ${nS(v)}, not 1.`]]) });
  }
  const cutD = x => { const k = Math.floor(x * 100 + 1e-7) / 100; return `${vs(k)}${Math.abs(k - x) < 1e-9 ? "" : "…"}`; };
  function lkStep(add, q, R, set){
    const { b, n, m, o } = q, { T, x, y, v } = R, Q = rowOf(q), up = o === "×", hi = Math.max(n, m, T), S = z => LR({ b, hi }, z), f = up ? upA : dnA, wT = up ? n * m : n + m, cw = [nS(v), nS(v * b), nS(v / b)].filter(z => !/\./.test(z)), CW = W3(...cw), w = up ? "climb" : "step down";
    add("call", "Say what you think", up ? "Is there a quick way?" : "Is there a quick way?", { st0:S(), dur:500, ask:callQ(`The ladder of ${b} is on the board. What do you think ${Q} is?`, cw) });
    add("fx", `Find ${nS(x)}`, "Which rung is it on?", { st0:S(), dur:200, ask:Object.assign(askV(`Which rung is ${nS(x)} on?`, n, `${valW(b, n)}.`, [[x / b, `${nS(x)} ÷ ${b} = ${nS(x / b)}. Read the index beside ${nS(x)}.`], [n + 1, `${valW(b, n + 1)}.`], [n - 1, `${up1(eqW(b, n - 1))}.`]]), { ms:500 }), stV:() => LR({ b, hi, on:[n] }, { at:[0, n] }), fin:() => LR({ b, hi, on:[n] }, { at:[0, n] }), w:[ln(`${nS(x)} = ${b}^${n}`, "fx")] });
    add("fy", `Now ${nS(y)}`, `How far does ${o} ${nS(y)} go?`, { dur:200, ask:Object.assign(askV(`${nS(y)} is on the ladder too. So ${o} ${nS(y)} ${up ? "climbs" : "steps down"} how many rungs?`, m, `${valW(b, m)}, so ${w} ${rgs(m)}.`, [[y / b, `Read the index beside ${nS(y)}.`], [m + 1, `${valW(b, m + 1)}.`], [m - 1, `${up1(eqW(b, m - 1))}.`]]), { ms:1300 }), stV:() => LR({ b, hi, on:[n, T] }, { at:[0, T], mv:f(b, n, T) }), fin:() => LR({ b, hi, on:[n, T] }, { at:[0, T], mv:f(b, n, T) }), w:[ln(`${nS(y)} = ${b}^${m}`, "fy")] });
    add("ld", "Read the answer", "Look at the rung you land on.", { dur:200, back:BA("call", CW), ask:askV(`You land on ${rgW(T)}. So what is ${Q}?`, v, `${n} ${up ? "+" : "−"} ${m} = ${T}, and ${rgW(T)} is ${nS(v)}.`, [[v * b, `That is ${rgW(T + 1)}.`], [v / b, `That is ${rgW(T - 1)}.`], [T, "That is the rung. Read the number on it."]]), w:[ln(`${Q} = ${T === 0 ? `${b}^0` : wp(b, T)}`, "ld"), ln(`= ${nS(v)}`, "ld", { ans:true })] });
    { const L = [["32 × 8", 2, 5, 3, 1], ["256 ÷ 32", 2, 8, 5, -1], ["9 × 27", 3, 2, 3, 1], ["1024 ÷ 64", 2, 10, 6, -1]].filter(z => !(z[1] === b && z[2] === n && z[3] === m)), z = EX(q, R, L), t = z[2] + z[4] * z[3]; add("use", "Another one", `The ladder of ${z[1]} is on the board.`, { st0:LR({ b:z[1], hi:Math.max(z[2], t) }), dur:500, ask:askV(`Use the ladder. What is ${z[0].replace("1024", nS(1024))}?`, pwV(z[1], t), `${z[2]} ${z[4] > 0 ? "+" : "−"} ${z[3]} = ${t}, and ${rgW(t)} is ${nS(pwV(z[1], t))}.`, [[pwV(z[1], t + 1), `That is ${rgW(t + 1)}, but ${z[2]} ${z[4] > 0 ? "+" : "−"} ${z[3]} = ${t}.`], [pwV(z[1], t - 1), `That is ${rgW(t - 1)}, but ${z[2]} ${z[4] > 0 ? "+" : "−"} ${z[3]} = ${t}.`]]) }); }
    if(set.what) add("wh", "Why does it work?", "Multiplying became adding.", { st0:LR({ b, hi, on:[n, T] }, { at:[0, T], mv:f(b, n, T) }), dur:500, ask:askD(`Why can you ${up ? "add" : "subtract"} the rungs instead of ${up ? "multiplying" : "dividing"} the numbers?`, [[`Each rung ${up ? "up" : "down"} is ${o} ${b}`, Yes(`${o} ${nS(y)} is the same as ${o} ${b}, ${wN(m)} time${m === 1 ? "" : "s"}.`)], [`${nS(x)} ${up ? "+" : "−"} ${nS(y)} is the answer`, `${nS(x)} ${up ? "+" : "−"} ${nS(y)} = ${nS(up ? x + y : x - y)}. It is the rungs that you ${up ? "add" : "subtract"}.`], [`The rungs go up by ${b}`, `The numbers aren’t ${b} apart. Each one is ${times(b)} the one below.`]]) });
    if(set.tem && wT !== T) add("bad", "A tempting answer", "Which rung?", { dur:200, ask:askD(`${who(q)} says: “${nS(x)} is on ${rgW(n)} and ${nS(y)} is on ${rgW(m)}, so ${Q} is on ${rgW(wT)}.” What went wrong?`, [[up ? "The rungs were multiplied" : "The rungs were added", `That’s right: ${up ? `climb ${m} from ${rgW(n)}` : `step down ${m} from ${rgW(n)}`}, and you land on ${rgW(T)}.`], [`${nS(x)} isn’t on ${rgW(n)}`, `It is: ${valW(b, n)}.`], ["Nothing", `${up ? "Climb" : "Step down"} ${m} from ${rgW(n)}: that is ${rgW(T)}.`]]) });
  }
  function whStep(add, q, R, set){
    const { b, n, m, o, W } = q, { T, x, y, v } = R, Q = rowOf(q), up = o === "×", hi = Math.max(n, m, T), bs = [b, ...W].sort((i, j) => i - j), M = Math.max(x, y), top = z => { let k = 0; while(pwV(z, k + 1) <= M) k++; return Math.max(1, k); }, S0 = LR(bs.map((z, i) => ({ b:z, hi:top(z), c:i }))), ci = bs.indexOf(b), kn = Math.max(n, m), vis = z => rng(0, hi).filter(k => k <= Math.min(kn, hi) || z), H = z => LR({ b, hi, c:ci, v:vis(z), q:z ? [] : rng(kn + 1, hi), on:[n] }, { at:[0, n] }), E_ = z => LR({ b, hi, c:ci, v:vis(z), q:z ? [] : rng(kn + 1, hi), on:[n, T] }, { at:[0, T], mv:(up ? upA : dnA)(b, n, T) }), pw = z => { const a = rungOf(z, x), c = rungOf(z, y); return a != null && c != null ? 3 : a != null ? 1 : c != null ? 2 : 0; }, Lw = bs.filter(z => z !== b).map(z => [`The ladder of ${z}`, { 0:`Neither ${nS(x)} nor ${nS(y)} is a rung of it.`, 1:`${nS(x)} is on it, but ${nS(y)} isn’t.`, 2:`${nS(y)} is on it, but ${nS(x)} isn’t.`, 3:"Both are on it, but the rungs are further apart." }[pw(z)]]);
    add("call", "Choose a ladder", "It needs both numbers.", { st0:S0, dur:500, ask:askD(`${Q}: which ladder has both ${nS(x)} and ${nS(y)} on it?`, [[`The ladder of ${b}`, Yes(`${valW(b, n)}, and ${eqW(b, m)}.`)], ...Lw]) });
    add("fx", `Write both as powers of ${b}`, "Read the rungs.", { st0:H(0), dur:700, ask:askD(`So how can you write ${Q}?`, [[HX(`${b}^${n} ${o} ${pT([b, m])}`), Yes(`${nS(x)} is on ${rgW(n)}, and ${nS(y)} is on ${rgW(m)}.`)], [HX(`${pT([b, n + 1])} ${o} ${pT([b, m])}`), `${valW(b, n + 1)}, not ${nS(x)}.`], [HX(`${b}^${n} ${o} ${pT([b, up && m > 1 ? m - 1 : up ? m + 2 : m + 1])}`), `${!up ? valW(b, m + 1) : m > 2 ? valW(b, m - 1) : m === 2 ? `${HX(`${b}^1`)} is ${b}` : valW(b, m + 2)}, not ${nS(y)}.`]]), w:[ln(`${Q} = ${b}^${n} ${o} ${pT([b, m])}`, "fx")] });
    add("ld", up ? "Climb" : "Step down", `From ${rgW(n)}.`, { st0:H(0), dur:200, ask:Object.assign(askD(`Which rung do you land on?`, [[HX(wp(b, T)), Yes(`${n} ${up ? "+" : "−"} ${m} = ${T}.`)], ...pwL([b, T], up ? [[b, n * m, `${n} × ${m} = ${n * m}. Climb ${rgs(m)} from ${rgW(n)}.`], [b, T + 1, `${n} + ${m} = ${T}.`], [b, T - 1, `${n} + ${m} = ${T}.`]] : [[b, n + m, "That climbs. Dividing goes down."], [b, T + 1, `${n} − ${m} = ${T}.`], [b, T - 1, `${n} − ${m} = ${T}.`]]).map(z => [HX(wp(z[0], z[1])), z[2]])]), { ms:1300 }), stV:() => E_(0), fin:() => E_(0), w:[ln(`= ${wp(b, T)}`, "ld", { ans:true })] });
    { const L = rng(kn + 1, T).map(k => nS(pwV(b, k))); add("rd", "Read the number", up ? "Keep multiplying up the ladder." : "Read the rung.", { dur:200, ask:askV(up ? `From ${nS(pwV(b, kn))}, keep multiplying by ${b}${L.length > 1 ? `: ${L.slice(0, -1).join(", ")}, …` : ""}. What is on ${rgW(T)}?` : `What is on ${rgW(T)}?`, v, `${Q} = ${nS(v)}.`, [[v * b, `That is ${rgW(T + 1)}.`], [v / b, `That is ${rgW(T - 1)}.`], [b * T, `${b} × ${T} = ${nS(b * T)}. Keep multiplying by ${b}.`]]), stV:() => E_(1), fin:() => E_(1), w:[ln(`= ${nS(v)}`, "rd")] }); }
    { const z = EX(q, R, [["125 × 25", 5, 5, [2, 10], "5", "125 = 5^3 and 25 = 5^2"], ["64 × 32", 2, 11, [4, 8], "2", "64 = 2^6 and 32 = 2^5"], ["1000 × 10 000", 10, 7, [2, 5], "10", "1000 = 10^3 and 10 000 = 10^4"], ["49 × 343", 7, 5, [3, 21], "7", "49 = 7^2 and 343 = 7^3"]].filter(z => z[1] !== b)); add("use", "Which ladder now?", z[0].replace(/ 000/g, "\u202F000"), { dur:200, ask:askD(`Which ladder would you use for ${z[0].replace(/ 000/g, "\u202F000")}?`, [[`The ladder of ${z[1]}`, Yes(`${z[5].replace(/10 000/, "10\u202F000").split(" and ").map(HX).join(" and ")}.`)], ...z[3].map(k => [`The ladder of ${k}`, "It doesn’t have both numbers on it."])]) }); }
    if(set.what) add("wh", "What if there is no ladder?", "Not every pair of numbers shares one.", { dur:200, ask:askD("Is there a ladder with both 8 and 9 on it?", [["No", `That’s right: 8 is made of 2s, and 9 is made of 3s.`], ["Yes", "8 is made of 2s, and 9 is made of 3s. No ladder has both."]]) });
    if(set.tem) add("bad", "A tempting answer", "Which rung?", { dur:200, ask:askD(`${who(q)} says: “${nS(x)} is ${HX(wp(b, n))} and ${nS(y)} is ${HX(wp(b, m))}, so ${Q} is ${HX(up ? `${b * b}^${T}` : T === 1 ? "1" : `1^${T}`)}.” What went wrong?`, [[`You stay on the ladder of ${b}`, `That’s right: you land on ${rgW(T)} of the ladder of ${b}, ${HX(wp(b, T))}.`], [`${nS(x)} isn’t ${HX(wp(b, n))}`, `It is: ${valW(b, n)}.`], ["Nothing", `Each move is ${o} ${b}, so you stay on the ladder of ${b}.`]]) });
  }

  /* ---------------- 3: many ladders ---------------- */
  function mlStep(add, q, R, set){
    const { v, B } = q, { N } = R, k = B.length, S = (z, o) => LR(B.map((b, i) => Object.assign({ b, hi:N[i] }, i < z ? { on:[N[i]] } : {})), o), ways = B.map((b, i) => `${b}^${N[i]}`), Y = W3("yes", "no"), L0 = LR([{ b:B[k - 1], hi:N[k - 1], on:[N[k - 1]] }]);
    add("call", "Say what you think", "Yes or no.", { st0:L0, dur:500, ask:{ q:`${HX(`${nS(v)} = ${ways[k - 1]}`)}. Can ${nS(v)} be written as a power of a <b>smaller</b> number too?`, opts:[["a", "Yes"], ["b", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    B.forEach((b, i) => { const n = N[i]; add("r" + i, `The ladder of ${b}`, `Which rung is ${nS(v)} on?`, Object.assign({ st0:S(i), dur:i ? 200 : 700, ask:Object.assign(askP(`Climb the ladder of ${b}. What is ${nS(v)} as a power of ${b}?`, b, n, `${n <= 6 ? `${timesS(b, n)} = ${nS(v)}` : `${rgW(n)} is ${nS(v)}`}.`, [[b, v / b, v / b > 40 ? `${b} × ${nS(v / b)} = ${nS(v)}, but the ${b}s are multiplied.` : `${b} × ${nS(v / b)} = ${nS(v)}. The index counts how many ${b}s are multiplied.`], [b, n - 1, `${up1(eqW(b, n - 1))}.`], [b, n + 1, `${valW(b, n + 1)}.`]]), { ms:500 }), stV:() => S(i + 1), fin:() => S(i + 1), w:[ln(`${nS(v)} = ${ways[i]}`, "r" + i, { ans:true })] }, i === 0 ? { back:BA("call", Y) } : {})); });
    add("lv", "Look across", "The same number, the same height.", { st0:S(k, { eq:v }), dur:700, say:`${ways.map(HX).join(k === 2 ? " and " : ", ").replace(/, ([^,]*)$/, " and $1")} are level. They are ${k === 2 ? "two" : "three"} names for ${nS(v)}.` });
    { const b = B[0], c = B[1], e = rungOf(b, c); add("wy", "Why are the rungs further apart?", `Compare the ladders of ${b} and ${c}.`, { st0:S(k, { eq:v }), dur:200, ask:askV(`One rung of the ladder of ${c} is as high as how many rungs of the ladder of ${b}?`, e, `${HX(`${c} = ${b}^${e}`)}, so × ${c} is ${Array(e).fill(`× ${b}`).join(" ")}. That is why ${N[1]} rungs reach as high as ${N[0]}.`, [[c - b, `${c} − ${b} = ${c - b}, but going up is multiplying.`], [c / b, `${c} ÷ ${b} = ${c / b}. How many ${b}s are multiplied to make ${c}?`], [1, `${rgW(1)} of the ladder of ${c} is ${c}. Look across at the ladder of ${b}.`], [e + 1, `${valW(b, e + 1)}.`], [N[1], `That is how many rungs of ${c} you need to reach ${nS(v)}.`]]), w:[ln(`${c} = ${b}^${e}`, "wy")] }); }
    { const L = [[81, 9, 2, "3^4"], [625, 25, 2, "5^4"], [16, 4, 2, "2^4"], [1000000, 100, 3, "10^6"]].filter(z => z[0] !== v), z = EX(q, R, L); add("use", "Another name", "Use the ladder of a larger number.", { dur:200, ask:askP(`${HX(`${nS(z[0])} = ${z[3]}`)}. What is it as a power of ${z[1]}?`, z[1], z[2], `${timesS(z[1], z[2])} = ${nS(z[0])}.`, [[z[1], +z[3].split("^")[1], `${HX(`${z[1]}^${z[3].split("^")[1]}`)} is much larger. Each rung of ${z[1]} is two rungs of ${z[3].split("^")[0]}.`], [z[1], z[2] + 1, `${valW(z[1], z[2] + 1)}.`]]) }); }
    if(set.what) add("wh", "How many names are there?", "The index must be 2 or more.", { dur:200, ask:askD(`Which of these numbers has only <b>one</b> name as a power, with an index of 2 or more?`, [["32", Yes(`${HX("32 = 2^5")}. The five 2s can’t be shared into equal groups.`)], ["16", `${HX("16 = 2^4")} and ${HX("16 = 4^2")}.`], ["81", `${HX("81 = 3^4")} and ${HX("81 = 9^2")}.`]]) });
    if(set.tem){ const b = B[0], c = B[1], x = N[0] - (c - b), y = x > 0 && x !== N[1] ? x : N[0] + 1; add("bad", "A tempting answer", "Try it on the ladder.", { st0:S(k, { eq:v }), dur:500, ask:askD(`${who(q)} says: “${nS(v)} is ${HX(ways[0])}, so it is ${HX(`${c}^${N[0]}`)} as well, because the index stays the same.” What went wrong?`, [["Each ladder has its own rungs", `That’s right: × ${c} climbs further than × ${b}, so fewer rungs are needed.`], [`${nS(v)} isn’t ${HX(ways[0])}`, `It is on ${rgW(N[0])} of the ladder of ${b}.`], ["Nothing", `${HX(`${c}^${N[0]}`)} is ${nS(pwV(c, N[0])).length > 14 ? "a very large number" : nS(pwV(c, N[0]))}, not ${nS(v)}.`]]) }); }
  }
  const cmpA = (q, R, A, C) => R.g === 0 ? HX(pT(A)) : R.g === 1 ? HX(pT(C)) : "They are the same";
  function cpStep(add, q, R, set){
    const { A, C } = q, { x, y, g } = R, S = z => LR([A, C].map((p, i) => z < 0 || z < 1 && i ? { b:p[0], hi:1 } : Object.assign({ b:p[0], hi:p[1] }, z > i ? { on:[p[1]] } : { v:rng(0, p[1] - 1), q:[p[1]] })), z > 2 ? { eq:Math.max(x, y) } : {}), nm = [HX(pT(A)), HX(pT(C)), "They are the same"], ok = "abc"[g], o3 = nm.map((z, i) => ["abc"[i], z]), W = W3(nm[0], nm[1], "they are the same"), lo = A[0] < C[0] ? A : C, bi = A[0] < C[0] ? C : A, vw = p => [`What is ${HX(`${p[0]}^${p[1]}`)}?`, pwV(p[0], p[1]), `${timesS(p[0], p[1])} = ${nS(pwV(p[0], p[1]))}.`, [[p[0] * p[1], `That is ${p[0]} × ${p[1]}. The index counts how many ${p[0]}s are multiplied.`], [pwV(p[0], p[1] - 1), `That is ${rgW(p[1] - 1)}. Climb one more.`], [pwV(p[0], p[1]) + p[0], `Climb the ladder: each rung is × ${p[0]}.`]]];
    add("call", "Say what you think", "The same two numbers, swapped.", { st0:S(-1), dur:500, ask:{ q:`Which is larger, ${nm[0]} or ${nm[1]}?`, opts:o3, ok, hold:true, keep:true, why:{} } });
    add("v1", `Work out ${nm[0]}`, `The ladder of ${A[0]}.`, { st0:S(0), dur:700, ask:askV(...vw(A)), stV:() => S(1), fin:() => S(1), w:[ln(eqv(...A), "v1")] });
    add("v2", `Work out ${nm[1]}`, `The ladder of ${C[0]}.`, { st0:S(1), dur:700, back:calledBack("call", W, ok), ask:askV(...vw(C)), stV:() => S(3), fin:() => S(3), w:[ln(eqv(...C), "v2")] });
    add("cmp", "Compare the heights", "Higher is larger.", { st0:S(3), dur:300, say:g === 2 ? `They are level. ${HX(`${pT(A)} = ${pT(C)}`)}: this pair is special.` : `${nS(Math.max(x, y))} is larger than ${nS(Math.min(x, y))}, so ${g === 0 ? nm[0] : nm[1]} is larger.`, w:[LINE(HX(`${pT(A)} ${g === 0 ? ">" : g === 1 ? "<" : "="} ${pT(C)}`), { ans:true })] });
    add("ru", "What decides it?", "The base, the index, or both?", { dur:200, ask:askD("Is the power with the larger <b>base</b> always larger?", [["No", `That’s right: ${lo[0] === 2 && bi[0] === 3 ? `${HX("3^2")} is larger than ${HX("2^3")}, but ${HX("5^2")} is smaller than ${HX("2^5")}` : g === 2 ? `${HX("5^2")} is smaller than ${HX("2^5")}` : `${HX(pT(lo))} is larger than ${HX(pT(bi))}`}. Work out both.`], ["Yes", `${HX("5^2")} has the larger base, but ${HX("5^2")} is 25 and ${HX("2^5")} is 32.`]]) });
    { const L = [[[3, 4], [4, 3]], [[2, 7], [7, 2]], [[5, 2], [2, 5]], [[2, 3], [3, 2]], [[10, 2], [2, 10]]].filter(z => ![z[0][0], z[1][0]].includes(A[0]) || ![z[0][0], z[1][0]].includes(C[0])), z = EX(q, R, L), a = pwV(...z[0]), c = pwV(...z[1]); add("use", "Another pair", "Work out both.", { dur:200, ask:askD(`Which is larger, ${HX(pT(z[0]))} or ${HX(pT(z[1]))}?`, [[HX(pT(a > c ? z[0] : z[1])), Yes(`${nS(Math.max(a, c))} is larger than ${nS(Math.min(a, c))}.`)], [HX(pT(a > c ? z[1] : z[0])), `${HX(eqv(...z[0]))}, and ${HX(eqv(...z[1]))}.`], ["They are the same", `${HX(eqv(...z[0]))}, and ${HX(eqv(...z[1]))}.`]]) }); }
    if(set.what) add("wh", g === 2 ? "Are there others like this?" : "Can they ever be the same?", "Two different numbers, swapped.", { st0:LR([{ b:2, hi:4, on:[4] }, { b:4, hi:2, on:[2] }], { eq:16 }), dur:600, ask:askD(`Which pair is worth the same?`, [[`${HX("2^4")} and ${HX("4^2")}`, Yes("both are 16. It is the only pair of different whole numbers, from 2 up, that does this.")], [`${HX("2^3")} and ${HX("3^2")}`, "8 and 9: close, but not the same."], [`${HX("3^4")} and ${HX("4^3")}`, "81 and 64."]]) });
    if(set.tem){ const [a, b2] = lo[0] * lo[1] === bi[0] * bi[1] ? [lo, bi] : [lo, bi]; if(g !== 2) add("bad", "A tempting answer", "What does an index do?", { st0:S(3), dur:500, ask:askD(`${who(q)} says: “They are the same, because ${A[0]} × ${A[1]} and ${C[0]} × ${C[1]} are both ${A[0] * A[1]}.” What went wrong?`, [["An index isn’t a number to multiply by", `That’s right: ${HX(eqv(...A))}, and ${HX(eqv(...C))}.`], [`${A[0]} × ${A[1]} isn’t ${A[0] * A[1]}`, "It is. But an index counts how many are multiplied."], ["Nothing", `${HX(eqv(...A))}, and ${HX(eqv(...C))}.`]]) }); }
  }
  function orStep(add, q, R, set){
    const { P } = q, { V, O } = R, nm = P.map(p => HX(pT(p))), S = z => LR(P.map((p, i) => z < i ? { b:p[0], hi:1 } : Object.assign({ b:p[0], hi:Math.max(1, p[1]) }, z > i ? { on:[p[1]] } : { v:rng(0, p[1] - 1), q:[p[1]] })), z > 3 ? { eq:Math.max(...V) } : {}), top = O[2], seq = L => L.map(i => nm[i]).join(", "), good = seq(O), alt = [[O[2], O[1], O[0]], ...(() => { const byB = [0, 1, 2].sort((i, j) => P[i][0] - P[j][0]), byI = [0, 1, 2].sort((i, j) => P[i][1] - P[j][1]); return [byB, byI]; })(), [O[1], O[0], O[2]], [O[0], O[2], O[1]]], words = ["That goes from largest to smallest.", "That orders the bases. Order the numbers they are worth.", "That orders the indices. Order the numbers they are worth.", "Check the first two again.", "Check the last two again."], seen = [String(O)], wrong = []; alt.forEach((L, i) => { if(!seen.includes(String(L)) && wrong.length < 2){ seen.push(String(L)); wrong.push([seq(L), words[i]]); } });
    add("call", "Say what you think", "Don’t work them out yet.", { st0:S(-1), dur:500, ask:{ q:`Which is the largest: ${nm[0]}, ${nm[1]} or ${nm[2]}?`, opts:nm.map((z, i) => ["abc"[i], z]), ok:"abc"[top], hold:true, keep:true, why:{} } });
    P.forEach((p, i) => add("v" + i, `Work out ${nm[i]}`, `The ladder of ${p[0]}.`, Object.assign({ st0:S(i), dur:700, ask:p[1] === 1 ? askV(`What is ${HX(`${p[0]}^1`)}?`, p[0], `one ${p[0]}.`, [[1, `That is ${HX(`${p[0]}^0`)}.`], [p[0] * p[0], `That is ${HX(`${p[0]}^2`)}.`]]) : askV(`What is ${nm[i]}?`, V[i], `${p[1] <= 6 ? timesS(p[0], p[1]) : `climb ${rgs(p[1])}`}${p[1] <= 6 ? ` = ${nS(V[i])}` : `, and you reach ${nS(V[i])}`}.`, [[p[0] * p[1], `That is ${p[0]} × ${p[1]}. The index counts how many ${p[0]}s are multiplied.`], [V[i] / p[0], `That is ${rgW(p[1] - 1)}. Climb one more.`], [V[i] * p[0], `That is ${rgW(p[1] + 1)}. Step down one.`]]), stV:() => S(i + .5), fin:() => S(i + .5), w:[ln(p[1] === 1 ? nS(p[0]) : eqv(...p), "v" + i)] }, i === 2 ? { back:calledBack("call", W3(...nm), "abc"[top]) } : {})));
    add("or", "Put them in order", "Smallest first.", { st0:S(4), dur:400, ask:askD("Which order is smallest to largest?", [[good, Yes(`${O.map(i => nS(V[i])).join(" < ")}.`)], ...wrong]), w:[LINE(O.map(i => HX(pT(P[i]))).join(" < "), { gate:"or", ans:true })] });
    { const z = EX(q, R, [["2^6", "5^2", "6^2", "64, 25 and 36"], ["3^3", "2^4", "5^2", "27, 16 and 25"], ["10^2", "2^6", "3^4", "100, 64 and 81"], ["2^7", "11^2", "5^3", "128, 121 and 125"]]); add("use", "Another three", "Which is the largest?", { dur:200, ask:askD(`Which is the largest?`, [[HX(z[0]), Yes(`they are ${z[3]}.`)], [HX(z[1]), `They are worth ${z[3]}, in order: ${z.slice(0, 3).map(HX).join(", ")}.`], [HX(z[2]), `They are worth ${z[3]}, in order: ${z.slice(0, 3).map(HX).join(", ")}.`]]) }); }
    if(set.what) add("wh", "Can you tell without working them out?", "Sometimes you can.", { dur:200, ask:askD(`${HX("7^5")} and ${HX("6^4")}. How do you know which is larger without working them out?`, [[`${HX("7^5")} has the larger base and the larger index`, Yes("more tiles, and each one is larger.")], ["You can’t know", `${HX("7^5")} has more tiles, and each one is larger.`], [`${HX("6^4")} is larger, because it is even`, "Being even doesn’t make it larger. Compare the bases and the indices."]]) });
    if(set.tem){ const big = [0, 1, 2].sort((i, j) => P[j][0] - P[i][0])[0]; add("bad", "A tempting answer", "What makes a power large?", { st0:S(4), dur:400, ask:big === top ? askD(`${who(q)} says: “${nm[big]} is the largest, because ${P[big][0]} is the largest base.” Is that a good reason?`, [["No, even though the answer is right", `That’s right: ${HX("9^2")} has a larger base than ${HX("2^7")}, but 81 is less than 128.`], ["Yes", `It doesn’t always work: ${HX("9^2")} is 81 and ${HX("2^7")} is 128.`]]) : askD(`${who(q)} says: “${nm[big]} is the largest, because ${P[big][0]} is the largest base.” What went wrong?`, [["The index matters too", `That’s right: ${HX(eqv(...P[big]))}, and ${HX(eqv(...P[top]))}.`], [`${P[big][0]} isn’t the largest base`, `It is. But ${nm[top]} is ${nS(V[top])}.`], ["Nothing", `${HX(eqv(...P[big]))}, and ${HX(eqv(...P[top]))}.`]]) }); }
  }
  function sbStep(add, q, R, set){
    const { A, C, b, e } = q, { x, y, g, T } = R, nm = [HX(pT(A)), HX(pT(C)), "They are the same"], ok = "abc"[g], hi2 = Math.max(T, C[1]), S0 = LR([{ b:A[0], hi:1, on:[1], c:0 }, { b, hi:e, on:[e], c:1 }]), S1 = LR([{ b:A[0], hi:A[1], v:[], on:[A[1]], c:0 }, { b, hi:hi2, v:[], c:1 }]), S2 = z => LR([{ b:A[0], hi:A[1], v:z ? null : [], on:[A[1]], c:0 }, { b, hi:hi2, v:z ? null : [], on:g === 2 ? [T] : [T, C[1]], c:1 }], { eq:x }), d = Math.abs(T - C[1]), wr = [[b, A[1] + e, `${A[1]} + ${e} = ${A[1] + e}. Each rung of ${A[0]} is ${rgs(e)} of ${b}, so multiply.`], [b, A[1], `Each rung of ${A[0]} is ${rgs(e)} of ${b}.`], [b, T + 1, "Count again."]];
    add("call", "Say what you think", "Don’t work them out.", { st0:LR([{ b:A[0], hi:1 }, { b, hi:1 }]), dur:500, ask:{ q:`Which is larger, ${nm[0]} or ${nm[1]}?`, opts:nm.map((z, i) => ["abc"[i], z]), ok, hold:true, keep:true, why:{} } });
    add("rb", "Link the two ladders", `${A[0]} is on the ladder of ${b}.`, { st0:S0, dur:700, ask:askP(`What is ${A[0]} as a power of ${b}?`, b, e, `${valW(b, e)}. One rung of ${A[0]} is as high as ${rgs(e)} of ${b}.`, [[b, A[0] / b, `${valW(b, A[0] / b > 12 ? 3 : A[0] / b)}, not ${A[0]}.`], [b, e + 1, `${valW(b, e + 1)}.`], [b, e - 1, `${up1(eqW(b, e - 1))}.`]]), w:[ln(`${A[0]} = ${b}^${e}`, "rb")] });
    add("sm", "Give them the same base", `Move ${nm[0]} to the ladder of ${b}.`, { st0:S1, dur:700, ask:Object.assign(askP(`${nm[0]} is ${A[1]} rungs of ${A[0]}. Which rung of the ladder of ${b} is that?`, b, T, `${A[1]} × ${e} = ${T}.`, wr), { ms:700 }), stV:() => S2(0), fin:() => S2(0), w:[ln(`${pT(A)} = (${b}^${e})^${A[1]}`, "sm"), ln(`= ${b}^${T}`, "sm")] });
    add("cmp", "Now compare", "The same base: look at the indices.", { dur:200, back:calledBack("call", W3(nm[0], nm[1], "they are the same"), ok), ask:askD(`So which is larger, ${nm[0]} or ${nm[1]}?`, [[nm[g], Yes(g === 2 ? `both are ${HX(`${b}^${T}`)}.` : `${HX(`${b}^${Math.max(T, C[1])}`)} is ${rgs(d)} higher than ${HX(`${b}^${Math.min(T, C[1])}`)}.`)], ...[0, 1, 2].filter(i => i !== g).map(i => [nm[i], `${HX(`${pT(A)} = ${b}^${T}`)}. Compare that with ${nm[1]}.`])]), w:[LINE(HX(`${pT(A)} ${g === 0 ? ">" : g === 1 ? "<" : "="} ${pT(C)}`), { gate:"cmp", ans:true })] });
    if(g !== 2) add("hm", "How much larger?", "Count the rungs between them.", { dur:200, ask:askV(`The larger one is ${rgs(d)} higher on the ladder of ${b}. How many times as large is it?`, pwV(b, d), `${d === 1 ? `one rung is × ${b}` : `${rgs(d)} is ${HX(`× ${b}^${d}`)}`}.`, [[d, `It is ${rgs(d)} higher, but each rung is × ${b}.`], [1, "Then they would be the same."], [b * b, `That is ${rgs(2)}.`], [2 * b, `Each rung is × ${b}.`]]) });
    add("ck", "Check with the numbers", "Work out both.", { st0:S2(1), dur:500, say:`${HX(eqv(...A))}, and ${HX(eqv(...C))}.`, w:[LINE(HX(eqv(...A))), LINE(HX(eqv(...C)))] });
    { const z = EX(q, R, [["8^3", "4^4", "2^9", "2^8"], ["9^5", "27^3", "3^10", "3^9"], ["25^4", "5^7", "5^8", "5^7"], ["1000^3", "100^4", "10^9", "10^8"]]); add("use", "Another pair", "Give them the same base.", { dur:200, ask:askD(`Which is larger, ${HX(z[0])} or ${HX(z[1])}?`, [[HX(z[0]), Yes(`they are ${HX(z[2].replace(/\^(\d\d)/, "^{$1}"))} and ${HX(z[3])}.`)], [HX(z[1]), `${HX(`${z[0]} = ${z[2].replace(/\^(\d\d)/, "^{$1}")}`)}, and ${z[1] === z[3] ? "that is one rung higher" : HX(`${z[1]} = ${z[3]}`)}.`], ["They are the same", `${HX(`${z[0]} = ${z[2].replace(/\^(\d\d)/, "^{$1}")}`)}, and ${z[1] === z[3] ? "that is one rung higher" : HX(`${z[1]} = ${z[3]}`)}.`]]) }); }
    if(set.what) add("wh", "What if the bases don’t share a ladder?", `${HX("2^{10}")} and ${HX("10^3")}`, { st0:LR([{ b:2, hi:10, on:[10] }, { b:10, hi:3, on:[3] }]), dur:600, ask:askD(`${HX("2^{10}")} and ${HX("10^3")} can’t have the same base. Which is larger?`, [[HX("2^{10}"), Yes(`${nS(1024)} is just above ${nS(1000)}. They are nearly level.`)], [HX("10^3"), `${HX(`2^{10} = ${nS(1024)}`)}, and ${HX(`10^3 = ${nS(1000)}`)}.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Compare fairly.", { st0:S2(0), dur:500, ask:askD(`${who(q)} says: “${nm[A[1] > C[1] ? 0 : 1]} is larger, because ${Math.max(A[1], C[1])} is more than ${Math.min(A[1], C[1])}.” ${(A[1] > C[1] ? 0 : 1) === g ? "Is that a good reason?" : "What went wrong?"}`, (A[1] > C[1] ? 0 : 1) === g ? [["No, even though the answer is right", `That’s right: the bases are different, so the indices can’t be compared yet. Change ${nm[0]} to ${HX(`${b}^${T}`)} first.`], ["Yes", `The bases are different. Change ${nm[0]} to ${HX(`${b}^${T}`)} first.`]] : [["The bases are different, so the indices can’t be compared yet", `That’s right: change ${nm[0]} to ${HX(`${b}^${T}`)} first.`], [`${Math.max(A[1], C[1])} isn’t more than ${Math.min(A[1], C[1])}`, "It is. But the bases are different."], ["Nothing", `${HX(`${pT(A)} = ${b}^${T}`)}. Now compare it with ${nm[1]}.`]]) });
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => f0(ST[1].st0);
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { lr:lrS }, same = (A, B) => A.L.length === B.L.length && A.L.every((z, i) => z.b === B.L[i].b);
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* nothing is dragged in this tool */
  const hnd = () => null, handDown = () => false, handMove = () => {}, handUp = () => {}, handOver = () => "", moved = () => { REST.clear(); topSig = ""; };
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const Q = HX(rowOf(q)), k = q.k; if(k === "ml") return `${nS(q.v)}. ${sQ("How many ways can it be written as a power?")}`; if(k === "br") return `${Q} and ${HX(`${q.b}^${q.n} × ${q.c}^0`)}. ${sQ("Are they the same?")}`; if(k === "cp" || k === "sb") return `${HX(pT(q.A))} or ${HX(pT(q.C))}? ${sQ("Which is larger?")}`; if(k === "or") return `${Q}. ${sQ("Which is the largest?")}`;
    return `${Q}. ${sQ({ dn:"What is on the bottom rung?", cl:"Where do you land?", st:"Where do you land?", wh:"Which ladder will help?" }[k] || "What is it worth?")}`;
  }
  function cardParts(){
    const q = S.q, R = S.R, k = q.k, T = { dn:["Go down the ladder", "One rung at a time."], cf:["Which number has the 0?", "Read it slowly."], sm:["Two powers", "Work out each one first."], br:["Inside, or outside?", "The brackets matter."], cl:["Multiplying on a ladder", "Each rung up is one more in the row."], st:["Dividing on a ladder", "Which way do you go?"], lk:["The ladder can do the work", "Find both numbers on it."], wh:["Choose a ladder", "It needs both numbers."], ml:["One number, many names", "Look on more than one ladder."], cp:["Swapped", "Say what you think, then test it."], or:["Three powers", "Say what you think, then test it."], sb:["Different bases", "Can they stand on the same ladder?"] }[k];
    const h = qLine(q, R), m = h.match(/^(.*?)([.?]?) (<b class="stQ">.*<\/b>)$/), big = m[1].replace(/<[^>]+>/g, "").length < 26 && !/ and /.test(m[1]) && /eqn|^\d/.test(m[1]); return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigE">${m[1]}${m[2] === "?" ? "?" : ""}</div><div class="prb">${m[3]}</div>` : `<div class="prb">${h}</div>`, fig:cardFig(440, 190, 9.5), note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const hiL = b => b < 4 ? 10 : b < 6 ? 8 : 6, OPJ = ["×", "÷"];
  function firstLive(){
    const q = S.q, t = q.tab; if(t === 1) return { b:q.k === "br" ? q.c : q.b, r:q.k === "dn" ? 0 : 1, ch:null }; if(t === 2) return { b:q.b, n:Math.min(q.n, hiL(q.b) - 1), m:q.o === "×" || q.k === "cl" ? Math.min(q.m, hiL(q.b) - Math.min(q.n, hiL(q.b) - 1)) : q.m, o:q.k === "st" || q.o === "÷" ? "÷" : "×", ch:null };
    const [A, C] = q.k === "ml" ? [[q.B[0], S.R.N[0]], [q.B[1], S.R.N[1]]] : q.k === "or" ? q.P : [q.A, q.C]; return { b:Math.min(A[0], 10), n:Math.min(A[1], hiX(Math.min(A[0], 10))), B:Math.min(C[0], 10), N:Math.min(C[1], hiX(Math.min(C[0], 10))), ch:null };
  }
  const hiX = b => b < 3 ? 12 : b < 4 ? 9 : b < 6 ? 7 : 5;
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const endL = L => L.o === "×" ? L.n + L.m : L.n - L.m;
  function liveSt(L){
    const t = S.set.tab; if(t === 1){ const hi = L.b < 4 ? 6 : L.b < 8 ? 5 : 4; return LR({ b:L.b, hi, on:[L.r] }, { at:[0, L.r], mv:L.r < hi ? [[0, L.r + 1, L.r, `÷ ${L.b}`]] : [] }); } if(t === 2){ const T = endL(L); return LR({ b:L.b, hi:Math.max(L.n, T, 4), on:[L.n, T] }, { at:[0, T], mv:(L.o === "×" ? upA : dnA)(L.b, L.n, T) }); }
    return LR([{ b:L.b, hi:L.n, on:[L.n] }, { b:L.B, hi:L.N, on:[L.N] }], pwV(L.b, L.n) === pwV(L.B, L.N) ? { eq:pwV(L.b, L.n) } : {});
  }
  const rowL = L => { const t = S.set.tab; return t === 1 ? `${L.b}^${L.r}` : t === 2 ? `${wp(L.b, L.n)} ${L.o} ${wp(L.b, L.m)}` : `${wp(L.b, L.n)} and ${wp(L.B, L.N)}`; };
  function liveStory(){ const L = needLive(), t = S.set.tab; return `${t === 3 ? `${HX(wp(L.b, L.n))} and ${HX(wp(L.B, L.N))}` : HX(rowL(L))}. ${sQ(["What is on this rung?", "Where do you land?", "Which is larger?"][t - 1])}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)), { b, n } = L; let h = "";
    if(t === 1){ const hi = L.b < 4 ? 6 : L.b < 8 ? 5 : 4; h = `${stepr("b", "Base", nS(b), b <= 2, b >= 12)}${stepr("r", "Index", String(L.r), L.r <= 0, L.r >= hi)}${vsay(HX(`${b}^${L.r} = ${nS(pwV(b, L.r))}`), "good")}${L.r > 0 ? vsay(`One rung down: ${HX(`${nS(pwV(b, L.r))} ÷ ${b} = ${nS(pwV(b, L.r - 1))}`)}`, "ask") : vsay(`This is the bottom rung. ${HX(`${b} ÷ ${b} = 1`)}.`, "ask")}`; }
    else if(t === 2){ const T = endL(L); h = `${seg2("o", [["×", "Climb"], ["÷", "Step down"]], L.o)}${stepr("b", "Base", nS(b), b <= 2, b >= 10)}${stepr("n", "Start on", String(n), n <= (L.o === "÷" ? L.m : 0), n >= hiL(b) || L.o === "×" && T >= hiL(b))}${stepr("m", "Rungs", String(L.m), L.m <= 1, L.o === "×" ? T >= hiL(b) : L.m >= n)}${vsay(HX(`${b}^${n} ${L.o} ${wp(b, L.m)} = ${b}^${T}`), "good")}${vsay(HX(`${nS(pwV(b, n))} ${L.o} ${nS(pwV(b, L.m))} = ${nS(pwV(b, T))}`), "ask")}`; }
    else { const x = pwV(b, n), y = pwV(L.B, L.N); h = `<div class="rnd">${stepr("b", "Base", nS(b), b <= 2, b >= 10)}${stepr("n", "Index", String(n), n <= 1, n >= hiX(b))}</div><div class="rnd">${stepr("B", "Base", nS(L.B), L.B <= 2, L.B >= 10)}${stepr("N", "Index", String(L.N), L.N <= 1, L.N >= hiX(L.B))}</div>${vsay(HX(`${b}^${n} = ${nS(x)}`), "ask")}${vsay(HX(`${L.B}^${L.N} = ${nS(y)}`), "ask")}${x === y ? vsay("They are level: the same number.", "good") : vsay(`${HX(x > y ? `${b}^${n}` : `${L.B}^${L.N}`)} is larger.`, "good")}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do */
  const CH = {
    1:[() => { const b = pick([7, 11, 6, 9]); return { h:`Find <b>1</b> on the ladder of <b>${b}</b>.`, chk:L => L.b === b && L.r === 0 }; }, () => { const v = pick([243, 125, 216, 1000, 343, 512]); return { h:`Find <b>${nS(v)}</b> on a ladder.`, chk:L => pwV(L.b, L.r) === v }; }, () => ({ h:"Find <b>64</b> on a ladder that isn’t the ladder of 2.", chk:L => L.b !== 2 && pwV(L.b, L.r) === 64 }), () => { const b = pick([5, 3, 10, 4]); return { h:`Find a ladder where <b>two</b> rungs up is × ${b * b}.`, chk:L => L.b === b }; }, () => { const b = pick([8, 12, 3]); return { h:`Find a rung that is worth exactly <b>${b}</b>, and has an index of <b>1</b>.`, chk:L => L.b === b && L.r === 1 }; }],
    2:[() => { const [x, y, a, c] = pick([[16, 32, 4, 5], [8, 64, 3, 6], [4, 128, 2, 7], [32, 32, 5, 5]]); return { h:`Use the ladder of 2 to work out <b>${x} × ${y}</b>.`, chk:L => L.b === 2 && L.o === "×" && (L.n === a && L.m === c || L.n === c && L.m === a) }; }, () => { const [x, y, b, a, c] = pick([[27, 81, 3, 3, 4], [25, 125, 5, 2, 3], [100, 1000, 10, 2, 3], [9, 243, 3, 2, 5]]); return { h:`Choose a ladder, and use it to work out <b>${nS(x)} × ${nS(y)}</b>.`, chk:L => L.b === b && L.o === "×" && (L.n === a && L.m === c || L.n === c && L.m === a) }; }, () => { const [x, y, b, a, c] = pick([[512, 32, 2, 9, 5], [1024, 128, 2, 10, 7], [729, 27, 3, 6, 3], [625, 25, 5, 4, 2]]); return { h:`Use a ladder to work out <b>${nS(x)} ÷ ${y}</b>.`, chk:L => L.b === b && L.o === "÷" && L.n === a && L.m === c }; }, () => ({ h:"Step down and land on <b>1</b>.", chk:L => L.o === "÷" && L.n === L.m }), () => { const v = pick([64, 256, 1024]); return { h:`Land on <b>${nS(v)}</b> by climbing exactly <b>4</b> rungs.`, chk:L => L.o === "×" && L.m === 4 && pwV(L.b, endL(L)) === v }; }, () => ({ h:"Climb from the <b>bottom rung</b> to <b>81</b>.", chk:L => L.o === "×" && L.n === 0 && pwV(L.b, L.m) === 81 })],
    3:[() => ({ h:"Make the two ladders <b>level</b>, with different bases.", chk:L => L.b !== L.B && pwV(L.b, L.n) === pwV(L.B, L.N) }), () => ({ h:"Make <b>64</b> on both ladders, with different bases.", chk:L => L.b !== L.B && pwV(L.b, L.n) === 64 && pwV(L.B, L.N) === 64 }), () => { const [a, z] = pick([[100, 200], [50, 100], [200, 300]]); return { h:`Make both numbers between <b>${a}</b> and <b>${z}</b>, with different bases.`, chk:L => L.b !== L.B && [pwV(L.b, L.n), pwV(L.B, L.N)].every(v => v > a && v < z) }; }, () => ({ h:"Make the power with the <b>smaller base</b> the larger number.", chk:L => L.b !== L.B && (L.b < L.B) === (pwV(L.b, L.n) > pwV(L.B, L.N)) && pwV(L.b, L.n) !== pwV(L.B, L.N) }), () => ({ h:"Make two numbers that are exactly <b>1</b> apart.", chk:L => Math.abs(pwV(L.b, L.n) - pwV(L.B, L.N)) === 1 }), () => ({ h:"Use the same index on both. Make one number <b>8</b> times the other.", chk:L => { const x = pwV(L.b, L.n), y = pwV(L.B, L.N); return L.n === L.N && Math.max(x, y) === 8 * Math.min(x, y); } })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 500;
    if(act === "chal") L.ch = newChal(L); else if(act === "o"){ L.o = v; ms = 800; if(v === "÷"){ L.n = Math.max(L.n, 1); L.m = Math.min(L.m, L.n); } else { if(L.n >= hiL(L.b)) L.n = hiL(L.b) - 1; L.m = Math.min(L.m, hiL(L.b) - L.n); } }
    else if(act === "b" || act === "B"){ L[act] = clamp(L[act] + +v, 2, t === 1 ? 12 : 10); if(t === 1) L.r = Math.min(L.r, L.b < 4 ? 6 : L.b < 8 ? 5 : 4); if(t === 2){ const h = hiL(L.b); L.n = Math.min(L.n, L.o === "×" ? h - 1 : h); L.m = Math.min(L.m, L.o === "×" ? h - L.n : L.n); } if(t === 3){ L.n = Math.min(L.n, hiX(L.b)); L.N = Math.min(L.N, hiX(L.B)); } }
    else if(act === "r") L.r = clamp(L.r + +v, 0, L.b < 4 ? 6 : L.b < 8 ? 5 : 4);
    else if(act === "n" || act === "m" || act === "N"){ const w = Object.assign({}, L, { [act]:L[act] + +v }), ok = t === 2 ? w.m >= 1 && w.n >= 0 && w.n <= hiL(w.b) && endL(w) >= 0 && endL(w) <= hiL(w.b) : w.n >= 1 && w.N >= 1 && w.n <= hiX(w.b) && w.N <= hiX(w.B); if(ok) L[act] = w[act]; }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0){ st = Object.assign({}, f0(s.st0)); }
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BA(){ return BA; },
      get BR_(){ return BR_; },
      get CB(){ return CB; },
      get CBX(){ return CBX; },
      get CC(){ return CC; },
      get CF_(){ return CF_; },
      get CH(){ return CH; },
      get CL_(){ return CL_; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP_(){ return CP_; },
      get CUT(){ return CUT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DN1_(){ return DN1_; },
      get DN2_(){ return DN2_; },
      get DOT(){ return DOT; },
      get DX(){ return DX; },
      get DY(){ return DY; },
      get EQ(){ return EQ; },
      get EX(){ return EX; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GAPO(){ return GAPO; },
      get GR(){ return GR; },
      get H(){ return H; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HX(){ return HX; },
      get Hin(){ return Hin; },
      get IDX(){ return IDX; },
      get KDC(){ return KDC; },
      get LASTR(){ return LASTR; },
      get LAYC(){ return LAYC; },
      get LDC(){ return LDC; },
      get LINE(){ return LINE; },
      get LK_(){ return LK_; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LR(){ return LR; },
      get LV(){ return LV; },
      get LWG(){ return LWG; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get ML_(){ return ML_; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPJ(){ return OPJ; },
      get ORD(){ return ORD; },
      get ORL(){ return ORL; },
      get OR_(){ return OR_; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PCO(){ return PCO; },
      get PKC(){ return PKC; },
      get PLN(){ return PLN; },
      get PLW(){ return PLW; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWK(){ return PWK; },
      get Q3(){ return Q3; },
      get RAD(){ return RAD; },
      get RADk(){ return RADk; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RNG(){ return RNG; },
      get RTC(){ return RTC; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SB_(){ return SB_; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SM_(){ return SM_; },
      get SQ(){ return SQ; },
      get SQC(){ return SQC; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get ST_(){ return ST_; },
      get SZB(){ return SZB; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TB(){ return TB; },
      get TENS(){ return TENS; },
      get TL(){ return TL; },
      get TR(){ return TR; },
      get TTC(){ return TTC; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get VI(){ return VI; },
      get W3(){ return W3; },
      get WHO(){ return WHO; },
      get WH_(){ return WH_; },
      get WL(){ return WL; },
      get XID(){ return XID; },
      get Yes(){ return Yes; },
      get ZERO(){ return ZERO; },
      get abL(){ return abL; },
      get abS(){ return abS; },
      get absR(){ return absR; },
      get addC(){ return addC; },
      get allT(){ return allT; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askP(){ return askP; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get atomV(){ return atomV; },
      get barP(){ return barP; },
      get big(){ return big; },
      get blend(){ return blend; },
      get blkO(){ return blkO; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get brStep(){ return brStep; },
      get braceP(){ return braceP; },
      get bsL(){ return bsL; },
      get bsS(){ return bsS; },
      get buildSteps(){ return buildSteps; },
      get callP(){ return callP; },
      get callQ(){ return callQ; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capC(){ return capC; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cbS(){ return cbS; },
      get cfStep(){ return cfStep; },
      get cgL(){ return cgL; },
      get cgS(){ return cgS; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirIn(){ return cirIn; },
      get clStep(){ return clStep; },
      get clamp(){ return clamp; },
      get cmpA(){ return cmpA; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get colR(){ return colR; },
      get copO(){ return copO; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get cpStep(){ return cpStep; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutB(){ return cutB; },
      get cutD(){ return cutD; },
      get cvS(){ return cvS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get depT(){ return depT; },
      get derive(){ return derive; },
      get dgS(){ return dgS; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get dnA(){ return dnA; },
      get dnStep(){ return dnStep; },
      get doneS(){ return doneS; },
      get dotF(){ return dotF; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dvS(){ return dvS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endL(){ return endL; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get eqv(){ return eqv; },
      get esc(){ return esc; },
      get exDo(){ return exDo; },
      get exF(){ return exF; },
      get exH(){ return exH; },
      get exLay(){ return exLay; },
      get exNext(){ return exNext; },
      get exS(){ return exS; },
      get exT(){ return exT; },
      get exV(){ return exV; },
      get exact(){ return exact; },
      get expo(){ return expo; },
      get exprS(){ return exprS; },
      get extC(){ return extC; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get facsN(){ return facsN; },
      get finS(){ return finS; },
      get findX(){ return findX; },
      get firstLive(){ return firstLive; },
      get fitLw(){ return fitLw; },
      get fitS(){ return fitS; },
      get flR(){ return flR; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gcBox(){ return gcBox; },
      get gcS(){ return gcS; },
      get gcd(){ return gcd; },
      get gdS(){ return gdS; },
      get ghoB(){ return ghoB; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get grpT(){ return grpT; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiL(){ return hiL; },
      get hiX(){ return hiX; },
      get hitB(){ return hitB; },
      get hnd(){ return hnd; },
      get hsh(){ return hsh; },
      get hxI(){ return hxI; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isAre(){ return isAre; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isP(){ return isP; },
      get isS(){ return isS; },
      get ixE(){ return ixE; },
      get ixT(){ return ixT; },
      get kidC(){ return kidC; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layC(){ return layC; },
      get layDv(){ return layDv; },
      get layLr(){ return layLr; },
      get layLw(){ return layLw; },
      get layPf(){ return layPf; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leavesT(){ return leavesT; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lfC(){ return lfC; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lkStep(){ return lkStep; },
      get ln(){ return ln; },
      get lnS(){ return lnS; },
      get loW(){ return loW; },
      get lone(){ return lone; },
      get looseP(){ return looseP; },
      get lrS(){ return lrS; },
      get lw(){ return lw; },
      get lwS(){ return lwS; },
      get lwT(){ return lwT; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mini(){ return mini; },
      get miniC(){ return miniC; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mkT(){ return mkT; },
      get mlStep(){ return mlStep; },
      get money(){ return money; },
      get moved(){ return moved; },
      get mxH(){ return mxH; },
      get n6(){ return n6; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nodS(){ return nodS; },
      get numO(){ return numO; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneC(){ return oneC; },
      get oneSq(){ return oneSq; },
      get oneText(){ return oneText; },
      get opF(){ return opF; },
      get opW(){ return opW; },
      get opsX(){ return opsX; },
      get optsL(){ return optsL; },
      get orStep(){ return orStep; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get pT(){ return pT; },
      get packC(){ return packC; },
      get padB(){ return padB; },
      get pairsN(){ return pairsN; },
      get panW(){ return panW; },
      get parO(){ return parO; },
      get parW(){ return parW; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcO(){ return pcO; },
      get pctT(){ return pctT; },
      get pfS(){ return pfS; },
      get pfs(){ return pfs; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pieO(){ return pieO; },
      get pillS(){ return pillS; },
      get pkBox(){ return pkBox; },
      get pkL(){ return pkL; },
      get pkS(){ return pkS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plc(){ return plc; },
      get plotAt(){ return plotAt; },
      get prT(){ return prT; },
      get preS(){ return preS; },
      get prodE(){ return prodE; },
      get pvS(){ return pvS; },
      get pwH(){ return pwH; },
      get pwL(){ return pwL; },
      get pwV(){ return pwV; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get radP(){ return radP; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rgW(){ return rgW; },
      get rgs(){ return rgs; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rng(){ return rng; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowL(){ return rowL; },
      get rowOf(){ return rowOf; },
      get rowW(){ return rowW; },
      get rowsP(){ return rowsP; },
      get rsF(){ return rsF; },
      get rsP(){ return rsP; },
      get rsS(){ return rsS; },
      get rtV(){ return rtV; },
      get rtW(){ return rtW; },
      get runStep(){ return runStep; },
      get rungOf(){ return rungOf; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sbStep(){ return sbStep; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get showStory(){ return showStory; },
      get shpC(){ return shpC; },
      get shpO(){ return shpO; },
      get shuf(){ return shuf; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get shutB(){ return shutB; },
      get sideX(){ return sideX; },
      get signed(){ return signed; },
      get sizO(){ return sizO; },
      get smStep(){ return smStep; },
      get spanO(){ return spanO; },
      get sqA(){ return sqA; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqS(){ return sqS; },
      get stR(){ return stR; },
      get stSig(){ return stSig; },
      get stStep(){ return stStep; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swapC(){ return swapC; },
      get tS(){ return tS; },
      get tabX(){ return tabX; },
      get tierO(){ return tierO; },
      get tile(){ return tile; },
      get tileIds(){ return tileIds; },
      get tileS(){ return tileS; },
      get tiles(){ return tiles; },
      get tilesO(){ return tilesO; },
      get times(){ return times; },
      get timesS(){ return timesS; },
      get tipOf(){ return tipOf; },
      get tkS(){ return tkS; },
      get tkW(){ return tkW; },
      get tl1(){ return tl1; },
      get tmW(){ return tmW; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get ttF(){ return ttF; },
      get ttS(){ return ttS; },
      get ttW(){ return ttW; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unB(){ return unB; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get upA(){ return upA; },
      get valW(){ return valW; },
      get vdt(){ return vdt; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wLess(){ return wLess; },
      get wN(){ return wN; },
      get wX(){ return wX; },
      get wake(){ return wake; },
      get whStep(){ return whStep; },
      get who(){ return who; },
      get wholeS(){ return wholeS; },
      get wp(){ return wp; },
      get zmE(){ return zmE; },
      get zmG(){ return zmG; },
      get zmR(){ return zmR; },
      get zmS(){ return zmS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const LND = ENG.ln, MOF = ENG.mo, HLD = ENG.hl, ILD = ENG.il, PLD = ENG.pl;
/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => NB0(String(t)).replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const plainT = h => String(h).replace(/<[^>]+>/g, "");
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = plainT(x); if(seen.has(k)) return false; seen.add(k); return true; }); };
const PEOPLE = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const X_ = LV("x"), Y_ = LV("y"), M_ = LV("m"), C_ = LV("c");
const NW = s => `<span class="nw">${s}</span>`;
const M = s => `<span class="nw mth">${s}</span>`;
const SOL = (...L) => `<div class="sol">${L.filter(Boolean).map(h => `<div class="solL">${h}</div>`).join("")}</div>`;
const CLAIM = (who, h) => `<span class="claim"><b>${who}:</b> ${h}</span>`;

/* =====================================================================
   THE TOOLS' OWN PICTURES, DRAWN SMALL: the board of one of the tools for
   a question at one step, so the picture on the card is the picture the
   model starts from. Every engine has one state; the pictures are drawn
   when a paper is made, before any model is loaded, and the state is put
   back afterwards.
   ===================================================================== */
let picDirty = false;
const TRANSIENT = { live:null, go:null, run:null, drag:null, tw:null };
function ePic(eng, mq, stepId, o){
  o = o || {};
  const E0 = ENG[eng], S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:o.votes || {} });
  const W = o.W || 460, H = o.H || 300, keepMQ = MQ; MQ = { settled:false, scn:o.scn || null };
  let out = "";
  try{
    E0.buildSteps(); E0.reset();
    const k = stepId && E0.IDX[stepId] != null ? E0.IDX[stepId] : 0;
    if(o.vote) E0.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
    Object.assign(G, { W, H, u:o.u || 14, wide:false, card:k === 0, e:1 });
    S.step = k; S.pr = 1;
    const sp = k === 0 ? E0.declutter(sceneFor(E0.sceneRaw(0))) : E0.sceneAt(k), L = [[], [], [], [], []];
    E0.setChips(sp);
    sp.forEach(s => { if(s.t === "hdl" && !o.hdl) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__IXQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ; E0.reset();
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host); const bb = host.firstChild.getBBox(); host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 6 : o.pad, x0 = Math.max(-14, bb.x - m), y0 = Math.max(-14, bb.y - m); vb = [x0, y0, Math.min(W + 14, bb.x + bb.width + m) - x0, Math.min(H + 14, bb.y + bb.height + m) - y0].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic" viewBox="${vb.join(" ")}" role="img" aria-label="${esc(o.aria || "The picture for this question")}">${out}</svg>`;
}

/* =====================================================================
   A PLANE TO DRAW ON: squares that are square, points that snap to the
   grid. o: win [x0, x1, y0, y1], xg, yg (a square), snap [sx, sy], lines
   [{ L or pts, c, dash }], pts [[x, y, label, colour]], xt, yt, xf, yf
   ===================================================================== */
const PLN = { ink:"#0f172a", axis:"#334155", grid:"#dbe3ee", num:"#64748b", teal:"#0d9488", blue:"#1d4ed8", orange:"#c2410c", purple:"#6d28d9", green:"#15803d", red:"#dc2626" };
function planeGeo(o){
  const [x0, x1, y0, y1] = o.win, xg = o.xg || 1, yg = o.yg || 1, s = o.sq || 24, sy = o.sqy || s, f = o.fs || 12, l = o.yt || x0 === 0 && !o.cross ? Math.max(24, 10 + 7.2 * Math.max(...[y0, y1].map(v => String(o.yf ? o.yf(v) : vs(v)).length))) : 10, t = o.yt ? 26 : 12, r = 16, b = o.xt ? 38 : y0 === 0 ? 22 : 10;
  const w = (x1 - x0) / xg * s, h = (y1 - y0) / yg * sy, X = x => l + (x - x0) / xg * s, Y = y => t + h - (y - y0) / yg * sy;
  return { l, t, w, h, X, Y, W:l + w + r, H:t + h + b, s, sy, f, xg, yg, un:(px, py) => [x0 + (px - l) / s * xg, y0 + (t + h - py) / sy * yg] };
}
function clipLine(L, win){
  const [x0, x1, y0, y1] = win; if(L.k) return L.k.v >= x0 && L.k.v <= x1 ? [[L.k.v, y0], [L.k.v, y1]] : null;
  const m = L.m.v, c = L.c.v, P = []; const add = (x, y) => { if(x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !P.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-6)) P.push([x, y]); };
  add(x0, m * x0 + c); add(x1, m * x1 + c); if(m){ add((y0 - c) / m, y0); add((y1 - c) / m, y1); } P.sort((a, b) => a[0] - b[0]); return P.length > 1 ? [P[0], P[P.length - 1]] : null;
}
function planeSVG(o, inner){
  const g = planeGeo(o), [x0, x1, y0, y1] = o.win, { X, Y } = g, p1 = v => v.toFixed(1), tx = (x, y, a, h, c, z, st) => `<text x="${p1(x)}" y="${p1(y)}" font-size="${z || g.f}" text-anchor="${a}" fill="${c || PLN.num}"${st || ""}>${h}</text>`;
  const oy = clamp(0, x0, x1), ox = clamp(0, y0, y1), nx = Math.round((x1 - x0) / g.xg), ny = Math.round((y1 - y0) / g.yg), xe = o.xe || 1, ye = o.ye || 1; let d = "", h = "";
  for(let i = 0; i <= nx; i++) d += `M${p1(X(x0 + i * g.xg))} ${p1(Y(y0))}V${p1(Y(y1))}`; for(let i = 0; i <= ny; i++) d += `M${p1(X(x0))} ${p1(Y(y0 + i * g.yg))}H${p1(X(x1))}`;
  h += `<rect x="${p1(X(x0))}" y="${p1(Y(y1))}" width="${p1(g.w)}" height="${p1(g.h)}" fill="#fff"/><path d="${d}" fill="none" stroke="${PLN.grid}" stroke-width="1"/>`;
  h += `<path d="M${p1(X(x0))} ${p1(Y(ox))}H${p1(X(x1) + 9)}M${p1(X(oy))} ${p1(Y(y0))}V${p1(Y(y1) - 9)}" fill="none" stroke="${PLN.axis}" stroke-width="1.7"/><path d="M${p1(X(x1) + 13)} ${p1(Y(ox))}l-7 -3.6v7.200zM${p1(X(oy))} ${p1(Y(y1) - 13)}l-3.6 7h7.200z" fill="${PLN.axis}"/>`;
  const xf = o.xf || (v => vs(v)), yf = o.yf || (v => vs(v)), both = x0 < 0 && y0 < 0;
  for(let i = 0; i <= nx; i++){ const v = r6(x0 + i * g.xg); if(i % xe || (v === 0 && (both || x0 < 0)) || both && i === 0) continue; h += tx(X(v), Y(ox) + g.f * 1.16, "middle", xf(v)); }
  for(let i = 0; i <= ny; i++){ const v = r6(y0 + i * g.yg); if(i % ye || (v === 0 && y0 < 0) || both && i === 0 || v === 0 && x0 === 0 && !o.xt && y0 === 0) continue; h += tx(X(oy) - 5, Y(v) + g.f * .35, "end", yf(v)); }
  if(o.xt) h += tx(X((x0 + x1) / 2), Y(y0) + g.f * 2.7, "middle", o.xt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(x1) + 7, Y(ox) - 7, "middle", "x", PLN.axis, g.f + 3, ' font-style="italic"');
  if(o.yt) h += tx(Math.max(2, X(x0) - g.l + 4), Y(y1) - 14, "start", o.yt, PLN.axis, g.f + .5, ' class="ui"'); else h += tx(X(oy) + 10, Y(y1) - 3, "middle", "y", PLN.axis, g.f + 3, ' font-style="italic"');
  (o.lines || []).forEach(z => { const P = z.pts || clipLine(z.L, o.win); if(!P) return; h += `<polyline points="${P.map(p => p1(X(p[0])) + "," + p1(Y(p[1]))).join(" ")}" fill="none" stroke="${z.c || PLN.teal}" stroke-width="${z.sw || 2.8}" stroke-linejoin="round" stroke-linecap="round"${z.dash ? ` stroke-dasharray="${z.dash}"` : ""}/>`;
    if(z.h){ const e = P[z.at || P.length - 1], q = z.dx == null ? 0 : z.dx, w = z.dy == null ? -8 : z.dy; h += `<text x="${p1(clamp(X(e[0]) + q, 14, g.W - 14))}" y="${p1(clamp(Y(e[1]) + w, 14, g.H - 8))}" font-size="${g.f + 3}" text-anchor="${z.a || "middle"}" class="halo" fill="${z.c || PLN.teal}">${z.h}</text>`; } });
  (o.pts || []).forEach(([x, y, lab, c, dx, dy]) => { h += `<circle cx="${p1(X(x))}" cy="${p1(Y(y))}" r="4.6" fill="${c || PLN.ink}" stroke="#fff" stroke-width="1.5"/>`; if(lab) h += `<text x="${p1(X(x) + (dx == null ? 9 : dx))}" y="${p1(Y(y) + (dy == null ? -7 : dy))}" font-size="${g.f + 3}" class="halo" text-anchor="${dx < 0 ? "end" : "start"}" fill="${c || PLN.ink}">${lab}</text>`; });
  return `<svg class="pcPic plnS ${o.cls || ""}" viewBox="0 0 ${p1(g.W)} ${p1(g.H)}" role="img" aria-label="${esc(o.aria || "A grid")}"${o.svgA || ""}>${h}${inner || ""}</svg>`;
}
/* =====================================================================
   READING WHAT IS TYPED — a number: spaces, a comma or a narrow space for
   thousands, an ≈ or = in front, $ or a unit are all fine; a gradient can
   be a fraction (−2/3), a mixed number or a decimal. An equation: any way
   round (y = 5 − 2x, x + y = 7), read by the tool's own reader.
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const VULG = { "½":[1, 2], "⅓":[1, 3], "⅔":[2, 3], "¼":[1, 4], "¾":[3, 4], "⅕":[1, 5], "⅖":[2, 5], "⅗":[3, 5], "⅘":[4, 5], "⅙":[1, 6], "⅚":[5, 6], "⅛":[1, 8], "⅜":[3, 8], "⅝":[5, 8], "⅞":[7, 8] };
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|%|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^(?:≈|=|about|[a-z]\s*=)\s*/i, "").replace(/^(-?)\s*\$\s*/, "$1");
  if(!s) return { err:"empty" };
  let unit = ""; const um = s.match(UNIT_RE); if(um && um[0] && /\d|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/.test(s.slice(0, -um[0].length))){ unit = um[0]; s = s.slice(0, -unit.length).trim(); }
  s = s.replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1").replace(/^\+\s*/, "").replace(/^-\s+/, "-");
  const vm = s.match(/^(-?\d*)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if(vm){ const [n, d] = VULG[vm[2]], w = vm[1] === "" || vm[1] === "-" ? 0 : Math.abs(parseInt(vm[1], 10)), sg = vm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; }
  const mm = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mm){ const w = Math.abs(parseInt(mm[1], 10)), n = +mm[2], d = +mm[3]; if(d){ const sg = mm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; } }
  const fm = s.match(/^(-?)\s*\(?\s*(-?\d+(?:\.\d+)?)\s*\)?\s*\/\s*\(?\s*(-?\d+(?:\.\d+)?)\s*\)?$/);
  if(fm){ const a = parseFloat(fm[2]) * (fm[1] ? -1 : 1), b = parseFloat(fm[3]); if(b) return { x:a / b, frac:true, fn:a, fd:b, dpW:9, str:s, unit }; return { err:"zero" }; }
  s = s.replace(/\s+/g, "");
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, −3, 2/3 or 0.5.", zero:"You can’t divide by 0.", vals:"Fill in every box first.", cf:"Choose for every one, then check.", eqn:"Type an equation." };
/* =====================================================================
   QUESTIONS — an item is { cat, eng, mq (one of the tool's questions, or
   null), start (the step the model opens on), stop (the last step before
   checking), only (the model's only steps), scn (changes to the picture
   until then), stepT (other words for a step until then), after (the
   model only comes after checking), view, q, pic, steps:[one] }.
   A step is
     num    one or more numbers to type (fields; tpl: @0@, @1@ … the boxes),
     eqn    an equation to type,
     mc     a choice (words, or small graphs),
     plot   points to click on a grid,
     cf     several things to sort, a button for each row.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, keys:o.keys || null, sig:o.sig || "", only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
    view:o.view || "", key:o.key || "", same:o.same == null ? !!(o.mq && o.pic) : !!o.same, after:!!o.after, sideBy:!!o.sideBy, paper:o.paper || null, calc:!!o.calc };
}
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
const early = level => LVN[level] <= 1;
/* a choice: the right one first, shuffled (keep: in the order given). A choice can be a small graph: { svg, name } */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const seen = new Set(), uniq = raw.filter(x => { const k = typeof x.h === "string" ? x.h : x.h.svg; if(seen.has(k)) return false; seen.add(k); return true; });
  const opts = o.keep ? uniq : shuffle(uniq), it = itemOf(o, stepOf(o.cat, "mc", { opts, why:o.why, gph:!!o.gph }));
  const longest = Math.max(...opts.map(x => typeof x.h === "string" ? plainT(x.h).length : 0));
  it.mcRow = !o.gph && !!o.row && longest <= 22; it.mcTwo = !!o.two; return it;
}
/* numbers to type. fields: { ans, unit, post, dp, tol, frac (a fraction is welcome), simp (in simplest form), int, slips:[{ x, msg }], nudges, w } */
const F = (ans, o) => Object.assign({ ans, slips:[], nudges:[] }, o || {});
const NUMQ = (o, fields, tpl) => { const it = itemOf(Object.assign({}, o), stepOf(o.cat, "num", { fields, tpl:tpl || "@0@", vals:fields.map(() => ""), why:o.why, unord:!!o.unord })); it.calc = o.calc !== false; return it; };
/* an equation to type. L: the line; slips: [[line, message]] */
const EQNQ = (o, L, slips) => itemOf(o, stepOf(o.cat, "eqn", { L, slips:slips || [], vals:[""], why:o.why, lab:o.lab || "" }));
/* points to click. plane: what planeSVG takes; n: how many; join: "line" | "path" | null; chk(points) → true or a message; ans: the points of a right answer; done: more to draw once it is checked */
const PLOTQ = (o, plane, n, chk, ans, more) => itemOf(o, stepOf(o.cat, "plot", Object.assign({ plane, n, chk, ans, pts:[], why:o.why }, more || {})));
/* several things to sort. labs: [key, words] for each button; rows: [words, right key] */
const SORTQ = (o, rows, labs) => itemOf(Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, nudge:o.nudge || "", why:o.why }));
/* one of the tool's makers with its settings changed for a moment */
function withSet(eng, set, f){ const S = ENG[eng].S, k = Object.assign({}, S.set); Object.assign(S.set, set); try{ return f(); } finally { Object.keys(S.set).forEach(x => delete S.set[x]); Object.assign(S.set, k); } }
/* try a maker of the tool until one of its questions is what this question needs */
function tryQ(make, ok, n){ for(let i = 0; i < (n || 600); i++){ let q = null; try{ q = make(); } catch(e){ q = null; } if(q && ok(q)) return q; } return null; }
/* a sentence with a number in it reads the same for one and for many */
const plur = (n, one, many) => `${vs(n)} ${Math.abs(n) === 1 ? one : many}`;
/* wrong numbers that are different from the right one and from each other */
const wrongs = (ans, list, n) => { const seen = [ans], out = []; list.forEach(([x, w]) => { if(out.length < (n || 3) && x != null && isFinite(x) && !seen.some(y => Math.abs(y - x) < 1e-9)){ seen.push(x); out.push([x, w]); } }); return out; };
const slipL = (ans, list) => wrongs(ans, list, 9).map(([x, msg]) => ({ x, msg }));
/* the steps the tool would show for a question: its own questions, choices and reasons can be asked here */
function toolSteps(eng, mq, set){
  const E0 = ENG[eng], S = E0.S, keep = {}, ks = Object.assign({}, S.set); Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  S.set.tab = mq.tab; Object.assign(S.set, SETQ, set || {}); S.q = mq; S.R = E0.derive(mq); Object.assign(S, TRANSIENT, { votes:{} });
  E0.buildSteps(); const st = E0.ST.slice(), R = S.R;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, ks); Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep); picDirty = true;
  return { st, R, get:id => st.find(s => s.id === id) };
}
/* one of the tool's own questions as a choice */
const noYes = h => String(h || "").replace(/^(Yes|Right)[:.]\s*(.)/, (m, a, c) => upX(c)).replace(/^<b>(Yes|Right)[:.]<\/b>\s*/, "");
function fromAsk(o, s){ const a = s.ask, ok = a.opts.find(x => String(x[0]) === String(a.ok)), rest = a.opts.filter(x => x !== ok); return MC(Object.assign({ q:a.q, opts:[ok].concat(rest).map(x => cap(x[1])), whys:[null].concat(rest.map(x => a.why ? a.why[x[0]] : null)), why:() => noYes(a.why && a.why[a.ok]) }, o)); }
/* =====================================================================
   WHAT THE PAPERS SHARE: equations as they are written and as they are
   read, fields and choices, and the words.
   ===================================================================== */
const FX = ENG.eq, { E_, Q_E, valE, letE, linE, solE, exH, exH0, eqH, eqH0, txE } = FX;
const COLR = { p:"#6d28d9", pF:"#ede9fe", ok:"#15803d", okF:"#dcfce7", bad:"#dc2626", badF:"#fee2e2", q:"#db2777", qF:"#fdf2f8", ink:"#0f172a", line:"#334155", soft:"#94a3b8", mut:"#475569" };
const upX = c => c.toUpperCase();
const f1n = v => v.toFixed(1), LVE = { sweet:"sweet", mild:"mild", medium:"med", spicy:"spicy" }, lowL = l => l === "sweet" || l === "mild", upTo = n => [...Array(n).keys()], half = p => Math.random() < (p == null ? .5 : p);
/* keep trying until it fits; null when nothing does */
const until = (f, ok, n) => { for(let i = 0; i < (n || 3000); i++){ const z = f(); if(z && (!ok || ok(z))) return z; } return null; };
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), absI = Math.abs;

/* ---------- writing it ---------- */
const nbH = t => `<span class="nb">${t}</span>`, VN = v => `<span class="nw eqn">${vN0(v)}</span>`, vN0 = v => { if(isInt(r6(v * 1000))) return vs(v, 3); const q = rat1(v); return `${v < 0 ? MINUS : ""}<span class="fr"><span class="fn">${absI(q.n)}</span><span class="fd">${q.d}</span></span>`; };
const rat1 = v => { for(let d = 1; d <= 60; d++){ const n = Math.round(v * d); if(near(v * d, n)) return { n, d }; } return { n:v, d:1 }; };
/* "3x + 2" and "3x + 2 = 14" for the page · with a number in place of the letter */
const EX = e => exH(e), EQ = s => { const p = String(s).split("="); return p.length > 1 ? eqH(p[0].trim(), p[1].trim()) : exH(s); }, PUT = (e, x) => exH(e, { x }), LX = c => `<span class="nw eqn"><i class="lv xL">${c || "x"}</i></span>`, XV = (v, c) => `<span class="nw eqn"><i class="lv xL">${c || "x"}</i> = ${vN0(v)}</span>`, QEQ = s => s.split("=").map(z => z.trim());
const GAPI = `<span class="gapB"></span>`, plainM = h => plainT(String(h).replace(/<span class="gapB"><\/span>/g, "☐").replace(/<span class="fd">/g, "/").replace(/<!--e-->/g, "")).replace(/\s/g, "");
/* a side with its number put in, worked out: 3 × 4 + 2 = 14 */
const WK = (e, x) => { const s = exH0(e, { x }), v = r6(valE(e, x)); return `<span class="nw eqn">${plainM(s) === plainM(vN0(v)) ? "" : `${s} = `}${vN0(v)}</span>`; };
const axb = (a, b, c) => { const A = a === 1 ? c : a === -1 ? `-${c}` : `${a}${c}`; return a === 0 ? String(b) : b === 0 ? A : `${A} ${b < 0 ? "-" : "+"} ${absI(b)}`; };
const MV = m => `<span class="pl">${m}</span>`;

/* ---------- fields and choices ---------- */
const rowPick = (lab, list, keep) => { const seen = new Set(), L = []; list.filter(Boolean).forEach(z => { const k = plainM(z[0]); if(!seen.has(k)){ seen.add(k); L.push(["abcdef"[L.length], z[0], z[1]]); } }); return { lab, opts:(keep ? keep.map(i => L[i]).filter(Boolean) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const rowYN = (lab, ok, why, Y, N) => ({ lab, opts:[["y", Y || "Yes"], ["n", N || "No"]], ans:ok ? "y" : "n", whys:{ y:why, n:why } });
const rowF = (lab, field, r) => Object.assign({ lab, field:Object.assign(field, { al:plainT(lab) }) }, r || {});
const optsD = (L, n) => { const seen = new Set(), out = []; L.filter(Boolean).forEach(z => { const k = typeof z[0] === "string" ? plainM(z[0]) : z[0].svg; if(seen.has(k) || out.length >= (n || 4)) return; seen.add(k); out.push(z); }); return { opts:out.map(z => z[0]), whys:out.map(z => z[1] || null) }; };
/* a choice: L = [[the right one], [wrong, why]…], n of them */
const CH = (o, L, n) => MC(Object.assign({}, o, optsD(L, n || 3)));
/* somebody says something that isn’t right. M[k](level) = { q, L:[[right reason], [wrong, why]…], w, pic, o } */
const misQ = (cat, M, L) => level => { const k = pick(L[level]), z = M[k](level); if(!z) return null; const t0 = plainT(`${z.pre || ""} ${z.ask || ""} ${z.q}`), who = pick(PEOPLE.filter(n => !t0.includes(n))), P0 = z.pre ? z.pre + " " : ""; return MC(Object.assign({ cat, key:"m" + k, q:z.lines ? `${P0}${who} writes this.${z.lines} ${z.q || "What went wrong?"}` : `${P0}${CLAIM(who, z.q)}${z.ask || "That isn’t right. What went wrong?"}`, pic:z.pic || "", why:() => z.w }, z.o || {}, optsD(z.L))); };
/* is it always true, sometimes true or never true? B = [[words, "a" | "s" | "n", why]…] */
const AS_N = [["a", "Always"], ["s", "Sometimes"], ["n", "Never"]];
const asnQ = (o, B, n) => { const G3 = ["a", "s", "n"].map(k => shuffle(B.filter(z => z[1] === k))), L = shuffle([G3[0][0], G3[1][0], G3[2][0]].concat(n > 3 ? [pick(G3.flatMap(g => g.slice(1)))] : [])); return SORTQ(Object.assign({ keep:true, sig:L.map(z => z[0]).join(), why:() => L.map((z, i) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${z[2]}</span>`).join(""), nudge:"Try some numbers of your own." }, o), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), o.labs || AS_N); };
/* a number, and what the usual slips are: [[value, message], …] */
const Fr_ = (ans, L, o) => F(ans, Object.assign({ al:"Your answer", neg:true, slips:slipL(ans, (L || []).filter(z => z && z[0] != null && isFinite(z[0]))) }, o || {}));
/* numbers that a student finds: they are tested together. chk(numbers) → true, a message, or { nudge } */
const MAKEQ = (o, fields, tpl, chk, sol) => { const it = NUMQ(o, fields, tpl); it.steps[0].chk = chk; it.steps[0].solV = sol || null; it.calc = false; return it; };
function markMake(it, s){
  const one = s.vals.map(raw => { if(empty(raw)) return { invalid:s.vals.length > 1 ? PARSE_MSG.vals : PARSE_MSG.empty }; const r = readNum(raw); if(r.err) return { invalid:s.vals.length > 1 ? "Type a number in every box." : PARSE_MSG.num }; return Object.assign({ raw }, r); }), bad = one.find(r => r.invalid); if(bad) return bad;
  const c = s.chk(one.map(r => r.x), one); return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : { ok:false, marks:one.map((r, i) => !!(c && c.marks && c.marks[i])), fix:`${c ? (c.say || c) + " " : ""}${s.why()}` };
}

/* ---------- the model: one of the tools’ own questions ---------- */
const VIEW = { ln:"What Is the Little Number Doing?", mo:"What Is It Made Of?", hl:"How Long Is the Edge?", il:"Index Laws with Numbers", pl:"The Powers Ladder" };
const TABI = { gap:1, same:1, pack:1, mine:1, word:1, rev:1, sort:2, turn:2, twins:2, tip:3, said:3, both:3, half:3, one:3, many:3, grow:4, oops:4, plan:4 };
const itQ = (q, o) => Object.assign({ eng:"it", view:VIEW.it, mq:Object.assign({ l:"sweet" }, q, { tab:TABI[q.kind] }) }, o || {});
/* one of the tool’s own questions at this level that suits this question */
const levR = (E0, tab, level, ok) => tryQ(() => E0.atLev(tab, LVE[level] || level, 1), q => { if(!ok) return true; return ok(q, E0.derive(q)); }, 900);

/* =====================================================================
   READING WHAT IS TYPED in the maths box: "3x+2", "(x+3)/2=5", "(1/2)x".
     readX(text)  → { e as typed, a, b (it is ax + b), L its letters } or { err }
     readQ(text)  → { l, r (as typed), A, B (each side, from readX), v what makes it true: a number, "all" or "none" } or { err }
     tidyS(e)     is there anything left to work out on that side?
   ===================================================================== */
const HOLE = "One of the boxes inside it is still empty.";
function readX(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const e = String(t).replace(/π|√|\^|±/g, "§"); if(/§/.test(e)) return { err:"That sign isn’t needed here." };
  const T = E_(e); if(T.err) return { err:T.err }; const L = [...letE(T)], p = linE(T); if(!p) return { err:"Check it: nothing can be divided by 0 or by a letter here." }; return { e, a:r10(p[0]), b:r10(p[1]), L };
}
function readQ(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const p = String(t).split("="); if(p.length < 2) return { err:"An equation needs an = sign." }; if(p.length > 2) return { err:"Use one = sign." }; if(!p[0].trim() || !p[1].trim()) return { err:"Something is missing on one side of the = sign." };
  const A = readX(p[0]), B = readX(p[1]); if(A.err) return A; if(B.err) return B; const a = A.a - B.a, b = B.b - A.b, v = near(a, 0) && absI(a) < 1e-9 ? absI(b) < 1e-9 ? "all" : "none" : r10(b / a); return { l:A.e, r:B.e, A, B, v, L:[...new Set([...A.L, ...B.L])] };
}
const sameSd = (p, q) => absI(p.a - q.a) < 1e-7 && absI(p.b - q.b) < 1e-7, sameEq = (P, Q) => sameSd(P.A, Q.A) && sameSd(P.B, Q.B) || sameSd(P.A, Q.B) && sameSd(P.B, Q.A);
/* the numbers written in it, in order of size */
const numsIn = t => (String(t).match(/\d+(?:\.\d+)?|\.\d+/g) || []).map(Number).sort((a, b) => a - b), hasNums = (t, L) => { const N = numsIn(t); return L.every(v => { const i = N.findIndex(n => near(n, v)); if(i < 0) return false; N.splice(i, 1); return true; }); };
function tidyS(e){
  const T = E_(e), lit = z => { z = z.t === "m" ? z.e : z; z = z.t === "b" ? z.e : z; z = z.t === "m" ? z.e : z; if(z.t === "n") return true; return z.t === "/" && unb(z.a).t === "n" && unb(z.b).t === "n" && !isInt(unb(z.a).v / unb(z.b).v); }, unb = z => z.t === "b" ? z.e : z;
  const xt = z => { z = unb(z); if(z.t === "m") z = unb(z.e); if(z.t === "x") return true; if(z.t === "*") return lit(z.a) && unb(z.b).t === "x" && !(unb(z.a).t === "n" && unb(z.a).v === 1) || lit(z.b) && unb(z.a).t === "x"; return z.t === "/" && unb(z.b).t === "n" && unb(z.b).v !== 1 && (unb(z.a).t === "x" || xt(z.a) && !redX(z)); }, redX = z => { const n = unb(z.a), k = n.t === "*" && unb(n.a).t === "n" ? unb(n.a).v : 1; return isInt(k / unb(z.b).v); };
  const sum = z => { z = unb(z); if(z.t !== "+") return lit(z) || xt(z); if(z.L.length > 2) return false; const n = z.L.filter(q => lit(q.e)).length, x = z.L.filter(q => xt(q.e)).length; return n <= 1 && x <= 1 && n + x === z.L.length; };
  if(sum(T)) return true; const z = T; if(z.t === "*") return lit(z.a) && sum(z.b) && unb(z.b).t === "+"; return z.t === "/" && unb(z.b).t === "n" && sum(z.a) && unb(z.a).t === "+";
}

/* ---------- pictures ---------- */
const chW = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .56 : /[.,:]/.test(c) ? .28 : c === " " || c === "\u202f" || c === "\u00a0" ? .28 : /[−+=<>×÷?$]/.test(c) ? .6 : /[iljt()f]/.test(c) ? .34 : /[mwMW°]/.test(c) ? .86 : .56), 0) * fs;
/* lines of working, the = signs under each other. L = [[left, right, move], …]; bad: the line that is wrong. cls "mini" on a card */
const LNS = (L, o) => { o = o || {}; return `<div class="lnS${o.cls ? " " + o.cls : ""}">${L.map((z, i) => { const c = o.on === i ? " on" : o.bad === i ? " bd" : "", n = o.num ? `<span class="lnN">${i + 1}</span>` : ""; return `${o.num ? n : ""}<span class="lL${c}">${exH0(z[0])}</span><span class="lE${c}">=</span><span class="lR${c}">${exH0(z[1])}</span>${z[2] ? `${o.num ? "<i></i>" : ""}<span class="lL pw">${MV(z[2])}</span><i></i><span class="lR pw">${MV(z[2])}</span>` : ""}`; }).join("")}</div>`; };
/* =====================================================================
   AN ANSWER THAT IS MADE
     bd many   choose every card that fits
     bd ord    put cards in order
     bd scale  make the moves on a pair of scales (p3_scales.js)
     bd bar    build a bar model from its boxes (p4_bars.js)
     mb        an equation or an expression typed in the maths box
     wk        lines of working, each in the maths box, the = signs under
               each other
   What is made is tested, never compared with ours. sol is one that works,
   shown when it is wrong or skipped.
   ===================================================================== */
const BDQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "bd", Object.assign({ why:o.why, say:"" }, z))), s = it.steps[0]; if(s.mode === "ord") s.seq = []; if(s.mode === "many") s.on = []; it.calc = false; it.sig = o.sig || (s.L ? s.L.map(x => plainM(x.h)).join() : s.mode); return it; };
const doneW = s => isDone(s) && !s.last;
function ordHTML(s){
  const done = isDone(s), seq = doneW(s) ? s.L.map((z, i) => i).sort((a, b) => s.L[a].v - s.L[b].v) : s.seq, E = s.ends || ["first", "last"], C = (i, k) => `<button type="button" class="oC${k != null ? " in" : ""}${done ? " right" : s.mk && k != null && s.mk[k] === false ? " wrong" : ""}" data-o="${i}"${done ? " disabled" : ""} aria-label="${esc(plainM(s.L[i].h))}${k != null ? `, number ${k + 1}. Click to take it back` : ""}">${s.L[i].h}</button>`;
  return `${done ? "" : `<div class="oT">${s.L.map((z, i) => seq.includes(i) ? `<span class="oC gone">${z.h}</span>` : C(i)).join("")}</div>`}<div class="oR dn">${s.L.map((z, k) => (k < seq.length ? C(seq[k], k) : `<span class="oE">${k === 0 ? E[0] : k === s.L.length - 1 ? E[1] : ""}</span>`)).join("")}</div>`;
}
const manyHTML = s => { const done = isDone(s); return `<div class="mnR" role="group" aria-label="Cards to choose from">${s.L.map((z, i) => { const on = doneW(s) ? !!z.ok : s.on.includes(i), c = done ? z.ok ? " right" : "" : on ? s.mk && s.mk[i] === false ? " on wrong" : " on" : ""; return `<button type="button" class="mnB${c}" data-mn="${i}" aria-pressed="${on}"${done ? " disabled" : ""}>${z.h}</button>`; }).join("")}</div>`; };
const bdHTML = (it, s) => { const d = isDone(s) ? " done" : ""; if(s.mode === "scale") return scHTML(it, s); if(s.mode === "tree") return trHTML(it, s); if(s.mode === "chart") return chHTML(it, s); return s.mode === "ord" ? `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>` : `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; };
function bindBd(it, s){
  if(s.mode === "scale") return bindSc(it, s); if(s.mode === "tree") return bindTr(it, s); if(s.mode === "chart") return bindCh(it, s);
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
}
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }); if(s.mode === "scale") return markSc(it, s); if(s.mode === "tree") return markTr(it, s); if(s.mode === "chart") return markCh(it, s);
  if(s.mode === "many"){ if(!s.on.length) return { invalid:"Choose every card that fits first." }; const ex = s.on.filter(i => !s.L[i].ok), ms = s.L.map((z, i) => i).filter(i => s.L[i].ok && !s.on.includes(i)); if(!ex.length && !ms.length) return { ok:true, marks:[true] };
    s.mk = {}; ex.forEach(i => { s.mk[i] = false; }); return bad(ex.length ? s.L[ex[0]].why : `Everything you chose fits, but ${ms.length === 1 ? "one more does" : `${wordN(ms.length)} more do`} as well.`); }
  if(s.seq.length < s.L.length) return { invalid:`Click every line, the ${(s.ends || ["first"])[0]} one first.` }; const sq = s.seq.map(i => s.L[i]), k = sq.findIndex((z, i) => i && sq[i - 1].v > z.v + 1e-9); if(k < 0) return { ok:true, marks:[true] };
  s.mk = sq.map((z, i) => !(i === k || i === k - 1)); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : "");
}

/* ---------- the maths box: one or more answers. s.F = [{ al, letters, noEq, root, pow, or, also, keys, rd (how it is read), hint }], tpl "@0@" where they go, chk([what was read]) → true, a message, { nudge } or { invalid }, sol: a right answer, as text ---------- */
const MBQ = (o, F0, tpl, chk, z) => { const it = itemOf(o, stepOf(o.cat, "mb", Object.assign({ F:F0, tpl:tpl || "@0@", rows:F0.map(() => null), txt:F0.map(() => ""), chk, why:o.why }, z || {}))); it.calc = !!(z && z.calc); it.sig = o.sig || ""; return it; };
const keysOf = f => f.keys || [f.letters || "x", "(", ")", "/", "+", "−"].flatMap(c => c.length > 1 ? [...c] : [c]).concat(f.noEq ? [] : ["="]).concat(f.more || []);
const BADK = f => c => { const L = [...(f.letters || "x")]; setPrompt(f.or ? `Use ${LX(L[0])}, numbers and √ here. Between two answers, type <b>or</b>.` : f.letters === "" ? "A number goes in this box." : /[a-z]/i.test(c) ? `Use ${L.length > 1 ? `${L.slice(0, -1).map(LX).join(", ")} and ${LX(L[L.length - 1])}` : `${LX(L[0])} for the letter`} here.` : c === "=" ? "No = sign goes in this one." : "That sign isn’t needed here.", "warn"); };
function mbHTML(it, s){
  const lock = isDone(s), box = i => { const f = s.F[i]; return MMT_MATHBOX.html({ al:f.al, lock, cls:`big${f.sm ? " sm" : ""}${s.marks && s.marks[i] != null ? s.marks[i] ? " right" : " wrong" : ""}` }, i); };
  return s.tpl.split("|").map(L => `<div class="eqLine mbLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (lock ? "" : MMT_MATHBOX.keys(keysOf(s.F[0])) + `<div class="typeHint">${s.F[0].hint || `Type it, or use the keys. ${NW("/")} makes a fraction.`}</div>`);
}
function bindMb(it, s){
  const card = $("qCard"), done = isDone(s); MMT_MATHBOX.wire(card);
  if(s.t === "wk") return bindWk(it, s);
  if(s.t !== "mb") return;
  card.querySelectorAll("input[data-mb]").forEach(inp => { const i = +inp.dataset.mb, f = s.F[i], sol = doneW(s) && s.sol; MMT_MATHBOX(inp, { row:sol ? null : s.rows[i], letters:f.letters || "x", noEq:!!f.noEq, root:!!f.root, pow:!!f.pow, or:!!f.or, also:f.also || "", change:(R, t) => { s.rows[i] = R; s.txt[i] = t; }, bad:BADK(f), enter:() => { if(isDone(s)) return next(); const j = s.txt.findIndex((t, k) => k > i && empty(t)); if(j > 0){ card.querySelector(`input[data-mb="${j}"]`).focus(); return; } check(); } });
    if(sol){ const a = MMT_MATHBOX.of(inp); a.E.R = MMT_MATHBOX.row([].concat(s.sol)[i], { letters:f.letters || "x", root:!!f.root, pow:!!f.pow, or:!!f.or, also:f.also || "" }); a.draw(); } });
}
function markMb(it, s){
  if(s.txt.some(empty)) return { invalid:s.F.length > 1 ? PARSE_MSG.vals : s.F[0].ask ? s.F[0].ask : s.F[0].noEq ? "Type your expression first." : "Type your equation first." };
  const V = s.txt.map((t, i) => s.F[i].rd ? s.F[i].rd(t) : s.F[i].noEq ? readX(t) : readQ(t)), e = V.find(v => v.err); if(e) return { invalid:e.err };
  const c = s.chk(V, s.txt); if(c === true) return { ok:true, marks:s.F.map(() => true) }; if(c && c.invalid) return c; if(c && c.nudge) return c; return { ok:false, marks:c && c.marks || s.F.map(() => false), fix:`${c && c.marks ? c.say + " " : c ? c + " " : ""}${s.why()}` };
}

/* ---------- lines of working. s.eq the equation, s.v what x is, s.min how many lines at least, s.best = [[left, right, move], …] one way to do it, s.slip(before, typed) a reason for a line that isn’t true. s.lt the letter (x), s.own1([what was read, as typed]) when the first line is theirs to write as well: true, a message or { nudge }, s.top what stands over the lines then ---------- */
const WKQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "wk", Object.assign({ why:o.why, L:[[null, null, "", ""]], mkL:null }, z))); it.calc = false; it.sig = o.sig || z.eq; return it; };
const wkRead = s => s.L.map(z => empty(z[2]) && empty(z[3]) ? null : empty(z[2]) || empty(z[3]) ? { err:"One side of it is empty." } : readQ(`${z[2]}=${z[3]}`));
const X_IS = q => { const one = (p, r) => p.L.length === 1 && near(p.a, 1) && near(p.b, 0) && !r.L.length, a = one(q.A, q.B) ? [q.l, q.r, q.B.b] : one(q.B, q.A) ? [q.r, q.l, q.A.b] : null; return a && /^\(*[a-z]\)*$/.test(a[0].replace(/\s/g, "")) ? { v:a[2], t:a[1] } : null; };
function wkHTML(it, s){
  const lock = isDone(s), [l, r] = QEQ(s.eq), sol = doneW(s); let h = `<div class="wkQ${lock ? " done" : ""}" id="wkQ">`; if(!s.own1 || sol) h += `<span class="wL${s.own1 ? " ok" : ""}">${exH0(l)}</span><span class="wE">=</span><span class="wR">${exH0(r)}</span><i></i>`;
  if(sol) h += s.best.map((z, i) => `<span class="wL pw">${MV(z[2])}</span><i></i><span class="wR pw">${MV(z[2])}</span><i></i><span class="wL ok">${exH0(z[0])}</span><span class="wE ok">=</span><span class="wR ok">${exH0(z[1])}</span><i></i>`).join("");
  else h += s.L.map((z, i) => { const m = s.mkL ? s.mkL[i] === true ? " right" : s.mkL[i] === false ? " wrong" : "" : lock ? " right" : ""; if(lock && empty(z[2]) && empty(z[3])) return ""; return `<span class="wL">${MMT_MATHBOX.html({ al:`Line ${i + 1}, left side`, lock, cls:"wkB" + m }, i * 2)}</span><span class="wE">=</span><span class="wR">${MMT_MATHBOX.html({ al:`Line ${i + 1}, right side`, lock, cls:"wkB" + m }, i * 2 + 1)}</span><span class="wX">${m === " wrong" ? "✗" : m === " right" ? "✓" : ""}</span>`; }).join("");
  h += `</div>`; return h + (lock ? "" : `<div class="wkF"><button type="button" class="plotX" id="wkAdd"${s.L.length >= 7 ? " disabled" : ""}>+ Another line</button></div>${MMT_MATHBOX.keys([s.lt || "x", "(", ")", "/", "+", "−", "="])}<div class="typeHint">${s.own1 ? "The equation first, then a line for each move. " : ""}Enter goes to the next side, then to a new line. ${NW("/")} makes a fraction.</div>`);
}
function bindWk(it, s){
  const card = $("qCard"), at = (i, sd) => card.querySelector(`input[data-mb="${i * 2 + sd}"]`), again = (i, sd) => { paint(); const e = at(i, sd); if(e) e.focus({ preventScroll:true }); };
  const more = () => { if(s.L.length < 7){ s.L.push([null, null, "", ""]); again(s.L.length - 1, 0); } }, gone = i => { if(s.L.length > 1 && empty(s.L[i][2]) && empty(s.L[i][3])){ s.L.splice(i, 1); s.mkL = null; again(Math.max(0, i - 1), 1); } };
  card.querySelectorAll("input[data-mb]").forEach(inp => {
    const n = +inp.dataset.mb, i = n >> 1, sd = n & 1; if(!s.L[i]) return;
    MMT_MATHBOX(inp, { row:s.L[i][sd], letters:s.lt || "x", bad:BADK({ letters:s.lt || "x" }), change:(R, t) => { s.L[i][sd] = R; s.L[i][2 + sd] = t; if(s.mkL && s.mkL[i] != null){ s.mkL[i] = null; const w = inp.closest(".wL, .wR"), row = [at(i, 0), at(i, 1)]; row.forEach(e => e && e.closest(".mbx").classList.remove("right", "wrong")); const x = card.querySelectorAll(".wX")[i]; if(x) x.textContent = ""; void w; } },
      eq:() => { if(!sd) at(i, 1).focus({ preventScroll:true }); }, gone:() => { if(sd) at(i, 0).focus({ preventScroll:true }); else gone(i); },
      leave:k => { const go = (j, q) => { const e = at(j, q); if(e) e.focus({ preventScroll:true }); }; if(k === "ArrowRight" && !sd) go(i, 1); else if(k === "ArrowLeft" && sd) go(i, 0); else if(k === "ArrowDown") go(i + 1, sd); else if(k === "ArrowUp" && i) go(i - 1, sd); },
      enter:() => { if(isDone(s)) return next(); if(empty(s.L[i][3]) && !sd){ at(i, 1).focus({ preventScroll:true }); return; } if(empty(s.L[i][2])){ at(i, 0).focus({ preventScroll:true }); return; } const q = wkRead(s)[i]; if(q && !q.err && X_IS(q) || empty(s.L[i][3])) return check(); if(i + 1 < s.L.length){ at(i + 1, 0).focus({ preventScroll:true }); return; } more(); } });
  });
  const b = $("wkAdd"); if(b){ b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", more); }
}
/* every line has to be true for the number that works, and the last one has to say what x is */
function markWk(it, s){
  const V = wkRead(s), n = V.map((q, i) => q ? i : -1).filter(i => i >= 0); if(!n.length) return { invalid:s.own1 ? "Write the equation first." : "Write your first line of working." }; const e = n.find(i => V[i].err); if(e != null) return { invalid:`Line ${e + 1}: ${V[e].err === "empty" ? "it is empty." : lc(V[e].err)}` };
  const v = s.v, U = n.map(i => V[i]), tr = U.map(q => q.L.length > 0 && q.v !== "all" && q.v !== "none" && near(q.v, v)), bad = tr.indexOf(false), last = X_IS(U[U.length - 1]); s.mkL = s.L.map((z, i) => { const k = n.indexOf(i); return k < 0 ? null : k < (bad < 0 ? 99 : bad) ? true : k === bad ? false : null; });
  const no = m => { s.L = s.L.filter((z, i) => n.includes(i)); s.mkL = tr.map((t, k) => bad < 0 ? true : k < bad ? true : k === bad ? false : null); return { ok:false, fix:`${m} ${(s.whyW || s.why)()}` }; };
  /* the first line is the equation of the story */
  if(s.own1){ const c = s.own1(U[0], `${s.L[n[0]][2]}=${s.L[n[0]][3]}`); if(c !== true){ s.mkL = null; if(c && (c.nudge || c.invalid)) return c; s.mkL = s.L.map((z, i) => i === n[0] ? false : null); s.L = s.L.filter((z, i) => n.includes(i)); s.mkL = s.L.map((z, i) => i ? null : false); return { ok:false, fix:`${c ? c + " " : ""}${(s.whyW || s.why)()}` }; } }
  if(bad >= 0){ const q = U[bad], before = bad ? U[bad - 1] : readQ(s.eq.replace(/ /g, "")); if(q.v === "all"){ s.mkL = null; return { nudge:`Line ${bad + 1} is true for every number, so it doesn’t say what ${LX(s.lt)} is. What did you do to both sides?` }; }
    /* right at the end, with a slip on the way: look again, for nothing */
    if(last && near(last.v, v) && !s.oops){ s.oops = true; s.mkL = null; return { nudge:`${XV(v, s.lt)} is right. But look again at line ${bad + 1}: is it true when you put ${VN(v)} in?` }; }
    return no(`${(s.slip && s.slip(before, q)) || bad ? `Line ${bad + 1} isn’t true when ${XV(v, s.lt)}, but the line before it is.` : `Line 1 isn’t true when ${XV(v, s.lt)}, but the equation is.`}`); }
  const tidy = U.findIndex(q => !tidyS(q.l) || !tidyS(q.r)), end = U[U.length - 1]; if(!last) { s.mkL = null; return { nudge:tidy >= 0 && tidy === U.length - 1 ? `Line ${n[tidy] + 1} is true. Now work out each side, and write the next line.` : `${U.length === 1 ? "That line is" : "Every line is"} true. Keep going until ${LX(s.lt)} is by itself on one side.` }; }
  if(!tidyS(last.t)){ s.mkL = null; return { nudge:`That is right. Now work out ${EX(last.t)}, and write what ${LX(s.lt)} is.` }; }
  /* the equation copied out again isn’t a move */
  const [gl, gr] = QEQ(s.eq).map(z => z.replace(/[ *]/g, "")), same = q => { const a = q.l.replace(/[ *]/g, ""), b = q.r.replace(/[ *]/g, ""); return a === gl && b === gr || a === gr && b === gl; };
  if(U.filter((q, i) => s.own1 ? i > 0 && !(q.l === U[0].l && q.r === U[0].r) : !same(q)).length < s.min){ s.mkL = null; return { nudge:`${XV(v, s.lt)} is right. Write the ${s.min > 2 ? "lines" : "line"} before it as well, so that your working shows every move.` }; }
  s.L = s.L.filter((z, i) => n.includes(i)); s.mkL = tr.slice(); void end; return { ok:true, marks:null };
}

/* a form. rows: { lab, opts:[[key, words or { svg, name }]], ans, whys:{ key: why not } } or { lab, field:F(…), pre:(picks) => what stands before the box, post } ; also:(picks, i) → a message when the parts don't agree */
const FORMQ = (o, rows) => { const it = itemOf(o, stepOf(o.cat, "form", { rows, fields:rows.map(r => r.field || null), picks:{}, vals:rows.map(() => ""), why:o.why, tip:o.tip || "" })); it.calc = !!o.calc; return it; };
const optW = z => typeof z[1] === "string" ? z[1] : z[1].svg;
function formHTML(it, s){
  const lock = isDone(s);
  /* numbers with short names stand side by side */
  const short = r => !!(r && r.field) && !r.full && plainT(r.lab).length <= 14, run = i => short(s.rows[i]) && (short(s.rows[i - 1]) || short(s.rows[i + 1]));
  return `<div class="fmQ">${s.rows.map((r, i) => {
    const m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    if(r.field){ const f = r.field, v = s.vals[i] == null ? "" : esc(s.vals[i]); return `${run(i) && !(i && run(i - 1)) ? '<div class="fmG">' : ""}<div class="fmR num"><span class="fmL">${r.lab}</span><span class="fmN eqLine"><span class="fmP" data-pre="${i}">${r.pre ? r.pre(s.picks) : ""}</span><input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${esc(f.al || plainT(r.lab))}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}</span></div>${run(i) && !run(i + 1) ? "</div>" : ""}`; }
    const gph = r.opts.some(z => typeof z[1] !== "string"), long = !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > (r.opts.length > 2 ? 15 : 26);
    return `<div class="fmR${gph ? " gph" : long ? " long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""}" role="group" aria-label="${esc(plainT(r.lab))}"><span class="fmL">${r.lab}</span><span class="fmB" style="--n:${r.opts.length}">${r.opts.map(z => { const on = s.picks[i] === z[0], k = lock && r.ans === z[0] ? " right" : on ? m : ""; return `<button class="cfB${on ? " on" : ""}${k}" type="button" data-cf="${i}|${z[0]}" aria-pressed="${on}"${lock ? " disabled" : ""}${gph ? ` aria-label="${esc(z[1].name || "A graph")}"` : ""}>${typeof z[1] === "string" ? `<span>${NB(z[1])}</span>` : z[1].svg}</button>`; }).join("")}</span></div>`; }).join("")}${s.tip && !lock ? `<div class="typeHint">${s.tip}</div>` : ""}</div>`;
}
function markForm(it, s){
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markNum(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* =====================================================================
   POWERS, as they are written and as they are read. A base is purple and
   an index is orange, everywhere.
     Hq("2^3 × 5")     the words on a page (the tools' own writer)
     rdT(text)         → { v what it is worth, T [[base, index]…] as typed }
                         for 2^3×3^2×5, or { err }
     IXB(o)            a maths box for powers and × only
   ===================================================================== */
const PXE = LND || MOF || HLD || ILD, { pwV, timesS, nS } = PXE, Hq = s => PXE.H(s), pwQ = (b, n) => Hq(`${b}^{${n}}`), xs = L => Hq(L.map(nS).join(" × ")), SG = s => `<span class="nw">${s}</span>`;
const pF = n => { const L = []; let m = n; for(let d = 2; d * d <= m; d++) while(m % d === 0){ L.push(d); m /= d; } if(m > 1) L.push(m); return L; }, isPr = n => n > 1 && pF(n).length === 1, xpo = n => { const O = []; pF(n).forEach(p => { const z = O[O.length - 1]; if(z && z[0] === p) z[1]++; else O.push([p, 1]); }); return O; };
const sumL = L => L.reduce((a, v) => a + v, 0), prdL = L => L.reduce((a, v) => a * v, 1), facsQ = n => { const L = []; for(let a = 1; a <= n; a++) if(n % a === 0) L.push(a); return L; }, prsQ = n => { const L = []; for(let a = 2; a * a <= n; a++) if(n % a === 0) L.push([a, n / a]); return L; }, digS = n => sumL([...String(n)].map(Number));
/* 72 → "2^3 × 3^2", and the same for the page */
const ixS = E => E.map(([p, e]) => e === 1 ? nS(p) : `${nS(p)}^${e > 9 ? `{${e}}` : e}`).join(" × "), IXH = n => Hq(ixS(typeof n === "number" ? xpo(n) : n)), IXT = n => xpo(n).map(([p, e]) => e === 1 ? String(p) : `${p}^(${e})`).join("×");
const NTH = ["", "", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times", "nine times", "ten times"], tmsW = n => NTH[n] || `${n} times`, manyOf = (n, b) => n === 1 ? `one ${b}` : `${wordN(n)} ${b}s`, unitP = (b, n) => n === 1 ? nS(b) : `${nS(b)}^{${n}}`, whV = (b, n) => n > 6 ? `${Array(n).fill(0).map((z, i) => `<span class="nw eqn">${nS(b)}${i < n - 1 ? " ×" : ` = ${nS(pwV(b, n))}`}</span>`).join(" ")}` : `${Hq(timesS(b, n))} = ${nS(pwV(b, n))}`; /* a long one may break after a × */
/* the usual slips for b^n */
const slipP = (b, n) => { const v = pwV(b, n); return [[b * n, `That is ${b} × ${n}. But ${pwQ(b, n)} is ${manyOf(n, b)} <b>multiplied</b>: ${Hq(timesS(b, Math.min(n, 6)))}${n > 6 ? " and so on" : ""}.`], [b + n, `That is ${b} + ${n}. But ${pwQ(b, n)} is ${manyOf(n, b)} multiplied.`], n > 1 ? [v / b, `That is ${pwQ(b, n - 1)}. There is one more ${b} to multiply by.`] : null, [v * b, `That is ${pwQ(b, n + 1)}, one ${b} too many.`], b !== n ? [pwV(n, b), `That is ${pwQ(n, b)}. In ${pwQ(b, n)}, the ${b} is the number that is multiplied.`] : null].filter(z => z && z[0] !== v && isInt(z[0]) && Math.abs(z[0]) < 1e12); };
/* what the student typed: powers of whole numbers, multiplied */
function rdT(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const S = String(t).replace(/[×·*]/g, "*").replace(/\s+/g, ""); if(/[+\-−=÷/.]/.test(S)) return { err:`Use numbers, × and powers only, such as ${Hq("7^2 × 11")}.` };
  const P = S.split("*"); if(P.some(z => !z)) return { err:"Something is missing next to a ×." }; const T = P.map(z => { const m = /^\(?(\d+)\)?(?:\^\(?(\d+)\)?)?$/.exec(z); return m ? [+m[1], m[2] == null ? 1 : +m[2]] : null; });
  if(T.some(z => !z)) return { err:"I can’t read that. Check the powers and the × signs." }; const v = prdL(T.map(([b, n]) => pwV(b, n))); return { v, T, own:P.length };
}
const IXB = o => Object.assign({ al:"In index form", letters:"", pow:true, also:"×", noEq:true, rd:rdT, keys:["^", "²", "×"], ask:"Type your answer first.", hint:"Type it, or use the keys. <b>^</b> goes up to the index, and → comes back down." }, o || {});
/* is it the product of its prime factors, in index form? */
const ixOK = N => ([A]) => {
  const { v, T } = A, W = nS(N); if(T.length === 1 && T[0][1] === 1 && v === N) return { nudge:`That is ${W} itself. Write it with prime numbers multiplied.` };
  const bad = T.find(([b]) => b > 1 && !isPr(b)); if(T.some(([b]) => b === 1)) return v === N ? { nudge:"Leave the 1 out. It isn’t prime, and it changes nothing." } : "1 isn’t a prime number, so it isn’t in the answer.";
  if(v !== N) return `That is worth ${nS(v)}, not ${W}.`; if(bad) return `${nS(bad[0])} isn’t prime: ${nS(bad[0])} = ${xs(pF(bad[0]))}.`;
  const B = T.map(z => z[0]); if(new Set(B).size < B.length) return { nudge:`That is ${W}. Now write each prime number once, with an index.` }; return true;
};
const lnM = (q, o) => Object.assign({ eng:"ln", view:VIEW.ln, mq:Object.assign({ l:"sweet" }, q) }, o || {}), moM = (q, o) => Object.assign({ eng:"mo", view:VIEW.mo, mq:Object.assign({ l:"sweet" }, q) }, o || {});
/* a power with a box for the base and a box for the index */
const PWBOX = (i, j) => `<span class="pwB">@${i}@<sup>@${j}@</sup></span>`;
/* numbers as cards */
const kLn = (i, t) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${t}</span>`;
/* =====================================================================
   INDEX LAWS WITH NUMBERS (il) — a power is a row of equal numbers, and
   every law is something that happens to the row. From Index Laws with
   Numbers and The Powers Ladder with Numbers. NESA dot points 13, 15 and
   16. No letters at any level.
   ===================================================================== */
const ilM = (q, o) => Object.assign({ eng:"il", view:VIEW.il, mq:Object.assign({ l:"sweet" }, q) }, o || {}), ilA = (q, o) => ilM(q, Object.assign({ view:`${VIEW.il} Another one`, stop:"last" }, o || {}));
const plM = (q, o) => Object.assign({ eng:"pl", view:VIEW.pl, mq:Object.assign({ l:"sweet" }, q) }, o || {}), plA = (q, o) => plM(q, Object.assign({ view:`${VIEW.pl} Another one`, stop:"last" }, o || {}));
/* a single power to write: a box for the base, a box for the index. S: the usual wrong indices, and B the usual wrong bases */
const POWB = (b, n, S, B) => [Fr_(b, B || [], { al:"The base", w:"sm" }), Fr_(n, S, { al:"The index", w:"sm" })], ONEI = (b, n, S) => [[Fr_(n, S, { al:"The index", w:"sm" })], `<span class="pwB"><span class="pB ansW">${b}</span><sup>@0@</sup></span>`];
const U = (b, n) => unitP(b, n), WNT = "thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" "), tsN = (n, b) => n === 1 ? `one ${b}` : `${n > 12 && n < 21 ? WNT[n - 13] : wordN(n)} ${b}s`, isPP = v => { for(let n = 2; n < 40; n++){ const r = Math.round(Math.pow(v, 1 / n)); for(const z of [r - 1, r, r + 1]) if(z > 1 && pwV(z, n) === v) return true; } return false; };
const MUL_ = { sweet:[[2, 3, 4], [2, 2, 3], [2, 3, 2], [3, 2, 2], [3, 2, 3], [5, 2, 2], [10, 2, 3], [2, 2, 4], [10, 3, 4]], mild:[[2, 4, 1], [3, 1, 3], [5, 2, 4], [7, 3, 5], [10, 4, 5], [2, 6, 5], [3, 5, 4], [6, 1, 4]] };
const DIV_ = { sweet:[[2, 5, 2], [2, 6, 2], [3, 5, 2], [2, 5, 3], [5, 4, 2], [10, 5, 2], [3, 4, 2]], mild:[[2, 8, 2], [3, 6, 2], [5, 6, 3], [7, 8, 4], [10, 9, 3], [2, 7, 1], [6, 9, 3]] };
const PWP_ = { sweet:[[2, 3, 2], [2, 2, 3], [3, 2, 3], [10, 2, 3], [2, 4, 2], [5, 3, 2], [3, 3, 2]], mild:[[2, 5, 3], [3, 4, 2], [5, 2, 4], [7, 3, 4], [10, 4, 3], [6, 5, 2], [2, 3, 6]] };

/* write it as a single power. 4^3 for 2^6 is worth the same, so it is a nudge and not a mistake. Each box is marked */
const POWQ = (o, b, t, S, B) => MAKEQ(o, POWB(b, t, [], []), PWBOX(0, 1), ([x, y]) => { if(x === b && y === t) return true; if(isInt(x) && isInt(y) && x > 0 && y >= 0 && pwV(x, y) === pwV(b, t)) return { nudge:`That is worth the same. Now write it with ${b} as the base.` }; const f = (L, v) => (L.find(z => near(z[0], v)) || [])[1]; return { marks:[x === b, y === t], say:x !== b && f(B || [], x) || y !== t && f(S || [], y) || (x !== b ? `The base stays the same: it is ${b}.` : "Count them again.") }; }, [b, t]);

/* ---------- work out both sides ---------- */
function ilSides(level){
  const dv = level === "mild" && half(.6); if(dv){ const [b, n, d] = pick([[2, 5, 2], [2, 6, 3], [3, 4, 2], [5, 3, 1], [10, 5, 2], [2, 6, 2], [3, 4, 1]]), x = pwV(b, n), y = pwV(b, d), v = x / y; return FORMQ(ilM({ tab:2, k:"dv", b, n, d }, { cat:"il-both", key:"sides", start:"call", stop:"call", land:"lf", q:`${Hq(`${b}^${n}`)} is ${nS(x)}${d > 1 ? `, and ${Hq(U(b, d))} is ${nS(y)}` : ""}. Work out both sides.`, sig:"s" + b + n + d, why:() => `Both are ${nS(v)}. ${cap(tsN(d, b))} on top and ${tsN(d, b)} underneath make ${d === 1 ? "a pair that is" : "pairs that are"} 1, and ${tsN(n - d, b)} ${n - d === 1 ? "is" : "are"} left.` }), [rowF(`${Hq(`${b}^${n} ÷ ${U(b, d)} = ${nS(x)} ÷ ${nS(y)}`)} =`, Fr_(v, [[x - y, "Divide. Don’t subtract."], [v * b, "Divide again."]])), rowF(`${Hq(U(b, n - d))} =`, Fr_(v, [[b * (n - d), `That is ${b} × ${n - d}. Here ${tsN(n - d, b)} are multiplied.`]]))]); }
  const [b, n, m] = pick(level === "sweet" ? [[2, 2, 3], [2, 3, 2], [3, 1, 2], [2, 2, 2], [3, 2, 2], [10, 1, 2], [5, 1, 2]] : [[2, 4, 2], [2, 3, 4], [3, 2, 3], [5, 2, 1], [10, 2, 3], [2, 5, 2]]), x = pwV(b, n), y = pwV(b, m), v = x * y;
  return FORMQ(ilM({ tab:1, k:"mu", b, n:[n, m] }, { cat:"il-both", key:"sides", start:"call", stop:"call", land:"nm", q:`${[[n, x], [m, y]].filter((z, i, A) => z[0] > 1 && (!i || A[0][0] !== z[0])).map(z => `${Hq(U(b, z[0]))} is ${nS(z[1])}`).join(", and ")}. Work out both sides.`, sig:"s" + b + n + "x" + m, why:() => `Both are ${nS(v)}. ${cap(tsN(n, b))} and ${tsN(m, b)} make ${tsN(n + m, b)}, multiplied.` }), [rowF(`${Hq(`${U(b, n)} × ${U(b, m)} = ${nS(x)} × ${nS(y)}`)} =`, Fr_(v, [[x + y, "Multiply. Don’t add."]])), rowF(`${Hq(U(b, n + m))} =`, Fr_(v, [[b * (n + m), `That is ${b} × ${n + m}. Here ${tsN(n + m, b)} are multiplied.`], [v / b, `One more ${b}: ${Hq(`${nS(v / b)} × ${b}`)}.`], [v * b, `One ${b} too many.`]]))]);
}
/* why does it work? */
function ilSay(level){
  const [b, n, m] = pick([[2, 3, 4], [5, 2, 3], [3, 2, 4], [10, 3, 2], [7, 4, 2]]), t = n + m; return CH(ilA({ tab:1, k:"mu", b:b === 2 ? 3 : 2, n:[2, 3] }, { cat:"il-mul", key:"say", start:"tl", land:"ru", q:`${Hq(`${b}^${n} × ${b}^${m} = ${b}^${t}`)}. Why?`, sig:"w" + b + n + m, why:() => `Write it in full: ${xs(Array(n).fill(b))} and then ${xs(Array(m).fill(b))}. That is ${tsN(t, b)}, multiplied.` }), [[`${cap(tsN(n, b))} and ${tsN(m, b)} are ${tsN(t, b)}, all multiplied`], [`${nS(pwV(b, n))} + ${nS(pwV(b, m))} is ${pwQ(b, t)}`, `${nS(pwV(b, n))} + ${nS(pwV(b, m))} is ${nS(pwV(b, n) + pwV(b, m))}. The powers are multiplied, not added.`], [`The two bases make one larger base`, `The base stayed the same: it is still ${b}.`]]);
}

/* ---------- multiply, divide, a power of a power ---------- */
function ilMul(level){
  if(level === "mild" && half(.45)){ const [b, L] = pick([[2, [2, 3, 2]], [3, [2, 1, 2]], [10, [2, 1, 3]], [5, [1, 2, 1]], [2, [3, 1, 4]], [7, [2, 2, 3]]]), t = sumL(L); return POWQ(ilA({ tab:1, k:"mu", b:b === 2 ? 3 : 2, n:[2, 3], l:"mild" }, { cat:"il-mul", key:"mul", start:"tl", land:"nm", calc:false, q:`Write ${Hq(L.map(n => U(b, n)).join(" × "))} as a single power.`, sig:"m" + b + L, why:() => `Count the ${b}s: ${L.map(n => n).join(" + ")} = ${t}${L.includes(1) ? `. A ${b} by itself is one ${b}` : ""}. So it is ${pwQ(b, t)}.` }), b, t, [[prdL(L), "Those indices were multiplied. Count how many are in the row."], [sumL(L.filter(n => n > 1)), `The ${b} with no index counts as well: it is one ${b}.`]], [[pwV(b, 3), "The base stays the same."]]); }
  const [b, n, m] = pick(MUL_[level]), t = n + m; return POWQ(ilM({ tab:1, k:"mu", b, n:[n, m], l:level === "mild" ? "mild" : "sweet" }, Object.assign({ cat:"il-mul", key:"mul", start:"call", stop:"call", land:"nm", calc:false, q:`Write ${Hq(`${U(b, n)} × ${U(b, m)}`)} as a single power.`, sig:"m" + b + n + "." + m, why:() => `${cap(tsN(n, b))} and ${tsN(m, b)} make ${tsN(t, b)}, all multiplied: ${pwQ(b, t)}. Add the indices, and keep the base.` }, t > 9 ? { mq:null } : {})), b, t, [[n * m, "Those indices were multiplied. Join the two rows and count."], [Math.max(n, m), `Count the ${b}s in both rows.`]], [[b * b, `The base stays the same. Every number in the row is ${b}.`], [2 * b, `The base stays the same. Every number in the row is ${b}.`]]);
}
function ilDiv(level){
  const [b, n, d] = pick(DIV_[level]), t = n - d; return POWQ(ilM({ tab:2, k:"dv", b, n, d }, Object.assign({ cat:"il-div", key:"div", start:"call", stop:"call", land:"lf", calc:false, q:`Write ${Hq(`${b}^${n} ÷ ${U(b, d)}`)} as a single power.`, sig:"d" + b + n + "." + d, why:() => `A ${b} on top and a ${b} underneath make a pair, and each pair is 1. There ${d === 1 ? "is one pair" : `are ${wordN(d)} pairs`}, so ${tsN(t, b)} ${t === 1 ? "is" : "are"} left: ${pwQ(b, t)}. Subtract the indices.` }, n > 8 ? { mq:null } : {})), b, t, [[n / d, "Those indices were divided. Pair them up and count what is left."], [n + d, "That is what happens when you multiply."], [d, `That is how many pairs there are. How many ${b}s are left?`]], [[1, `Each pair is 1, but the numbers that are left are ${b}s.`]]);
}
function ilPow(level){
  const [b, n, c] = pick(PWP_[level]), t = n * c; return POWQ(ilM({ tab:3, k:"pp", b, n, c }, Object.assign({ cat:"il-pow", key:"pow", start:"call", stop:"call", land:"nm", calc:false, q:`Write ${Hq(`(${b}^${n})^${c}`)} as a single power.`, sig:"p" + b + n + "." + c, why:() => `The ${c} outside says that ${pwQ(b, n)} is used ${tmsW(c)}, so there are ${wordN(c)} rows of ${tsN(n, b)}. That is ${tsN(t, b)}: ${pwQ(b, t)}. Multiply the indices.` }, t > 12 ? { mq:null } : {})), b, t, [[n + c, `Those indices were added. There are ${wordN(c)} equal rows, so multiply.`], [pwV(n, c), `That is ${pwQ(n, c)}. Count the ${b}s: ${wordN(c)} rows of ${n}.`]], [[pwV(b, n), `Keep ${b} as the base.`]]);
}
function ilPair(level){
  const [b, n, c] = pick([[2, 3, 2], [2, 4, 2], [3, 2, 3], [10, 3, 2], [5, 4, 2], [2, 5, 3], [7, 3, 4]]); return FORMQ(ilA({ tab:3, k:"pc", b:b === 2 && n === 3 ? 3 : 2, n:b === 2 && n === 3 ? 2 : 3, c:b === 2 && n === 3 ? 3 : 2, l:"mild" }, { cat:"il-pow", key:"pair", start:"t1", land:"ru", q:`Write each one as a power of ${b}. What is the index?`, sig:"r" + b + n + c, why:() => `${Hq(`${b}^${n} × ${b}^${c}`)} joins a row of ${n} and a row of ${c}, so the index is ${n} + ${c} = ${n + c}. But ${Hq(`(${b}^${n})^${c}`)} is ${wordN(c)} rows of ${n}, so the index is ${n} × ${c} = ${n * c}.` }), [rowF(`${Hq(`${b}^${n} × ${b}^${c}`)}. The index is`, Fr_(n + c, [[n * c, "Join the two rows and count. Add the indices."]])), rowF(`${Hq(`(${b}^${n})^${c}`)}. The index is`, Fr_(n * c, [[n + c, `There are ${wordN(c)} equal rows of ${n}. Multiply the indices.`], [pwV(n, c), `Count the ${b}s: ${wordN(c)} rows of ${n}.`]]))]);
}
/* add, subtract or multiply the indices? */
function ilWhich(level){
  const b = pick([2, 3, 5, 10]), [x, y] = pick([[3, 4], [2, 5], [4, 3]]), [n, d] = pick([[6, 2], [8, 2], [9, 3], [6, 3]]), [p, c] = pick([[3, 2], [2, 4], [4, 3], [5, 2]]), L = shuffle([[`${b}^${x} × ${b}^${y}`, "a", `Two rows are joined, so add: ${pwQ(b, x + y)}.`], [`${b}^${n} ÷ ${b}^${d}`, "s", `Pairs are 1, so take them off: ${pwQ(b, n - d)}.`], [`(${b}^${p})^${c}`, "m", `There are equal rows, so multiply: ${pwQ(b, p * c)}.`]]);
  return SORTQ(ilA({ tab:4, k:"wl", b:b === 2 ? 3 : 2, n:3, d:2 }, { cat:"il-which", key:"which", start:"m1", land:"cmp", keep:true, q:"What do you do with the indices?", sig:"h" + L.map(z => z[0]), nudge:"Think of the tiles: joined, paired up or copied.", why:() => L.map((z, i) => kLn(i, z[2])).join("") }), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${Hq(z[0])}`, z[1]]), [["a", "Add"], ["s", "Subtract"], ["m", "Multiply"]]);
}

/* ---------- an index of 0, and the ladder ---------- */
function ilOne(level){
  const [b, n] = pick([[2, 4], [5, 3], [3, 3], [7, 2], [10, 4], [6, 3], [2, 5]]); return NUMQ(ilM({ tab:2, k:"dz", b, n, l:"mild" }, { cat:"il-zero", key:"one", start:"call", stop:"val", help:["val"], land:"ru", calc:false, q:`What is ${Hq(`${b}^${n} ÷ ${b}^${n}`)}?`, sig:"o" + b + n, why:() => `Every ${b} on top has a partner underneath, and each pair is 1, so the answer is 1. The indices say ${n} − ${n} = 0, so ${pwQ(b, 0)} must be 1.` }), [Fr_(1, [[0, "There are pairs, and each pair is 1. Nothing is worth 0."], [b, `Every ${b} has a partner. None is left over.`]])]);
}
function ilZero(level){
  if(level === "sweet"){ const b = pick([2, 3, 5, 10, 4]), h = b > 4 ? 2 : 3, L = []; for(let i = h; i > 0; i--) L.push(nS(pwV(b, i))); return NUMQ(plA({ tab:1, k:"dn", b:b === 2 ? 3 : 2, hi:b === 2 ? 3 : 4, x:0 }, { cat:"il-zero", key:"zero", start:"dwn", land:"ck", calc:false, q:`Go down the ladder of ${b}: ${L.join(", ")}. What is on the next rung, ${pwQ(b, 0)}?`, sig:"z" + b, why:() => `Each step down divides by ${b}, and ${b} ÷ ${b} is 1. So ${Hq(`${b}^0 = 1`)}.` }), [Fr_(1, [[0, `Each step divides by ${b}, and ${b} ÷ ${b} isn’t 0.`], [b, `Divide by ${b} once more.`]])]); }
  const K = level === "mild" ? [() => { const b = pick([7, 9, 12, 25, 100]); return [`${b}^0`, 1, `Any number except 0, to the power of 0, is 1.`, [[0, "An index of 0 doesn’t make 0. Go down the ladder: the bottom rung is 1."], [b, `${pwQ(b, 1)} is ${b}. One more step down divides by ${b}.`]]]; }, () => { const n = pick([2, 3, 4]), a = pick([2, 3]), c = pick([2, 5, 7].filter(z => z !== a)), v = pwV(a, n); return [`${a}^${n} + ${c}^0`, v + 1, `${Hq(`${a}^${n} = ${v}`)} and ${Hq(`${c}^0 = 1`)}, so the answer is ${v} + 1 = ${v + 1}.`, [[v, `${pwQ(c, 0)} is 1, not 0.`], [v + c, `${pwQ(c, 0)} is 1, not ${c}.`]]]; }, () => { const c = pick([3, 4, 5, 6, 8]), b = pick([2, 7, 9, 10]); return [`${c} × ${b}^0`, c, `The index belongs to the ${b} only: ${Hq(`${b}^0 = 1`)}, so the answer is ${c} × 1 = ${c}.`, [[1, `The index doesn’t belong to the ${c}.`], [0, `${pwQ(b, 0)} is 1, not 0.`], [c * b, `${pwQ(b, 0)} is 1, not ${b}.`]]]; }]
    : [() => { const c = pick([3, 4, 5, 6, 8]), b = pick([2, 7, 9, 10]); return [`(${c} × ${b})^0`, 1, `The index belongs to the whole bracket: ${Hq(`${c * b}^0 = 1`)}.`, [[c, `This time the ${c} is inside the brackets as well.`], [0, "An index of 0 doesn’t make 0."]]]; }, () => { const [a, n] = pick([[3, 3], [2, 5], [5, 2], [4, 3]]), c = pick([8, 6, 12]), v = pwV(a, n); return [`${a}^${n} − ${c}^0`, v - 1, `${Hq(`${a}^${n} = ${v}`)} and ${Hq(`${c}^0 = 1`)}, so the answer is ${v} − 1 = ${v - 1}.`, [[v, `${pwQ(c, 0)} is 1, not 0.`], [v - c, `${pwQ(c, 0)} is 1, not ${c}.`]]]; }, () => { const b = pick([2, 3, 5]), c = pick([4, 6, 7]), v = b * b; return [`${c} × ${b}^0 + ${b}^2`, c + v, `${Hq(`${b}^0 = 1`)} and ${Hq(`${b}^2 = ${v}`)}, so the answer is ${c} × 1 + ${v} = ${c + v}.`, [[v + 1, `The index 0 doesn’t belong to the ${c}.`], [v, `${pwQ(b, 0)} is 1, not 0.`], [c * b + v, `${pwQ(b, 0)} is 1, not ${b}.`]]]; }];
  const [t, v, w, L] = pick(K)(), z = level === "mild"; return NUMQ(plA({ tab:1, k:z ? "dn" : "cf", b:z ? 5 : 7, hi:3, x:0, c:2, l:z ? "sweet" : "med" }, { cat:"il-zero", key:"zero", start:z ? "dwn" : "call", land:z ? "ck" : "ml", calc:false, q:`What is ${Hq(t)}?`, sig:"z" + t, why:() => w }), [Fr_(v, L)]);
}
function ilClimb(level){
  const up = level === "sweet" || half(), [b, n, m] = pick(up ? [[2, 3, 2], [2, 2, 4], [3, 2, 2], [5, 1, 2], [10, 2, 3], [2, 4, 3]] : [[2, 6, 2], [2, 5, 4], [3, 4, 3], [10, 5, 2], [5, 4, 2], [2, 7, 3]]), t = up ? n + m : n - m;
  return NUMQ(plA({ tab:2, k:up ? "cl" : "st", b:b === 2 ? 3 : 2, n:up ? 2 : 5, m:up ? 1 : 2, l:up ? "sweet" : "mild" }, { cat:up ? "il-mul" : "il-div", key:"climb", start:"cl", land:"ru", calc:false, q:`You are at ${pwQ(b, n)} on the ladder of ${b}. You ${up ? "multiply" : "divide"} by ${pwQ(b, m)}. Which rung do you land on?`, sig:"l" + up + b + n + m, why:() => `${up ? "×" : "÷"} ${pwQ(b, m)} is ${up ? "×" : "÷"} ${b}, ${tmsW(m)}. That is ${wordN(m)} ${m === 1 ? "rung" : "rungs"} ${up ? "up" : "down"}, from ${pwQ(b, n)} to ${pwQ(b, t)}.` }), ...ONEI(b, t, [[up ? n * m : n / m, up ? `Each × ${b} is one rung up. Count ${m} rungs from rung ${n}.` : `Each ÷ ${b} is one rung down. Count ${m} rungs from rung ${n}.`], [up ? n - m : n + m, up ? "Multiplying climbs up." : "Dividing steps down."]]));
}

/* ---------- can you join them? ---------- */
const JN_ = {
  y1:[[2, 3, 2, 4], [3, 2, 3, 3], [5, 2, 5, 4], [2, 5, 2, 2], [10, 2, 10, 3]].map(([a, n, c, m]) => [`${a}^${n} × ${c}^${m}`, `The bases are the same, so join the rows: ${"@"}${a}^${n + m}`]),
  n1:[[2, 3, 3, 2], [2, 2, 5, 3], [3, 2, 5, 1], [2, 4, 3, 1], [2, 2, 7, 1], [2, 5, 5, 3]].map(([a, n, c, m]) => [`${a}^${n} × ${m === 1 ? c : `${c}^${m}`}`, `The bases are different, and so are the indices. It is ${nS(pwV(a, n) * pwV(c, m))}, and no single power is worth that.`, pwV(a, n) * pwV(c, m)]),
  n2:[[2, 3, 4], [2, 2, 4], [3, 2, 4], [2, 3, 2], [5, 2, 3], [10, 2, 3], [2, 5, 3]].map(([a, n, m]) => [`${a}^${n} + ${a}^${m}`, `They are added, not multiplied. It is ${nS(pwV(a, n) + pwV(a, m))}, and no single power is worth that.`, pwV(a, n) + pwV(a, m)]),
  y2:[[2, 5, 3], [2, 3, 2], [2, 5, 2], [3, 5, 2], [2, 3, 3], [2, 5, 4], [2, 7, 2]].map(([a, c, n]) => [`${a}^${n} × ${c}^${n}`, `The indices are the same. Pair each ${a} with a ${c}: ${"@"}${a * c}^${n}`]),
  y3:[[2, 3], [2, 4], [2, 5], [2, 2]].map(([a, n]) => [`${a}^${n} + ${a}^${n}`, `Two lots of ${"#"}${a}^${n}${"#"} is one more 2: ${"@"}2^${n + 1}`]).concat([[2, 5], [2, 4], [2, 6]].map(([a, n]) => [`${a}^${n} − ${a}^${n - 1}`, `${"#"}2^${n}${"#"} is double ${"#"}2^${n - 1}${"#"}, so half of it is left: ${"@"}2^${n - 1}`]))
};
function ilJoin(level){
  const K = level === "mild" ? ["y1", "n1", "n2"] : level === "medium" ? ["y2", pick(["n1", "n2"]), pick(["y1", "n2"])] : ["y3", "y2", "n2", "n1"], L = until(() => shuffle(K).map(k => [k, pick(JN_[k])]), z => new Set(z.map(y => y[1][0])).size === K.length); if(L.some(z => z[1][2] && isPP(z[1][2]))) return null;
  const wr = t => t.replace(/#([^#]*)#/g, (m, a) => Hq(a)).replace(/@(.*)$/, (m, a) => `${Hq(a)}.`);
  return SORTQ(ilM({ tab:4, k:"cj", w:"db", G:[[2, 4], [3, 1]], o:"×", l:"mild" }, { cat:"il-join", key:"join", view:`${VIEW.il} Another one`, start:"tl", stop:"last", land:"ck", keep:true, q:"Can it be written as one power, with one base and one index of 2 or more?", sig:"j" + L.map(z => z[1][0]), nudge:"Work out what each one is worth. Then think of the tiles.", why:() => L.map((z, i) => kLn(i, wr(z[1][1]))).join("") }), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${Hq(z[1][0])}`, z[0][0]]), [["y", "Yes"], ["n", "No"]]);
}
function ilSame(level){
  const [a, c, n] = pick([[2, 5, 3], [2, 3, 2], [2, 5, 2], [3, 5, 2], [2, 3, 3], [2, 5, 4], [2, 7, 2]]), b = a * c; return POWQ(ilM({ tab:4, k:"cj", w:"si", G:[[a, n], [c, n]], o:"×", l:"med" }, { cat:"il-join", key:"same", after:true, land:"ea", calc:false, q:`Write ${Hq(`${a}^${n} × ${c}^${n}`)} as a single power.`, sig:"e" + a + c + n, why:() => `The indices are the same, so pair each ${a} with a ${c}. That makes ${tsN(n, b)}, multiplied: ${pwQ(b, n)}.` }), b, n, [[2 * n, `There are only ${wordN(n)} pairs of ${a} and ${c}.`], [n * n, `There are only ${wordN(n)} pairs of ${a} and ${c}.`]], [[a + c, `Each pair is ${a} × ${c}, not ${a} + ${c}.`]]);
}
/* every card that is worth the same */
function ilMany(level){
  const [b, t] = pick(level === "mild" ? [[2, 6], [3, 4], [10, 6], [5, 6], [2, 8]] : [[2, 6], [3, 6], [2, 12], [5, 4], [2, 9]]), D = [2, 3, 4, 6].filter(z => t % z === 0 && t / z > 1), a = rnd(2, t - 2), c = pick(D), k = rnd(2, 4);
  const G = [[`${b}^${a} × ${b}^${t - a}`], [`(${b}^${t / c})^${c}`], [`${b}^{${t + k}} ÷ ${b}^${k}`]].map(z => ({ h:Hq(z[0]), ok:true })), W = [[`${b}^${t / c} × ${b}^${c}`, `Join the rows: ${t / c} + ${c} = ${t / c + c}, so that is ${pwQ(b, t / c + c)}.`, t / c + c], [`${b}^{${t * 2}} ÷ ${b}^2`, `Subtract the indices: ${t * 2} − 2 = ${t * 2 - 2}, so that is ${pwQ(b, t * 2 - 2)}.`, t * 2 - 2], [`${b}^${a} + ${b}^${t - a}`, `Those are added. It is ${nS(pwV(b, a) + pwV(b, t - a))}, and ${pwQ(b, t)} is ${nS(pwV(b, t))}.`, -1], [`(${b}^${a})^${t - a}`, `Multiply the indices: ${a} × ${t - a} = ${a * (t - a)}, so that is ${pwQ(b, a * (t - a))}.`, a * (t - a)]].filter(z => z[2] !== t && z[2] < 40).map(z => ({ h:Hq(z[0]), ok:false, why:z[1] }));
  if(level === "medium" && [4, 9, 25].includes(b * b) && t % 2 === 0) G.push({ h:Hq(`${b * b}^${t / 2}`), ok:true }); if(W.length < 2) return null; const L = shuffle(shuffle(G).slice(0, 3).concat(shuffle(W).slice(0, 2))); if(new Set(L.map(z => plainM(z.h))).size < L.length) return null;
  return BDQ({ cat:"il-which", key:"many", q:`Choose every card that is the same as ${pwQ(b, t)}.`, sig:"y" + b + t, why:() => `Add the indices to multiply, subtract to divide, and multiply for a power of a power. Each right card has ${tsN(t, b)}, multiplied.` }, { mode:"many", L });
}

/* ---------- missing numbers ---------- */
const GI = (b, x) => x == null ? `${b}^?` : U(b, x);
function ilMiss(level){
  const [q, a, w, L, mq] = pick([() => { const [b, n, t] = pick([[2, 3, 8], [3, 2, 6], [5, 4, 9], [10, 3, 7], [7, 5, 12]]); return [`${b}^${n} × ${b}^? = ${b}^${t > 9 ? `{${t}}` : t}`, t - n, `The row needs ${tsN(t, b)}, and there are ${tsN(n, b)} so far. ${t} − ${n} = ${t - n}.`, [[t + n, `The ${t} is the whole row. Take away the ${n} that are there.`], [t / n, "The indices are added when the rows are joined, not multiplied."], [t, `That is the whole row, and ${n} of them are there already.`]]]; }, () => { const [b, d, r] = pick([[2, 3, 5], [3, 4, 2], [10, 2, 6], [5, 3, 3], [6, 5, 4]]); return [`${b}^? ÷ ${b}^${d} = ${b}^${r}`, d + r, `${cap(wordN(d))} of them make pairs, and ${wordN(r)} are left. So there were ${d} + ${r} = ${d + r}.`, [[Math.abs(r - d), "Dividing took some away, so there were more to start with. Add."], [r * d, "Add the ones that made pairs to the ones that are left."]]]; }, () => { const [b, n, r] = pick([[2, 9, 4], [3, 8, 2], [10, 7, 4], [5, 6, 1]]); return [`${b}^${n} ÷ ${b}^? = ${U(b, r)}`, n - r, `There were ${n}, and ${r} ${r === 1 ? "is" : "are"} left. So ${n - r} made pairs.`, [[n + r, `The answer has fewer, so take away: ${n} − ${r}.`], [n / r, "The indices are subtracted, not divided."]]]; }])();
  return NUMQ({ cat:"il-miss", key:"miss", calc:false, q:`${Hq(q)}. What is the missing index?`, sig:"i" + q, why:() => w }, [Fr_(a, L)]);
}
function ilMissP(level){
  const [b, n, c] = pick([[2, 4, 3], [3, 2, 5], [10, 3, 4], [5, 6, 2], [2, 5, 4], [7, 3, 3]]), t = n * c, o = half(); return NUMQ(ilM({ tab:3, k:"pm", b:2, n:3, c:3, l:"med" }, { cat:"il-miss", key:"missp", view:`${VIEW.il} Another one`, after:true, start:"tl", land:"ck", calc:false, q:`${Hq(o ? `(${b}^?)^${c} = ${b}^{${t}}` : `(${b}^${n})^? = ${b}^{${t}}`)}. What is the missing index?`, sig:"g" + o + b + n + c, why:() => `The rows are equal, so the indices are multiplied: ${n} × ${c} = ${t}.` }), [Fr_(o ? n : c, [[t - (o ? c : n), `The indices are multiplied, not added. What number times ${o ? c : n} makes ${t}?`], [t, "That is how many there are altogether."]])]);
}
function ilMissT(level){
  const [b, h, k] = pick([[2, 3, "s"], [3, 4, "s"], [5, 5, "s"], [2, 6, "s"], [10, 4, "s"], [2, 3, "p"], [3, 4, "p"], [5, 2, "p"]]), t = k === "s" ? 2 * h : h * h; return NUMQ({ cat:"il-miss", key:"misst", calc:false, q:`${Hq(k === "s" ? `${b}^? × ${b}^? = ${b}^{${t}}` : `(${b}^?)^? = ${b}^{${t}}`)}. The two missing indices are the same. What are they?`, sig:"b" + k + b + h, why:() => k === "s" ? `The indices are added, so each one is half of ${t}: ${h} + ${h} = ${t}.` : `The indices are multiplied, so you need ${h} × ${h} = ${t}.` }, [Fr_(h, k === "s" ? [[Math.sqrt(t), "The indices are added, not multiplied."], [t, `Two of those would make ${2 * t}.`]] : [[t / 2, `${t / 2} × ${t / 2} is ${t * t / 4}. The indices are multiplied here, not added.`], [t, "That is the answer’s index."]])]);
}

/* ---------- two laws, and what it is worth ---------- */
function ilMix(level){
  if(half()){ const [b, n, m, d] = pick([[2, 3, 4, 5], [2, 2, 5, 4], [3, 2, 3, 4], [10, 3, 3, 4], [5, 4, 3, 2], [2, 6, 3, 4]]), t = n + m - d; return POWQ(ilM({ tab:1 + 1, k:"dx", b, n:[n, m], d, l:"med" }, { cat:"il-mix", key:"mix", after:true, land:"lf", calc:false, q:`Write ${Hq(`${b}^${n} × ${b}^${m} ÷ ${b}^${d}`)} as a single power.`, sig:"k" + b + n + m + d, why:() => `There are ${n} + ${m} = ${n + m} on top. ${cap(wordN(d))} of them make pairs with the ones underneath, so ${t} ${t === 1 ? "is" : "are"} left: ${pwQ(b, t)}.` }), b, t, [[n + m + d, "Dividing takes some away. Subtract the last index."], [n * m - d, "The first two are joined, so add those indices."]], [[1, `The numbers that are left are ${b}s.`]]); }
  const [b, n, c, d] = pick([[2, 3, 2, 4], [3, 2, 2, 2], [10, 2, 3, 1], [5, 2, 2, 3], [2, 4, 2, 3]]), t = n * c + d; return POWQ(ilM({ tab:3, k:"px", b, n, c, d, l:"med" }, { cat:"il-mix", key:"mix", after:true, land:"ru", calc:false, q:`Write ${Hq(`(${b}^${n})^${c} × ${U(b, d)}`)} as a single power.`, sig:"k2" + b + n + c + d, why:() => `First the power of a power: ${n} × ${c} = ${n * c}. Then join the rows: ${n * c} + ${d} = ${t}. So it is ${pwQ(b, t)}.` }), b, t, [[n + c + d, `${Hq(`(${b}^${n})^${c}`)} is ${wordN(c)} rows of ${n}, so multiply those two.`], [n * c * d, "The last part is joined on, so add its index."]], [[b * b, "The base stays the same."]]);
}
function ilVal(level){
  if(level === "medium"){ const [b, n, d] = pick([[2, 9, 6], [2, 12, 8], [3, 8, 6], [5, 7, 5], [10, 9, 6], [2, 11, 6], [3, 9, 6]]), v = pwV(b, n - d); return NUMQ({ cat:"il-mix", key:"val", calc:false, q:`Use an index law to work out ${Hq(`${b}^${n > 9 ? `{${n}}` : n} ÷ ${b}^${d}`)}. What is it worth?`, sig:"a" + b + n + d, why:() => `Subtract the indices first: ${Hq(`${b}^${n - d}`)}. That is ${whV(b, n - d)}.` }, [Fr_(v, [[n - d, `That is the index. What is ${pwQ(b, n - d)} worth?`], [b * (n - d), `That is ${b} × ${n - d}. Here ${tsN(n - d, b)} are multiplied.`], [1, `The base is still ${b}.`], [pwV(b, n + d), "Subtract the indices when you divide."]])]); }
  const [t, v, w] = pick([() => { const [b, n, d, c] = pick([[5, 6, 4, 2], [2, 9, 5, 7], [3, 7, 5, 4]]), v = pwV(b, n - d); return [`${b}^${n} ÷ ${b}^${d} + ${c}^0`, v + 1, `${Hq(`${b}^${n} ÷ ${b}^${d} = ${b}^${n - d}`)}, and that is ${v}. Also, ${Hq(`${c}^0 = 1`)}, so the answer is ${v} + 1 = ${v + 1}.`]; }, () => { const [b, n, m, d] = pick([[2, 5, 4, 6], [3, 4, 3, 5], [5, 3, 4, 5], [10, 4, 5, 6]]), v = pwV(b, n + m - d); return [`${b}^${n} × ${b}^${m} ÷ ${b}^${d}`, v, `${n} + ${m} − ${d} = ${n + m - d}, so it is ${Hq(`${b}^${n + m - d}`)}, and that is ${nS(v)}.`]; }, () => { const [b, n, c, d] = pick([[2, 4, 3, 9], [3, 3, 2, 4], [5, 2, 4, 6], [2, 5, 2, 7]]), v = pwV(b, n * c - d); return [`(${b}^${n})^${c} ÷ ${b}^${d}`, v, `${n} × ${c} − ${d} = ${n * c - d}, so it is ${Hq(`${b}^${n * c - d}`)}, and that is ${nS(v)}.`]; }])();
  return NUMQ({ cat:"il-mix", key:"val", calc:false, q:`Use the index laws. What is ${Hq(t)} worth?`, sig:"a" + t, why:() => w }, [Fr_(v, /\+/.test(t) ? [[v - 1, "An index of 0 makes 1, not 0."]] : [])]);
}
/* use a ladder to multiply and divide large numbers */
function ilLad(level){
  const [b, n, m, o] = pick([[2, 10, 6, "÷"], [2, 9, 5, "÷"], [2, 4, 5, "×"], [3, 6, 4, "÷"], [2, 8, 3, "÷"], [5, 5, 3, "÷"], [2, 3, 7, "×"]]), x = pwV(b, n), y = pwV(b, m), t = o === "×" ? n + m : n - m; return FORMQ(plM({ tab:2, k:"lk", b, n, m, o, l:"med" }, { cat:"il-mix", key:"lad", after:true, land:"ld", q:`Use powers of ${b} to work out ${Hq(`${nS(x)} ${o} ${nS(y)}`)}.`, sig:"v" + b + n + m, why:() => `${nS(x)} is ${pwQ(b, n)} and ${nS(y)} is ${pwQ(b, m)}. Then ${n} ${o === "×" ? "+" : "−"} ${m} = ${t}, so the answer is ${Hq(`${b}^${t > 9 ? `{${t}}` : t} = ${nS(pwV(b, t))}`)}.` }), [rowF(`${nS(x)} as a power of ${b}. The index is`, Fr_(n, [[x / b, `Count how many ${b}s are multiplied.`], [n - 1, `Count the ${b}s, not the × signs.`]])), rowF(`${nS(y)} as a power of ${b}. The index is`, Fr_(m, [[y / b, `Count how many ${b}s are multiplied.`], [m - 1, `Count the ${b}s, not the × signs.`]])), rowF("So the answer is", Fr_(pwV(b, t), [[t, `That is the index. What is ${pwQ(b, t)} worth?`]]))]);
}

/* ---------- different bases ---------- */
function ilBase(level){
  const [t, b, a, w, L, mq] = pick([() => { const [b, e, n] = pick([[2, 2, 3], [2, 3, 4], [2, 4, 2], [3, 2, 3], [5, 2, 3], [10, 2, 3], [2, 5, 3], [3, 3, 2]]), v = pwV(b, e); return [`${v} × ${b}^${n}`, b, e + n, `${v} is ${pwQ(b, e)}. Now the bases are the same: ${e} + ${n} = ${e + n}.`, [[n + 1, `${v} is more than one ${b}: it is ${pwQ(b, e)}.`], [e * n, "Join the rows: add the indices."], [n, `The ${v} has some ${b}s in it as well.`]], e < 6 ? ilM({ tab:1, k:"cb", b, e, n, l:"spicy" }, { land:"tl" }) : {}]; }, () => { const [b, e, c] = pick([[2, 3, 2], [2, 2, 5], [3, 2, 4], [2, 4, 3], [5, 2, 3], [10, 3, 2], [3, 3, 3]]), v = pwV(b, e); return [`${v}^${c}`, b, e * c, `${v} is ${pwQ(b, e)}, so it is ${Hq(`(${b}^${e})^${c}`)}: ${e} × ${c} = ${e * c}.`, [[e + c, `There are ${wordN(c)} rows of ${tsN(e, b)}. Multiply the indices.`], [c, `Each ${v} is ${tsN(e, b)}, not one.`]], e * c < 13 ? ilM({ tab:3, k:"pn", b, e, c, l:"spicy" }, { land:"tl" }) : {}]; }])();
  return NUMQ(Object.assign({}, mq, { cat:"il-base", key:"base", after:true, calc:false, q:`Write ${Hq(t)} as a power of ${b}.`, sig:"c" + t, why:() => w }), ...ONEI(b, a, L));
}
function ilBaseD(level){
  const [b, e, n, d] = pick([[2, 2, 3, 4], [2, 3, 2, 4], [3, 2, 3, 4], [3, 3, 2, 4], [5, 2, 3, 4], [2, 2, 4, 5], [10, 2, 3, 4]]), v = pwV(b, e), t = e * n - d; return NUMQ(ilM({ tab:2, k:"dc", b, e, n, d, l:"spicy" }, { cat:"il-base", key:"based", after:true, land:"lf", calc:false, q:`Write ${Hq(`${v}^${n} ÷ ${b}^${d}`)} as a power of ${b}.`, sig:"cd" + b + e + n + d, why:() => `Each ${v} is ${tsN(e, b)}, so there are ${n} × ${e} = ${n * e} on top. ${cap(wordN(d))} pairs are 1, and ${n * e} − ${d} = ${t} are left.` }), ...ONEI(b, t, [[n + e - d, `${pwQ(v, n)} is ${wordN(n)} rows of ${tsN(e, b)}. Multiply those.`], [n * e, `Don’t forget to divide by ${pwQ(b, d)}.`], [Math.abs(n - d), "The bases are different, so change the base first."]]));
}
/* equal powers added */
function ilEq(level){
  const [t, b, a, w, L] = pick([() => { const n = pick([2, 3, 4, 5, 6]); return [`2^${n} + 2^${n}`, 2, n + 1, `Two lots of ${pwQ(2, n)} is ${Hq(`2 × 2^${n}`)}: one more 2, so ${pwQ(2, n + 1)}. Check: ${pwV(2, n)} + ${pwV(2, n)} = ${pwV(2, n + 1)}.`, [[2 * n, `That is for ${Hq(`2^${n} × 2^${n}`)}. Here they are added.`], [n, `That is only one of them. There are two.`]]]; }, () => { const n = pick([1, 2, 3]); return [`${U(3, n)} + ${U(3, n)} + ${U(3, n)}`, 3, n + 1, `Three lots of ${Hq(U(3, n))} is one more 3: ${pwQ(3, n + 1)}. Check: ${[1, 2, 3].map(() => pwV(3, n)).join(" + ")} = ${pwV(3, n + 1)}.`, [[3 * n, "That is what happens when they are multiplied. Here they are added."], [n, "That is only one of them. There are three."]]]; }, () => { const n = pick([4, 5, 6, 7]); return [`2^${n} − 2^${n - 1}`, 2, n - 1, `${pwQ(2, n)} is double ${pwQ(2, n - 1)}. Take one of them away, and one is left. Check: ${pwV(2, n)} − ${pwV(2, n - 1)} = ${pwV(2, n - 1)}.`, [[1, "That is for dividing. Here they are subtracted."], [0, "The two powers aren’t the same size."]]]; }])();
  return NUMQ({ cat:"il-join", key:"eq", calc:false, q:`Write ${Hq(t)} as a power of ${b}.`, sig:"q" + t, why:() => w }, ...ONEI(b, a, L));
}
function ilCmp(level){
  const [b, [B1, e1, n1], [B2, e2, n2]] = pick([[3, [9, 2, 4], [3, 1, 7]], [2, [4, 2, 5], [8, 3, 3]], [2, [8, 3, 4], [2, 1, 11]], [3, [27, 3, 3], [9, 2, 5]], [2, [16, 4, 3], [4, 2, 6]], [2, [4, 2, 7], [16, 4, 3]], [5, [25, 2, 3], [5, 1, 7]], [3, [27, 3, 4], [9, 2, 6]]]), x = e1 * n1, y = e2 * n2, A = Hq(`${B1}^${n1}`), C = Hq(B2 === b ? U(b, n2) : `${B2}^${n2}`), S = "They are worth the same", w = z => `Write ${B2 === b ? `${A} as a power` : "both as powers"} of ${b} first.`;
  return CH({ cat:"il-base", key:"cmp", q:`Which is larger, ${A} or ${C}?`, sig:"cp" + B1 + n1 + B2 + n2, keep:true, right:x === y ? 2 : x > y ? 0 : 1, why:() => `Write ${B2 === b ? "it as a power" : "both as powers"} of ${b}: ${A} is ${pwQ(b, x)}${B2 === b ? "" : `, and ${C} is ${pwQ(b, y)}`}. ${x === y ? "They are the same." : `So ${x > y ? A : C} is ${b ** Math.abs(x - y)} times as large as ${x > y ? C : A}.`}` }, [[A, w()], [C, w()], [S, w()]]);
}
function ilOrd(level){
  const [b, L] = pick([[2, [["8^2", 6], ["4^4", 8], ["2^7", 7], ["16^1", 4]]], [2, [["4^3", 6], ["2^5", 5], ["8^3", 9], ["16^2", 8]]], [3, [["9^2", 4], ["3^5", 5], ["27^2", 6], ["9^4", 8]]], [2, [["2^9", 9], ["4^4", 8], ["8^2", 6], ["32^2", 10]]], [3, [["3^7", 7], ["27^2", 6], ["9^4", 8], ["81^1", 4]]]]); const Z = shuffle(L.map(([t, n]) => ({ h:Hq(t.replace(/\^1$/, "")), v:n })));
  return BDQ({ cat:"il-base", key:"ord", q:`Put these in order, smallest first. Write each one as a power of ${b}.`, sig:"od" + b + L.map(z => z[0]), why:() => `As powers of ${b}: ${L.slice().sort((x, y) => x[1] - y[1]).map(([t, n]) => `${Hq(t === `${b}^${n}` ? t : `${t.replace(/\^1$/, "")} = ${b}^${n > 9 ? `{${n}}` : n}`)}`).join(", ")}.` }, { mode:"ord", ends:["smallest", "largest"], L:Z, whyO:(p, q) => `${p.h} is ${pwQ(b, p.v)}, and ${q.h} is ${pwQ(b, q.v)}.` });
}

/* ---------- make one ---------- */
function ilMake(level){
  return pick([() => { const b = pick([2, 3, 5]), t = pick([7, 8, 9]); return MBQ({ cat:"il-make", key:"make", q:`Write ${pwQ(b, t)} as two powers of ${b} <b>multiplied</b>. Each index must be 2 or more.`, sig:"mk1" + b + t, why:() => `The two indices add to ${t}, such as ${Hq(`${b}^3 × ${b}^${t - 3}`)}.` }, [IXB({ hint:`Type it, or use the keys. <b>^</b> goes up to the index, and → comes back down.` })], "@0@", ([A]) => { const { T, v } = A; if(T.length === 1 && T[0][0] === b && T[0][1] === t) return { nudge:"That is the same power. Split it into two, with a × between them." }; if(T.some(z => z[0] !== b)) return `Use ${b} as the base of both.`; if(T.length !== 2) return { nudge:"Use two powers, with one × between them." }; if(T.some(z => z[1] < 2)) return { nudge:"Each index must be 2 or more." }; const s = T[0][1] + T[1][1]; return s === t ? true : T[0][1] * T[1][1] === t ? "When powers are multiplied, the indices are added." : `Those two make ${pwQ(b, s)}.`; }, { sol:`${b}^(3)×${b}^(${t - 3})` }); },
    () => { const b = pick([2, 3, 10]), t = pick([12, 18, 20, 24]), D = facsQ(t).filter(z => z > 1 && z < t); return MAKEQ({ cat:"il-make", key:"make", q:`${Hq(`(${b}^?)^? = ${b}^{${t}}`)}. Type two <b>different</b> missing indices, both more than 1.`, sig:"mk2" + b + t, why:() => `The indices are multiplied, so any two numbers that make ${t} will do, such as ${D[0]} and ${t / D[0]}.` }, [Fr_(D[0], [], { al:"The index inside" }), Fr_(t / D[0], [], { al:"The index outside" })], "@0@ and @1@", ([x, y]) => !isInt(x) || !isInt(y) || x < 0 || y < 0 ? { nudge:"Use whole numbers." } : x === y ? { nudge:"Use two different numbers." } : x === 1 || y === 1 ? { nudge:"Both must be more than 1." } : x * y === t ? true : x + y === t ? "Those add to it. For a power of a power, the indices are multiplied." : `${x} × ${y} is ${x * y}, not ${t}.`, [D[0], t / D[0]]); },
    () => { const b = pick([2, 3, 5]), t = pick([3, 4, 5]); return MBQ({ cat:"il-make", key:"make", q:`${Hq(`? ÷ ${b}^4 = ${b}^${t}`)}. Write the missing power.`, sig:"mk3" + b + t, why:() => `Four of the ${b}s make pairs and ${wordN(t)} are left, so there were ${t + 4}: ${pwQ(b, t + 4)}.` }, [IXB()], "@0@", ([A]) => { const { v, T } = A; return v === pwV(b, t + 4) ? T.length === 1 && T[0][0] === b ? true : { nudge:`That is worth the same. Now write it as one power of ${b}.` } : T.length === 1 && T[0][1] === t * 4 ? "The indices are added here, not multiplied." : v === pwV(b, Math.abs(t - 4)) ? "Dividing took some away, so there were more to start with." : ""; }, { sol:`${b}^(${t + 4})` }); }])();
}

/* ---------- always, sometimes or never · what went wrong? ---------- */
const ASNI = [["To multiply two powers with the same base, you can add the indices.", "a", `Joining a row of 3 and a row of 4 makes a row of 7, whatever the base is.`], ["A power of 2 plus a power of 2 is a power of 2.", "s", `${Hq("2^3 + 2^3 = 2^4")}, but ${Hq("2^3 + 2^4 = 24")}, and 24 isn’t one.`], ["Two powers with different bases are multiplied. The answer is one power, with an index of 2 or more.", "s", `${Hq("2^3 × 5^3 = 10^3")} is. ${Hq("2^3 × 3^2 = 72")} isn’t.`], ["A number that is more than 1, to the power of 0, is 0.", "n", "It is always 1. It is the bottom rung of the ladder."], ["A power divided by itself is 1.", "a", "Every number on top has a partner underneath, and each pair is 1."], ["Adding the indices gives the same number as multiplying them.", "s", "It does for 2 and 2: both are 4. It doesn’t for 3 and 4."],
  [`${Hq("2^5 × 3^4")} is ${Hq("6^9")}.`, "n", "The bases are different, and so are the indices. The rows can’t be joined."], ["A power of 4 is a power of 2 as well.", "a", "Each 4 is two 2s."], ["Dividing one power of 3 by another gives an answer that is more than 1.", "s", `${Hq("3^5 ÷ 3^2 = 27")} is more than 1, but ${Hq("3^5 ÷ 3^5 = 1")}.`]];
const ilAsn = level => asnQ({ cat:"il-asn", key:"asn", q:"Is each one always, sometimes or never true?" }, ASNI);
const MISL = {
  bas:l => { const [b, n, m] = pick([[2, 3, 4], [3, 2, 3], [5, 2, 4], [10, 2, 3]]); return { q:`${Hq(`${b}^${n} × ${b}^${m} = ${b * b}^${n + m}`)}.`, w:`Every number in the row is ${b}, so the base stays the same: ${pwQ(b, n + m)}.`, L:[["The bases were multiplied as well"], ["The indices were multiplied", `${n} + ${m} is ${n + m}, so they were added.`], ["The indices were subtracted", `${n} + ${m} is ${n + m}, so they were added.`]], o:{ sig:"bas" + b + n } }; },
  mli:l => { const [b, n, m] = pick([[2, 3, 4], [3, 2, 4], [5, 3, 5], [10, 4, 2]]); return { q:`${Hq(`${b}^${n} × ${b}^${m} = ${b}^{${n * m}}`)}.`, w:`Join the rows: ${n} + ${m} = ${n + m}, so it is ${pwQ(b, n + m)}.`, L:[["The indices were multiplied, but the rows are joined"], ["The indices were added", `${n} + ${m} is ${n + m}, not ${n * m}.`], ["The base should change", `The base stays the same: it is ${b}.`]], o:{ sig:"mli" + b + n } }; },
  dvi:l => { const [b, n, m] = pick([[2, 6, 2], [3, 8, 2], [5, 9, 3], [10, 6, 3], [2, 8, 4]]); return { q:`${Hq(`${b}^${n} ÷ ${b}^${m} = ${b}^${n / m}`)}.`, w:`${cap(wordN(m))} pairs are 1, so ${n} − ${m} = ${n - m} are left: ${pwQ(b, n - m)}.`, L:[["The indices were divided, but pairs are taken off"], ["The indices were subtracted", `${n} − ${m} is ${n - m}, not ${n / m}.`], ["The base should be 1", `Each pair is 1, but the numbers that are left are ${b}s.`]], o:{ sig:"dvi" + b + n } }; },
  pwa:l => { const [b, n, m] = pick([[2, 3, 2], [3, 4, 2], [5, 2, 3], [10, 3, 4]]); return { q:`${Hq(`(${b}^${n})^${m} = ${b}^${n + m}`)}.`, w:`There are ${wordN(m)} rows of ${n}, so ${n} × ${m} = ${n * m}: ${pwQ(b, n * m)}.`, L:[["The indices were added, but there are equal rows"], ["The indices were multiplied", `${n} × ${m} is ${n * m}, not ${n + m}.`], [`The ${m} was left out`, `Without it the answer would be ${pwQ(b, n)}.`]], o:{ sig:"pwa" + b + n } }; },
  zer:l => { const b = pick([5, 7, 9, 12]); return { q:`${Hq(`${b}^0 = 0`)}, because there are no ${b}s.`, w:`Go down the ladder: ${pwQ(b, 2)}, ${pwQ(b, 1)}, ${pwQ(b, 0)}. Each step divides by ${b}, and ${b} ÷ ${b} is 1.`, L:[[`${b} ÷ ${b} is 1, so the bottom rung is 1`], [`It is ${b}, not 0`, `${pwQ(b, 1)} is ${b}. The index is 0.`], ["An index can’t be 0", "It can. It is the bottom rung of the ladder."]], o:{ sig:"zer" + b } }; },
  adj:l => { const [b, n, m] = pick([[2, 3, 4], [3, 2, 3], [2, 2, 4], [5, 2, 3]]), v = pwV(b, n) + pwV(b, m); return { q:`${Hq(`${b}^${n} + ${b}^${m} = ${b}^${n + m}`)}.`, w:`Work them out: ${pwV(b, n)} + ${pwV(b, m)} = ${v}, and ${pwQ(b, n + m)} is ${nS(pwV(b, n + m))}.`, L:[["The powers are added, so the rows can’t be joined"], ["The indices should be multiplied", `${pwQ(b, n * m)} isn’t right either. Work out what each side is worth.`], ["The bases should be added", `The base isn’t the problem. Work out what each side is worth.`]], o:{ sig:"adj" + b + n } }; },
  dif:l => { const [a, n, c, m] = pick([[2, 3, 3, 2], [2, 2, 5, 3], [3, 2, 2, 4], [2, 4, 3, 3]]); return { q:`${Hq(`${a}^${n} × ${c}^${m} = ${a * c}^${n + m}`)}.`, w:`Work them out: ${pwV(a, n)} × ${pwV(c, m)} = ${nS(pwV(a, n) * pwV(c, m))}, and ${pwQ(a * c, n + m)} is ${nS(pwV(a * c, n + m))}.`, L:[["The bases are different, so the rows can’t be joined"], ["The indices should be multiplied", "The bases are the problem. Look at them first."], ["The bases should be added", `${a} + ${c} isn’t the base either.`]], o:{ sig:"dif" + a + n + c } }; },
  cfz:l => { const c = pick([2, 3, 5, 6]), b = pick([7, 8, 9, 10]); return { q:`${Hq(`${c} × ${b}^0 = 1`)}, because of the 0.`, w:`The index belongs to the ${b} only: ${Hq(`${c} × 1 = ${c}`)}.`, L:[[`The 0 belongs to the ${b}, not to the ${c}`], [`${pwQ(b, 0)} is 0`, `${pwQ(b, 0)} is 1.`], [`${pwQ(b, 0)} is ${b}`, `That is ${pwQ(b, 1)}.`]], o:{ sig:"cfz" + c + b } }; },
  smi:l => { const [a, c, n] = pick([[2, 5, 3], [2, 3, 2], [3, 5, 2], [2, 5, 4]]); return { q:`${Hq(`${a}^${n} × ${c}^${n} = ${a * c}^${2 * n}`)}.`, w:`Each ${a} makes a pair with a ${c}, and there are ${wordN(n)} pairs: ${pwQ(a * c, n)}.`, L:[[`There are only ${wordN(n)} pairs, so the index stays ${n}`], ["The bases are different, so it can’t be one power", "The indices are the same, so they can make pairs."], ["The bases should be added", `Each pair is ${a} × ${c}.`]], o:{ sig:"smi" + a + c + n } }; }
};
const ilMis = misQ("il-mis", MISL, { sweet:["bas", "mli", "pwa", "zer"], mild:["mli", "dvi", "pwa", "zer", "adj", "dif"], medium:["adj", "dif", "cfz", "smi", "dvi"], spicy:["adj", "dif", "smi", "cfz"] });
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, build it. Mild: test it.
   Medium: say why first, and write it. Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  pw:typeof pwFull === "undefined" ? null : {
    sweet:[pwFull, pwWordQ, pwVal, pwShape, pwWrite, pwNext, pwTen, pwOrd, pwCmp, pwMis],
    mild:[pwWrite, pwWordQ, pwVal, pwShape, pwMany, pwNext, pwTen, pwOrd, pwCmp, pwMis],
    medium:[pwWrite, pwVal, pwMiss, pwMany, pwTen, pwNext, pwOrd, pwOrder, pwTen, pwMis],
    spicy:[pwWrite, pwMiss, pwNext, pwBr, pwTen, pwVal, pwOrder, pwOrd, pwMake, pwAsn] },
  pf:typeof pfDiv === "undefined" ? null : {
    sweet:[pfDiv, pfWhy, pfPrime, pfTree, pfIdx, pfBack, pfTree, pfRead, pfSq, pfMis],
    mild:[pfDiv, pfWhy, pfPrime, pfTree, pfIdx, pfBack, pfTree, pfRead, pfSq, pfMis],
    medium:[pfDiv, pfGap, pfPrime, pfPart, pfIdx, pfRead, pfSq, pfIdx, pfMake, pfMis],
    spicy:[pfDiv, pfGap, pfIdx, pfPart, pfRead, pfSq, pfPrime, pfIdx, pfMake, pfAsn] },
  rt:typeof rtRoot === "undefined" ? null : {
    sweet:[rtMean, rtRoot, rtCube, rtUndo, rtBtw, rtMark, rtNear, rtCut, rtBar, rtMis],
    mild:[rtCube, rtUndo, rtBtw, rtMark, rtHalf, rtExact, rtProd, rtCut, rtRow, rtMis],
    medium:[rtBoth, rtBtw, rtEst, rtCalc, rtBig, rtProd, rtCut, rtTrue, rtRow, rtMis],
    spicy:[rtHu, rtHow, rtEst, rtCalc, rtNt, rtIx, rtTg, rtRow, rtMake, rtAsn] },
  il:typeof ilMul === "undefined" ? null : {
    sweet:[ilSides, ilMul, ilSay, ilDiv, ilOne, ilPow, ilZero, ilClimb, ilWhich, ilMis],
    mild:[ilSides, ilMul, ilDiv, ilPow, ilPair, ilZero, ilClimb, ilJoin, ilMany, ilMis],
    medium:[ilMiss, ilMissP, ilMix, ilVal, ilZero, ilSame, ilJoin, ilLad, ilMany, ilMis],
    spicy:[ilBase, ilBaseD, ilEq, ilCmp, ilOrd, ilMissT, ilVal, ilJoin, ilMake, ilAsn] }
};
/* the mixed quiz: which paper each question comes from. Always three on powers, two on prime factors, three on roots and two on index laws */
const MIXPAT = Object.fromEntries(["sweet", "mild", "medium", "spicy"].map((l, i) => [l, [["pw", "rt", "pf", "pw", "rt", "il", "pw", "pf", "rt", "il"], ["pw", "pf", "rt", "il", "pw", "rt", "pf", "pw", "il", "rt"], ["pf", "pw", "rt", "il", "rt", "pw", "pf", "rt", "pw", "il"], ["pw", "rt", "il", "pf", "pw", "rt", "pw", "il", "rt", "pf"]][i]]));
/* =====================================================================
   PUTTING A PAPER TOGETHER 
   ===================================================================== */
/* no two of a kind in a row, if it can be helped; the first kind of the plan stays first */
function spread(items){
  const out = [], left = items.slice();
  if(left.length) out.push(left.shift());
  while(left.length){
    const prev = out[out.length - 1].cat; let i = left.findIndex(x => x.cat !== prev);
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    const big = Object.keys(cnt).find(k => k !== prev && cnt[k] > Math.ceil(left.length / 2)); if(big) i = left.findIndex(x => x.cat === big);
    if(i < 0) i = 0; out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper, nor the same story if there is another */
const sigOf = it => plainT(it.q).slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => typeof o.h === "string" ? o.h : "g").join("/").slice(0, 160) : "") + "|" + (it.key || "") + "|" + (it.sig || "") + "|" + (it.pic || "").length;
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__IXQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
    MIXPAT[level].forEach(k => {
      const cats = new Set(items.map(x => x.cat)), dup = x => cats.has(x.cat) || !!x.key && items.some(y => y.key === x.key); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (dup(got) && !dup(it))) got = Object.assign(it, { _j:j }); if(!dup(it)) break; }
      if(got){ left[k].splice(got._j, 1); take(got); }
    });
    return items;
  }
  const makers = PLANS_Q[CFG.scope][level];
  makers.forEach((f, i) => { let it = tryMake(f); for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]); take(it); });
  return spread(items);
}
/* =====================================================================
   THE MODEL ON THE BOARD: the teaching tool's engine for the question.
   Before checking it stops short of the answer; after checking, the whole
   story is there, in the tool's own words. The steps that need the class
   (a prediction, a walk, something to drag) aren't part of it.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
/* a model that explains the answer comes after it: the panel waits */
const gated = it => !!(it && it.mq && !it.settled && it.after);
/* Sweet and Mild: the steps are there to press. Medium: on request. Spicy: only after checking */
const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));
const lastStepM = () => E ? E.ST.length - 1 : 0;
const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number
const startIdx = it => it && it.start && atIx(it.start) || 1;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  if(figOnly(MQ)) return startIdx(MQ);
  const i = atIx(MQ.stop); return i == null || i < 1 ? 1 : Math.max(i, startIdx(MQ));
}
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* a helper step before the check? */
const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };
/* what only makes sense with a class in front of the board: something to put in place by hand, a guess that is held until later */
const DROPS = new Set(["live", "tem"]), heldS = s => !!(s.ask && s.ask.hold) || !!s.hands;
function dropSteps(it){
  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), all = E.ST.slice(), st = E.ST, only = it.settled && it.only2 || it.only, keep = only ? [st[0]].concat(only.map(id => st.find(s => s.id === id)).filter(Boolean)) : st.filter(s => !(DROPS.has(s.id) || heldS(s)) || s.id === it.start || s.id === it.stop);
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]); st.forEach((s, i) => { E.IDX[s.id] = i; });
  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it (and what it says about itself, such as how far something slides) */
  let at = 0, n = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else { const j = at + .5 + ++n * .001; E.IDX[id] = j; E.ST[j] = all.find(s => s.id === id); } });
}
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false; MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S; S.set.tab = it.mq.tab; Object.assign(S.set, SETQ, it.set || {});
  S.q = it.mq; S.R = E.derive(it.mq); Object.assign(S, TRANSIENT, { votes:{} });
  E.buildSteps();
  if(it.extra) it.extra.forEach(x => { E.IDX[x.id] = E.ST.length; E.ST.push(Object.assign({ w:[], tip:"", dur:1500 }, x)); });
  /* once it is checked, the tool's own questions are answered */
  if(!it.settled && it.help) it.help.forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });
  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask && !s.ask.hold) S.votes[s.id] = s.ask.ok; });
  dropSteps(it); E.reset(); hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); E.renderBoard();
}
let hintKey = "", revKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
function joinTip(a, b){ const t = plainT(a).trim(); const u = plainT(b).trim(); return !t ? b : /\d\.$/.test(t) && /^\d/.test(u) ? `${String(a).trim().replace(/\.(<\/\w+>)*$/, '$1;')} ${b}` : /[.?!…]$/.test(t) ? `${a} ${b}` : /^\d+\.\s/.test(u) ? `${a}, which is ${b}` : /^\d/.test(u) ? `${a}, then ${b}` : `${a}. ${b}`; }
function wordsOf(s){
  const it = MQ; if(!it.settled && it.stepT && it.stepT[s.id]) return it.stepT[s.id];
  let tip = ""; try{ tip = E.tipOf(s) || ""; } catch(e){}
  if(it.settled && it.tips && it.tips[s.id]) tip = it.tips[s.id];
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = joinTip(tip, E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right|That’s right)(?:, that is right)?[:.]\s*(.)/, (m, a, c) => upX(c)));
  return [s.t, gapN(tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, ""))];
}
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; if(!s) return ""; const [t, tip] = wordsOf(s); return `<span><b>${i}. ${t}</b> ${tip}${i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK : ""}</span>`; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + Q.i + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000"; h.style.minHeight = Math.min(mx, 150) + "px";
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
const HINT_FIG = () => lastStepM() <= 1 ? "" : Q.levelKey === "spicy" || !hasHelp(MQ) ? "After you check, the steps are here to look through." : "Stuck? Press <b>Show me</b> for the first steps. Your teacher can see when you use it.";
if(window.__IXQ_DEBUG__) window.__IXQ_WORDS__ = () => E ? E.ST.map((s, i) => i ? plainT(stepHTML(i, limitStep(), true)) : "").filter(Boolean) : [];
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = figOnly(MQ) ? `<span>${HINT_FIG()}</span>` : stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ), fig = has && figOnly(MQ);
  const none = has && (lastStepM() <= 1 || (!MQ.settled && !hasHelp(MQ)));
  $("stepBox").style.visibility = has && !none && !(fig && Q.levelKey === "spicy") ? "" : "hidden";
  if(!has) return;
  $("mBack").style.visibility = fig ? "hidden" : "";
  if(fig){ $("stepCap").innerHTML = "Stuck?"; $("mNext").disabled = false; $("mNext").innerHTML = "Show me &#9656;"; $("mNext").title = "Ask for the model (recorded)"; return; }
  const n = MQ.settled ? lastStepM() : Math.max(limitStep(), 1), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? wordsOf(st)[0] : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ $("work").classList.remove("picInModel"); return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g; $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E) E.reset(); renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead(); it.mStep = MS.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (MS.speed || 1); lastT = now;
  let busy = false;
  if(MS.tw){
    MS.pr += MS.tw.dir * dt / MS.tw.dur;
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; paintModel(); return; }
  MS.tw = { dir, dur:Math.min(st && st.dur || 1300, 5200) }; wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(figOnly(MQ)){ if(Q.levelKey !== "medium") return; MQ.modelOpen = true; MQ.modelUsed = true; hintKey = ""; feedback(MQ); }
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()){ paintModel(); return; }
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
/* =====================================================================
   MARKING — a nudge, and an unreadable or unfinished answer, are free. A
   wrong answer that comes from a known mistake says so.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "the nearest whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw); if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, a = f.ans;
  if(f.tol != null){ if(Math.abs(x - a) <= f.tol + 1e-9) return { ok:true }; }
  else if(dp != null){
    if(eqv(x, a) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(!eqv(x, a) && eqv(rd(x, dp), a) && r.dpW > dp) return { nudge:`That’s it before rounding. Now round it to ${dpWord(dp)}.` };
    if(r.dpW < dp && eqv(rd(a, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
  } else if(eqv(x, a)){
    if(f.simp && r.frac){ const g = gcdQ(r.fn, r.fd); if(g > 1 || r.fd < 0 || Math.abs(r.fd) === 1) return { nudge:`That is the right size. Now write it in simplest form.` }; }
    return { ok:true };
  } else if(f.frac && !r.frac && r.dpW >= 1 && Math.abs(x - a) <= .51 * Math.pow(10, -r.dpW)) return { nudge:"That has been rounded. A fraction is exact: write it as a fraction." };
  const near = o => Math.abs(x - o.x) <= (r.frac ? 0 : .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) * (r.dpW ? 1 : 0)) + 1e-6 * Math.max(1, Math.abs(o.x)) || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near); if(nu) return { nudge:nu.msg };
  const sl = (f.slips || []).find(near); return sl ? { ok:false, why:sl.msg } : { ok:false };
}
const gcdQ = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b) [a, b] = [b, a % b]; return a || 1; };
function markStep(it, s){
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = mk.filter(x => !x).length;
    return { ok:!bad, marks:mk, fix:bad ? `${bad === 1 ? "One of them isn’t" : bad === R0.length ? "None of them is" : `${cap(wordN(bad))} of them aren’t`} right. ${s.nudge || "Look again at each one."} Change ${bad === 1 ? "it" : "them"}, then check again.` : null };
  }
  if(s.t === "num" && s.chk) return markMake(it, s);
  if(s.t === "num"){
    const n = s.fields.length;
    if(s.vals.some(empty)) return { invalid:n > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    let res = s.fields.map((f, i) => markNum(f, s.vals[i]));
    /* two answers in either order */
    if(s.unord && !res.every(r => r.ok)){ const sw = s.fields.map((f, i) => markNum(f, s.vals[n - 1 - i])); if(sw.every(r => r.ok)) res = sw; }
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const ok = res.every(r => r.ok), wr = res.find(r => !r.ok && !r.nudge), nu = res.find(r => r.nudge);
    if(!wr && nu) return { nudge:nu.nudge };
    const why = (res.find(r => r.why) || {}).why, half = !ok && res.some(r => r.ok) ? (k => k === 1 ? "One of the boxes is right. " : `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven"][k] || k} of the boxes are right. `)(res.filter(r => r.ok).length) : "";
    return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || half}${why || half ? " " : ""}${s.why()}` };
  }
  if(s.t === "form") return markForm(it, s);
  if(s.t === "bd") return markBd(it, s);
  if(s.t === "mb") return markMb(it, s);
  if(s.t === "wk") return markWk(it, s);
  if(false){
    if(empty(s.vals[0])) return { invalid:PARSE_MSG.empty };
    const r = SS.readL(s.vals[0]); if(r.err) return { invalid:r.err };
    const A = s.L, B = r.L; if(SS.sameL(A, B)) return { ok:true, marks:[true] };
    if(!A.k && !B.k && !(eqv(A.m.v, B.m.v) && eqv(A.c.v, B.c.v)) && Math.abs(A.m.v - B.m.v) < .012 && Math.abs(A.c.v - B.c.v) < .012) return { nudge:"That has been rounded. Use a fraction, like 2/3, to be exact." };
    const sl = s.slips.find(([L]) => SS.sameL(L, B)); let msg = sl ? sl[1] : "";
    if(!msg && !A.k && !B.k){ const gm = eqv(A.m.v, B.m.v), gc = eqv(A.c.v, B.c.v); msg = gm ? "The gradient is right. Check the start: where does it cross the y-axis?" : gc ? "The start is right. Check the gradient: up or down how much for every 1 across?" : ""; }
    return { ok:false, marks:[false], fix:`${msg}${msg ? " " : ""}${s.why()}` };
  }
  if(s.t === "plot"){
    if(s.pts.length < s.n) return { invalid:s.pts.length ? `Click ${plur(s.n - s.pts.length, "more point", "more points")} on the grid.` : `Click ${s.n === 1 ? "the grid to place your point" : `the grid to place ${wordN(s.n)} points`} first.` };
    const c = s.chk(s.pts); if(c && c.nudge) return { nudge:c.nudge };
    return c === true ? { ok:true } : { ok:false, fix:`${c ? c + " " : ""}${s.why()}` };
  }
  if(s.sel == null) return { invalid:s.gph ? "Choose a graph first." : "Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}
/* =====================================================================
   THE CARD — one question and one answer: numbers in their place, an
   equation, a choice (words or small graphs), points to click on a grid,
   or things to sort.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = gapN(msg); }
/* a sentence that ends in a number, then one that starts with a number, would read as a decimal: 5. 2 is */
function gapN(h){ return String(h).replace(/(\d[°Cm%]*(?:<\/[a-z]+>|<!--e-->)*(?:<b class="pu">)?\.(?:<\/[a-z]+>)*) (?=(?:<\/?[a-z][^>]*>|<!--e-->|[−(\[])*\d)/g, (m, a) => /^\d[^\d]*<b>/.test(a) ? m : a + '<br>'); }
function feedback(it){
  const s = it.steps[0], arrow = stacked() ? "↓" : "→";
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(!it.mq || it.after || figOnly(it) || !E || !hasHelp(it)) return setPrompt("", "");
    return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> goes one step at a time.</span>`, "hint");
  }
  const why = NB(s.why());
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${why}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${why}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>`, "fixed");
  setPrompt(`<b>Not quite.</b> ${NB(once(s.fixText, s.why()))}`, "bad");
}
const isDone = s => s.last || s.skipped;
/* ---------- a grid to click on ---------- */
function plotInner(s){
  const g = planeGeo(s.plane), done = isDone(s), bad = s.first !== null && !s.last; let h = "";
  const line = (P, c, d) => `<polyline points="${P.map(p => g.X(p[0]).toFixed(1) + "," + g.Y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
  const through = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 ? { k:rat(p[0], 1) } : { m:rat(q[1] - p[1], q[0] - p[0]), c:{ v:p[1] - (q[1] - p[1]) / (q[0] - p[0]) * p[0] } };
  const c = s.last ? PLN.green : bad ? PLN.red : PLN.purple, from = s.from ? [s.from] : [];
  if(done && s.ansDraw && !s.last) h += s.ansDraw(g, line, through);
  if(s.join === "line" && s.pts.concat(from).length >= 2){ const P = from.concat(s.pts), a = P[0], b = P[1]; if(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9){ const z = clipLine(through(a, b), s.plane.win); if(z) h += line(z, c); } }
  if(s.join === "path"){ const P = from.concat(s.pts); if(P.length > 1) h += line(P, c); }
  if(!s.last && done && s.ans) s.ans.forEach(p => { h += `<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="7" fill="none" stroke="${PLN.green}" stroke-width="2.6"/>`; });
  s.pts.forEach((p, i) => { h += `<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="6.200" fill="${c}" stroke="#fff" stroke-width="2"/>`; });
  if(s.curP && !done) h += `<circle cx="${g.X(s.curP[0])}" cy="${g.Y(s.curP[1])}" r="9" fill="none" stroke="#f59e0b" stroke-width="2.6"/>`;
  return h;
}
function plotHTML(s){
  const done = isDone(s), left = s.n - s.pts.length;
  return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, { cls:"plotS", svgA:` id="plotS" tabindex="${done ? -1 : 0}"`, aria:s.plane.aria || "A grid to click on. Use the arrow keys and Enter to place a point." }), `<g id="plotG">${plotInner(s)}</g>`)}`
    + (done ? "" : `<div class="plotF"><span id="plotM">${plotMsg(s)}</span><button type="button" class="plotX" id="plotX"${s.pts.length ? "" : " disabled"}>Clear</button></div>`) + `</div>`;
}
const plotMsg = s => { const k = s.pts.length, at = s.names ? s.names[k] : null; return k >= s.n ? "Click a point again to take it away." : at ? `Click ${at}.` : s.n === 1 ? "Click your point." : `Click point ${k + 1} of ${s.n}.`; };
function answerHTML(it, s){
  const lock = isDone(s);
  if(s.t === "plot") return plotHTML(s);
  if(s.t === "form") return formHTML(it, s);
  if(s.t === "bd") return bdHTML(it, s);
  if(s.t === "mb") return mbHTML(it, s);
  if(s.t === "wk") return wkHTML(it, s);
  if(s.t === "cf"){
    const B = (i, v, w) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}|${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}${s.rows.every(r => plainT(r.h).length <= 16) ? " inl" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc"){
    const G1 = s.gph;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${G1 ? " gph" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = lock && o.ok ? " right" : "", L = "ABCDEFGH"[i];
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${lock ? " disabled" : ""}${G1 ? ` aria-label="Graph ${L}${o.h.name ? ": " + esc(o.h.name) : ""}"` : ""}><span class="key">${L}</span>${G1 ? o.h.svg : `<span class="mo">${NB(o.h)}</span>`}</button>`;
    }).join("") + `</div>`;
  }
  const box = i => { const f = s.t === "eqn" ? { w:"eqnI" } : s.fields[i], m = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : esc(s.vals[i]);
    return `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" ${s.t === "eqn" ? 'inputmode="text" autocapitalize="none"' : f.frac || f.ans < 0 || f.neg ? 'inputmode="text"' : 'inputmode="decimal"'} autocomplete="off" autocorrect="off" spellcheck="false" value="${v}"${lock ? " readonly" : ""} aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}">${f.unit ? `<span class="unitS">${f.unit}</span>` : ""}`; };
  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);
  const nf = s.fields.some(f => f.frac) && !lock;
  return s.tpl.split("|").map(L => `<div class="eqLine">${NB(L).replace(/@(\d)@/g, (m, d) => box(+d))}</div>`).join("") + (nf ? `<div class="typeHint">Type a fraction with a slash, like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");
}
function paint(){
  const it = cur(); if(!it) return;
  Calc.sync(it); loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0], qLen = plainT(it.q || "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.gph ? " isGph" : ""}${["bd"].includes(s.t) ? " isPlot" : ""}${s.t === "mb" || s.t === "wk" ? " isMb is-" + s.t : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}${s.t === "form" ? " isForm" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (isDone(s) ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + (it.keys && it.calc && isDone(s) && Calc.atLevel() ? `<button class="calcInline keysB" type="button" data-keys="${keyList(it.keys)}" title="Watch the MMT-100AU press these keys">${CALC_ICO}<span>Press <b>${keyShow(it.keys)}</b></span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it); bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = 1; }
  fitEqs(); paintModel(); if(fitBoard()) paintModel(); fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its picture gives up the room */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(body0) body0.style.zoom = "";
  if(!side && body0) { body0.classList.remove("side", "tight", "tighter"); if(cur().sideBy && window.innerWidth > 980) body0.classList.add("side"); }
  document.body.classList.remove("tall");
  const svg = [...card.querySelectorAll(".qPic > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  if(window.innerWidth <= 980) return;
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(150, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall: the choices go beside the picture */
  if(!side && body0 && (body0.classList.contains("isMC") && !body0.classList.contains("isGph")) && svg && svg.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
  /* a long form with its explanation: a little smaller, before the page may scroll */
  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);
  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);
}
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(isDone(s)){ next(); return; }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], ne = allI.slice(allI.indexOf(inp) + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(ne){ ne.focus(); return; } check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const [i, v] = b.dataset.cf.split("|"); s.picks[+i] = v; b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); /* the first choice of some forms decides what the other lines ask for */ if(s.alt && i === "0" && s.rows[0].ans !== v){ swapAlt(cur(), s, v); paint(); const n = $("qCard").querySelector(`[data-cf="0|${v}"]`); if(n) n.focus({ preventScroll:true }); return; } if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "plot" && !isDone(s)) bindPlot(s);
  if(!isDone(s)){ if(s.t === "bd") bindBd(it, s); }
  if(s.t === "mb" || s.t === "wk" || card.querySelector("input[data-mb]")) bindMb(it, s);
  card.querySelectorAll("[data-keys]").forEach(b => b.addEventListener("click", () => Calc.play(b.dataset.keys.split(","))));
}
/* points that snap to the grid; the same place again takes it away; with every point used, the last one moves */
function bindPlot(s){
  const svg = $("plotS"), o = s.plane, g = planeGeo(o), [sx, sy] = o.snap || [g.xg, g.yg], sn = (v, d, a, b) => r6(clamp(Math.round(v / d) * d, a, b));
  const redraw = () => { $("plotG").innerHTML = plotInner(s); $("plotM").innerHTML = plotMsg(s); $("plotX").disabled = !s.pts.length; };
  const put = p => { s.first !== null && (s.pts = s.pts.slice()); const i = s.pts.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9); if(i >= 0) s.pts.splice(i, 1); else { if(s.pts.length >= s.n) s.pts.pop(); s.pts.push(p); } redraw(); };
  const at = e => { const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, z = Math.min(r.width / vb.width, r.height / vb.height), px = (e.clientX - r.left - (r.width - vb.width * z) / 2) / z, py = (e.clientY - r.top - (r.height - vb.height * z) / 2) / z, [x, y] = g.un(px, py); return [x, y]; };
  svg.addEventListener("click", e => { const [x, y] = at(e), [x0, x1, y0, y1] = o.win; if(x < x0 - g.xg * .6 || x > x1 + g.xg * .6 || y < y0 - g.yg * .6 || y > y1 + g.yg * .6) return; s.curP = null; put([sn(x, sx, x0, x1), sn(y, sy, y0, y1)]); });
  svg.addEventListener("keydown", e => {
    const d = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key], [x0, x1, y0, y1] = o.win;
    if(d){ e.preventDefault(); const c = s.curP || [sn(0, sx, x0, x1), sn(0, sy, y0, y1)]; s.curP = [sn(c[0] + d[0] * sx, sx, x0, x1), sn(c[1] + d[1] * sy, sy, y0, y1)]; redraw(); }
    else if((e.key === "Enter" || e.key === " ") && s.curP){ e.preventDefault(); put(s.curP.slice()); }
  });
  $("plotX").addEventListener("click", () => { s.pts = []; redraw(); });
}
function pickOpt(i){
  const it = cur(), s = it.steps[0]; if(s.t !== "mc" || isDone(s)) return;
  s.sel = i; $("qCard").querySelectorAll(".mcOpt").forEach(x => { x.classList.toggle("on", +x.dataset.opt === i); x.classList.remove("wrong"); });
}
function focusAnswer(){ const el = $("qCard").querySelector("input[data-v]:not([readonly]), input[data-mb]:not([readonly])"); if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true }); }
/* a message that the explanation says again is said once */
function once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\.$/, ""); return m && w.includes(m) ? w : t; }
const EXTRA = new Set(["oth", "rule", "live", "same", "batch", "rest", "who", "chk", "again", "free", "read", "back", "small", "what"]);
function landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }
function settle(it, ok){
  { const z = it.steps[0]; if(z.alt && z.rows.length === 1) swapAlt(it, z, z.def); }
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step; loadModel(it, true);
  if(it.after){ MS.step = landM(it); MS.pr = 1; }
  else if(ok){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = landM(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0]; if(isDone(s)) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; setPrompt(NB(res.nudge), "warn"); return; }
  s.nudgeText = null; s.tries = (s.tries || 0) + 1; s.marks = res.marks || null; s.last = res.ok; s.fixText = res.fix; s.curP = null;
  if(s.first === null){ s.first = res.ok; settle(it, res.ok); if(res.ok) confetti(1); }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function skipStep(s){ if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } }
function next(){
  const it = cur();
  if(!it.settled){ it.steps.forEach(skipStep); settle(it, false); }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height && window.innerWidth > 700) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 236, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "pw-note":"Index notation", "pw-word":"Base, index and exponent", "pw-val":"What a power is worth", "pw-next":"One more, or one less, on the index", "pw-shape":"Squared and cubed", "pw-ten":"Powers of 10", "pw-ord":"Powers in the order of operations", "pw-cmp":"Comparing powers", "pw-miss":"A missing base or index", "pw-make":"One number as a power in two ways", "pw-asn":"Powers: always, sometimes or never", "pw-mis":"Powers: explaining what went wrong",
  "pf-test":"Divisibility tests", "pf-gap":"A missing digit", "pf-prime":"Prime or composite", "pf-tree":"Factor trees", "pf-idx":"Prime factors in index form", "pf-read":"Reading a number from its prime factors", "pf-sq":"Square and cube numbers from their prime factors", "pf-make":"Making a number that fits", "pf-asn":"Prime factors: always, sometimes or never", "pf-mis":"Prime factors: explaining what went wrong",
  "rt-mean":"What a root asks", "rt-sq":"Square roots", "rt-cb":"Cube roots", "rt-undo":"Going back from a square or a cube", "rt-btw":"Which whole numbers a root is between", "rt-mark":"Marking a root on the times table chart", "rt-est":"Estimating a root", "rt-calc":"Roots on the calculator", "rt-exact":"Exact or about", "rt-cut":"The square of a product", "rt-prod":"The root of a product", "rt-ord":"How far the root sign goes", "rt-both":"Square and cube numbers", "rt-make":"Making a number with a given root", "rt-asn":"Roots: always, sometimes or never", "rt-mis":"Roots: explaining what went wrong",
  "il-both":"Working out both sides", "il-mul":"Multiplying powers", "il-div":"Dividing powers", "il-pow":"A power of a power", "il-zero":"An index of 0", "il-which":"Choosing what to do with the indices", "il-join":"Which powers can be joined", "il-miss":"Missing indices", "il-mix":"Two laws together", "il-base":"Changing the base", "il-make":"Making powers that fit", "il-asn":"Index laws: always, sometimes or never", "il-mis":"Index laws: explaining what went wrong"
};
const SUB = {
  pw:"Ten questions about powers. The little number counts how many of the base are multiplied.",
  pf:"Ten questions about what goes into a number, and what it is made of. Try each one without dividing first.",
  rt:"Ten questions about roots. A square root is how long the edge of a square is, and a cube root is how long the edge of a cube is.",
  il:"Ten questions about powers that are multiplied, divided and raised to a power. Every number is a number: there are no letters.",
  mix:"Ten questions from the whole topic: three on powers, two on prime factors, three on roots and two on the index laws."
};
const DESC = {
  pw:{ sweet:"Small powers, drawn as circles and squares. The model sits beside you.", mild:"Write powers yourself, powers of 10, and which power is larger.", medium:"Two bases in one answer, missing numbers, and powers with +, − and ×.", spicy:"Brackets, larger numbers, one number as a power in two ways, and always, sometimes or never." },
  pf:{ sweet:"Tests for 2, 5 and 10. Build factor trees on the screen for numbers up to 70.", mild:"Tests for 3, 4 and 6. Type the factors of larger numbers, and use the index form.", medium:"Type the index form yourself. Find missing digits and missing parts of a tree.", spicy:"Large numbers with no tree to start from, make a number that fits, and always, sometimes or never." },
  rt:{ sweet:"Whole number roots, and the two numbers a root is between. Mark one on a times table chart.", mild:"Closer marks on the chart, exact or about, and a square cut into four parts.", medium:"Estimate to one decimal place, use the calculator, and say which rules are true for roots.", spicy:"Large numbers and numbers less than 1, how far the bar goes, and always, sometimes or never." },
  il:{ sweet:"Rows of tiles, joined, paired up and copied. The model sits beside you.", mild:"Write single powers, climb the ladder, and spot which powers can’t be joined.", medium:"Missing indices, two laws in one question, and an index of 0 with + and −.", spicy:"Change 8 or 9 into a power first, add equal powers, and always, sometimes or never." },
  mix:{ sweet:"A little of everything, with the models beside you.", mild:"Powers, factor trees, roots and laws, with larger numbers.", medium:"Missing numbers, estimates and two steps in one question.", spicy:"The hardest questions from all four quizzes." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg", "√":"sqrt", "π":"pi", "²":"sq", "^":"pow" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/\^/g, " xʸ ").replace(/=/g, " =");
const CALC_KEY = "mmt.indicesQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null, may = false;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const frame = () => $("calcFrame");
  const api = () => { try{ const w = frame().contentWindow; return w && w.MMTCalc ? w.MMTCalc : null; } catch(e){ return null; } };
  function size(){
    const el = $("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const low = innerHeight < 520; el.querySelectorAll(".cTitle, .calcNote").forEach(x => { x.style.display = low ? "none" : ""; }); el.querySelector(".calcHead").style.justifyContent = low ? "space-between" : "";
    const h = Math.round(Math.min(innerHeight - (el.offsetHeight - frame().offsetHeight) - 24, clamp((small ? innerHeight * .62 : innerHeight - 150), 360, 640)));
    el.style.setProperty("--ch", h + "px");
    el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){
    if(!allowed) return;
    const b = $("calcPut"); if(b) b.disabled = !lastInput || lastInput.readOnly || !document.contains(lastInput);
  }
  /* is there a calculator at this level, and on this question? */
  const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);
  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $("calcBtn"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle("off", !may); b.setAttribute("aria-disabled", String(!may)); b.title = may ? "Calculator on or off (C)" : "No calculator for this one"; if(open && !may) toggle(false, true); }
  function toggle(on, quiet){
    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. The numbers are chosen so that you can do it without.", "warn"); return; }
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", CALC_URL);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); }
  }
  /* a question's keys, pressed on this calculator */
  function play(keys){ if(!allowed || !may) return; if(!open) toggle(true); let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true, gap:380, deg:false }); return; } if(++n < 60) setTimeout(go, 100); }; go(); }
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
    set(lastInput, String(+v.toPrecision(10)));
    lastInput.focus({ preventScroll:true });
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    $("calcPut").addEventListener("mousedown", e => e.preventDefault());
    $("calcPut").addEventListener("click", putInAnswer);
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      if(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !$("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    void saved; $("calcBtn").hidden = true;
    paint();
  }
  return { build, toggle, paint, play, allowed, sync, atLevel, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items, score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length, cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none"; if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq && !it.after && it.stop !== it.start); return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv(), pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").innerHTML = `<span class="cS"><b>${s.score} / ${s.total}</b></span>`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  const k = CATS.filter(c => s.cats[c]);
  $("certTalk").textContent = k.every(c => s.cats[c][0] === s.cats[c][1]) ? "Every kind of question right first time." : "The list shows which kinds of question to practise next.";
  $("certBreak").innerHTML = k.length ? `<div class="cbCols">${k.map(c => `<div class="cbL"><span>${CAT_NAMES[c]}</span><b class="${s.cats[c][0] === s.cats[c][1] ? "full" : ""}">${s.cats[c][0]} / ${s.cats[c][1]}</b></div>`).join("")}</div>` : "";
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(skipStep); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%"; $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed || lowL(Q.levelKey) || !Q.items.some(z => z.calc) ? "off" : Q.calcUsed ? "used" : "unused")]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"algebra", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const W = innerWidth, H = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:W * (.15 + Math.random() * .7), y:-20 - Math.random() * H * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < H + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
function buildLevelList(){
  $("lvlSub").innerHTML = SUB[CFG.scope];
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(Q.i > 0){ Q.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(Q.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

Calc.build();
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintKey = ""; if(fitBoard()) paintModel(); fitPic(); });

/* a small surface for the automated checks; nothing in the page reads it */
window.__IXQ__ = { tidyS, readX, readQ, wkRead, solveFor:e => true ? null : ({ v:vOf(e), best:bestW(e), min:pathK(e).length, q:"Solve " + EQ(e) + ".", why:() => chkS(e, vOf(e)), whyW:() => SOLVE(e) + chkS(e, vOf(e)), slip:(b, z) => slipOf(b.l + " = " + b.r, z) }), MMT_MATHBOX, scPcs:() => typeof scPcs === "undefined" ? null : scPcs, dimS:() => [SCW, SCH], Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
