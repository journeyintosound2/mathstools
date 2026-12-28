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
ENG.ln = (function(HOOK){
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
     WHAT IS THE LITTLE NUMBER DOING?: settings
     ===================================================================== */
  const STORE = "mmt.littleNumber.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Grow it", 2:"Row, square, cube", 3:"Powers of 10", 4:"What does it belong to?" };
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


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Ben", "Priya", "Noah", "Zara", "Leo", "Isla"];
  const pw = (b, n) => H(`${b}^{${n}}`), T_ = (b, n) => n > 4 ? LG(H(timesS(b, n))) : H(timesS(b, n)), LG = h => h.replace('class="nw eqn"', 'class="eqn lg"').replace(/ ([×+]) /g, " $1 \u200b"), V_ = (b, n) => nS(pwV(b, n)), low1 = z => z.charAt(0).toLowerCase() + z.slice(1), tms = n => n === 1 ? "once" : n === 2 ? "twice" : `${wN(n)} times`;
  /* a question with numbers for answers: the right one, then wrong ones; any that come to the same number are left out */
  function askN(q, v, yes, L, o){ const seen = new Set([v]), out = [[nS(v), Yes(yes)]]; L.forEach(z => { if(!z || !isFinite(z[0]) || z[0] < 0 || seen.has(z[0]) || out.length > 2) return; seen.add(z[0]); out.push([nS(z[0]), z[1]]); }); return askD(q, out, o); }
  const okd = id => { const s = ST[IDX[id]]; return IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && (s.ask ? S.votes[id] != null && rightA(s.ask, S.votes[id]) : S.pr > .6)); };
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  /* the two parts of a power, named */
  const nameP = (b, n) => `<span class="nmP"><span class="b">base<small>what is multiplied</small></span><span class="p">${pw(b, n)}</span><span class="i">index<small>how many of them</small></span></span>`;
  /* the calculator's keys: a line of them, and a button that presses them on the MMT-100AU */
  const KC = { pow:["xʸ"], sq:["x²"], mul:["×"], eq:["=", "eq"], add:["+"], sub:[MINUS], po:["("], pc:[")"] }, keysOf = s => [...String(s)].map(z => z === "×" ? "mul" : z), keysH = K => `<span class="keys">${K.map(k => `<span class="kc ${KC[k] ? KC[k][1] || "" : "d"}">${KC[k] ? KC[k][0] : k}</span>`).join("")}</span>`;
  const keyRow = (K, res) => `<div class="kRow">${keysH(K)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-act="keys" data-v="${K.join(",")}">&#9654; Press</button></div>`;

  /* =====================================================================
     THE QUESTIONS
     1  { k:"gw", b, n, nt } grow b^n (nt: the short way of writing it comes first) · { k:"cmp", a:[b, n], c:[b, n] } which is bigger? · { k:"ways", b, n } a number that is a power in more than one way · { k:"mis", b, n, z:"b" | "n" } one number is missing
     2  { k:"st", b } stack it · { k:"pk", b } which picture, and how many · { k:"cal", b, n } from one index to the next, and the calculator · { k:"sh", b } which shape comes next
     3  { k:"ten", n } · { k:"nm", n } a number with a name · { k:"ax", a, n } a × 10^n · { k:"ex", N } a number written out · { k:"sp", a, n } (a × 10)^n, such as 20³
     4  { k:"tm", a, n } a × n² · { k:"pl", c, n } c + n² · { k:"mi", c, n } c − n² · { k:"mix", c, a, n, o } c ± a × n² · { k:"put", c, a, n } put the brackets in
     ===================================================================== */
  const NM = { 2:"one hundred", 3:"one thousand", 4:"ten thousand", 5:"one hundred thousand", 6:"one million" };
  const PAIRS = [[2, 5, 5, 2], [2, 3, 3, 2], [3, 4, 4, 3], [2, 6, 6, 2], [2, 4, 4, 2], [2, 5, 3, 3], [2, 6, 4, 3], [3, 3, 5, 2], [2, 5, 6, 2], [3, 4, 9, 2], [7, 2, 2, 6], [3, 4, 7, 2], [10, 2, 3, 4], [4, 3, 7, 2], [5, 3, 10, 2], [2, 5, 5, 2]];
  const NEED = [[5, 3, "b"], [4, 3, "b"], [3, 3, "b"], [7, 2, "b"], [9, 2, "b"], [11, 2, "b"], [2, 5, "n"], [3, 4, "n"], [2, 6, "n"], [5, 3, "n"], [4, 3, "n"], [3, 4, "b"], [8, 2, "b"]];
  function mk1(l){
    if(l === "sweet"){ const [b, n] = pick([[2, 3], [2, 4], [3, 3], [4, 3], [3, 2], [5, 2], [2, 3], [4, 2]]); return { k:"gw", b, n }; }
    if(l === "mild"){ const [b, n] = pick([[3, 4], [2, 5], [4, 3], [5, 3], [2, 4], [3, 3], [6, 2], [7, 2], [10, 2], [2, 6]]); return { k:"gw", b, n, nt:1 }; }
    if(l === "med"){ const p = pick(PAIRS), sw = Math.random() < .5; return { k:"cmp", a:sw ? [p[2], p[3]] : [p[0], p[1]], c:sw ? [p[0], p[1]] : [p[2], p[3]] }; }
    if(Math.random() < .35){ const [b, n] = pick([[2, 6], [3, 4], [2, 4]]); return { k:"ways", b, n }; } const [b, n, z] = pick(NEED); return { k:"mis", b, n, z };
  }
  const mk2 = l => l === "sweet" ? { k:"st", b:rnd(3, 5) } : l === "mild" ? { k:"pk", b:rnd(4, 10) } : l === "med" ? (([b, n]) => ({ k:"cal", b, n }))(pick([[7, 3], [6, 3], [8, 3], [9, 3], [5, 4], [4, 4], [4, 5], [3, 5], [6, 4], [2, 6], [3, 6]])) : { k:"sh", b:pick([2, 3, 4]) };
  const mk3 = l => l === "sweet" ? { k:"ten", n:3 } : l === "mild" ? { k:"nm", n:rnd(4, 6) } : l === "med" ? Math.random() < .5 ? { k:"ax", a:rnd(2, 6), n:rnd(3, 5) } : { k:"ex", N:until(() => rnd(2, 6) * 1000 + rnd(2, 6) * 100 + rnd(2, 6) * 10 + rnd(1, 9), n => new Set(String(n)).size === 4, 4325) } : (([a, n]) => ({ k:"sp", a, n }))(pick([[2, 3], [3, 2], [4, 2], [3, 3], [5, 2], [2, 2], [6, 2]]));
  function mk4(l){
    if(l === "sweet") return until(() => ({ k:"tm", a:rnd(2, 3), n:rnd(3, 5) }), q => q.a !== q.n, { k:"tm", a:2, n:4 }); if(l === "mild"){ if(Math.random() < .55) return until(() => ({ k:"pl", c:rnd(2, 7), n:rnd(3, 5) }), q => q.c !== q.n && q.c + q.n !== q.n * q.n, { k:"pl", c:4, n:3 }); const n = rnd(3, 4); return { k:"mi", c:n * n + rnd(1, n === 3 ? 6 : 4), n }; }
    if(l === "med"){ if(Math.random() < .6) return until(() => ({ k:"mix", c:rnd(2, 9), a:rnd(2, 4), n:rnd(3, 5), o:"+" }), q => (q.c + q.a) * q.n * q.n < 250 && new Set([q.c, q.a, q.n]).size === 3 && q.c !== q.n * q.n * (q.a - 1) && q.c + q.a !== q.n * q.n, { k:"mix", c:5, a:2, n:3, o:"+" }); return until(() => ({ k:"mix", c:pick([20, 24, 30, 32, 40, 50, 60]), a:rnd(2, 4), n:rnd(3, 4), o:"-" }), q => q.a !== q.n && q.c > q.a * q.n * q.n && q.c - q.a * q.n * q.n < 40 && q.c - q.a !== q.a * q.n * q.n && q.c - q.a !== q.n * q.n, { k:"mix", c:20, a:2, n:3, o:"-" }); }
    return until(() => ({ k:"put", c:rnd(2, 6), a:rnd(2, 3), n:rnd(3, 4) }), q => new Set(putV(q)).size === 4 && Math.max(...putV(q)) <= 400 && new Set([q.c, q.a, q.n]).size === 3, { k:"put", c:5, a:2, n:3 });
  }
  const putV = q => [q.c + q.a * q.n * q.n, (q.c + q.a) * q.n * q.n, q.c + (q.a * q.n) ** 2, (q.c + q.a * q.n) ** 2];
  function derive(q){
    const k = q.k; if(q.tab === 1){ if(k === "cmp"){ const v = pwV(...q.a), w = pwV(...q.c); return { v, w, big:v > w ? "a" : v < w ? "c" : "s" }; } const v = pwV(q.b, q.n); return { v, m:q.b * q.n, dr:pwV(q.b, q.n + 1) <= 130 }; }
    if(q.tab === 2){ const n = q.n || 3; return { s:q.b * q.b, c:pwV(q.b, 3), v:pwV(q.b, n), p:pwV(q.b, n - 1) }; }
    if(q.tab === 3){ if(k === "ex") return { D:[...String(q.N)].reverse().map(Number) }; return { v:k === "ax" ? q.a * pwV(10, q.n) : k === "sp" ? pwV(q.a * 10, q.n) : pwV(10, q.n) }; }
    const s = q.n * q.n; if(k === "tm") return { s, v:q.a * s, w:(q.a * q.n) ** 2 }; if(k === "pl") return { s, v:q.c + s, w:(q.c + q.n) ** 2 }; if(k === "mi") return { s, v:q.c - s, w:(q.c - q.n) ** 2 }; if(k === "mix") return { s, p:q.a * s, v:q.o === "+" ? q.c + q.a * s : q.c - q.a * s, w:q.o === "+" ? (q.c + q.a) * s : (q.c - q.a) * s }; return { s, V:putV(q), v:putV(q)[0] };
  }
  const qSig = q => JSON.stringify([q.tab, q.k, q.b, q.n, q.nt, q.z, q.a, q.c, q.o, q.N]);
  const okQ = () => ({ ok:true });
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = {
    1:{ sweet:{ k:"gw", b:2, n:3 }, mild:{ k:"gw", b:3, n:4, nt:1 }, med:{ k:"cmp", a:[2, 5], c:[5, 2] }, spicy:{ k:"ways", b:2, n:6 } },
    2:{ sweet:{ k:"st", b:4 }, mild:{ k:"pk", b:5 }, med:{ k:"cal", b:7, n:3 }, spicy:{ k:"sh", b:3 } },
    3:{ sweet:{ k:"ten", n:3 }, mild:{ k:"nm", n:6 }, med:{ k:"ax", a:3, n:4 }, spicy:{ k:"sp", a:2, n:3 } },
    4:{ sweet:{ k:"tm", a:2, n:3 }, mild:{ k:"pl", c:5, n:3 }, med:{ k:"mix", c:5, a:2, n:3, o:"+" }, spicy:{ k:"put", c:5, a:2, n:3 } }
  };
  function atLev(t, l, i){ if(!FIRST[1][l]) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = () => ["MA4-IND-C-01", "Index notation: base, index, power and exponent"];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a && a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); if(o && typeof o.say === "string") o.say = nwS(o.say); add1(id, t, tip, o); }; [steps1, steps2, steps3, steps4][q.tab - 1](add, q, R, set); add("live", "Explore", ["Change the base, then the index. Which one makes it grow faster?", "Change the base and the index. Which shape comes next?", "Change the index. What happens to the shape, and to the zeros?", "Move the brackets, or change the numbers. What is squared?"][q.tab - 1], liveD()); }
  const gc = (...P) => ({ m:"gc", P }), gp = (b, n, cap, rg) => ({ b, n, cap, rg }), ad = (b, k, cap) => ({ add:true, b, k, cap });
  const eqC = (b, n) => `${timesS(b, n)} = ${V_(b, n)}`;

  /* ---------------- 1: grow it ---------------- */
  function steps1(add, q, R, set){ ({ gw:growS, cmp:cmpS1, ways:waysS, mis:misS })[q.k](add, q, R, set); }
  function growQ(add, b, j, o){   // from j − 1 to j
    const v = pwV(b, j), p = pwV(b, j - 1), P0 = gc(gp(b, j - 1, j > 2 ? eqC(b, j - 1) : `${b} dots`)), P1 = gc(gp(b, j, eqC(b, j)));
    add("g" + j, j === 2 ? `Make ${b} of it` : `Make ${b} of all of that`, j === 2 ? "Think first, then count." : "Everything on the board, not just the last part.", { st0:P0, dur:900, ask:Object.assign(askN(j === 2 ? `Here is a ring with ${b} dots. Make ${b} of these rings. How many dots will there be?` : `Now make ${b} of <b>all of that</b>. How many dots will there be?`, v, `${b} × ${nS(p)} = ${nS(v)}.`, [[p + b, j === 2 ? `Make ${b} rings, with ${b} dots in each one.` : `That is only ${b} more dots. This is ${b} of everything: ${b} × ${nS(p)}.`], [b * j, `That is ${j} rings of ${b}. This is ${b} of everything: ${b} × ${nS(p)}.`], [p + 1, `That is one more dot. This is ${b} of everything: ${b} × ${nS(p)}.`], [b * (j + 1), `That is ${j + 1} rings of ${b}. This is ${b} × ${nS(p)}.`], [v + b, `Count again: ${b} × ${nS(p)}.`]]), { ms:1900 }), stV:x => x === "a" ? P1 : P0, w:[LINE(`${T_(b, j)} = ${nS(v)}`, { gate:"g" + j })] });
  }
  function growS(add, q, R, set){
    const { b, n } = q, { v, m } = R, big = gc(gp(b, n, eqC(b, n))), who = WHO[hsh(b + "/" + n) % 6], same = v === m;
    if(q.nt) add("rd", "Write it in full", "What does the little number tell you?", { st0:gc(gp(b, 1, `${b} dots`)), ask:askD(`What is ${pw(b, n)}, written in full?`, [[T_(b, n), Yes(`${wN(n)} ${b}s, multiplied.`)], same ? null : [H(`${b} × ${n}`), `That is ${wN(n)} ${b}s <b>added</b>. The little ${n} counts ${b}s that are multiplied.`], n !== b && pwV(n, b) !== v ? [T_(n, b), `That has ${wN(b)} ${n}s in it. The large number, ${b}, is the one that is multiplied.`] : n > 2 ? [T_(b, n - 1), `That is only ${wN(n - 1)} ${b}s. The little ${n} says there are ${wN(n)}.`] : [H(`${b} + ${n}`), `Nothing is added. The little ${n} counts ${b}s that are multiplied.`], [H(Array(n).fill(b).join(" + ")), `Those ${b}s are added. In ${pw(b, n)} they are multiplied.`], [T_(b, n + 1), `That is ${wN(n + 1)} ${b}s. The little ${n} says there are ${wN(n)}.`]]), w:[LINE(`${pw(b, n)} = ${T_(b, n)}`, { gate:"rd" })] });
    for(let j = 2; j <= n; j++){ if(j === 2 && !q.nt || j === 3 && !(q.nt && n > 3) || j === n) growQ(add, b, j); else add("g" + j, j === 2 ? `Make ${b} of it` : `Make ${b} of all of that`, `${b} × ${V_(b, j - 1)} = ${V_(b, j)}`, { st0:gc(gp(b, j, eqC(b, j))), dur:1900, say:`${j === 2 ? `${b} rings, with ${b} dots in each one` : `${b} of everything: ${b} × ${V_(b, j - 1)}`}. That is ${V_(b, j)} dots.`, w:[LINE(`${T_(b, j)} = ${V_(b, j)}`)] }); }
    if(!same) add("cmp", "Put them side by side", "One of them multiplies. What does the other one do?", { dur:1500, st0:gc(gp(b, n, eqC(b, n)), ad(b, n, `${b} × ${n} = ${m}`)), ask:askD(`Beside it is ${H(`${b} × ${n}`)}. What is the difference?`, [[`One multiplies by ${b} each time. The other adds ${b} each time`, Yes(`${b} × ${n} is ${Array(n).fill(b).join(" + ")}.`)], [`Nothing. They both use ${b} and ${n}`, `Count the dots: ${nS(v)} and ${m}.`], ["One is only drawn larger", `The size of the picture isn’t the point. Count the dots: ${nS(v)} and ${m}.`]]), w:[LINE(`${H(`${b} × ${n}`)} = ${m}`, { gate:"cmp" })] });
    const sg = n - 1; if(!q.nt) add("nm", "A short way to write it", "Count the numbers, then count the × signs.", { st0:big, dur:800, ask:askD(`${T_(b, n)} is long to write, so we write ${pw(b, n)}. What does the little ${n} count?`, [[`How many ${b}s are multiplied`, Yes(`there are ${wN(n)} of them.`)], ["How many times we multiplied", `Count the × signs. There ${sg === 1 ? "is only one" : `are only ${wN(sg)}`}. The little ${n} counts the ${b}s.`], ["How many dots are in each small ring", `That is ${b}, the number that is written large.`]]), w:[LINE(`${T_(b, n)} = ${pw(b, n)}`, { gate:"nm", ans:true })] });
    const x = [5, 7, 6, 8].find(z => z !== b), y = [2, 3, 4].find(z => z !== n && z !== b); add("wd", "The two parts have names", "Which one is multiplied? Which one counts?", { st0:big, dur:600, ask:askN(`${b} is the <b>base</b>. The little ${n} is the <b>index</b>. It is also called the <b>power</b> or the <b>exponent</b>. Which number is the base in ${pw(x, y)}?`, x, `${pw(x, y)} is ${wN(y)} ${x}s, multiplied.`, [[y, `That is the index. It counts the ${x}s.`], [pwV(x, y), `That is what ${pw(x, y)} is worth.`]]), w:[LINE(nameP(b, n))] });
    const g1 = R.dr ? gc(gp(b, n + 1, `${b}^{${n + 1}} = ${V_(b, n + 1)}`)) : null; add("nx", "One more on the index", "What happens to all of the dots?", { st0:gc(gp(b, n, `${b}^{${n}} = ${nS(v)}`)), dur:700, ask:Object.assign(askD(`The index goes up by 1, from ${pw(b, n)} to ${pw(b, n + 1)}. What happens to the number of dots?`, [[`There are ${b} times as many`, Yes(`${b} × ${nS(v)} = ${V_(b, n + 1)}.`)], [`There are ${b} more`, `${b} more would be ${nS(v)} + ${b} = ${nS(v + b)}. One more ${b} is <b>multiplied</b>.`], ["There is 1 more", `The index has 1 more. That means one more ${b} to multiply by.`]]), { ms:1900 }), stV:g1 ? z => z === "a" ? g1 : gc(gp(b, n, `${b}^{${n}} = ${nS(v)}`)) : null, w:[LINE(`${pw(b, n + 1)} = ${H(`${b} × ${nS(v)}`)} = ${V_(b, n + 1)}`, { gate:"nx" })] });
    if(set.what) add("one", "And an index of 1?", `How many ${b}s are there?`, { st0:gc(gp(b, 1)), dur:1300, ask:askN(`What is ${pw(b, 1)}?`, b, `there is one ${b}, and nothing to multiply it by.`, [[1, `The index counts the ${b}s. There is one ${b}, so it is worth ${b}.`], [b + 1, `Nothing is added. There is one ${b}.`], [0, `There is one ${b}.`]]) });
    if(set.tem && !same) add("bad", "A tempting answer", "Write it in full and see.", { st0:gc(gp(b, n, eqC(b, n)), ad(b, n, `${b} × ${n} = ${m}`)), dur:900, ask:askD(`${who} says: “${pw(b, n)} is ${m}.” What went wrong?`, [[`${who} worked out ${H(`${b} × ${n}`)}`, Yes(`${pw(b, n)} = ${T_(b, n)} = ${nS(v)}.`)], [`It should be ${b + n}`, `That is ${b} + ${n}. ${pw(b, n)} is ${T_(b, n)}.`], ["Nothing", `Count the dots: ${pw(b, n)} is ${nS(v)}, not ${m}.`]]) });
  }
  function cmpS1(add, q, R, set){
    const [b, n] = q.a, [c, m] = q.c, { v, w, big } = R, A = pw(b, n), C = pw(c, m), two = gc(gp(b, n, `${b}^{${n}} = ${nS(v)}`), gp(c, m, `${c}^{${m}} = ${nS(w)}`)), W3 = { a:A, b:C, c:"the same" }, rt = big === "a" ? "a" : big === "c" ? "b" : "c", swp = b === m && n === c;
    add("call", "Say what you think", "No working yet.", { st0:gc(gp(b, 1, `${b} dots`), gp(c, 1, `${c} dots`)), dur:700, ask:{ q:`Which is bigger, ${A} or ${C}?`, opts:[["a", A], ["b", C], ["c", "They are the same"]], ok:rt, hold:true, keep:true, why:{} } });
    add("wa", "Write the first one in full", "Which number is multiplied, and how many of them are there?", { ask:askD(`What is ${A}, written in full?`, [[T_(b, n), Yes(`${wN(n)} ${b}s, multiplied.`)], b * n !== v ? [H(`${b} × ${n}`), `That is ${wN(n)} ${b}s added. Here they are multiplied.`] : null, n !== b && pwV(n, b) !== v ? [T_(n, b), `That has ${n}s in it. The large number is the one that is multiplied.`] : n > 2 ? [T_(b, n - 1), `That is only ${wN(n - 1)} ${b}s. The little ${n} says there are ${wN(n)}.`] : null, [H(Array(n).fill(b).join(" + ")), "Here they are multiplied, not added."], [T_(b, n + 1), `That is ${wN(n + 1)} ${b}s. The little ${n} says there are ${wN(n)}.`]]), w:[LINE(`${A} = ${T_(b, n)}`, { gate:"wa" })] });
    const wr = (b, n, v) => [[b * n, `That is ${b} × ${n}. This is ${T_(b, n)}.`], [pwV(b, n - 1), `That is ${pw(b, n - 1)}. There is one more ${b} to multiply by.`], [v + b, `Work it out in steps: ${n > 2 ? `${b} × ${b} = ${b * b}, then × ${b} again` : `${b} × ${b}`}.`], [v * b, `That is ${pw(b, n + 1)}: one ${b} too many.`]];
    add("va", "Grow it", `Multiply by ${b}, again and again.`, { st0:gc(gp(b, 1, `${b} dots`)), dur:900, ask:Object.assign(askN(`What is ${A} worth?`, v, `${T_(b, n)} = ${nS(v)}.`, wr(b, n, v)), { ms:900 }), stV:z => z === "a" ? gc(gp(b, n, eqC(b, n))) : gc(gp(b, 1, `${b} dots`)), w:[LINE(`${A} = ${nS(v)}`, { gate:"va" })] });
    add("vb", "Now the other one", `Multiply by ${c} this time.`, { st0:gc(gp(c, 1, `${c} dots`)), dur:900, ask:Object.assign(askN(`What is ${C} worth?`, w, `${T_(c, m)} = ${nS(w)}.`, wr(c, m, w)), { ms:900 }), stV:z => z === "a" ? gc(gp(c, m, eqC(c, m))) : gc(gp(c, 1, `${c} dots`)), w:[LINE(`${C} = ${T_(c, m)}`, { gate:"vb" }), LINE(`${C} = ${nS(w)}`, { gate:"vb" })] });
    const e = v > w ? "&gt;" : v < w ? "&lt;" : "="; add("who", "Which is bigger?", "Compare the dots.", { st0:two, dur:1200, back:calledBack("call", W3, rt), say:() => `${nS(v)} ${v === w ? "and" : v > w ? "is more than" : "is less than"} ${nS(w)}${v === w ? " are the same" : ""}, so ${v === w ? `${A} and ${C} are the same` : `${v > w ? A : C} is bigger`}.${verdict("call", W3, rt)}`, w:[LINE(`${A} ${e} ${C}`, { ans:true })] });
    if(v === w){ const [sb, sn, lb, ln] = b < c ? [b, n, c, m] : [c, m, b, n], j = Math.round(Math.log(lb) / Math.log(sb)), rg = []; for(let i = j; i <= sn; i += j) rg.push(i); add("sm", "Why are they the same?", "Some of the rings have been rubbed out.", { st0:gc(gp(sb, sn, eqC(sb, sn))), dur:900, ask:askD(`Look inside ${pw(sb, sn)}. Where are the ${lb}s?`, [[`Each ${lb} is ${T_(sb, j)}`, Yes(`${wN(sn)} ${sb}s make ${wN(ln)} ${lb}s.`)], ["Swapping the two numbers never changes the answer", `Try ${pw(2, 3)} and ${pw(3, 2)}: 8 and 9.`], [`There aren’t any`, `Rub out some of the rings. Then each small ring holds ${lb} dots.`]]), stV:() => gc(gp(sb, sn, `${sb}^{${sn}} = ${lb}^{${ln}} = ${nS(v)}`, rg)), w:[LINE(`${pw(sb, sn)} = ${pw(lb, ln)}`, { gate:"sm" })] }); }
    if(set.what){ const v1 = pwV(b, n + 1), w1 = pwV(c, m + 1), up = v1 > w1, A1 = pw(b, n + 1), C1 = pw(c, m + 1); if(v1 !== w1) add("up", "One more on each index", "What is each one multiplied by?", { st0:two, dur:800, ask:askD(`Both indices go up by 1: ${A1} and ${C1}. Which is bigger now?`, [[up ? A1 : C1, Yes(`${nS(v)} × ${b} = ${nS(v1)}, and ${nS(w)} × ${c} = ${nS(w1)}.`)], [up ? C1 : A1, `${A1} is ${b} × ${nS(v)} = ${nS(v1)}. ${C1} is ${c} × ${nS(w)} = ${nS(w1)}.`], ["They are the same", `${A1} is ${b} × ${nS(v)} = ${nS(v1)}. ${C1} is ${c} × ${nS(w)} = ${nS(w1)}.`]]) }); if(!(swp && v === w)) add("sw", "Does the order matter?", "Swap the base and the index.", { st0:two, dur:500, ask:askD(`${pw(2, 3)} and ${pw(3, 2)}: are they the same?`, [["No: 8 and 9", Yes(`the base and the index have different jobs. ${pw(2, 4)} and ${pw(4, 2)} are the same, but that is unusual.`)], ["Yes: both are 6", `${pw(2, 3)} = 2 × 2 × 2 and ${pw(3, 2)} = 3 × 3.`], ["Yes, because 2 × 3 = 3 × 2", "That is true when you multiply them. An index isn’t multiplied by the base."]]) }); }
    if(set.tem && b * n !== v) add("bad", "A tempting answer", "Write it in full and see.", { st0:two, dur:500, ask:askD(`${WHO[hsh(v) % 6]} says: “${A} is ${b * n}.” What went wrong?`, [[`That is ${H(`${b} × ${n}`)}`, Yes(`${A} = ${T_(b, n)}.`)], [`It should be ${b + n}`, `That is ${b} + ${n}.`], ["Nothing", `${A} = ${T_(b, n)} = ${nS(v)}.`]]) });
  }
  function waysS(add, q, R, set){
    const { b, n } = q, { v } = R, V = nS(v), all = Array.from({ length:n }, (x, i) => i + 1), ev = j => { const L = []; for(let i = j; i <= n; i += j) L.push(i); return L; }, bare = gc(gp(b, n, `${V} dots`, []));
    add("w1", `Start with ${b}s`, `Divide by ${b} until you get to 1.`, { st0:bare, dur:700, ask:Object.assign(askN(`How many ${b}s are <b>multiplied</b> to make ${V}?`, n, `${T_(b, n)} = ${V}.`, [[v / b, `That is how many ${b}s are <b>added</b> to make ${V}.`], [n - 1, `${pw(b, n - 1)} = ${V_(b, n - 1)}. One more ${b} is needed.`], [n + 1, `${pw(b, n + 1)} = ${V_(b, n + 1)}. That is one ${b} too many.`]]), { ms:1100 }), stV:z => z === "a" ? gc(gp(b, n, eqC(b, n), all)) : bare, fin:() => gc(gp(b, n, eqC(b, n), all)), w:[LINE(`${V} = ${T_(b, n)}`, { gate:"w1" }), LINE(`${V} = ${pw(b, n)}`, { gate:"w1", ans:true })] });
    [2, 3].filter(j => n % j === 0 && n / j > 1).forEach(j => { const B = pwV(b, j), N = n / j; add("j" + j, j === 2 ? "Rub out every second ring" : "Leave every third ring", `Each small ring holds ${B} dots now.`, { st0:gc(gp(b, n, `${V} dots`, ev(j))), dur:1200, ask:askN(`The dots haven’t moved. Now each small ring holds ${B}. How many ${B}s are multiplied to make ${V}?`, N, `each ${B} uses up ${wN(j)} of the ${b}s, and ${n} ÷ ${j} = ${N}.`, [[v / B, `That is how many ${B}s are <b>added</b>.`], [n, `That is how many ${b}s there are. Each ${B} is ${T_(b, j)}.`], [N + 1, `${pw(B, N + 1)} = ${V_(B, N + 1)}. That is too many.`]]), stV:z => gc(gp(b, n, z === "a" ? eqC(B, N) : `${V} dots`, ev(j))), w:[LINE(`${V} = ${pw(B, N)}`, { gate:"j" + j, ans:true })] }); });
    const j = n === 6 ? 4 : 3, B = pwV(b, j); add("no", `What about ${B}s?`, `Each ${B} needs ${wN(j)} ${b}s.`, { st0:gc(gp(b, n, eqC(b, n), all)), dur:900, ask:askD(`${B} is a power of ${b} too: ${pw(b, j)}. Is ${V} a power of ${B}?`, [[`No: ${wN(n)} ${b}s can’t be shared into groups of ${wN(j)}`, Yes(`${pw(B, 1)} is ${B}, and ${pw(B, 2)} is already ${V_(B, 2)}.`)], [`Yes: ${B} × ${v / B} = ${V}`, `That is true, but ${B} and ${v / B} are different numbers. A power multiplies the same number.`], [`Yes: ${pw(B, 2)} = ${V}`, `${B} × ${B} = ${V_(B, 2)}.`]]) });
    if(set.what){ const G = v === 81 ? ["64", `${pw(2, 6)}, ${pw(4, 3)} and ${pw(8, 2)}`] : ["81", `${pw(3, 4)} and ${pw(9, 2)}`]; add("wh", "Which others do this?", "How many equal factors does each one have?", { st0:gc(gp(b, n, eqC(b, n), all)), dur:500, ask:askD("Which of these can also be written as a power in more than one way, with an index of 2 or more?", [[G[0], Yes(`${G[1]}.`)], ["32", `32 is five 2s, and five can’t be shared into equal groups. It is only ${pw(2, 5)}.`], ["27", `27 is three 3s, and three can’t be shared into equal groups. It is only ${pw(3, 3)}.`]]) }); }
  }
  function misS(add, q, R, set){
    const { b, n, z } = q, { v } = R, V = nS(v), eq = z === "b" ? H(`?^{${n}} = ${V}`) : H(`${b}^? = ${V}`), D = gc(gp(b, n, `${V} dots`, [])), full = gc(gp(b, n, eqC(b, n)));
    if(z === "b"){
      add("m1", "What does it ask?", "What does the little number count?", { st0:D, dur:700, ask:askD(`${eq}. What are we looking for?`, [[`A number that makes ${V} when ${wN(n)} of them are multiplied`, Yes(`the index says there are ${wN(n)} of them.`)], [`A number that makes ${V} when it is multiplied by ${n}`, `That would be ? × ${n} = ${V}. The index isn’t multiplied by the base.`], [`${V} multiplied by itself`, `${V} is the answer already. We want the number it was made from.`]]), w:[LINE(eq)] });
      const t = b - 1; if(t > 1) add("m2", "Try one", "Too small, or too big?", { st0:D, dur:500, ask:askD(`Try ${t}. ${pw(t, n)} = ${V_(t, n)}. What does that tell you?`, [[`${t} is too small`, Yes(`${V_(t, n)} is less than ${V}.`)], [`${t} is too big`, `${V_(t, n)} is less than ${V}.`], [`It must be ${t}`, `${pw(t, n)} is ${V_(t, n)}, not ${V}.`]]), w:[LINE(`${pw(t, n)} = ${V_(t, n)}, too small`, { gate:"m2" })] });
      add("m3", "Which number is it?", "Multiply to check.", { st0:D, dur:500, ask:Object.assign(askN(`So which number is it?`, b, `${T_(b, n)} = ${V}.`, [[b + 1, `${pw(b + 1, n)} = ${V_(b + 1, n)}. That is too big.`], isInt(v / n * 2) && [v / n, `That is ${V} ÷ ${n}. ${n === 2 ? "Dividing by 2" : `Dividing by ${n}`} doesn’t undo an index.`], [b + 2, `${pw(b + 2, n)} = ${V_(b + 2, n)}. That is too big.`]]), { ms:1100 }), stV:x => x === "a" ? full : D, fin:() => full, w:[LINE(`${pw(b, n)} = ${T_(b, n)} = ${V}`, { gate:"m3", ans:true })] });
    } else {
      add("m1", "What does it ask?", "What does the little number count?", { st0:D, dur:700, ask:askD(`${eq}. What are we looking for?`, [[`How many ${b}s are multiplied to make ${V}`, Yes("that is what an index counts.")], [`How many ${b}s are added to make ${V}`, `That would be ? × ${b} = ${V}, and there would be ${nS(v / b)} of them.`], [`${V} ÷ ${b}`, `That is ${nS(v / b)}. It is only the first step: keep dividing by ${b}.`]]), w:[LINE(eq)] });
      const k = Math.max(2, n - 1), P = pwV(b, k); add("m2", "Build up to it", `Multiply by ${b} each time.`, { st0:D, dur:500, ask:askD(`${T_(b, k)} = ${nS(P)}. What next?`, [[`Multiply by ${b} once more`, Yes(`${nS(P)} × ${b} = ${V}.`)], [`Add ${b}`, `${nS(P)} + ${b} = ${nS(P + b)}. An index counts numbers that are multiplied.`], [`Multiply by ${nS(P)}`, `${nS(P)} × ${nS(P)} = ${nS(P * P)}. Multiply by ${b}, the base.`]]), w:[LINE(`${T_(b, k)} = ${nS(P)}`)] });
      add("m3", "So what is the index?", `Count the ${b}s.`, { st0:D, dur:500, ask:Object.assign(askN(`How many ${b}s is that altogether?`, n, `${T_(b, n)} = ${V}.`, [[n - 1, `Count the ${b}s, not the × signs.`], [v / b, `That is how many ${b}s are added.`], [n + 1, `${pw(b, n + 1)} = ${V_(b, n + 1)}.`]]), { ms:1100 }), stV:x => x === "a" ? full : D, fin:() => full, w:[LINE(`${pw(b, n)} = ${V}`, { gate:"m3", ans:true })] });
    }
    if(set.what){ const o = v === 64 ? [[2, 6], [4, 3], [8, 2]].filter(x => !(x[0] === b && x[1] === n)) : v === 81 ? [[3, 4], [9, 2]].filter(x => x[0] !== b) : null; if(o) add("mo", "Is there another way?", "Share the numbers into equal groups.", { st0:full, dur:500, ask:askD(`${V} is also a power in another way. Which one?`, [[pw(...o[0]), Yes(`${T_(...o[0])} = ${V}.`)], [pw(o[0][1], o[0][0]), `${pw(o[0][1], o[0][0])} = ${V_(o[0][1], o[0][0])}.`], [H(`${v / 2}^{2}`), `${nS(v / 2)} × ${nS(v / 2)} is much more than ${V}.`]].filter(x => x[0] !== pw(b, n))) }); else add("ml", "Not the same question", "One multiplies equal numbers. The other doesn’t.", { st0:full, dur:500, ask:askD(z === "b" ? `And ${H(`? × ${n} = ${v + (n - v % n) % n}`)}? How would you find that number?` : `And ${H(`${b} × ? = ${V}`)}? How would you find that number?`, [[`Divide by ${z === "b" ? n : b}`, Yes("dividing undoes multiplying. It doesn’t undo an index.")], ["The same way as before", `There is no index in this one. It is one multiplication.`], [`Take away ${z === "b" ? n : b}`, "Taking away undoes adding."]]) }); }
  }

  /* ---------------- 2: row, square, cube ---------------- */
  const rs = (b, n, o) => Object.assign({ m:"rs", b, n, mx:3 }, o || {});
  function steps2(add, q, R, set){ ({ st:stackS, pk:pickS, cal:calS, sh:shapeS })[q.k](add, q, R, set); }
  /* the class stacks rows, then layers: S.bd = { key, [step]: { v, msg } } */
  const bdOf = id => { if(!S.bd || S.bd.key !== qKey) S.bd = { key:qKey }; return S.bd[id] || (S.bd[id] = { v:1, msg:"" }); };
  const oth = b => b === 2 ? 3 : b === 3 ? 4 : b - 1;
  function buildAsk(id, b, words){
    const A = { ms:300, keep:true, ok:"done", opts:[["done", "Show me"]], why:{ done:Yes(words.yes) } };
    Object.defineProperty(A, "q", { get(){ if(S.votes[id] != null) return words.q; const d = bdOf(id); return `${words.q}${stepr("bd", words.unit, String(d.v), d.v <= 1, d.v > b)}${d.msg ? `<div class="bMsg">${d.msg}</div>` : `<div class="bTip">Press + to add one more.</div>`}<div class="ovBtns bBtn">${chip("bdone", 1, words.btn, " go")}</div>`; }, set(){}, enumerable:true }); return A;
  }
  function r4Ask(b){ return askD(`There are no more directions to build in. So what could ${pw(b, 4)} look like?`, [["x", Yes(`${b} of the cubes, in a row: ${b} × ${V_(b, 3)} = ${V_(b, 4)}.`), mini("rowc", b)], ["x", `The next cube up is ${pw(b + 1, 3)}. That is ${V_(b + 1, 3)} small cubes, and ${pw(b, 4)} is ${V_(b, 4)}.`, mini("cube", b + 1)], ["x", `That is ${pw(b, 2)}. ${pw(b, 4)} is ${b} times as many as ${pw(b, 3)}.`, mini("sq", b)]]); }
  const noW = A => { A.opts.forEach(o => { o[1] = ""; }); return A; };
  function stackS(add, q, R, set){
    const { b } = q, { s, c } = R, P2 = o => rs(b, 2, o), P3 = o => rs(b, 3, o);
    add("sq", "Make a square", "How many rows does it need?", { bd:"h", st0:() => P2({ h:bdOf("sq").v }), dur:700, ask:buildAsk("sq", b, { q:`Here is a row of ${b} small cubes. Stack more rows, until the front is a square.`, unit:"Rows", btn:"That is a square", yes:`${b} rows of ${b}. It is as high as it is wide.` }), stV:() => P2(), fin:() => P2() });
    add("ns", "How many in the square?", "Count one row, then multiply.", { st0:P2(), dur:500, ask:askN(`${b} rows, with ${b} in each row. How many small cubes is that?`, s, `${b} × ${b} = ${s}.`, [[2 * b, `That is only 2 rows of ${b}.`], [s - b, `That is ${b - 1} rows. There are ${b}.`], [s + b, `That is ${b + 1} rows. There are ${b}.`]]), stV:z => z === "a" ? P2({ cap:`${b} × ${b} = ${b}^{2} = ${s}` }) : P2(), fin:() => P2({ cap:`${b} × ${b} = ${b}^{2} = ${s}` }), w:[LINE(`${H(`${b} × ${b}`)} = ${pw(b, 2)} = ${s}`, { gate:"ns" })] });
    add("ws", "Why “squared”?", "Look at the front of the picture.", { dur:500, ask:askD(`We say “${b} squared” for ${pw(b, 2)}. Why?`, [[`${b} rows of ${b} make a square`, Yes("a number multiplied by itself always makes a square.")], ["A little 2 means double", `Double ${b} is ${2 * b}. ${pw(b, 2)} is ${s}${2 * b === s ? ", and that is only by chance: try 3" : ""}.`], ["A square has 4 sides", `${pw(oth(b), 2)} is “${oth(b)} squared” too. It is about the shape that the rows make.`]]) });
    add("cu", "Make a cube", "How many of these squares does it need?", { bd:"d", st0:() => P3({ d:bdOf("cu").v }), dur:900, ask:buildAsk("cu", b, { q:`Now put more squares behind this one, until you have a cube.`, unit:"Squares", btn:"That is a cube", yes:`${b} squares of ${b} × ${b}. It is as deep as it is high and wide.` }), stV:() => P3(), fin:() => P3() });
    add("nc", "How many in the cube?", "Count one square, then multiply.", { st0:P3(), dur:500, ask:askN(`${b} squares, with ${s} small cubes in each. How many small cubes altogether?`, c, `${b} × ${b} × ${b} = ${c}.`, [[3 * s, `That is 3 of the squares. There are ${b}.`], [3 * b, `That is ${b} + ${b} + ${b}.`], [s + b, `That is one square and one more row.`], [c - s, `That is ${b - 1} squares. There are ${b}.`]]), stV:z => z === "a" ? P3({ cap:`${b} × ${b} × ${b} = ${b}^{3} = ${c}` }) : P3(), fin:() => P3({ cap:`${b} × ${b} × ${b} = ${b}^{3} = ${c}` }), w:[LINE(`${T_(b, 3)} = ${pw(b, 3)} = ${c}`, { gate:"nc", ans:true })] });
    add("wc", "How do we say it?", "There are two ways.", { dur:500, ask:askD(`How do you read ${pw(b, 3)}?`, [[`“${b} cubed”, or “${b} to the power of 3”`, Yes(`and ${pw(b, 2)} is “${b} squared”, or “${b} to the power of 2”.`)], [`“${b} times 3”`, `That is ${3 * b}. ${pw(b, 3)} is ${c}.`], [`“${b} threes”`, `That is ${b} × 3 = ${3 * b}. ${pw(b, 3)} is ${c}.`]]), w:[LINE(nameP(b, 3))] });
    if(set.what) add("r4", "And an index of 4?", `Make ${b} of what you have.`, { dur:500, ask:Object.assign(noW(r4Ask(b)), { ms:1900 }), stV:z => z === "a" ? rs(b, 4, { cap:`${b}^{4} = ${V_(b, 4)}` }) : P3({ cap:`${b}^{3} = ${c}` }), w:[LINE(`${pw(b, 4)} = ${H(`${b} × ${c}`)} = ${V_(b, 4)}`, { gate:"r4" })] });
    if(set.tem) add("bad", "A tempting answer", "Look at one square of the cube.", { st0:P3({ cap:`${b}^{3} = ${c}` }), dur:700, ask:askD(`${WHO[b % 6]} says: “${pw(b, 3)} is ${3 * b}.” What went wrong?`, [[`That is only three rows of ${b}`, Yes(`${H(`${b} × 3`)} = ${3 * b}. ${pw(b, 3)} is ${T_(b, 3)}.`)], [`It should be ${b + 3}`, `That is ${b} + 3.`], ["Nothing", `The cube has ${b} squares, with ${s} in each one.`]]) });
  }
  function pickS(add, q, R, set){
    const { b } = q, { s, c } = R, P1 = rs(b, 1), P2 = rs(b, 2, { cap:`${b}^{2} = ${s}` }), P3 = rs(b, 3, { cap:`${b}^{3} = ${nS(c)}` });
    add("p1", `What does ${pw(b, 2)} look like?`, `${wN(b)} rows of ${b}.`.replace(/^./, z => z.toUpperCase()), { st0:P1, dur:600, ask:Object.assign(noW(askD(`Which picture is ${pw(b, 2)}?`, [["x", Yes(`${b} rows of ${b} make a square, so we say “${b} squared”.`), mini("sq", b)], ["x", `That is one row of ${b}: ${pw(b, 1)}.`, mini("row", b)], ["x", `That is ${pw(b, 3)}: ${b} of the squares.`, mini("cube", b)]])), { ms:1500 }), stV:z => z === "a" ? rs(b, 2) : P1, fin:() => rs(b, 2) });
    add("n1", "How many small cubes?", "Count one row, then multiply.", { st0:rs(b, 2), dur:400, ask:askN(`How many small cubes are in ${pw(b, 2)}?`, s, `${b} × ${b} = ${s}.`, [[2 * b, `That is 2 × ${b}. There are ${b} rows, not 2.`], [s - b, `That is ${b - 1} rows. There are ${b}.`], [4 * b, `There are ${b} rows of ${b}.`]]), stV:z => z === "a" ? P2 : rs(b, 2), fin:() => P2, w:[LINE(`${pw(b, 2)} = ${H(`${b} × ${b}`)} = ${s}`, { gate:"n1" })] });
    add("p2", `Now ${pw(b, 3)}`, "Use what you know already.", { st0:P2, dur:400, ask:Object.assign(askD(`${pw(b, 2)} is ${s}. How do you get ${pw(b, 3)}?`, [[H(`${b} × ${s}`), Yes(`${b} of the squares, one behind another. They make a cube.`)], b !== 3 ? [H(`3 × ${s}`), `That is only 3 of the squares. A cube is ${b} deep.`] : null, [H(`${s} + ${b}`), `That is only one more row.`], [H(`${s} × ${s}`), `That is ${b} × ${b} × ${b} × ${b}: ${pw(b, 4)}.`]]), { ms:1500 }), stV:z => z === "a" ? rs(b, 3) : P2, fin:() => rs(b, 3), w:[LINE(`${pw(b, 3)} = ${H(`${b} × ${s}`)}`, { gate:"p2" })] });
    add("n2", "How many now?", `${wN(b)} squares, with ${s} in each.`.replace(/^./, z => z.toUpperCase()), { st0:rs(b, 3), dur:400, ask:askN(`What is ${H(`${b} × ${s}`)}?`, c, `so ${pw(b, 3)} = ${nS(c)}.`, [[3 * s, `That is 3 × ${s}.`], [c - s, `That is ${b - 1} × ${s}.`], [3 * b, `That is 3 × ${b}.`]]), stV:z => z === "a" ? P3 : rs(b, 3), fin:() => P3, w:[LINE(`${pw(b, 3)} = ${nS(c)}`, { gate:"n2", ans:true })] });
    const g = b === 7 ? 6 : 7; add("sqn", "Which one makes a square?", "Every row must be as long as the square is high.", { dur:400, ask:askD("Which of these numbers of tiles makes a square, with none left over?", [[String(g * g), Yes(`${g} × ${g} = ${g * g}. It is a square number.`)], [String(g * g + 1), `${g} × ${g} = ${g * g}, so there is one left over.`], [String(g * 2 + 6), `${Math.floor(Math.sqrt(g * 2 + 6))} × ${Math.floor(Math.sqrt(g * 2 + 6))} = ${Math.floor(Math.sqrt(g * 2 + 6)) ** 2}, so there are some left over.`]]) });
    if(set.what) add("r4", "And an index of 4?", `Make ${b} of what you have.`, { dur:500, ask:Object.assign(noW(r4Ask(b)), { ms:1900 }), stV:z => z === "a" ? rs(b, 4, { cap:`${b}^{4} = ${V_(b, 4)}` }) : P3, w:[LINE(`${pw(b, 4)} = ${H(`${b} × ${nS(c)}`)} = ${V_(b, 4)}`, { gate:"r4" })] });
    if(set.tem) add("bad", "A tempting answer", "Look at the picture.", { st0:P2, dur:700, ask:askD(`${WHO[b % 6]} says: “${pw(b, 2)} is ${2 * b}.” What went wrong?`, [[`That is 2 rows of ${b}, not ${b} rows`, Yes(`${pw(b, 2)} is ${b} × ${b} = ${s}.`)], [`It should be ${b + 2}`, `That is ${b} + 2.`], ["Nothing", `Count the rows: there are ${b} of them.`]]) });
  }
  function calS(add, q, R, set){
    const { b, n } = q, { v, p } = R, V = nS(v), P0 = rs(b, n - 1, { cap:`${b}^{${n - 1}} = ${nS(p)}` }), P1 = rs(b, n), P2 = rs(b, n, { cap:`${b}^{${n}} = ${V}` }), K = [...String(b), "pow", ...String(n), "eq"];
    add("c1", "Use the one before", `One more ${b} to multiply by.`, { st0:P0, dur:600, ask:Object.assign(askD(`${pw(b, n - 1)} is ${nS(p)}. How do you get ${pw(b, n)}?`, [[H(`${nS(p)} × ${b}`), Yes(`the index goes up by 1, so there is one more ${b}.`)], n !== b ? [H(`${nS(p)} × ${n}`), `${n} is the index. It counts the ${b}s. Multiply by ${b}, the base.`] : null, [H(`${nS(p)} + ${b}`), `That adds ${b}. One more ${b} is multiplied.`], [H(`${nS(p)} + 1`), "Only the index goes up by 1."]]), { ms:1700 }), stV:z => z === "a" ? P1 : P0, fin:() => P1, w:[LINE(`${pw(b, n)} = ${H(`${nS(p)} × ${b}`)}`, { gate:"c1" })] });
    add("c2", "Work it out", "No calculator yet.", { st0:P1, dur:400, ask:askN(`What is ${H(`${nS(p)} × ${b}`)}?`, v, `so ${pw(b, n)} = ${V}.`, [[p * n, `That is ${nS(p)} × ${n}.`], [p + b, `That is ${nS(p)} + ${b}.`], [v - p, `That is ${nS(p)} × ${b - 1}.`], [v + 10, "Check the last digit."]]), stV:z => z === "a" ? P2 : P1, fin:() => P2, w:[LINE(`${pw(b, n)} = ${V}`, { gate:"c2", ans:true })] });
    add("c3", "Check it on the calculator", `${b * n} is ${b} × ${n}, not ${pw(b, n)}.`, { st0:P2, dur:400, ask:askD(`${WHO[v % 6]} pressed ${keysH([...String(b), "mul", ...String(n), "eq"])} and got ${b * n}. Which key should go in place of ${keysH(["mul"])}?`, [[keysH(["pow"]), Yes(`it means “to the power of”.${keyRow(K, V)}`)], [keysH(["mul"]), `That multiplies ${b} by ${n}. An index isn’t multiplied by the base.`], [keysH(["sq"]), `That key only does an index of 2.${n === 2 ? " It would work here, but not for the next one." : ""}`]]) });
    if(set.what) add("c4", "Two more on the index", "One at a time.", { st0:P2, dur:400, ask:askD(`From ${pw(b, n)} to ${pw(b, n + 2)}, the index goes up by 2. What do you multiply by?`, [[String(b * b), Yes(`two more ${b}s: ${b} × ${b} = ${b * b}.`)], b > 2 ? [String(2 * b), `That is ${b} + ${b}. Two more ${b}s are multiplied: ${b} × ${b}.`] : ["2", `That is one more ${b}. There are two more.`], [String(b === 2 ? 3 : 2), `The index goes up by 2, but each step multiplies by ${b}.`]]), w:[LINE(`${pw(b, n + 2)} = ${H(`${V} × ${b * b}`)} = ${V_(b, n + 2)}`, { gate:"c4" })] });
    if(set.tem) add("bad", "A tempting answer", "Which number is multiplied?", { st0:P2, dur:500, ask:askD(`${WHO[(v + 1) % 6]} says: “${pw(b, n)} is ${n} multiplied by itself, ${b} times.” What went wrong?`, [["The base and the index are the wrong way round", Yes(`it is ${wN(n)} ${b}s, multiplied: ${T_(b, n)}.`)], [`It should be ${b} × ${n}`, `That is ${b * n}. ${pw(b, n)} is ${V}.`], ["Nothing", `${pw(b, n)} is ${wN(n)} ${b}s, multiplied.`]]) });
  }
  function shapeS(add, q, R, set){
    const { b } = q, C = k => `${b}^{${k}} = ${V_(b, k)}`, S3 = rs(b, 3, { cap:C(3) }), X = [["rowc", "a row of cubes"], ["sqc", "a square of cubes"], ["cubec", "a cube made of cubes"]], Q = (k, i) => { const L = [i, (i + 1) % 3, (i + 2) % 3].map((j, z) => ["x", z ? `That is ${pw(b, 4 + j)}: ${X[j][1]}.` : Yes(`${b} of what we had: ${X[j][1]}.`), mini(X[j][0], b)]); return Object.assign(noW(askD(k === 4 ? `${pw(b, 3)} is a cube. Make ${b} of it. What does ${pw(b, 4)} look like?` : `Make ${b} of that. What does ${pw(b, k)} look like?`, L)), { ms:1900 }); };
    [4, 5, 6].forEach((k, i) => add("s" + k, k === 4 ? "Start again with a row" : k === 5 ? "Then a square" : "Then a cube", `${b} × ${V_(b, k - 1)} = ${V_(b, k)}`, { st0:k === 4 ? S3 : rs(b, k - 1, { cap:C(k - 1) }), dur:600, ask:Q(k, i), stV:z => z === "a" ? rs(b, k, { cap:C(k) }) : k === 4 ? S3 : rs(b, k - 1, { cap:C(k - 1) }), fin:() => rs(b, k, { cap:C(k) }), w:[LINE(`${pw(b, k)} = ${V_(b, k)}`, { gate:"s" + k })] }));
    add("ed", "How long is its edge?", "Count along the bottom, in small cubes.", { st0:rs(b, 6, { cap:C(6) }), dur:500, ask:askN(`${pw(b, 6)} makes one large cube. How many <b>small</b> cubes long is each edge?`, b * b, `${b} cubes, and each one is ${b} long. So ${pw(b, 6)} is ${pw(b * b, 3)} as well.`, [[2 * b, `${b} cubes along the edge, and each one is ${b} small cubes long: ${b} × ${b}.`], [b, `That is how many of the middle-sized cubes there are along the edge.`], [pwV(b, 3), `That is how many small cubes are in each middle-sized cube.`], [6, "That is the index."]]), w:[LINE(`${pw(b, 6)} = ${pw(b * b, 3)}`, { gate:"ed", ans:true })] });
    add("rl", "Find the pattern", "Row, square, cube, row, square, cube.", { dur:400, ask:askD(`Which of these numbers of small cubes makes a cube?`, [[pw(b, 9), Yes("the shapes repeat every three. An index of 3, 6, 9 or 12 makes a cube.")], [pw(b, 8), "After the cube at 6 there is a row at 7 and a square at 8."], [pw(b, 10), "There is a cube at 9, so 10 starts a new row."]]) });
    if(set.what) add("sqr", "And flat squares?", "Can the numbers be shared into two equal groups?", { dur:400, ask:askD(`Which of these numbers of tiles makes one flat square, like ${pw(b, 2)}?`, [[pw(b, 10), Yes(`ten ${b}s share into two groups of five, so it is ${H(`${b}^5 × ${b}^5`)}.`)], [pw(b, 9), `Nine ${b}s can’t be shared into two equal groups.`], [pw(b, 7), `Seven ${b}s can’t be shared into two equal groups.`]].map((z, i) => z[0] === pw(4, 9) || z[0] === pw(4, 7) ? null : z).concat(b === 4 ? [[pw(3, 7), "Seven 3s can’t be shared into two equal groups."], [pw(2, 5), "Five 2s can’t be shared into two equal groups."]] : [])) });
  }

  /* ---------------- 3: powers of 10 ---------------- */
  const shW = n => ["one small cube", "a row", "a square", "a cube", "a row of cubes", "a square of cubes", "a cube of cubes"][n], tn = (n, o) => Object.assign({ m:"rs", b:10, n, mx:n > 3 ? n : 3 }, o || {}), tc = n => `10^{${n}} = ${V_(10, n)}`;
  function steps3(add, q, R, set){ ({ ten:tenS, nm:nameS3, ax:axS, ex:exS3, sp:spS })[q.k](add, q, R, set); }
  function tenS(add, q, R, set){
    const T = k => tn(k, { cap:tc(k) });
    add("t2", "Ten rows of 10", "The same as before, with 10.", { st0:tn(1, { cap:"10" }), dur:600, ask:Object.assign(askN("Here is a row of 10 small cubes. How many are in 10 of these rows?", 100, "10 × 10 = 100.", [[20, "That is only 2 rows."], [110, "That is 11 rows."], [1000, "That is 100 rows."]]), { ms:1500 }), stV:z => z === "a" ? T(2) : tn(1, { cap:"10" }), fin:() => T(2), w:[LINE(`${pw(10, 2)} = ${H("10 × 10")} = 100`, { gate:"t2" })] });
    add("t3", "Ten of those", "One square behind another.", { st0:T(2), dur:500, ask:Object.assign(askN("Now 10 of those squares, one behind another. How many small cubes?", 1000, "10 × 100 = 1000. It is a cube.", [[110, "That is only one more row."], [200, "That is only 2 squares."], [300, "That is 3 squares. There are 10."]]), { ms:1500 }), stV:z => z === "a" ? T(3) : T(2), fin:() => T(3), w:[LINE(`${pw(10, 3)} = ${T_(10, 3)} = 1000`, { gate:"t3", ans:true })] });
    add("ix", "What does the index count?", `Look at ${pw(10, 2)} = 100 and ${pw(10, 3)} = 1000.`, { dur:400, ask:askD(`${pw(10, 3)} is 1000. What can you see in 1000 that there are three of?`, [["Zeros", Yes(`${pw(10, 2)} = 100 has two, and ${pw(10, 3)} = 1000 has three.`)], ["Digits", "1000 has four digits: 1, 0, 0 and 0."], ["Tens", "1000 is a hundred tens added. Three tens are <b>multiplied</b> to make it, but you can’t see them in 1000."]]) });
    add("wy", "Why?", "Think of a place value chart.", { dur:400, ask:askD("Why is there one more zero each time?", [["× 10 moves every digit one place, and a zero fills the empty place", Yes("so each 10 that is multiplied brings one more zero.")], ["We add a zero each time", "Adding zero changes nothing: 100 + 0 = 100."], ["10 has two digits", `12 has two digits as well, and ${pw(12, 2)} = 144 has no zeros.`]]) });
    add("t5", "Now you don’t need the picture", "How many zeros?", { dur:400, ask:askN(`What is ${pw(10, 5)}?`, 100000, "a 1 and five zeros: one hundred thousand.", [[50, "That is 10 × 5."], [10000, `That has four zeros, so it is ${pw(10, 4)}.`], [1000000, `That has six zeros, so it is ${pw(10, 6)}.`]]), w:[LINE(`${pw(10, 5)} = ${nS(100000)}`, { gate:"t5" })] });
    add("no", "Does it always work?", "Write it in full.", { st0:rs(5, 3), dur:900, ask:askD(`Does counting zeros work for ${pw(5, 3)} too?`, [[`No: ${pw(5, 3)} is 125`, Yes("5 × 5 × 5 = 125. The zeros come from multiplying by 10, so it only works for 10.")], ["Yes: it is 5000", `That is ${H("5 × 10^3")}. ${pw(5, 3)} is 5 × 5 × 5.`], ["Yes: it is 500", `That is ${H("5 × 10^2")}. ${pw(5, 3)} is 5 × 5 × 5.`]]), stV:z => z === "a" ? rs(5, 3, { cap:"5^{3} = 125" }) : rs(5, 3) });
    if(set.what) add("bk", "The other way", "Count the zeros.", { st0:T(3), dur:700, ask:askD(`Which power of 10 is ${nS(10000)}?`, [[pw(10, 4), Yes("a 1 and four zeros.")], [pw(10, 5), "It has five digits, but only four zeros."], [pw(4, 10), "The 10 is what is multiplied, so it is the base."]]) });
    if(set.tem) add("bad", "A tempting answer", "Write it in full.", { st0:T(3), dur:500, ask:askD(`${WHO[2]} says: “${pw(10, 3)} is 30.” What went wrong?`, [["That is three 10s added", Yes("10 + 10 + 10 = 30. An index counts 10s that are multiplied.")], ["It should be 13", "That is 10 + 3."], ["Nothing", "10 × 10 × 10 = 1000."]]) });
  }
  function nameS3(add, q, R, set){
    const { n } = q, nm = NM[n], V = nS(R.v), T = k => tn(k, { cap:tc(k) }), up = pwV(10, n - 3), Cm = z => z.charAt(0).toUpperCase() + z.slice(1);
    add("z1", "Which power of 10?", "Write it in digits, and count the zeros.", { st0:tn(3, { cap:tc(3) }), dur:600, ask:askD(`${Cm(nm)} is ${V}. Which power of 10 is that?`, [[pw(10, n), Yes(`a 1 and ${wN(n)} zeros.`)], [pw(10, n + 1), `It has ${wN(n + 1)} digits, but only ${wN(n)} zeros.`], [pw(n, 10), "The 10 is what is multiplied, so it is the base."]]), w:[LINE(`${V} = ${pw(10, n)}`, { gate:"z1", ans:true })] });
    for(let k = 4; k <= n; k++) add("s" + k, k === 4 ? "Ten thousand-cubes" : k === 5 ? "Ten of those rows" : "Ten of those squares", `10 × ${V_(10, k - 1)} = ${V_(10, k)}`, { st0:tn(k - 1, { mx:k, cap:tc(k - 1) }), dur:600, ask:Object.assign(askN(k === 4 ? `This cube is ${pw(10, 3)} = 1000. How much are 10 of them, in a row?` : `How much are 10 of ${k === 5 ? "those rows" : "those squares"}?`, pwV(10, k), `${pw(10, k)}. It is ${shW(k)}.`, [[pwV(10, k - 1) + 10, "That is only 10 more small cubes."], [pwV(10, k - 1) * 2, `That is only 2 of them.`], [pwV(10, k + 1), `That is 100 of them.`]]), { ms:1900 }), stV:z => z === "a" ? tn(k, { cap:tc(k) }) : tn(k - 1, { mx:k, cap:tc(k - 1) }), fin:() => tn(k, { cap:tc(k) }), w:[LINE(`${pw(10, k)} = ${H(`10 × ${V_(10, k - 1)}`)} = ${V_(10, k)}`, { gate:"s" + k })] });
    add("tm", "How many times as much?", "Count the 10s that are left.", { st0:T(n), dur:500, ask:askN(`How many times as much as ${pw(10, 3)} is ${pw(10, n)}?`, up, `${pw(10, n)} has ${n - 3 === 1 ? "one more 10" : `${wN(n - 3)} more 10s`} to multiply by${n - 3 > 1 ? `: ${T_(10, n - 3)}` : ""}.`, [[n - 3, `The index goes up by ${n - 3}. Each step multiplies by 10.`], [10 * (n - 3), `Each step multiplies by 10. ${T_(10, n - 3)} isn’t ${10 * (n - 3)}.`], [pwV(10, n), `That is ${pw(10, n)} itself.`], [up * 10, "That is one 10 too many."]]) });
    if(set.what) add("nx", "Ten times more", "What happens to the index?", { dur:400, ask:askD(`What is 10 times as much as ${pw(10, n)}?`, [[pw(10, n + 1), Yes("one more 10 to multiply by.")], [pw(10, n * 10), "The index counts the 10s. There is only one more."], [pw(100, n), `That makes every one of the ${wN(n)} 10s ten times as big.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Zeros or digits?", { dur:400, ask:askD(`${WHO[n % 6]} says: “${V} has ${wN(n + 1)} digits, so it is ${pw(10, n + 1)}.” What went wrong?`, [["The index counts the zeros, not the digits", Yes(`there are ${wN(n)} zeros.`)], [`It should be ${pw(10, n + 2)}`, "That is further away. Count the zeros."], ["Nothing", `${pw(10, n + 1)} is ${V_(10, n + 1)}.`]]) });
  }
  function axS(add, q, R, set){
    const { a, n } = q, v = R.v, V = nS(v), E = `${a} × 10^${n}`, one = tn(n, { cap:tc(n) }), P = tn(n, { a, cap:`${a} × 10^{${n}} = ${V}` }), d = a === 6 ? 7 : a + 3, m = n === 5 ? 4 : n + 1;
    add("ow", "What does it belong to?", "The index sits on one number.", { st0:one, dur:600, ask:askD(`In ${H(E)}, what does the little ${n} belong to?`, [["Only the 10", Yes(`there are ${wN(n)} 10s, multiplied, and only one ${a}.`)], [`${H(`${a} × 10`)}, all of it`, `That would need brackets: ${H(`(${a} × 10)^${n}`)}.`], [`Only the ${a}`, `The little ${n} is on the 10.`]]), w:[LINE(H(E)), LINE(`= ${H(`${a} × ${timesS(10, n)}`)}`, { gate:"ow" })] });
    add("va", `Make ${a} of them`, `${pw(10, n)} is ${shW(n)}.`, { st0:one, dur:400, ask:Object.assign(askN(`What is ${H(E)} worth?`, v, `${a} × ${V_(10, n)} = ${V}.`, [[a * 10 * n, `That is ${a} × 10 × ${n}.`], [v / 10, `That is ${H(`${a} × 10^${n - 1}`)}. Count the zeros.`], [v * 10, `That is ${H(`${a} × 10^${n + 1}`)}. Count the zeros.`]]), { ms:1500 }), stV:z => z === "a" ? P : one, fin:() => P, w:[LINE(`= ${H(`${a} × ${V_(10, n)}`)}`, { gate:"va" }), LINE(`= ${V}`, { gate:"va", ans:true })] });
    add("bk", "The other way", "First digit, then the zeros.", { dur:400, ask:askD(`How would you write ${nS(d * pwV(10, m))} in the same way?`, [[H(`${d} × 10^${m}`), Yes(`${wN(m)} zeros after the ${d}.`)], [H(`${d} × 10^${m + 1}`), `That has ${wN(m + 1)} zeros. Don’t count the ${d}.`], [H(`${d}^${m}`), `That is ${wN(m)} ${d}s, multiplied. There is no 10 in it.`]]) });
    if(set.what) add("br", "With brackets", "What does the index belong to now?", { dur:400, ask:askD(`What changes in ${H(`(${a} × 10)^${n}`)}?`, [[`The ${a} is used ${wN(n)} times as well`, Yes(`it is ${H(`${a * 10}^${n}`)}: ${wN(n)} ${a}s and ${wN(n)} 10s, all multiplied.`)], ["Nothing", `Without brackets there is only one ${a}.`], [`The 10 is only used once`, `The index belongs to everything in the brackets, so there are ${wN(n)} 10s.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Which number has the index?", { dur:400, ask:askD(`${WHO[a % 6]} says: “${H(E)} is ${H(`${a * 10}^${n}`)}.” What went wrong?`, [[`The ${a} and the 10 were put together first`, Yes(`the index belongs to the 10 only, so ${pw(10, n)} comes first.`)], [`It should be ${H(`${a}^${n} × 10`)}`, `The index is on the 10, not on the ${a}.`], ["Nothing", `${H(`${a * 10}^${n}`)} has ${wN(n)} ${a}s in it. There is only one here.`]]) });
  }
  function exS3(add, q, R, set){
    const D = R.D, [o, t, h, th] = D, N = q.N, pv = on => ({ m:"pv", D, on }), full = `${th} × 10^3 + ${h} × 10^2 + ${t} × 10 + ${o}`;
    add("e1", "The hundreds", "How much is that digit worth?", { st0:pv(2), dur:600, ask:askD(`In ${N}, the ${h} is worth ${h * 100}. How do you write that with a power of 10?`, [[H(`${h} × 10^2`), Yes(`${pw(10, 2)} is 100.`)], [H(`${h} × 10^3`), `${pw(10, 3)} is 1000. The ${h} is in the hundreds place.`], h > 1 ? [H(`${h * 10}^2`), `That is ${h * 10} × ${h * 10} = ${nS(h * h * 100)}.`] : [H(`${h} × 10`), `That is only 10. ${pw(10, 2)} is 100.`]]), w:[LINE(`${h * 100} = ${H(`${h} × 10^2`)}`, { gate:"e1" })] });
    add("e2", "The thousands", "Count the zeros in 1000.", { st0:pv(3), dur:600, ask:askD(`And the ${th}, in the thousands place?`, [[H(`${th} × 10^3`), Yes(`${pw(10, 3)} is 1000.`)], [H(`${th} × 10^4`), `It is the fourth digit from the right, but 1000 has three zeros.`], [H(`${th}^3`), `That is ${th} × ${th} × ${th}. There is no 10 in it.`]]), w:[LINE(`${th * 1000} = ${H(`${th} × 10^3`)}`, { gate:"e2" })] });
    add("e3", "The tens", "How many 10s are multiplied?", { st0:pv(1), dur:600, ask:askD(`And the ${t}, in the tens place?`, [[H(`${t} × 10`), Yes(`one 10. You can write ${H(`${t} × 10^1`)}, but nobody needs the 1.`)], [H(`${t} × 10^2`), `${pw(10, 2)} is 100.`], [H(`${t}^{10}`), `That is ten ${t}s, multiplied.`]]), w:[LINE(`${t * 10} = ${H(`${t} × 10`)}`, { gate:"e3" })] });
    add("e4", "Put it together", `${o} ${o === 1 ? "one is" : "ones are"} left.`, { st0:pv(null), dur:700, say:`${N} = ${LG(H(full))}. Each place is worth 10 times the place on its right, so the index goes up by 1.`, w:[LINE(`${N} = ${H(full)}`, { ans:true })] });
    const Z = th * 1000 + t * 10 + o; add("e5", "A zero in the middle", "What is in the hundreds place?", { st0:{ m:"pv", D:[o, t, 0, th], on:null }, dur:900, ask:askD(`Now the number is ${Z}. Which part goes?`, [[H(`${h} × 10^2`), Yes(`there are no hundreds, so it is ${H(`${th} × 10^3 + ${t} × 10 + ${o}`)}.`)], [H(`${th} × 10^3`), `The ${th} is still in the thousands place. The 0 holds the hundreds place.`], [H(`${t} × 10`), `The ${t} is still in the tens place.`]]) });
    if(set.what){ const [A, C, E] = [(th % 6) + 2, (t % 7) + 2, (o % 8) + 1], G = A * 1000 + C * 10 + E; add("e6", "The other way", "Which place is empty?", { st0:{ m:"pv", D, on:null }, dur:700, ask:askD(`Which number is ${H(`${A} × 10^3 + ${C} × 10 + ${E}`)}?`, [[String(G), Yes("there are no hundreds, so a 0 holds that place.")], [String(A * 100 + C * 10 + E), `That has ${A} hundreds. ${pw(10, 3)} is 1000.`], [String(A * 1000 + C * 100 + E * 10), `${C} × 10 is ${C * 10}, not ${C * 100}.`]]) }); }
  }
  function spS(add, q, R, set){
    const { a, n } = q, b = a * 10, V = nS(R.v), g = n === 3 ? [a, a, a] : [a, a, 1], one = tn(n, { cap:tc(n) }), P = { m:"rs", b:10, n, g, cap:`${b}^{${n}} = ${V}` }, all = pwV(a, n);
    add("p1", `Write ${b} as ${a} × 10`, "What does the index belong to?", { st0:one, dur:600, ask:askD(`${pw(b, n)} is ${T_(b, n)}. What is that, with ${H(`${a} × 10`)} in place of each ${b}?`, [[LG(H(Array(n).fill(`(${a} × 10)`).join(" × "))), Yes(`${wN(n)} of them.`)], [H(`${a} × ${timesS(10, n)}`), `There is only one ${a} in that. Each ${b} has its own ${a}.`], [H(`${a} × 10 × ${n}`), `That is ${b} × ${n}. There are ${wN(n)} ${b}s, multiplied.`]]), w:[LINE(`${pw(b, n)} = ${T_(b, n)}`), LINE(`= ${H(Array(n).fill(`(${a} × 10)`).join(" × "))}`, { gate:"p1" })] });
    add("p2", "Sort them", "You can multiply in any order.", { dur:400, ask:askD(`Put the ${a}s together and the 10s together. What do you get?`, [[H(`${a}^${n} × 10^${n}`), Yes(`${wN(n)} ${a}s and ${wN(n)} 10s.`)], [H(`${a} × 10^${n}`), `Count the ${a}s. There are ${wN(n)}.`], [H(`${a}^${n} × 10`), `Count the 10s. There are ${wN(n)}.`]]), w:[LINE(`= ${H(`${a}^${n} × 10^${n}`)}`, { gate:"p2" })] });
    add("p3", "What is it worth?", `${pw(a, n)} is ${all}.`, { dur:400, ask:Object.assign(askN(`So what is ${pw(b, n)}?`, R.v, `${all} × ${V_(10, n)} = ${V}. That is ${all} of ${n === 3 ? "the cubes" : "the squares"}.`, [[a * pwV(10, n), `That has only one ${a} in it.`], [b * n, `That is ${b} × ${n}.`], [a * n * pwV(10, n), `${pw(a, n)} is ${all}, not ${a * n}.`], [R.v / 10, "Count the zeros."]]), { ms:1500 }), stV:z => z === "a" ? P : one, fin:() => P, w:[LINE(`= ${H(`${all} × ${V_(10, n)}`)}`, { gate:"p3" }), LINE(`= ${V}`, { gate:"p3", ans:true })] });
    add("p4", "How many zeros?", "Each number brings its own.", { dur:400, ask:askN(`${H("300^2")}: how many zeros are at the end?`, 4, `300 × 300 = ${nS(90000)}. Each 300 brings two.`, [[2, "One 300 has two zeros. There are two of them, multiplied."], [3, "Each 300 brings two zeros."], [6, `That would be ${H("300^3")}.`]]) });
    if(set.what) add("p5", "One more", "Sort the numbers first.", { dur:400, ask:askN(`${a === 2 && n === 3 ? H("40^2") : H("20^3")}: what is it worth?`, a === 2 && n === 3 ? 1600 : 8000, a === 2 && n === 3 ? "4 × 4 = 16, and 10 × 10 = 100." : "2 × 2 × 2 = 8, and 10 × 10 × 10 = 1000.", a === 2 && n === 3 ? [[160, "Two 10s are multiplied, so there are two zeros."], [80, "That is 40 × 2."], [400, "There are two 4s as well."]] : [[2000, "There are three 2s as well."], [60, "That is 20 × 3."], [800, "Three 10s are multiplied, so there are three zeros."]]) });
    if(set.tem) add("bad", "A tempting answer", `Count the ${a}s.`, { dur:400, ask:askD(`${WHO[b % 6]} says: “${pw(b, n)} is ${nS(a * pwV(10, n))}: just add the zeros.” What went wrong?`, [[`The ${a} has to be used ${wN(n)} times as well`, Yes(`${pw(a, n)} is ${all}, so it is ${V}.`)], ["There are too many zeros", `There are ${wN(n)} 10s, so ${wN(n)} zeros is right.`], ["Nothing", `${T_(b, n)} = ${V}.`]]) });
  }

  /* ---------------- 4: what does it belong to? ---------------- */
  /* the row of maths at the top of the board, and what the index belongs to */
  const toks = s => s.replace(/-/g, MINUS).match(/\d+|[()×+−]|\^\d/g).map(z => z[0] === "^" ? [z.slice(1), "i"] : /\d/.test(z) ? [z, "n"] : /[()]/.test(z) ? [z, "p"] : [z, "o"]);
  function belong(L){ const i = L.findIndex(z => z[1] === "i"); if(L[i - 1][0] !== ")") return [i - 1, i - 1]; let d = 0; for(let j = i - 1; j >= 0; j--){ if(L[j][0] === ")") d++; if(L[j][0] === "(" && !--d) return [j, i - 1]; } return [0, i - 1]; }
  const bs = (e, P, hl) => { const L = toks(e); return { m:"bs", ex:L, hl:hl ? belong(L) : null, P:P || [] }; }, pnl = (L, cap) => ({ L, cap });
  const onlyW = (x, y) => x === y ? [`Only the last ${y}`, `Only the first ${x}`] : [`Only the ${y}`, `Only the ${x}`];
  const ownAsk = (e, whole, part, xs) => askD(`In ${H(e)}, what does the little 2 belong to?`, [[whole, Yes(xs[0])], [part, xs[1]], xs[2] ? [xs[2], xs[3]] : null]);
  function steps4(add, q, R, set){ ({ tm:tmS, pl:plS4, mi:miS, mix:mixS4, put:putS })[q.k](add, q, R, set); }
  function tmS(add, q, R, set){
    const { a, n } = q, { s, v, w } = R, E = `${a} × ${n}^2`, B = `(${a} × ${n})^2`, m = a * n, A1 = pnl(Array.from({ length:a }, () => ["sq", n]), `${a} × ${n}^{2} = ${v}`), B1 = d => pnl([["sq", m, d ? n : 0, 2]], `(${a} × ${n})^{2} = ${w}`);
    add("ow", "What is squared?", "The index sits on one number.", { st0:bs(E), dur:500, ask:ownAsk(E, onlyW(a, n)[0], `${H(`${a} × ${n}`)}, all of it`, [`it is right beside the ${n}, and there are no brackets.`, `That needs brackets: ${H(B)}.`, onlyW(a, n)[1], `The little 2 is on the ${a === n ? `last ${n}` : n}.`]), stV:() => bs(E, [], true), w:[LINE(H(E))] });
    add("ex", "Write it in full", `How many ${n}s? How many ${a}s?`, { dur:400, st0:bs(E, [], true), ask:askD(`What is ${H(E)}, written in full?`, [[H(`${a} × ${n} × ${n}`), Yes(`${pw(n, 2)} is one square, and there are ${wN(a)} of them.`)], [H(`${a} × ${n} × ${a} × ${n}`), `That has two ${a}s in it. The index doesn’t belong to the ${a}.`], n !== 2 || a !== 2 ? [H(`${a} × ${n} × 2`), `That doubles the ${n}. ${pw(n, 2)} is ${n} × ${n}.`] : [H(`${a} + ${n} × ${n}`), "Nothing is added here."]]), stV:z => z === "a" ? bs(E, [pnl(A1.L, `${a} × ${n}^{2}`)], true) : bs(E, [], true), w:[LINE(`= ${H(`${a} × ${n} × ${n}`)}`, { gate:"ex" })] });
    add("va", "What is it worth?", "One square first, then all of them.", { dur:400, st0:bs(E, [pnl(A1.L, `${a} × ${n}^{2}`)], true), ask:askN(`How many tiles is that?`, v, `${a} × ${s} = ${v}.`, [[w, `That is ${m} × ${m}. Only the ${n} is squared.`], [2 * m, `${pw(n, 2)} is ${s}, not ${2 * n}.`], [s + a, `There are ${wN(a)} squares of ${s}.`], [v + n, `Count one square: ${n} × ${n} = ${s}.`]]), stV:z => z === "a" ? bs(E, [A1], true) : bs(E, [pnl(A1.L, `${a} × ${n}^{2}`)], true), fin:() => bs(E, [A1], true), w:[LINE(`= ${H(`${a} × ${s}`)}`, { gate:"va" }), LINE(`= ${v}`, { gate:"va", ans:true })] });
    add("br", "Now with brackets", "What is squared this time?", { dur:900, st0:bs(B, [A1]), ask:askD(`In ${H(B)}, what does the little 2 belong to?`, [["Everything in the brackets", Yes(`${H(`${a} × ${n}`)} is ${m}, so it is ${pw(m, 2)}.`)], [onlyW(a, n)[0], "It is on the bracket, not on a number."], [onlyW(a, n)[1], "It is on the bracket, not on a number."]]), stV:() => bs(B, [A1], true), w:[LINE(H(B), { gate:"br" })] });
    add("bv", "What is it worth?", `The side of the square is ${m}.`, { dur:500, st0:bs(B, [A1], true), ask:askN(`What is ${H(B)} worth?`, w, `${m} × ${m} = ${w}.`, [[v, `That is ${H(E)}, without the brackets.`], [2 * m, `That is ${m} × 2. ${pw(m, 2)} is ${m} × ${m}.`], [a * a + n * n, `${a} and ${n} are multiplied before they are squared.`], [w - m, `Count the rows: there are ${m}.`]]), stV:z => bs(B, z === "a" ? [A1, B1()] : [A1], true), fin:() => bs(B, [A1, B1()], true), w:[LINE(`= ${H(`${m}^2`)} = ${w}`, { gate:"bv", ans:true })] });
    add("ct", "How many times as much?", `Look for squares of ${n} by ${n}.`, { dur:500, st0:bs(B, [A1, B1()], true), ask:askN(`How many ${n} by ${n} squares fit in the large one?`, a * a, `${a} rows of ${a}. The ${a} is squared as well.`, [[a, `Fill it: ${a} across, and ${a} up.`], [2 * a, a === 2 ? "" : `Fill it: ${a} across, and ${a} up.`], [a * a + a, `Fill it: ${a} across, and ${a} up.`], [n, `Fill it: ${a} across, and ${a} up.`], [1, "That would only fill one corner."]]), stV:z => bs(B, [A1, B1(z === "a")], true), fin:() => bs(B, [A1, B1(true)], true) });
    if(set.what) add("or", "So what comes first?", "Brackets, or none?", { dur:400, ask:askD(`What do you do first in ${H(`5 × 4^2`)}?`, [["4 × 4", Yes(`the index belongs to the 4 only. 5 × 16 = 80.`)], ["5 × 4", `That would be ${H("(5 × 4)^2")}. There are no brackets here.`], ["4 × 2", `${pw(4, 2)} is 4 × 4.`]]) });
    if(set.tem) add("bad", "A tempting answer", "What does the index belong to?", { st0:bs(E, [A1], true), dur:700, ask:askD(`${WHO[(a + n) % 6]} says: “${H(E)} is ${w}.” What went wrong?`, [[`The ${a} and the ${n} were multiplied first`, Yes(`that is ${H(B)}. The square comes before the ×.`)], [`${pw(n, 2)} should be ${2 * n}`, `${pw(n, 2)} is ${n} × ${n} = ${s}.`], ["Nothing", `Count the tiles: ${wN(a)} squares of ${s} is ${v}.`]]) });
  }
  function plS4(add, q, R, set){
    const { c, n } = q, { s, v, w } = R, E = `${c} + ${n}^2`, B = `(${c} + ${n})^2`, m = c + n, A1 = x => pnl([["lo", c], ["sq", n]], x ? `${c} + ${n}^{2} = ${v}` : `${c} + ${n}^{2}`), B0 = pnl([["sq", m, 0, 2]], `(${c} + ${n})^{2} = ${w}`), B1 = pnl([["sp", c, n]], `(${c} + ${n})^{2} = ${w}`);
    add("ow", "What is squared?", "The index sits on one number.", { st0:bs(E), dur:500, ask:ownAsk(E, onlyW(c, n)[0], `${H(`${c} + ${n}`)}, all of it`, [`there are no brackets.`, `That needs brackets: ${H(B)}.`, onlyW(c, n)[1], `The little 2 is on the ${c === n ? `last ${n}` : n}.`]), stV:() => bs(E, [], true), w:[LINE(H(E))] });
    add("fi", "What comes first?", "Look at what the index belongs to.", { st0:bs(E, [], true), dur:400, ask:askD(`So what do you work out first?`, [[pw(n, 2), Yes(`${n} × ${n} = ${s}. Then add ${c}.`)], [H(`${c} + ${n}`), `That would square the ${c} as well. There are no brackets.`], [H(`${c} × 2`), `The 2 is an index, and it is on the ${n}.`]]), stV:z => bs(E, z === "a" ? [A1()] : [], true), fin:() => bs(E, [A1()], true), w:[LINE(`= ${H(`${c} + ${s}`)}`, { gate:"fi" })] });
    add("va", "What is it worth?", `${c} loose tiles and one square.`, { st0:bs(E, [A1()], true), dur:400, ask:askN("How many tiles is that?", v, `${c} + ${s} = ${v}.`, [[w, `That is ${m} × ${m}. Only the ${n} is squared.`], [c + 2 * n, `${pw(n, 2)} is ${s}, not ${2 * n}.`], [c * s, "The tiles are added, not multiplied."], [v + 1, "Count again."]]), stV:z => bs(E, [A1(z === "a")], true), fin:() => bs(E, [A1(1)], true), w:[LINE(`= ${v}`, { gate:"va", ans:true })] });
    add("bv", "Now with brackets", "Brackets first, then the index.", { st0:bs(B, [A1(1)], true), dur:900, ask:askN(`The little 2 belongs to everything in the brackets now. What is ${H(B)} worth?`, w, `${m} × ${m} = ${w}.`, [[v, `That is ${H(E)}, without the brackets.`], [c * c + n * n, `That is ${H(`${c}^2 + ${n}^2`)}. Add inside the brackets first.`], [2 * m, `That is ${m} × 2. ${pw(m, 2)} is ${m} × ${m}.`]]), stV:z => bs(B, z === "a" ? [A1(1), B0] : [A1(1)], true), fin:() => bs(B, [A1(1), B0], true), w:[LINE(`${H(B)} = ${H(`${m}^2`)} = ${w}`, { gate:"bv", ans:true })] });
    add("sp", "Can you square them one at a time?", "Look at the four parts of the square.", { st0:bs(B, [B1], true), dur:800, ask:askD(`${H(`${c}^2 + ${n}^2`)} is ${c * c} + ${s} = ${c * c + s}. What does that miss?`, [[`Two rectangles, ${c} by ${n}`, Yes(`${c * n} + ${c * n} = ${2 * c * n}, and ${c * c + s} + ${2 * c * n} = ${w}.`)], ["Nothing", `The whole square is ${w}. The two smaller squares are ${c * c + s}.`], [`One more square of ${n} by ${n}`, `Look at the corners. The two parts that are left are ${c} by ${n}.`]]) });
    if(set.what) add("or", "Try another", "What does the index belong to?", { st0:bs(E, [A1(1)], true), dur:600, ask:askN(`What is ${H("10 + 3^2")}?`, 19, "3 × 3 = 9, and 10 + 9 = 19.", [[169, `That is ${H("(10 + 3)^2")}.`], [16, `${pw(3, 2)} is 9, not 6.`], [90, "The 10 is added."]]) });
    if(set.tem) add("bad", "A tempting answer", "Left to right?", { st0:bs(E, [A1(1)], true), dur:600, ask:askD(`${WHO[(c + n) % 6]} says: “${H(E)} is ${w}.” What went wrong?`, [["The adding was done first", Yes(`that is ${H(B)}. Work out the index before you add.`)], [`${pw(n, 2)} should be ${2 * n}`, `${pw(n, 2)} is ${n} × ${n} = ${s}.`], ["Nothing", `Count the tiles: ${c} and ${s} is ${v}.`]]) });
  }
  function miS(add, q, R, set){
    const { c, n } = q, { s, v, w } = R, E = `${c} - ${n}^2`, B = `(${c} - ${n})^2`, m = c - n, A1 = x => pnl([["tk", c, n]], x ? `${c} ${MINUS} ${n}^{2} = ${v}` : `${c} ${MINUS} ${n}^{2}`), B0 = pnl([["sq", m, 0, 2]], `(${c} ${MINUS} ${n})^{2} = ${w}`);
    add("ow", "What is squared?", "The index sits on one number.", { st0:bs(E), dur:500, ask:ownAsk(E, `Only the ${n}`, `${H(`${c} - ${n}`)}, all of it`, ["there are no brackets.", `That needs brackets: ${H(B)}.`, `Only the ${c}`, `The little 2 is on the ${n}.`]), stV:() => bs(E, [], true), w:[LINE(H(E))] });
    add("fi", "What comes first?", "Look at what the index belongs to.", { st0:bs(E, [], true), dur:400, ask:askD("So what do you work out first?", [[pw(n, 2), Yes(`${n} × ${n} = ${s}. Then take it away from ${c}.`)], [H(`${c} - ${n}`), `That would square the ${c} as well. There are no brackets.`], [H(`${c} × 2`), `The 2 is an index, and it is on the ${n}.`]]), stV:z => bs(E, z === "a" ? [A1()] : [], true), fin:() => bs(E, [A1()], true), w:[LINE(`= ${H(`${c} - ${s}`)}`, { gate:"fi" })] });
    add("va", "What is it worth?", `A ${n} by ${n} square is taken away.`, { st0:bs(E, [A1()], true), dur:400, ask:askN("How many tiles are left?", v, `${c} ${MINUS} ${s} = ${v}.`, [[w, `That is ${m} × ${m}. Only the ${n} is squared.`], [c - 2 * n, `${pw(n, 2)} is ${s}, not ${2 * n}.`], [c - n, `That only takes away ${n}.`], [v + 1, "Count again."]]), stV:z => bs(E, [A1(z === "a")], true), fin:() => bs(E, [A1(1)], true), w:[LINE(`= ${v}`, { gate:"va", ans:true })] });
    add("bv", "Now with brackets", "Brackets first, then the index.", { st0:bs(B, [A1(1)], true), dur:900, ask:askN(`The little 2 belongs to everything in the brackets now. What is ${H(B)} worth?`, w, `${m} × ${m} = ${w}.`, [[v, `That is ${H(E)}, without the brackets.`], [c * c - s, `That is ${H(`${c}^2 - ${n}^2`)}. Take away inside the brackets first.`], [2 * m, `That is ${m} × 2. ${pw(m, 2)} is ${m} × ${m}.`]]), stV:z => bs(B, z === "a" ? [A1(1), B0] : [A1(1)], true), fin:() => bs(B, [A1(1), B0], true), w:[LINE(`${H(B)} = ${H(`${m}^2`)} = ${w}`, { gate:"bv", ans:true })] });
    if(set.what) add("or", "Try another", "What does the index belong to?", { st0:bs(E, [A1(1)], true), dur:600, ask:askN(`What is ${H("20 - 4^2")}?`, 4, "4 × 4 = 16, and 20 − 16 = 4.", [[256, `That is ${H("(20 - 4)^2")}.`], [12, `${pw(4, 2)} is 16, not 8.`], [16, "That is the part that is taken away."]]) });
    if(set.tem) add("bad", "A tempting answer", "Left to right?", { st0:bs(E, [A1(1)], true), dur:600, ask:askD(`${WHO[(c + n) % 6]} says: “${H(E)} is ${w}.” What went wrong?`, [["The taking away was done first", Yes(`that is ${H(B)}. Work out the index before you take away.`)], [`${pw(n, 2)} should be ${2 * n}`, `${pw(n, 2)} is ${n} × ${n} = ${s}.`], ["Nothing", `Count the tiles that are left: ${v}.`]]) });
  }
  function mixS4(add, q, R, set){
    const { c, a, n, o } = q, { s, p, v, w } = R, pl = o === "+", E = `${c} ${o} ${a} × ${n}^2`, B = `(${c} ${o} ${a}) × ${n}^2`, sq = k => Array.from({ length:k }, () => ["sq", n]), sg = pl ? "+" : MINUS, PA = x => pl ? pnl([["lo", c]].concat(sq(a)), `${c} + ${a} × ${n}^{2}${x ? ` = ${v}` : ""}`) : pnl(sq(a), `${a} × ${n}^{2} = ${p}`), fit = pl ? c + a <= 7 : false, PB = pnl(sq(c + a), `(${c} + ${a}) × ${n}^{2} = ${w}`), m = pl ? c + a : c - a;
    add("f1", "What comes first?", "There are three things to do.", { st0:bs(E), dur:500, ask:askD(`${H(E)}: what do you work out first?`, [[pw(n, 2), Yes(`the index belongs to the ${n} only.`)], [H(`${c} ${o} ${a}`), `× comes before ${sg}, and the index comes before ×.`], [H(`${a} × ${n}`), `That would square the ${a} as well. The index belongs to the ${n} only.`]]), stV:() => bs(E, [], true), w:[LINE(H(E)), LINE(`= ${H(`${c} ${o} ${a} × ${s}`)}`, { gate:"f1" })] });
    add("f2", "What next?", `${pw(n, 2)} is one square of ${s}.`, { st0:bs(E, [], true), dur:400, ask:askD(`Now it is ${H(`${c} ${o} ${a} × ${s}`)}. What next?`, [[H(`${a} × ${s}`), Yes(`× comes before ${sg}. ${a} × ${s} = ${p}.`)], [H(`${c} ${o} ${a}`), `There are ${wN(a)} squares of ${s}. The ${c} ${pl ? "is added" : "comes in"} at the end.`], [H(`${c} ${o} ${s}`), `The ${s} is multiplied by ${a} first.`]]), stV:z => bs(E, z === "a" ? [PA()] : [], true), fin:() => bs(E, [PA()], true), w:[LINE(`= ${H(`${c} ${o} ${p}`)}`, { gate:"f2" })] });
    add("va", "What is it worth?", pl ? `${c} loose tiles and ${wN(a)} squares.` : `Start with ${c}, and take away ${wN(a)} squares.`, { st0:bs(E, [PA()], true), dur:400, ask:askN(`So what is ${H(E)}?`, v, `${c} ${sg} ${p} = ${v}.`, [[w, `That is ${H(B)}, with brackets.`], pl ? [c + (a * n) ** 2, `That is ${H(`${c} + (${a} × ${n})^2`)}. The ${a} isn’t squared.`] : [p - 1 > 0 ? p : 0, `That is the part that is taken away.`], [Math.abs(pl ? c + a * 2 * n : c - a * 2 * n), `${pw(n, 2)} is ${s}, not ${2 * n}.`], [v + 2, "Check the last step."]]), stV:z => bs(E, [z === "a" ? PA(1) : PA()], true), fin:() => bs(E, [PA(1)], true), w:[LINE(`= ${v}`, { gate:"va", ans:true })] });
    const Pb = fit ? [PA(1), PB] : [PA(1)]; add("b1", "Put brackets in", "Now what comes first?", { st0:bs(B, [PA(1)], true), dur:900, ask:askD(`${H(B)}: what does each part tell you?`, [[`There are ${m} squares of ${pw(n, 2)}`, Yes(`${m} × ${s} = ${w}.`)], [`${m} is squared`, `The index is still on the ${n}, not on the bracket.`], ["Nothing has changed", `Before, there were ${wN(a)} squares. Now there are ${m}.`]]), stV:z => bs(B, z === "a" ? Pb : [PA(1)], true), fin:() => bs(B, Pb, true), w:[LINE(`${H(B)} = ${H(`${m} × ${s}`)} = ${w}`, { gate:"b1", ans:true })] });
    if(set.what) add("or", "Put them in order", "What comes before what?", { dur:400, ask:askD("Which order is right, when there are no brackets?", [["Index, then × and ÷, then + and −", Yes("and anything in brackets comes before all of them.")], ["Left to right, always", `Then ${H(`${c} ${o} ${a}`)} would come first. It doesn’t.`], ["× and ÷, then index, then + and −", `Then ${H(`${a} × ${n}`)} would come first, and the ${a} would be squared.`]]) });
    if(set.tem){ const x = (pl ? c + (a * n) ** 2 : Math.abs(c - (a * n) ** 2)), z = pl ? "" : (c - (a * n) ** 2 < 0 ? MINUS : ""); add("bad", "A tempting answer", "What does the index belong to?", { st0:bs(E, [PA(1)], true), dur:600, ask:askD(`${WHO[(c + a + n) % 6]} says: “${H(E)} is ${z}${x}.” What went wrong?`, [[`${H(`${a} × ${n}`)} was worked out before the index`, Yes(`${H(`${c} ${o} (${a} × ${n})^2`)} is ${z}${x}. Without brackets, only the ${n} is squared.`)], [`The ${sg === "+" ? "adding" : "taking away"} was done first`, `That would give ${w}.`], ["Nothing", `${pw(n, 2)} = ${s}, then ${a} × ${s} = ${p}, then ${c} ${sg} ${p} = ${v}.`]]) }); }
  }
  const PUT = q => { const { c, a, n } = q; return [`${c} + ${a} × ${n}^2`, `(${c} + ${a}) × ${n}^2`, `${c} + (${a} × ${n})^2`, `(${c} + ${a} × ${n})^2`]; };
  const putP = (q, i, V) => { const { c, a, n } = q, sq = k => Array.from({ length:k }, () => ["sq", n]), e = PUT(q)[i].replace("^2", "^{2}"); return pnl(i === 0 ? [["lo", c]].concat(sq(a)) : i === 1 ? sq(c + a) : i === 2 ? [["lo", c], ["sq", a * n, n, 2]] : [["sq", c + a * n, 0, 2]], `${e} = ${V[i]}`); };
  function putS(add, q, R, set){
    const { c, a, n } = q, { s, V } = R, E = PUT(q), P = i => putP(q, i, V), why = i => [`Without brackets it is ${c} + ${a} × ${s} = ${V[0]}.`, `That is ${c + a} × ${s} = ${V[1]}.`, `That is ${c} + ${a * n} × ${a * n} = ${V[2]}.`, `That is ${c + a * n} × ${c + a * n} = ${V[3]}.`][i];
    add("v0", "With no brackets", "Index, then ×, then +.", { st0:bs(E[0]), dur:500, ask:askN(`What is ${H(E[0])} worth?`, V[0], `${c} + ${a} × ${s} = ${c} + ${a * s} = ${V[0]}.`, [[V[1], `That is ${H(E[1])}. × comes before +.`], [V[2], `That is ${H(E[2])}. Only the ${n} is squared.`], [V[3], `That is ${H(E[3])}. Only the ${n} is squared.`]]), stV:z => bs(E[0], z === "a" ? [P(0)] : [], true), fin:() => bs(E[0], [P(0)], true), w:[LINE(`${H(E[0])} = ${V[0]}`, { gate:"v0" })] });
    [2, 1, 3].forEach((i, k) => { const O = [i].concat([1, 2, 3].filter(j => j !== i)); add("b" + i, `Make ${V[i]}`, "One pair of brackets. Try each place.", { st0:bs(E[0], [P(0)], true), dur:600, ask:askD(`Put in one pair of brackets to make <b>${V[i]}</b>.`, O.map((j, z) => [H(E[j]), z ? why(j) : Yes(low1(why(j)))])), stV:z => { const j = O["abc".indexOf(z)]; return bs(E[j], [P(j)], true); }, fin:() => bs(E[i], [P(i)], true), w:[LINE(`${H(E[i])} = ${V[i]}`, { gate:"b" + i, ans:true })] }); });
    add("nc", "Brackets that change nothing", "Which part is done first anyway?", { st0:bs(E[0], [P(0)], true), dur:700, ask:askD(`Which pair of brackets doesn’t change ${H(E[0])}?`, [[H(`${c} + (${a} × ${n}^2)`), Yes(`${H(`${a} × ${n}^2`)} is worked out before the + anyway.`)], [H(E[1]), why(1)], [H(E[2]), why(2)]]) });
    if(set.what) add("mx", "The most tiles", "What makes a number grow the most?", { st0:bs(E[3], [P(3)], true), dur:700, ask:askD(`Why does ${H(E[3])} make the most?`, [["Everything is squared", Yes("the index belongs to all of it.")], ["It has the most brackets", "They all have one pair."], ["The adding comes last", `The adding comes before the index here.`]]) });
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const q = S.q, k = q.k; return q.tab === 1 ? k === "gw" ? gc(gp(q.b, 1, `${q.b} dots`)) : k === "cmp" ? gc(gp(q.a[0], 1, `${q.a[0]} dots`), gp(q.c[0], 1, `${q.c[0]} dots`)) : gc(gp(q.b, q.n, `${nS(S.R.v)} dots`, [])) : q.tab === 2 ? k === "cal" ? rs(q.b, q.n - 1) : k === "sh" ? rs(q.b, 3) : rs(q.b, 1) : q.tab === 3 ? k === "ex" ? { m:"pv", D:S.R.D, on:null } : k === "ten" ? tn(1) : k === "nm" ? tn(3) : tn(q.n) : bs(k === "tm" ? `${q.a} × ${q.n}^2` : k === "pl" ? `${q.c} + ${q.n}^2` : k === "mi" ? `${q.c} - ${q.n}^2` : k === "put" ? PUT(q)[0] : `${q.c} ${q.o} ${q.a} × ${q.n}^2`); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { gc:gcS, rs:rsS, pv:pvS, bs:bsS };
  function drawS(sp, b, A, B, t, o){
    if(A.m !== B.m || A.m === "pv" && JSON.stringify(A.D) !== JSON.stringify(B.D)){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function handDown(){ return false; } function handMove(){} function handUp(){} function handOver(){ return ""; }
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ const lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const k = q.k; if(q.tab === 1) return k === "gw" ? q.nt ? `${pw(q.b, q.n)} and ${H(`${q.b} × ${q.n}`)}. ${sQ("Are they the same?")}` : `Start with ${q.b} dots. Make ${q.b} of everything, again and again. ${sQ(`Is that the same as ${H(`${q.b} × ${q.n}`)}?`)}` : k === "cmp" ? `${pw(...q.a)} and ${pw(...q.c)}. ${sQ("Which is bigger?")}` : k === "ways" ? `${nS(R.v)} dots. ${sQ("How many ways can you write it as a power?")}` : `${q.z === "b" ? H(`?^{${q.n}} = ${nS(R.v)}`) : H(`${q.b}^? = ${nS(R.v)}`)}. ${sQ("What is the missing number?")}`;
    if(q.tab === 2) return k === "st" ? `A row of ${q.b} small cubes. ${sQ(`What do ${pw(q.b, 2)} and ${pw(q.b, 3)} look like?`)}` : k === "pk" ? `${pw(q.b, 2)} and ${pw(q.b, 3)}. ${sQ("What do they look like, and how many small cubes are there?")}` : k === "cal" ? `You know that ${pw(q.b, q.n - 1)} = ${nS(R.p)}. ${sQ(`What is ${pw(q.b, q.n)}?`)}` : `${pw(q.b, 3)} is a cube. ${sQ(`What do ${pw(q.b, 4)}, ${pw(q.b, 5)} and ${pw(q.b, 6)} look like?`)}`;
    if(q.tab === 3) return k === "ten" ? `A row of 10 small cubes. ${sQ(`What do ${pw(10, 2)} and ${pw(10, 3)} look like?`)}` : k === "nm" ? `${NM[q.n].replace(/^./, z => z.toUpperCase())}. ${sQ("Which power of 10 is it, and what does it look like?")}` : k === "ax" ? `${H(`${q.a} × 10^${q.n}`)}. ${sQ("What is it worth?")}` : k === "ex" ? `${q.N}. ${sQ("How do you write it with powers of 10?")}` : `${pw(q.a * 10, q.n)}. ${sQ("What is it worth, with no calculator?")}`;
    return k === "tm" ? `${H(`${q.a} × ${q.n}^2`)} and ${H(`(${q.a} × ${q.n})^2`)}. ${sQ("Are they the same?")}` : k === "pl" ? `${H(`${q.c} + ${q.n}^2`)} and ${H(`(${q.c} + ${q.n})^2`)}. ${sQ("Are they the same?")}` : k === "mi" ? `${H(`${q.c} - ${q.n}^2`)} and ${H(`(${q.c} - ${q.n})^2`)}. ${sQ("Are they the same?")}` : k === "mix" ? `${H(`${q.c} ${q.o} ${q.a} × ${q.n}^2`)}. ${sQ("What is it worth?")}` : `${H(PUT(q)[0])}. ${sQ(`Where do brackets make it ${[R.V[2], R.V[1]].map(nS).join(", ")} and ${nS(R.V[3])}?`)}`;
  }
  function cardParts(){
    const q = S.q, R = S.R, k = q.k, T = { gw:["Again and again", `Think of ${q.b} dots. What happens to the number of dots each time?`], cmp:["Which is bigger?", "Which number is multiplied? How many of them are there?"], ways:["The same dots, another way", "Which numbers could you multiply, all of them the same?"], mis:["A number is missing", "What does the little number count?"],
      st:["Stack them up", "How many rows make a square? How many squares make a cube?"], pk:["What does it look like?", "A row, a square or a cube?"], cal:["Use what you know", "How many more numbers are there to multiply by?"], sh:["What comes next?", "After a row, a square and a cube, which way can you build?"],
      ten:["Tens and tens", "What happens to the number each time?"], nm:["A very large number", "How would you write it in digits?"], ax:["Which number has the index?", "What does the little number belong to?"], ex:["Thousands, hundreds, tens and ones", "What is each digit worth?"], sp:["Tens hiding inside", "What is each number made of?"],
      tm:["Brackets, or no brackets", "What is squared in each one?"], pl:["Brackets, or no brackets", "What is squared in each one?"], mi:["Brackets, or no brackets", "What is squared in each one?"], mix:["What comes first?", "What does the little number belong to?"], put:["Put the brackets in", "Each time, one pair of brackets."] }[k];
    const h = qLine(q, R), m = h.match(/^(.*?)(\.?) (<b class="stQ">.*<\/b>)$/), big = /class="nw eqn"/.test(m[1]) && m[1].replace(/<[^>]+>/g, "").length < 26; return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigE">${m[1]}</div><div class="prb">${m[3]}</div>` : `<div class="prb">${h}</div>`, fig:q.tab === 4 ? "" : cardFig(440, 180, 10.5), note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const MAXD = 128, topN = b => { let n = 1; while(pwV(b, n + 1) <= MAXD && n < 7) n++; return n; }, topR = b => b > 6 ? 4 : 6;
  function firstLive(){
    const q = S.q, k = q.k; if(q.tab === 1){ const [b, n] = k === "cmp" ? q.a : [q.b, q.n]; return { b, n, ad:false, ch:null }; }
    if(q.tab === 2) return { b:q.b, n:k === "cal" ? Math.min(q.n, topR(q.b)) : 3, ch:null }; if(q.tab === 3) return { a:k === "ax" ? q.a : 1, n:k === "ex" ? 3 : Math.min(q.n, 6), ch:null };
    return { f:k === "tm" ? "tm" : k === "pl" || k === "mi" ? "pl" : k === "put" ? "bm" : "mp", c:k === "tm" ? 3 : Math.min(q.c, 9), a:q.a || 2, n:Math.min(q.n, 6), ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  /* the six ways to place an index and brackets */
  const FF = { tm:["a × n²", L => `${L.a} × ${L.n}^2`, L => L.a * L.n ** 2], tb:["(a × n)²", L => `(${L.a} × ${L.n})^2`, L => (L.a * L.n) ** 2], pl:["c + n²", L => `${L.c} + ${L.n}^2`, L => L.c + L.n ** 2], pb:["(c + n)²", L => `(${L.c} + ${L.n})^2`, L => (L.c + L.n) ** 2], mp:["c + a × n²", L => `${L.c} + ${L.a} × ${L.n}^2`, L => L.c + L.a * L.n ** 2], bm:["(c + a) × n²", L => `(${L.c} + ${L.a}) × ${L.n}^2`, L => (L.c + L.a) * L.n ** 2] };
  const ffP = L => { const sq = k => Array.from({ length:k }, () => ["sq", L.n]), f = L.f; return f === "tm" ? sq(L.a) : f === "tb" ? [["sq", L.a * L.n, L.n, 2]] : f === "pl" ? [["lo", L.c], ["sq", L.n]] : f === "pb" ? [["sp", L.c, L.n]] : f === "mp" ? [["lo", L.c]].concat(sq(L.a)) : sq(L.c + L.a); };
  const ffHas = (f, z) => z === "n" || (z === "a" ? /tm|tb|mp|bm/ : /pl|pb|mp|bm/).test(f), ffLim = f => ({ a:f === "bm" ? 4 : 5, c:f === "bm" ? 5 : 9, n:6 });
  function liveSt(L){
    const t = S.set.tab; if(t === 1) return L.ad ? gc(gp(L.b, L.n, `${L.b}^{${L.n}} = ${V_(L.b, L.n)}`), ad(L.b, L.n, `${L.b} × ${L.n} = ${L.b * L.n}`)) : gc(gp(L.b, L.n, `${L.b}^{${L.n}} = ${V_(L.b, L.n)}`));
    if(t === 2) return rs(L.b, L.n, { cap:`${L.b}^{${L.n}} = ${V_(L.b, L.n)}` }); if(t === 3) return tn(L.n, { a:L.a, cap:L.a > 1 ? `${L.a} × 10^{${L.n}} = ${nS(L.a * pwV(10, L.n))}` : tc(L.n) });
    return bs(FF[L.f][1](L), [pnl(ffP(L), `${TB(FF[L.f][1](L))} = ${nS(FF[L.f][2](L))}`)], true);
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `${pw(L.b, L.n)}. ${sQ("What happens when the index goes up by 1? When the base does?")}` : t === 2 ? `${pw(L.b, L.n)}. ${sQ("Is it a row, a square or a cube?")}` : t === 3 ? `${L.a > 1 ? H(`${L.a} × 10^${L.n}`) : pw(10, L.n)}. ${sQ("How many zeros? What shape is it?")}` : `${H(FF[L.f][1](L))}. ${sQ("What does the little 2 belong to?")}`; }
  const seg2 = (act, opts, cur) => `<div class="sgB">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "", go = "";
    if(t === 1){ const v = pwV(L.b, L.n), m = L.b * L.n; h = `<div class="bigP">${pw(L.b, L.n)}</div>${stepr("b", "Base", String(L.b), L.b <= 2, L.b >= 11 || pwV(L.b + 1, 1) > MAXD)}${stepr("n", "Index", String(L.n), L.n <= 1, L.n >= topN(L.b))}${vsay(L.n === 1 ? `One ${L.b}, and nothing to multiply it by.` : `${T_(L.b, L.n)} = <b>${v}</b>`, "good")}${L.ad ? vsay(`${H(`${L.b} × ${L.n}`)} = ${m}. ${v === m ? "These two are the same." : `The dots differ by ${Math.abs(v - m)}.`}`, "ask") : ""}`; go = chip("ad", 1, L.ad ? `Hide ${H(`${L.b} × ${L.n}`)}` : `Show ${H(`${L.b} × ${L.n}`)}`); }
    else if(t === 2){ const v = pwV(L.b, L.n), sw = ["", `One row of ${L.b}.`, `A square: ${L.b} rows of ${L.b}. “${L.b} squared.”`, `A cube: ${L.b} squares of ${L.b * L.b}. “${L.b} cubed.”`, `A row of ${L.b} cubes.`, `A square of cubes: ${L.b} rows of ${L.b}.`, `A cube of cubes. Its edge is ${L.b * L.b} small cubes long.`][L.n]; h = `<div class="bigP">${pw(L.b, L.n)}</div>${stepr("b", "Base", String(L.b), L.b <= 2, L.b >= 10)}${stepr("n", "Index", String(L.n), L.n <= 1, L.n >= topR(L.b))}${vsay(sw, "ask")}${vsay(`${L.n > 1 ? `${T_(L.b, L.n)} = ` : ""}<b>${nS(v)}</b>`, "good")}`; }
    else if(t === 3){ const v = L.a * pwV(10, L.n); h = `<div class="bigP">${L.a > 1 ? H(`${L.a} × 10^${L.n}`) : pw(10, L.n)}</div>${stepr("n", "Index", String(L.n), L.n <= 0, L.n >= 6)}${stepr("a", "How many of them", String(L.a), L.a <= 1, L.a >= 9)}${vsay(`<b>${nS(v)}</b>: ${L.a} and ${L.n === 0 ? "no zeros" : L.n === 1 ? "one zero" : `${wN(L.n)} zeros`}.`, "good")}${vsay(L.n === 0 ? `${pw(10, 0)} is one small cube. Each step down divides by 10, so after 10 comes 1.` : `${L.a > 1 ? `${wN(L.a).replace(/^./, z => z.toUpperCase())} of these, each one ` : "It is "}${shW(L.n)}.`, "ask")}`; }
    else { const f = L.f, lim = ffLim(f), st = (z, w) => ffHas(f, z) ? stepr("v_" + z, w, String(L[z]), L[z] <= 1, L[z] >= lim[z]) : ""; h = `<div class="sgF">${["tm", "tb", "pl", "pb", "mp", "bm"].map(k => `<button type="button" class="ovChip${k === f ? " on" : ""}" data-act="ff" data-v="${k}" aria-pressed="${k === f}">${FFh(k)}</button>`).join("")}</div><div class="eqBig">${H(FF[f][1](L))} = <b>${nS(FF[f][2](L))}</b></div>${st("c", LV("c"))}${st("a", LV("a"))}${st("n", LV("n"))}${vsay(f === "tb" || f === "pb" ? `Everything in the brackets is squared: ${H(`${f === "tb" ? L.a * L.n : L.c + L.n}^2`)}.` : `Only the ${L.n} is squared: ${H(`${L.n}^2`)} = ${L.n * L.n}.${f === "bm" ? ` There are ${L.c + L.a} of those squares.` : ""}`, "ask")}`; }
    return `${h}${chalB(L, c && c.h, done, go)}`;
  }
  const FFh = k => `<span class="nw eqn">${FF[k][0].replace(/[acn]/g, z => `<i class="lv">${z}</i>`).replace("²", '<sup class="pI">2</sup>')}</span>`;
  /* things to do */
  const CH = {
    1:[() => { const v = pick([8, 9, 16, 25, 27, 32, 36, 49, 64, 81, 100, 125]); return { h:`Make exactly <b>${v}</b> dots, with an index of 2 or more.`, chk:L => pwV(L.b, L.n) === v && L.n > 1 }; }, () => ({ h:`Find a power that is the <b>same</b> as its base × its index, with an index of 2 or more.`, chk:L => L.n > 1 && pwV(L.b, L.n) === L.b * L.n }), () => ({ h:"Make <b>64</b> dots with an index of <b>3</b>.", chk:L => pwV(L.b, L.n) === 64 && L.n === 3 }), () => ({ h:`Make <b>more than 100</b> dots with the smallest base you can.`, chk:L => L.b === 2 && L.n === 7 }), () => ({ h:`Find a power that is worth the same when you <b>swap</b> its base and its index. The two numbers must be different.`, chk:L => L.b !== L.n && L.n > 1 && pwV(L.b, L.n) === pwV(L.n, L.b) }), () => { const a = rnd(3, 9); return { h:`Make <b>${a}</b> squared.`, chk:L => L.b === a && L.n === 2 }; }],
    2:[() => { const k = rnd(3, 9); return { h:`Make a square with <b>between ${k * k - k + 1} and ${k * k + k - 1}</b> tiles.`, chk:L => L.n === 2 && L.b === k }; }, () => { const v = pick([27, 64, 125, 216, 343, 512]); return { h:`Make a <b>cube</b> with ${v} small cubes.`, chk:L => L.n === 3 && pwV(L.b, 3) === v }; }, () => ({ h:"Make <b>64</b> small cubes in a flat <b>square</b>.", chk:L => L.n === 2 && L.b === 8 }), () => ({ h:"Make the <b>smallest</b> cube with more than 500 small cubes, using an index of 3.", chk:L => L.n === 3 && L.b === 8 }), () => ({ h:"Make a <b>square of cubes</b>.", chk:L => L.n === 5 }), () => ({ h:`Make a <b>cube of cubes</b> with an edge of <b>9</b> small cubes.`, chk:L => L.n === 6 && L.b === 3 })],
    3:[() => { const n = rnd(2, 6), a = rnd(1, 9); return { h:`Make <b>${nS(a * pwV(10, n))}</b>.`, chk:L => L.a === a && L.n === n }; }, () => ({ h:"Make <b>half a million</b>.", chk:L => L.a === 5 && L.n === 5 }), () => ({ h:"Make a number with <b>seven</b> digits.", chk:L => L.n === 6 }), () => { const a = rnd(2, 9); return { h:`Make <b>${a * 10} thousand</b>.`, chk:L => L.a === a && L.n === 4 }; }],
    4:[L => { const f = pick(["tm", "pl", "mp", "bm"]), M = { a:rnd(2, 4), c:rnd(1, f === "bm" ? 4 : 9), n:rnd(2, 6) }, v = FF[f][2](M); return { h:`Make <b>${v}</b>.`, chk:Z => FF[Z.f][2](Z) === v }; }, () => ({ h:"Make <b>36</b> with brackets.", chk:Z => /tb|pb|bm/.test(Z.f) && FF[Z.f][2](Z) === 36 }), () => ({ h:`Find numbers where the <b>brackets make no difference</b>: ${H("a × n^2").replace("a", "a")} is the same as ${FFh("tb")}.`.replace(/<span class="nw eqn">.*?<\/span>(?= is the same)/, FFh("tm")), chk:Z => /tm|tb/.test(Z.f) && Z.a === 1 }), () => ({ h:"Make <b>100</b> with no brackets.", chk:Z => /tm|pl|mp/.test(Z.f) && FF[Z.f][2](Z) === 100 }), () => { const k = rnd(5, 12); return { h:`Make <b>${k * k}</b> as one large square.`, chk:Z => /tb|pb/.test(Z.f) && FF[Z.f][2](Z) === k * k }; }]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  const bdStep = () => { const s = ST[S.step]; return s && s.bd && S.votes[s.id] == null && atRest() ? s : null; };
  function glide(A, ms){ topSig = ""; if(!reduceMotion){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } draw(); }
  function onAct(act, v){
    if(act === "keys"){ playOn(String(v).split(",")); return; }
    const s = bdStep(); if((act === "bd" || act === "bdone") && s){ const d = bdOf(s.id), b = S.q.b, A = f0(s.st0); REST.clear(); if(act === "bd"){ d.v = clamp(d.v + +v, 1, b + 1); d.msg = ""; glide(A, 420); return; } if(d.v === b){ vote("done"); return; } d.msg = s.bd === "h" ? `It is ${b} across and ${d.v} up. That isn’t a square${d.v < b ? " yet" : ": there are too many rows"}.` : `It is ${b} across, ${b} up and ${d.v} back. That isn’t a cube${d.v < b ? " yet" : ": there are too many squares"}.`; topSig = ""; draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null;
    if(act === "chal") L.ch = newChal(L); else if(act === "ad") L.ad = !L.ad;
    else if(act === "b"){ L.b = clamp(L.b + +v, 2, t === 1 ? 11 : 10); L.n = Math.min(L.n, t === 1 ? topN(L.b) : topR(L.b)); }
    else if(act === "n") L.n = clamp(L.n + +v, t === 3 ? 0 : 1, t === 1 ? topN(L.b) : t === 2 ? topR(L.b) : 6);
    else if(act === "a") L.a = clamp(L.a + +v, 1, 9);
    else if(act === "ff"){ L.f = v; const m = ffLim(v); L.a = Math.min(L.a, m.a); L.c = Math.min(L.c, m.c); }
    else if(act.startsWith("v_")){ const z = act.slice(2); L[z] = clamp(L[z] + +v, 1, ffLim(L.f)[z]); }
    const B = liveSt(L); topSig = ""; if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms:t === 1 || t === 2 && act === "n" ? 1200 : 620 }; S.run = { lm:true }; wake(); } draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* ---------------- the calculator presses its own keys ---------------- */
  function whenCalc(f){ const fr = $("calcFrame"), go = () => { try { const w = fr.contentWindow; if(w && w.MMTCalc){ f(w); return true; } } catch(e){} return false; }; if(go()) return; let n = 0; const t = setInterval(() => { if(go() || ++n > 80) clearInterval(t); }, 100); }
  function playOn(keys){ if(!dockOk()){ const url = CALC_URL + "?play=" + Date.now() + "#keys=" + keys.join(","); let w = null; try { w = window.open(url, "mmtCalculator", "width=430,height=820,resizable=yes"); } catch(e){} if(!w) window.open(url, "_blank"); return; } if(!S.calc) setCalc(true); whenCalc(w => w.MMTCalc.play(keys, { clear:true })); }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get CB(){ return CB; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DX(){ return DX; },
      get DY(){ return DY; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FF(){ return FF; },
      get FFh(){ return FFh; },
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
      get IDX(){ return IDX; },
      get KC(){ return KC; },
      get KDC(){ return KDC; },
      get LASTR(){ return LASTR; },
      get LAYC(){ return LAYC; },
      get LG(){ return LG; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get M1(){ return M1; },
      get MAXD(){ return MAXD; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NEED(){ return NEED; },
      get NM(){ return NM; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PAIRS(){ return PAIRS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PUT(){ return PUT; },
      get PWK(){ return PWK; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RNG(){ return RNG; },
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
      get TW(){ return TW; },
      get T_(){ return T_; },
      get VF(){ return VF; },
      get V_(){ return V_; },
      get WHO(){ return WHO; },
      get WL(){ return WL; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get ad(){ return ad; },
      get addC(){ return addC; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askN(){ return askN; },
      get askOf(){ return askOf; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axS(){ return axS; },
      get barP(){ return barP; },
      get bdOf(){ return bdOf; },
      get bdStep(){ return bdStep; },
      get belong(){ return belong; },
      get blend(){ return blend; },
      get blkO(){ return blkO; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get bs(){ return bs; },
      get bsL(){ return bsL; },
      get bsS(){ return bsS; },
      get buildAsk(){ return buildAsk; },
      get buildSteps(){ return buildSteps; },
      get calS(){ return calS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capC(){ return capC; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirIn(){ return cirIn; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpS1(){ return cmpS1; },
      get cmpT(){ return cmpT; },
      get copO(){ return copO; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cvS(){ return cvS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotF(){ return dotF; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get dpR(){ return dpR; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqC(){ return eqC; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exS3(){ return exS3; },
      get exact(){ return exact; },
      get exprS(){ return exprS; },
      get extC(){ return extC; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get ffHas(){ return ffHas; },
      get ffLim(){ return ffLim; },
      get ffP(){ return ffP; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fitS(){ return fitS; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fxT(){ return fxT; },
      get gBtn(){ return gBtn; },
      get gc(){ return gc; },
      get gcBox(){ return gcBox; },
      get gcS(){ return gcS; },
      get gcd(){ return gcd; },
      get glide(){ return glide; },
      get gp(){ return gp; },
      get growQ(){ return growQ; },
      get growS(){ return growS; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get handDown(){ return handDown; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keyRow(){ return keyRow; },
      get keysH(){ return keysH; },
      get keysOf(){ return keysOf; },
      get kidC(){ return kidC; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layC(){ return layC; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get lineNums(){ return lineNums; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnS(){ return lnS; },
      get loW(){ return loW; },
      get low1(){ return low1; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get miS(){ return miS; },
      get mini(){ return mini; },
      get miniC(){ return miniC; },
      get misS(){ return misS; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixK(){ return mixK; },
      get mixS4(){ return mixS4; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get mxH(){ return mxH; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get nameP(){ return nameP; },
      get nameS3(){ return nameS3; },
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
      get noW(){ return noW; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneC(){ return oneC; },
      get oneSq(){ return oneSq; },
      get oneText(){ return oneText; },
      get onlyW(){ return onlyW; },
      get optsL(){ return optsL; },
      get oth(){ return oth; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownAsk(){ return ownAsk; },
      get pN(){ return pN; },
      get packC(){ return packC; },
      get padB(){ return padB; },
      get panW(){ return panW; },
      get parO(){ return parO; },
      get parW(){ return parW; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pickS(){ return pickS; },
      get pillS(){ return pillS; },
      get plS(){ return plS; },
      get plS4(){ return plS4; },
      get plain(){ return plain; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get pnl(){ return pnl; },
      get preS(){ return preS; },
      get putP(){ return putP; },
      get putS(){ return putS; },
      get putV(){ return putV; },
      get pvS(){ return pvS; },
      get pw(){ return pw; },
      get pwV(){ return pwV; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r4Ask(){ return r4Ask; },
      get r6(){ return r6; },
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
      get rowW(){ return rowW; },
      get rowsP(){ return rowsP; },
      get rs(){ return rs; },
      get rsF(){ return rsF; },
      get rsP(){ return rsP; },
      get rsS(){ return rsS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shW(){ return shW; },
      get shapeS(){ return shapeS; },
      get showStory(){ return showStory; },
      get shpC(){ return shpC; },
      get shpO(){ return shpO; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sizO(){ return sizO; },
      get spS(){ return spS; },
      get spanO(){ return spanO; },
      get sqA(){ return sqA; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqS(){ return sqS; },
      get stR(){ return stR; },
      get stSig(){ return stSig; },
      get stackS(){ return stackS; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swapC(){ return swapC; },
      get tabX(){ return tabX; },
      get tc(){ return tc; },
      get tenS(){ return tenS; },
      get tierO(){ return tierO; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesO(){ return tilesO; },
      get timesS(){ return timesS; },
      get tipOf(){ return tipOf; },
      get tkW(){ return tkW; },
      get tmS(){ return tmS; },
      get tms(){ return tms; },
      get tn(){ return tn; },
      get tog(){ return tog; },
      get toks(){ return toks; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topN(){ return topN; },
      get topR(){ return topR; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unB(){ return unB; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get waysS(){ return waysS; },
      get whenCalc(){ return whenCalc; },
      get wholeS(){ return wholeS; },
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
   POWERS AND INDEX NOTATION (pw) — the little number counts how many of
   the base are multiplied. From What Is the Little Number Doing? NESA dot
   points 1 to 4.
   ===================================================================== */
const gwM = (b, n, o) => pwV(b, n) <= 125 && n < 7 ? lnM({ tab:1, k:"gw", b, n, nt:1 }, o) : Object.assign({}, o);
const PWL = { sweet:[[2, 3], [3, 2], [4, 2], [2, 4], [3, 3], [5, 2], [4, 3]], mild:[[2, 5], [3, 4], [5, 3], [4, 3], [6, 2], [2, 4], [10, 2], [7, 2], [8, 2]], medium:[[5, 4], [4, 4], [6, 3], [2, 7], [9, 3], [7, 3], [8, 3], [3, 5], [2, 8]], spicy:[[2, 9], [3, 6], [6, 4], [11, 3], [12, 3], [4, 5], [5, 5]] };

/* ---------- index notation ---------- */
function pwFull(level){
  const [b, n] = pick([[4, 3], [5, 3], [3, 4], [5, 2], [2, 5], [2, 3], [6, 2], [4, 2]]), v = pwV(b, n); return CH(gwM(b, n, { cat:"pw-note", key:"full", start:"rd", stop:"rd", land:"g" + n, q:`What does ${pwQ(b, n)} mean?`, sig:b + "^" + n, why:() => `The little ${n} counts the ${b}s: ${manyOf(n, b)}, multiplied. ${pwQ(b, n)} = ${whV(b, n)}.` }),
    [[xs(Array(n).fill(b))], b * n !== v ? [Hq(`${b} × ${n}`), `That is ${manyOf(n, b)} <b>added</b>. Here they are multiplied.`] : null, [Hq(Array(n).fill(b).join(" + ")), "Those are added. In a power they are multiplied."], b !== n ? [xs(Array(b).fill(n)), `The large number, ${b}, is the one that is multiplied.`] : null, [xs(Array(n + 1).fill(b)), `The little ${n} says that there are ${wordN(n)} of them.`]], 3);
}
function pwWordQ(level){
  const [b, n] = pick(level === "sweet" ? [[7, 4], [9, 3], [5, 6], [8, 2], [6, 5]] : [[12, 4], [3, 10], [15, 2], [4, 7], [20, 3]]), v = whV(b, n);
  const R = [rowF("The base is", Fr_(b, [[n, `That is the index. The base is the number that is multiplied.`]])), rowF("The index is", Fr_(n, [[b, `That is the base. The index counts how many of them there are.`]]))];
  if(level !== "sweet") R.push(rowPick("Another word for the index is", [["exponent"], ["base", "The base is the number that is multiplied."], ["product", "A product is the answer when numbers are multiplied."]]));
  return FORMQ(lnM({ tab:1, k:"gw", b:2, n:3 }, { cat:"pw-word", key:"word", view:`${VIEW.ln} Another one`, start:"nm", stop:"wd", help:["nm"], land:"wd", q:`Look at ${pwQ(b, n)}.`, sig:"w" + b + n, why:() => `${b} is the base: it is the number that is multiplied. ${n} is the index: it counts how many ${b}s there are. The index is also called the power or the exponent.` }), R);
}
function pwWrite(level){
  if(level === "sweet"){ const [b, n] = pick([[7, 4], [6, 3], [9, 4], [5, 4], [8, 3], [3, 5]]); return CH(lnM({ tab:1, k:"gw", b:2, n:3 }, { cat:"pw-note", key:"write", view:`${VIEW.ln} Another one`, start:"g2", stop:"nm", help:["g2", "g3"], q:`Which one is ${xs(Array(n).fill(b))}?`, sig:"s" + b + n, why:() => `There are ${manyOf(n, b)}, multiplied, so the base is ${b} and the index is ${n}: ${pwQ(b, n)}.` }), [[pwQ(b, n)], [pwQ(n, b), `That is ${manyOf(b, n)} multiplied.`], [Hq(`${b} × ${n}`), `That is ${manyOf(n, b)} added.`], [pwQ(b, n - 1), `Count the ${b}s. The × signs aren’t what you count.`]], 4); }
  if(level === "mild"){ const [b, n] = pick([[7, 5], [6, 4], [10, 6], [5, 6], [8, 4], [11, 3], [4, 7]]); return NUMQ(lnM({ tab:1, k:"gw", b:3, n:3 }, { cat:"pw-note", key:"write", view:`${VIEW.ln} Another one`, start:"g2", stop:"nm", help:["g2", "g3"], calc:false, q:`Write ${xs(Array(n).fill(b))} as a power.`, sig:"s" + b + n, why:() => `The base is the number that is multiplied, ${b}. There are ${wordN(n)} of them, so the index is ${n}: ${pwQ(b, n)}.` }), [Fr_(b, [[n, `The base is the number that is multiplied. There are ${wordN(n)} of them.`]], { al:"The base", w:"sm" }), Fr_(n, [[n - 1, `That counts the × signs. Count the ${b}s.`], [b, `The index counts how many ${b}s there are.`]], { al:"The index", w:"sm" })], PWBOX(0, 1)); }
  const [L, E] = until(() => { const P = shuffle(level === "medium" ? [2, 3, 5, 7] : [2, 3, 5, 7, 11]).slice(0, level === "medium" ? 2 : pick([2, 3])).sort((a, b) => a - b), E = P.map(p => [p, rnd(1, 4)]), L = E.flatMap(([p, e]) => Array(e).fill(p)); return [L, E]; }, ([L, E]) => L.length > 3 && L.length < 7 && E.filter(z => z[1] > 1).length > 1) || [[2, 2, 5, 5, 5], [[2, 2], [5, 3]]];
  const M = level === "medium" ? L : until(() => shuffle(L), z => z.join() !== L.join(), 50) || L, N = prdL(L), one = E.find(z => z[1] === 1);
  return MBQ({ cat:"pw-note", key:"write", q:`Write this in index notation. <span class="wds eqD">${M.map((v, i) => `<span class="nw eqn">${nS(v)}${i < M.length - 1 ? " ×" : ""}</span>`).join(" ")}</span>`, sig:"m" + M.join(""), why:() => `${E.map(([p, e]) => `${cap(manyOf(e, p))}`).join(", ").replace(/, ([^,]*)$/, " and $1").replace(/ and (.)/, (m, c) => " and " + c.toLowerCase())}: ${IXH(E)}.` }, [IXB()], "@0@", ([A]) => {
    const { v, T } = A, ok = E.length === T.length && E.every(([p, e]) => T.some(z => z[0] === p && z[1] === e)); if(ok) return true; if(v === N && T.length > E.length) return { nudge:"That is worth the same. Now write each base once, with an index." }; if(v === N) return `That is worth the same, but keep the bases as they are: ${E.map(z => z[0]).join(", ").replace(/, ([^,]*)$/, " and $1")}.`;
    const k = E.find(([p, e]) => { const z = T.find(q => q[0] === p); return !z || z[1] !== e; }); return k ? T.some(z => z[0] === k[0]) ? `Count the ${k[0]}s again. There ${k[1] === 1 ? "is" : "are"} ${wordN(k[1])}.` : `There is a ${k[0]} in it too.` : ""; }, { sol:E.map(([p, e]) => e === 1 ? String(p) : `${p}^(${e})`).join("×"), one });
}
/* every card that is worth the same */
function pwMany(level){
  const [b, n] = pick(level === "mild" ? [[3, 4], [2, 4], [5, 3], [2, 5]] : [[3, 4], [2, 6], [5, 4], [4, 3], [10, 4]]), v = pwV(b, n), sq = n % 2 === 0 && level !== "mild" ? [Hq(`${b * b}^${n / 2}`), `${Hq(`${b * b}^${n / 2}`)} = ${nS(v)}`] : null;
  const G = [[xs(Array(n).fill(b))], [nS(v)], [Hq(`${unitP(b, n - 1)} × ${b}`)], sq].filter(Boolean).map(z => ({ h:z[0], ok:true })), W = [[Hq(`${b} × ${n}`), `${Hq(`${b} × ${n}`)} is ${b * n}.`], b !== n && pwV(n, b) !== v ? [pwQ(n, b), `${pwQ(n, b)} is ${nS(pwV(n, b))}, not ${nS(v)}.`] : null, [Hq(Array(n).fill(b).join(" + ")), `Those are added. They come to ${b * n}.`]].filter(Boolean).map(z => ({ h:z[0], ok:false, why:z[1] }));
  const L = shuffle(shuffle(G).slice(0, 3).concat(shuffle(W).slice(0, 2)));
  return BDQ(gwM(b, n, { cat:"pw-note", key:"many", start:"rd", stop:"rd", land:"g" + n, q:`Choose every card that is worth the same as ${pwQ(b, n)}.`, sig:"y" + b + n, why:() => `${pwQ(b, n)} = ${whV(b, n)}${sq && L.some(z => z.h === sq[0]) ? `, and ${sq[1]} as well` : ""}. But ${b} × ${n} is ${manyOf(n, b)} added.` }), { mode:"many", L });
}

/* ---------- what it is worth ---------- */
function pwVal(level){
  const [b, n] = pick(PWL[level]), v = pwV(b, n), calc = level === "medium" && v > 500 || level === "spicy";
  return NUMQ(gwM(b, n, { cat:"pw-val", key:"val", start:"rd", stop:"g" + n, help:["rd"].concat(upTo(n - 2).map(i => "g" + (i + 2))), land:"g" + n, calc, keys:calc ? `${b}^${n}=` : null, q:`What is ${pwQ(b, n)}?`, sig:"v" + b + n, why:() => `${pwQ(b, n)} = ${whV(b, n)}.` }), [Fr_(v, slipP(b, n))]);
}
function pwNext(level){
  if(level === "spicy"){ const [b, n] = pick([[2, 10], [3, 6], [2, 8], [5, 4]]), v = pwV(b, n); return FORMQ({ cat:"pw-next", key:"next", q:`${Hq(`${b}^{${n}} = ${nS(v)}`)}. Use it to find these.`, sig:"n" + b + n, why:() => `One more on the index multiplies by ${b}, and one less divides by ${b}. So ${Hq(`${nS(v)} × ${b} × ${b} = ${nS(v * b * b)}`)}, and ${Hq(`${nS(v)} ÷ ${b} = ${nS(v / b)}`)}.` }, [rowF(`${pwQ(b, n + 2)} =`, Fr_(v * b * b, [[v + 2, "The index goes up by 2. The number is multiplied."], [v * 2 * b, `Multiply by ${b}, and then by ${b} again.`], [v * b, `That is ${pwQ(b, n + 1)}.`], [v + 2 * b, `Each step multiplies by ${b}. Nothing is added.`]])), rowF(`${pwQ(b, n - 1)} =`, Fr_(v / b, [[v - b, `One less on the index divides by ${b}.`], [v - 1, `One less on the index divides by ${b}.`]]))]); }
  if(level === "medium"){ const [b, n] = pick([[5, 4], [3, 5], [10, 3], [4, 3], [2, 6]]); return NUMQ({ cat:"pw-next", key:"next", calc:false, q:`How many times as large as ${pwQ(b, n)} is ${pwQ(b, n + 2)}?`, sig:"t" + b + n, why:() => `${pwQ(b, n + 2)} has two more ${b}s multiplied, so it is ${Hq(`${b} × ${b} = ${b * b}`)} times as large.` }, [Fr_(b * b, [[2, "The index is 2 more. That means two more numbers to multiply by."], [2 * b, `Two more ${b}s are multiplied: ${b} × ${b}.`], [b, `That is one more ${b}. The index goes up by 2.`]])]); }
  const dn = level === "mild" && half(), [b, n] = pick(level === "sweet" ? [[2, 4], [3, 3], [2, 5], [4, 2], [5, 2], [2, 3]] : [[3, 4], [2, 6], [5, 3], [4, 3], [10, 4], [2, 7]]), v = pwV(b, n), a = dn ? v / b : v * b, k = dn ? n - 1 : n + 1;
  return NUMQ(gwM(b, Math.min(n, 3), { cat:"pw-next", key:"next", start:"nx", stop:"nx", calc:false, view:VIEW.ln, q:`${Hq(`${b}^${n} = ${nS(v)}`)}. What is ${pwQ(b, k)}?`, sig:"x" + b + k, why:() => dn ? `One less on the index means one ${b} fewer to multiply by, so divide by ${b}: ${Hq(`${nS(v)} ÷ ${b} = ${nS(a)}`)}.` : `One more on the index means one more ${b} to multiply by: ${Hq(`${nS(v)} × ${b} = ${nS(a)}`)}.` }), [Fr_(a, dn ? [[v - b, `That takes ${b} away. One less on the index divides by ${b}.`], [v - 1, `The index is 1 less. The number is divided by ${b}.`], [v * b, `That is ${pwQ(b, n + 1)}. The index went down.`]] : [[v + b, `That adds ${b}. One more ${b} is <b>multiplied</b>.`], [v + 1, `The index is 1 more. The number is multiplied by ${b}.`], [v * 2, `That doubles it. Multiply by the base, ${b}.`]])]);
}
function pwShape(level){
  const T = (r, c, m) => `<svg class="grdS" viewBox="0 0 ${m * 14 + 2} ${m * 14 + 2}" aria-hidden="true">${upTo(r).flatMap(i => upTo(c).map(j => `<rect x="${j * 14 + 2 + (m - c) * 7}" y="${i * 14 + 2 + (m - r) * 7}" width="12" height="12" rx="2" fill="#c7d2fe" stroke="#4338ca" stroke-width="1.200"/>`)).join("")}</svg>`;
  if(level === "sweet"){ const b = rnd(3, 5); return MC(lnM({ tab:2, k:"st", b:b === 3 ? 4 : 3 }, { cat:"pw-shape", key:"shape", gph:true, view:`${VIEW.ln} With ${b === 3 ? 4 : 3}`, start:"sq", stop:"ns", help:["sq"], land:"ws", q:`Which picture shows ${pwQ(b, 2)}, <b>${b} squared</b>?`, sig:"sh" + b, why:() => `${pwQ(b, 2)} = ${Hq(`${b} × ${b}`)}: ${b} rows of ${b}. They make a square, and that is why we say “squared”.`, ...optsD([[{ svg:T(b, b, b), name:`${b} rows of ${b} tiles` }], [{ svg:T(2, b, b), name:`2 rows of ${b} tiles` }, `That is ${b} × 2. But ${pwQ(b, 2)} is ${b} × ${b}.`], [{ svg:T(1, b, b), name:`one row of ${b} tiles` }, `That is one row of ${b}. But ${pwQ(b, 2)} is ${b} of those rows.`]]) })); }
  const b = pick([3, 4, 5, 6, 10]), c = pick([2, 3, 4, 5].filter(z => z !== b)), o = lnM({ tab:2, k:"pk", b:b === 4 ? 5 : 4 }, { cat:"pw-shape", key:"shape", view:`${VIEW.ln} With ${b === 4 ? 5 : 4}`, start:"p1", stop:"n2", help:["p1", "n1", "p2"], land:"n2" });
  return FORMQ(Object.assign(o, { q:"Squares and cubes.", sig:"sc" + b + c, why:() => `Squared means an index of 2: ${Hq(`${b}^2 = ${b} × ${b} = ${b * b}`)}. Cubed means an index of 3: ${Hq(`${c}^3 = ${c} × ${c} × ${c} = ${c * c * c}`)}.` }), [rowF(`${b} squared is`, Fr_(b * b, slipP(b, 2))), rowF(`${c} cubed is`, Fr_(c * c * c, slipP(c, 3)))]);
}

/* ---------- powers of 10 ---------- */
const TENW = { 2:"one hundred", 3:"one thousand", 4:"ten thousand", 5:"one hundred thousand", 6:"one million" };
function pwTen(level){
  if(level === "sweet"){ const n = pick([3, 4]), v = pwV(10, n); return NUMQ(lnM({ tab:3, k:"ten", n:3 }, { cat:"pw-ten", key:"ten", start:"t2", stop:n === 3 ? "t3" : "no", help:n === 3 ? ["t2"] : ["t2", "t3", "ix", "wy", "t5"], calc:false, q:`What is ${pwQ(10, n)}?`, sig:"t" + n, why:() => `${Hq(timesS(10, n))} = ${nS(v)}. Each × 10 puts one more 0 on the end, so there are ${wordN(n)} zeros.` }), [Fr_(v, [[10 * n, `That is 10 × ${n}. But ${pwQ(10, n)} is ${manyOf(n, 10)} multiplied.`], [v / 10, `That is ${pwQ(10, n - 1)}.`], [v * 10, `That is ${pwQ(10, n + 1)}.`], [pwV(n, 10), "The base is 10."]])]); }
  if(level === "mild"){ const n = pick([2, 3, 4, 5, 6]), v = pwV(10, n); return NUMQ(lnM({ tab:3, k:"nm", n:n === 6 ? 5 : 6 }, { cat:"pw-ten", key:"ten", view:`${VIEW.ln} Another one`, start:"z1", stop:"z1", land:"tm", calc:false, q:`Write <b>${TENW[n]}</b> as a power of 10.`, sig:"u" + n, why:() => `${cap(TENW[n])} is ${nS(v)}: a 1 and ${wordN(n)} zeros. So it is ${wordN(n)} 10s multiplied, ${pwQ(10, n)}.` }), [Fr_(n, [[n + 1, `Count the zeros in ${nS(v)}, not all of the digits.`], [n - 1, `Count the zeros in ${nS(v)} again.`]], { al:"The index", w:"sm" })], `<span class="pwB"><span class="pB ansW">10</span><sup>@0@</sup></span>`); }
  return pwTenA(level);
}
function pwTenA(level){
  if(level === "spicy"){ const [a, n] = pick([[2, 3], [3, 3], [4, 2], [5, 3], [3, 2], [2, 4]]), v = pwV(a * 10, n), p = pwV(a, n); return NUMQ({ cat:"pw-ten", key:"tenA", calc:false, q:`What is ${pwQ(a * 10, n)}? Think of ${a * 10} as ${a} × 10.`, sig:"p" + a + n, why:() => `${pwQ(a * 10, n)} is ${xs(Array(n).fill(a * 10))}. The ${a}s give ${Hq(`${a}^${n} = ${p}`)}, and the 10s give ${Hq(`10^${n} = ${nS(pwV(10, n))}`)}. That is ${nS(v)}.` }, [Fr_(v, [[p * 10, `The index belongs to all of ${a * 10}, so there are ${wordN(n)} 10s as well.`], [a * pwV(10, n), `The index belongs to the ${a} as well: ${Hq(`${a}^${n}`)} is ${p}.`], [a * 10 * n, `That is ${a * 10} × ${n}.`], [v / 10, "Count the zeros again."], [v * 10, "Count the zeros again."]])]); }
  const a = rnd(2, 9), n = rnd(3, 5), v = a * pwV(10, n), bk = half(.45); if(bk) return NUMQ({ cat:"pw-ten", key:"tenA", calc:false, q:`${nS(v)} = ${a} × a power of 10. What is the index?`, sig:"q" + a + n, why:() => `${nS(v)} is ${a} lots of ${nS(v / a)}, and ${Hq(`${nS(v / a)} = 10^${n}`)}.` }, [Fr_(n, [[n + 1, `Count the zeros in ${nS(v)}.`], [n - 1, `Count the zeros in ${nS(v)}.`]], { al:"The index", w:"sm" })], `<span class="ansW">${a} ×</span> <span class="pwB"><span class="pB ansW">10</span><sup>@0@</sup></span>`);
  return NUMQ(lnM({ tab:3, k:"ax", a, n }, { cat:"pw-ten", key:"tenA", after:true, land:"va", calc:false, q:`What is ${Hq(`${a} × 10^${n}`)}?`, sig:"r" + a + n, why:() => `The index belongs only to the 10. So ${Hq(`10^${n} = ${nS(pwV(10, n))}`)}, and ${a} lots of it is ${nS(v)}.` }), [Fr_(v, [[a * 10 * n, `${pwQ(10, n)} is ${manyOf(n, 10)} multiplied, not 10 × ${n}.`], [pwV(a * 10, n), `That is ${pwQ(a * 10, n)}. The index belongs only to the 10.`], [v / 10, "Count the zeros again."], [v * 10, "Count the zeros again."], [pwV(10, n) + a, `The ${a} is multiplied, not added.`]])]);
}

/* ---------- what does the index belong to? ---------- */
function pwOrd(level){
  if(level === "sweet"){ const [a, n] = pick([[2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [3, 2], [4, 3]]), v = a * n * n; return NUMQ(lnM({ tab:4, k:"tm", a:a > 3 ? 3 : a, n:Math.max(3, n) }, { mq:a > 3 || n < 3 ? null : { tab:4, l:"sweet", k:"tm", a, n }, cat:"pw-ord", key:"ord", start:"ow", stop:"ex", help:["ow"], land:"va", calc:false, q:`What is ${Hq(`${a} × ${n}^2`)}?`, sig:"o" + a + n, why:() => `The 2 belongs only to the ${n}, so square first: ${Hq(`${n}^2 = ${n * n}`)}. Then ${a} × ${n * n} = ${v}.` }), [Fr_(v, [[(a * n) ** 2, `That multiplies first, then squares. The index belongs only to the ${n}.`], [a * n * 2, `${pwQ(n, 2)} is ${n} × ${n}, not ${n} × 2.`], [a + n * n, `The ${a} is multiplied, not added.`]])]); }
  if(level === "mild"){ const pl = half(.55), n = rnd(3, 5), c = pl ? pick([2, 3, 4, 6, 7].filter(z => z !== n)) : n * n + rnd(1, 9), v = pl ? c + n * n : c - n * n, mm = pl ? { tab:4, l:"mild", k:"pl", c, n } : n < 5 && c - n * n < 7 ? { tab:4, l:"mild", k:"mi", c, n } : null; return NUMQ(Object.assign({ cat:"pw-ord", key:"ord", start:"ow", stop:"fi", help:["ow"], land:"va", calc:false, q:`What is ${Hq(`${c} ${pl ? "+" : "−"} ${n}^2`)}?`, sig:"o" + c + n + pl, why:() => `Powers come before ${pl ? "adding" : "subtracting"}. ${Hq(`${n}^2 = ${n * n}`)}, and ${c} ${pl ? "+" : "−"} ${n * n} = ${v}.` }, mm ? { eng:"ln", view:VIEW.ln, mq:mm } : {}), [Fr_(v, [[(pl ? c + n : c - n) ** 2, `That ${pl ? "adds" : "subtracts"} first. The 2 belongs only to the ${n}.`], [pl ? c + 2 * n : c - 2 * n, `${pwQ(n, 2)} is ${n} × ${n}, not ${n} × 2.`]])]); }
  if(level === "medium"){ const q = until(() => ({ c:rnd(2, 40), a:rnd(2, 4), n:rnd(3, 5), o:pick(["+", "-"]) }), q => (q.o === "+" ? q.c < 10 && q.c !== q.n && q.c !== q.a : q.c > q.a * q.n * q.n) && q.a !== q.n) || { c:5, a:2, n:3, o:"+" }, s = q.n * q.n, p = q.o === "+", v = p ? q.c + q.a * s : q.c - q.a * s, sg = p ? "+" : "−";
    return NUMQ(lnM({ tab:4, l:"med", k:"mix", c:q.c, a:q.a, n:q.n, o:q.o }, { cat:"pw-ord", key:"ord", start:"f1", stop:"f2", help:["f1"], land:"va", calc:false, q:`What is ${Hq(`${q.c} ${sg} ${q.a} × ${q.n}^2`)}?`, sig:"o" + JSON.stringify(q), why:() => `The power first: ${Hq(`${q.n}^2 = ${s}`)}. Then multiply: ${q.a} × ${s} = ${q.a * s}. Then ${p ? "add" : "subtract"}: ${q.c} ${sg} ${q.a * s} = ${v}.` }), [Fr_(v, [[p ? (q.c + q.a) * s : (q.c - q.a) * s, `That ${p ? "adds" : "subtracts"} too soon. Multiply before you ${p ? "add" : "subtract"}.`], [p ? q.c + (q.a * q.n) ** 2 : q.c - (q.a * q.n) ** 2, `The index belongs only to the ${q.n}. Square before you multiply.`], [p ? q.c + q.a * q.n * 2 : q.c - q.a * q.n * 2, `${pwQ(q.n, 2)} is ${q.n} × ${q.n}, not ${q.n} × 2.`]])]); }
  const Z = pick([() => { const a = rnd(5, 9), b = rnd(1, 3), c = rnd(2, 5), d = a - b; return [`(${a} − ${b})^2 × ${c}`, d * d * c, `The brackets first: ${a} − ${b} = ${d}. Then the power: ${Hq(`${d}^2 = ${d * d}`)}. Then ${d * d} × ${c} = ${d * d * c}.`, [[(d * c) ** 2, "The index comes before the ×."], [(a * a - b * b) * c, "Work out the brackets before you square."], [d * 2 * c, `${pwQ(d, 2)} is ${d} × ${d}.`]]]; },
    () => { const [a, b] = pick([[2, 3], [3, 2], [2, 4], [4, 2], [2, 5]]), x = a ** 3, y = b ** 2; return [`${a}^3 + ${b}^2`, x + y, `Each power first: ${Hq(`${a}^3 = ${x}`)} and ${Hq(`${b}^2 = ${y}`)}. Then ${x} + ${y} = ${x + y}.`, [[(a + b) ** 3, "Don’t add the bases. Work out each power first."], [(a + b) ** 5, "Don’t add the bases. Work out each power first."], [a * 3 + b * 2, "An index isn’t a number to multiply by."], [x * y, "The powers are added."]]]; },
    () => { const n = pick([2, 3, 4]), k = pick([3, 5, 2]), t = n ** 3 * k; return [`${t} ÷ ${n}^3`, k, `The power first: ${Hq(`${n}^3 = ${n ** 3}`)}. Then ${t} ÷ ${n ** 3} = ${k}.`, [[(t / n) ** 3, "The index comes before the ÷."], [t / (n * 3), `${pwQ(n, 3)} is ${xs([n, n, n])}, not ${n} × 3.`]]]; },
    () => { const a = pick([10, 12, 9]), b = pick([2, 3]), c = pick([2, 3]), v = a * a - b * c ** 2; return [`${a}^2 − ${b} × ${c}^2`, v, `The powers first: ${a * a} and ${c * c}. Then multiply: ${b} × ${c * c} = ${b * c * c}. Then ${a * a} − ${b * c * c} = ${v}.`, [[(a * a - b) * c * c, "Multiply before you subtract."], [a * a - (b * c) ** 2, `The index belongs only to the ${c}.`]]]; }])();
  return NUMQ({ cat:"pw-ord", key:"ord", calc:false, q:`What is ${Hq(Z[0])}?`, sig:"z" + Z[0], why:() => Z[2] }, [Fr_(Z[1], Z[3])]);
}
function pwBr(level){
  const { c, a, n } = until(() => ({ c:rnd(2, 6), a:rnd(2, 3), n:rnd(3, 4) }), q => new Set(LND.putV(q)).size === 4 && Math.max(...LND.putV(q)) <= 400 && new Set([q.c, q.a, q.n]).size === 3) || { c:5, a:2, n:3 }, V = LND.putV({ c, a, n }), F4 = [`${c} + ${a} × ${n}^2`, `(${c} + ${a}) × ${n}^2`, `${c} + (${a} × ${n})^2`, `(${c} + ${a} × ${n})^2`], i = rnd(1, 3), w = k => `${Hq(F4[k])} = ${V[k]}.`;
  return CH(lnM({ tab:4, l:"spicy", k:"put", c, a, n }, { cat:"pw-ord", key:"br", after:true, land:"nc", q:`Which one is worth <b>${V[i]}</b>?`, sig:"b" + c + a + n + i, why:() => `${i === 1 ? `The brackets first: ${c} + ${a} = ${c + a}. Then ${Hq(`${n}^2 = ${n * n}`)}, and ${c + a} × ${n * n} = ${V[1]}` : i === 2 ? `The brackets first: ${a} × ${n} = ${a * n}. Then ${Hq(`${a * n}^2 = ${(a * n) ** 2}`)}, and ${c} + ${(a * n) ** 2} = ${V[2]}` : `Everything in the brackets first: ${c} + ${a} × ${n} = ${c + a * n}. Then ${Hq(`${c + a * n}^2 = ${V[3]}`)}`}.` }), [[Hq(F4[i])], ...[0, 1, 2, 3].filter(k => k !== i).map(k => [Hq(F4[k]), w(k)])], 4);
}

/* ---------- which is larger, and what is missing ---------- */
function pwCmp(level){
  const P = pick(level === "sweet" ? [[2, 3, 3, 2], [2, 4, 4, 2], [2, 5, 5, 2]] : [[3, 4, 4, 3], [2, 6, 6, 2], [2, 5, 3, 3], [2, 4, 4, 2], [7, 2, 2, 6], [3, 3, 5, 2]]), sw = half(), a = sw ? [P[2], P[3]] : [P[0], P[1]], c = sw ? [P[0], P[1]] : [P[2], P[3]], x = pwV(...a), y = pwV(...c), g = x > y ? 0 : x < y ? 1 : 2, nm = [pwQ(...a), pwQ(...c), "They are the same"], w = `${Hq(`${a[0]}^${a[1]} = ${x}`)}, and ${Hq(`${c[0]}^${c[1]} = ${y}`)}.`;
  return MC(lnM({ tab:1, l:"med", k:"cmp", a, c }, { cat:"pw-cmp", key:"cmp", keep:true, right:g, opts:nm, whys:nm.map((z, i) => i === g ? null : w), start:"wa", stop:"va", help:["wa"], land:"who", q:`Which is larger, ${nm[0]} or ${nm[1]}?`, sig:"c" + P.join("") + sw, why:() => `${pwQ(...a)} = ${whV(...a)}, and ${pwQ(...c)} = ${whV(...c)}. ${g === 2 ? "They are the same." : `So ${nm[g]} is larger.`}` }));
}
function pwOrder(level){
  const L = until(() => shuffle(level === "medium" ? [[2, 5], [3, 3], [5, 2], [2, 6], [3, 4], [4, 3], [7, 2], [10, 2], [2, 7], [6, 2], [2, 3], [3, 2]] : [[2, 8], [3, 5], [6, 3], [5, 3], [2, 7], [11, 2], [10, 3], [2, 10], [3, 6], [4, 5], [5, 4], [12, 2]]).slice(0, 4), L => new Set(L.map(z => pwV(...z))).size === 4) || [[2, 5], [3, 3], [5, 2], [10, 2]];
  return BDQ({ cat:"pw-cmp", key:"order", q:"Put these in order, smallest first.", sig:"or" + L.join("|"), why:() => `${L.slice().sort((a, b) => pwV(...a) - pwV(...b)).map(z => Hq(`${z[0]}^${z[1]} = ${nS(pwV(...z))}`)).join(", ")}.` }, { mode:"ord", ends:["smallest", "largest"], L:L.map(z => ({ h:pwQ(...z), v:pwV(...z) })), whyO:(a, b) => `Check ${a.h} and ${b.h}.` });
}
function pwMiss(level){
  const [b, n] = pick(level === "medium" ? [[2, 5], [3, 4], [2, 6], [5, 3], [10, 5]] : [[3, 5], [2, 8], [4, 4], [6, 3], [5, 4]]), [c, m] = pick(level === "medium" ? [[5, 3], [4, 3], [7, 2], [9, 2], [10, 3]] : [[10, 4], [3, 4], [6, 3], [2, 5], [8, 3]].filter(z => z[0] !== b)), N = [[4, 3], [5, 3], [3, 3], [7, 2], [9, 2]].filter(z => z[0] !== c), [d, e] = pick(N), v = pwV(b, n), w = pwV(c, m);
  return FORMQ(lnM({ tab:1, l:"spicy", k:"mis", b:d, n:e, z:"b" }, { cat:"pw-miss", key:"miss", view:`${VIEW.ln} Another one`, start:"m1", stop:"last", land:"m3", q:"Find each missing number.", sig:"i" + b + n + c + m, why:() => `${whV(b, n)}, so the index is ${n}. For the second one, ${whV(c, m)}, so the base is ${c}.` }), [rowF(`${Hq(`${b}^? = ${nS(v)}`)}. The index is`, Fr_(n, [[v / b, `${b} × ${nS(v / b)} = ${nS(v)}, but the index counts how many ${b}s are multiplied.`], [n - 1, `${Hq(`${b}^${n - 1} = ${nS(v / b)}`)}. One more.`], [n + 1, `${Hq(`${b}^${n + 1} = ${nS(v * b)}`)}. One too many.`]])), rowF(`${Hq(`?^${m} = ${nS(w)}`)}. The base is`, Fr_(c, [[w % m ? NaN : w / m, `${nS(w / m)} × ${m} = ${nS(w)}, but you need ${wordN(m)} equal numbers <b>multiplied</b>.`], [c + 1, `${Hq(`${c + 1}^${m} = ${nS(pwV(c + 1, m))}`)}. That is too large.`], [c - 1, `${Hq(`${c - 1}^${m} = ${nS(pwV(c - 1, m))}`)}. That is too small.`]]))]);
}

/* ---------- make one, and explain one ---------- */
function pwMake(level){
  const [v, S1, S2] = pick([[64, [2, 6], [8, 2]], [81, [3, 4], [9, 2]], [16, [2, 4], [4, 2]], [256, [2, 8], [16, 2]], [625, [5, 4], [25, 2]], [729, [3, 6], [9, 3]]]), rd = t => { const r = rdT(t); return r.err ? r : r.T.length > 1 ? { err:"Use one base and one index in each box." } : r; };
  return MBQ({ cat:"pw-make", key:"make", q:`Write <b>${v}</b> as a power in <b>two</b> different ways. Each index must be 2 or more.`, sig:"k" + v, why:() => { const [b, n] = S1, [c, m] = S2, k = n / m; return `${pwQ(b, n)} = ${nS(v)}. Join the ${b}s in groups of ${k}, and each group is ${c}, so ${pwQ(c, m)} = ${nS(v)} too.`; } }, [IXB({ al:"One way", sm:true, rd }), IXB({ al:"Another way", sm:true, rd })], `@0@ <span class="ansW">and</span> @1@`, V => {
    const Z = V.map(z => z.T[0]), ok = V.map(z => z.v === v); if(Z.some(z => z[1] < 2)) return { nudge:"Each index must be 2 or more." }; const i = ok.indexOf(false); if(i >= 0) return { marks:ok, say:`${pwQ(...Z[i])} is ${nS(V[i].v)}, not ${nS(v)}.` }; return Z[0][0] === Z[1][0] ? { nudge:"Those are the same. Try a different base." } : true; }, { sol:[`${S1[0]}^(${S1[1]})`, `${S2[0]}^(${S2[1]})`] });
}
const ASNP = [
  ["The square of a whole number is larger than the number.", "s", `${Hq("5^2 = 25")} is larger than 5, but ${Hq("1^2 = 1")} isn’t larger than 1.`], ["Swapping the base and the index gives the same answer.", "s", `${Hq("2^4")} and ${Hq("4^2")} are both 16, but ${Hq("2^3 = 8")} and ${Hq("3^2 = 9")}.`], ["Squaring a number gives the same answer as doubling it.", "s", `It does for 2: ${Hq("2^2 = 4")}. It doesn’t for 3: ${Hq("3^2 = 9")}, and 3 × 2 = 6.`],
  ["An odd number to the power of 3 is odd.", "a", "Odd × odd × odd is always odd."], ["The cube of a whole number that is more than 1 is larger than its square.", "a", `There is one more of the number to multiply by: ${Hq("4^3 = 64")}, and ${Hq("4^2 = 16")}.`], [`A power of 10, such as ${Hq("10^3")}, has the same number of zeros as its index.`, "a", "Each × 10 puts one more 0 on the end."],
  [`A power of 2, such as ${Hq("2^5")}, is odd.`, "n", "Every one of them is 2 × something, so it is even."], ["The index is the number that is multiplied.", "n", "The base is multiplied. The index counts how many of them there are."], [`A power of 5, such as ${Hq("5^3")}, ends in 0.`, "n", "They all end in 5: 5, 25, 125, 625."]];
const pwAsn = level => asnQ({ cat:"pw-asn", key:"asn", q:"Is each one always, sometimes or never true?" }, ASNP, 3);
const MISP = {
  mul:l => { const [b, n] = pick([[2, 3], [5, 2], [3, 4], [4, 3], [2, 5]]); return { q:`${pwQ(b, n)} is ${b * n}.`, w:`${pwQ(b, n)} = ${whV(b, n)}.`, L:[[`The base was multiplied by the index`], [`The numbers were added`, `${b} + ${n} is ${b + n}.`], [`The base and the index were swapped`, `${pwQ(n, b)} is ${nS(pwV(n, b))}.`]], o:{ sig:"mul" + b + n } }; },
  swap:l => { const [b, n] = pick([[3, 5], [2, 4], [5, 3], [4, 2], [7, 3]].filter(z => pwV(...z) !== pwV(z[1], z[0]))); return { q:`${pwQ(b, n)} means ${xs(Array(b).fill(n))}.`, w:`The base, ${b}, is the number that is multiplied: ${xs(Array(n).fill(b))}.`, L:[["The base and the index were swapped"], ["The base was multiplied by the index", `That would be ${b} × ${n}.`], [`There should be ${wordN(n + 1)} of them`, `The index is ${n}, so there are ${wordN(n)}.`]], o:{ sig:"sw" + b + n } }; },
  first:l => { const [a, n] = pick([[2, 3], [2, 5], [3, 4], [4, 5]]); return { q:`${Hq(`${a} × ${n}^2`)} is ${(a * n) ** 2}.`, w:`${Hq(`${n}^2 = ${n * n}`)}, and ${a} × ${n * n} = ${a * n * n}.`, L:[[`${a} × ${n} was worked out before squaring`], [`${n} was doubled instead of squared`, `That would be ${a} × ${n * 2} = ${a * n * 2}.`], [`The ${a} was added`, `That would be ${a} + ${n * n} = ${a + n * n}.`]], o:{ sig:"fi" + a + n } }; },
  add:l => { const [c, n] = pick([[5, 2], [4, 3], [6, 4], [2, 5]]); return { q:`${Hq(`${c} + ${n}^2`)} is ${(c + n) ** 2}.`, w:`The power comes first: ${Hq(`${n}^2 = ${n * n}`)}, and ${c} + ${n * n} = ${c + n * n}.`, L:[["The numbers were added before squaring"], [`${n} was doubled instead of squared`, `That would be ${c} + ${2 * n} = ${c + 2 * n}.`], ["Both numbers were squared, then added", `That would be ${c * c} + ${n * n} = ${c * c + n * n}.`]], o:{ sig:"ad" + c + n } }; },
  ten:l => { const n = pick([4, 5, 6]); return { q:`${pwQ(10, n)} is ${10 * n}.`, w:`${pwQ(10, n)} is ${manyOf(n, 10)} multiplied: ${nS(pwV(10, n))}.`, L:[[`10 was multiplied by ${n}`], ["One zero is missing", `${nS(pwV(10, n))} has ${wordN(n)} zeros. ${10 * n} isn’t one zero away from it.`], [`${n} was multiplied by itself`, `The base is 10.`]], o:{ sig:"te" + n } }; },
  signs:l => { const [b, n] = pick([[6, 4], [5, 3], [3, 5]]); return { q:`${pwQ(b, n)} has ${wordN(n)} × signs in it, so it is ${xs(Array(n + 1).fill(b))}.`, w:`The index counts the numbers, not the × signs: ${xs(Array(n).fill(b))}.`, L:[[`The index counts the ${b}s, not the × signs`], ["The index counts the × signs, but there are too many", `Count the × signs: there are ${wordN(n)}. The index counts the ${b}s.`], [`The ${b}s should be added`, "A power multiplies."]], o:{ sig:"si" + b + n } }; },
  part:l => { const [a, n] = pick([[2, 3], [3, 2], [5, 2], [4, 2]]); return { q:`${pwQ(a * 10, n)} is ${pwV(a, n) * 10}.`, w:`The index belongs to all of ${a * 10}: ${xs(Array(n).fill(a * 10))} = ${nS(pwV(a * 10, n))}.`, L:[[`The 0 was left out: there are ${wordN(n)} 10s as well`], [`${a * 10} was multiplied by ${n}`, `That would be ${a * 10 * n}.`], [`${pwQ(a, n)} was worked out wrongly`, `${Hq(`${a}^${n} = ${pwV(a, n)}`)} is right.`]], o:{ sig:"pa" + a + n } }; }
};
const pwMis = misQ("pw-mis", MISP, { sweet:["mul", "swap", "signs"], mild:["mul", "swap", "add", "ten", "signs"], medium:["first", "add", "ten"], spicy:["part", "first", "add"] });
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
