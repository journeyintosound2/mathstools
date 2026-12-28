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
ENG.hl = (function(HOOK){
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
     HOW LONG IS THE EDGE?: settings
     ===================================================================== */
  const STORE = "mmt.howLongEdge.v1";
  const TABS = [1, 2, 3, 4];
  const vdt = (id, words, ok) => { const v = S.votes[id]; return v == null || !words[v] ? "" : ` You said ${words[v]}${v === ok ? ", and that is right." : ". Look again."}`; };
  const TAG = { 1:"Find the edge", 2:"How far along?", 3:"Cut the square", 4:"Where does it stop?" };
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


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, WHO = ["Ben", "Priya", "Noah", "Zara", "Leo", "Isla"], up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* a question with numbers for answers: the right one, then wrong ones ([number, why] or [number, why, the way it is written]); any that come to the same number are left out */
  function askV(q, v, yes, L, o){ const seen = new Set([n9(v)]), out = [[(o && o.f || nS)(v), Yes(yes)]]; L.forEach(z => { if(!z || !isFinite(z[0]) || z[0] < 0 || seen.has(n9(z[0])) || out.length > 2) return; if(!(o && o.dec) && !isInt(z[0])) return; seen.add(n9(z[0])); out.push([z[2] || (o && o.f || nS)(z[0]), z[1]]); }); return askD(q, out, o); }
  /* a prediction that is only judged later: the first choice is the right one. words are what the class said */
  const callQ = (q, L) => { const Z = "abc", seen = new Set(), K = L.filter(z => { const k = String(z).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3); return { q, opts:K.map((z, i) => [Z[i], z]), ok:"a", hold:true, why:{} }; };
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  const isAre = n => n === 1 ? "is" : "are", N9 = (n, d) => +n.toFixed(d), sqW = r => `${nS(r)} × ${nS(r)} = ${nS(n9(r * r))}`, cbW = r => `${nS(r)} × ${nS(r)} × ${nS(r)} = ${nS(n9(r * r * r))}`, pwW = (r, m) => m === 3 ? cbW(r) : sqW(r), WD = { 2:["square", "tiles", "√", "squares"], 3:["cube", "small cubes", "∛", "cubes"] };
  /* the calculator's keys: a line of them, and a button that presses them on the MMT-100AU */
  const KC = { sqrt:["√"], shift:["SHIFT", "sf"], eq:["=", "eq"], dot:["·", "d"], add:["+"], mul:["×"], right:["▶"] }, keysOf = s => [...String(s)].map(z => z === "." ? "dot" : z), keysH = K => `<span class="keys">${K.map(k => `<span class="kc ${KC[k] ? KC[k][1] || "" : "d"}">${KC[k] ? KC[k][0] : k}</span>`).join("")}</span>`;
  const keyRow = (K, res) => `<div class="kRow">${keysH(K)}${res ? `<span class="lcdR">${res}</span>` : ""}<button type="button" class="kplay" data-act="keys" data-v="${K.join(",")}">&#9654; Press</button></div>`, lcd = v => String(+v.toPrecision(10)), keysR = (N, m) => (m === 3 ? ["shift"] : []).concat(["sqrt"], keysOf(N), ["eq"]);

  /* =====================================================================
     THE QUESTIONS
     1  { k:"sq", N } a square number of tiles · { k:"cb", N } a cube number of small cubes · { k:"nx", N, m } N tiles (m 2) or small cubes (m 3) that don’t make one · { k:"bt", N } N tiles and N small cubes · { k:"hu", n, m } n × n hundreds, or n × n × n thousands
     2  { k:"ch", N } a square laid on the chart · { k:"hf", N } the same, tested halfway · { k:"es", N } to one decimal place · { k:"cu", N } a cube root to one decimal place · { k:"rv", n } which numbers have a root between n and n + 1
     3  { k:"cs", a, b } (a × b)² · { k:"rp", a, b } √(a² × b²) · { k:"bg", N } split a large square number · { k:"ad", a, b } √a² + √b² or √(a² + b²) · { k:"nt", a, b } √a × √b, when neither is whole
     4  { k:"bw", a, b, o } two places for the end of the bar · { k:"od", s } work a row out, one part at a time · { k:"tg", N, O, t } how far should the bar go? (t of the three numbers)
     ===================================================================== */
  const nonS = (lo, hi) => { const L = []; for(let n = lo; n <= hi; n++) if(!rtW(n, 2)) L.push(n); return L; };
  const L1 = { sq:{ sweet:[16, 25, 36, 49, 64, 81, 100], mild:[121, 144, 81, 100] }, cb:{ sweet:[8, 27, 64], mild:[27, 64, 125, 216] }, n2:[20, 27, 30, 40, 50, 60, 70, 75, 90], n3:[10, 20, 30, 40, 50, 60, 75, 90, 100, 120], bt:[64, 27, 36, 49, 100, 125, 25, 81, 16] };
  /* to one decimal place: the tile estimate must be between 0.2 and 0.8 of the way */
  const estE = (N, m) => { const n = flR(N, m), a = pwV(n, m), c = pwV(n + 1, m), f = (N - a) / (c - a), e = n9(n + Math.round(f * 10) / 10), v = rtV(N, m), lo = n9(Math.floor(v * 10 + 1e-9) / 10); return { n, a, c, f, e, lo, hi:n9(lo + .1), g:N - a, w:c - a }; };
  const okE = (N, m) => { const E = estE(N, m); return !rtW(N, m) && E.f > .17 && E.f < .84 && Math.abs(E.e - rtV(N, m)) < .12; };
  const SPL = N => { const L = []; for(let p = 2; p * p <= N; p++) if(rtW(N, 2) && N % (p * p) === 0 && rtW(N / (p * p), 2) && N / (p * p) >= p * p && N / (p * p) > 1) L.push([p * p, N / (p * p)]); return L; };
  const BG = [196, 225, 256, 324, 400, 441, 484, 576, 676, 784, 900, 1089, 1225, 1296, 1764], AD = [[3, 4], [6, 8], [4, 3], [8, 6], [5, 12]], AD2 = [[2, 3], [3, 5], [4, 5], [2, 5], [4, 6], [3, 6], [5, 6], [1, 4]], NT = [[2, 8], [3, 12], [2, 18], [5, 20], [2, 32], [3, 27], [6, 24], [2, 50]];
  const BW = { "+":[[9, 16], [16, 9], [36, 64], [64, 36], [9, 7], [16, 20], [4, 12], [25, 11], [1, 8], [36, 13], [25, 144], [16, 33]], "×":[[4, 9], [4, 25], [9, 4], [4, 16], [9, 16], [16, 4], [25, 4]], "÷":[[64, 4], [16, 4], [144, 4]] };
  const TG = [["4×9+64", 2], ["9×4+13", 2], ["4×9+13", 2], ["9×9+19", 3], ["4×16+17", 1], ["16×4+17", 2], ["9×16+52", 2], ["9+16×7", 2], ["4+5×9", 2], ["9+7×13", 2], ["16+20+64", 2], ["9+16+39", 2], ["36+28+36", 1], ["9+16+11", 2], ["25+11+28", 2], ["16÷4×9", 2], ["16÷4+45", 3], ["64÷4+33", 1], ["4×16÷4", 1], ["9×16+52", 1], ["4+5×9", 1]].map(([s, t]) => ({ k:"tg", N:s.split(/[^\d]/).map(Number), O:s.replace(/\d/g, "").split(""), t }));
  /* rows with a root in them. Every one comes out whole, a step at a time */
  const OD = {
    mild:[() => { const r = rnd(2, 6), c = rnd(2, 5); return [`${r * c + rnd(3, 12)} − √{${r * r}} × ${c}`]; }, () => { const r = rnd(3, 9); return [`√{${r * r}} + ${rnd(2, 6)} × ${rnd(2, 5)}`]; }, () => { const [a, b, r] = pick([[9, 16, 5], [36, 64, 10], [20, 16, 6], [30, 19, 7], [40, 24, 8]]); return [`√{${a} + ${b}} × ${rnd(2, 5)}`]; }, () => { const [a, b, r] = pick([[40, 4, 6], [30, 5, 5], [50, 1, 7], [90, 9, 9], [25, 9, 4], [100, 36, 8]]); return [`√{${a} − ${b}} + ${rnd(2, 9)}`]; }, () => { const r = rnd(2, 5), k = rnd(2, 6); return [`${r * k} ÷ √{${r * r}} + ${rnd(2, 9)}`]; }, () => { const r = rnd(4, 9); return [`${rnd(2, 5)} × √{${r * r}} − ${rnd(2, 7)}`]; }],
    med:[() => { const [a, b] = pick([[3, 4], [6, 8], [5, 12], [8, 6], [4, 3]]); return [`√{${a}^2 + ${b}^2}`]; }, () => { const [a, b] = pick([[5, 3], [5, 4], [10, 6], [10, 8], [13, 5]]); return [`√{${a}^2 − ${b}^2} + ${rnd(2, 6)} × ${rnd(2, 4)}`]; }, () => { const r = rnd(2, 6); return [`${rnd(4, 7)}^2 − √{${r * r}} × ${rnd(2, 3)}`]; }, () => { const r = rnd(2, 5); return [`∛{${r * r * r}} + ${rnd(2, 6)}^2`]; }, () => { const [a, b] = pick([[20, 7], [50, 14], [100, 25], [5, 3]]); return [`∛{${a} + ${b}} × ${rnd(2, 5)}`]; }, () => { const r = rnd(2, 5), b = rnd(1, 4); return [`(√{${r * r}} + ${b})^2`]; }, () => { const [a, b, c] = pick([[1, 5, 7], [4, 3, 7], [9, 8, 5], [6, 5, 6], [10, 2, 3], [4, 12, 5]]); return [`√{${a} + ${b} × ${c}}`]; }]
  };
  function mk1(l){
    if(l === "sweet") return Math.random() < .6 ? { k:"sq", N:pick(L1.sq.sweet) } : { k:"cb", N:pick(L1.cb.sweet) };
    if(l === "mild"){ const r = Math.random(); return r < .55 ? { k:"cb", N:pick(L1.cb.mild) } : r < .75 ? { k:"sq", N:pick(L1.sq.mild) } : { k:"nx", N:pick(L1.n2), m:2 }; }
    if(l === "med") return Math.random() < .5 ? { k:"bt", N:pick(L1.bt) } : { k:"nx", N:pick(L1.n3), m:3 }; const m = pick([2, 2, 3]); return { k:"hu", n:m === 2 ? rnd(3, 9) : rnd(2, 4), m };
  }
  function mk2(l){
    if(l === "sweet") return { k:"ch", N:pick(nonS(5, 90)) }; if(l === "mild") return { k:"hf", N:pick(nonS(10, 130)) }; if(l === "med") return Math.random() < .7 ? { k:"es", N:pick(nonS(10, 130).filter(n => okE(n, 2))) } : { k:"cu", N:pick([12, 15, 20, 40, 45, 50, 90, 95, 100].filter(n => okE(n, 3))) };
    return Math.random() < .5 ? { k:"rv", n:rnd(3, 10) } : until(() => ({ k:"cu", N:rnd(65, 600) }), q => okE(q.N, 3), { k:"cu", N:300 });
  }
  function mk3(l){
    if(l === "sweet"){ const [a, b] = pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 4], [3, 3], [4, 3], [2, 6], [4, 2], [5, 2]]); return { k:"cs", a, b }; } if(l === "mild"){ const [a, b] = pick([[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [2, 9], [3, 6], [3, 7], [2, 8]]); return { k:"rp", a, b }; }
    if(l === "med") return Math.random() < .6 ? { k:"bg", N:pick(BG) } : (z => ({ k:"ad", a:z[0], b:z[1] }))(pick(AD)); return (z => Math.random() < .5 ? { k:"nt", a:z[0], b:z[1] } : (y => ({ k:"ad", a:y[0], b:y[1] }))(pick(AD2)))(pick(NT));
  }
  function mk4(l){
    if(l === "sweet"){ const o = pick(["+", "+", "+", "×", "×", "÷"]), [a, b] = pick(BW[o]); return { k:"bw", a, b, o }; } if(l === "spicy") return JSON.parse(JSON.stringify(pick(TG)));
    return until(() => ({ k:"od", s:pick(OD[l])()[0] }), q => okRow(q.s), { k:"od", s:l === "med" ? "√{5^2 − 3^2} + 2 × 3" : "√{36} + 4 × 2" });
  }
  /* a row as text into its parts: √{…}, ∛{…}, (…), ^2, + − × ÷ */
  function exRead(s){
    const E = []; let i = 0; while(i < s.length){ const z = s[i]; if(z === " "){ i++; continue; }
      if((z === "√" || z === "∛") && s[i + 1] === "{"){ const j = shutB(s, i + 1); E.push(xR(exRead(s.slice(i + 2, j)), z === "∛" ? 3 : 2)); i = j + 1; continue; }
      if(z === "("){ let d = 0, j = i; for(; j < s.length; j++){ if(s[j] === "(") d++; else if(s[j] === ")" && !--d) break; } const e = s[j + 1] === "^" ? +s[j + 2] : 0; E.push(xB(exRead(s.slice(i + 1, j)), e)); i = j + (e ? 3 : 1); continue; }
      const m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if(m){ i += m[0].length; if(s[i] === "^"){ E.push(xP(+m[0], +s[i + 1])); i += 2; } else E.push(xN(+m[0])); continue; } E.push(xO(z)); i++; }
    return E;
  }
  const rowE = s => { XID = 0; return exRead(s); };
  /* every row of the working, from the question to the answer */
  function rowsX(E){ const L = [{ E }]; for(let i = 0; i < 12; i++){ const e = L[L.length - 1].E, N = exNext(e); if(!N) break; L[L.length - 1].N = N; L.push({ E:exDo(e, N) }); } return L; }
  const wholeR = E => E.every(z => z.t === "o" || (z.t === "n" ? isInt(z.v) && z.v >= 0 : z.x ? wholeR(z.x) && (z.t !== "r" || rtW(exV(z.x), z.k)) : true)), okRow = s => { const L = rowsX(rowE(s)); return L.every(z => wholeR(z.E)) && L.length > 1 && L[L.length - 1].E.length === 1 && L[L.length - 1].E[0].v < 400; };
  /* the row with its bar over the first e numbers */
  function barE(N, O, e, k){ const n = i => xN(N[i], "n" + i), o = i => xO(O[i], "o" + i), row = (a, b) => { const L = []; for(let i = a; i < b; i++){ if(i > a) L.push(o(i - 1)); L.push(n(i)); } return L; }; const L = [xR(row(0, e), k || 2, "R")]; for(let i = e; i < N.length; i++) L.push(o(i - 1), n(i)); return L; }
  function derive(q){
    const k = q.k, N = q.N; if(q.tab === 1){ if(k === "hu"){ const T = pwV(10, q.m); return { N:pwV(q.n, q.m) * T, T, r:q.n * 10, c:pwV(q.n, q.m), te:pwV(q.n, q.m) * T / 10 }; } if(k === "bt") return { r2:flR(N, 2), r3:flR(N, 3), w2:rtW(N, 2), w3:rtW(N, 3) }; const m = q.m || (k === "cb" ? 3 : 2), n = flR(N, m); return { m, r:n, n, a:pwV(n, m), c:pwV(n + 1, m) }; }
    if(q.tab === 2){ if(k === "rv") return { n:q.n, a:q.n * q.n, c:(q.n + 1) * (q.n + 1), ch:q.n + 1 > 10 ? 12 : 10 }; const m = k === "cu" ? 3 : 2, n = flR(N, m), ch = N > 81 ? 12 : 10; let pr = null; for(let r = n; r > 1; r--) if(N % r === 0 && N / r <= ch){ pr = [r, N / r]; break; } return Object.assign({ m, n, a:pwV(n, m), c:pwV(n + 1, m), v:rtV(N, m), ch, pr, near:N <= n * n + n ? n : n + 1 }, k === "es" || k === "cu" ? { E:estE(N, m) } : {}); }
    if(q.tab === 3){ if(k === "bg"){ const L = SPL(N); return { L, r:Math.round(Math.sqrt(N)), p:L[hsh(N) % Math.min(2, L.length)] }; } if(k === "ad"){ const T = q.a * q.a + q.b * q.b; return { T, w:rtW(T, 2), r:Math.sqrt(T), n:flR(T, 2) }; } if(k === "nt") return { P:q.a * q.b, r:Math.round(Math.sqrt(q.a * q.b)) }; return { s:q.a * q.b, T:q.a * q.a * q.b * q.b }; }
    if(k === "od"){ const L = rowsX(rowE(q.s)); return { L, v:L[L.length - 1].E[0].v }; } if(k === "bw"){ const A = barE([q.a, q.b], [q.o], 2), B = barE([q.a, q.b], [q.o], 1); return { A, B, va:exV(A), vb:exV(B), u:opF(q.a, q.o, q.b), ra:Math.sqrt(q.a), sb:rtW(q.b, 2) ? Math.sqrt(q.b) : 0 }; } const X = [1, 2, 3].map(e => barE(q.N, q.O, e)); return { X, V:X.map(exV) };
  }
  const qSig = q => JSON.stringify([q.tab, q.k, q.N, q.m, q.n, q.a, q.b, q.o, q.s, q.O, q.t]);
  const okQ = () => ({ ok:true });
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"];
  const FIRST = {
    1:{ sweet:{ k:"sq", N:36 }, mild:{ k:"cb", N:27 }, med:{ k:"bt", N:64 }, spicy:{ k:"hu", n:3, m:2 } },
    2:{ sweet:{ k:"ch", N:20 }, mild:{ k:"hf", N:30 }, med:{ k:"es", N:20 }, spicy:{ k:"rv", n:6 } },
    3:{ sweet:{ k:"cs", a:2, b:3 }, mild:{ k:"rp", a:2, b:5 }, med:{ k:"bg", N:324 }, spicy:{ k:"nt", a:2, b:8 } },
    4:{ sweet:{ k:"bw", a:9, b:16, o:"+" }, mild:{ k:"od", s:"√{36} + 4 × 2" }, med:{ k:"od", s:"√{5^2 − 3^2} + 2 × 3" }, spicy:{ k:"tg", N:[4, 9, 64], O:["×", "+"], t:2 } }
  };
  function atLev(t, l, i){ if(!FIRST[1][l]) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const makeQ = (t, set) => atLev(t, set.lev === "mix" ? pick(LMIX) : set.lev);
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "sweet" : S.set.lev, 0); });
  const outcomeOf = () => ["MA4-IND-C-01", "Square roots and cube roots: exact, estimated, and in a row of operations"];

  /* =====================================================================
     THE STEPS. st0 the picture before the answer, stV(v) after it, fin() at the end of the step
     ===================================================================== */
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a && typeof (Object.getOwnPropertyDescriptor(a, "q") || {}).value === "string") a.q = nwS(a.q); if(a && a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); if(o && typeof o.say === "string") o.say = nwS(o.say); add1(id, t, tip, o); }; [steps1, steps2, steps3, steps4][q.tab - 1](add, q, R, set); add("live", "Explore", ["Change how many there are, or the edge. What is left over?", "Drag the corner. Watch the area and the side.", "Change the two numbers. How many blocks are there?", "Drag the end of the bar. What changes?"][q.tab - 1], liveD()); }
  /* a row of equal things that can go on to a second line */
  const EQs = (...L) => L.map((x, i) => i ? `<span class="nw eqn">= </span>${HX(x)}` : HX(x)).join(" ");
  const cut3 = v => { const s = (Math.floor(v * 1000 + 1e-9) / 1000); return Math.abs(s - v) < 1e-9 ? String(s) : s.toFixed(3) + "…"; }, three = L => [...new Set(L.filter(isInt))].slice(0, 3).map(x => nS(x)), W3 = (a, b, c) => ({ a, b, c }), BA = (id, W) => calledBack(id, W, "a");
  /* a class answers with its hands: a button on the card does it */
  const fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({}, z || {})); };

  /* ---------------- 1: find the edge ---------------- */
  function steps1(add, q, R, set){ ({ sq:sqStep, cb:cbStep, nx:nxStep, bt:btStep, hu:huStep })[q.k](add, q, R, set); }
  const pk = (w, N, ar, o) => Object.assign({ m:"pk", w, N, ar }, o || {});
  function sqStep(add, q, R, set){
    const { N } = q, r = R.r, V = nS(N), who = WHO[hsh(N) % 6], P = (ar, o) => pk("t", N, ar, Object.assign({ mx:r }, o)), cw = three([r, N / 2, N / 4, r * 2, r + 2]), CW = W3(...cw), row = x => { const f = Math.floor(N / x), l = N - f * x; return `${x} in each row makes ${wN(f)} ${f === 1 ? "row" : "rows"}${l ? `, with ${l} left over` : f === x ? "" : ". That isn’t a square"}.`; };
    add("call", "Say what you think", "Picture the square.", { st0:P(null), dur:500, ask:callQ(`${V} tiles make a square. How many tiles are along one edge?`, cw) });
    const wr = [N / 2, N / 4, r + 1, r - 1].filter(x => isInt(x) && x !== r && x > 1).slice(0, 2); add("mk", "Make the square", "It has as many rows as there are tiles in a row.", { st0:P(null), dur:200, back:BA("call", CW), ask:Object.assign(askV("How many tiles go in each row, to make a square?", r, `${sqW(r)}.`, wr.map(x => [x, row(x)])), { ms:1900 }), stV:v => { const x = v === "a" ? r : +ST[IDX.mk].ask.opts.find(z => z[0] === v)[1].replace(/\D/g, ""); return pk("t", N, [Math.floor(N / x), x], Object.assign({ mx:Math.max(x, Math.floor(N / x)) }, v === "a" ? { lab:nS(r) } : { lab:nS(x) })); }, fin:() => P([r, r], { lab:nS(r) }), w:[LINE(HX(`${r} × ${r} = ${N}`), { gate:"mk" })] });
    const F = P([r, r], { lab:nS(r) }); add("nm", "The sign that asks for the edge", "It is called a square root.", { st0:F, dur:300, ask:askD(`The sign ${HX("√{\u2003}")} asks: “How long is the edge of the square?” Which of these says what we found?`, [[HX(`√{${N}} = ${r}`), Yes(`a square of ${V} tiles has an edge of ${r}. We say “the square root of ${V} is ${r}”.`)], [HX(`√{${r}} = ${N}`), `That asks for the edge of a square of ${r} tiles.`], [HX(`${N}^2 = ${r}`), `${HX(`${N}^2`)} is ${V} × ${V}, which is much larger.`]]), stV:() => P([r, r], { lab:rtS(N, 2) + ` = ${r}` }), w:[LINE(HX(`√{${N}} = ${r}`), { gate:"nm", ans:true })] });
    add("bk", "Go back the other way", "One undoes the other.", { dur:200, ask:askD(`How can you check that ${HX(`√{${N}} = ${r}`)}?`, [[`${r} × ${r} = ${V}`, Yes("squaring the edge gives the number of tiles again.")], [`${r} + ${r} = ${2 * r}`, "That is the length of two edges, not the number of tiles."], [`${V} ÷ 2 = ${vs(N / 2)}`, `Half of ${V} makes two equal rows, not a square.`]]), w:[LINE(HX(`${r}^2 = ${N}`), { gate:"bk" })] });
    const s = [4, 7, 5, 9, 6, 8, 10][hsh(N) % 7], s2 = s === r ? (r === 9 ? 6 : 9) : s, M = s2 * s2; add("use", "Another one", "Which square is it?", { dur:200, ask:askV(`What is ${HX(`√{${M}}`)}?`, s2, `${sqW(s2)}.`, [[M / 2, `Half of ${M} is ${vs(M / 2)}, but ${sqW(M / 2)}.`], [s2 + 1, `${sqW(s2 + 1)}. That is more than ${M}.`], [s2 - 1, `${sqW(s2 - 1)}. That is less than ${M}.`]]), stV:() => pk("t", M, [s2, s2], { mx:s2, lab:nS(s2) }) });
    if(set.what){ if(hsh(N + "w") % 2 && r < 9) add("wh", "What if the edge doubles?", `From ${r} to ${2 * r}.`, { st0:F, dur:300, ask:Object.assign(askV(`The edge doubles, from ${r} to ${2 * r}. How many times as many tiles does the square need?`, 4, `${sqW(2 * r)}, and ${nS(4 * N)} = 4 × ${V}.`, [[2, `Twice as many tiles is ${2 * N}, but ${sqW(2 * r)}.`], [r === 8 ? 16 : 8, `${r === 8 ? 16 : 8} × ${V} = ${nS((r === 8 ? 16 : 8) * N)}, but ${sqW(2 * r)}.`]]), { ms:900 }), stV:() => ({ m:"cg", a:2, b:r, ct:1, w:nS(2 * r) }) }); else add("wh", "What about a negative number?", `(−${r}) × (−${r}) is ${V} too.`, { st0:F, dur:300, ask:askD(`−${r} × −${r} = ${V} as well. Is ${HX(`√{${N}}`)} also −${r}?`, [["No", "That’s right: √ asks for the edge of a square, and a length can’t be negative. The sign √ always means the one that isn’t negative."], ["Yes", `It is true that −${r} × −${r} = ${V}. But √ asks for the edge of a square, and a length can’t be negative.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "Test it by squaring.", { st0:F, dur:200, ask:askD(`${who} says: “${HX(`√{${N}}`)} is ${vs(N / 2)}, because ${vs(N / 2)} is half of ${V}.” What went wrong?`, [["Halving isn’t the same as finding the edge", `That’s right: ${sqW(N / 2)}, not ${V}.`], [`Half of ${V} isn’t ${vs(N / 2)}`, "It is. But test it by squaring."], ["Nothing", `Test it: ${sqW(N / 2)}, not ${V}.`]]) });
  }
  function cbStep(add, q, R, set){
    const { N } = q, r = R.r, V = nS(N), who = WHO[hsh(N) % 6], P = (ar, o) => pk("c", N, ar, Object.assign({ mx:r + 1 }, o)), K = e => [e, e, e], cw = three([r, r * r, N / 3, N / 2, r + 2, r + 1]), CW = W3(...cw), sh = (e, o) => P(K(e), Object.assign(e > r ? { gh:e } : {}, { lab:nS(e) }, o));
    add("call", "Say what you think", "Picture the cube.", { st0:P(null), dur:500, ask:callQ(`${V} small cubes make one large cube. How long is its edge?`, cw) });
    add("mk", "Try an edge", "Every edge must be the same.", { st0:P(null), dur:200, back:BA("call", CW), ask:Object.assign(askV(`Which edge uses all ${V} small cubes, with none left over?`, r, `${cbW(r)}.`, [[r - 1, `${cbW(r - 1)}. There ${isAre(N - pwV(r - 1, 3))} ${N - pwV(r - 1, 3)} left over.`], [r + 1, `${cbW(r + 1)}. There are only ${V}.`], [r + 2, `${cbW(r + 2)}. There are only ${V}.`]]), { ms:2000 }), stV:v => { const x = v === "a" ? r : +ST[IDX.mk].ask.opts.find(z => z[0] === v)[1]; return x > r + 1 ? pk("c", N, K(x), { mx:x, gh:x, lab:nS(x) }) : sh(x); }, fin:() => sh(r) });
    add("ly", "Look at the layers", "Lift them apart.", { st0:sh(r, { sep:1 }), dur:900, ask:askV("How many small cubes are in one layer?", r * r, `${r} rows of ${r}. And ${wN(r)} layers of ${r * r} make ${V}.`, [[r, `That is only one row of a layer.`], [r * 2, `Each layer has ${r} rows of ${r}. Multiply.`], [r * r + r, `Each layer has ${r} rows of ${r}.`]]), w:[LINE(HX(`${r} × ${r} × ${r} = ${N}`), { gate:"ly" })] });
    add("nm", "The sign with a little 3", "It is called a cube root.", { st0:sh(r, { lab:rtS(N, 3) }), dur:900, ask:askD(`The sign ${HX("∛{\u2003}")} asks: “How long is the edge of the cube?” So ${HX(`∛{${N}} = ${r}`)}. What does its little 3 tell you?`, [["Three equal numbers are multiplied", Yes(`${cbW(r)}.`)], ["Divide by 3", `${V} ÷ 3 is ${vs(N / 3, 2)}${isInt(N / 3) ? "" : "…"}, and that isn’t the edge.`], ["Multiply by 3", `${V} × 3 is ${nS(3 * N)}, and that isn’t the edge.`]]), w:[LINE(HX(`∛{${N}} = ${r}`), { gate:"nm", ans:true }), LINE(HX(`${r}^3 = ${N}`), { gate:"nm" })] });
    const s = r === 5 ? 4 : 5, M = s * s * s; add("use", "Another one", "Which cube is it?", { st0:sh(r), dur:300, ask:askV(`What is ${HX(`∛{${M}}`)}?`, s, `${cbW(s)}.`, [[s * s, `That is one layer: ${s} × ${s} = ${s * s}.`], [s === 4 ? 8 : 15, s === 4 ? `${HX("8^2 = 64")}, so 8 is the square root. A cube uses its edge three times.` : `15 is 5 + 5 + 5. The edge is multiplied, not added.`]]) });
    if(set.what) add("wh", "What if the edge doubles?", `From ${r} to ${2 * r}.`, { st0:{ m:"rs", b:r, n:3, g:[1, 1, 1] }, dur:500, ask:Object.assign(askV(`The edge doubles, from ${r} to ${2 * r}. How many times as many small cubes does it need?`, 8, `${cbW(2 * r)}, and ${nS(8 * N)} = 8 × ${V}.`, [[2, `Twice as many is ${nS(2 * N)}. The cube is twice as long, twice as wide and twice as high.`], [6, `6 × ${V} = ${nS(6 * N)}. The cube is twice as long, twice as wide and twice as high: 2 × 2 × 2.`]]), { ms:1000 }), stV:() => ({ m:"rs", b:r, n:3, g:[2, 2, 2] }) });
    if(set.tem) add("bad", "A tempting answer", "Test it.", { st0:sh(r), dur:300, ask:isInt(N / 3) ? askD(`${who} says: “${HX(`∛{${N}}`)} is ${N / 3}, because ${V} ÷ 3 = ${N / 3}.” What went wrong?`, [["The little 3 doesn’t mean divide by 3", `That’s right: ${cbW(N / 3)}, not ${V}.`], [`${V} ÷ 3 isn’t ${N / 3}`, `It is. But test it: ${cbW(N / 3)}.`], ["Nothing", `Test it: ${cbW(N / 3)}, not ${V}.`]]) : askD(`${who} says: “${HX(`∛{${N}}`)} is ${r * r}, because one layer has ${r * r}.” What went wrong?`, [["A layer isn’t an edge", `That’s right: one layer is ${r} by ${r}, so the edge is ${r}.`], [`One layer doesn’t have ${r * r}`, `It does: ${r} × ${r}. But the question is how long the edge is.`], ["Nothing", `Test it: ${cbW(r * r)}, not ${V}.`]]) });
  }
  function nxStep(add, q, R, set){
    const { N, m } = q, { n, a, c } = R, V = nS(N), [sq, tl, sg] = WD[m], w = m === 2 ? "t" : "c", K = e => m === 2 ? [e, e] : [e, e, e], P = (ar, o) => pk(w, N, ar, Object.assign({ mx:n + 1, lo:1 }, o)), Q = rtS(N, m), Y = W3("no", "yes"), sh = (e, o) => P(K(e), Object.assign({ lab:nS(e) }, e > n ? { gh:e } : {}, o));
    add("call", "Say what you think", `${V} ${tl}.`, { st0:P(null), dur:500, ask:{ q:`Can you make a ${sq} with exactly ${V} ${tl}, and none left over?`, opts:[["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("big", "Make the largest one you can", "Count what is left over.", { st0:P(null), dur:200, ask:Object.assign(askV(`What is the edge of the largest ${sq} you can make?`, n, `it uses ${pwW(n, m)}, and ${N - a} ${isAre(N - a)} left over.`, [[n + 1, `${pwW(n + 1, m)}. There are only ${V}.`], [n - 1, `That works, but a larger one can be made: ${pwW(n, m)}.`]]), { ms:2000 }), stV:v => sh(v === "a" ? n : +ST[IDX.big].ask.opts.find(z => z[0] === v)[1]), fin:() => sh(n), w:[LINE(HX(m === 2 ? `${n} × ${n} = ${a}` : `${n} × ${n} × ${n} = ${a}`), { gate:"big" })] });
    add("nxt", "What about the next size?", `An edge of ${n + 1}.`, { st0:sh(n, { gh:n + 1 }), dur:500, ask:askV(`How many ${tl} would a ${sq} with an edge of ${n + 1} need?`, c, `${pwW(n + 1, m)}. That is ${c - N} more than ${V}.`, [[(n + 1) * m, `That is ${n + 1} × ${m}. The edges are multiplied: ${m === 2 ? `${n + 1} × ${n + 1}` : `${n + 1} × ${n + 1} × ${n + 1}`}.`], [a + 1, `That is only one more than ${a}. Every edge must get longer.`]]), w:[LINE(HX(m === 2 ? `${n + 1} × ${n + 1} = ${c}` : `${n + 1} × ${n + 1} × ${n + 1} = ${c}`), { gate:"nxt" })] });
    add("an", "So how long is the edge?", "What if the pieces could be cut up?", { st0:sh(n, { gh:n + 1 }), dur:200, back:BA("call", Y), ask:askD(`If you could cut the pieces up, ${V} of them would make a ${sq} exactly. How long would its edge be?`, [[`Between ${n} and ${n + 1}`, Yes(`${V} is between ${nS(a)} and ${nS(c)}, so its edge is between ${n} and ${n + 1}.`)], [`Exactly ${n}`, `An edge of ${n} uses only ${nS(a)}.`], ["It has no edge", `As a ${sq} grows it passes ${V}, so one of them has exactly ${V}.`]]), stV:() => m === 3 ? { m:"cb", e:Math.cbrt(N), mx:n + 1, gh:n + 1, sl:Q } : sh(n, { gh:n + 1 }), w:[Object.assign(LT(n, Q), { gate:"an", ans:true })] });
    { const T = m === 2 ? [[81, 80, 90], [64, 60, 32], [49, 50, 40]] : [[64, 60, 16], [125, 100, 15], [27, 30, 9]], [g, b1, b2] = T[hsh(N) % 3], r = Math.round(rtV(g, m)); add("use", "Which one is whole?", "Which number makes one exactly?", { dur:200, ask:askD(`Which of these has a whole ${sq} root?`, [[HX(rtS(g, m)), Yes(`${pwW(r, m)}.`)], [HX(rtS(b1, m)), `${b1} is between ${pwV(flR(b1, m), m)} and ${pwV(flR(b1, m) + 1, m)}, so its root is between ${flR(b1, m)} and ${flR(b1, m) + 1}.`], [HX(rtS(b2, m)), `${b2} is between ${pwV(flR(b2, m), m)} and ${pwV(flR(b2, m) + 1, m)}, so its root is between ${flR(b2, m)} and ${flR(b2, m) + 1}.`]]) }); }
    if(set.what) add("wh", "What about 1?", "Think about 1.", { dur:200, ask:m === 2 ? askD(`Which is larger, 1 or ${HX("√{1}")}?`, [["They are the same", Yes("1 × 1 = 1. One tile is a square with an edge of 1.")], ["1", "1 × 1 = 1, so √1 is 1."], [HX("√{1}"), "1 × 1 = 1, so √1 is 1."]]) : askD(`Which is larger, ${HX("√{1}")} or ${HX("∛{1}")}?`, [["They are the same", Yes("1 × 1 = 1 and 1 × 1 × 1 = 1. Both are 1.")], [HX("√{1}"), "1 × 1 = 1 and 1 × 1 × 1 = 1. Both are 1."], [HX("∛{1}"), "1 × 1 = 1 and 1 × 1 × 1 = 1. Both are 1."]]) });
    if(set.tem) add("bad", "A tempting answer", "What does the root ask for?", { st0:sh(n), dur:300, ask:askD(`${WHO[hsh(N) % 6]} says: “${HX(Q)} is ${n}, with ${N - a} left over.” What went wrong?`, [["A root is a length, and it has no left over", `That’s right: the edge is a bit longer than ${n}, because all ${V} are used.`], [`${N - a} isn’t what is left over`, `It is: ${V} − ${nS(a)} = ${N - a}.`], ["Nothing", `The edge is a bit longer than ${n}, because all ${V} are used.`]]) });
  }
  function btStep(add, q, R, set){
    const { N } = q, { r2, r3, w2, w3 } = R, V = nS(N), kk = w2 && w3 ? 0 : w2 ? 1 : w3 ? 2 : 3, all = ["both of them", "only the square", "only the cube", "neither of them"], cw = [all[kk], ...all.filter((z, i) => i !== kk && i !== (kk === 3 ? 0 : 3))], CW = W3(...cw), T = o => pk("t", N, [r2, r2], Object.assign({ mx:r2 + (w2 ? 0 : 1), lab:nS(r2) }, w2 ? {} : { gh:r2 + 1 }, o)), C = o => pk("c", N, [r3, r3, r3], Object.assign({ mx:r3 + (w3 ? 0 : 1), lab:nS(r3) }, w3 ? {} : { gh:r3 + 1 }, o)), l2 = N - r2 * r2, l3 = N - r3 * r3 * r3;
    add("call", "Say what you think", `${V} tiles, and ${V} small cubes.`, { st0:pk("t", N, null, {}), dur:500, ask:callQ(`You have ${V} tiles and ${V} small cubes. Can the tiles make a square? Can the small cubes make a large cube? None can be left over.`, cw.map(up1)) });
    const yn = (m, r, w, l, id) => { const W = WD[m], nx = pwW(r + 1, m); return w ? askD(`Can ${V} ${W[1]} make a ${W[0]}?`, [[`Yes: its edge is ${r}`, Yes(`${pwW(r, m)}.`)], [`Yes: its edge is ${r + 1}`, `${nx}. There are only ${V}.`], ["No: some are left over", `${pwW(r, m)}, so none are left over.`]]) : askD(`Can ${V} ${W[1]} make a ${W[0]}?`, [[`No: ${l} left over`, `That’s right: ${pwW(r, m)}, and an edge of ${r + 1} needs ${nS(pwV(r + 1, m))}.`], [`Yes: its edge is ${r}`, `${pwW(r, m)}. That leaves ${l} over.`], [`Yes: its edge is ${r + 1}`, `${nx}. There are only ${V}.`]]); };
    add("ti", "Try the tiles", "A square is flat: rows and columns.", { st0:pk("t", N, null, {}), dur:200, ask:Object.assign(yn(2, r2, w2, l2), { ms:2000 }), stV:() => T(), w:w2 ? [LINE(HX(`√{${N}} = ${r2}`), { gate:"ti" })] : [LINE(`<span class="nw eqn">${r2} &lt; </span>${HX(`√{${N}}`)}<span class="nw eqn"> &lt; ${r2 + 1}</span>`, { gate:"ti" })] });
    add("cu", "Now the small cubes", "A cube has layers as well.", { st0:pk("c", N, null, {}), dur:700, ask:Object.assign(yn(3, r3, w3, l3), { ms:2000 }), stV:() => C(), w:w3 ? [LINE(HX(`∛{${N}} = ${r3}`), { gate:"cu" })] : [LINE(`<span class="nw eqn">${r3} &lt; </span>${HX(`∛{${N}}`)}<span class="nw eqn"> &lt; ${r3 + 1}</span>`, { gate:"cu" })] });
    add("cmp", "Which edge is longer?", "The same number of pieces.", { dur:200, back:BA("call", CW), ask:askD(`Which is larger, ${HX(`√{${N}}`)} or ${HX(`∛{${N}}`)}?`, [[HX(`√{${N}}`), Yes(`the square is only one layer, so its edge can be longer. The cube uses some of its pieces for its height.`)], [HX(`∛{${N}}`), `A cube uses some of its pieces for its height, so its edge is shorter.`], ["They are the same", `The square has an edge of ${w2 ? r2 : `more than ${r2}`}, and the cube has an edge of ${w3 ? r3 : `less than ${r3 + 1}`}.`]]) });
    add("end", "So what can you make?", all[kk] === "both of them" ? "Not many numbers do this." : "Most numbers make only one, or neither.", { dur:200, say:() => `${kk === 0 ? `${V} tiles make a square and ${V} small cubes make a cube.` : kk === 1 ? `${V} is a square number, but it isn’t a cube number.` : kk === 2 ? `${V} is a cube number, but it isn’t a square number.` : `${V} isn’t a square number, and it isn’t a cube number.`}${vdt("call", CW, "a")}` });
    if(set.what) add("wh", "Which numbers make both?", "Use its prime factors.", { dur:200, ask:kk === 0 ? askD(`${HX("64 = 2^6")}. Six 2s share equally between two bags, and between three bags. Which other number makes a square and a cube?`, [["729", Yes(`${HX("729 = 3^6")}, so ${HX("√{729} = 27")} and ${HX("∛{729} = 9")}.`)], ["100", "10 × 10 = 100, but 4 × 4 × 4 = 64 and 5 × 5 × 5 = 125."], ["125", "5 × 5 × 5 = 125, but 11 × 11 = 121 and 12 × 12 = 144."]]) : askD("Which of these numbers makes a square <b>and</b> a cube?", [["64", Yes("8 × 8 = 64 and 4 × 4 × 4 = 64.")], N === 81 ? ["16", "4 × 4 = 16, but 2 × 2 × 2 = 8 and 3 × 3 × 3 = 27."] : ["81", "9 × 9 = 81, but 4 × 4 × 4 = 64 and 5 × 5 × 5 = 125."], ["8", "2 × 2 × 2 = 8, but 2 × 2 = 4 and 3 × 3 = 9."]]) });
    if(set.tem) add("bad", "A tempting answer", "Are they the same thing?", { dur:200, ask:askD(`${WHO[hsh(N) % 6]} writes ${HX(`3√{${N}}`)} for the cube root. Is that the same as ${HX(`∛{${N}}`)}?`, [["No", `That’s right: ${HX(`3√{${N}}`)} is 3 × ${HX(`√{${N}}`)}. In ${HX(`∛{${N}}`)} the 3 is small, and it sits in the sign.`], ["Yes", `${HX(`3√{${N}}`)} is 3 × ${HX(`√{${N}}`)}. In ${HX(`∛{${N}}`)} the 3 is small, and it sits in the sign.`]]) });
  }
  function huStep(add, q, R, set){
    const { n, m } = q, { N, T, r, c, te } = R, V = nS(N), [sq, , , sqs] = WD[m], nm = m === 2 ? "hundreds" : "thousands", one = m === 2 ? "A hundred is a square, 10 by 10." : "A thousand is a cube, 10 by 10 by 10.", Q = rtS(N, m), Z = m === 2 ? o => Object.assign({ m:"cg", a:n, b:10 }, o) : o => Object.assign({ m:"rs", b:10, n:3 }, o), cw = three([r, m === 2 ? N / 2 : n, n * 100]), CW = W3(...cw), nte = flR(te, m), tn = m === 2 ? "tens" : "hundreds";
    const S0 = m === 2 ? Z({ ln:1 }) : Z({ a:c }), S1 = m === 2 ? Z({ ct:1, g:0 }) : Z({ g:[n, n, n] }), S2 = m === 2 ? Z({ ct:1, w:nS(r) }) : Z({ g:[n, n, n], cap:`edge ${r}` });
    add("call", "Say what you think", "No calculator yet.", { st0:S0, dur:500, ask:callQ(`What is ${HX(Q)}?`, cw) });
    add("hd", `Think in ${nm}`, one, { st0:S0, dur:200, ask:Object.assign(askV(m === 2 ? `${V} is ${c} hundreds. Put the hundreds in a square. How many hundreds are along each edge?` : `${V} is ${c} thousands. Put the thousands in a cube. How many thousands are along each edge?`, n, m === 2 ? `${n} × ${n} = ${c}.` : `${n} × ${n} × ${n} = ${c}.`, [[c, `${c} in one row makes a long ${m === 2 ? "rectangle" : "block"}, not a ${sq}.`], [n + 1, `${pwW(n + 1, m)}. There are only ${c}.`], [n * 2, `${pwW(2 * n, m)}. There are only ${c}.`]]), { ms:1700 }), stV:v => v === "a" ? S1 : S0, w:[LINE(`<span class="nw eqn">${V} = ${c} × ${nS(T)}</span>`), LINE(HX(`${c} = ${n}^${m}`), { gate:"hd" })] });
    add("ed", "How long is the edge?", "Each block is 10 long.", { st0:S1, dur:200, back:BA("call", CW), ask:Object.assign(askV(`So how long is the edge of the whole ${sq}?`, r, `${n} tens are ${r}. Check: ${pwW(r, m)}.`, [[n, `There are ${n} blocks along the edge, and each one is 10 long.`], [n * 100, `Each block is 10 long, not 100.`]]), { ms:600 }), stV:v => v === "a" ? S2 : S1, w:[LINE(HX(`${Q} = ${n} × 10 = ${r}`), { gate:"ed", ans:true })] });
    add("te", `What about ${nS(te)}?`, `That is ${c} ${tn}.`, { st0:S2, dur:200, ask:askD(`${HX(`${Q} = ${r}`)}. What about ${HX(rtS(te, m))}?`, [[`Between ${nte} and ${nte + 1}`, Yes(`${pwW(nte, m)} and ${pwW(nte + 1, m)}. ${m === 2 ? "A ten is a rod, 1 by 10, so tens don’t work like hundreds." : "A hundred is flat, so hundreds don’t work like thousands."}`)], [vs(r / 10), `${pwW(r / 10, m)}, not ${nS(te)}.`], [vs(r / 2), `${pwW(r / 2, m)}, not ${nS(te)}.`]]), w:[LINE(`<span class="nw eqn">${nte} &lt; </span>${HX(rtS(te, m))}<span class="nw eqn"> &lt; ${nte + 1}</span>`, { gate:"te" })] });
    const p = n === 7 ? 6 : m === 3 ? (n === 3 ? 4 : 3) : 7, M = pwV(p * 10, m); add("use", "Another one", `Think in ${nm}.`, { dur:200, ask:askV(`What is ${HX(rtS(M, m))}?`, p * 10, `${nS(M)} is ${pwV(p, m)} ${nm}, and ${pwW(p * 10, m)}.`, [[p * 100, `${pwW(p * 100, m)}. That is too large.`], [p, `${pwW(p, m)}. That is too small.`]]) });
    if(set.what) add("wh", "And smaller than 1?", "A tile that is cut into tenths.", { dur:200, ask:m === 2 ? askV(`What is ${HX(`√{${n9(n * n / 100)}}`)}?`, n / 10, `${sqW(n / 10)}.`, [[n * n < 10 ? n / 100 : n, `${sqW(n * n < 10 ? n / 100 : n)}.`], [n9(n * n / 200), `That is half of it. ${sqW(n9(n * n / 200))}.`]], { dec:true }) : askV(`What is ${HX(`∛{${n9(n * n * n / 1000)}}`)}?`, n / 10, `${cbW(n / 10)}.`, [[n / 100, `${cbW(n / 100)}.`], [n, `${cbW(n)}.`]], { dec:true }) });
    if(set.tem) add("bad", "A tempting answer", "Count the zeros.", { st0:S2, dur:200, ask:askD(`${WHO[hsh(N) % 6]} says: “${V} has ${m} zeros, so its ${sq} root has ${m} zeros too: ${nS(n * T)}.” What went wrong?`, [[`${HX(`${nS(n * T)}^${m}`)} is much larger than ${V}`, `That’s right: the zeros are shared between the ${m === 2 ? "two" : "three"} edges, so each edge gets one.`], [`${V} doesn’t have ${m} zeros`, `It does. But test ${nS(n * T)}.`], ["Nothing", `Test it: ${pwW(n * T, m)}.`]]) });
  }

  /* ---------------- 2: how far along? ---------------- */
  function steps2(add, q, R, set){ ({ ch:chStep, hf:hfStep, es:esStep, cu:cuStep, rv:rvStep })[q.k](add, q, R, set); }
  const tt = (R, o) => Object.assign({ m:"tt", n:R.ch }, o || {}), LT = (n, Q) => LINE(`<span class="nw eqn">${n} &lt; </span>${HX(Q)}<span class="nw eqn"> &lt; ${n + 1}</span>`);
  /* the steps that every square on the chart shares */
  function btwA(add, q, R, o){ const { N } = q, { n, a, c } = R, V = nS(N); add("bt", "Which squares are next to it?", "Look along the diagonal.", { st0:tt(R, { dg:1 }), dur:o && o.dur || 500, ask:askD(`Which two square numbers is ${V} between?`, [[`${nS(a)} and ${nS(c)}`, Yes(`${sqW(n)} and ${sqW(n + 1)}.`)], [`${nS(n9((n - 1) * (n - 1)))} and ${nS(a)}`, `${V} is more than ${nS(a)}.`], [`${nS(c)} and ${nS((n + 2) * (n + 2))}`, `${V} is less than ${nS(c)}.`]]), stV:v => tt(R, { dg:1, gh:v === "a" ? [n, n + 1] : v === "b" ? [n - 1, n] : [n + 1, n + 2] }), fin:() => tt(R, { dg:1, gh:[n, n + 1] }), w:[LINE(HX(`${n}^2 = ${a}`), { gate:"bt" }), LINE(HX(`${n + 1}^2 = ${c}`), { gate:"bt" })] }); }
  function markA(add, q, R){
    const { N } = q, { n, v } = R, V = nS(N), fd = () => fdOf("mk", { v:n + .5 > 1.5 ? Math.max(1.5, n - .5) : 1.5 }), A = { ms:2600, keep:true, ok:"done", opts:[["done", "Slide the square in"]], why:{ done:"Yes: its corner lands past the smaller square, and inside the larger one." } };
    Object.defineProperty(A, "q", { get(){ return S.votes.mk != null ? `The square has an area of ${V}.` : `A square with an area of ${V} is going to slide in. Where will its corner land? Drag the pink ring along the diagonal.${stepr("mk", "Move it", "↘", fd().v <= 1, fd().v >= R.ch - .5)}`; }, set(){}, enumerable:true });
    add("mk", "Mark where its corner will land", "Your best guess, before you see it.", { hands:true, st0:() => tt(R, { dg:1, gh:[n, n + 1], mk:fd().v, hd:S.votes.mk == null }), dur:300, ask:A, stV:() => tt(R, { dg:1, gh:[n, n + 1], mk:fd().v, sq:v, al:`area ${V}` }), fin:() => tt(R, { dg:1, gh:[n, n + 1], mk:S.fd && S.fd.key === qKey && S.fd.mk ? S.fd.mk.v : null, sq:v, al:`area ${V}` }) });
  }
  function sideA(add, q, R){
    const { N } = q, { n, v, a, c } = R, V = nS(N), sq = o => tt(R, Object.assign({ gh:[n, n + 1], sq:v, al:`area ${V}` }, o)); add("sd", "How long is its side?", "One cell of the chart is 1 long.", { st0:sq({}), dur:300, ask:Object.assign(askD(`The edge of the square is in column ${n + 1}. So how long is its side?`, [[`Between ${n} and ${n + 1}`, Yes(`the end of column ${n} is ${n} along, and the end of column ${n + 1} is ${n + 1} along.`)], [`${n + 1}`, `Column ${n + 1} goes from ${n} to ${n + 1}, and the edge is only part of the way across it.`], [`${n}`, `A square with a side of ${n} has an area of ${nS(a)}. This one is larger.`]]), { ms:1200 }), stV:() => sq({ ru:1, sl:rtS(N, 2) }), fin:() => sq({ ru:1, sl:rtS(N, 2) }), w:[Object.assign(LT(n, rtS(N, 2)), { gate:"sd", ans:true })] });
  }
  function nearA(add, q, R){ const { N } = q, { n, v, a, c, near } = R, V = nS(N), sq = o => tt(R, Object.assign({ gh:[n, n + 1], sq:v, al:`area ${V}`, ru:1, sl:rtS(N, 2) }, o)); add("nr", "Which is it nearer to?", "Compare the areas.", { st0:sq({}), dur:200, ask:askD(`Is ${HX(`√{${N}}`)} nearer to ${n} or to ${n + 1}?`, [[String(near), Yes(`${V} is ${N - a} more than ${nS(a)}, and ${c - N} less than ${nS(c)}.`)], [String(2 * n + 1 - near), `${V} is ${N - a} more than ${nS(a)}, and ${c - N} less than ${nS(c)}. Which is closer?`]]), w:[SENT(`${HX(`√{${N}}`)} is nearer to ${near}.`, { gate:"nr" })] }); }
  function exactA(add, q, R, d){ const { N } = q, v = R.v, L = lcd(v), la = L.slice(-1), sqd = String(la * la).slice(-1), g = v.toFixed(d), Q = rtS(N, R.m); add("ex", "Exact, or about?", "Only one of them is exact.", { dur:200, ask:askD(`Which of these is exact?`, [[HX(Q), Yes(`it means the edge itself. A decimal that is cut off or rounded is only about the same.`)], [L, R.m === 2 ? `Its last digit is ${la}, and ${la} × ${la} ends in ${sqd}. So when you square it you get more decimal places, not exactly ${nS(N)}.` : `The calculator has run out of room. Cube that number and you don’t get exactly ${nS(N)}.`], [g, `${nS(+g)} is rounded. ${R.m === 2 ? sqW(+g) : cbW(+g)}, not ${nS(N)}.`]]), w:[LINE(`${HX(Q)} is exact`, { gate:"ex" }), LINE(HX(`${Q} ≈ ${g}`), { gate:"ex" })] }); }
  function calcA(add, q, R, d){ const { N } = q, v = R.v, L = lcd(v), g = v.toFixed(d), nx = Math.floor(v * 10 ** (d + 1) + 1e-9) % 10, cut = (Math.floor(v * 10 ** d + 1e-9) / 10 ** d).toFixed(d), up = +g > v, oth = up ? cut : (+cut + 10 ** -d).toFixed(d), Q = rtS(N, R.m); add("cl", "Check with the calculator", d === 1 ? "One decimal place." : "Two decimal places.", { dur:200, ask:askD(`${keyRow(keysR(N, R.m), L)}What is ${HX(Q)} to ${d === 1 ? "1 decimal place" : "2 decimal places"}?`, [[g, Yes(`the next digit is ${nx}, so ${nx >= 5 ? "round up" : `the ${g.slice(-1)} stays`}.`)], [oth, `Look at the next digit: it is ${nx}.`], [v.toFixed(d + 1), `That has ${d === 1 ? "2" : "3"} decimal places.`]]), w:[LINE(HX(`${Q} ≈ ${g}`), { gate:"cl" })] }); }
  function chStep(add, q, R, set){
    const { N } = q, { n, a, c, v, pr, ch } = R, V = nS(N), Y = W3("no", "yes"), who = WHO[hsh(N) % 6];
    add("call", "Say what you think", "The chart shows whole numbers.", { st0:tt(R), dur:500, ask:{ q:`A square has an area of ${V}. Is its side a whole number?`, opts:[["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    if(pr) add("on", `Find ${V} on the chart`, `Row ${pr[0]}, column ${pr[1]}.`, { st0:tt(R, { rc:pr }), dur:700, ask:askD(`${V} is in row ${pr[0]}, column ${pr[1]}: ${pr[0]} × ${pr[1]} = ${V}. What shape has ${pr[0]} rows of ${pr[1]}?`, [["A rectangle that isn’t a square", Yes(`its sides are ${pr[0]} and ${pr[1]}.`)], ["A square", `Its sides are ${pr[0]} and ${pr[1]}. They aren’t the same.`]]) }); else add("on", `Look for ${V} on the chart`, "It isn’t there.", { st0:tt(R), dur:200, say:`${V} isn’t on this chart. No two whole numbers from 1 to ${ch} multiply to make ${V}.` });
    add("dg", "Where are the squares?", "A square has two sides the same.", { st0:pr ? tt(R, { rc:pr }) : tt(R), dur:200, back:BA("call", Y), ask:Object.assign(askD("Where on the chart are the areas of squares?", [["On the diagonal", Yes("there the row and the column are the same: 1 × 1, 2 × 2, 3 × 3 and so on.")], ["In the first row", "The first row is 1 × 1, 1 × 2, 1 × 3 and so on. Only 1 × 1 is a square."], ["In the last column", `The last column is 1 × ${ch}, 2 × ${ch}, 3 × ${ch} and so on. Only ${ch} × ${ch} is a square.`]]), { ms:900 }), stV:v1 => v1 === "a" ? tt(R, { dg:1 }) : pr ? tt(R, { rc:pr }) : tt(R), fin:() => tt(R, { dg:1 }) });
    btwA(add, q, R); markA(add, q, R); sideA(add, q, R); nearA(add, q, R);
    const sq = o => tt(R, Object.assign({ gh:[n, n + 1], sq:v, al:`area ${V}`, ru:1, sl:rtS(N, 2) }, o)); add("nm", "Write the side exactly", "Use the sign that asks for the edge.", { st0:sq({}), dur:200, ask:askD(`How do we write the side of this square <b>exactly</b>?`, [[HX(`√{${N}}`), Yes(`it is the number that is multiplied by itself to make ${V}. It isn’t a whole number.`)], [`${n}.5`, `${sqW(n + .5)}, not ${V}.`], [HX(`${N}^2`), `That is ${V} × ${V} = ${nS(N * N)}. It goes the wrong way.`]]), w:[LINE(HX(`√{${N}} × √{${N}} = ${N}`), { gate:"nm" })] });
    if(set.what){ const g = [a + 1, c - 1, a + 2].find(z => z !== N && !rtW(z, 2)), b1 = c + 1, b2 = a - 1; add("wh", "Which other numbers?", `Between ${n} and ${n + 1}.`, { st0:sq({}), dur:200, ask:askD(`Which of these also has a square root between ${n} and ${n + 1}?`, [[HX(`√{${g}}`), Yes(`${g} is between ${nS(a)} and ${nS(c)}.`)], [HX(`√{${b1}}`), `${b1} is more than ${nS(c)}, so its root is more than ${n + 1}.`], [HX(`√{${b2}}`), `${b2} is less than ${nS(a)}, so its root is less than ${n}.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "Test it by squaring.", { st0:sq({}), dur:200, ask:askD(`${who} says: “${HX(`√{${N}}`)} is ${vs(N / 2)}, because that is half of ${V}.” What does the chart say?`, [["That is much too long", `That’s right: ${sqW(N / 2)}, and the side is between ${n} and ${n + 1}.`], [`${who} is right`, `${sqW(N / 2)}, not ${V}.`]]) });
  }
  const WINZ = n => [n - .12, n - .12, 1.24];
  function hfStep(add, q, R, set){
    const { N } = q, { n, a, c, v, near } = R, V = nS(N), h = n + .5, H2 = n9(h * h), big = H2 > N, who = WHO[hsh(N) % 6], z = o => tt(R, Object.assign({ win:WINZ(n), dt:1, ru:1, sq:v, al:`area ${V}` }, o)), dif = N - a, bd = n9(+`${n}.${dif}`);
    btwA(add, q, R, { dur:500 }); markA(add, q, R); sideA(add, q, R);
    add("hf", "Test halfway", `Try ${h}.`, { st0:z({ tq:[[h, `${h}^2 = ${H2}`]] }), dur:1700, ask:askD(`${sqW(h)}. So is ${HX(`√{${N}}`)} more than ${h}, or less?`, [[big ? "Less" : "More", Yes(`${H2} is ${big ? "more" : "less"} than ${V}, so ${h} is too ${big ? "long" : "short"}.`)], [big ? "More" : "Less", `${H2} is ${big ? "more" : "less"} than ${V}, so ${h} is too ${big ? "long" : "short"}.`]]), w:[LINE(HX(`${h}^2 = ${H2}`)), SENT(`${HX(`√{${N}}`)} is ${big ? "less" : "more"} than ${h}, so it is nearer to ${near}.`, { gate:"hf" })] });
    calcA(add, q, R, 1); exactA(add, q, R, 1);
    if(set.what) add("wh", "Multiply it by itself", "Think about the square.", { dur:200, ask:askD(`What is ${HX(`√{${N}} × √{${N}}`)}?`, [[`Exactly ${V}`, Yes(`the side times the side is the area.`)], [`About ${V}`, `The root is exact, so the answer is exact. The side times the side is the area: ${V}.`], [vs(N / 2), `Under one root it is ${HX(`√{${V} × ${V}}`)}, and that is ${V}, not half of it.`]]) });
    if(set.tem && Math.abs(bd - v) > .06) add("bad", "A tempting answer", "Test it by squaring.", { dur:200, ask:askD(`${who} says: “${V} is ${dif} more than ${nS(a)}, so ${HX(`√{${N}}`)} is ${n}.${dif}.” What went wrong?`, [[`${dif} is how many tiles are left over, not a decimal`, `That’s right: ${sqW(bd)}, not ${V}.`], [`${V} isn’t ${dif} more than ${nS(a)}`, "It is. But those are tiles, not tenths."], ["Nothing", `Test it: ${sqW(bd)}, not ${V}.`]]) });
  }
  function testA(add, q, R, id, x, st, how){ const { N } = q, m = R.m, V = nS(N), p = n9(pwV2(x, m)), s = p < N, W = m === 3 ? `${x}^3` : `${x}^2`; add(id, how, m === 3 ? `Multiply ${x} × ${x} × ${x}.` : `Multiply ${x} by itself.`, Object.assign({ dur:id === "t1" ? 1700 : 700, ask:askD(`${pwW(x, m)}. So what do you know about ${x}?`, [[`It is a little too ${s ? "small" : "large"}`, Yes(`${nS(p)} is ${s ? "less" : "more"} than ${V}.`)], [`It is a little too ${s ? "large" : "small"}`, `${nS(p)} is ${s ? "less" : "more"} than ${V}, so ${x} is too ${s ? "small" : "large"}.`], ["It is exactly right", `${nS(p)} isn’t ${V}.`]]), w:[LINE(HX(`${W} = ${p}`), { gate:id })] }, st)); }
  const pwV2 = (x, m) => m === 3 ? x * x * x : x * x;
  const tenths = (E, v) => { const T = [E.e]; if(E.e < v){ for(let x = E.e; x < v && T.length < 4;){ x = n9(x + .1); T.push(x); } } else for(let x = E.e; x > v && T.length < 4;){ x = n9(x - .1); T.push(x); } return T; };
  function esStep(add, q, R, set){
    const { N } = q, { n, a, c, v, E } = R, V = nS(N), Q = rtS(N, 2), T = tenths(E, v), z = o => tt(R, Object.assign({ win:WINZ(n), dt:1, ru:1, sq:v, al:`area ${V}` }, o)), tq = i => T.slice(0, i + 1).map(x => [x, `${x}^2 = ${n9(x * x)}`, x < v ? "#1d4ed8" : "#c2410c"]).slice(-2);
    btwA(add, q, R, { dur:500 }); markA(add, q, R);
    add("fr", "Count the tiles between them", `From ${nS(a)} to ${nS(c)}.`, { st0:tt(R, { gh:[n, n + 1], sq:v }), dur:300, ask:Object.assign(askD(`Start with the ${n} by ${n} square, which has ${nS(a)}. How many more tiles make ${V}? How many more make ${nS(c)}?`, [[`${E.g}, and ${E.w}`, Yes(`${V} − ${nS(a)} = ${E.g}, and ${nS(c)} − ${nS(a)} = ${E.w}.`)], [`${E.g}, and ${c - N}`, `${c - N} is how many more go from ${V} to ${nS(c)}. Count both from ${nS(a)}.`], [`${c - N}, and ${E.w}`, `${c - N} is how many more go from ${V} to ${nS(c)}. From ${nS(a)} to ${V} is ${E.g}.`]]), { ms:1500 }), stV:() => tt(R, { gh:[n, n + 1], lf:[n, E.g] }), fin:() => tt(R, { gh:[n, n + 1], lf:[n, E.g] }), w:[LINE(`${E.g} of the ${E.w} tiles`, { gate:"fr" })] });
    const f1 = Math.round(E.f * 10), alt = [n9(n + 1 - f1 / 10), n9(n + f1 / 100), n9(n + Math.min(.9, f1 / 10 + .3))].filter(x => Math.abs(x - E.e) > .15 || x < n + .1); add("e1", `So about how far from ${n} to ${n + 1}?`, `${E.g} of the ${E.w} tiles are there.`, { st0:tt(R, { gh:[n, n + 1], lf:[n, E.g] }), dur:200, ask:askV(`${E.g} ÷ ${E.w} is about 0.${f1}. So about how long is the side?`, E.e, `about 0.${f1} of the way from ${n} to ${n + 1}. That is an estimate, so test it.`, [[alt[0], `That is about 0.${Math.round((alt[0] - n) * 10)} of the way. ${E.g} of the ${E.w} tiles are there.`], [n9(n + f1 / 100), `0.0${f1} of the way is hardly past ${n}. It is 0.${f1} of the way.`], [n9(n + E.g / 100 + .5), `Count ${E.g} out of ${E.w}.`]], { dec:true }), w:[LINE(HX(`${Q} ≈ ${E.e}`) + "?", { gate:"e1" })] });
    T.forEach((x, i) => testA(add, q, R, "t" + (i + 1), x, { st0:z({ tq:tq(i) }) }, i ? `Try ${x}` : `Test ${x}`));
    const lo = E.lo, hi = E.hi, dl = n9(N - lo * lo), dh = n9(hi * hi - N), g = dl < dh ? lo : hi, F = z({ tq:tq(T.length - 1), sl:null }); add("be", "Which is nearer?", `${lo} or ${hi}?`, { st0:F, dur:200, ask:askD(`${HX(Q)} is between ${lo} and ${hi}. Which is it nearer to?`, [[String(g), Yes(`${sqW(g)}, only ${Math.min(dl, dh)} away from ${V}.`)], [String(g === lo ? hi : lo), `${n9((g === lo ? hi : lo) ** 2)} is ${Math.max(dl, dh)} away from ${V}, and ${n9(g * g)} is only ${Math.min(dl, dh)} away.`]]), w:[LINE(HX(`${Q} ≈ ${g}`), { gate:"be", ans:true })] });
    calcA(add, q, R, 2); exactA(add, q, R, 2);
    if(set.what) add("wh", "Why was the first estimate too small?", "Look at where the tiles go.", { st0:tt(R, { gh:[n, n + 1], lf:[n, E.g] }), dur:1500, ask:askD(`The tiles say ${cut3(n + E.g / E.w)}, but the root is ${cut3(v)}. Why do the tiles always say a little less?`, [["The first tiles push the edge out further", Yes("they go round a smaller square. As the square grows, each new tile moves its edge a little less than the one before.")], ["Some of the tiles were left out", `All ${E.g} are there: ${nS(a)} + ${E.g} = ${V}.`], ["The calculator rounds up", `Test the estimate: its square is less than ${V}, so it really is too small.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Test it by squaring.", { st0:F, dur:900, ask:(b => askD(`${WHO[hsh(N) % 6]} says: “${V} is ${E.g} more than ${nS(a)}, so ${HX(Q)} is ${n}.${E.g}.” What went wrong?`, [[`${E.g} is a number of tiles, not a decimal`, `That’s right: ${E.g} tiles out of ${E.w} is about 0.${f1} of the way.${Math.abs(b - v) < .1 ? " Here the two are close by luck." : ` ${sqW(b)}, not ${V}.`}`], [`${V} isn’t ${E.g} more than ${nS(a)}`, "It is. But those are tiles, not tenths."], ["Nothing", `${E.g} tiles are ${E.g} out of ${E.w}, not ${E.g} tenths${Math.abs(b - v) < .1 ? ". Here the two are close by luck" : `. ${sqW(b)}, not ${V}`}.`]]))(+`${n}.${E.g}`) });
  }
  function cuStep(add, q, R, set){
    const { N } = q, { n, a, c, v, E } = R, V = nS(N), Q = rtS(N, 3), T = tenths(E, v), C = (e, o) => Object.assign({ m:"cb", e, mx:n + 1, gh:n + 1 }, o), f1 = Math.round(E.f * 10);
    add("bt", "Which cubes are next to it?", "The chart is flat, so it can’t help with cubes.", { st0:C(n, { sl:nS(n) }), dur:500, ask:askD(`Which two cube numbers is ${V} between?`, [[`${nS(a)} and ${nS(c)}`, Yes(`${cbW(n)} and ${cbW(n + 1)}.`)], [`${nS(pwV(n - 1, 3))} and ${nS(a)}`, `${V} is more than ${nS(a)}.`], [`${nS(c)} and ${nS(pwV(n + 2, 3))}`, `${V} is less than ${nS(c)}.`]]), stV:() => C(v, { sl:Q, inn:n }), fin:() => C(v, { sl:Q, inn:n }), w:[LINE(HX(`${n}^3 = ${a}`), { gate:"bt" }), LINE(HX(`${n + 1}^3 = ${c}`), { gate:"bt" })] });
    add("fr", "Count the small cubes between them", `From ${nS(a)} to ${nS(c)}.`, { dur:200, ask:askD(`Start with ${nS(a)}. How many more small cubes make ${V}? How many more make ${nS(c)}?`, [[`${E.g}, and ${E.w}`, Yes(`${V} − ${nS(a)} = ${E.g}, and ${nS(c)} − ${nS(a)} = ${E.w}.`)], [`${E.g}, and ${c - N}`, `${c - N} is how many more go from ${V} to ${nS(c)}. Count both from ${nS(a)}.`], [`${c - N}, and ${E.w}`, `${c - N} is how many more go from ${V} to ${nS(c)}. From ${nS(a)} to ${V} is ${E.g}.`]]), w:[LINE(`${E.g} of the ${E.w}`, { gate:"fr" })] });
    add("e1", `So about how far from ${n} to ${n + 1}?`, `${E.g} of the ${E.w} are there.`, { dur:200, ask:askV(`${E.g} ÷ ${E.w} is about 0.${f1}. So about how long is the edge?`, E.e, `about 0.${f1} of the way from ${n} to ${n + 1}. That is an estimate, so test it.`, [[Math.abs(1 - 2 * f1 / 10) > .15 ? n9(n + 1 - f1 / 10) : NaN, `${E.g} of the ${E.w} are there, and that is 0.${f1} of the way.`], [n9(n + f1 / 100), `0.0${f1} of the way is hardly past ${n}. It is 0.${f1} of the way.`], [n9(n + f1 / 10 + (f1 > 5 ? -.4 : .4)), `${E.g} of the ${E.w} are there, and that is 0.${f1} of the way.`]], { dec:true }), w:[LINE(HX(`${Q} ≈ ${E.e}`) + "?", { gate:"e1" })] });
    T.forEach((x, i) => testA(add, q, R, "t" + (i + 1), x, { st0:C(x, { sl:String(x) }) }, i ? `Try ${x}` : `Test ${x}`));
    add("be", "So where is it?", "Between which two?", { st0:C(v, { sl:Q }), dur:500, ask:askD(`So ${HX(Q)} is between which two?`, [[`${E.lo} and ${E.hi}`, Yes(`one is a little too small, and the other is a little too large.`)], [`${n9(E.lo - .1)} and ${E.lo}`, `${cbW(E.lo)}. That is still too small.`], [`${E.hi} and ${n9(E.hi + .1)}`, `${cbW(E.hi)}. That is already too large.`]]), w:[LINE(`<span class="nw eqn">${E.lo} &lt; </span>${HX(Q)}<span class="nw eqn"> &lt; ${E.hi}</span>`, { gate:"be", ans:true })] });
    calcA(add, q, R, 2); exactA(add, q, R, 2);
    if(set.what) add("wh", "And the square root?", `Of the same number, ${V}.`, { dur:200, ask:askD(`${HX(Q)} is about ${v.toFixed(1)}. Is ${HX(rtS(N, 2))} larger or smaller?`, [["Larger", Yes(`a square is only one layer, so its edge can be longer: about ${Math.sqrt(N).toFixed(1)}.`)], ["Smaller", `A square is only one layer, so its edge is longer: about ${Math.sqrt(N).toFixed(1)}.`]]) });
    if(set.tem) add("bad", "A tempting answer", "Test it.", { dur:200, ask:askD(`${WHO[hsh(N) % 6]} says: “${HX(Q)} is ${N % 3 ? `about ${(N / 3).toFixed(1)}` : N / 3}, because the 3 means divide by 3.” What went wrong?`, [["The 3 means three equal numbers are multiplied", `That’s right: an edge of ${Math.round(N / 3)} would need ${nS(pwV(Math.round(N / 3), 3))} small cubes.`], ["It should be divided by 9", "There is no dividing. Three equal numbers are multiplied."], ["Nothing", `An edge of ${Math.round(N / 3)} would need ${nS(pwV(Math.round(N / 3), 3))} small cubes, not ${V}.`]]) });
  }
  function rvStep(add, q, R, set){
    const { n } = q, { a, c } = R, cw = [2 * n, 1, n].map(String), CW = W3(...cw), B = o => tt(R, Object.assign({ dg:1, gh:[n, n + 1] }, o));
    add("call", "Say what you think", "Look along the diagonal.", { st0:tt(R, { dg:1, gh:[n, n + 1] }), dur:500, ask:callQ(`How many whole numbers have a square root between ${n} and ${n + 1}?`, cw), w:[LINE(HX(`${n}^2 = ${a}`)), LINE(HX(`${n + 1}^2 = ${c}`))] });
    add("lo", "Which is the smallest?", `More than ${n}, but only just.`, { st0:B({}), dur:200, ask:Object.assign(askV(`What is the smallest whole number whose root is between ${n} and ${n + 1}?`, a + 1, `one more tile than ${nS(a)}.`, [[a, `${HX(`√{${a}}`)} is exactly ${n}, not between.`], [n + 1, `${HX(`√{${n + 1}}`)} is much less than ${n}.`]]), { ms:700 }), stV:v => v === "a" ? B({ lf:[n, 1] }) : B({}), fin:() => B({ lf:[n, 1] }) });
    add("hi", "Which is the largest?", `Less than ${n + 1}, but only just.`, { st0:B({ lf:[n, 1] }), dur:200, ask:Object.assign(askV(`What is the largest one?`, c - 1, `one tile fewer than ${nS(c)}.`, [[c, `${HX(`√{${c}}`)} is exactly ${n + 1}, not between.`], [c - n, `${c - n} has a root that is less than ${n + 1}, but there are larger ones.`]]), { ms:1500 }), stV:v => v === "a" ? B({ lf:[n, 2 * n] }) : B({ lf:[n, 1] }), fin:() => B({ lf:[n, 2 * n] }) });
    add("ct", "How many is that?", `Count from ${a + 1} to ${c - 1}.`, { st0:B({ lf:[n, 2 * n] }), dur:200, back:BA("call", CW), ask:askV(`How many whole numbers are there from ${a + 1} to ${c - 1}?`, 2 * n, `${2 * n + 1} tiles go round the ${n} by ${n} square, and the last one makes ${nS(c)}.`, [[2 * n - 1, `${c - 1} − ${a + 1} = ${2 * n - 1}, but that leaves out one end.`], [2 * n + 1, `That counts ${nS(c)} as well, and its root is exactly ${n + 1}.`]]), w:[SENT(`${2 * n} numbers, from ${a + 1} to ${c - 1}.`, { gate:"ct", ans:true })] });
    const p = n < 9 ? n + 1 : n - 2; add("pt", "And the next one along?", "Can you see it without counting?", { st0:B({ lf:[n, 2 * n] }), dur:200, ask:askV(`How many whole numbers have a square root between ${p} and ${p + 1}?`, 2 * p, `there are always twice as many as the smaller number: 2 × ${p}.`, [[2 * n, `That is how many are between ${n} and ${n + 1}. The ring round a ${p} by ${p} square isn’t the same length.`], [2 * p + 1, `Leave out ${nS((p + 1) * (p + 1))}: its root is exactly ${p + 1}.`]]), w:[SENT(`Between ${p} and ${p + 1}: ${2 * p} numbers.`, { gate:"pt" })] });
    add("nr", `Which are nearer to ${n}?`, `Halfway is ${n}.5.`, { dur:200, ask:askD(`Some of these roots are nearer to ${n} than to ${n + 1}. Which numbers are they?`, [[`The first half: ${a + 1} to ${a + n}`, Yes(`${sqW(n + .5)}, so ${a + n} is just under halfway.`)], [`Only ${a + 1}`, `${sqW(n + .5)}, so all the roots up to ${HX(`√{${a + n}}`)} are nearer to ${n}.`], [`All but the last: ${a + 1} to ${c - 2}`, `${sqW(n + .5)}, so ${HX(`√{${a + n + 1}}`)} is already nearer to ${n + 1}.`]]), w:[LINE(HX(`${n + .5}^2 = ${n9((n + .5) * (n + .5))}`), { gate:"nr" })] });
    if(set.what) add("wh", "Turn it round", "Work backwards from the root.", { dur:200, ask:askD(`${HX("√{?}")} is about ${n}.9. What could the number be?`, (N0 => [[String(N0), Yes(`${HX(`√{${N0}} ≈ ${Math.sqrt(N0).toFixed(2)}`)}. It is close to ${nS(c)}.`)], [String(a + 2), `That is close to ${nS(a)}, so its root is close to ${n}.`], [String(c + 1), `That is more than ${nS(c)}, so its root is more than ${n + 1}.`]])(Math.round((n + .9) * (n + .9)))) });
    if(set.tem) add("bad", "A tempting answer", "Test one of them.", { dur:200, ask:askD(`${WHO[n % 6]} says: “There are 9: ${n}.1, ${n}.2, ${n}.3, up to ${n}.9.” What went wrong?`, [["None of those is the root of a whole number", `That’s right: ${sqW(n9(n + .1))}, not a whole number.`], [`There are 10, with ${n}.0`, `${HX(`√{${a}}`)} is exactly ${n}, and it isn’t between.`], ["Nothing", `${sqW(n9(n + .1))}, not a whole number.`]]) });
  }

  /* ---------------- 3: cut the square ---------------- */
  function steps3(add, q, R, set){ ({ cs:csStep, rp:rpStep, bg:bgStep, ad:adStep, nt:ntStep })[q.k](add, q, R, set); }
  const cg = (a, b, o) => Object.assign({ m:"cg", a, b }, o || {});
  function csStep(add, q, R, set){
    const { a, b } = q, s = a * b, N = s * s, W0 = [HX(`${a}^2 × ${b}^2`), HX(`${a} × ${b}^2`), HX(`${a}^2 + ${b}^2`)], CW = W3(...W0), E0 = `(${a} × ${b})^2`, C = o => cg(a, b, Object.assign({ ct:1 }, o));
    add("call", "Say what you think", `The edge is ${a} × ${b}.`, { st0:cg(a, b, { w:`${a} × ${b}` }), dur:500, ask:callQ(`What is ${HX(E0)} the same as?`, W0), w:[LINE(HX(`${E0} = ${s}^2`))] });
    add("cu", "Cut each edge", `Into ${wN(a)} equal parts, each ${b} long.`, { st0:cg(a, b, { w:`${a} × ${b}` }), dur:200, ask:Object.assign(askV(`Cut each edge into ${a} equal parts. How many blocks do you get?`, a * a, `${a} rows of ${a} blocks.`, [[a, `That is only one row of blocks.`], [2 * a, `There are ${a} rows of ${a}. Multiply.`], [a * a * 2, `There are ${a} rows of ${a}.`]]), { ms:1300 }), stV:() => C({ g:.4, w:`${a} × ${b}` }), fin:() => C({ g:.4, w:`${a} × ${b}` }), w:[LINE(HX(`${a}^2 = ${a * a}`) + " blocks", { gate:"cu" })] });
    add("bl", "Look at one block", `Its edge is ${b}.`, { st0:C({ g:.4, w:`${a} × ${b}`, k:String(b) }), dur:400, ask:askV("How many tiles are in each block?", b * b, `${b} rows of ${b}.`, [[b, "That is one row of the block."], [2 * b, `There are ${b} rows of ${b}. Multiply.`], [s, `${a} × ${b} is the edge of the whole square.`]]), w:[LINE(HX(`${b}^2 = ${b * b}`) + " tiles in each", { gate:"bl" })] });
    add("al", "How many tiles altogether?", "Blocks times tiles in each.", { st0:C({ g:.4, w:`${a} × ${b}`, k:String(b) }), dur:200, back:BA("call", CW), ask:Object.assign(askV(`${a * a} blocks with ${b * b} tiles in each. How many tiles is that?`, N, `${a * a} × ${b * b} = ${N}, and ${sqW(s)}.`, [[a * a + b * b, `Each block has ${b * b}, so multiply.`], [a * b * b, `There are ${a * a} blocks, not ${a}.`]]), { ms:900 }), stV:v => v === "a" ? C({ w:nS(s) }) : C({ g:.4, w:`${a} × ${b}`, k:String(b) }), fin:() => C({ w:nS(s) }), w:[LINE(HX(`${E0} = ${a}^2 × ${b}^2`), { gate:"al", ans:true }), LINE(HX(`${s}^2 = ${a * a} × ${b * b} = ${N}`), { gate:"al" })] });
    add("ru", "What does the index belong to?", "Look at what it touches.", { dur:200, say:() => `The index touches the bracket, so it belongs to <b>both</b> numbers: ${HX(`${E0} = ${a}^2 × ${b}^2`)}.${vdt("call", CW, "a")}` });
    if(a !== b) add("ot", "Cut it the other way", `Into ${wN(b)} equal parts, each ${a} long.`, { st0:cg(a, b, { w:nS(s) }), dur:500, ask:Object.assign(askV(`Cut each edge into ${b} parts instead. Now there are ${b * b} blocks. How many tiles are in each?`, a * a, `each block is ${a} by ${a}, and ${b * b} × ${a * a} = ${N}.`, [[b * b, `That is how many blocks there are.`], [a, `Each block is ${a} by ${a}.`], [2 * a, `Each block is ${a} by ${a}. Multiply.`]]), { ms:1300 }), stV:() => cg(b, a, { ct:1, g:.4, w:`${b} × ${a}`, k:String(a) }), w:[LINE(HX(`${s}^2 = ${b}^2 × ${a}^2 = ${b * b} × ${a * a}`), { gate:"ot" })] });
    const [x, y] = [[2, 10], [3, 10], [2, 20], [5, 10], [3, 20], [4, 10], [2, 30]][hsh(a + "/" + b) % 7], M = x * y; add("use", "Use it to work one out", `${M} = ${x} × ${y}`, { st0:cg(a, b, { ct:1, w:nS(s) }), dur:300, ask:askV(`${M} is ${x} × ${y}. So what is ${HX(`${M}^2`)}?`, M * M, `${HX(`${x}^2 × ${y}^2`)} is ${x * x} × ${y * y}, and that is ${nS(M * M)}.`, [[x * y * y, `That squares only the ${y}. Square the ${x} as well.`], [2 * M, `That is ${M} × 2, not ${M} × ${M}.`]]), w:[LINE(HX(`${M}^2 = ${x}^2 × ${y}^2 = ${nS(M * M)}`), { gate:"use" })] });
    if(set.what && a < 5) add("wh", "What about a cube?", `Each edge is ${a} × ${b}.`, { st0:{ m:"rs", b, n:3, g:[a, a, a], cap:`(${a} × ${b})^3` }, dur:700, ask:askV(`A cube has an edge of ${a} × ${b}. Cut each edge into ${a} parts. How many blocks do you get?`, a * a * a, `${a} × ${a} × ${a}. So ${HX(`(${a} × ${b})^3 = ${a}^3 × ${b}^3`)}.`, [[a * a, "That is only one layer of blocks."], [3 * a, `The edges are multiplied: ${a} × ${a} × ${a}.`], [a, "That is only one row of blocks."]]) });
    if(set.tem) add("bad", "A tempting answer", "Test it with numbers.", { st0:cg(a, b, { ct:1, w:nS(s) }), dur:300, ask:askD(`${WHO[hsh(a + "" + b) % 6]} writes ${EQs(E0, `${a} × ${b}^2`, a * b * b)}. What went wrong?`, [[`Only the ${b} was squared`, `That’s right: the index touches the bracket, so the ${a} is squared as well. ${sqW(s)}.`], [`${b} × ${b} isn’t ${b * b}`, "It is. Look at what the index touches."], ["Nothing", `${sqW(s)}, not ${a * b * b}.`]]) });
  }
  function rpStep(add, q, R, set){
    const { a, b } = q, s = a * b, A = a * a, B = b * b, N = A * B, Q = `√{${A} × ${B}}`, cw = three([s, N / 2, a + b, A + B]), CW = W3(...cw), C = o => cg(a, b, Object.assign({ ct:1 }, o));
    add("call", "Say what you think", `${A} blocks of ${B} tiles.`, { st0:cg(a, b, { ln:1 }), dur:500, ask:callQ(`What is ${HX(Q)}?`, cw) });
    add("cu", "Put the blocks in a square", "As many rows as there are blocks in a row.", { st0:cg(a, b, { ln:1 }), dur:200, ask:Object.assign(askV(`There are ${A} blocks, with ${B} tiles in each. Put the blocks in a square. How many blocks are along each edge?`, a, `${a} × ${a} = ${A}, so ${HX(`√{${A}} = ${a}`)}.`, [[A, `${A} in one row makes a long rectangle.`], [A / 2, `Two rows of ${vs(A / 2)} ${A / 2 === a ? "" : "isn’t a square"}.`], [a + 1, `${sqW(a + 1)}. There are only ${A}.`]]), { ms:1700 }), stV:v => v === "a" ? C({ g:.4 }) : cg(a, b, { ln:1 }), fin:() => C({ g:.4 }), w:[LINE(HX(`√{${A}} = ${a}`) + " blocks along", { gate:"cu" })] });
    add("bl", "Look at one block", `It has ${B} tiles.`, { st0:C({ g:.4, k:"?" }), dur:300, ask:Object.assign(askV("How long is the edge of one block?", b, `${b} × ${b} = ${B}, so ${HX(`√{${B}} = ${b}`)}.`, [[B, `That is how many tiles it has.`], [B / 2, `Half of ${B} isn’t the edge. ${sqW(b)}.`], [2 * b, `${sqW(2 * b)}, not ${B}.`]]), { ms:500 }), stV:v => C({ g:.4, k:v === "a" ? String(b) : "?" }), fin:() => C({ g:.4, k:String(b) }), w:[LINE(HX(`√{${B}} = ${b}`) + " long, each one", { gate:"bl" })] });
    add("al", "How long is the whole edge?", "Push the blocks together.", { st0:C({ g:.4, k:String(b) }), dur:200, back:BA("call", CW), ask:Object.assign(askV(`${up1(wN(a))} blocks along, and each one is ${b} long. How long is the whole edge?`, s, `${a} × ${b} = ${s}. Check: ${sqW(s)}, and ${A} × ${B} = ${nS(N)}.`, [[a + b, `There are ${a} lots of ${b}. Multiply.`], [a * B, `Each block is ${b} long, not ${B}.`]]), { ms:900 }), stV:v => v === "a" ? C({ w:`${a} × ${b} = ${s}` }) : C({ g:.4, k:String(b) }), fin:() => C({ w:`${a} × ${b} = ${s}` }), w:[LINE(HX(`${Q} = √{${A}} × √{${B}}`), { gate:"al" }), LINE(HX(`= ${a} × ${b} = ${s}`), { gate:"al", ans:true })] });
    add("ru", "Split the root over ×", "Take each root, then multiply.", { dur:200, say:() => `The root of a product is the product of the roots.${vdt("call", CW, "a")}` });
    const [x, y] = [[3, 7], [2, 11], [4, 6], [5, 8], [3, 9], [6, 10]][hsh(a + "." + b) % 6]; add("use", "Another one", "Take each root, then multiply.", { dur:200, ask:askV(`What is ${HX(`√{${x * x} × ${y * y}}`)}?`, x * y, `${HX(`√{${x * x}} × √{${y * y}}`)} = ${x} × ${y} = ${x * y}.`, [[x + y, `${x} + ${y} = ${x + y}. Multiply the roots, don’t add them.`], [x * y * y, `That takes the root of only the ${x * x}. The other number needs its root too.`]]) });
    if(set.what) add("wh", "Does every split help?", isInt(N / 2) ? `${nS(N)} is also 2 × ${nS(N / 2)}.` : `${nS(N)} is also 1 × ${nS(N)}.`, { dur:200, ask:isInt(N / 2) ? askD(`${nS(N)} = 2 × ${nS(N / 2)} as well. Does ${HX(`√{2} × √{${N / 2}}`)} help you to find ${HX(`√{${N}}`)}?`, [["No: neither root is whole", `That’s right: it is true, but it doesn’t help. Look for two square numbers.`], ["Yes: it is 1 × " + nS(N / 4), `${HX("√{2}")} isn’t 1, and half of ${nS(N / 2)} isn’t its root.`], ["No: it isn’t true", `It is true. But ${HX("√{2}")} isn’t a whole number, so it doesn’t help.`]]) : askD(`${nS(N)} = 1 × ${nS(N)} as well. Does ${HX(`√{1} × √{${N}}`)} help you to find ${HX(`√{${N}}`)}?`, [[`No: ${HX(`√{${N}}`)} is still there`, "That’s right: it is true, but you are back where you started."], ["Yes: it is 1", `${HX("√{1} = 1")}, but ${HX(`√{${N}}`)} is still to be found.`], ["No: it isn’t true", "It is true. But you are back where you started."]]) });
    if(set.tem) add("bad", "A tempting answer", "Test it by squaring.", { dur:200, ask:askD(`${WHO[hsh(a + "" + b) % 6]} writes ${EQs(Q, `${a} × ${B}`, a * B)}. What went wrong?`, [[`Only the ${A} was rooted`, `That’s right: the bar covers both numbers, so ${B} needs its root as well.`], [`${HX(`√{${A}}`)} isn’t ${a}`, `It is: ${sqW(a)}. Look at the ${B}.`], ["Nothing", `Test it: ${sqW(a * B)}, not ${nS(N)}.`]]) });
  }
  function bgStep(add, q, R, set){
    const { N } = q, { L, r, p } = R, V = nS(N), [A, B] = p, a = Math.round(Math.sqrt(A)), b = Math.round(Math.sqrt(B)), t = Math.floor(r / 10) * 10, T = [t, t + 10], Q = `√{${N}}`, rg = x => `Between ${x} and ${x + 10}`, whole = r % 10 === 0, cw = whole ? [String(r), String(r + 10), String(N / 2)] : [rg(t), rg(t + 10), t > 10 ? rg(t - 10) : rg(t + 20)], CW = W3(...cw.map(z => z.toLowerCase())), bs = []; for(let k = 2; k < 40 && bs.length < 2; k++) if(N % k === 0 && !rtW(k, 2) && !rtW(N / k, 2) && N / k > k) bs.push([k, N / k]);
    add("call", "About how large is it?", whole ? "Think in hundreds." : `${T.filter(x => x).map(sqW).join(", and ")}.`, { st0:cg(1, r, { w:"?" }), dur:500, ask:callQ(`${HX(Q)} is a whole number. About how large is it?`, cw) });
    add("sp", "Split it to make it easy", "Look for square numbers.", { dur:200, ask:askD(`Which way of splitting ${V} helps you to find its root?`, [[`${A} × ${nS(B)}`, Yes(`${A} and ${nS(B)} are both square numbers.`)], ...bs.map(([x, y]) => [`${x} × ${nS(y)}`, `That is true, but ${x} and ${nS(y)} aren’t square numbers.`])]), stV:v => v === "a" ? cg(a, b, { ct:1, g:.4 }) : cg(1, r, { w:"?" }), fin:() => cg(a, b, { ct:1, g:.4 }), w:[LINE(HX(`${Q} = √{${A} × ${B}}`), { gate:"sp" })] });
    add("rt", "Take each root", "Then multiply.", { st0:cg(a, b, { ct:1, g:.4, k:String(b) }), dur:300, back:BA("call", CW), ask:Object.assign(askV(`What is ${HX(`√{${A}} × √{${B}}`)}?`, r, `${a} × ${b} = ${r}. Check: ${sqW(r)}.`, [[a + b, `${a} + ${b} = ${a + b}. Multiply the roots.`], [a * B, `That takes the root of only the ${A}.`]]), { ms:800 }), stV:v => v === "a" ? cg(a, b, { ct:1, w:`${a} × ${b} = ${r}` }) : cg(a, b, { ct:1, g:.4, k:String(b) }), fin:() => cg(a, b, { ct:1, w:`${a} × ${b} = ${r}` }), w:[LINE(HX(`= √{${A}} × √{${B}}`), { gate:"rt" }), LINE(HX(`= ${a} × ${b} = ${r}`), { gate:"rt", ans:true })] });
    const o = L.find(z => z[0] !== A); if(o){ const c = Math.round(Math.sqrt(o[0])), d = Math.round(Math.sqrt(o[1])); add("ot", "Try another split", `${V} = ${o[0]} × ${o[1]} as well.`, { dur:200, ask:Object.assign(askD(`Would ${HX(`√{${o[0]}} × √{${o[1]}}`)} give the same answer?`, [["Yes", Yes(`${c} × ${d} = ${r}.`)], ["No", `${c} × ${d} = ${r}, the same again. It is the same square, cut another way.`]]), { ms:1300 }), stV:() => cg(c, d, { ct:1, w:`${c} × ${d} = ${r}` }), w:[LINE(HX(`√{${o[0]}} × √{${o[1]}} = ${c} × ${d} = ${r}`), { gate:"ot" })] }); }
    { const E = expoR(N), s1 = E.map(([x, e]) => `${x}^${e}`).join(" × "), s2 = E.map(([x, e]) => e > 2 ? `${x}^${e / 2}` : String(x)).join(" × "); if(set.what) add("wh", "Use its prime factors", "Two equal bags.", { dur:200, ask:askD(`${HX(`${N} = ${s1}`)}. What do you do to each index to find the square root?`, [["Halve it", Yes(`the tiles share into two equal bags, and each bag is ${s2 === String(r) ? r : `${HX(s2)} = ${r}`}.`)], ["Take its square root", `${HX(`${E[0][0]}^${E[0][1]}`)} is ${E[0][1]} factors. Share them between two bags.`], ["Subtract 2 from it", `Share the factors between two bags, so each index is halved.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "Test it by squaring.", { dur:200, ask:askD(`${WHO[hsh(N) % 6]} writes ${EQs(Q, `√{${A}} + √{${B}}`, a + b)}. What went wrong?`, [["The parts are multiplied, so the roots are too", `That’s right: ${a} × ${b} = ${r}, and ${sqW(r)}.`], [`${A} × ${nS(B)} isn’t ${V}`, "It is. Look at what happened to the ×."], ["Nothing", `Test it: ${sqW(a + b)}, not ${V}.`]]) });
  }
  const expoR = n => { const L = []; for(let p = 2; n > 1; p++){ let e = 0; while(n % p === 0){ n /= p; e++; } if(e) L.push([p, e]); } return L; };
  function adStep(add, q, R, set){
    const { a, b } = q, { T, w, r, n } = R, A = a * a, B = b * b, s = a + b, Y = W3("no", "yes"), P = (p, o) => Object.assign({ m:"ab", a, b, p }, o || {}), Q1 = `√{${A}} + √{${B}}`, Q2 = `√{${A} + ${B}}`;
    add("call", "Say what you think", "Take the roots first, or add first?", { st0:P(0), dur:500, ask:{ q:`Is ${HX(Q1)} the same as ${HX(Q2)}?`, opts:[["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("sb", "Two squares, side by side", "Take each root, then add.", { st0:P(0), dur:200, ask:askV(`${HX(Q1)} is the two edges, end to end. How long is that?`, s, `${a} + ${b} = ${s}.`, [[T, `That is how many tiles there are.`], [a * b, `End to end means add: ${a} + ${b}.`], [s + 1, `${a} + ${b} = ${s}.`]]), w:[LINE(HX(`${Q1} = ${a} + ${b} = ${s}`), { gate:"sb" })] });
    add("on", "All the tiles in one square", "Add first, then take the root.", { st0:P(0), dur:200, ask:Object.assign(w ? askV(`Now put all ${T} tiles in <b>one</b> square. How long is its edge?`, r, `${sqW(r)}.`, [[s, `${sqW(s)}. There are only ${T}.`], [T / 2, `${sqW(T / 2)}. That is far too many.`], [r + 1, `${sqW(r + 1)}. There are only ${T}.`]]) : askD(`Now put all ${T} tiles in <b>one</b> square, and cut some of them up to fit. How long is its edge?`, [[`Between ${n} and ${n + 1}`, Yes(`${T} is between ${n * n} and ${(n + 1) * (n + 1)}.`)], [String(s), `${sqW(s)}. There are only ${T}.`], [`Between ${s} and ${s + 1}`, `Even an edge of ${s} needs ${s * s}. There are only ${T}.`]]), { ms:1900 }), stV:v => v === "a" ? P(2) : P(0), fin:() => P(2), w:[LINE(HX(`${Q2} = √{${T}}${w ? ` = ${r}` : ""}`), { gate:"on" })].concat(w ? [] : [Object.assign(LT(n, `√{${T}}`), { gate:"on" })]) });
    add("ms", "What is missing?", `An edge of ${s} needs ${s} × ${s} tiles.`, { st0:P(1), dur:1200, ask:askV(`A square with an edge of ${s} needs ${s * s} tiles, and we have ${T}. How many are missing?`, 2 * a * b, `two rectangles of ${a} × ${b}, the parts that the two squares don’t cover.`, [[a * b, "That is only one of the two rectangles."], [s * s - T + 1, `${s * s} − ${T} = ${2 * a * b}.`], [T, "That is how many there are."]]), w:[LINE(`missing: <span class="nw eqn">2 × ${a} × ${b} = ${2 * a * b}</span>`, { gate:"ms" })] });
    add("an", "So are they the same?", "Compare the two edges.", { dur:200, say:() => `${HX(Q1)} is ${s}, but ${HX(Q2)} is ${w ? r : `less than ${n + 1}`}. You can split a root over ×, but <b>not over +</b>.${vdt("call", Y, "a")}`, w:[SENT("You can’t split a root over +.", { ans:true })] });
    if(set.what){ add("wh", "Can they ever be the same?", "Think about the missing rectangles.", { dur:200, ask:askD(`When would the root of a sum be the same as the sum of the roots?`, [["When one of the numbers is 0", Yes("then there are no missing rectangles.")], ["When the two numbers are equal", `Try 4 and 4: ${HX("√{4} + √{4} = 4")}, but ${HX("√{8}")} is less than 3.`], ["When both numbers are even", `Try 4 and 36: ${HX("√{4} + √{36} = 8")}, but ${HX("√{40}")} is less than 7.`]]) }); if(w && b > a) add("mi", "What about −?", `${T} − ${A} = ${B}`, { dur:200, ask:askV(`${HX(`√{${T}} − √{${A}}`)} is ${r} − ${a} = ${r - a}. What is ${HX(`√{${T} − ${A}}`)}?`, b, `${T} − ${A} = ${B}, and ${HX(`√{${B}} = ${b}`)}. You can’t split a root over − either.`, [[r - a, `Take away first: ${T} − ${A} = ${B}. Then take the root.`], [B, `That is ${T} − ${A}. Now take its root.`]]) }); }
    if(set.tem) add("bad", "A tempting answer", "The same thing with squares.", { st0:P(1), dur:700, ask:askD(`${WHO[hsh(a + "" + b) % 6]} writes ${EQs(`(${a} + ${b})^2`, `${a}^2 + ${b}^2`)}. What went wrong?`, [["The two rectangles were left out", `That’s right: ${sqW(s)}, and ${s * s} − ${T} = ${2 * a * b}.`], [`${a} × ${a} isn’t ${A}`, "It is. Look at the picture."], ["Nothing", `${sqW(s)}, not ${T}.`]]) });
  }
  function ntStep(add, q, R, set){
    const { a, b } = q, { P, r } = R, Y = W3("yes", "no"), ca = Math.sqrt(a), cb = Math.sqrt(b), T = (ar, o) => pk("t", P, ar, Object.assign({ mx:Math.max(...ar) }, o));
    add("call", "Say what you think", "No calculator yet.", { st0:T([a, b]), dur:500, ask:{ q:`${HX(`√{${a}}`)} and ${HX(`√{${b}}`)} aren’t whole numbers. Could ${HX(`√{${a}} × √{${b}}`)} be a whole number?`, opts:[["a", "Yes"], ["b", "No"]], ok:"a", hold:true, keep:true, why:{} }, w:[LINE(HX(`√{${a}}`) + ` = ${cut3(ca)}`), LINE(HX(`√{${b}}`) + ` = ${cut3(cb)}`)] });
    add("jo", "Put them under one root", "The rule for × works both ways.", { st0:T([a, b]), dur:200, ask:askV(`${HX(`√{${a}} × √{${b}}`)} is the root of one number. Which number?`, P, `multiply what is under the roots: ${a} × ${b} = ${P}.`, [[a + b, `The roots are multiplied, so multiply: ${a} × ${b}.`], [P * P, `That multiplies them twice. ${a} × ${b} = ${P}.`], [b - a, `The roots are multiplied, so multiply: ${a} × ${b}.`]]), w:[LINE(HX(`√{${a}} × √{${b}} = √{${a} × ${b}}`), { gate:"jo" })] });
    add("rt", "Turn the rectangle into a square", `${a} rows of ${b} is ${P} tiles.`, { st0:T([a, b]), dur:200, back:calledBack("call", Y, "a"), ask:Object.assign(askV(`Put the ${P} tiles in a square. How long is its edge?`, r, `${sqW(r)}. So ${HX(`√{${a}} × √{${b}} = ${r}`)}, exactly.`, [[P / 2, `${sqW(P / 2)}. There are only ${P}.`], [r + 1, `${sqW(r + 1)}. There are only ${P}.`], [r - 1, `${sqW(r - 1)}. Some would be left over.`]]), { ms:1900 }), stV:v => v === "a" ? T([r, r], { mx:Math.max(a, b), lab:nS(r) }) : T([a, b]), fin:() => T([r, r], { mx:Math.max(a, b), lab:nS(r) }), w:[LINE(HX(`= √{${P}} = ${r}`), { gate:"rt", ans:true })] });
    const o = NT.filter(z => z[0] !== a || z[1] !== b)[hsh(a + "x" + b) % (NT.length - 1)], M = o[0] * o[1], g = Math.round(Math.sqrt(M)); add("use", "Another one", "Multiply under one root.", { dur:200, ask:askV(`What is ${HX(`√{${o[0]}} × √{${o[1]}}`)}?`, g, `${HX(`√{${M}} = ${g}`)}.`, [[M, `That is ${o[0]} × ${o[1]}. Now take its root.`], [M / 2, `${o[0]} × ${o[1]} = ${M}, and its root isn’t half of it.`]]) });
    if(set.what) add("wh", "Which of these is whole?", "Look for a square number.", { dur:200, ask:askD("Which one is a whole number?", (z => [[HX(`√{${z}} × √{${4 * z}}`), Yes(`${z} × ${4 * z} = ${4 * z * z}, and ${HX(`√{${4 * z * z}} = ${2 * z}`)}.`)], [HX(`√{${z}} × √{${2 * z}}`), `${z} × ${2 * z} = ${2 * z * z}, and that isn’t a square number.`], [HX(`√{${z}} × √{${3 * z}}`), `${z} × ${3 * z} = ${3 * z * z}, and that isn’t a square number.`]])(a === 5 ? 7 : 5)) });
    if(set.tem) add("bad", "A tempting answer", "The rule is only for ×.", { dur:200, ask:askD(`${WHO[hsh(a + "" + b) % 6]} writes ${EQs(`√{${a}} + √{${b}}`, `√{${a + b}}`)}. What went wrong?`, [["You can’t join roots that are added", `That’s right: the first is about ${(ca + cb).toFixed(2)}, and the second is ${rtW(a + b, 2) ? Math.sqrt(a + b) : `about ${Math.sqrt(a + b).toFixed(2)}`}.`], [`${a} + ${b} isn’t ${a + b}`, "It is. Look at what is done to the roots."], ["Nothing", `${HX(`√{${a}} + √{${b}}`)} is about ${(ca + cb).toFixed(2)}, and ${HX(`√{${a + b}}`)} is ${rtW(a + b, 2) ? Math.sqrt(a + b) : `about ${Math.sqrt(a + b).toFixed(2)}`}.`]]) });
  }

  /* ---------------- 4: where does the root stop? ---------------- */
  function steps4(add, q, R, set){ ({ bw:bwStep, od:odStep, tg:tgStep })[q.k](add, q, R, set); }
  const ex = (E, o) => Object.assign({ m:"ex", E }, o || {});
  /* could this part be worked out now without changing the answer? (2 × 3 in √16 + 2 × 3 could: it isn't first, but it isn't wrong) */
  function sameX(E, id){ const v = exV(E), g = L => { for(let i = 0; i < L.length; i++){ if(L[i].id === id && L[i].t === "o") return [...L.slice(0, i - 1), xB([L[i - 1], L[i], L[i + 1]]), ...L.slice(i + 2)]; if(L[i].x){ const r = g(L[i].x); if(r) return L.map((z, j) => j === i ? Object.assign({}, z, { x:r }) : z); } } return null; }, F = g(E); return !F || Math.abs(exV(F) - v) < 1e-9; }
  function safeX(E, id){ for(let i = 0; i < E.length; i++){ const z = E[i]; if(z.id === id){ if(z.t !== "o") return true; const l = E[i - 1], n = E[i + 1], p = E[i - 2], x = E[i + 2]; if(l.t !== "n" || n.t !== "n") return false; if(/[×÷]/.test(z.v)) return !(p && /[×÷]/.test(p.v)); return !p && !(x && /[×÷]/.test(x.v)); } if(z.x){ const r = safeX(z.x, id); if(r != null) return r; } } return null; }
  /* why a part doesn't come first. g: the one that does (from exNext), w: the id of the one that was chosen */
  function whyOrd(E, g, w){ const x = findX(E, w), y = findX(E, g.at[0]), h = g.host && findX(E, g.host), out = h && !(h.x && findX(h.x, w)); if(out) return h.t === "b" ? "Do what is in the brackets first." : "The bar works like brackets. Work out what is under it first."; if(y.t !== "o" && x.t === "o") return `${x.v === "+" || x.v === "−" ? "+ and −" : "× and ÷"} come after powers and roots.`; if(/[×÷]/.test(y.v) && /[+−]/.test(x.v)) return "× and ÷ come before + and −."; return "Work from left to right."; }
  function bwStep(add, q, R, set){
    const { a, b, o } = q, { A, B, va, vb, u, ra, sb } = R, L0 = exT(A), S0 = exT(B), Y = W3("no", "yes"), pic = o === "+" ? { v:u, sp:[a, b] } : { v:u }, D1 = rowsX(A), D2 = rowsX(B), rm = { rm:1, mw:exLay(A).w }, p1 = { pic:Object.assign({ el:"?" }, pic) }, p1b = { pic }, p2 = o === "+" && b < 60 ? { pic:{ v:a, pl:b } } : { pic:{ v:a } };
    add("call", "Say what you think", "Look at where the bar ends.", { st0:ex(A, rm), dur:500, ask:{ q:`Is ${HX(L0)} the same as ${HX(S0)}?`, opts:[["b", "Yes"], ["a", "No"]], ok:"a", hold:true, keep:true, why:{} } });
    add("l1", "The long bar", "What is under it?", { st0:ex(A, rm), dur:200, ask:Object.assign(askD(`In ${HX(L0)} the bar goes over ${a} ${o} ${b}. What do you do first?`, [[`${a} ${o} ${b}`, Yes(`the bar works like brackets, so ${a} ${o} ${b} = ${u} comes first.`)], [HX(`√{${a}}`), `The bar goes over ${a} <b>and</b> ${b}. Work out what is under it first.`], sb ? [`${HX(`√{${a}}`)} and ${HX(`√{${b}}`)}`, `The bar goes over ${a} <b>and</b> ${b}. Work out what is under it first.`] : null]), { ms:1100 }), stV:v => v === "a" ? ex(D1[1].E, Object.assign({}, rm, p1)) : ex(A, rm), fin:() => ex(D1[1].E, Object.assign({}, rm, p1)), w:[LINE(HX(`${L0} = ${exT(D1[1].E)}`), { gate:"l1" })] });
    add("l2", "Now take the root", `The edge of a square of ${u}.`, { st0:ex(D1[1].E, Object.assign({}, rm, p1)), dur:200, ask:Object.assign(askV(`So what is ${HX(L0)}?`, va, `${sqW(va)}.`, [[sb ? opF(ra, o, sb) : NaN, `That takes each root by itself. Work out what is under the bar first.`], [u, "Now take its root."], [u / 2, `Half of ${u} isn’t its root.`]]), { ms:900 }), stV:v => v === "a" ? ex(D1[2].E, Object.assign({}, rm, p1b)) : ex(D1[1].E, Object.assign({}, rm, p1)), fin:() => ex(D1[2].E, Object.assign({}, rm, p1b)), w:[LINE(HX(`= ${va}`), { gate:"l2" })] });
    add("s1", "The short bar", `It stops after the ${a}.`, { st0:ex(B, Object.assign({}, rm, p2)), dur:900, ask:Object.assign(askV(`In ${HX(S0)} the bar stops after the ${a}. What is it worth?`, vb, `${HX(`√{${a}} = ${ra}`)}, and ${ra} ${o} ${b} = ${vs(vb)}.`, [[va, `That is with the long bar. Here only the ${a} is under it.`], [sb ? opF(ra, o, sb) : NaN, `The ${b} isn’t under a bar, so it stays as it is.`], [opF(a, o, b), `The ${a} is under the bar, so take its root first.`]]), { ms:1100 }), stV:v => v === "a" ? ex(D2[D2.length - 1].E, Object.assign({}, rm, p2)) : ex(B, Object.assign({}, rm, p2)), fin:() => ex(D2[D2.length - 1].E, Object.assign({}, rm, p2)), w:[LINE(HX(`${S0} = ${ra} ${o} ${b} = ${vs(vb)}`), { gate:"s1" })] });
    if(sb && o === "+") add("tw", "And two short bars?", "Take each root, then add.", { st0:ex(rowE(`√{${a}} + √{${b}}`), rm), dur:900, ask:askV(`What is ${HX(`√{${a}} + √{${b}}`)}?`, ra + sb, `${ra} + ${sb} = ${ra + sb}. That is different again.`, [[va, "That is with one long bar."], [vb, `Here the ${b} is under a bar as well.`]]), w:[LINE(HX(`√{${a}} + √{${b}} = ${ra} + ${sb} = ${ra + sb}`), { gate:"tw" })] });
    add("ru", "What does the bar do?", "Say it in your own words first.", { st0:ex(A, rm), dur:700, back:BA("call", Y), ask:askD("What does the bar tell you?", [["Do everything under it first, like brackets", Yes("then take the root of the answer.")], ["Take the root of each number under it", o === "+" ? "Test it: that gives a different answer." : `That works for × and ÷, but not for + and −. It is safer to do what is under the bar first.`], ["Nothing: it is only a line", "It shows what the root belongs to. Move its end, and the answer changes."]]), w:[SENT("The bar works like brackets.", { gate:"ru", ans:true })] });
    if(set.what){ const op1 = { "+":"add", "×":"mul", "÷":"div" }[o]; add("wh", "On the calculator", "Watch where the bar goes.", { dur:200, ask:askD(`${o === "÷" ? "" : `${keyRow(["sqrt", ...keysOf(a), op1, ...keysOf(b), "eq"])}${keyRow(["sqrt", ...keysOf(a), "right", op1, ...keysOf(b), "eq"])}`}What does ▶ do after √ and ${a}?`, [["It ends the bar", Yes(`what you type next isn’t under the root. Without it you get ${HX(L0)}.`)], ["It works out the answer", "The = key does that."], ["It deletes the root", `The root stays. ▶ moves on, past the end of the bar.`]]) }); }
    if(set.tem && sb && o === "+") add("bad", "A tempting answer", "Test it.", { dur:200, ask:askD(`${WHO[hsh(a + "" + b) % 6]} writes ${EQs(L0, `${ra} + ${sb}`, ra + sb)}. What went wrong?`, [["The root was taken before the adding", `That’s right: ${a} + ${b} = ${u} comes first, and ${HX(`√{${u}} = ${va}`)}.`], [`${HX(`√{${b}}`)} isn’t ${sb}`, "It is. Look at what is under the bar."], ["Nothing", `Test it: ${sqW(ra + sb)}, not ${u}.`]]) });
  }
  /* wrong ways to work out a row: from left to right, and with each root split over + and − */
  const ltr = E => { let v = atomL(E[0]); for(let i = 1; i < E.length; i += 2) v = opF(v, E[i].v, atomL(E[i + 1])); return v; }, atomL = z => z.t === "n" ? z.v : z.t === "p" ? pwV(z.v, z.e) : z.t === "r" ? rtV(ltr(z.x), z.k) : z.e ? pwV(ltr(z.x), z.e) : ltr(z.x);
  const spl = E => exV(E.map(z => z.t === "r" && z.x.length > 1 && z.x.filter((y, i) => i % 2).every(y => /[+−]/.test(y.v)) ? xN(n9(z.x.filter((y, i) => i % 2 === 0).map(y => rtV(atomV(y), z.k)).reduce((s, y, i) => i ? opF(s, z.x[2 * i - 1].v, y) : y))) : z.x ? Object.assign({}, z, { x:[xN(spl(z.x))] }) : z));
  function odStep(add, q, R, set){
    const { L, v } = R, E0 = L[0].E, T0 = exT(E0), n = L.length - 1, rm = { mw:exLay(E0).w }, who = WHO[hsh(q.s) % 6]; let asked = 0;
    L.slice(0, n).forEach((z, i) => {
      const E = z.E, N = z.N, nx = L[i + 1].E, ops = opsX(E).filter(id => !N.at.includes(id) && !safeX(E, id) && !sameX(E, id)), last = i === n - 1, st0 = ex(E, rm), sN = ex(nx, last ? Object.assign({ cap:`${T0} = ${exT(nx)}` }, rm) : rm), done = N.at.map(id => `${exT0(E, id)} = ${exT([findRes(nx, id)])}`), id = "s" + (i + 1), rowT = `${i ? "= " : `${T0} = `}${exT(nx)}`, W = [LINE(HX(rowT), Object.assign({ gate:id }, last ? { ans:true } : {}))];
      const right = N.at.map(k => HX(opW(E, k))).join(" and "), bads = ops.map(k => [HX(opW(E, k)), whyOrd(E, N, k)]).filter(y => y[0] !== right); const h = N.host && findX(E, N.host), two = h && h.t === "r" && h.x.length === 3 && /[+−]/.test(h.x[1].v) && h.x[0].t === "n" && h.x[2].t === "n" && rtW(h.x[0].v, h.k) && rtW(h.x[2].v, h.k) ? [`${HX(rtS(h.x[0].v, h.k))} and ${HX(rtS(h.x[2].v, h.k))}`, `You can’t split a root over ${h.x[1].v}. Work out what is under the bar first.`] : null, sameK = ops.length === 0 && !two;
      if(!last && !sameK && asked < 3){ asked++; const O = [[right, Yes(`${N.host ? h.t === "b" ? "the brackets come first. " : "the bar works like brackets. " : N.d === "u" ? "powers and roots come before the rest. " : /[×÷]/.test(findX(E, N.at[0]).v) && bads.length ? "× and ÷ come before + and −. " : ""}${done.map(y => HX(y)).join(", ")}.`)]]; if(two) O.push(two); bads.forEach(y => O.push(y)); add(id, i ? "What comes next?" : "What comes first?", i ? "Look at the new row." : "Look for brackets, and for the bar.", { st0, dur:i ? 200 : 500, ask:Object.assign(askD(`${i ? "What comes next" : "What do you work out first"} in ${HX(exT(E))}?`, O), { ms:1200 }), stV:x => x === "a" ? sN : st0, fin:() => sN, w:W }); }
      else if(!last) add(id, "Then this part", "One step at a time.", { st0:sN, dur:1100, say:`${done.map(y => HX(y)).join(", and ")}.`, w:[LINE(HX(rowT))] });
      else { const B = [ltr(E0), spl(E0), i ? exV(E) + 1 : NaN].map(n9).filter(x => isInt(x) && x >= 0 && x !== v), Z = []; [[ltr(E0), "That works from left to right. Look at the order again."], [spl(E0), "That splits the root. Work out what is under the bar first."], [n9(v + (v > 9 ? 10 : 2)), `Check the last step: ${plainX(exT(E))}.`], [Math.max(0, v - 1), `Check the last step: ${plainX(exT(E))}.`]].forEach(y => { if(isFinite(y[0]) && isInt(n9(y[0])) && y[0] >= 0) Z.push([n9(y[0]), y[1]]); }); add(id, "The last step", "Then look back at the whole row.", { st0, dur:200, ask:Object.assign(askV(`So what is ${HX(T0)}?`, v, `${done.map(y => HX(y)).join(", ")}.`, Z), { ms:1000 }), stV:x => x === "a" ? sN : st0, fin:() => sN, w:W }); }
    });
    if(set.what) (p => p && add("wh", "What if the bar were shorter?", "Move its end.", { st0:ex(rowE(p[0]), rm), dur:900, ask:askV(`What is ${HX(p[0])}?`, p[1], `now only the ${p[2]} is under the bar.`, [[v, "That is with the bar as it was. Now it is shorter."], [p[1] + 1, "Check each step again."], [Math.max(0, p[1] - 2), "Check each step again."]]) }))(shorter(q.s, v));
    if(set.tem) add("bad", "A tempting answer", "What was the first step?", { st0:ex(E0, rm), dur:700, ask:(x => askD(`${who} says that ${HX(T0)} is ${vs(x[0])}. What went wrong?`, [[x[1], `That’s right: the answer is ${v}.`], [x[2], x[3]], ["Nothing", `Look at the working: the answer is ${v}.`]]))(tempt(E0, v)) });
  }
  const plainX = s => s.replace(/√\{([^}]*)\}/g, "√$1").replace(/∛\{([^}]*)\}/g, "∛$1"), exT0 = (E, id) => opW(E, id), findRv = (E, id) => { for(const z of E){ if(z.rv && z.rv.id === id) return z.rv; if(z.x){ const r = findRv(z.x, id); if(r) return r; } } return null; }, findRes = (E, id) => findX(E, "v" + id) || findRv(E, "v" + id);
  function tempt(E, v){ const a = n9(ltr(E)), b = n9(spl(E)), h = E.find(z => z.t === "r" && z.x.length > 1); if(b !== v && isFinite(b) && isInt(b) && b >= 0) return [b, "The root was split into two roots", h ? "It worked out the bar first" : "The order was right", "If the part under the bar came first, the answer would be right."]; if(a !== v && isFinite(a) && a >= 0 && isInt(a)) return [a, "It was worked out from left to right", "The powers and roots came first", "They did, but then × and ÷ come before + and −."]; const by = f => { const y = E2 => E2.map(z => f(z) || (z.x ? Object.assign({}, z, { x:y(z.x) }) : z)), x = exV(y(E)); return x !== v && isInt(x) && x >= 0 ? x : null; }, k = JSON.stringify(E).includes('"k":3') ? 3 : 2, h2 = by(z => z.t === "r" && xN(isInt(n9(exV(z.x) / z.k)) ? n9(exV(z.x) / z.k) : NaN)), n2 = by(z => z.t === "r" && xN(exV(z.x))), d2 = by(z => z.t === "p" ? xN(z.v * z.e) : z.t === "b" && z.e && xN(exV(z.x) * z.e)), od = ["The order was wrong", "The order was right. Look at the powers and roots."]; if(h2 != null) return [h2, k === 3 ? "It was divided by 3, instead of taking the cube root" : "It was halved, instead of taking the root", ...od]; if(d2 != null) return [d2, "The base was multiplied by the index", ...od]; if(n2 != null) return [n2, "Nobody took the root", ...od]; return [v + 1, "One of the steps is wrong by 1", ...od]; }
  /* the same row with a bar that stops earlier, when it still comes out whole */
  function shorter(s, v){ const m = /√\{(\d+) ([+−×]) (\d+)\}/.exec(s); if(!m || !rtW(+m[1], 2)) return null; const t = s.replace(m[0], `√{${m[1]}} ${m[2]} ${m[3]}`); if(!okRow(t)) return null; const x = exV(rowE(t)); return x === v ? null : [t, x, m[1]]; }
  function tgStep(add, q, R, set){
    const { N, O, t } = q, { X, V } = R, T = V[t - 1], W0 = X.map(exT), od = [t].concat([1, 2, 3].filter(e => e !== t)), CW = W3(...od.map(e => HX(W0[e - 1]))), rm = { mw:exLay(X[0]).w }, un = e => exT(X[e - 1][0].x), plainR = `${N[0]} ${O[0]} ${N[1]} ${O[1]} ${N[2]}`, D = e => rowsX(X[e - 1]);
    add("call", "Say what you think", `The numbers and signs stay the same.`, { st0:ex(X[0], Object.assign({ cap:`make ${T}` }, rm)), dur:500, ask:callQ(`How far should the bar go, so that this makes <b>${T}</b>?`, od.map(e => HX(W0[e - 1]))) });
    [1, 2, 3].forEach((e, i) => { const L = D(e), end = L[L.length - 1].E, ot = [0, 1, 2].filter(j => j !== i).map(j => V[j]), all = L.slice(1).map((z, j) => `${j ? "= " : `${W0[i]} = `}${exT(z.E)}`); add("t" + e, e === 1 ? `Over the ${N[0]} only` : e === 2 ? `Over ${un(2)}` : "Over all of it", e === 1 ? "Take its root, then the rest." : "Work out what is under the bar first.", { st0:ex(X[i], rm), dur:900, ask:Object.assign(askV(`What is ${HX(W0[i])}?`, V[i], `${L.slice(1, -1).map(z => HX(exT(z.E))).join(", then ")}${L.length > 2 ? ", then " : ""}${vs(V[i])}.`, [[ot[0], `That is with the bar ${ot[0] === V[0] ? `over the ${N[0]} only` : ot[0] === V[1] ? `over ${un(2)}` : "over all of it"}.`], [ot[1], `That is with the bar ${ot[1] === V[0] ? `over the ${N[0]} only` : ot[1] === V[1] ? `over ${un(2)}` : "over all of it"}.`]]), { ms:1100 }), stV:v => v === "a" ? ex(end, Object.assign({ cap:`${W0[i]} = ${vs(V[i])}` }, rm)) : ex(X[i], rm), fin:() => ex(end, Object.assign({ cap:`${W0[i]} = ${vs(V[i])}` }, rm)), w:all.map((h, j) => LINE(HX(h), j === all.length - 1 && e === t ? { gate:"t" + e, ans:true } : { gate:"t" + e })) }); });
    add("an", "So how far does it go?", `To make ${T}.`, { st0:ex(X[t - 1], Object.assign({ cap:`= ${T}` }, rm)), dur:900, say:() => `The bar goes over ${t === 1 ? `the ${N[0]} only` : t === 3 ? "all three numbers" : un(2)}: ${HX(`${W0[t - 1]} = ${T}`)}.${vdt("call", CW, "a")}` });
    if(set.what){ const E = rowE(`${N[0]} ${O[0]} ${N[1]} ${O[1]} √{${N[2]}}`), ok = rtW(N[2], 2), v = exV(E); if(ok && isInt(v) && v >= 0) add("wh", "What if the root starts later?", `Only over the ${N[2]}.`, { st0:ex(E, rm), dur:900, ask:askV(`What is ${HX(exT(E))}?`, v, `${rowsX(E).slice(1).map(z => HX(exT(z.E))).join(", then ")}.`, [[V[0], `That is with the root over the ${N[0]}.`], [V[2], "That is with the bar over all of it."]]) }); else add("wh", "Which is the smallest?", "Think about what the root does to a large number.", { dur:200, ask:askD("Why can one long bar make such a small answer?", [["The root is taken after everything is put together", Yes("the root of one large number is much smaller than the number.")], ["The bar takes some numbers away", "Nothing is taken away. Every number is still there."], ["It uses fewer operations", "It has the same operations, and the same root."]]) }); }
    if(set.tem) add("bad", "A tempting answer", "What does a short bar leave out?", { st0:ex(X[0], rm), dur:700, ask:askD(`${WHO[hsh(W0[0]) % 6]} reads ${HX(W0[0])} as “the root of ${plainR}”. What went wrong?`, [[`The bar stops after the ${N[0]}`, `That’s right: only the ${N[0]} is under it.`], ["Nothing", `Only the ${N[0]} is under the bar.`], ["The root should be done last", "Roots come before + − × ÷. The bar shows what the root belongs to."]]) });
  }
  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const q = S.q, R = S.R, k = q.k; if(q.tab === 1) return k === "hu" ? q.m === 2 ? { m:"cg", a:q.n, b:10, ln:1 } : { m:"rs", b:10, n:3, a:R.c } : pk(k === "cb" || q.m === 3 ? "c" : "t", q.N, null, {}); if(q.tab === 2) return k === "cu" ? { m:"cb", e:R.n, mx:R.n + 1, sl:nS(R.n) } : tt(R); if(q.tab === 3) return k === "cs" ? cg(q.a, q.b, { w:`${q.a} × ${q.b}` }) : k === "rp" ? cg(q.a, q.b, { ln:1 }) : k === "bg" ? cg(1, R.r, { w:"?" }) : k === "ad" ? { m:"ab", a:q.a, b:q.b, p:0 } : pk("t", R.P, [q.a, q.b], { mx:Math.max(q.a, q.b) }); return ex(k === "od" ? R.L[0].E : k === "bw" ? R.A : R.X[0], k === "tg" ? { cap:`make ${R.V[q.t - 1]}` } : {}); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { pk:pkS, tt:ttS, cb:cbS, cg:cgS, ab:abS, ex:exS, rs:rsS };
  const same = (A, B) => A.m === B.m && (A.m !== "pk" || A.N === B.N && A.w === B.w) && (A.m !== "cg" || A.a === B.a && A.b === B.b) && (A.m !== "tt" || A.n === B.n);
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function sceneRaw(k){
    G.tt = null; G.ex = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands: the ring on the diagonal, the corner of the square, the end of the bar ---------------- */
  function hnd(){ const s = ST[S.step]; if(!s || !atRest() || S.run) return null; if(s.id === "mk" && s.hands && S.votes.mk == null && G.tt && G.tt.v != null) return { w:"mk", x:G.tt.F.X(G.tt.v), y:G.tt.F.Y(G.tt.v) }; if(isS(S.step, "live") && liveOn()){ const L = needLive(); if(S.set.tab === 2 && L.m === "s" && G.tt) return { w:"sq", x:G.tt.F.X(L.x), y:G.tt.F.Y(L.x) }; if(S.set.tab === 4 && G.ex) return { w:"bar", x:G.ex.x, y:G.ex.y }; } return null; }
  const nearH = p => { const h = hnd(); if(!h) return null; const r = Math.max(30, G.u * 1.9); if(dist(p, [h.x, h.y]) < r) return h; if(h.w !== "bar" && G.tt){ const F = G.tt.F; if(p[0] > F.x0 && p[1] > F.y0 && p[0] < F.x0 + F.S && p[1] < F.y0 + F.S) return Object.assign(h, { jump:1 }); } return null; };
  const moved = () => { REST.clear(); topSig = ""; };
  function handDown(p){ const h = nearH(p); if(!h) return false; S.lm = null; S.drag = { w:h.w, off:h.jump ? [0, 0] : [h.x - p[0], h.y - p[1]] }; if(h.jump) handMove(p); return true; }
  function handMove(p){
    const d = S.drag; if(!d) return; const q = [p[0] + d.off[0], p[1] + d.off[1]]; if(d.w === "bar"){ if(!G.ex) return; const L = needLive(), F = G.ex.F, g = F.L.G, X = ["n0", "n1", "n2"].map(i => F.x0 + (g[i].x + g[i].w) * F.fs); let e = 1; if(q[0] > (X[0] + X[1]) / 2) e = 2; if(q[0] > (X[1] + X[2]) / 2) e = 3; if(e !== L.e){ const A = liveSt(L); L.e = e; glide(A, liveSt(L), 260); } return; }
    if(!G.tt) return; const F = G.tt.F, v = n9(Math.round(F.V(q) * 10) / 10); if(d.w === "mk"){ const f = fdOf("mk"), x = clamp(v, .5, S.R.ch - .2); if(x !== f.v){ f.v = x; moved(); } } else { const L = needLive(), x = clamp(v, .5, topX()); if(x !== L.x){ L.x = x; moved(); } }
  }
  function handUp(){} function handOver(p){ return nearH(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const k = q.k, V = q.N && !q.O ? nS(q.N) : ""; if(q.tab === 1) return k === "sq" ? `${V} tiles make a square. ${sQ("How long is its edge?")}` : k === "cb" ? `${V} small cubes make a large cube. ${sQ("How long is its edge?")}` : k === "nx" ? `${V} ${WD[q.m][1]}. ${sQ(`Can they make a ${WD[q.m][0]}?`)}` : k === "bt" ? `${V} tiles, and ${V} small cubes. ${sQ("Can they make a square? A cube?")}` : `${HX(rtS(R.N, q.m))}. ${sQ("How can you find it without a calculator?")}`;
    if(q.tab === 2) return k === "ch" || k === "hf" ? `A square has an area of ${V}. ${sQ("How long is its side?")}` : k === "rv" ? `Between ${q.n} and ${q.n + 1}. ${sQ("Which whole numbers have a square root there?")}` : `${HX(rtS(q.N, R.m))}. ${sQ("What is it, to one decimal place?")}`;
    if(q.tab === 3) return k === "cs" ? `${HX(`(${q.a} × ${q.b})^2`)}. ${sQ("What happens when you square a product?")}` : k === "rp" ? `${HX(`√{${q.a * q.a} × ${q.b * q.b}}`)}. ${sQ("How can you find the root of a product?")}` : k === "bg" ? `${HX(`√{${q.N}}`)}. ${sQ("How can you find it without a calculator?")}` : k === "ad" ? `${HX(`√{${q.a * q.a}} + √{${q.b * q.b}}`)} and ${HX(`√{${q.a * q.a} + ${q.b * q.b}}`)}. ${sQ("Are they the same?")}` : `${HX(`√{${q.a}} × √{${q.b}}`)}. ${sQ("Could it be a whole number?")}`;
    return k === "bw" ? `${HX(exT(R.A))} and ${HX(exT(R.B))}. ${sQ("Are they the same?")}` : k === "od" ? `${HX(exT(R.L[0].E))}. ${sQ("What comes first?")}` : `<span class="nw eqn">${q.N[0]} ${q.O[0]} ${q.N[1]} ${q.O[1]} ${q.N[2]}</span>. ${sQ(`How far should the bar go, to make ${R.V[q.t - 1]}?`)}`;
  }
  function cardParts(){
    const q = S.q, R = S.R, k = q.k, T = { sq:["From tiles to a square", "How many tiles go along one edge?"], cb:["From small cubes to a large one", "It has layers, as well as rows and columns."], nx:[q.m === 3 ? "Can they make a cube?" : "Can they make a square?", "Make the largest one you can. What is left over?"], bt:["Flat, or stacked up?", "The same number of pieces, two ways."], hu:["Think in larger blocks", "What is a hundred, or a thousand, made of?"],
      ch:["A square on the times table chart", "Every number on the chart is the area of a rectangle."], hf:["Is it more than halfway?", "Test a number by squaring it."], es:["Closer and closer", "Estimate it, then test it."], cu:["Closer and closer, with a cube", "Estimate it, then test it."], rv:["Work backwards", "Think about the tiles round a square."],
      cs:["Cut the edges", "How many blocks? How many tiles in each?"], rp:["Blocks of tiles", "Put the blocks in a square."], bg:["A large square number", "Split it into numbers that are easier."], ad:["Two squares, or one?", "Think about the tiles."], nt:["Two roots that aren’t whole", "What happens when they are multiplied?"],
      bw:["Two places for the bar to stop", "What is under it each time?"], od:["One step at a time", "Look for what is under the bar."], tg:["Move the end of the bar", "The numbers and signs stay the same."] }[k];
    const h = qLine(q, R), m = h.match(/^(.*?)(\.?) (<b class="stQ">.*<\/b>)$/), big = /^<span class="nw eqn">/.test(m[1]) && m[1].replace(/<[^>]+>/g, "").length < 30; return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigE">${m[1]}</div><div class="prb">${m[3]}</div>` : `<div class="prb">${h}</div>`, fig:q.tab === 4 ? "" : cardFig(440, q.tab === 2 && k !== "cu" ? 222 : 175, 10.5), note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const topX = () => G.wide ? 12 : 10, OPS = ["+", "−", "×", "÷"];
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab; if(t === 1){ const c = q.k === "cb" || q.m === 3, N = q.k === "hu" ? 90 : clamp(q.N, 1, 150); return { w:c ? "c" : "t", N, e:Math.max(1, flR(N, c ? 3 : 2)), ch:null }; }
    if(t === 2) return { m:q.k === "cu" ? "c" : "s", x:q.k === "rv" ? Math.min(topX(), n9(q.n + .5)) : n9(Math.round(Math.min(q.k === "cu" ? 7 : topX(), R.v) * 10) / 10), ch:null };
    if(t === 3) return q.k === "ad" ? { o:"+", a:q.a, b:q.b, p:0, ch:null } : { o:"×", a:q.k === "bg" ? 2 : clamp(q.a, 1, 6), b:q.k === "bg" ? 9 : clamp(q.b, 1, 9), p:0, ch:null };
    const N = q.k === "tg" ? q.N.slice() : q.k === "bw" ? [q.a, q.b, 5] : [9, 16, 4], O = q.k === "tg" ? q.O.slice() : q.k === "bw" ? [q.o, "+"] : ["+", "×"]; return { N, O, e:2, k:2, i:0, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const lvV = L => exV(barE(L.N, L.O, L.e, L.k)), undV = L => exV(barE(L.N, L.O, L.e, L.k)[0].x), okV = L => undV(L) >= 0 && isFinite(lvV(L)), about2 = v => isInt(n9(v)) ? nS(n9(v)) : vs(+v.toFixed(2));
  function liveSt(L){
    const t = S.set.tab; if(t === 1){ const m = L.w === "c" ? 3 : 2, e = L.e, us = pwV(e, m); return pk(L.w, L.N, m === 3 ? [e, e, e] : [e, e], Object.assign({ mx:e + 1, lo:1, lab:nS(e) }, us > L.N ? { gh:e } : {})); }
    if(t === 2){ if(L.m === "c") return { m:"cb", e:L.x, mx:Math.max(3, Math.ceil(L.x + 1e-9)), sl:nS(L.x), gh:Math.ceil(L.x - 1e-9) }; const n = Math.floor(L.x + 1e-9), a = n9(L.x * L.x); return { m:"tt", n:G.wide ? 12 : 10, dg:1, ru:1, sq:L.x, al:`area ${nS(a)}`, sl:nS(L.x), mk:L.x, hd:true, gh:isInt(L.x) ? null : n ? [n, n + 1] : [1] }; }
    if(t === 3) return L.o === "×" ? L.p === 2 ? cg(L.a, L.b, { w:nS(L.a * L.b) }) : cg(L.a, L.b, { ct:1, g:L.p ? 0 : .4, w:`${L.a} × ${L.b}`, k:L.p ? null : nS(L.b) }) : { m:"ab", a:L.a, b:L.b, p:L.p };
    const E = barE(L.N, L.O, L.e, L.k), u = undV(L), W = Math.max(...[1, 2, 3].map(e => exLay(barE(L.N, L.O, e, L.k)).w)), pic = L.k === 2 && isInt(u) && u > 0 && u <= 400 ? { v:u, sp:L.e === 2 && L.O[0] === "+" ? [L.N[0], L.N[1]] : null } : null; return ex(E, { bar:"R", mw:W, rm:1, pic, cap:null });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `${L.N} ${WD[L.w === "c" ? 3 : 2][1]}. ${sQ(`Do they make a ${WD[L.w === "c" ? 3 : 2][0]}?`)}` : t === 2 ? `${L.m === "c" ? "An edge" : "A side"} of ${nS(L.x)}. ${sQ(L.m === "c" ? "How many small cubes is that?" : "What is the area?")}` : t === 3 ? L.o === "×" ? `${HX(`(${L.a} × ${L.b})^2`)}. ${sQ("How many blocks, and how many tiles in each?")}` : `${HX(`√{${L.a * L.a}} + √{${L.b * L.b}}`)}. ${sQ("Is it the root of all the tiles together?")}` : `Drag the end of the bar. ${sQ("What is it worth now?")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const m = L.w === "c" ? 3 : 2, [sq, tl] = WD[m], u = pwV(L.e, m), d = L.N - u, n = flR(L.N, m), wh = rtW(L.N, m); h = `${seg2("w", [["t", "Tiles"], ["c", "Small cubes"]], L.w)}${stepr("N", m === 3 ? "How many" : "How many", nS(L.N), L.N <= 1, L.N >= 150)}${stepr("N10", "Ten at a time", "±10", L.N <= 10, L.N >= 141)}${stepr("e", "Edge", nS(L.e), L.e <= 1, L.e >= (m === 3 ? 5 : 12))}${vsay(d === 0 ? `${pwW(L.e, m)}, with none left over.` : d > 0 ? `${pwW(L.e, m)}, and ${d} left over.` : `${pwW(L.e, m)}: ${-d} more ${-d === 1 ? "is" : "are"} needed.`, "ask")}${vsay(wh ? `${HX(`${rtS(L.N, m)} = ${n}`)}` : `${HX(rtS(L.N, m))} is between ${n} and ${n + 1}.`, wh ? "good" : "")}`; }
    else if(t === 2){ const m = L.m === "c" ? 3 : 2, a = n9(pwV2(L.x, m)), n = Math.floor(L.x + 1e-9), mx = m === 3 ? 10 : topX(); h = `${seg2("m", [["s", "Square"], ["c", "Cube"]], L.m)}${stepr("x", m === 3 ? "Edge" : "Side", nS(L.x), L.x <= .5, L.x >= mx)}${G.wide ? stepr("x1", "One at a time", "±1", L.x <= 1.4, L.x > mx - 1) : ""}${vsay(`${m === 3 ? "Small cubes" : "Area"}: ${HX(`${L.x}^${m} = ${a}`)}`, "ask")}${vsay(isInt(L.x) ? HX(`${rtS(a, m)} = ${L.x}`) : m === 2 ? `More than ${n * n}, and less than ${(n + 1) * (n + 1)}.` : `More than ${n * n * n}, and less than ${nS((n + 1) ** 3)}.`, isInt(L.x) ? "good" : "")}`; }
    else if(t === 3){ const x = L.o === "×", s = x ? L.a * L.b : L.a + L.b, T = L.a * L.a + L.b * L.b; h = `${seg2("o", [["×", "Multiply"], ["+", "Add"]], L.o)}${stepr("a", x ? "Blocks along" : "First edge", nS(L.a), L.a <= 1, L.a >= (x ? 6 : 9))}${stepr("b", x ? "Edge of a block" : "Second edge", nS(L.b), L.b <= 1, L.b >= 9 || x && L.a * (L.b + 1) > 40)}${x ? seg2("p", [[0, "Apart"], [1, "Joined"], [2, "Not cut"]], L.p) : seg2("p", [[0, "Two squares"], [1, "In a frame"], [2, "One square"]], L.p)}${x ? vsay(HX(`(${L.a} × ${L.b})^2 = ${L.a * L.a} × ${L.b * L.b}`), "ask") + vsay(HX(`√{${nS(s * s)}} = ${s}`), "good") : vsay(`${HX(`√{${L.a * L.a}} + √{${L.b * L.b}} = ${s}`)}`, "ask") + vsay(`${HX(`√{${T}}`)} is ${rtW(T, 2) ? Math.sqrt(T) : `between ${flR(T, 2)} and ${flR(T, 2) + 1}`}.`, "")}`; }
    else { const E = barE(L.N, L.O, L.e, L.k), ok = okV(L), u = ok ? undV(L) : 0, v = ok ? lvV(L) : 0, wh = ok && isInt(n9(v)); h = `${seg2("k", [[2, "Square root"], [3, "Cube root"]], L.k)}${seg2("e", [[1, "over 1"], [2, "over 2"], [3, "over all 3"]], L.e)}<div class="rnd">${[0, 1, 2].map(i => stepr("n" + i, ["First", "Second", "Third"][i], nS(L.N[i]), L.N[i] <= 1, L.N[i] >= 144)).join("")}<div class="opR"><span>Signs</span>${[0, 1].map(i => `<button type="button" class="ovChip opB" data-act="o${i}" data-v="1" aria-label="Change the ${i ? "second" : "first"} sign">${L.O[i]}</button>`).join("")}</div></div>${ok ? `${vsay(`Under the bar: ${nS(u)}`, "ask")}${vsay(wh ? HX(`${exT(E)} = ${n9(v)}`) : `${HX(exT(E))} ≈ ${about2(v)}`, wh ? "good" : "")}` : vsay("There is a negative number under the bar. Change something.", "")}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do */
  const CH = {
    1:[() => { const [a, b] = pick([[20, 30], [30, 45], [55, 70], [70, 90], [105, 130], [125, 148]]); return { h:`Find a number of <b>tiles</b> between ${a} and ${b} that makes a square.`, chk:L => L.w === "t" && L.N > a && L.N < b && rtW(L.N, 2) && L.e * L.e === L.N }; }, () => ({ h:"Find a number, more than 1, that makes a square <b>and</b> a cube. Show the cube.", chk:L => L.w === "c" && L.N === 64 && L.e === 4 }), () => { const r = rnd(1, 3); return { h:`Make a <b>cube</b> with exactly <b>${r}</b> left over.`, chk:L => L.w === "c" && L.N - pwV(L.e, 3) === r && L.e > 1 }; }, () => { const n = rnd(4, 9); return { h:`Find the <b>largest</b> number of tiles whose root is less than <b>${n}</b>.`, chk:L => L.w === "t" && L.N === n * n - 1 }; }, () => { const e = rnd(5, 9); return { h:`Make a square with an edge of <b>${e}</b> that needs just <b>one more</b> tile.`, chk:L => L.w === "t" && L.e === e && L.N === e * e - 1 }; }, () => ({ h:"Make a <b>cube</b> that uses more than 100 small cubes, with none left over.", chk:L => L.w === "c" && L.N === 125 && L.e === 5 })],
    2:[() => { const N = pick(nonS(10, 98)); return { h:`Get as close as you can to an <b>area of ${N}</b>.`, chk:L => L.m === "s" && L.x === n9(Math.round(Math.sqrt(N) * 10) / 10) }; }, () => { const N = pick([10, 20, 40, 50, 90, 100, 200, 300, 500]); return { h:`Get as close as you can to a <b>volume of ${N}</b>.`, chk:L => L.m === "c" && L.x === n9(Math.round(Math.cbrt(N) * 10) / 10) }; }, () => { const n = rnd(3, 9); return { h:`Find a side that isn’t a whole number, with an area just <b>under ${n * n}</b>.`, chk:L => L.m === "s" && L.x === n9(n - .1) }; }, () => { const n = rnd(2, 9); return { h:`Make a square with an area of <b>${n9((n + .5) ** 2)}</b>.`, chk:L => L.m === "s" && L.x === n + .5 }; }, () => ({ h:"Double the area of a <b>5 by 5</b> square, as closely as you can.", chk:L => L.m === "s" && L.x === 7.1 }), () => ({ h:"Find a side whose area is <b>less than the side</b>.", chk:L => L.m === "s" && L.x < 1 })],
    3:[() => { const s = pick([12, 18, 20, 24]); return { h:`Make <b>${s * s}</b> tiles from blocks that have more than one tile.`, chk:L => L.o === "×" && L.a * L.b === s && L.a > 1 && L.b > 1 }; }, () => { const b = pick([3, 4, 5, 6]); return { h:`Make a square from <b>9 blocks</b> of <b>${b * b}</b> tiles.`, chk:L => L.o === "×" && L.a === 3 && L.b === b }; }, () => ({ h:"Add two squares so that <b>all</b> the tiles make one whole square.", chk:L => L.o === "+" && rtW(L.a * L.a + L.b * L.b, 2) }), () => ({ h:"Make <b>36</b> tiles from blocks, with as many blocks as there are tiles in each… or as near as you can.", chk:L => L.o === "×" && L.a * L.b === 6 && Math.abs(L.a - L.b) === 1 }), () => { const n = pick([16, 24, 30, 40]); return { h:`Add two squares so that exactly <b>${n}</b> tiles are missing from the frame.`, chk:L => L.o === "+" && 2 * L.a * L.b === n }; }, () => ({ h:"Use <b>as many blocks</b> as there are tiles in each block, and more than one of each.", chk:L => L.o === "×" && L.a === L.b && L.a > 1 })],
    4:[() => { const t = rnd(5, 15); return { h:`Make it worth exactly <b>${t}</b>, with the bar over <b>two</b> numbers.`, chk:L => L.e === 2 && okV(L) && lvV(L) === t }; }, () => ({ h:"Put the bar over <b>all three</b> numbers, and make a whole number.", chk:L => L.e === 3 && okV(L) && lvV(L) > 0 && isInt(lvV(L)) && L.N.some(n => n > 1) }), () => ({ h:"Use ∛ with the bar over two numbers, and make a whole number that is <b>more than 5</b>.", chk:L => L.k === 3 && L.e === 2 && okV(L) && isInt(lvV(L)) && lvV(L) > 5 }), () => ({ h:"Choose numbers so that the answer is <b>the same</b> with the bar over one number or over two.", chk:L => { const v = e => exV(barE(L.N, L.O, e, L.k)), u = exV(barE(L.N, L.O, 2, L.k)[0].x); return u >= 0 && L.N[0] > 1 && Math.abs(v(1) - v(2)) < 1e-9; } }), () => ({ h:"Make it worth <b>more than 100</b>, with the bar over only the first number.", chk:L => L.e === 1 && okV(L) && lvV(L) > 100 }), () => ({ h:"Use − under the bar, and make a whole number that is <b>more than 5</b>.", chk:L => L.e > 1 && L.O.slice(0, L.e - 1).includes("−") && okV(L) && isInt(lvV(L)) && lvV(L) > 5 })]
  };
  CH[3].splice(3, 1);
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }

  function onAct(act, v){
    if(act === "keys"){ playOn(String(v).split(",")); return; }
    if(act === "mk"){ if(!atRest() || S.votes.mk != null) return; const f = fdOf("mk"); f.v = clamp(n9(f.v + .1 * +v), 1, S.R.ch - .5); moved(); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 600;
    if(act === "chal") L.ch = newChal(L); else if(t === 1){ if(act === "w"){ L.w = v; L.e = clamp(flR(L.N, v === "c" ? 3 : 2), 1, v === "c" ? 5 : 12); } else if(act === "N" || act === "N10") L.N = clamp(L.N + (act === "N10" ? 10 : 1) * +v, 1, 150); else if(act === "e") L.e = clamp(L.e + +v, 1, L.w === "c" ? 5 : 12); }
    else if(t === 2){ if(act === "m"){ L.m = v; L.x = Math.min(10, L.x); } else if(act === "x" || act === "x1") L.x = clamp(n9(L.x + (act === "x1" ? 1 : .1) * +v), .5, L.m === "c" ? 10 : topX()); ms = 260; }
    else if(t === 3){ if(act === "o"){ L.o = v; L.p = 0; if(v === "×"){ L.a = clamp(L.a, 1, 6); L.b = Math.min(L.b, Math.floor(40 / L.a), 9); } } else if(act === "p") L.p = +v; else if(act === "a"){ L.a = clamp(L.a + +v, 1, L.o === "×" ? 6 : 9); if(L.o === "×") L.b = Math.min(L.b, Math.floor(40 / L.a)); } else if(act === "b") L.b = clamp(L.b + +v, 1, L.o === "×" ? Math.min(9, Math.floor(40 / L.a)) : 9); ms = 900; }
    else { if(act === "k") L.k = +v; else if(act === "e") L.e = +v; else if(/^n\d$/.test(act)) L.N[+act[1]] = clamp(L.N[+act[1]] + +v, 1, 144); else if(/^o\d$/.test(act)) L.O[+act[1]] = OPS[(OPS.indexOf(L.O[+act[1]]) + 1) % 4]; ms = 350; }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0){ st = Object.assign({}, f0(s.st0)); if(id === "mk") st = Object.assign(st, { hd:false }); }
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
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
      get AD(){ return AD; },
      get AD2(){ return AD2; },
      get BA(){ return BA; },
      get BG(){ return BG; },
      get BW(){ return BW; },
      get CB(){ return CB; },
      get CBX(){ return CBX; },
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
      get EQs(){ return EQs; },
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
      get KC(){ return KC; },
      get KDC(){ return KDC; },
      get L1(){ return L1; },
      get LASTR(){ return LASTR; },
      get LAYC(){ return LAYC; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LT(){ return LT; },
      get LV(){ return LV; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get N9(){ return N9; },
      get NB(){ return NB; },
      get NT(){ return NT; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OD(){ return OD; },
      get OPS(){ return OPS; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PKC(){ return PKC; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PWK(){ return PWK; },
      get RAD(){ return RAD; },
      get RADk(){ return RADk; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RNG(){ return RNG; },
      get RTC(){ return RTC; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SPL(){ return SPL; },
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
      get TG(){ return TG; },
      get TL(){ return TL; },
      get TR(){ return TR; },
      get TTC(){ return TTC; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get W3(){ return W3; },
      get WD(){ return WD; },
      get WHO(){ return WHO; },
      get WINZ(){ return WINZ; },
      get WL(){ return WL; },
      get XID(){ return XID; },
      get Yes(){ return Yes; },
      get abL(){ return abL; },
      get abS(){ return abS; },
      get about2(){ return about2; },
      get absR(){ return absR; },
      get adStep(){ return adStep; },
      get addC(){ return addC; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askV(){ return askV; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get atomL(){ return atomL; },
      get atomV(){ return atomV; },
      get barE(){ return barE; },
      get barP(){ return barP; },
      get bgStep(){ return bgStep; },
      get blend(){ return blend; },
      get blkO(){ return blkO; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get boxR(){ return boxR; },
      get bsL(){ return bsL; },
      get bsS(){ return bsS; },
      get btStep(){ return btStep; },
      get btwA(){ return btwA; },
      get buildSteps(){ return buildSteps; },
      get bwStep(){ return bwStep; },
      get calcA(){ return calcA; },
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
      get cbW(){ return cbW; },
      get cg(){ return cg; },
      get cgL(){ return cgL; },
      get cgS(){ return cgS; },
      get chStep(){ return chStep; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get cirIn(){ return cirIn; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get copO(){ return copO; },
      get cpE(){ return cpE; },
      get cpG(){ return cpG; },
      get cpS(){ return cpS; },
      get csStep(){ return csStep; },
      get cuStep(){ return cuStep; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cut3(){ return cut3; },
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
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esStep(){ return esStep; },
      get esc(){ return esc; },
      get estE(){ return estE; },
      get ex(){ return ex; },
      get exDo(){ return exDo; },
      get exF(){ return exF; },
      get exH(){ return exH; },
      get exLay(){ return exLay; },
      get exNext(){ return exNext; },
      get exRead(){ return exRead; },
      get exS(){ return exS; },
      get exT(){ return exT; },
      get exV(){ return exV; },
      get exact(){ return exact; },
      get exactA(){ return exactA; },
      get expoR(){ return expoR; },
      get exprS(){ return exprS; },
      get extC(){ return extC; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get finS(){ return finS; },
      get findX(){ return findX; },
      get firstLive(){ return firstLive; },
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
      get ghoB(){ return ghoB; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get grpC(){ return grpC; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hfStep(){ return hfStep; },
      get hitB(){ return hitB; },
      get hnd(){ return hnd; },
      get hsh(){ return hsh; },
      get huStep(){ return huStep; },
      get hxI(){ return hxI; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isAre(){ return isAre; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get keyRow(){ return keyRow; },
      get keysH(){ return keysH; },
      get keysOf(){ return keysOf; },
      get keysR(){ return keysR; },
      get kidC(){ return kidC; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layC(){ return layC; },
      get layoutBoard(){ return layoutBoard; },
      get lcd(){ return lcd; },
      get lcm(){ return lcm; },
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
      get lnS(){ return lnS; },
      get loW(){ return loW; },
      get lone(){ return lone; },
      get looseP(){ return looseP; },
      get ltr(){ return ltr; },
      get lvV(){ return lvV; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get markA(){ return markA; },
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
      get money(){ return money; },
      get moved(){ return moved; },
      get mxH(){ return mxH; },
      get n6(){ return n6; },
      get n9(){ return n9; },
      get nS(){ return nS; },
      get nearA(){ return nearA; },
      get nearH(){ return nearH; },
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
      get nonS(){ return nonS; },
      get ntStep(){ return ntStep; },
      get numO(){ return numO; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get nxStep(){ return nxStep; },
      get odStep(){ return odStep; },
      get okE(){ return okE; },
      get okQ(){ return okQ; },
      get okRow(){ return okRow; },
      get okV(){ return okV; },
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
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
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
      get pieO(){ return pieO; },
      get pillS(){ return pillS; },
      get pk(){ return pk; },
      get pkBox(){ return pkBox; },
      get pkL(){ return pkL; },
      get pkS(){ return pkS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plainX(){ return plainX; },
      get playOn(){ return playOn; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get pvS(){ return pvS; },
      get pwV(){ return pwV; },
      get pwV2(){ return pwV2; },
      get pwW(){ return pwW; },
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
      get rowE(){ return rowE; },
      get rowW(){ return rowW; },
      get rowsP(){ return rowsP; },
      get rowsX(){ return rowsX; },
      get rpStep(){ return rpStep; },
      get rsF(){ return rsF; },
      get rsP(){ return rsP; },
      get rsS(){ return rsS; },
      get rtV(){ return rtV; },
      get rtW(){ return rtW; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rvStep(){ return rvStep; },
      get sQ(){ return sQ; },
      get safeX(){ return safeX; },
      get same(){ return same; },
      get sameX(){ return sameX; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shorter(){ return shorter; },
      get showStory(){ return showStory; },
      get shpC(){ return shpC; },
      get shpO(){ return shpO; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get shutB(){ return shutB; },
      get sideA(){ return sideA; },
      get sideX(){ return sideX; },
      get signed(){ return signed; },
      get sizO(){ return sizO; },
      get spanO(){ return spanO; },
      get spl(){ return spl; },
      get sqA(){ return sqA; },
      get sqF(){ return sqF; },
      get sqLab(){ return sqLab; },
      get sqS(){ return sqS; },
      get sqStep(){ return sqStep; },
      get sqW(){ return sqW; },
      get stR(){ return stR; },
      get stSig(){ return stSig; },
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
      get tempt(){ return tempt; },
      get tenths(){ return tenths; },
      get testA(){ return testA; },
      get tgStep(){ return tgStep; },
      get three(){ return three; },
      get tierO(){ return tierO; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tilesO(){ return tilesO; },
      get timesS(){ return timesS; },
      get tipOf(){ return tipOf; },
      get tkW(){ return tkW; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topX(){ return topX; },
      get tsp(){ return tsp; },
      get tt(){ return tt; },
      get ttF(){ return ttF; },
      get ttS(){ return ttS; },
      get ttW(){ return ttW; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unB(){ return unB; },
      get undV(){ return undV; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get vdt(){ return vdt; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get whenCalc(){ return whenCalc; },
      get wholeR(){ return wholeR; },
      get wholeS(){ return wholeS; },
      get whyOrd(){ return whyOrd; },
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
   A TIMES TABLE CHART TO MARK (bd chart). A square with an area of N lies
   on the chart with a corner at 0. Where will its other corner land? The
   ring slides along the diagonal, by dragging it, by a tap, with the
   buttons or the arrow keys. It is right between the two square numbers;
   tight: it also has to be within 0.3 of the root.
     CHQ(o, { N, tight })     RX("√{20}")     rtS_(n, m)  "√{n}" or "∛{n}"
     chSvg(s)                 the chart. s.paper: in black, for a worksheet
   ===================================================================== */
const { rtV, rtW, flR } = HLD, RX = s => HLD.HX(s), rtS_ = (n, m) => `${m === 3 ? "∛" : "√"}{${typeof n === "number" ? nS(n) : n}}`, RQ = (n, m) => RX(rtS_(n, m));
const CK = 40, CH0 = 30, CHE = 12, chN = N => N > 81 ? 12 : 10, CHQ = (o, z) => BDQ(o, Object.assign({ mode:"chart", n:chN(z.N), v:1, moved:false }, z));
const chP = v => CH0 + v * CK;
function chGrid(n, c){
  c = c || {}; const W = CH0 + n * CK, ln = c.ln || "#b6c1d1", T = (x, y, h, f, k, w) => `<text x="${x}" y="${y}" font-size="${f}" text-anchor="middle" fill="${k}" font-weight="${w}">${h}</text>`; let h = `<rect x="${CH0}" y="${CH0}" width="${n * CK}" height="${n * CK}" fill="#fff"/>`;
  for(let i = 1; i <= n; i++) h += `<rect x="${chP(i - 1)}" y="${chP(i - 1)}" width="${CK}" height="${CK}" fill="${c.dg || "#bbf7d0"}"/>`;
  for(let i = 0; i <= n; i++) h += `<path d="M${chP(i)} ${CH0}V${W}M${CH0} ${chP(i)}H${W}" stroke="${ln}" stroke-width="1.4" fill="none"/>`;
  if(!c.sq) h += `<path d="M${CH0} ${CH0}L${chP(n)} ${chP(n)}" stroke="#db2777" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" opacity=".6"/>`;
  for(let r = 1; r <= n; r++) for(let k = 1; k <= n; k++) h += T(chP(k) - CK / 2, chP(r) - CK / 2 + 5.5, r * k, r * k > 99 ? 15 : 16.5, r === k ? c.sq || "#14532d" : c.nm || "#334155", r === k ? 800 : 700);
  for(let i = 1; i <= n; i++) h += T(chP(i), CH0 - 8, i, 17, c.hd || "#1d4ed8", 800) + T(CH0 - 14, chP(i) + 6, i, 17, c.hd || "#1d4ed8", 800);
  return h + T(CH0 - 14, CH0 - 8, 0, 17, c.hd || "#1d4ed8", 800);
}
const chBox = (v, c, f, d) => `<rect x="${CH0}" y="${CH0}" width="${f1n(v * CK)}" height="${f1n(v * CK)}" fill="${f}" stroke="${c}" stroke-width="3"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
const chHand = s => `<g id="chH" transform="translate(${f1n(chP(s.v))} ${f1n(chP(s.v))})"><circle r="19" fill="#fdf2f8" fill-opacity=".55" stroke="#db2777" stroke-width="4"/><circle r="4" fill="#db2777"/></g>`;
function chInner(s){
  const done = isDone(s), v = rtV(s.N, 2); if(done) return `${chBox(v, "#7c3aed", "rgba(139,92,246,.20)")}<circle cx="${f1n(chP(v))}" cy="${f1n(chP(v))}" r="7" fill="#7c3aed"/>${s.moved && s.last === false ? `<g transform="translate(${f1n(chP(s.v))} ${f1n(chP(s.v))})"><circle r="13" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="4 4"/></g>` : ""}`;
  return `${s.moved ? chBox(s.v, "#db2777", "rgba(219,39,119,.10)", "7 5") : ""}${chHand(s)}`;
}
const chSvg = s => `<svg class="chS" id="chS" viewBox="0 0 ${CH0 + s.n * CK + CHE} ${CH0 + s.n * CK + 9}" role="${isDone(s) ? "img" : "slider"}"${isDone(s) ? "" : ` tabindex="0" aria-valuemin="0" aria-valuemax="${s.n}" aria-valuenow="${s.v}" aria-valuetext="${chSay(s)}"`} aria-label="A times table chart to ${s.n}. The corner of the square slides along the diagonal, where the square numbers are">${chGrid(s.n)}<g id="chM">${chInner(s)}</g></svg>`;
const chSay = s => isInt(s.v) ? `The corner is at ${s.v}` : `The corner is between ${Math.floor(s.v)} and ${Math.ceil(s.v)}`;
const chHTML = (it, s) => `<div class="plotQ chQ${isDone(s) ? " done" : ""}" id="chQ">${chSvg(s)}${isDone(s) ? "" : `<div class="chB"><button type="button" class="chT" data-ch="-1" aria-label="A little smaller">−</button><span>Drag the ring</span><button type="button" class="chT" data-ch="1" aria-label="A little larger">+</button></div>`}</div>`;
function bindCh(it, s){
  if(isDone(s)) return; const box = $("chQ"), svg = $("chS"), M = $("chM"); let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), k = (CH0 + s.n * CK + CHE) / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }, on = p => (p[0] + p[1] - 2 * CH0) / 2 / CK, hit = p => Math.hypot(p[0] - chP(s.v), p[1] - chP(s.v)) < 46;
  const to = v => { v = r6(Math.round(clamp(v, .2, s.n - .05) * 20) / 20); if(v === s.v && s.moved) return; s.v = v; s.moved = true; M.innerHTML = chInner(s); svg.setAttribute("aria-valuenow", v); svg.setAttribute("aria-valuetext", chSay(s)); };
  /* a message is cleared when the drag is over: if the card moved during the drag, the ring would jump */
  const clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); D = { p, h:hit(p), d:s.v - on(p), mv:false }; if(D.h){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} svg.classList.add("drag"); } });
  svg.addEventListener("pointermove", e => { if(!D || !D.h) return; const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) > 3) D.mv = true; if(D.mv) to(on(p) + D.d); });
  svg.addEventListener("pointerup", e => { if(D && !D.mv){ const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < 10 && p[0] > CH0 && p[1] > CH0) to(on(p)); } D = null; svg.classList.remove("drag"); clr(); });
  svg.addEventListener("pointercancel", () => { D = null; svg.classList.remove("drag"); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hit(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:.1, ArrowDown:.1, ArrowLeft:-.1, ArrowUp:-.1, PageDown:1, PageUp:-1 }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); to(s.v + k); clr(); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-ch]"); if(b){ to(s.v + .1 * b.dataset.ch); clr(); } });
}
function markCh(it, s){
  if(!s.moved) return { invalid:"Drag the ring along the diagonal first." }; const n = flR(s.N, 2), v = rtV(s.N, 2), x = s.v, A = r6(x * x), a = isInt(x) ? `A ${x} by ${x} square has an area of ${A}` : `A square that ends there has an area of about ${Math.round(A)}`;
  if(x > n && x < n + 1){ if(!s.tight || Math.abs(x - v) <= .3) return { ok:true, marks:[true] }; return { ok:false, marks:[false], fix:`It is between ${n} and ${n + 1}. But ${isInt(x) ? "" : "a square that ends there has an area of about "}${Math.round(A)}, and that is too ${x < v ? "small" : "large"}. ${s.why()}` }; }
  return { ok:false, marks:[false], fix:`${a}, and that is too ${x < v ? "small" : "large"}. ${s.why()}` };
}
/* =====================================================================
   SQUARE ROOTS AND CUBE ROOTS (rt) — a root is the length of an edge.
   From How Long Is the Edge? NESA dot points 7 to 12, and 14.
   ===================================================================== */
const hlM = (q, o) => Object.assign({ eng:"hl", view:VIEW.hl, mq:Object.assign({ l:"sweet" }, q) }, o || {}), hlA = (q, o) => hlM(q, Object.assign({ view:`${VIEW.hl} Another one`, stop:"last" }, o || {}));
const oneOf = (L, x) => pick(L.filter(z => JSON.stringify(z) !== JSON.stringify(x))), sqB = n => Hq(`${n} × ${n} = ${nS(n * n)}`), cbB = n => Hq(`${n} × ${n} × ${n} = ${nS(n * n * n)}`), mulB = (n, m) => m === 3 ? cbB(n) : sqB(n), NSQ = (a, b) => { const L = []; for(let n = a; n <= b; n++) if(!rtW(n, 2)) L.push(n); return L; };
/* the decimals of a root, cut and not rounded */
const cutD = (v, d) => { const t = Math.floor(v * 10 ** d + 1e-9) / 10 ** d; return t.toFixed(d) + "…"; }, dcS = v => String(r6(v));
const btwW = (N, m) => { const n = flR(N, m), p = m || 2; return `${mulB(n, p)} and ${mulB(n + 1, p)}, and ${nS(N)} is between them. So ${RQ(N, p)} is between ${n} and ${n + 1}.`; };
const slipR = (N, m) => { const r = Math.round(rtV(N, m)), h = N / 2, t = N / 3; return m === 3 ? [[t, `That is ${nS(N)} ÷ 3. The little 3 says that three equal numbers are multiplied: ${cbB(r)}.`], [r * r, `That is ${Hq(`${r}^2`)}, one layer of the cube. How long is the edge?`], [N, "That is how many small cubes there are. How long is the edge?"], [N * 3, `That multiplies by 3. Which number, multiplied three times, makes ${nS(N)}?`]] : [[h, `That is half of ${nS(N)}, and ${Hq(`${nS(h)} × ${nS(h)}`)} is ${nS(h * h)}, much too large.`], [N * N, `That is ${nS(N)} squared. A square root goes the other way.`], [N, "That is how many tiles there are. How long is the edge?"], [N / 4, `That is ${nS(N)} ÷ 4. The edge is the number that is multiplied by itself.`]]; };

/* ---------- what a root is ---------- */
function rtMean(level){
  const c = half(.4), N = c ? pick([27, 64, 125]) : pick([36, 49, 64, 25, 81]), r = Math.round(rtV(N, c ? 3 : 2)); if(!c) return CH(hlA({ tab:1, k:"sq", N:oneOf([16, 25, 36], N) }, { cat:"rt-mean", key:"mean", start:"mk", land:"nm", q:`What does ${RQ(N)} ask?`, sig:"m" + N, why:() => `${RQ(N)} asks for the edge of a square with ${N} tiles. ${sqB(r)}, so ${RX(`√{${N}} = ${r}`)}.` }), [[`How long is the edge of a square with ${N} tiles?`], [`What is half of ${N}?`, `Half of ${N} is ${N / 2}. That isn’t the edge of the square.`], [`How many tiles are in a square with an edge of ${N}?`, `That is ${N} squared. The root goes the other way.`]]);
  return CH(hlA({ tab:1, k:"cb", N:oneOf([8, 27, 64], N) }, { cat:"rt-mean", key:"mean", start:"mk", land:"nm", q:`What does ${RQ(N, 3)} ask?`, sig:"m3" + N, why:() => `${RQ(N, 3)} asks for the edge of a cube with ${N} small cubes. ${cbB(r)}, so ${RX(`∛{${N}} = ${r}`)}.` }), [[`How long is the edge of a cube with ${N} small cubes?`], [`What is ${N} ÷ 3?`, `The little 3 doesn’t mean “divide by 3”. It says that three equal numbers are multiplied.`], [`How long is the edge of a square with ${N} tiles?`, `That is ${RQ(N)}, with no little 3.`]]);
}
function rtRoot(level){
  const N = pick(level === "sweet" ? [9, 16, 25, 36, 49, 64, 81, 100] : [49, 64, 81, 121, 144, 100]), r = Math.sqrt(N);
  return NUMQ(hlM({ tab:1, k:"sq", N, l:N > 100 ? "mild" : "sweet" }, { cat:"rt-sq", key:"root", start:"call", stop:"call", land:"nm", calc:false, q:`What is ${RQ(N)}?`, sig:"r" + N, why:() => `${sqB(r)}, so a square with ${N} tiles has an edge of ${r}: ${RX(`√{${N}} = ${r}`)}.` }), [Fr_(r, slipR(N, 2))]);
}
function rtCube(level){
  const N = pick(level === "sweet" ? [8, 27, 64] : [27, 64, 125, 216, 1000]), r = Math.round(Math.cbrt(N)), o = { cat:"rt-cb", key:"cube", start:"call", stop:"call", land:"nm", calc:false, q:`What is ${RQ(N, 3)}?`, sig:"c" + N, why:() => `${cbB(r)}, so a cube with ${nS(N)} small cubes has an edge of ${r}: ${RX(`∛{${N}} = ${r}`)}.` };
  return NUMQ(N < 217 ? hlM({ tab:1, k:"cb", N, l:N > 64 ? "mild" : "sweet" }, o) : hlA({ tab:1, k:"cb", N:27, l:"mild" }, Object.assign({}, o, { start:"mk", land:"nm", stop:"last" })), [Fr_(r, slipR(N, 3))]);
}
function rtUndo(level){
  const a = pick(level === "sweet" ? [4, 5, 6, 7, 8, 9] : [6, 7, 8, 9, 11, 12]), b = pick(level === "sweet" ? [2, 3, 4, 5] : [3, 4, 5, 10]), A = a * a, B = b * b * b;
  if(level === "sweet") return FORMQ(hlA({ tab:1, k:"sq", N:oneOf([16, 25, 36, 49], A) }, { cat:"rt-undo", key:"undo", start:"bk", land:"bk", q:"Use the first fact to finish the second.", sig:"u" + a + b, why:() => `A square root undoes squaring, and a cube root undoes cubing: ${RX(`√{${A}} = ${a}`)} and ${RX(`∛{${B}} = ${b}`)}.` }), [rowF(`${RX(`${a}^2 = ${A}`)}, so ${RQ(A)} =`, Fr_(a, slipR(A, 2))), rowF(`${RX(`${b}^3 = ${B}`)}, so ${RQ(B, 3)} =`, Fr_(b, slipR(B, 3)))]);
  return FORMQ({ cat:"rt-undo", key:"undo", q:"What number is under each root?", sig:"v" + a + b, why:() => `Go back the other way. ${sqB(a)}, so ${RX(`√{${A}} = ${a}`)}. And ${cbB(b)}, so ${RX(`∛{${nS(B)}} = ${b}`)}.` }, [rowF(`The square root of the number is ${a}. The number is`, Fr_(A, [[2 * a, `That is double ${a}. The number is ${Hq(`${a} × ${a}`)}.`], [Math.sqrt(a), "Go the other way: square it."]])), rowF(`The cube root of the number is ${b}. The number is`, Fr_(B, [[3 * b, `That is 3 × ${b}. The number is ${Hq(`${b} × ${b} × ${b}`)}.`], [b * b, `That is ${b} squared. A cube root needs three of them.`]]))]);
}

/* ---------- between which two? ---------- */
function rtBtw(level){
  const m = level === "medium" ? 3 : 2, N = level === "sweet" ? pick(NSQ(5, 60)) : level === "mild" ? pick(NSQ(30, 130)) : pick([10, 20, 30, 40, 50, 60, 75, 90, 100, 120, 150, 200, 300]), n = flR(N, m), a = pwV(n, m), c = pwV(n + 1, m);
  const o = { cat:"rt-btw", key:"btw", calc:false, q:`${RQ(N, m)} isn’t a whole number. Which two whole numbers is it between?`, sig:"b" + m + N, why:() => btwW(N, m) }, E = (z, w) => [[a, `That is a ${m === 3 ? "cube" : "square"} number. What is its root?`], [c, `That is a ${m === 3 ? "cube" : "square"} number. What is its root?`], [z ? n + 2 : n - 1, `Try ${z ? n + 2 : n - 1}: ${mulB(z ? n + 2 : n - 1, m)}. You can get closer.`]];
  return NUMQ(m === 2 ? hlA({ tab:2, k:"ch", N:oneOf([20, 30, 40, 52, 70], N) }, Object.assign(o, { start:"dg", land:"bt" })) : hlA({ tab:1, k:"nx", N:oneOf([20, 40, 50, 60], N), m:3, l:"med" }, Object.assign(o, { start:"big", land:"nxt", stop:"big" })), [Fr_(n, E(0), { al:"The smaller whole number", w:"sm" }), Fr_(n + 1, E(1), { al:"The larger whole number", w:"sm" })], "@0@ and @1@");
}
/* where will the corner land? */
function rtMark(level){
  const N = pick(NSQ(level === "sweet" ? 6 : 12, level === "sweet" ? 80 : 130).filter(k => { const z = k - flR(k, 2) ** 2 - flR(k, 2); return z !== 0 && z !== 1; })), n = flR(N, 2), nr = N <= n * n + n ? n : n + 1;
  return CHQ(hlA({ tab:2, k:"ch", N:oneOf([20, 30, 45, 52, 70], N) }, { cat:"rt-mark", key:"mark", start:"dg", land:"sd", q:`A square has an area of <b>${N}</b>. Where will its corner land on the chart?`, sig:"k" + N, why:() => `${sqB(n)} and ${sqB(n + 1)}, so the corner is between ${n} and ${n + 1}. It is nearer to ${nr}, because ${RX(`√{${N}} ≈ ${rtV(N, 2).toFixed(1)}`)}.` }), { N, tight:level !== "sweet" });
}
function rtNear(level){
  const N = pick(NSQ(6, 80)), n = flR(N, 2), a = N - n * n, b = (n + 1) * (n + 1) - N, lo = a <= n;
  return CH(hlA({ tab:2, k:"ch", N:oneOf([20, 30, 45, 52, 70], N) }, { cat:"rt-btw", key:"near", start:"sd", land:"nr", q:`${RQ(N)} is between ${n} and ${n + 1}. Which one is it nearer to?`, sig:"n" + N, keep:true, right:lo ? 0 : 1, why:() => `${N} is ${a} more than ${n * n}, and ${b} less than ${(n + 1) * (n + 1)}. So ${RQ(N)} is nearer to ${lo ? n : n + 1}.` }), [[String(n), lo ? "" : `${N} is ${a} more than ${n * n}, and only ${b} less than ${(n + 1) * (n + 1)}.`], [String(n + 1), lo ? `${N} is ${b} less than ${(n + 1) * (n + 1)}, and only ${a} more than ${n * n}.` : ""], ["It is exactly halfway", `Halfway is ${n}.5, and ${Hq(`${n}.5 × ${n}.5 = ${dcS((n + .5) ** 2)}`)}. That isn’t ${N}.`]]);
}
function rtHalf(level){
  const n = rnd(3, 9), M = r6((n + .5) ** 2), N = half() ? pick([...Array(n)].map((_, i) => n * n + i + 1)) : pick([...Array(n)].map((_, i) => n * n + n + i + 1)), less = N < M, x = `${n}.5`;
  return CH(hlA({ tab:2, k:"hf", N:oneOf([20, 30, 45, 70, 90], N), l:"mild" }, { cat:"rt-btw", key:"half", start:"sd", land:"cl", q:`${Hq(`${x} × ${x} = ${dcS(M)}`)}. What does that tell you about ${RQ(N)}?`, sig:"h" + N, keep:true, right:less ? 0 : 1, why:() => `${dcS(M)} is ${less ? "more" : "less"} than ${N}, so ${x} is too ${less ? "large" : "small"}. ${RQ(N)} is ${less ? `between ${n} and ${x}` : `between ${x} and ${n + 1}`}.` }), [[`It is less than ${x}`, less ? "" : `${x} squared is only ${dcS(M)}, and you need ${N}.`], [`It is more than ${x}`, less ? `${x} squared is ${dcS(M)}, and that is already more than ${N}.` : ""], [`It is exactly ${x}`, `Then its square would be ${N}, and it is ${dcS(M)}.`]]);
}

/* ---------- to one decimal place, and with the calculator ---------- */
function rtEst(level){
  const m = level === "spicy" ? 3 : 2, N = until(() => m === 3 ? rnd(12, 400) : pick(NSQ(11, 130)), k => HLD.okE ? HLD.okE(k, m) : !rtW(k, m)), n = flR(N, m), v = rtV(N, m), a = pwV(n, m), c = pwV(n + 1, m), lo = Math.floor(v * 10 + 1e-9) / 10, up = r6(lo + .1), sq = x => r6(m === 3 ? x * x * x : x * x), w = m === 3 ? "small cubes" : "tiles";
  return MAKEQ(hlM({ tab:2, k:m === 3 ? "cu" : "es", N, l:"med" }, { cat:"rt-est", key:"est", start:"bt", stop:m === 3 ? "bt" : "fr", help:["bt"], land:"be", after:m === 3, q:`Estimate ${RQ(N, m)} to <b>one decimal place</b>, without the ${m === 3 ? "∛" : "√"} key. Within 0.1 is close enough.`, sig:"e" + m + N, why:() => `${a} and ${c} are the ${m === 3 ? "cube" : "square"} numbers next to ${N}. It is ${N - a} of the ${c - a} ${w} from ${a} to ${c}, so the root is about ${lo} or ${up}. A calculator says ${cutD(v, 3)}` }), [Fr_(r6(Math.round(v * 10) / 10))], `${RX(`${rtS_(N, m)} ≈`)} @0@`, ([x]) => {
    if(Math.abs(x - v) <= .1 + 1e-9) return isInt(x) ? { nudge:"Close. Now give it one decimal place." } : true; if(x === n || x === n + 1) return { nudge:`It is between ${n} and ${n + 1}. Now say how far, with one decimal place.` };
    if(near(x, N / m)) return `${nS(N)} ÷ ${m} isn’t the root.`; if(x <= 0 || x > 99) return ""; const y = sq(x); return `${m === 3 ? Hq(`${dcS(x)} × ${dcS(x)} × ${dcS(x)}`) : Hq(`${dcS(x)} × ${dcS(x)}`)} is ${isInt(y) || y > 99 ? nS(Math.round(y)) : `about ${dcS(Math.round(y * 10) / 10)}`}, and that is too ${y < N ? "small" : "large"}.`; }, [r6(Math.round(v * 10) / 10)]);
}
function rtCalc(level){
  const m = level === "spicy" ? pick([2, 3]) : 2, N = until(() => rnd(20, m === 2 && level !== "spicy" ? 200 : 900), k => { const t = rtV(k, m) * 100 % 1; return !rtW(k, m) && Math.abs(t - .5) > .04 && (t > .5 || half(.4)); }), v = rtV(N, m), two = v.toFixed(2), cut = (Math.floor(v * 100 + 1e-9) / 100).toFixed(2), n = flR(N, m);
  const L = [[N / m, `That is ${nS(N)} ÷ ${m}. Use the ${m === 3 ? "∛" : "√"} key.`], cut !== two ? [+cut, `The next digit is 5 or more, so the last one goes up: ${two}.`] : null, [+v.toFixed(1), "That is one decimal place. Give two."], m === 3 ? [r6(+Math.sqrt(N).toFixed(2)), `That is ${RQ(N)}. This one has a little 3: use the ∛ key.`] : null, m === 3 ? [r6(+(3 * Math.sqrt(N)).toFixed(2)), `That is 3 × ${RQ(N)}. Use the ∛ key.`] : null].filter(Boolean);
  return NUMQ({ cat:"rt-calc", key:"calc", calc:true, keys:`${m === 3 ? "∛" : "√"}${N}=`, q:`Use the calculator. Write ${RQ(N, m)} to <b>two decimal places</b>.`, sig:"q" + m + N, why:() => `The calculator shows ${cutD(v, 4)}, so ${RX(`${rtS_(N, m)} ≈ ${two}`)}. The ≈ says that it was rounded. ${RQ(N, m)} is the exact answer.` }, [Fr_(+two, L, { dp:2 })], `${RX(`${rtS_(N, m)} ≈`)} @0@`);
}
/* exact, or about? */
function rtExact(level){
  const E = [() => { const r = rnd(4, 12); return [`${RQ(r * r)} and ${r}`, "e", `${sqB(r)}, so they are exactly the same.`]; }, () => { const r = pick([2, 3, 4, 5]); return [`${RQ(r ** 3, 3)} and ${r}`, "e", `${cbB(r)}, so they are exactly the same.`]; }], A = [() => { const N = pick(NSQ(5, 90)), x = +Math.sqrt(N).toFixed(2); return [`${RQ(N)} and ${x.toFixed(2)}`, "a", `${Hq(`${x.toFixed(2)} × ${x.toFixed(2)}`)} is ${dcS(x * x)}, not ${N}. It was rounded.`]; }, () => { const N = pick(NSQ(5, 90)), x = +Math.sqrt(N).toFixed(1); return [`${RQ(N)} and ${x.toFixed(1)}`, "a", `${Hq(`${x.toFixed(1)} × ${x.toFixed(1)}`)} is ${dcS(x * x)}, not ${N}. It was rounded.`]; }];
  const L = until(() => { const Z = shuffle(half() ? [E[0](), E[1](), A[0]()] : [pick(E)(), A[0](), A[1]()]); return new Set(Z.map(z => z[0].replace(/ and .*/, ""))).size === 3 && !Z.some(z => /not (\d+)\. It/.test(z[2]) && z[2].includes(` is ${/not (\d+)/.exec(z[2])[1]},`)) ? Z : null; }); if(!L) return null;
  return SORTQ(hlA({ tab:2, k:"hf", N:oneOf([20, 30, 45], 0), l:"mild" }, { cat:"rt-exact", key:"exact", keep:true, start:"cl", land:"ex", q:"Are they exactly equal, or only about equal?", sig:L.map(z => plainM(z[0])).join(), nudge:"Square the decimal. Does it come back exactly?", why:() => L.map((z, i) => kLn(i, z[2])).join("") }), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), [["e", "Exactly"], ["a", "About"]]);
}

/* ---------- cutting a square ---------- */
function rtCut(level){
  const [a, b] = pick(level === "sweet" ? [[2, 3], [2, 5], [3, 4], [2, 4], [3, 5]] : [[2, 5], [3, 5], [2, 7], [4, 5], [2, 9], [3, 10]]), A = a * a, B = b * b, T = A * B, Q = `(${a} × ${b})^2`, why = () => `The index belongs to the whole bracket, so both numbers are squared: ${Hq(`${a}^2 × ${b}^2 = ${A} × ${B} = ${nS(T)}`)}. And ${Hq(`${a * b}^2 = ${nS(T)}`)} as well.`;
  if(level === "sweet") return CH(hlA({ tab:3, k:"cs", a:2, b:b === 3 && a === 2 ? 4 : 3 }, { cat:"rt-cut", key:"cut", start:"cu", land:"ru", q:`Which one is the same as ${Hq(Q)}?`, sig:"x" + a + b, why }), [[Hq(`${a}^2 × ${b}^2`)], [Hq(`${a} × ${b}^2`), `That is ${nS(a * B)}. Only the ${b} is squared.`], [Hq(`${a}^2 + ${b}^2`), `That is ${A + B}. The numbers are multiplied, not added.`], [Hq(`2 × ${a} × ${b}`), `That is ${2 * a * b}. Squaring isn’t doubling.`]], 3);
  if(level === "mild") return FORMQ(hlA({ tab:3, k:"cs", a:2, b:b === 3 ? 4 : 3 }, { cat:"rt-cut", key:"cut", start:"cu", land:"ru", q:"Work out both of these.", sig:"y" + a + b, why }), [rowF(`${Hq(Q)} =`, Fr_(T, [[a * B, `Only the ${b} was squared. The index belongs to the whole bracket.`], [a * b * 2, "Squaring isn’t doubling."], [A * b, `Only the ${a} was squared.`]])), rowF(`${Hq(`${a}^2 × ${b}^2`)} =`, Fr_(T, [[A + B, "Multiply them, don’t add."], [a * b, "Square each number first."], [(a * b) ** 4, `Square each number once: ${A} × ${B}.`]]))]);
  const G = [[Hq(`${a}^2 × ${b}^2`)], [Hq(`${a * b}^2`)], [nS(T)], [Hq(`${A} × ${B}`)]].map(z => ({ h:z[0], ok:true })), W = [[Hq(`${a} × ${b}^2`), `${Hq(`${a} × ${b}^2`)} is ${nS(a * B)}. Only the ${b} is squared.`], [Hq(`${a}^2 + ${b}^2`), `${Hq(`${a}^2 + ${b}^2`)} is ${A + B}.`], [Hq(`${a}^2 × ${b}`), `${Hq(`${a}^2 × ${b}`)} is ${nS(A * b)}. Only the ${a} is squared.`]].map(z => ({ h:z[0], ok:false, why:z[1] }));
  return BDQ({ cat:"rt-cut", key:"cut", q:`Choose every card that is worth the same as ${Hq(Q)}.`, sig:"z" + a + b, why }, { mode:"many", L:shuffle(shuffle(G).slice(0, 3).concat(shuffle(W).slice(0, 2))) });
}
function rtProd(level){
  if(level === "mild"){ const [a, b] = pick([[2, 5], [2, 7], [3, 4], [3, 5], [4, 5], [2, 9], [3, 10], [2, 8]]), A = a * a, B = b * b; return NUMQ(hlM({ tab:3, k:"rp", a, b, l:"mild" }, { cat:"rt-prod", key:"prod", start:"call", stop:"cu", help:["cu"], land:"al", calc:false, q:`What is ${RX(`√{${A} × ${B}}`)}?`, sig:"p" + a + b, why:() => `Take the root of each part: ${RX(`√{${A}} × √{${B}} = ${a} × ${b} = ${a * b}`)}. Check: ${sqB(a * b)}, and ${A} × ${B} is ${nS(A * B)} as well.` }), [Fr_(a * b, [[a + b, `Those are the two roots, added. They are multiplied: ${a} × ${b}.`], [A * B, `That is what is under the root. Now find its square root.`], [a * B, `Take the root of ${B} as well.`], [A * b, `Take the root of ${A} as well.`], [A * B / 2, "That halves it. A square root isn’t half."]])]); }
  const [a, b] = pick([[2, 5], [3, 4], [2, 7], [3, 5], [4, 5], [5, 6], [2, 9], [3, 7]]), B = b * b, r = a * b; return NUMQ({ cat:"rt-prod", key:"prod", calc:false, q:`${RX(`√{? × ${B}} = ${r}`)}. What is the missing number?`, sig:"o" + a + b, why:() => `${RQ(B)} is ${b}, and ${b} × ${a} = ${r}. So the other root is ${a}, and the missing number is ${Hq(`${a}^2 = ${a * a}`)}.` }, [Fr_(a * a, [[a, `${a} is its root. The missing number is under the √ sign, so square it.`], [r * r, `That is everything under the root. Divide it by ${B}.`], [r - b, `The roots are multiplied, not added.`]])]);
}
function rtBig(level){
  const spl = N => HLD.derive({ tab:3, k:"bg", N }).p, N = pick([196, 324, 441, 484, 576, 784, 900, 1296, 1764, 2025, 2500].filter(n => spl(n)[1] <= 144)), [A, B] = spl(N), a = Math.sqrt(A), b = Math.sqrt(B), r = a * b;
  return NUMQ(hlM({ tab:3, k:"bg", N, l:"med" }, { cat:"rt-prod", key:"big", after:true, land:"rt", calc:false, q:`${Hq(`${nS(N)} = ${A} × ${B}`)}. Use that to find ${RQ(N)}.`, sig:"g" + N, why:() => `Take the root of each part: ${RX(`√{${A}} × √{${B}} = ${a} × ${b} = ${r}`)}. Check: ${sqB(r)}.` }), [Fr_(r, [[a + b, "Multiply the two roots. Don’t add them."], [N / 2, `That is half of ${nS(N)}.`], [A * b, `Take the root of ${A} as well.`], [a * B, `Take the root of ${B} as well.`]])]);
}
/* √a × √b, when neither is whole */
function rtNt(level){
  const [a, b] = pick([[2, 8], [3, 12], [2, 18], [5, 20], [2, 32], [3, 27], [6, 24], [2, 50]]), P = a * b, r = Math.sqrt(P); return NUMQ(hlM({ tab:3, k:"nt", a, b, l:"spicy" }, { cat:"rt-prod", key:"nt", after:true, land:"rt", calc:false, q:`${RQ(a)} and ${RQ(b)} aren’t whole numbers. What is ${RX(`√{${a}} × √{${b}}`)}?`, sig:"t" + P + a, why:() => `Multiply under one root: ${RX(`√{${a} × ${b}} = √{${P}} = ${r}`)}.` }), [Fr_(r, [[P, `That is ${a} × ${b}. It is still under the root: ${RQ(P)}.`], [a + b, "Multiply the numbers. Don’t add them."], [P / 2, "A square root isn’t half."]])]);
}

/* ---------- where does the root stop? ---------- */
function rtBar(level){
  const [a, b] = pick([[9, 16], [16, 9], [36, 64], [9, 7], [16, 20], [4, 12], [25, 11], [36, 13], [16, 33]]), u = a + b, r = Math.sqrt(u), ra = Math.sqrt(a), long = half(.6), rb = rtW(b, 2) ? Math.sqrt(b) : null;
  return NUMQ(hlM({ tab:4, k:"bw", a, b, o:"+" }, { cat:"rt-ord", key:"bar", start:"call", stop:"call", land:long ? "l2" : "s1", calc:false, q:`What is ${RX(long ? `√{${a} + ${b}}` : `√{${a}} + ${b}`)}?`, sig:"w" + long + a + b, why:() => long ? `The bar goes over ${a} + ${b}, so add first: ${RX(`√{${u}} = ${r}`)}.` : `The bar stops after the ${a}, so only ${a} is under the root: ${RX(`√{${a}} + ${b} = ${ra} + ${b} = ${ra + b}`)}.` }), [Fr_(long ? r : ra + b, long ? [[ra + b, `The bar goes over the ${b} as well. Add first.`], [u, `That is what is under the root. Now find ${RQ(u)}.`], rb ? [ra + rb, `That is ${RX(`√{${a}} + √{${b}}`)}. With one long bar, add first.`] : null, [u / 2, "A square root isn’t half."]].filter(Boolean) : [[r, `That is ${RX(`√{${a} + ${b}}`)}. Here the bar stops after the ${a}.`], [u, `Take the root of ${a} first.`], rb ? [ra + rb, `Only the ${a} is under the root.`] : null].filter(Boolean))]);
}
function rtRow(level){
  const l = level === "mild" ? "mild" : "med", q = tryQ(() => HLD.atLev(4, l, 1), z => z.k === "od" && (level !== "spicy" || /\^/.test(z.s) || /∛/.test(z.s))), v = HLD.derive(q).v, E = HLD.rowE(q.s), a = r6(HLD.ltr(E)), sp = r6(HLD.spl(E)), z = level === "mild" ? tryQ(() => HLD.atLev(4, "mild", 1), k => k.k === "od" && k.s !== q.s && HLD.derive(k).v !== v) : null;
  const ln = HLD.rowsX(HLD.rowE(q.s)).map(k => HLD.exT(k.E)), o = { cat:"rt-ord", key:"row", calc:false, q:`What is ${RX(q.s)}?`, sig:"l" + q.s, why:() => `Work out what is under a root first. Then the roots and powers, then × and ÷, then + and −: ${ln.map((t, i) => RX(i ? `= ${t}` : t)).join(" ")}.` };
  return NUMQ(z ? hlA(z, Object.assign(o, { start:"s1" })) : hlM(q, Object.assign(o, { after:true })), [Fr_(v, [isFinite(a) && a !== v ? [a, "That goes from left to right. Which part comes first?"] : null, isFinite(sp) && sp !== v ? [sp, "The bar is like brackets. Work out everything under it before you take the root."] : null].filter(Boolean))]);
}
/* which of these are true? */
function rtTrue(level){
  const [a, b] = pick([[9, 16], [36, 64], [4, 9], [16, 25], [4, 16], [9, 25], [4, 25]]), x = Math.sqrt(a), y = Math.sqrt(b), S = a + b, D = b - a, wr = (t, v) => ({ h:RX(`${t} = ${v}`), ok:true }), no = (t, v, w) => ({ h:RX(`${t} = ${v}`), ok:false, why:w });
  const G = [wr(`√{${a}} + √{${b}}`, x + y), wr(`√{${a} × ${b}}`, x * y), wr(`√{${a}} × √{${b}}`, x * y)], W = [no(`√{${a} + ${b}}`, x + y, `${RX(`√{${a} + ${b}}`)} is ${RQ(S)}, and that is ${rtW(S, 2) ? Math.sqrt(S) : `about ${Math.sqrt(S).toFixed(1)}`}, not ${x + y}.`), no(`√{${b} − ${a}}`, y - x, `${RX(`√{${b} − ${a}}`)} is ${RQ(D)}, and that is ${rtW(D, 2) ? Math.sqrt(D) : `about ${Math.sqrt(D).toFixed(1)}`}, not ${y - x}.`)];
  if(rtW(D, 2) && Math.sqrt(D) === y - x) return null; if(rtW(S, 2)) G.push(wr(`√{${a} + ${b}}`, Math.sqrt(S))); const L = shuffle(shuffle(G).slice(0, 3).concat(W));
  return BDQ(hlM({ tab:3, k:"ad", a:x, b:y, l:"med" }, { cat:"rt-ord", key:"true", after:true, q:"Choose every one that is true.", sig:"j" + a + b, why:() => `A root can be split when numbers are multiplied: ${RX(`√{${a} × ${b}} = √{${a}} × √{${b}}`)}. It can’t be split when they are added or subtracted.` }), { mode:"many", L });
}
function rtTg(level){
  const q = tryQ(() => HLD.atLev(4, "spicy", 1), z => z.k === "tg"), R = HLD.derive(q), V = R.V.map(r6), t = q.t - 1, X = R.X.map(E => HLD.exT(E)), say = v => isInt(v) ? `That makes ${nS(v)}.` : `That makes about ${v.toFixed(1)}.`; if(V.filter(v => near(v, V[t])).length > 1) return null;
  return CH(hlM(q, { cat:"rt-ord", key:"bar", after:true, land:"an", q:`How far should the bar go, so that the answer is <b>${nS(V[t])}</b>?`, sig:"f" + q.N + q.O + t, why:() => `${RX(`${X[t]} = ${nS(V[t])}`)}. The bar works like brackets: everything under it is worked out first.` }), [[RX(X[t])]].concat([0, 1, 2].filter(i => i !== t).map(i => [RX(X[i]), say(V[i])])), 3);
}

/* ---------- square, cube, both or neither ---------- */
function rtBoth(level){
  const P = { s:[16, 25, 36, 49, 81, 100, 121, 144], c:[8, 27, 125, 216, 1000], b:[1, 64, 729], n:[20, 30, 50, 60, 72, 90, 128] }, K = shuffle(["s", "c", "b", "n"]).slice(0, 3), L = K.map(k => [pick(P[k]), k]);
  const why = ([N, k]) => { const a = Math.round(Math.sqrt(N)), b = Math.round(Math.cbrt(N)); return k === "s" ? `${sqB(a)}, but no whole number cubed is ${N}.` : k === "c" ? `${cbB(b)}, but no whole number squared is ${nS(N)}.` : k === "b" ? `${sqB(a)} and ${cbB(b)}.` : `${flR(N, 2) ** 2} and ${(flR(N, 2) + 1) ** 2} are the square numbers next to it, and ${flR(N, 3) ** 3} and ${(flR(N, 3) + 1) ** 3} are the cube numbers.`; };
  return SORTQ(hlA({ tab:1, k:"bt", N:pick([64, 27, 36].filter(z => !L.some(y => y[0] === z))), l:"med" }, { cat:"rt-both", key:"both", start:"call", land:"cmp", stop:"last", after:true, keep:true, q:"Is it a square number, a cube number, both or neither?", sig:"i" + L.map(z => z[0]), nudge:"Look for a number that can be multiplied by itself. Then look for one that can be used three times.", why:() => L.map((z, i) => kLn(i, why(z))).join("") }), L.map((z, i) => [`<b class="nR">${i + 1}.</b> ${nS(z[0])}`, z[1]]), [["s", "Square"], ["c", "Cube"], ["b", "Both"], ["n", "Neither"]]);
}
/* large numbers, and numbers less than 1 */
function rtHu(level){
  const [t, r, w, L] = pick([...[3, 4, 6, 7, 8, 9].map(n => { const N = n * n * 100; return [rtS_(N, 2), n * 10, `${nS(N)} is ${n * n} hundreds. ${RQ(n * n)} is ${n}, and ${RQ(100)} is 10, so the root is ${Hq(`${n} × 10 = ${n * 10}`)}.`, [[n * 100, `${RQ(100)} is 10, not 100.`], [n, `${sqB(n)}. Don’t forget the hundred.`], [N / 2, `That is half of ${nS(N)}.`]]]; }), ...[2, 3, 4, 5].map(n => { const N = n ** 3 * 1000; return [rtS_(N, 3), n * 10, `${nS(N)} is ${n ** 3} thousands. ${RQ(n ** 3, 3)} is ${n}, and ${RQ(1000, 3)} is 10, so the root is ${Hq(`${n} × 10 = ${n * 10}`)}.`, [[n, "Don’t forget the thousand."], [n * 100, `${RQ(1000, 3)} is 10, not 100.`], [N / 3, "The little 3 doesn’t mean divide by 3."]]]; }), ...[2, 3, 4, 5, 6, 7, 8, 9].map(n => { const N = r6(n * n / 100); return [`√{${N.toFixed(2)}}`, n / 10, `${Hq(`0.${n} × 0.${n} = ${N.toFixed(2)}`)}, so the root is 0.${n}. It is larger than the number, because the number is less than 1.`, [[n / 100, `${Hq(`0.0${n} × 0.0${n}`)} is much too small.`], [r6(N / 2), `That is half of ${N.toFixed(2)}.`], [n, `${n} × ${n} is ${n * n}.`]]]; })]);
  return NUMQ({ cat:"rt-sq", key:"hu", calc:false, q:`What is ${RX(t)}?`, sig:"a" + t, why:() => w }, [Fr_(r, L)]);
}
/* which numbers have a root between n and n + 1? */
function rtHow(level){
  const n = rnd(3, 10), a = n * n, c = (n + 1) * (n + 1); return NUMQ(hlM({ tab:2, k:"rv", n, l:"spicy" }, { cat:"rt-btw", key:"how", after:true, land:"ct", calc:false, q:`How many whole numbers have a square root between ${n} and ${n + 1}?`, sig:"d" + n, why:() => `${n} squared is ${a} and ${n + 1} squared is ${c}. The whole numbers between them go from ${a + 1} to ${c - 1}, and that is ${2 * n} of them.` }), [Fr_(2 * n, [[2 * n + 1, `${c} − ${a} is ${2 * n + 1}, but ${c} isn’t one of them: its root is ${n + 1}.`], [2 * n + 2, `${a} and ${c} don’t count. Their roots are whole numbers.`], [2 * n - 1, `Count both ends: ${a + 1} and ${c - 1} are in.`], [0, `There are no whole numbers between ${n} and ${n + 1}, but there are some with a root between them.`]])]);
}
/* the root of a number from its prime factors */
function rtIx(level){
  const m = pick([2, 2, 3]), P = shuffle([2, 3, 5]).slice(0, 2).sort((a, b) => a - b), E = P.map(p => [p, m * rnd(1, m === 2 ? 3 : 2)]); if(E.every(z => z[1] === m) || prdL(E.map(z => pwV(...z))) > 2e7) return null; const R = E.map(([p, e]) => [p, e / m]);
  return MBQ({ cat:"rt-prod", key:"idx", q:`A number is ${Hq(ixS(E))}. Write its ${m === 3 ? "cube" : "square"} root in index form.`, sig:"y" + m + ixS(E), why:() => `Share the prime factors into ${m === 3 ? "three" : "two"} equal groups, so ${m === 3 ? "divide each index by 3" : "halve each index"}: ${IXH(R)}.` }, [IXB()], "@0@", ([A]) => { const { T } = A, C = {}; T.forEach(([b, e]) => { C[b] = (C[b] || 0) + e; }); const g = z => C[z[0]] === z[1]; if(R.every(g) && Object.keys(C).length === R.length) return T.length > R.length ? { nudge:"That is right. Now write each prime number once." } : true; if(E.every(g)) return "That is the number itself."; const k = R.find(z => !g(z)); return k && C[k[0]] === Math.sqrt(E.find(z => z[0] === k[0])[1]) ? "The index isn’t square rooted. It is shared into equal groups." : k ? `Look at the ${k[0]}s again. There are ${wordN(E.find(z => z[0] === k[0])[1])} of them to share.` : ""; }, { sol:R.map(([p, e]) => e === 1 ? String(p) : `${p}^(${e})`).join("×") });
}
/* make one */
function rtMake(level){
  return pick([() => { const n = rnd(4, 9), a = n * n + n + 1, c = (n + 1) ** 2 - 1; return MAKEQ({ cat:"rt-make", key:"make", q:`Type a whole number whose square root is between ${n}.5 and ${n + 1}.`, sig:"q1" + n, why:() => `${Hq(`${n}.5 × ${n}.5 = ${dcS((n + .5) ** 2)}`)} and ${sqB(n + 1)}. Any whole number from ${a} to ${c} works.` }, [Fr_(a)], "@0@", ([x]) => !isInt(x) ? { nudge:"Type a whole number." } : x >= a && x <= c ? true : x > 0 && x < 400 ? `${RQ(x)} is ${rtW(x, 2) ? Math.sqrt(x) : `about ${Math.sqrt(x).toFixed(2)}`}.` : "", [a]); },
    () => MAKEQ({ cat:"rt-make", key:"make", q:"Type a number more than 1 that is a <b>square number and a cube number</b>.", sig:"q2", why:() => `${sqB(8)} and ${cbB(4)}, so 64 is both. So is 729: ${sqB(27)} and ${cbB(9)}.` }, [Fr_(64)], "@0@", ([x]) => !isInt(x) ? "" : x < 2 ? { nudge:"Find one that is more than 1." } : rtW(x, 2) && rtW(x, 3) ? true : rtW(x, 2) ? `${nS(x)} is a square number, but it isn’t a cube number.` : rtW(x, 3) ? `${nS(x)} is a cube number, but it isn’t a square number.` : `${nS(x)} is neither.`, [64]),
    () => { const n = rnd(3, 6), a = n ** 3 + 1, c = (n + 1) ** 3 - 1; return MAKEQ({ cat:"rt-make", key:"make", q:`Type a whole number whose <b>cube root</b> is between ${n} and ${n + 1}.`, sig:"q3" + n, why:() => `${cbB(n)} and ${cbB(n + 1)}. Any whole number from ${a} to ${c} works.` }, [Fr_(a)], "@0@", ([x]) => !isInt(x) ? { nudge:"Type a whole number." } : x >= a && x <= c ? true : x > n * n && x < (n + 1) ** 2 ? `Its square root is between ${n} and ${n + 1}. This time it is the cube root.` : x > 0 && x < 2000 ? `${RQ(x, 3)} is ${rtW(x, 3) ? Math.round(Math.cbrt(x)) : `about ${Math.cbrt(x).toFixed(1)}`}.` : "", [a]); }])();
}

/* ---------- always, sometimes or never · what went wrong? ---------- */
const ASNR = [["The square root of a whole number is a whole number.", "s", `It is for 16, but ${RX("√{20}")} is between 4 and 5.`], ["The square root of a number is smaller than the number.", "s", `${RX("√{25} = 5")} is smaller. But ${RX("√{0.25} = 0.5")} is larger, and ${RX("√{1} = 1")} is the same.`], ["Two square numbers are multiplied. The square root of the answer is a whole number.", "a", `Take the root of each one, then multiply: ${RX("√{4 × 25} = 2 × 5")}.`],
  ["The cube root of a number that is more than 1 is smaller than its square root.", "a", `Three equal numbers don’t have to be as large as two: ${RX("√{64} = 8")} and ${RX("∛{64} = 4")}.`], ["The square root of an even square number is even.", "a", "An odd number squared is odd, so the root can’t be odd."], ["Two numbers that are more than 0 are added under one root. It is the same as adding their two roots.", "n", `One long bar always makes less: ${RX("√{9 + 16} = 5")}, but ${RX("√{9} + √{16} = 7")}.`],
  ["A decimal from a calculator, such as 4.47, is exactly the square root of 20.", "n", `${Hq("4.47 × 4.47")} is 19.9809. The decimals of ${RX("√{20}")} never stop.`], ["A square number is also a cube number.", "s", "64 is both. But 9 is a square number only."], ["The square root of a square number is half of the number.", "s", `It is for 4: ${RX("√{4} = 2")}. It isn’t for 9, 16 or 25.`], ["A number that ends in 2 is a square number.", "n", "Square numbers end in 0, 1, 4, 5, 6 or 9."]];
const rtAsn = level => asnQ({ cat:"rt-asn", key:"asn", q:"Is each one always, sometimes or never true?" }, ASNR);
const MISR = {
  hlf:l => { const r = pick([5, 6, 7, 8, 9, 10]), N = r * r; return N % 2 ? null : { q:`${RX(`√{${N}} = ${N / 2}`)}.`, w:`${sqB(r)}, so ${RX(`√{${N}} = ${r}`)}.`, L:[["The number was halved"], ["The number was squared", `${N} squared is ${nS(N * N)}.`], ["The root was rounded", `${RQ(N)} is a whole number. Nothing needs rounding.`]], o:{ sig:"hlf" + N } }; },
  thr:l => { const [N, r] = pick([[27, 3], [216, 6]]); return { q:`${RX(`∛{${N}} = ${N / 3}`)}.`, w:`${cbB(r)}, so ${RX(`∛{${N}} = ${r}`)}.`, L:[["The number was divided by 3"], ["The square root was found", `${RQ(N)} is about ${Math.sqrt(N).toFixed(1)}.`], ["The number was cubed", `${N} cubed is much larger.`]], o:{ sig:"thr" + N } }; },
  sum:l => { const [a, b, r] = pick([[9, 16, 5], [36, 64, 10], [64, 36, 10], [16, 9, 5]]), s = Math.sqrt(a) + Math.sqrt(b); return { q:`${RX(`√{${a} + ${b}} = ${s}`)}.`, w:`The bar goes over ${a} + ${b}, so add first: ${RX(`√{${a + b}} = ${r}`)}.`, L:[["Each root was found first, then added"], ["The numbers were added first", `That is the right way: ${a} + ${b} = ${a + b}, and its root is ${r}.`], [`Only the ${a} was rooted`, `That would make ${Math.sqrt(a) + b}.`]], o:{ sig:"sum" + a } }; },
  bar:l => { const [a, b, r] = pick([[9, 16, 5], [36, 64, 10], [16, 9, 5], [25, 144, 13]]); return { q:`${RX(`√{${a}} + ${b} = ${r}`)}.`, w:`The bar stops after the ${a}: ${RX(`√{${a}} + ${b} = ${Math.sqrt(a)} + ${b} = ${Math.sqrt(a) + b}`)}.`, L:[[`The ${b} was put under the root as well`], [`${RQ(a)} was worked out wrongly`, `${RQ(a)} is ${Math.sqrt(a)}, but that isn’t what happened here.`], [`The ${b} was left out`, `Without it the answer would be ${Math.sqrt(a)}.`]], o:{ sig:"bar" + a } }; },
  ext:l => { const N = pick([20, 30, 50, 10, 7]), x = Math.sqrt(N).toFixed(2); return { q:`${RX(`√{${N}} = ${x}`)} exactly, because my calculator says so.`, w:`${Hq(`${x} × ${x}`)} is ${dcS(x * x)}, not ${N}. The decimals never stop, so ${RX(`√{${N}} ≈ ${x}`)}.`, L:[[`${x} was rounded, so it is only about ${RQ(N)}`], [`${RQ(N)} is a whole number`, `${N} isn’t a square number.`], [`${RQ(N)} is half of ${N}`, `Half of ${N} is ${N / 2}.`]], o:{ sig:"ext" + N } }; },
  one:l => { const [a, b] = pick([[2, 5], [3, 5], [2, 7], [3, 4], [2, 3]]); return { q:`${Hq(`(${a} × ${b})^2 = ${a} × ${b * b} = ${a * b * b}`)}.`, w:`The index belongs to the whole bracket: ${Hq(`${a}^2 × ${b}^2 = ${a * a} × ${b * b} = ${nS(a * a * b * b)}`)}.`, L:[[`Only the ${b} was squared`], ["Both numbers were squared", `That is what should happen: ${a * a} × ${b * b}.`], [`${b} was doubled`, `${b} doubled is ${2 * b}. It was squared.`]], o:{ sig:"one" + a + b } }; },
  are:l => { const n = pick([5, 6, 7, 8]), N = n * n + pick([1, 2, 3]); return { q:`${RQ(N)} is between ${n * n} and ${(n + 1) ** 2}.`, w:`${N} is between ${n * n} and ${(n + 1) ** 2}. Its root is between their roots, ${n} and ${n + 1}.`, L:[["Those are the areas, not the edges"], [`${N} isn’t between ${n * n} and ${(n + 1) ** 2}`, "It is. But which numbers is its root between?"], [`${RQ(N)} is a whole number`, `${N} isn’t a square number.`]], o:{ sig:"are" + N } }; }
};
const rtMis = misQ("rt-mis", MISR, { sweet:["hlf", "thr", "sum", "are"], mild:["hlf", "thr", "bar", "ext", "sum"], medium:["ext", "one", "bar", "are"], spicy:["ext", "one", "are"] });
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
