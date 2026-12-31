/* =====================================================================
   VISUAL PATTERNS · ORDER OF OPERATIONS: SAY WHAT YOU SEE
   STUDENT QUIZZES (2026-12-31)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/see-it-quiz/parts/*.js, what the papers of the equations
   family share (tools/equations-quiz/parts), and the card, the marking and
   the page of the linear family (tools/linear-quiz/parts). The patterns are
   the teaching tool's own file (visual-patterns/patterns.js), and the
   sentences, words and tiles are the engine of the teaching tool Order of
   Operations: Say What You See, cut from its page. Fix those in the tools,
   then re-run tools/see-it-quiz/build.py.

   Two pages, one engine (window.SIQ.scope): Visual Patterns (vp), stage 4,
   MA4-LIN-C-01; and Order of Operations: Say What You See (oo), stages 3
   and 4, MA3-MR-02 and MA4-INT-C-01. Each runs Sweet to Spicy, ten
   questions.

   Some answers are MADE: a figure is built on a grid, the new pieces of a
   figure are clicked, a number sentence is written. Any right answer is
   right: a figure is compared as a shape, wherever it is on the grid, and
   a sentence by what it says.

   The card on the left is ONE question. The panel on the right is THE
   MODEL, with Show me ▸ / ◀. Where the model of this question would give
   the answer, it is another one of the same kind, and this one's own comes
   once the question is checked. Sweet and Mild: beside the question.
   Medium: the steps on request (recorded). Spicy: only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, built or
   chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"vp", tool:"visual-patterns-student-quiz", title:"Visual Patterns", short:"Visual Patterns", mastery:"visual-patterns" }, window.SIQ || {});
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
const VP = (function(window){
/* =====================================================================
   VISUAL PATTERNS — THE PATTERN LIBRARY
   ---------------------------------------------------------------------
   ONE file, shared by the teaching tool (index.html beside it) and the
   worksheet creator (worksheet-creators/stage-4/algebra/visual-patterns.html).
   Add a pattern here and it appears in both. Plain script, no modules, so it
   works from file:// and from GitHub Pages alike: everything hangs off
   window.MMT_VP.

   A pattern is ONE function, fig(n), returning the pieces of figure n. Every
   piece has a STABLE id: the same chair has the same id in figure 3 and in
   figure 4. That is what lets "build figure 4 from figure 3" and "grow it to
   figure 10" be animations of the real thing rather than cross-fades — a
   piece that moves keeps its id and slides; a new piece pops in.

   Pieces are written in y-UP units (one unit = one tile) and flipped to
   screen coordinates once, in the helpers below, so every pattern reads like
   the graph-paper sketch it came from.

   Every counted piece carries g[] — its colour in each "way of seeing".
   K = the part that is always there, A/a = repeated units (alternating so
   each unit can be told apart), B/C/D/E/F = other families. The colours are
   the argument; nothing on screen ever writes the rule.

   LINEAR patterns must grow by the same amount every time — the test harness
   checks it. CHALLENGE patterns (spice:'challenge', nonlinear:true) carry
   their own count(n) and rule string; count(n) is used before drawing so a
   figure with a million cubes is never built.
   ===================================================================== */
(function(){
'use strict';

const H3 = Math.sqrt(3)/2;
const R3 = Math.sqrt(3);
const NS = 'http://www.w3.org/2000/svg';
function E(tag, attrs, parent){
  const e = document.createElementNS(NS, tag);
  if(attrs) for(const k in attrs) e.setAttribute(k, attrs[k]);
  if(parent) parent.appendChild(e);
  return e;
}

/* ---------- piece helpers (y-up in, screen out) ---------- */
function T(id,cx,cy,g){ return { id, t:'sq', x:cx, y:-(cy+1), g }; }
function Dt(id,x,y,g,r){ return { id, t:'dot', x, y:-y, r:r||0.3, g }; }
function St(id,x1,y1,x2,y2,g){
  const dx = x2-x1, dy = -(y2-y1);
  return { id, t:'stick', x:x1, y:-y1, L:Math.hypot(dx,dy), a:Math.atan2(dy,dx)*180/Math.PI, g };
}
function Pg(id,pts){ return { id, t:'poly', x:0, y:0, pts:pts.map(([x,y])=>[x,-y]), count:false }; }
function Cb(id,X,Y,Z,g){ return { id, t:'cube', X, Y, Z, x:(X-Z)*H3, y:(X+Z)*0.5-Y, g }; }
/* a square seat centred at (x,y), turned to sit square to its table edge (angle in degrees, y-up) */
function Se(id,x,y,ang,g,s){ return { id, t:'seat', x, y:-y, a:-(ang||0), s:s||0.44, g }; }
const alt = k => (k%2 ? 'a' : 'A');
const pol = (cx,cy,r,deg) => [cx + r*Math.cos(deg*Math.PI/180), cy + r*Math.sin(deg*Math.PI/180)];
/* a seat beside the edge P→Q, pushed out along the normal on the side away from (ox,oy) */
function seatOn(id, P, Q, ox, oy, g, off){
  off = off ?? 0.33;
  const mx=(P[0]+Q[0])/2, my=(P[1]+Q[1])/2;
  let nx=-(Q[1]-P[1]), ny=Q[0]-P[0]; const L=Math.hypot(nx,ny); nx/=L; ny/=L;
  if((mx-ox)*nx + (my-oy)*ny < 0){ nx=-nx; ny=-ny; }
  const ang = Math.atan2(Q[1]-P[1], Q[0]-P[0])*180/Math.PI;
  return Se(id, mx+nx*off, my+ny*off, ang, g);
}

/* =====================================================================
   THE PATTERNS
   ===================================================================== */
const PATTERNS = [

/* ============================== SWEET ============================== */
{ id:'dotArray', name:'Rows of dots', noun:['dot','dots'], spice:'sweet', base:'dot', align:'bottom',
  ways:['Columns of three','Three rows'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++) for(let r=0;r<3;r++) o.push(Dt(`d${k}_${r}`,k,r,[alt(k),['B','C','D'][r]],0.27));
    return o; } },

{ id:'pinwheel', name:'Pinwheel', noun:['square','squares'], spice:'sweet', base:'tile', align:'centre',
  ways:['Four arms','Rings of four'],
  fig(n){ if(n<0) return null; const o=[];
    for(let i=0;i<n;i++){
      o.push(T('A'+i,-1,i,['A',alt(i)])); o.push(T('B'+i,i,0,['B',alt(i)]));
      o.push(T('C'+i,0,-1-i,['C',alt(i)])); o.push(T('D'+i,-1-i,-1,['D',alt(i)]));
    } return o; } },

{ id:'lshape', name:'Corner', noun:['square','squares'], spice:'sweet', base:'tile', align:'bottom',
  ways:['A corner and two arms','A column and a row'],
  fig(n){ if(n<0) return null; const o=[T('c',0,0,['K','B'])];
    for(let i=1;i<=n;i++){ o.push(T('u'+i,0,i,['A','B'])); o.push(T('r'+i,i,0,['D','C'])); }
    return o; } },

{ id:'dominoes', name:'Dominoes', noun:['square','squares'], spice:'sweet', base:'sand', align:'bottom',
  ways:['Columns of two','Two rows'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++){ o.push(T(`c${k}_0`,k,0,[alt(k),'B'])); o.push(T(`c${k}_1`,k,1,[alt(k),'C'])); }
    return o; } },

{ id:'sqDots', name:'Square of dots', noun:['dot','dots'], spice:'sweet', base:'dot', align:'bottom',
  ways:['Four sides of n','Four corners, then four sides of n − 1'],
  fig(n){ if(n<0) return null; if(n===0) return [];
    const o=[Dt('BL',0,0,['A','K'],.27), Dt('BR',n,0,['B','K'],.27), Dt('TR',n,n,['C','K'],.27), Dt('TL',0,n,['D','K'],.27)];
    for(let i=1;i<n;i++){
      o.push(Dt('b'+i,i,0,['A','A'],.27)); o.push(Dt('r'+i,n,i,['B','B'],.27));
      o.push(Dt('t'+i,i,n,['C','C'],.27)); o.push(Dt('l'+i,0,i,['D','D'],.27));
    } return o; } },

{ id:'triDots', name:'Triangle of dots', noun:['dot','dots'], spice:'sweet', base:'mint', align:'bottom',
  ways:['Three sides of n','Three corners, then three sides of n − 1'],
  fig(n){ if(n<0) return null; if(n===0) return [];
    const o=[Dt('A',0,0,['A','K'],.27), Dt('B',n,0,['B','K'],.27), Dt('C',n/2,n*H3,['C','K'],.27)];
    for(let i=1;i<n;i++){
      o.push(Dt('b'+i,i,0,['A','A'],.27));
      o.push(Dt('r'+i,n-i/2,i*H3,['B','B'],.27));
      o.push(Dt('l'+i,i/2,i*H3,['C','C'],.27));
    } return o; } },

{ id:'dice', name:'Dice fives', noun:['dot','dots'], spice:'sweet', base:'rose', align:'bottom',
  ways:['Groups of five','The middles and the corners'],
  fig(n){ if(n<0) return null; const o=[], P=[[0,0],[1.7,0],[.85,.85],[0,1.7],[1.7,1.7]];
    for(let k=0;k<n;k++) P.forEach(([x,y],j)=>o.push(Dt(`d${k}_${j}`,3.2*k+x,y,[alt(k), j===2?'K':'B'],.3)));
    return o; } },

{ id:'caterpillar', name:'Caterpillar', noun:['dot','dots'], spice:'sweet', base:'mint', align:'bottom',
  ways:['A head with two feelers, and the body'],
  fig(n){ if(n<0) return null; const o=[];
    for(let i=0;i<n;i++) o.push(Dt('b'+i,i,0,[alt(i)],.33));
    o.push(Dt('head',n+.12,.18,['K'],.43));
    o.push(Dt('f1',n-.05,1.08,['K'],.16)); o.push(Dt('f2',n+.55,1.02,['K'],.16));
    return o; } },

{ id:'twoRows', name:'Two rows of dots', noun:['dot','dots'], spice:'sweet', base:'dot', align:'bottom',
  ways:['Two rows of n + 1','Two to start, then two more each time'],
  fig(n){ if(n<0) return null; const o=[];
    for(let x=0;x<=n;x++) for(let y=0;y<2;y++) o.push(Dt(`d${x}_${y}`,x,y,[y?'C':'B', x===0?'K':alt(x)],.28));
    return o; } },

{ id:'sepSquares', name:'Matchstick squares, apart', noun:['matchstick','matchsticks'], spice:'sweet', base:'stick', align:'bottom',
  ways:['Squares of four','Tops, bottoms, lefts and rights'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++){ const x=1.5*k;
      o.push(St('b'+k,x,0,x+1,0,[alt(k),'A'])); o.push(St('r'+k,x+1,0,x+1,1,[alt(k),'B']));
      o.push(St('t'+k,x+1,1,x,1,[alt(k),'C'])); o.push(St('l'+k,x,1,x,0,[alt(k),'D']));
    } return o; } },

{ id:'cubeTrain', name:'Cube train', noun:['cube','cubes'], spice:'sweet', base:'cube', align:'bottom',
  ways:['A chimney of two and a row of n'],
  fig(n){ if(n<0) return null; const o=[];
    for(let i=0;i<n;i++) o.push(Cb('r'+i,i,0,0,[alt(i)]));
    o.push(Cb('h1',0,1,0,['K'])); o.push(Cb('h2',0,2,0,['K']));
    return o; } },

/* =============================== MILD =============================== */
{ id:'tables', name:'Trapezium tables', noun:['seat','seats'], spice:'mild', base:'seat', align:'centre',
  ways:['Two end seats, then three for each table','Five seats, then three more each time','A top row, a bottom row and two ends'],
  fig(n){ if(n<0) return null;
    const h=1.3, tables=[], seats=[];
    for(let k=0;k<n;k++){
      const a=1.5*k, up=(k%2===0);
      const P = up ? [[a,0],[a+2,0],[a+1.5,h],[a+.5,h]] : [[a+.5,0],[a+1.5,0],[a+2,h],[a,h]];
      tables.push(Pg('tb'+k, P));
      const w1 = k===0 ? 'K' : alt(k);
      const top = up ? [a+1] : [a+.55, a+1.45];
      const bot = up ? [a+.55, a+1.45] : [a+1];
      top.forEach((x,i)=>seats.push(Se(`t${k}u${i}`,x,h+.33,0,[alt(k),w1,'B'])));
      bot.forEach((x,i)=>seats.push(Se(`t${k}d${i}`,x,-.33,0,[alt(k),w1,'C'])));
    }
    seats.push(seatOn('endL',[0,0],[.5,h],1,h/2,['K','K','K']));
    const a=1.5*(n-1), lastUp=((n-1)%2===0);
    seats.push(lastUp ? seatOn('endR',[a+2,0],[a+1.5,h],a+1,h/2,['K','K','K'])
                      : seatOn('endR',[a+1.5,0],[a+2,h],a+1,h/2,['K','K','K']));
    return tables.concat(seats); } },

{ id:'squareTables', name:'Square tables', noun:['seat','seats'], spice:'mild', base:'seat', align:'centre',
  ways:['Two at the ends, two for each table','A top row, a bottom row and two ends'],
  fig(n){ if(n<0) return null; const tb=[], st=[];
    for(let k=0;k<n;k++){
      tb.push(Pg('tb'+k,[[k,0],[k+1,0],[k+1,1],[k,1]]));
      st.push(Se('u'+k,k+.5,1.33,0,[alt(k),'B'])); st.push(Se('d'+k,k+.5,-.33,0,[alt(k),'C']));
    }
    st.push(Se('eL',-.33,.5,90,['K','K'])); st.push(Se('eR',n+.33,.5,90,['K','K']));
    return tb.concat(st); } },

{ id:'triTables', name:'Triangle tables', noun:['seat','seats'], spice:'mild', base:'seat', align:'centre',
  ways:['Two at the ends, one for each table','Three for the first table, then one more each time'],
  fig(n){ if(n<0) return null; const s=1.4, h=s*H3, tb=[], st=[];
    for(let k=0;k<n;k++){
      const a=k*s/2, up=(k%2===0);
      const P = up ? [[a,0],[a+s,0],[a+s/2,h]] : [[a,h],[a+s,h],[a+s/2,0]];
      tb.push(Pg('tb'+k,P));
      const w1 = k===0 ? 'K' : alt(k);
      st.push(up ? seatOn('s'+k,[a,0],[a+s,0],a+s/2,h/2,[alt(k),w1]) : seatOn('s'+k,[a,h],[a+s,h],a+s/2,h/2,[alt(k),w1]));
    }
    st.push(seatOn('eL',[0,0],[s/2,h],s/2,h/3,['K','K']));
    const a=(n-1)*s/2, lastUp=((n-1)%2===0);
    st.push(lastUp ? seatOn('eR',[a+s,0],[a+s/2,h],a+s/2,h/3,['K','K']) : seatOn('eR',[a+s/2,0],[a+s,h],a+s/2,2*h/3,['K','K']));
    return tb.concat(st); } },

{ id:'matchSquares', name:'Matchstick squares', noun:['matchstick','matchsticks'], spice:'mild', base:'stick', align:'bottom',
  ways:['One stick, then three for each square','Four for the first square, then three more each time','Tops, bottoms and uprights'],
  fig(n){ if(n<0) return null; const o=[St('v0',0,0,0,1,['K','K','D'])];
    for(let k=0;k<n;k++){ const w1 = k===0 ? 'K' : alt(k);
      o.push(St('t'+k,k,1,k+1,1,[alt(k),w1,'B'])); o.push(St('b'+k,k,0,k+1,0,[alt(k),w1,'C']));
      o.push(St('v'+(k+1),k+1,0,k+1,1,[alt(k),w1,'D'])); }
    return o; } },

{ id:'matchTriangles', name:'Matchstick triangles', noun:['matchstick','matchsticks'], spice:'mild', base:'stick', align:'bottom',
  ways:['One stick, then two for each triangle','Slanted sticks and flat sticks'],
  fig(n){ if(n<0) return null;
    const dj = j => j%2===0 ? [j/2,0,j/2+.5,H3] : [(j+1)/2,0,(j-1)/2+.5,H3];
    const o=[St('d0',...dj(0),['K','B'])];
    for(let k=0;k<n;k++){
      /* flats run right to left, so each corner gets one head */
      if(k%2===0) o.push(St('f'+k,k/2+1,0,k/2,0,[alt(k),'C']));
      else        o.push(St('f'+k,(k-1)/2+1.5,H3,(k-1)/2+.5,H3,[alt(k),'C']));
      o.push(St('d'+(k+1),...dj(k+1),[alt(k),'B']));
    } return o; } },

{ id:'arch', name:'Bridge', noun:['block','blocks'], spice:'mild', base:'tile', align:'bottom',
  ways:['The six that are always there, plus the middle','A top row and four legs'],
  fig(n){ if(n<0) return null; const m=n+1;
    const o=[T('legL0',0,0,['K','C']),T('legL1',0,1,['K','C']),T('legR0',m,0,['K','C']),T('legR1',m,1,['K','C']),T('topL',0,2,['K','B']),T('topR',m,2,['K','B'])];
    for(let i=1;i<=n;i++) o.push(T('top'+i,i,2,[alt(i),'B']));
    return o; } },

{ id:'growT', name:'Growing T', noun:['square','squares'], spice:'mild', base:'mint', align:'bottom',
  ways:['Four that never change, and n on each side','A column of four and two arms'],
  fig(n){ if(n<0) return null;
    const o=[T('s0',0,0,['K','B']),T('s1',0,1,['K','B']),T('s2',0,2,['K','B']),T('b0',0,3,['K','B'])];
    for(let i=1;i<=n;i++){ o.push(T('bl'+i,-i,3,['A','C'])); o.push(T('br'+i,i,3,['a','D'])); }
    return o; } },

{ id:'comb', name:'Comb', noun:['square','squares'], spice:'mild', base:'sand', align:'bottom',
  ways:['Two to start, then three more each time','A spine and some teeth'],
  fig(n){ if(n<0) return null; const o=[T('s0',0,0,['K','B']),T('t0',0,1,['K','C'])];
    for(let k=1;k<=n;k++){
      o.push(T('s'+(2*k-1),2*k-1,0,[alt(k),'B'])); o.push(T('s'+(2*k),2*k,0,[alt(k),'B'])); o.push(T('t'+(2*k),2*k,1,[alt(k),'C']));
    } return o; } },

{ id:'snake', name:'Staircase path', noun:['square','squares'], spice:'mild', base:'rose', align:'bottom',
  ways:['A start square, then steps of two','Squares across and squares up'],
  fig(n){ if(n<0) return null; const o=[T('c0',0,0,['K','K'])];
    for(let i=1;i<=n;i++){ o.push(T('r'+i,i,i-1,[alt(i),'B'])); o.push(T('u'+i,i,i,[alt(i),'C'])); }
    return o; } },

{ id:'uShape', name:'Letter U', noun:['square','squares'], spice:'mild', base:'tile', align:'bottom',
  ways:['A base of three and two sides of n','Two columns of n + 1 and one in the middle'],
  fig(n){ if(n<0) return null; const o=[T('b0',0,0,['K','B']),T('b1',1,0,['K','K']),T('b2',2,0,['K','C'])];
    for(let i=1;i<=n;i++){ o.push(T('L'+i,0,i,['A','B'])); o.push(T('R'+i,2,i,['D','C'])); }
    return o; } },

{ id:'train', name:'Train', noun:['square','squares'], spice:'mild', base:'sand', align:'bottom',
  ways:['An engine of five, and three for each wagon','Eight to start, then three more each time'],
  fig(n){ if(n<0) return null;
    const o=[T('e0',0,0,['K','K']),T('e1',1,0,['K','K']),T('e2',2,0,['K','K']),T('e3',0,1,['K','K']),T('e4',2,1,['K','K'])];
    for(let k=0;k<n;k++) for(let j=0;j<3;j++) o.push(T(`w${k}_${j}`,4+4*k+j,0,[alt(k), k===0?'K':alt(k)]));
    return o; } },

{ id:'mountain', name:'Mountain range', noun:['dot','dots'], spice:'mild', base:'dot', align:'bottom',
  ways:['One, then two more each time','Valleys and peaks'],
  fig(n){ if(n<0) return null; const o=[];
    for(let x=0;x<=2*n;x++) o.push(Dt('m'+x,x*.9,x%2,[x===0?'K':alt(Math.ceil(x/2)), x%2?'C':'B'],.3));
    return o; } },

{ id:'cubeWall', name:'Cube wall', noun:['cube','cubes'], spice:'mild', base:'cube', align:'bottom',
  ways:['Columns of two, plus one on top','Two rows of n, plus one on top'],
  fig(n){ if(n<0) return null; const o=[];
    for(let i=0;i<n;i++){ o.push(Cb(`b${i}`,i,0,0,[alt(i),'B'])); o.push(Cb(`t${i}`,i,1,0,[alt(i),'C'])); }
    o.push(Cb('top',0,2,0,['K','K']));
    return o; } },

{ id:'cubeBench', name:'Cube bench', noun:['cube','cubes'], spice:'mild', base:'cube', align:'bottom',
  ways:['Four that are always there, and n in the middle','A seat of n + 2 and two legs'],
  fig(n){ if(n<0) return null; const m=n+1;
    const o=[Cb('L',0,0,0,['K','C']),Cb('R',m,0,0,['K','C']),Cb('s0',0,1,0,['K','B']),Cb('sR',m,1,0,['K','B'])];
    for(let i=1;i<=n;i++) o.push(Cb('s'+i,i,1,0,[alt(i),'B']));
    return o; } },

/* ============================== MEDIUM ============================== */
{ id:'plus', name:'Plus sign', noun:['square','squares'], spice:'medium', base:'tile', align:'centre',
  ways:['A centre and four arms','A column and two arms','A centre and rings of four'],
  fig(n){ if(n<0) return null; const o=[T('c',0,0,['K','B','K'])];
    for(let i=1;i<=n;i++){
      o.push(T('u'+i,0,i,['A','B',alt(i)])); o.push(T('r'+i,i,0,['B','C',alt(i)]));
      o.push(T('d'+i,0,-i,['C','B',alt(i)])); o.push(T('l'+i,-i,0,['D','C',alt(i)]));
    } return o; } },

{ id:'xTiles', name:'Letter X', noun:['square','squares'], spice:'medium', base:'sand', align:'centre',
  ways:['A centre and four arms','Two diagonals that share the middle'],
  fig(n){ if(n<0) return null; const o=[T('c',0,0,['K','B'])];
    for(let i=1;i<=n;i++){
      o.push(T('ne'+i,i,i,['A','B'])); o.push(T('nw'+i,-i,i,['B','C']));
      o.push(T('sw'+i,-i,-i,['C','B'])); o.push(T('se'+i,i,-i,['D','C']));
    } return o; } },

{ id:'frame', name:'Picture frame', noun:['tile','tiles'], spice:'medium', base:'tile', align:'bottom',
  ways:['Four corners and four sides','Four sides, each with one corner','Two long rows and two short sides'],
  fig(n){ if(n<0) return null; const m=n+1;
    const o=[T('BL',0,0,['K','A','B']),T('BR',m,0,['K','B','B']),T('TL',0,m,['K','D','B']),T('TR',m,m,['K','C','B'])];
    for(let i=1;i<=n;i++){
      o.push(T('b'+i,i,0,['A','A','B'])); o.push(T('r'+i,m,i,['B','B','C']));
      o.push(T('t'+i,i,m,['C','C','B'])); o.push(T('l'+i,0,i,['D','D','C']));
    } return o; } },

{ id:'pool1', name:'Pool border', noun:['tile','tiles'], spice:'medium', base:'mint', align:'bottom',
  ways:['Six around the ends, and two for each metre of pool','A top row and a bottom row of n + 2, and two ends'],
  fig(n){ if(n<0) return null; const m=n+1;
    const o=[T('BL',0,0,['K','B']),T('EL',0,1,['K','K']),T('TL',0,2,['K','C']),T('BR',m,0,['K','B']),T('ER',m,1,['K','K']),T('TR',m,2,['K','C'])];
    for(let i=1;i<=n;i++){ o.push(T('b'+i,i,0,[alt(i),'B'])); o.push(T('t'+i,i,2,[alt(i),'C'])); }
    return o; } },

{ id:'pool2', name:'Wide pool border', noun:['tile','tiles'], spice:'medium', base:'tile', align:'bottom',
  ways:['Eight around the ends, and two for each metre of pool','A top row and a bottom row of n + 2, and two ends of two'],
  fig(n){ if(n<0) return null; const m=n+1;
    const o=[T('BL',0,0,['K','B']),T('EL1',0,1,['K','K']),T('EL2',0,2,['K','K']),T('TL',0,3,['K','C']),
             T('BR',m,0,['K','B']),T('ER1',m,1,['K','K']),T('ER2',m,2,['K','K']),T('TR',m,3,['K','C'])];
    for(let i=1;i<=n;i++){ o.push(T('b'+i,i,0,[alt(i),'B'])); o.push(T('t'+i,i,3,[alt(i),'C'])); }
    return o; } },

{ id:'ringChain', name:'Chain of rings', noun:['square','squares'], spice:'medium', base:'rose', align:'bottom',
  ways:['A column of three, then five for each ring','Columns of three, and a top and bottom for each ring'],
  fig(n){ if(n<0) return null; const o=[];
    for(let j=0;j<3;j++) o.push(T('c0_'+j,0,j,['K','B']));
    for(let k=0;k<n;k++){
      o.push(T('b'+k,2*k+1,0,[alt(k),'C'])); o.push(T('t'+k,2*k+1,2,[alt(k),'C']));
      for(let j=0;j<3;j++) o.push(T(`r${k}_${j}`,2*k+2,j,[alt(k),'B']));
    } return o; } },

{ id:'cubes', name:'Cube corner', noun:['cube','cubes'], spice:'medium', base:'cube', align:'bottom',
  ways:['A corner cube and three arms','A tower and two arms'],
  fig(n){ if(n<0) return null; const o=[Cb('c',0,0,0,['K','B'])];
    for(let i=1;i<=n;i++){ o.push(Cb('z'+i,0,0,i,['C','C'])); o.push(Cb('x'+i,i,0,0,['A','C'])); o.push(Cb('y'+i,0,i,0,['B','B'])); }
    return o; } },

{ id:'cubeStar', name:'Corner walls', noun:['cube','cubes'], spice:'medium', base:'cube', align:'bottom',
  ways:['A corner column of two, and two walls two cubes high','Two rows of 2n + 1, one on top of the other'],
  fig(n){ if(n<0) return null; const o=[Cb('c0',0,0,0,['K','B']),Cb('c1',0,1,0,['K','C'])];
    for(let i=1;i<=n;i++) for(let y=0;y<2;y++){
      o.push(Cb(`x${i}_${y}`,i,y,0,['A', y?'C':'B'])); o.push(Cb(`z${i}_${y}`,0,y,i,['D', y?'C':'B']));
    } return o; } },

{ id:'sun', name:'Sunburst', noun:['dot','dots'], spice:'medium', base:'sun', align:'centre',
  ways:['A centre and six rays','Three lines through the middle'],
  fig(n){ if(n<0) return null; const o=[Dt('c',0,0,['K','K'],.32)], R=['A','B','C','D','E','F'], L=['B','C','D','B','C','D'];
    for(let r=0;r<6;r++) for(let i=1;i<=n;i++){ const [x,y]=pol(0,0,i*.95,60*r); o.push(Dt(`r${r}_${i}`,x,y,[R[r],L[r]],.3)); }
    return o; } },

{ id:'houses', name:'Matchstick houses', noun:['matchstick','matchsticks'], spice:'medium', base:'stick', align:'bottom',
  ways:['One wall, then five for each house','Roofs on top of a row of squares','Six for the first house, then five more each time'],
  fig(n){ if(n<0) return null; const o=[St('v0',0,0,0,1,['K','D','K'])];
    for(let k=0;k<n;k++){ const w2 = k===0 ? 'K' : alt(k);
      o.push(St('f'+k,k,0,k+1,0,[alt(k),'D',w2])); o.push(St('c'+k,k,1,k+1,1,[alt(k),'D',w2]));
      o.push(St('v'+(k+1),k+1,0,k+1,1,[alt(k),'D',w2]));
      o.push(St('rl'+k,k,1,k+.5,1+H3,[alt(k),'B',w2])); o.push(St('rr'+k,k+.5,1+H3,k+1,1,[alt(k),'B',w2]));
    } return o; } },

{ id:'fence', name:'Matchstick fence', noun:['matchstick','matchsticks'], spice:'medium', base:'stick', align:'bottom',
  ways:['One post, then a post and three rails each time','Posts and rails'],
  fig(n){ if(n<0) return null; const o=[St('p0',0,0,0,1.6,['K','D'])];
    for(let k=0;k<n;k++){
      [.35,.8,1.25].forEach((y,j)=>o.push(St(`r${k}_${j}`,k,y,k+1,y,[alt(k),'B'])));
      o.push(St('p'+(k+1),k+1,0,k+1,1.6,[alt(k),'D']));
    } return o; } },

{ id:'panes', name:'Window panes', noun:['matchstick','matchsticks'], spice:'medium', base:'stick', align:'bottom',
  ways:['Two, then five more each time','Three rows of n and n + 1 columns of two'],
  fig(n){ if(n<0) return null; const o=[St('v0_0',0,0,0,1,['K','C']),St('v0_1',0,1,0,2,['K','C'])];
    for(let k=0;k<n;k++){
      for(let y=0;y<3;y++) o.push(St(`h${k}_${y}`,k,y,k+1,y,[alt(k),'B']));
      o.push(St(`v${k+1}_0`,k+1,0,k+1,1,[alt(k),'C'])); o.push(St(`v${k+1}_1`,k+1,1,k+1,2,[alt(k),'C']));
    } return o; } },

{ id:'hexChain', name:'Matchstick hexagons', noun:['matchstick','matchsticks'], spice:'medium', base:'stick', align:'centre',
  ways:['One stick, then five for each hexagon','Six for the first hexagon, then five more each time'],
  fig(n){ if(n<0) return null;
    const v=(k,d)=>pol(k*R3,0,1,d);
    const o=[St('L0',...v(0,210),...v(0,150),['K','K'])];
    for(let k=0;k<n;k++){ const w1 = k===0 ? 'K' : alt(k);
      o.push(St('tl'+k,...v(k,150),...v(k,90),[alt(k),w1])); o.push(St('tr'+k,...v(k,90),...v(k,30),[alt(k),w1]));
      o.push(St('rt'+k,...v(k,330),...v(k,30),[alt(k),w1]));
      o.push(St('br'+k,...v(k,330),...v(k,270),[alt(k),w1])); o.push(St('bl'+k,...v(k,270),...v(k,210),[alt(k),w1]));
    } return o; } },

{ id:'hexTables', name:'Hexagon tables', noun:['seat','seats'], spice:'medium', base:'seat', align:'centre',
  ways:['Two at the ends, four for each table','Top seats, bottom seats and two ends'],
  fig(n){ if(n<0) return null; const tb=[], st=[];
    const v=(k,d)=>pol(k*R3,0,1,d);
    for(let k=0;k<n;k++){
      tb.push(Pg('tb'+k,[30,90,150,210,270,330].map(d=>v(k,d))));
      const cx=k*R3;
      st.push(seatOn('tl'+k,v(k,150),v(k,90),cx,0,[alt(k),'B'],.3)); st.push(seatOn('tr'+k,v(k,90),v(k,30),cx,0,[alt(k),'B'],.3));
      st.push(seatOn('bl'+k,v(k,270),v(k,210),cx,0,[alt(k),'C'],.3)); st.push(seatOn('br'+k,v(k,330),v(k,270),cx,0,[alt(k),'C'],.3));
    }
    st.push(seatOn('eL',v(0,150),v(0,210),0,0,['K','K'],.3));
    st.push(seatOn('eR',v(n-1,30),v(n-1,330),(n-1)*R3,0,['K','K'],.3));
    return tb.concat(st); } },

/* =============================== SPICY =============================== */
{ id:'vdots', name:'V of dots', noun:['dot','dots'], spice:'spicy', base:'dot', align:'bottom',
  ways:['The point and two arms','One long arm and one short arm'],
  fig(n){ if(n<1) return null; const o=[Dt('v',0,0,['K','B'])];   /* figure 0 would need −1 dots */
    for(let i=1;i<n;i++){ o.push(Dt('L'+i,-i,i,['A','B'])); o.push(Dt('R'+i,i,i,['D','C'])); }
    return o; } },

{ id:'xDots', name:'X of dots', noun:['dot','dots'], spice:'spicy', base:'rose', align:'centre',
  ways:['A centre and four arms','Two diagonals that share the middle'],
  fig(n){ if(n<1) return null; const o=[Dt('c',0,0,['K','B'],.3)];   /* figure 0 would need −3 dots */
    for(let i=1;i<n;i++){
      o.push(Dt('ne'+i,i*.9,i*.9,['A','B'],.3)); o.push(Dt('nw'+i,-i*.9,i*.9,['B','C'],.3));
      o.push(Dt('sw'+i,-i*.9,-i*.9,['C','B'],.3)); o.push(Dt('se'+i,i*.9,-i*.9,['D','C'],.3));
    } return o; } },

{ id:'stairOutline', name:'Staircase outline', noun:['matchstick','matchsticks'], spice:'spicy', base:'stick', align:'bottom',
  ways:['A floor, a wall, treads and risers — n of each','Up the steps, then back along the wall and floor'],
  fig(n){ if(n<0) return null; const o=[];
    for(let i=0;i<n;i++){
      o.push(St('f'+i,i+1,0,i,0,['A','C']));
      o.push(St('r'+i,i,i,i,i+1,['B','B']));
      o.push(St('t'+i,i,i+1,i+1,i+1,['C','B']));
      o.push(St('w'+i,n,i,n,i+1,['D','C']));
    } return o; } },

/* ===================== CHALLENGE — NOT LINEAR ===================== */
{ id:'stairs', name:'Staircase', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'mint', align:'bottom',
  rule:'n(n + 1) ÷ 2', count:n=>n*(n+1)/2,
  ways:['Columns of 1, 2, 3, …','Rows'],
  fig(n){ if(n<0) return null; const o=[];
    for(let x=0;x<n;x++) for(let y=0;y<=x;y++) o.push(T(`c${x}_${y}`,x,y,[alt(x),y%2?'C':'B']));
    return o; } },

{ id:'squares', name:'Growing squares', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'tile', align:'bottom',
  rule:'n²', count:n=>n*n,
  ways:['n rows of n','Layers of odd numbers: 1, 3, 5, …'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++) for(let y=0;y<=k;y++) for(let x=0;x<=k;x++){ if(Math.max(x,y)!==k) continue; o.push(T(`c${x}_${y}`,x,y,[y%2?'C':'B',alt(k)])); }
    return o; } },

{ id:'rects', name:'Growing rectangles', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'sand', align:'bottom',
  rule:'n(n + 1)', count:n=>n*(n+1),
  ways:['n rows of n + 1','A square and one more column'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<=n;k++) for(let y=0;y<n;y++) for(let x=0;x<=n;x++){
      const layer=Math.max(x, y+1); if(layer!==k) continue;
      o.push(T(`c${x}_${y}`,x,y,[y%2?'C':'B', x===n?'K':'B']));
    } return o; } },

{ id:'pyramid', name:'Step pyramid', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'tile', align:'bottom',
  rule:'(n + 1)²', count:n=>(n+1)*(n+1),
  ways:['Layers','Two staircases'],
  fig(n){ if(n<0) return null; const o=[];
    for(let x=0;x<=2*n;x++){ const h=Math.min(x+1,2*n+1-x); for(let y=0;y<h;y++) o.push(T(`c${x}_${y}`,x,y,[y%2?'C':'B', x<=n?'B':'C'])); }
    return o; } },

{ id:'diamond', name:'Diamond', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'rose', align:'centre',
  rule:'n² + (n − 1)²', count:n=>n<1?0:n*n+(n-1)*(n-1),
  ways:['A big square and a smaller square, woven together','Rings around the middle'],
  fig(n){ if(n<1) return null; const o=[];
    for(let r=0;r<n;r++) for(let x=-r;x<=r;x++) for(let y=-r;y<=r;y++){
      if(Math.abs(x)+Math.abs(y)!==r) continue;
      o.push(T(`c${x}_${y}`,x,y,[((x+y+n+1)%2===0)?'B':'C', r===0?'K':alt(r)]));
    } return o; } },

{ id:'squareTail', name:'Square with a tail', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'mint', align:'bottom',
  rule:'n² + n + 1', count:n=>n*n+n+1,
  ways:['A square of n² and a tail of n + 1'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++) for(let y=0;y<=k;y++) for(let x=0;x<=k;x++){ if(Math.max(x,y)!==k) continue; o.push(T(`s${x}_${y}`,x,y,['B'])); }
    for(let i=0;i<=n;i++) o.push(T('t'+i,n+i,0,['C']));
    return o; } },

{ id:'cornerless', name:'Square missing a corner', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'sand', align:'bottom',
  rule:'(n + 1)² − 1', count:n=>(n+1)*(n+1)-1,
  ways:['A whole square, with one taken away','Layers'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<=n;k++) for(let y=0;y<=k;y++) for(let x=0;x<=k;x++){
      if(Math.max(x,y)!==k) continue; if(x===n && y===n) continue;
      o.push(T(`c${x}_${y}`,x,y,['B',alt(k)]));
    } return o; } },

{ id:'twoBlocks', name:'Two blocks', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'mint', align:'bottom',
  rule:'2n² + 2n + 3', count:n=>n<1?0:2*n*n+2*n+3,
  credit:'Adapted from visualpatterns.org (Fawn Nguyen, CC BY 4.0)',
  ways:['Two blocks of n × (n + 1), and three more'],
  fig(n){ if(n<1) return null; const o=[];
    for(let k=0;k<=n;k++) for(let y=0;y<n;y++) for(let x=0;x<=n;x++){ if(Math.max(x,y)!==k) continue; o.push(T(`L${x}_${y}`,x,y,['B'])); }
    for(let k=0;k<=n;k++) for(let j=0;j<=n;j++) for(let i=0;i<n;i++){ if(Math.max(i,j)!==k) continue; o.push(T(`U${i}_${j}`,n+1+i,n+j,['C'])); }
    o.push(T('pole',0,n,['K'])); o.push(T('link',n+1,n-1,['K'])); o.push(T('nub',n,2*n,['K']));
    return o; } },

{ id:'triangleDots', name:'Triangle numbers', noun:['dot','dots'], spice:'challenge', nonlinear:true, base:'dot', align:'bottom',
  rule:'n(n + 1) ÷ 2', count:n=>n*(n+1)/2,
  ways:['Rows of 1, 2, 3, …','Diagonals'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++) for(let j=0;j<=k;j++){ const i=k-j; o.push(Dt(`d${i}_${j}`,i+j/2,j*H3,[j%2?'C':'B',alt(k)],.3)); }
    return o; } },

{ id:'hexDots', name:'Hexagon numbers', noun:['dot','dots'], spice:'challenge', nonlinear:true, base:'sun', align:'centre',
  rule:'3n² − 3n + 1', count:n=>n<1?0:3*n*n-3*n+1,
  ways:['A centre and rings of six, twelve, eighteen, …'],
  fig(n){ if(n<1) return null; const o=[];
    for(let r=0;r<n;r++) for(let q=-r;q<=r;q++) for(let s=-r;s<=r;s++){
      if(Math.max(Math.abs(q),Math.abs(s),Math.abs(q+s))!==r) continue;
      o.push(Dt(`h${q}_${s}`,q+s/2,s*H3,[r===0?'K':alt(r)],.3));
    } return o; } },

{ id:'matchGrid', name:'Matchstick grid', noun:['matchstick','matchsticks'], spice:'challenge', nonlinear:true, base:'stick', align:'bottom',
  rule:'2n(n + 1)', count:n=>2*n*(n+1),
  ways:['Horizontal sticks and vertical sticks'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++){
      for(let x=0;x<=k;x++) for(let y=0;y<=k+1;y++){ if(Math.max(x+1,y)!==k+1) continue; o.push(St(`h${x}_${y}`,x,y,x+1,y,['B'])); }
      for(let x=0;x<=k+1;x++) for(let y=0;y<=k;y++){ if(Math.max(x,y+1)!==k+1) continue; o.push(St(`v${x}_${y}`,x,y,x,y+1,['C'])); }
    } return o; } },

{ id:'matchTriTri', name:'Triangle of matchstick triangles', noun:['matchstick','matchsticks'], spice:'challenge', nonlinear:true, base:'stick', align:'bottom',
  rule:'3n(n + 1) ÷ 2', count:n=>3*n*(n+1)/2,
  ways:['Small triangles of three, row by row'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++) for(let j=0;j<=k;j++){ const i=k-j, x=i+j/2, y=j*H3;
      o.push(St(`b${i}_${j}`,x+1,y,x,y,[alt(j)])); o.push(St(`l${i}_${j}`,x,y,x+.5,y+H3,[alt(j)])); o.push(St(`r${i}_${j}`,x+.5,y+H3,x+1,y,[alt(j)]));
    } return o; } },

{ id:'cubeCube', name:'Cube of cubes', noun:['cube','cubes'], spice:'challenge', nonlinear:true, base:'cube', align:'bottom',
  rule:'n³', count:n=>n*n*n,
  ways:['n layers of n²'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++) for(let y=0;y<=k;y++) for(let x=0;x<=k;x++) for(let z=0;z<=k;z++){
      if(Math.max(x,y,z)!==k) continue; o.push(Cb(`c${x}_${y}_${z}`,x,y,z,[alt(y)]));
    } return o; } },

{ id:'cubePyramid', name:'Cube pyramid', noun:['cube','cubes'], spice:'challenge', nonlinear:true, base:'cube', align:'bottom',
  rule:'1² + 2² + 3² + … + n²', count:n=>n*(n+1)*(2*n+1)/6,
  ways:['Layers of square numbers'],
  fig(n){ if(n<0) return null; const o=[];
    for(let k=0;k<n;k++) for(let y=0;y<=k;y++){ const side=k-y; for(let x=0;x<=side;x++) for(let z=0;z<=side;z++){
      if(Math.max(x,z)!==side) continue; o.push(Cb(`c${x}_${y}_${z}`,x,y,z,[alt(y)]));
    } } return o; } },

{ id:'doubling', name:'Doubling', noun:['square','squares'], spice:'challenge', nonlinear:true, base:'rose', align:'bottom',
  rule:'2ⁿ⁻¹  (doubling each time)', count:n=>n<1?0:Math.pow(2,n-1),
  ways:['Two copies of the figure before'],
  fig(n){ if(n<1) return null; let P=[[0,0]], w=1, h=1;
    for(let s=2;s<=n;s++){ const c=P.length; for(let i=0;i<c;i++){ const [x,y]=P[i]; P.push(s%2===0 ? [x+w,y] : [x,y+h]); } if(s%2===0) w*=2; else h*=2; }
    const half = P.length/2;
    return P.map(([x,y],i)=>T('d'+i,x,y,[n>1 && i>=half ? 'C' : 'B'])); } }
];

/* ---------- colours ---------- */
const PAL = {
  tile: { light:'#eaf3ff', mid:'#c9e0fb', side:'#93bbee', dark:'#2f63c9' },
  sand: { light:'#fbf1e2', mid:'#efd3a6', side:'#dfb371', dark:'#9a6b25' },
  mint: { light:'#e4f8f3', mid:'#aee8db', side:'#74d3bf', dark:'#23856f' },
  rose: { light:'#fdecef', mid:'#f9c6d0', side:'#f29aac', dark:'#b4234a' },
  sun:  { light:'#fff3d6', mid:'#fcd77a', side:'#f6bd3f', dark:'#a86a07' },
  seat: { light:'#ead8c6', mid:'#a8754c', side:'#8d5f39', dark:'#5a3920' },
  dot:  { light:'#e0e7ff', mid:'#6d82ef', side:'#4f63d8', dark:'#1e2f8a' },
  stick:{ light:'#fdecc8', mid:'#f3c770', side:'#e2a446', dark:'#9a5b13', head:'#d62828' },
  cube: { light:'#e8f1ff', mid:'#a9c9f6', side:'#6c9fe4', dark:'#1e3f8f' },
  ink:  { light:'#f3f4f6', mid:'#e5e7eb', side:'#c9ced6', dark:'#111827', head:'#111827' },
  K:    { light:'#f1ecff', mid:'#c4b5fd', side:'#a78bfa', dark:'#5b21b6' },
  A:    { light:'#ffedd5', mid:'#fdba74', side:'#fb923c', dark:'#c2410c' },
  a:    { light:'#fef3c7', mid:'#fbbf24', side:'#f59e0b', dark:'#92400e' },
  B:    { light:'#dcfce7', mid:'#86efac', side:'#4ade80', dark:'#15803d' },
  C:    { light:'#fce7f3', mid:'#f9a8d4', side:'#f472b6', dark:'#be185d' },
  D:    { light:'#e0f2fe', mid:'#7dd3fc', side:'#38bdf8', dark:'#0369a1' },
  E:    { light:'#fee2e2', mid:'#fca5a5', side:'#f87171', dark:'#b91c1c' },
  F:    { light:'#e0e7ff', mid:'#a5b4fc', side:'#818cf8', dark:'#3730a3' },
  N:    { light:'#ffedd5', mid:'#fb923c', side:'#f97316', dark:'#9a3412' }
};
const TABLE = { fill:'#d3e8fb', stroke:'#3f7fc2' };
const TABLE_INK = { fill:'#f3f4f6', stroke:'#111827' };

const SPICE_ORDER = ['sweet','mild','medium','spicy','challenge'];
const SPICE_NAME = { sweet:'Sweet', mild:'Mild', medium:'Medium', spicy:'Spicy', challenge:'Challenge' };

/* ---------- geometry ---------- */
function elBox(e){
  switch(e.t){
    case 'sq':   return [e.x, e.x+1, e.y, e.y+1];
    case 'dot':  return [e.x-e.r, e.x+e.r, e.y-e.r, e.y+e.r];
    case 'seat': { const r=e.s*0.72; return [e.x-r, e.x+r, e.y-r, e.y+r]; }
    case 'stick':{
      const r=e.a*Math.PI/180, x2=e.x+e.L*Math.cos(r), y2=e.y+e.L*Math.sin(r), w=.09;
      return [Math.min(e.x,x2)-w, Math.max(e.x,x2)+w, Math.min(e.y,y2)-w, Math.max(e.y,y2)+w];
    }
    case 'poly':{ const xs=e.pts.map(p=>p[0]), ys=e.pts.map(p=>p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; }
    case 'cube': return [e.x-H3, e.x+H3, e.y-1, e.y+1];
  }
}
function elCentre(e){
  switch(e.t){
    case 'sq': return [e.x+.5, e.y+.5];
    case 'stick':{ const r=e.a*Math.PI/180; return [e.x+e.L/2*Math.cos(r), e.y+e.L/2*Math.sin(r)]; }
    case 'poly':{ const b=elBox(e); return [(b[0]+b[1])/2,(b[2]+b[3])/2]; }
    case 'cube': return [e.x, e.y-.15];
    default: return [e.x, e.y];
  }
}
function boxOf(els){
  if(!els || !els.length) return null;
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const e of els){ const b=elBox(e); x0=Math.min(x0,b[0]); x1=Math.max(x1,b[1]); y0=Math.min(y0,b[2]); y1=Math.max(y1,b[3]); }
  return { minX:x0, maxX:x1, minY:y0, maxY:y1, w:x1-x0, h:y1-y0 };
}

/* A matchstick's head goes at whichever end is clear of the heads already
   placed. Sticks are visited in the order the pattern built them, and every
   figure's sticks are the figure before's plus new ones (patterns build in
   growth order), so a head never changes ends as the pattern grows. */
function placeHeads(els){
  if(!els) return els;
  const heads=[];
  for(const e of els){
    if(e.t!=='stick') continue;
    const r=e.a*Math.PI/180, cs=Math.cos(r), sn=Math.sin(r);
    const atEnd=[e.x+(e.L-.19)*cs, e.y+(e.L-.19)*sn], atStart=[e.x+.19*cs, e.y+.19*sn];
    const near=p=>heads.reduce((m,h)=>Math.min(m,Math.hypot(h[0]-p[0],h[1]-p[1])), 9);
    e.headAtStart = near(atEnd) < .5 && near(atStart) > near(atEnd);
    heads.push(e.headAtStart ? atStart : atEnd);
  }
  return els;
}

/* ---------- figures, counts and rules ---------- */
const CACHE = new Map();
function figure(p, n){
  if(n==null) return [];
  const key = p.id+':'+n;
  if(!CACHE.has(key)){
    if(CACHE.size > 4000) CACHE.clear();
    CACHE.set(key, placeHeads(p.fig(n)));
  }
  return CACHE.get(key);
}
function countOf(p, n){
  if(n==null) return null;
  if(p.count) return (p.nonlinear && p.fig(0)===null && n<1) ? null : p.count(n);
  const f = figure(p, n);
  return f ? f.filter(e=>e.count!==false).length : null;
}
/* pieces that would be DRAWN (including tables) — used to refuse a figure too big to build */
function sizeOf(p, n){
  if(p.count){ const c=p.count(n); return c==null ? 0 : c; }
  const f = figure(p, n); return f ? f.length : 0;
}
/* the rule, written for the answer key: "3n + 2", "4n", "n + 6", "2n − 1" */
function ruleOf(p){
  if(p.rule) return p.rule;
  const c1=countOf(p,1), c2=countOf(p,2), m=c2-c1, b=c1-m;
  let s = (m===1 ? '' : String(m)) + 'n';
  if(b>0) s += ' + ' + b; else if(b<0) s += ' − ' + (-b);
  return s;
}
function slope(p){ return p.nonlinear ? null : countOf(p,2)-countOf(p,1); }
function intercept(p){ return p.nonlinear ? null : countOf(p,1)-slope(p); }

/* ---------- drawing (shared by the board, the gallery and the worksheet) ---------- */
function drawEl(e, parent){
  const g = E('g', { class:'el' });
  g.dataset.id = e.id;
  const inner = E('g', { class:'inner' }, g);
  switch(e.t){
    case 'sq':
      E('rect', { class:'shp', x:.035, y:.035, width:.93, height:.93, rx:.1, 'stroke-width':2.2 }, inner); break;
    case 'dot':
      E('circle', { class:'shp', cx:0, cy:0, r:e.r, 'stroke-width':1.8 }, inner); break;
    case 'seat':{
      const r = E('g', { transform:`rotate(${e.a})` }, inner);
      E('rect', { class:'shp', x:-e.s/2, y:-e.s/2, width:e.s, height:e.s, rx:e.s*.16, 'stroke-width':1.8 }, r);
      break;
    }
    case 'stick':{
      const r = E('g', { transform:`rotate(${e.a})` }, inner);
      E('rect', { class:'shp', x:.06, y:-.066, width:e.L-.12, height:.132, rx:.066, 'stroke-width':1.3 }, r);
      E('ellipse', { class:'head', cx:e.headAtStart ? .19 : e.L-.19, cy:0, rx:.1, ry:.088, 'stroke-width':1 }, r);
      break;
    }
    case 'poly':
      E('polygon', { class:'deco', points:e.pts.map(p=>p.join(',')).join(' '), fill:TABLE.fill, stroke:TABLE.stroke, 'stroke-width':2, 'stroke-linejoin':'round' }, inner); break;
    case 'cube':{
      const P=(x,y,z)=>[((x-z)*H3).toFixed(4), ((x+z)*.5-y).toFixed(4)].join(',');
      E('polygon', { class:'cf top',   points:[P(0,1,0),P(1,1,0),P(1,1,1),P(0,1,1)].join(' '), 'stroke-width':1.5, 'stroke-linejoin':'round' }, inner);
      E('polygon', { class:'cf left',  points:[P(0,0,1),P(1,0,1),P(1,1,1),P(0,1,1)].join(' '), 'stroke-width':1.5, 'stroke-linejoin':'round' }, inner);
      E('polygon', { class:'cf right', points:[P(1,0,0),P(1,1,0),P(1,1,1),P(1,0,1)].join(' '), 'stroke-width':1.5, 'stroke-linejoin':'round' }, inner);
      break;
    }
  }
  /* outlines keep their width at any scale (the board, the gallery, the paper) */
  g.querySelectorAll('.shp,.head,.deco,.cf').forEach(x=>x.setAttribute('vector-effect','non-scaling-stroke'));
  g.style.transform = `translate(${e.x}px,${e.y}px)`;
  g._el = e;
  if(parent) parent.appendChild(g);
  return g;
}
function paintEl(g, key, faded){
  const e = g._el;
  g.style.opacity = faded ? '.22' : '';
  if(e.t==='poly'){
    const t = key==='ink' ? TABLE_INK : TABLE;
    const p = g.querySelector('.deco'); p.style.fill=t.fill; p.style.stroke=t.stroke;
    return;
  }
  const c = PAL[key] || PAL.tile;
  if(e.t==='cube'){
    g.querySelector('.top').style.fill = key==='ink' ? '#ffffff' : c.light;
    g.querySelector('.left').style.fill = key==='ink' ? '#e5e7eb' : c.mid;
    g.querySelector('.right').style.fill = key==='ink' ? '#b8bec8' : c.side;
    g.querySelectorAll('.cf').forEach(p=>p.style.stroke = c.dark);
    return;
  }
  const shp = g.querySelector('.shp');
  shp.style.fill = (key==='ink' && e.t==='seat') ? '#9ca3af' : c.mid;
  shp.style.stroke = c.dark;
  if(e.t==='stick'){ const h = g.querySelector('.head'); h.style.fill = c.head || c.dark; h.style.stroke = c.dark; }
}
/* draw a whole figure into a group: tables first, then pieces; cubes back to front */
function drawFigure(els, parent, key){
  const isCube = els.length && els.find(e=>e.t==='cube');
  const ord = isCube ? [...els].sort((a,b)=>(a.X+a.Y+a.Z)-(b.X+b.Y+b.Z) || a.Y-b.Y)
                     : [...els].sort((a,b)=>(a.count===false?0:1)-(b.count===false?0:1));
  ord.forEach(e=>{ const g = drawEl(e, parent); if(key) paintEl(g, key, false); g.style.transform = ''; g.setAttribute('transform', `translate(${e.x},${e.y})`); });
}

window.MMT_VP = { PATTERNS, PAL, TABLE, SPICE_ORDER, SPICE_NAME, H3, E,
  figure, countOf, sizeOf, ruleOf, slope, intercept, elBox, elCentre, boxOf, drawEl, paintEl, drawFigure, placeHeads };
})();

return window.MMT_VP;
})({});
const OO = (function(){
  "use strict";

  /* =====================================================================
     ORDER OF OPERATIONS — SAY WHAT YOU SEE (engine, no DOM)

     An expression is a DESCRIPTION OF A PICTURE. "5 + 3 × 5" says
     "5, and 3 groups of 5". The 3 is never tiles: it counts groups. So
     "3 × 5" is ONE amount before anything is added to it, and that is the
     whole reason the multiplication is "done first".

     Division reads the same way, as a fraction of an amount:
     "10 − 4 ÷ 2" is "10 take away HALF OF 4" — "half of 4" is one amount,
     exactly as "3 groups of 5" is. "(10 − 4) ÷ 2" is a different sentence:
     "half of (10 take away 4)".

     Model: the expression is a tree. A node in the AMOUNT role is drawn as
     tiles; a node in the COUNT role (how many groups / how many equal parts)
     is never drawn as tiles. Each press of Next reduces exactly one node
     (post-order, left first — which IS the conventional order), and every
     tile keeps a stable id so the picture can move rather than redraw.
     ===================================================================== */

  const T = 40, GP = 10, P = T + GP;          /* tile, gap, pitch (SVG units) */



  let SEQ = 0;
  const nid = () => "n" + (SEQ++);
  const sgn = v => v > 0 ? 1 : (v < 0 ? -1 : 0);
  const MINUS = "−";
  const fmt = v => (v < 0 ? MINUS : "") + Math.abs(v);
  const clone = o => JSON.parse(JSON.stringify(o));

  function err(m){ const e = new Error(m); e.oo = true; return e; }

  /* ------------------------------------------------------------ parsing */
  function tokenize(src){
    const s = String(src)
      .replace(/[−–—]/g, "-")
      .replace(/[×xX*·∙]/g, "*")
      .replace(/[÷:\/]/g, "/")
      .replace(/[\[{]/g, "(").replace(/[\]}]/g, ")")
      .replace(/\s+/g, "");
    if(!s) throw err("Type an expression first.");
    if(s.length > 60) throw err("That is too long to picture — keep it to a few numbers.");
    const out = []; let i = 0;
    while(i < s.length){
      const c = s[i];
      if(/\d/.test(c)){
        let j = i; while(j < s.length && /\d/.test(s[j])) j++;
        out.push({k:"n", v:parseInt(s.slice(i, j), 10)}); i = j; continue;
      }
      if("+-*/()".includes(c)){ out.push({k:c}); i++; continue; }
      if(c === "." || c === ",") throw err("Whole numbers only — a tile cannot be cut into pieces.");
      if(c === "^") throw err("Powers are not part of this tool — try + − × ÷ and brackets.");
      if(c === "=") throw err("Leave off the equals sign — just the expression.");
      throw err("“" + c + "” is not something the tiles can show.");
    }
    return out;
  }

  function parse(src){
    const toks = tokenize(src); let p = 0;
    const peek = () => toks[p], eat = () => toks[p++];
    function expr(){
      let n = term();
      while(peek() && (peek().k === "+" || peek().k === "-")){
        const op = eat().k; n = {t:"op", op, a:n, b:term(), id:nid()};
      }
      return n;
    }
    function term(){
      let n = factor();
      while(peek() && (peek().k === "*" || peek().k === "/")){
        const op = eat().k; n = {t:"op", op, a:n, b:factor(), id:nid()};
      }
      return n;
    }
    function factor(){
      const t = peek();
      if(!t) throw err("The expression stops too soon — something is missing at the end.");
      if(t.k === "-"){
        eat(); const u = peek();
        if(u && u.k === "n"){ eat(); noJuxta(); return {t:"num", v:-u.v, id:nid()}; }
        throw err("Put a negative sign straight in front of a number, like −3.");
      }
      if(t.k === "n"){ eat(); noJuxta(); return {t:"num", v:t.v, id:nid()}; }
      if(t.k === "("){
        eat();
        if(peek() && peek().k === ")") throw err("There is an empty bracket.");
        const e = expr();
        if(!peek() || peek().k !== ")") throw err("A bracket is opened but never closed.");
        eat(); noJuxta();
        return {t:"grp", e, id:nid()};
      }
      if(t.k === ")") throw err("A bracket is closed but never opened.");
      throw err("Two signs in a row — put a number between them.");
    }
    function noJuxta(){
      const n = peek();
      if(n && (n.k === "(" || n.k === "n")) throw err("Write the × sign: 3 × (6 + 2), not 3(6 + 2).");
    }
    const root = expr();
    if(p < toks.length) throw err(toks[p].k === ")" ? "A bracket is closed but never opened." : "Something is left over at the end.");
    return prepare(root);
  }

  function isVal(n){ return n.t === "num" || (n.t === "pile" && !n.mix); }

  /* A bracket around a single value — (−3), (5) — is notation, not a
     grouping, so it goes at once. */
  function normalize(n){
    if(n.t === "grp"){
      n.e = normalize(n.e);
      if(isVal(n.e)){ const c = n.e; if(n.hue != null && c.hue == null) c.hue = n.hue; return c; }
      return n;
    }
    if(n.t === "op"){ n.a = normalize(n.a); n.b = normalize(n.b); }
    return n;
  }

  /* Which side of × counts the groups. A plain number does, the left one
     if both are: "3 × 5" is 3 groups of 5, but "(5 + 3) × 5" is 5 groups of
     (5 and 3) and "a fifth of 20 × 2" is 2 groups of it. Fixed once, at
     parse, so it never changes part way through. ÷ always counts parts with
     its right side. */
  function assignRoles(n){
    if(n.t === "op"){
      if(n.op === "*") n.cnt = n.a.t === "num" ? "a" : (n.b.t === "num" ? "b" : "a");
      if(n.op === "/") n.cnt = "b";
      assignRoles(n.a); assignRoles(n.b);
    } else if(n.t === "grp") assignRoles(n.e);
  }
  function topTerms(n){
    return (n.t === "op" && (n.op === "+" || n.op === "-")) ? topTerms(n.a).concat([n.b]) : [n];
  }
  /* "Bad grammar" (teacher decision 2026-10-19): a chain like 20 ÷ 5 × 2 is
     written with the brackets the convention puts in — (20 ÷ 5) × 2 — so the
     sentence says which amount is made first. Only where the reading could
     differ: a ÷ or − in a run of the same kind of sign. */
  const NONCOMM = {"-":1, "/":1};
  const cls = op => (op === "*" || op === "/") ? 2 : 1;
  function grammar(n){
    if(n.t === "grp"){ n.e = grammar(n.e); return n; }
    if(n.t !== "op") return n;
    n.a = grammar(n.a); n.b = grammar(n.b);
    if(n.a.t === "op" && cls(n.a.op) === cls(n.op) && (NONCOMM[n.op] || NONCOMM[n.a.op]))
      n.a = {t:"grp", e:n.a, id:nid(), auto:true};
    return n;
  }
  function prepare(root){
    root = normalize(grammar(root));
    assignRoles(root);
    topTerms(root).forEach((t, i) => { t.hue = i % 5; });
    markTaken(root);
    return root;
  }

  /* "24 − 2 × 3": the 6 that go are six OF THE 24 (the deck's morph), so when
     the first amount already exists as tiles the part taken away is drawn
     with its tiles from the start. Otherwise ("3 × 5 − 4", or no red tiles to
     take yet) it is drawn apart, already red, until there are tiles to take it from. */
  function markTaken(n){
    if(n.t === "grp"){ markTaken(n.e); return; }
    if(n.t !== "op") return;
    markTaken(n.a); markTaken(n.b);
    if(n.op === "-" && isVal(n.a)){
      const R = val(n.b);
      if(R !== 0 && tilesOf(n.a).filter(t => t.s === sgn(R)).length >= Math.abs(R)) n.tk = true;
    }
  }
  function lastOfSign(tiles, s, need){
    const idx = [];
    for(let i = tiles.length - 1; i >= 0 && idx.length < need; i--) if(tiles[i].s === s) idx.push(i);
    return idx.reverse().map(i => tiles[i].id);
  }
  /* The tiles a part of the tree will have once all its work is done — what
     step() will produce, run ahead on a copy. Ids are deterministic, so these
     are the very tiles that will be on the board. */
  const FUT = new Map();
  function futureTiles(n){
    const key = JSON.stringify(n);
    if(FUT.has(key)) return FUT.get(key);
    let cur = clone(n);
    for(let g = 0; g < 80; g++){ const r = step(cur); if(!r) break; cur = r.root; }
    const out = tilesOf(cur);
    if(FUT.size > 4000) FUT.clear();
    FUT.set(key, out);
    return out;
  }

  /* ------------------------------------------------------------ values */
  function val(n){
    switch(n.t){
      case "num": return n.v;
      case "pile": return n.tiles.reduce((s, t) => s + t.s, 0);
      case "grp": return val(n.e);
      case "op": {
        const a = val(n.a), b = val(n.b);
        if(n.op === "+") return a + b;
        if(n.op === "-") return a - b;
        if(n.op === "*") return a * b;
        if(b === 0) throw err("Dividing by zero cannot be drawn — there are no parts to split into.");
        if(a % b !== 0) throw err(fmt(a) + " ÷ " + fmt(b) + " does not split into equal parts of whole tiles. Try numbers that divide exactly.");
        return a / b;
      }
    }
    return 0;
  }
  function tilesOf(n){
    if(n.t === "pile") return n.tiles;
    const v = val(n), s = sgn(v), out = [];
    for(let i = 0; i < Math.abs(v); i++) out.push({id:n.id + "." + i, s});
    return out;
  }
  const countSide = n => n.cnt === "a" ? n.a : n.b;
  const amtSide = n => n.cnt === "a" ? n.b : n.a;

  /* Pairs are always formed the same way, so the picture that lines them
     up and the step that cancels them agree: the extra tiles of the larger
     colour are the FIRST ones, the paired ones are the rest. */
  function pairSplit(tiles){
    const pos = tiles.filter(t => t.s > 0), neg = tiles.filter(t => t.s < 0);
    const p = Math.min(pos.length, neg.length);
    const maj = pos.length >= neg.length ? pos : neg, mino = maj === pos ? neg : pos;
    const extras = maj.slice(0, maj.length - p), pm = maj.slice(maj.length - p);
    return {extras, pairs: pm.map((t, i) => [t, mino[i]]), p};
  }

  function firstHue(n){
    if(n.hue != null) return n.hue;
    if(n.t === "op") { const h = firstHue(n.a); return h != null ? h : firstHue(n.b); }
    if(n.t === "grp") return firstHue(n.e);
    return null;
  }

  /* ------------------------------------------------------------ the next step */
  function findNext(n, role, ck){
    if(n.t === "grp") return findNext(n.e, role, ck);
    if(n.t === "num") return null;
    if(n.t === "pile") return (n.mix && role === "amt") ? {node:n, role, ck} : null;
    let ra = role, rb = role, ca = ck, cb = ck;
    if(role !== "cnt"){
      if(n.op === "*"){ if(n.cnt === "a"){ ra = "cnt"; ca = "groups"; } else { rb = "cnt"; cb = "groups"; } }
      if(n.op === "/"){ rb = "cnt"; cb = "parts"; }
    }
    return findNext(n.a, ra, ca) || findNext(n.b, rb, cb) || {node:n, role, ck};
  }

  function kindOf(n, role){
    if(n.t === "pile") return "cancel";
    if(role === "cnt") return "count";
    if(n.op === "*") return "mul";
    if(n.op === "/") return "div";
    if(n.op === "+"){
      const sa = sgn(val(n.a)), sb = sgn(val(n.b));
      return (sa && sb && sa !== sb) ? "addmix" : "add";
    }
    const R = val(n.b); if(R === 0 || n.tk) return "sub";
    const have = tilesOf(n.a).filter(t => t.s === sgn(R)).length;
    return have >= Math.abs(R) ? "out" : "zp";
  }

  function replace(n, id, rep){
    if(n.id === id) return rep;
    if(n.t === "op"){ n.a = replace(n.a, id, rep); n.b = replace(n.b, id, rep); }
    else if(n.t === "grp") n.e = replace(n.e, id, rep);
    return n;
  }
  function findNode(n, id){
    if(!n) return null;
    if(n.id === id) return n;
    if(n.t === "op") return findNode(n.a, id) || findNode(n.b, id);
    if(n.t === "grp") return findNode(n.e, id);
    return null;
  }

  function groupCols(m, k){
    if(m >= 2 && m <= 12) return m;
    return autoCols(m * k);
  }

  function step(root){
    const f = findNext(root, "amt", null);
    if(!f) return null;
    const n = f.node, kind = kindOf(n, f.role);
    const d = {kind, id:n.id, ck:f.ck};
    let rep;
    switch(kind){
      case "count":
        rep = {t:"num", v:val(n), id:n.id};
        if(n.hue != null) rep.hue = n.hue;
        d.v = rep.v; break;
      case "mul": {
        const X = amtSide(n), k = val(countSide(n)), tx = tilesOf(X), tiles = [];
        for(let j = 0; j < Math.abs(k); j++) tx.forEach(t => tiles.push({id:n.id + "c" + j + ":" + t.id, s:k < 0 ? -t.s : t.s}));
        rep = {t:"pile", id:n.id, tiles, cols:groupCols(Math.abs(val(X)), Math.abs(k))};
        d.k = k; d.x = val(X); d.flip = k < 0; break;
      }
      case "div": {
        const X = n.a, k = val(n.b), tx = tilesOf(X), m = tx.length / Math.abs(k);
        const ak = Math.abs(k);
        rep = {t:"pile", id:n.id, tiles:tx.slice(0, m).map(t => ({id:t.id, s:k < 0 ? -t.s : t.s})),
               cols:(m >= 1 && m <= 12 && ak <= 12) ? (m < ak ? 1 : m) : null};
        d.k = k; d.x = val(X); d.flip = k < 0; break;
      }
      case "add": case "addmix":
        rep = {t:"pile", id:n.id, tiles:tilesOf(n.a).concat(tilesOf(n.b)), cols:null};
        /* joined but not cancelled: still READS as the two amounts */
        if(kind === "addmix"){ rep.mix = true; rep.ja = val(n.a); rep.jb = val(n.b); }
        d.a = val(n.a); d.b = val(n.b); break;
      case "cancel": {
        const sp = pairSplit(n.tiles);
        rep = {t:"pile", id:n.id, tiles:sp.extras, cols:null};
        d.p = sp.p; break;
      }
      case "zp": {
        const R = val(n.b), s = sgn(R), L = tilesOf(n.a);
        const z = Math.abs(R) - L.filter(t => t.s === s).length, add = [];
        for(let i = 0; i < z; i++){ add.push({id:n.id + "z" + i + "a", s}); add.push({id:n.id + "z" + i + "b", s:-s}); }
        const pile = {t:"pile", id:n.a.id, tiles:L.concat(add), zp:true, cols:null};
        if(n.a.hue != null) pile.hue = n.a.hue;
        rep = Object.assign({}, n, {a:pile});
        d.z = z; d.a = val(n.a); d.r = R; d.none = (z === Math.abs(R)); break;
      }
      case "out":
        rep = Object.assign({}, n, {tk:true});
        d.a = val(n.a); d.r = val(n.b); break;
      case "sub": {
        const R = val(n.b), L = tilesOf(n.a);
        const gone = new Set(lastOfSign(L, sgn(R), Math.abs(R)));
        rep = {t:"pile", id:n.id, tiles:L.filter(t => !gone.has(t.id)), cols:null};
        d.a = val(n.a); d.r = R; break;
      }
    }
    if(kind !== "zp" && kind !== "count" && kind !== "out"){ const h = (kind === "add" || kind === "addmix" || kind === "sub") ? firstHue(n) : n.hue; if(h != null) rep.hue = h; }
    const out = normalize(replace(clone(root), n.id, clone(rep)));
    return {root:out, d};
  }

  function countTiles(n, role){
    if(role === "cnt") return 0;
    if(n.t === "num" || n.t === "pile") return n.t === "num" ? Math.abs(n.v) : n.tiles.length;
    if(n.t === "grp") return countTiles(n.e, role);
    if(n.op === "*") return Math.abs(val(countSide(n))) * countTiles(amtSide(n), "amt");
    if(n.op === "/") return countTiles(n.a, "amt");
    return countTiles(n.a, "amt") + countTiles(n.b, "amt");
  }
  function maxCopies(n){
    if(n.t === "grp") return maxCopies(n.e);
    if(n.t !== "op") return 0;
    const own = n.op === "*" ? Math.abs(val(countSide(n))) : (n.op === "/" ? Math.abs(val(n.b)) : 0);
    return Math.max(own, maxCopies(n.a), maxCopies(n.b));
  }

  function build(src, limit){
    limit = limit || 72;
    const root = parse(src);
    const value = val(root);              /* checks every division is exact */
    const states = [root], steps = [];
    let cur = root;
    for(let g = 0; g < 80; g++){
      const r = step(cur); if(!r) break;
      steps.push(r.d); states.push(r.root); cur = r.root;
    }
    let maxT = 0, maxC = 0;
    states.forEach(s => { maxT = Math.max(maxT, countTiles(s, "amt")); maxC = Math.max(maxC, maxCopies(s)); });
    if(maxC > 10) throw err("That needs more than 10 groups or parts — too crowded to picture. Try smaller numbers.");
    if(maxT > limit) throw err("That picture would need " + maxT + " tiles — too many to see. Try smaller numbers.");
    return {src:symText(root), root, states, steps, value, maxTiles:maxT};
  }

  /* ------------------------------------------------------------ symbols */
  const OPS = {"+":"+", "-":MINUS, "*":"×", "/":"÷"};
  const HUES = ["#7c3aed", "#ea580c", "#0891b2", "#db2777", "#4f46e5"];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  function numTxt(v, lead){ return v < 0 && !lead ? "(" + fmt(v) + ")" : fmt(v); }

  function symText(n, lead, o){
    if(lead === undefined) lead = true;
    o = o || {};
    if(n.t === "pile" && n.mix) return numTxt(n.ja, lead) + " + " + numTxt(n.jb, false);
    if(n.t === "num" || n.t === "pile") return numTxt(val(n), lead);
    if(n.t === "grp") return (o.noGroups || (o.noAuto && n.auto)) ? symText(n.e, lead, o) : "(" + symText(n.e, true, o) + ")";
    return symText(n.a, lead, o) + " " + OPS[n.op] + " " + symText(n.b, false, o);
  }

  function symHTML(n, hot, lead){
    let h;
    if(n.t === "pile" && n.mix){
      h = '<span class="tk num">' + esc(numTxt(n.ja, lead)) + '</span><span class="tk op">+</span><span class="tk num">' + esc(numTxt(n.jb, false)) + "</span>";
    } else if(n.t === "num" || n.t === "pile"){
      const v = val(n);
      h = '<span class="tk num">' + esc(numTxt(v, lead)) + "</span>";
    } else if(n.t === "grp"){
      h = '<span class="tk br">(</span>' + symHTML(n.e, hot, true) + '<span class="tk br">)</span>';
    } else {
      h = symHTML(n.a, hot, lead) + '<span class="tk op">' + OPS[n.op] + "</span>" + symHTML(n.b, hot, false);
    }
    if(n.id === hot) h = '<span class="hot">' + h + "</span>";
    if(n.hue != null) h = '<span class="term" style="--h:' + HUES[n.hue] + '">' + h + "</span>";
    return h;
  }

  /* ------------------------------------------------------------ words */
  const ORD = {2:"half", 3:"a third", 4:"a quarter", 5:"a fifth", 6:"a sixth", 7:"a seventh", 8:"an eighth", 9:"a ninth", 10:"a tenth", 11:"an eleventh", 12:"a twelfth"};

  /* o.div: "frac" → "half of 10"; "share" → "one share of 10 split 2 ways".
     o.html: wrap terms in colour and the hot node in a highlight. */
  function words(n, role, o, hot){
    o = o || {}; role = role || "amt";
    const W = (m, r) => words(m, r, o, hot);
    const wrapAmt = (X, s) => X.t === "op" ? "(" + s + ")" : s;
    let h;
    const nm = v => (v < 0 && role === "amt") ? "negative " + Math.abs(v) : fmt(v);
    if(n.t === "pile" && n.mix){
      h = nm(n.ja) + " and " + nm(n.jb);
    } else if(n.t === "num" || n.t === "pile"){
      const v = val(n);
      h = (v < 0 && role === "amt") ? "negative " + Math.abs(v) : fmt(v);
    } else if(n.t === "grp"){
      h = "(" + W(n.e, role) + ")";
    } else if(n.op === "+" || n.op === "-"){
      h = W(n.a, role) + (n.op === "+" ? " and " : " take away ") + W(n.b, role);
    } else if(n.op === "*"){
      const cs = countSide(n), X = amtSide(n);
      const xw = wrapAmt(X, W(X, role === "cnt" ? "cnt" : "amt"));
      if(isVal(cs)){
        const k = val(cs);
        h = (k < 0 ? "the opposite of " : "") + Math.abs(k) + (Math.abs(k) === 1 ? " group of " : " groups of ") + xw;
      } else {
        h = wrapAmt(cs, W(cs, "cnt")) + " groups of " + xw;
      }
    } else {
      const X = n.a, xw = wrapAmt(X, W(X, role === "cnt" ? "cnt" : "amt"));
      if(isVal(n.b)){
        const k = val(n.b), ak = Math.abs(k);
        let base;
        if(o.div === "share") base = ak === 1 ? "all of " + xw : "one share of " + xw + " split " + ak + " ways";
        else base = ak === 1 ? "all of " + xw : (ORD[ak] ? ORD[ak] + " of " + xw : "one of " + ak + " equal parts of " + xw);
        h = (k < 0 ? "the opposite of " : "") + base;
      } else {
        h = "one part of " + xw + " split into " + wrapAmt(n.b, W(n.b, "cnt")) + " equal parts";
      }
    }
    if(o.html){
      if(n.id === hot) h = '<span class="hotw">' + h + "</span>";
      if(n.hue != null) h = '<span class="term" style="--h:' + HUES[n.hue] + '">' + h + "</span>";
    }
    return h;
  }
  const wordsPlain = (n, o) => words(n, "amt", Object.assign({}, o, {html:false}));

  /* ------------------------------------------------------------ cues */
  function colourName(s){ return s > 0 ? "green" : "red"; }
  function amt(v){ return v < 0 ? "negative " + Math.abs(v) : String(v); }

  function cueFor(state, d, o){
    const n = findNode(state, d.id);
    const w = n ? wordsPlain(n, o) : "";
    const W = w.charAt(0).toUpperCase() + w.slice(1);
    switch(d.kind){
      case "count":
        return d.ck === "parts"
          ? "First, how many equal parts? " + symText(n) + " counts parts, not tiles."
          : "First, how many groups? " + symText(n) + " counts groups, not tiles.";
      case "mul":
        return d.k < 0
          ? W + " is one amount. Make " + Math.abs(d.k) + " groups, put them together, then flip every tile."
          : W + " is one amount. Put the groups together — how many tiles?";
      case "div":
        return d.k < 0
          ? W + " is one amount: one of the " + Math.abs(d.k) + " equal parts, flipped."
          : W + " is one amount: one of the " + Math.abs(d.k) + " equal parts.";
      case "add": return "Now put " + amt(d.a) + " and " + amt(d.b) + " together.";
      case "addmix": return "Put " + amt(d.a) + " and " + amt(d.b) + " together — line each green tile up with a red one.";
      case "cancel": return "A green and a red make zero. Take away every zero pair — what is left?";
      case "zp":
        return (d.none ? "There are no " : "There are not enough ") + colourName(sgn(d.r)) + " tiles to take away " + amt(d.r) +
          ". Add " + d.z + " zero pair" + (d.z === 1 ? "" : "s") + " — it is still " + amt(d.a) + ".";
      case "out": return "Take " + amt(d.r) + " out of " + amt(d.a) + ".";
      case "sub": return "Take them away.";
    }
    return "";
  }

  /* ------------------------------------------------------------ the other reading */
  function precOf(op){ return (op === "*" || op === "/") ? 2 : 1; }
  function flatten(n, out){
    if(n.t === "grp" && n.e && n.auto) return flatten(n.e, out);
    if(n.t === "op"){ flatten(n.a, out); out.push(n.op); flatten(n.b, out); }
    else out.push(n);
    return out;
  }
  function hasGrp(n){ return (n.t === "grp" && !n.auto) || (n.t === "grp" && hasGrp(n.e)) || (n.t === "op" && (hasGrp(n.a) || hasGrp(n.b))); }

  /* The reading a shortcut-follower would give it:
     brackets present          → ignore the brackets
     + − mixed with × ÷        → strictly left to right
     one kind of operation     → the end grouped first (the boy with the telescope) */
  function otherReading(root){
    let kind = null, txt = null;
    if(hasGrp(root)){
      kind = "nobr"; txt = symText(root, true, {noGroups:true});
    } else {
      const f = flatten(root, []);
      const ops = f.filter((x, i) => i % 2 === 1);
      if(ops.length === 0) return null;
      const classes = new Set(ops.map(precOf));
      if(classes.size === 2){
        kind = "ltr";
        /* bracket what is written so far whenever it holds a weaker sign
           than the one about to be used — that is what "left to right" means */
        let acc = numTxt(val(f[0]), true), low = 3;
        for(let i = 1; i < f.length; i += 2){
          const pr = precOf(f[i]);
          if(low < pr) acc = "(" + acc + ")";
          acc = acc + " " + OPS[f[i]] + " " + numTxt(val(f[i + 1]), false);
          low = pr;
        }
        txt = acc;
      } else if(ops.length >= 2){
        kind = "right";
        const L = f.length;
        let head = numTxt(val(f[0]), true);
        for(let i = 1; i < L - 4; i += 2) head += " " + OPS[f[i]] + " " + numTxt(val(f[i + 1]), false);
        txt = head + " " + OPS[f[L - 4]] + " (" + numTxt(val(f[L - 3]), true) + " " + OPS[f[L - 2]] + " " + numTxt(val(f[L - 1]), false) + ")";
      } else return null;
    }
    try{
      const run = build(txt, 100);
      const same = run.value === val(root);
      if(same && kind !== "right") return null;
      return {kind, txt:run.src, run, same};
    }catch(e){ return null; }
  }

  /* ------------------------------------------------------------ layout
     Tiles only. No boxes, brackets or labels: structure is spacing, the way
     the lesson slides draw it. The symbols for each amount sit ABOVE its
     tiles and the words BELOW, so every part of the sentence points at the
     part of the picture it describes. */
  const SYMF = 58, WF = 25, INGAP = 26, CELLGAP = 70;
  function box(){ return {w:0, h:0, tiles:[]}; }
  function put(dst, src, dx, dy){ src.tiles.forEach(t => dst.tiles.push(Object.assign({}, t, {x:t.x + dx, y:t.y + dy}))); }
  function pre(b, p){ if(p) b.tiles.forEach(t => { t.id = p + t.id; }); return b; }

  /* A plain amount is drawn as the neatest rectangle it makes — 8 is 2 × 4,
     18 is 3 × 6, 24 is 3 × 8 — wider than tall; rows of 5 only when
     nothing divides it. */
  function autoCols(n){
    if(n <= 5) return Math.max(n, 1);
    let best = 0, score = 1e9;
    for(let c = 3; c <= 12; c++){
      if(n % c) continue;
      const r = n / c; if(r > c || r < 2) continue;
      const sc = Math.abs(Math.log((c / r) / 2));
      if(sc < score - 1e-9){ score = sc; best = c; }
    }
    if(best) return best;
    if(n <= 12) return Math.ceil(n / 2);
    return n <= 30 ? 5 : 10;
  }
  const DICE = {1:[[0,0]], 2:[[0,0],[1,1]], 3:[[0,0],[1,1],[2,2]], 4:[[0,0],[1,0],[0,1],[1,1]],
                5:[[0,0],[2,0],[1,1],[0,2],[2,2]], 6:[[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]]};

  function pileBox(tiles, o){
    o = o || {};
    const b = box(), n = tiles.length, om = o.omit;
    const at = (t, x, y) => { if(!om || !om.has(t.id)) b.tiles.push({id:t.id, s:t.s, x, y}); };
    if(n === 0){ b.w = T; b.h = T; return b; }
    if(o.pairs && tiles.some(t => t.s > 0) && tiles.some(t => t.s < 0)){
      /* yellow over red: each column is a zero pair, the extras come first */
      const sp = pairSplit(tiles), cols = [];
      sp.extras.forEach(t => cols.push(t.s > 0 ? {top:t} : {bot:t}));
      sp.pairs.forEach(([a, c]) => cols.push(a.s > 0 ? {top:a, bot:c} : {top:c, bot:a}));
      const per = 12, BG = 22, bands = Math.ceil(cols.length / per);
      cols.forEach((c, i) => {
        const x = (i % per) * P, y = Math.floor(i / per) * (2 * P + BG);
        if(c.top) at(c.top, x, y);
        if(c.bot) at(c.bot, x, y + P);
      });
      b.w = Math.min(cols.length, per) * P - GP; b.h = bands * 2 * P - GP + (bands - 1) * BG;
      return b;
    }
    if(o.dice && DICE[n]){
      let mx = 0, my = 0;
      DICE[n].forEach(([cx, cy], i) => { at(tiles[i], cx * P, cy * P); mx = Math.max(mx, cx); my = Math.max(my, cy); });
      b.w = (mx + 1) * P - GP; b.h = (my + 1) * P - GP;
      return b;
    }
    const c = o.cols || autoCols(n), rows = Math.ceil(n / c);
    tiles.forEach((t, i) => at(t, (i % c) * P, Math.floor(i / c) * P));
    b.w = Math.min(n, c) * P - GP; b.h = rows * P - GP;
    return b;
  }

  /* "10 ÷ 2": the ten, in two equal rows, with all but one part faded.
     Few tiles in a part and many parts → the parts are columns instead. */
  function partsBox(tiles, k){
    const b = box(), m = tiles.length / k;
    if(m === 0){ b.w = T; b.h = T; return b; }
    if(m <= 12 && k <= 12){
      const asCols = m < k;
      tiles.forEach((t, idx) => {
        const j = Math.floor(idx / m), i = idx % m;
        b.tiles.push({id:t.id, s:t.s, x:(asCols ? j : i) * P, y:(asCols ? i : j) * P, fade:j > 0});
      });
      b.w = (asCols ? k : m) * P - GP; b.h = (asCols ? m : k) * P - GP;
      return b;
    }
    const parts = [];
    for(let j = 0; j < k; j++){
      const pb = pileBox(tiles.slice(j * m, (j + 1) * m), {cols:autoCols(m)});
      if(j > 0) pb.tiles.forEach(t => { t.fade = true; });
      parts.push(pb);
    }
    return stack(parts, GP * 3);
  }

  function row(bs, gap){
    const b = box(); b.h = Math.max(...bs.map(x => x.h));
    let x = 0;
    bs.forEach((s, i) => { put(b, s, x, (b.h - s.h) / 2); x += s.w + (i < bs.length - 1 ? gap : 0); });
    b.w = x; return b;
  }
  function stack(bs, gap){
    const b = box(); b.w = Math.max(...bs.map(x => x.w));
    let y = 0;
    bs.forEach((s, i) => { put(b, s, (b.w - s.w) / 2, y); y += s.h + (i < bs.length - 1 ? gap : 0); });
    b.h = y; return b;
  }
  function grid(cells, gap){
    const k = cells.length, cw = Math.max(...cells.map(c => c.w)), ch = Math.max(...cells.map(c => c.h));
    /* up to four groups stand in one row, as the slides draw them */
    let best = k <= 4 ? k : 1, bestScore = k <= 4 ? -1 : 1e9;
    for(let c = 1; c <= k && bestScore >= 0; c++){
      const r = Math.ceil(k / c);
      if(r * c - k >= c) continue;
      const W = c * cw + (c - 1) * gap, H = r * ch + (r - 1) * gap;
      const score = Math.abs(Math.log((W / H) / 2.6));
      if(score < bestScore - 1e-9){ bestScore = score; best = c; }
    }
    const b = box(), rows = Math.ceil(k / best);
    cells.forEach((c, i) => {
      const r = Math.floor(i / best), col = i % best;
      put(b, c, col * (cw + gap) + (cw - c.w) / 2, r * (ch + gap) + (ch - c.h) / 2);
    });
    b.w = best * cw + (best - 1) * gap; b.h = rows * ch + (rows - 1) * gap;
    return b;
  }

  function subParts(n, o){
    const L = n.a, R = n.b, o0 = Object.assign({}, o, {omit:null});
    if(n.tk){
      const Rv = val(R), matched = lastOfSign(tilesOf(L), sgn(Rv), Math.abs(Rv));
      if(o.unsplit) return {L:amountBox(L, o0), R:null};
      const Lb = amountBox(L, Object.assign({}, o0, {omit:new Set(matched)}));
      /* on paper the places the taken tiles left are closed up, so what is left
         of the 10 sits right against the red part instead of across a hole */
      if(o.paper && Lb.tiles.length){
        const x0 = Math.min(...Lb.tiles.map(t => t.x)), y0 = Math.min(...Lb.tiles.map(t => t.y));
        Lb.tiles.forEach(t => { t.x -= x0; t.y -= y0; });
        Lb.w = Math.max(...Lb.tiles.map(t => t.x)) + T;
        Lb.h = Math.max(...Lb.tiles.map(t => t.y)) + T;
      }
      const map = new Map(futureTiles(R).map((t, i) => [t.id, matched[i]]));
      const Rb = amountBox(R, o0);
      Rb.tiles.forEach(t => { if(map.has(t.id)){ t.id = map.get(t.id); t.mark = true; } });
      return {L:Lb, R:Rb};
    }
    /* not out of the first amount yet: the part being taken is still red (the
       fade belongs only to the part of a fraction that is not counted) */
    const Lb = amountBox(L, o0), Rb = amountBox(R, o0);
    Rb.tiles.forEach(t => { if(!t.fade) t.mark = true; });
    return {L:Lb, R:Rb};
  }

  /* On paper there is no morph and no "24" over the group, so a part taken OUT
     of the first amount is drawn touching what is left of it, at the tiles' own
     spacing: 10 − 3 × 2 is ten tiles, six of them red. A part that cannot come
     out yet (2 × 6 − 5) stays apart. On the board the gap is kept: the labels
     and the slide need it. */
  function takeGap(n, sp, o){
    if(!o.paper || !n.tk) return INGAP;
    return sp.L.tiles.length ? GP : -sp.L.w;
  }
  function amountBox(n, o){
    const o0 = o.omit ? Object.assign({}, o, {omit:null}) : o;
    if(n.t === "num") return pileBox(tilesOf(n), {dice:Math.abs(n.v) <= 6, omit:o.omit});
    if(n.t === "pile") return pileBox(n.tiles, {cols:n.cols, pairs:n.mix || n.zp, omit:o.omit});
    if(n.t === "grp") return amountBox(n.e, o0);
    if(n.op === "+") return row([amountBox(n.a, o0), amountBox(n.b, o0)], INGAP);
    if(n.op === "-"){ const sp = subParts(n, o0); return sp.R ? row([sp.L, sp.R], takeGap(n, sp, o)) : sp.L; }
    if(n.op === "*"){
      const X = amtSide(n), k = val(countSide(n)), ak = Math.abs(k);
      if(ak === 0){ const b = box(); b.w = T; b.h = T; return b; }
      /* k groups of a plain number is an ARRAY: one row per group */
      if(X.t === "num" && Math.abs(X.v) >= 1 && Math.abs(X.v) <= 12){
        const tiles = [];
        for(let j = 0; j < ak; j++) for(let i = 0; i < Math.abs(X.v); i++) tiles.push({id:n.id + "c" + j + ":" + X.id + "." + i, s:sgn(X.v)});
        return pileBox(tiles, {cols:Math.abs(X.v)});
      }
      /* groups of anything else stand apart, so each group can be seen */
      const cells = [];
      for(let j = 0; j < ak; j++) cells.push(pre(amountBox(X, o0), n.id + "c" + j + ":"));
      return grid(cells, CELLGAP);
    }
    const X = n.a, k = Math.abs(val(n.b));
    if(isVal(X)) return partsBox(tilesOf(X), k);
    const fut = futureTiles(X), m = fut.length / k;
    const keep = new Set(fut.slice(0, m).map(t => t.id)), fs = new Set(fut.map(t => t.id));
    const b = amountBox(X, o0);
    b.tiles.forEach(t => { if(fs.has(t.id) && !keep.has(t.id)) t.fade = true; });
    return b;
  }

  function chainItems(root){
    const out = [];
    (function walk(n){
      if(n.t === "op" && (n.op === "+" || n.op === "-")){ walk(n.a); out.push({node:n.b, op:n.op, join:n}); }
      else out.push({node:n, op:null, join:null});
    })(root);
    return out;
  }
  function estW(text, kind){
    if(kind === "sym"){
      let w = 0;
      for(const c of text) w += c === " " ? .26 : (/[()]/.test(c) ? .36 : (/[0-9]/.test(c) ? .52 : .72));
      return w * SYMF;
    }
    return text.length * WF * .56;
  }

  /* Every text has a KEY (the node it names) so the page can morph it from
     where it was to where it goes, forwards or backwards; and a FROM point,
     where it first appears. A subtraction whose part comes out of the first
     amount is ONE group: "24" belongs over the whole of it, not over the 18
     that are left, and the words and symbols are written as one sentence
     centred under and over the group. In the words step the group shows the
     slide's labels instead: 24 over the whole, "2 groups of 3" under the
     red tiles — and from there they morph into the two sentences. */
  function layout(root, o){
    o = o || {};
    const M = o.measure || estW;
    const items = chainItems(root);
    const slots = [];
    for(let i = 0; i < items.length; i++){
      const it = items[i], nx = items[i + 1];
      if(nx && nx.op === "-" && nx.join.tk){
        const sp = subParts(nx.join, o);
        if(sp.R) slots.push({type:"group", L:it.node, R:nx.node, join:nx.join, op:it.op, opJoin:it.join, Lb:sp.L, Rb:sp.R});
        else slots.push({type:"single", node:it.node, op:it.op, opJoin:it.join, b:sp.L});
        i++; continue;
      }
      const b = amountBox(it.node, o);
      if(it.op === "-") b.tiles.forEach(t => { if(!t.fade) t.mark = true; });
      slots.push({type:"single", node:it.node, op:it.op, opJoin:it.join, b});
    }
    const hueOf = n => n.hue != null ? n.hue : firstHue(n);
    const GS = 18, GW = 14;
    let first = true;
    slots.forEach(sl => {
      if(sl.type === "single"){
        sl.sym = symText(sl.node, first); sl.wd = wordsPlain(sl.node, o);
        sl.box = sl.b;
        sl.w = Math.max(sl.b.w, M(sl.sym, "sym"), M(sl.wd, "word"));
      } else {
        sl.Ls = symText(sl.L, first); sl.Rs = symText(sl.R, false);
        sl.Lw = wordsPlain(sl.L, o); sl.Rw = wordsPlain(sl.R, o);
        const gg = o.paper ? takeGap(sl.join, {L:sl.Lb}, o) : Math.max(64, (M(sl.Rw, "word") - sl.Rb.w) / 2 + 34);
        sl.Rx = sl.Lb.w + gg;
        sl.box = row([sl.Lb, sl.Rb], gg);
        sl.Ry = (sl.box.h - sl.Rb.h) / 2;
        sl.symW = M(sl.Ls, "sym") + M(OPS["-"], "sym") + M(sl.Rs, "sym") + 2 * GS;
        sl.wdW = M(sl.Lw, "word") + M("take away", "word") + M(sl.Rw, "word") + 2 * GW;
        sl.w = Math.max(sl.box.w, sl.symW, sl.wdW);
      }
      first = false;
    });
    const picH = Math.max(...slots.map(s => s.box.h));
    const symY = SYMF * .9, picY = SYMF * 1.25 + 14, wordY = picY + picH + 22 + WF;
    const out = {tiles:[], texts:[], wordsTexts:[], w:0, h:0};
    const T_ = (list, t) => list.push(t);
    let x = 0;
    slots.forEach((sl, i) => {
      if(i > 0){
        const ow = OPS[sl.op], ww = sl.op === "+" ? "and" : "take away";
        const g = Math.max(M(ow, "sym"), M(ww, "word")) + 56;
        const o1 = {key:sl.opJoin.id + ":o", kind:"op", x:x + g / 2, y:symY, text:ow};
        const o2 = {key:sl.opJoin.id + ":ow", kind:"opw", x:x + g / 2, y:wordY, text:ww};
        T_(out.texts, o1); T_(out.texts, o2); T_(out.wordsTexts, o2);
        x += g;
      }
      const bx = x + (sl.w - sl.box.w) / 2, by = picY + (picH - sl.box.h) / 2, cx = x + sl.w / 2;
      put(out, sl.box, bx, by);
      if(sl.type === "single"){
        const h = hueOf(sl.node);
        T_(out.texts, {key:sl.node.id + ":s", kind:"sym", x:cx, y:symY, text:sl.sym, hue:h, ids:[sl.node.id]});
        const w = {key:sl.node.id + ":w", kind:"word", x:cx, y:wordY, text:sl.wd, hue:h};
        T_(out.texts, w); T_(out.wordsTexts, w);
      } else {
        const hL = hueOf(sl.L), hR = hueOf(sl.R);
        const top = {x:cx, y:symY};
        const ra = {x:bx + sl.Rx + sl.Rb.w / 2, y:by + sl.Ry + sl.Rb.h + 36};
        let sx = cx - sl.symW / 2;
        const wL = M(sl.Ls, "sym"), wO = M(OPS["-"], "sym"), wR = M(sl.Rs, "sym");
        T_(out.texts, {key:sl.L.id + ":s", kind:"sym", x:sx + wL / 2, y:symY, text:sl.Ls, hue:hL, from:top});
        T_(out.texts, {key:sl.join.id + ":o", kind:"op", x:sx + wL + GS + wO / 2, y:symY, text:OPS["-"]});
        T_(out.texts, {key:sl.R.id + ":s", kind:"sym", x:sx + wL + wO + 2 * GS + wR / 2, y:symY, text:sl.Rs, hue:hR, from:ra});
        let wx = cx - sl.wdW / 2;
        const vL = M(sl.Lw, "word"), vO = M("take away", "word"), vR = M(sl.Rw, "word");
        T_(out.texts, {key:sl.L.id + ":w", kind:"word", x:wx + vL / 2, y:wordY, text:sl.Lw, hue:hL, from:top});
        T_(out.texts, {key:sl.join.id + ":ow", kind:"opw", x:wx + vL + GW + vO / 2, y:wordY, text:"take away"});
        T_(out.texts, {key:sl.R.id + ":w", kind:"word", x:wx + vL + vO + 2 * GW + vR / 2, y:wordY, text:sl.Rw, hue:hR, from:ra});
        /* the words step: the slide's labels */
        T_(out.wordsTexts, {key:sl.L.id + ":s", kind:"lab", x:top.x, y:top.y, text:sl.Ls, hue:hL});
        T_(out.wordsTexts, {key:sl.R.id + ":w", kind:"wlab", x:ra.x, y:ra.y, text:sl.Rw, hue:hR});
      }
      x += sl.w;
    });
    out.w = x; out.h = wordY + WF * .5;
    return out;
  }

  /* "New problem": the same sentence, the same shape and signs, with
     friendly new numbers. Counts of groups stay 2–5 and divisors 2–5; a
     division of a plain number is built from its answer so it always shares
     exactly; amounts stay near the size they were. The page checks the
     result (tile count, signs, same kind of steps) and tries again if not. */
  function variant(root){
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const c = clone(root);
    const amtPick = m => m <= 6 ? R(2, 6) : m <= 12 ? R(4, 12) : m <= 20 ? R(8, 20) : R(12, 30);
    (function walk(n, role){
      if(n.t === "grp") return walk(n.e, role);
      if(n.t === "num"){
        if(n.v === 0) return;
        const s = sgn(n.v), m = Math.abs(n.v);
        n.v = s * (role === "cnt" ? R(2, m >= 5 ? 5 : Math.max(3, m)) : role === "div" ? R(2, 5) : amtPick(m));
        return;
      }
      if(n.t !== "op") return;
      if(n.op === "*"){ walk(n.a, n.cnt === "a" ? "cnt" : "amt"); walk(n.b, n.cnt === "b" ? "cnt" : "amt"); return; }
      if(n.op === "/"){
        const oq = (n.a.t === "num" && n.b.t === "num" && n.b.v) ? Math.abs(n.a.v / n.b.v) : 3;
        walk(n.b, "div");
        if(n.a.t === "num" && n.b.t === "num") n.a.v = (n.a.v < 0 ? -1 : 1) * Math.abs(n.b.v) * R(2, Math.max(3, Math.min(6, oq + 2)));
        else walk(n.a, "amt");
        return;
      }
      walk(n.a, role); walk(n.b, role);
    })(c, "amt");
    return symText(c, true, {noAuto:true});
  }

  return {
    variant,
    parse, build, step, val, words, wordsPlain, symText, symHTML, cueFor, otherReading,
    layout, findNode, countTiles, tilesOf, pairSplit, autoCols, isVal, futureTiles, chainItems, SYMF, WF,
    HUES, T, P, GP, fmt, err
  };
})();
const GENO = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const X = "×", D = "÷", M = "−";
  const GEN = {
    s3mul: [
      () => `${R(2,9)} + ${R(2,4)} ${X} ${R(2,6)}`,
      () => `${R(2,4)} ${X} ${R(2,6)} + ${R(2,9)}`,
      () => { const b = R(2,3), c = R(2,5); return `${b*c + R(3,12)} ${M} ${b} ${X} ${c}`; },
      () => `${R(2,3)} ${X} (${R(2,5)} + ${R(1,4)})`,
      () => `(${R(2,5)} + ${R(1,4)}) ${X} ${R(2,3)}`,
      () => `${R(2,3)} ${X} ${R(2,4)} + ${R(2,3)} ${X} ${R(2,4)}`,
      () => { const a = R(2,4), b = R(3,6); return `${a} ${X} ${b} ${M} ${R(2, a*b - 2)}`; }
    ],
    s3div: [
      () => { const c = R(2,5), q = R(2,5); return `${R(2,9)} + ${c*q} ${D} ${c}`; },
      () => { const c = R(2,5), q = R(2,5); return `${q + R(2,9)} ${M} ${c*q} ${D} ${c}`; },
      () => { const c = R(2,4), q = R(2,5); return `${c*q} ${D} ${c} + ${R(2,9)}`; },
      () => { const c = R(2,4), q = R(2,5), a = R(1, c*q - 1); return `(${a} + ${c*q - a}) ${D} ${c}`; },
      () => { const c = R(2,4), q = R(3,6); return `${c*q} ${D} ${c} ${M} ${R(1, q - 1)}`; },
      () => { const c = R(2,3), q = R(2,4); return `${R(2,3)} ${X} ${R(2,4)} + ${c*q} ${D} ${c}`; }
    ],
    chains: [
      () => { const b = R(2,5), q = R(2,4); return `${b*q} ${D} ${b} ${X} ${R(2,3)}`; },
      () => { const c = R(2,4); return `${R(2,5)} ${X} ${c * R(1,2)} ${D} ${c}`; },
      () => `${R(9,15)} ${M} ${R(2,5)} + ${R(2,5)}`,
      () => `${R(12,18)} ${M} ${R(2,5)} ${M} ${R(2,4)}`,
      () => { const b = R(2,3), q = R(2,3); return `${b*2*q} ${D} ${b} ${D} 2`; }
    ],
    ints: [
      () => `${R(2,6)} + ${R(2,3)} ${X} (${M}${R(2,4)})`,
      () => `${R(2,6)} ${M} ${R(2,3)} ${X} (${M}${R(2,3)})`,
      () => `${M}${R(3,9)} + ${R(2,3)} ${X} ${R(2,4)}`,
      () => `${M}${R(2,3)} ${X} ${R(2,4)} + ${R(3,12)}`,
      () => { const c = R(2,3), q = R(2,4); return `${R(1,6)} ${M} (${M}${c*q}) ${D} ${c}`; },
      () => `${R(2,3)} ${X} (${M}${R(3,6)} + ${R(1,2)})`,
      () => { const b = R(2,3), c = R(2,4); return `${R(1, b*c - 1)} ${M} ${b} ${X} ${c}`; },
      () => { const c = R(2,3), q = R(2,4); return `${M}${c*q} ${D} ${c} + ${R(1,8)}`; }
    ]
  };

  return GEN;
})();

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";

/* the kit's small helpers: numbers, fractions, points */
const { vs, money, r6, NB:NB0, LV, isInt, listAnd, rat, ratH, ratT, absR, FR, RAD, SQ, PT, PN, neg, decS } = ENG.bits;
/* a sum, an equation or a measurement doesn't break across lines */
const NB = t => NB0(String(t)).replace(/\b([Ff]igures?) (?=\d)/g, "$1\u00a0").replace(/ (−|\+) (?=\d|<)/g, "\u00a0$1\u00a0").replace(/((?:<i class="lv">[xy]<\/i>|\b[xy])-axis)(?![^<]*<\/span><!--ax-->)/g, `<span class="nb">$1</span>`);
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
  } catch(e){ if(window.__SIQ_DEBUG__) console.error(e); out = ""; }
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
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, mq2:o.mq2 || null, view2:o.view2 || "", stop:o.stop || o.start, start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, keys:o.keys || null, sig:o.sig || "", only:o.only || null, only2:o.only2 || null, scn:o.scn || null, scn2:o.scn2 || null, stepT:o.stepT || null, tips:o.tips || null, extra:o.extra || null, set:o.set || null, q:NB(o.q), pic:o.pic || "", steps:[step],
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
const VIEW = {};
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
const manyHTML = s => { const done = isDone(s); return `<div class="mnR${s.pics ? " pics" : ""}" role="group" aria-label="Cards to choose from">${s.L.map((z, i) => { const on = doneW(s) ? !!z.ok : s.on.includes(i), c = done ? z.ok ? " right" : "" : on ? s.mk && s.mk[i] === false ? " on wrong" : " on" : ""; return `<button type="button" class="mnB${c}" data-mn="${i}" aria-pressed="${on}"${done ? " disabled" : ""}>${z.h}</button>`; }).join("")}</div>`; };
const bdHTML = (it, s) => { const d = isDone(s) ? " done" : ""; if(s.mode === "gr") return grHTML(it, s); if(s.mode === "pk") return pkHTML(it, s); return s.mode === "ord" ? `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>` : `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; };
function bindBd(it, s){
  if(s.mode === "gr") return bindGr(it, s); if(s.mode === "pk") return bindPk(it, s);
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
}
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }); if(s.mode === "gr") return markGr(it, s); if(s.mode === "pk") return markPk(it, s);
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
   HOW EACH PATTERN CAN BE SEEN, in numbers. The colours of a way of
   seeing are the library's (g[] in patterns.js). Here is what they say:
   each part is [groups, size, words, what is asked about it], where
   groups and size are [a, b] for a × figure number + b. {g} and {s} are
   the two numbers for the figure. A check (tests) counts every coloured
   part against these, for figures 1 to 8.
   ===================================================================== */
const N1 = [1, 0], N0 = k => [0, k], WAY = {
  dotArray:{ 0:[[N1, N0(3), "{g} columns of 3", "columns of 3"]], 1:[[N0(3), N1, "3 rows of {s}", "in each of the 3 rows"]] },
  pinwheel:{ 0:[[N0(4), N1, "4 arms of {s}", "in each of the 4 arms"]], 1:[[N1, N0(4), "{g} rings of 4", "rings of 4"]] },
  lshape:{ 0:[[N0(1), N0(1), "1 in the corner", "in the corner"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]], 1:[[N0(1), [1, 1], "a column of {s}", "in the column"], [N0(1), N1, "a row of {s}", "in the row"]] },
  dominoes:{ 0:[[N1, N0(2), "{g} columns of 2", "columns of 2"]], 1:[[N0(2), N1, "2 rows of {s}", "in each of the 2 rows"]] },
  sqDots:{ 0:[[N0(4), N1, "4 groups of {s}, one along each side", "in each of the 4 groups"]], 1:[[N0(4), N0(1), "4 corners", "corners"], [N0(4), [1, -1], "4 sides with {s} between the corners", "between the corners on each side"]] },
  triDots:{ 0:[[N0(3), N1, "3 groups of {s}, one along each side", "in each of the 3 groups"]], 1:[[N0(3), N0(1), "3 corners", "corners"], [N0(3), [1, -1], "3 sides with {s} between the corners", "between the corners on each side"]] },
  dice:{ 0:[[N1, N0(5), "{g} groups of 5", "groups of 5"]], 1:[[N1, N0(1), "{g} middle dots", "middle dots"], [N1, N0(4), "{g} sets of 4 corners", "sets of 4 corners"]] },
  caterpillar:{ 0:[[N0(1), N0(3), "3 for the head and feelers", "for the head and feelers"], [N0(1), N1, "a body of {s}", "in the body"]] },
  twoRows:{ 0:[[N0(2), [1, 1], "2 rows of {s}", "in each of the 2 rows"]], 1:[[N0(1), N0(2), "2 at the start", "at the start"], [N1, N0(2), "{g} more columns of 2", "more columns of 2"]] },
  sepSquares:{ 0:[[N1, N0(4), "{g} squares of 4", "squares of 4"]] },
  cubeTrain:{ 0:[[N0(1), N0(2), "a chimney of 2", "in the chimney"], [N0(1), N1, "a row of {s}", "in the row"]] },
  tables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N1, N0(3), "3 seats for each of the {g} tables", "tables with 3 seats each"]], 1:[[N0(1), N0(5), "5 seats at the first table", "at the first table"], [[1, -1], N0(3), "3 more seats for each of the {g} other tables", "other tables with 3 more seats each"]] },
  squareTables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N1, N0(2), "2 seats for each of the {g} tables", "tables with 2 seats each"]], 1:[[N0(2), N1, "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(1), "2 end seats", "end seats"]] },
  triTables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N0(1), N1, "1 seat for each of the {s} tables", "tables with 1 seat each"]] },
  matchSquares:{ 0:[[N0(1), N0(1), "1 stick at the start", "at the start"], [N1, N0(3), "3 sticks for each of the {g} squares", "squares with 3 sticks each"]], 1:[[N0(1), N0(4), "4 sticks for the first square", "for the first square"], [[1, -1], N0(3), "3 more sticks for each of the {g} other squares", "other squares with 3 more sticks each"]], 2:[[N0(2), N1, "2 rows of {s} flat sticks", "flat sticks in each of the 2 rows"], [N0(1), [1, 1], "{s} upright sticks", "upright sticks"]] },
  matchTriangles:{ 0:[[N0(1), N0(1), "1 stick at the start", "at the start"], [N1, N0(2), "2 sticks for each of the {g} triangles", "triangles with 2 sticks each"]], 1:[[N0(1), [1, 1], "{s} slanted sticks", "slanted sticks"], [N0(1), N1, "{s} flat sticks", "flat sticks"]] },
  arch:{ 0:[[N0(1), N0(6), "6 that are always there", "always there"], [N0(1), N1, "{s} in the middle", "in the middle"]], 1:[[N0(1), [1, 2], "a top row of {s}", "in the top row"], [N0(1), N0(4), "4 for the legs", "for the legs"]] },
  growT:{ 1:[[N0(1), N0(4), "a column of 4", "in the column"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]] },
  comb:{ 0:[[N0(1), N0(2), "2 at the start", "at the start"], [N1, N0(3), "{g} groups of 3", "groups of 3"]], 1:[[N0(1), [2, 1], "a spine of {s}", "in the spine"], [N0(1), [1, 1], "{s} teeth", "teeth"]] },
  snake:{ 0:[[N0(1), N0(1), "1 at the start", "at the start"], [N1, N0(2), "{g} steps of 2", "steps of 2"]] },
  uShape:{ 0:[[N0(1), N0(3), "a base of 3", "in the base"], [N0(2), N1, "2 sides of {s}", "in each of the 2 sides"]], 1:[[N0(2), [1, 1], "2 columns of {s}", "in each of the 2 columns"], [N0(1), N0(1), "1 in the middle", "in the middle"]] },
  train:{ 0:[[N0(1), N0(5), "an engine of 5", "in the engine"], [N1, N0(3), "{g} wagons of 3", "wagons of 3"]] },
  mountain:{ 0:[[N0(1), N0(1), "1 at the start", "at the start"], [N1, N0(2), "{g} groups of 2", "groups of 2"]], 1:[[N0(1), [1, 1], "{s} along the bottom", "along the bottom"], [N0(1), N1, "{s} peaks", "peaks"]] },
  cubeWall:{ 0:[[N1, N0(2), "{g} columns of 2", "columns of 2"], [N0(1), N0(1), "1 on top", "on top"]], 1:[[N0(2), N1, "2 rows of {s}", "in each of the 2 rows"], [N0(1), N0(1), "1 on top", "on top"]] },
  cubeBench:{ 0:[[N0(1), N0(4), "4 that are always there", "always there"], [N0(1), N1, "{s} in the middle", "in the middle"]], 1:[[N0(1), [1, 2], "a seat of {s}", "in the seat"], [N0(2), N0(1), "2 legs", "legs"]] },
  plus:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(4), N1, "4 arms of {s}", "in each of the 4 arms"]], 1:[[N0(1), [2, 1], "a column of {s}", "in the column"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]], 2:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N1, N0(4), "{g} rings of 4", "rings of 4"]] },
  xTiles:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(4), N1, "4 arms of {s}", "in each of the 4 arms"]], 1:[[N0(1), [2, 1], "one diagonal of {s}", "in the longer diagonal"], [N0(1), [2, 0], "another {s} on the other diagonal", "more on the other diagonal"]] },
  frame:{ 0:[[N0(4), N0(1), "4 corners", "corners"], [N0(4), N1, "4 sides with {s} between the corners", "between the corners on each side"]], 1:[[N0(4), [1, 1], "4 groups of {s}, one along each side", "in each of the 4 groups"]], 2:[[N0(2), [1, 2], "2 long rows of {s}", "in each of the 2 long rows"], [N0(2), N1, "2 short sides of {s}", "in each of the 2 short sides"]] },
  pool1:{ 0:[[N0(1), N0(6), "6 around the ends", "around the ends"], [N1, N0(2), "2 for each of the {g} metres of pool", "metres of pool, with 2 tiles each"]], 1:[[N0(2), [1, 2], "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(1), "1 at each end", "at the ends"]] },
  pool2:{ 0:[[N0(1), N0(8), "8 around the ends", "around the ends"], [N1, N0(2), "2 for each of the {g} metres of pool", "metres of pool, with 2 tiles each"]], 1:[[N0(2), [1, 2], "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(2), "2 at each end", "at each end"]] },
  ringChain:{ 0:[[N0(1), N0(3), "a column of 3", "in the first column"], [N1, N0(5), "5 for each of the {g} rings", "rings with 5 more each"]], 1:[[[1, 1], N0(3), "{g} columns of 3", "columns of 3"], [N1, N0(2), "{g} pairs, top and bottom", "pairs, top and bottom"]] },
  cubes:{ 0:[[N0(1), N0(1), "1 in the corner", "in the corner"], [N0(3), N1, "3 arms of {s}", "in each of the 3 arms"]], 1:[[N0(1), [1, 1], "a tower of {s}", "in the tower"], [N0(2), N1, "2 arms of {s}", "in each of the 2 arms"]] },
  cubeStar:{ 1:[[N0(2), [2, 1], "2 layers of {s}", "in each of the 2 layers"]] },
  sun:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(6), N1, "6 rays of {s}", "in each of the 6 rays"]] },
  houses:{ 0:[[N0(1), N0(1), "1 wall at the start", "at the start"], [N1, N0(5), "5 sticks for each of the {g} houses", "houses with 5 sticks each"]], 1:[[N0(1), [3, 1], "a row of squares made of {s}", "in the row of squares"], [N1, N0(2), "{g} roofs of 2", "roofs of 2"]] },
  fence:{ 0:[[N0(1), N0(1), "1 post at the start", "at the start"], [N1, N0(4), "{g} groups of 4", "groups of 4"]], 1:[[N0(1), [1, 1], "{s} posts", "posts"], [N1, N0(3), "3 rails in each of the {g} gaps", "gaps with 3 rails each"]] },
  panes:{ 0:[[N0(1), N0(2), "2 at the start", "at the start"], [N1, N0(5), "{g} groups of 5", "groups of 5"]], 1:[[N0(3), N1, "3 rows of {s}", "in each of the 3 rows"], [[1, 1], N0(2), "{g} columns of 2", "columns of 2"]] },
  hexChain:{ 0:[[N0(1), N0(1), "1 stick at the start", "at the start"], [N1, N0(5), "5 sticks for each of the {g} hexagons", "hexagons with 5 sticks each"]], 1:[[N0(1), N0(6), "6 sticks for the first hexagon", "for the first hexagon"], [[1, -1], N0(5), "5 more sticks for each of the {g} other hexagons", "other hexagons with 5 more sticks each"]] },
  hexTables:{ 0:[[N0(2), N0(1), "2 end seats", "end seats"], [N1, N0(4), "4 seats for each of the {g} tables", "tables with 4 seats each"]], 1:[[N0(2), [2, 0], "2 rows of {s}", "in each of the 2 rows"], [N0(2), N0(1), "2 end seats", "end seats"]] },
  vdots:{ 0:[[N0(1), N0(1), "1 at the point", "at the point"], [N0(2), [1, -1], "2 arms of {s}", "in each of the 2 arms"]], 1:[[N0(1), N1, "a long arm of {s}", "in the long arm"], [N0(1), [1, -1], "a short arm of {s}", "in the short arm"]] },
  xDots:{ 0:[[N0(1), N0(1), "1 in the middle", "in the middle"], [N0(4), [1, -1], "4 arms of {s}", "in each of the 4 arms"]] },
  stairOutline:{ 0:[[N0(4), N1, "{s} each for the floor, the wall, the treads and the risers", "in each of the 4 parts"]] },
  /* these don’t grow by the same number each time */
  squares:{ 0:[[N1, N1, "{g} rows of {s}", "in each row"]] },
  rects:{ 0:[[N1, [1, 1], "{g} rows of {s}", "in each row"]], 1:[[N1, N1, "a square of {g} rows of {s}", "in each row of the square"], [N0(1), N1, "1 more column of {s}", "in the extra column"]] },
  squareTail:{ 0:[[N1, N1, "a square of {g} rows of {s}", "in each row of the square"], [N0(1), [1, 1], "a tail of {s}", "in the tail"]] }
};
const PAT = Object.fromEntries(VP.PATTERNS.map(p => [p.id, p])), at = (z, n) => z[0] * n + z[1];
const cntP = (p, n) => VP.countOf(p, n), slP = p => VP.slope(p), icP = p => VP.intercept(p);
/* what each part has in figure n: { g, s, v } · the whole sum “1 + 4 × 3” · the words */
const partsW = (id, w, n) => WAY[id][w].map(z => { const g = at(z[0], n), s = at(z[1], n); return { g, s, v:g * s, z }; });
const prodT = (g, s) => g === 1 ? String(s) : s === 1 ? String(g) : `${g} × ${s}`;
const sumW = (id, w, n) => partsW(id, w, n).map(q => prodT(q.g, q.s)).join(" + "), sumV = (id, w, n) => partsW(id, w, n).reduce((a, q) => a + q.v, 0);
const phr = (z, g, s) => z[2].replace(/\{g\}/g, g).replace(/\{s\}/g, s);
const sayW = (id, w, n) => listAnd(partsW(id, w, n).map(q => phr(q.z, q.g, q.s)));
/* the same for any figure: 1 + 4n, 4(n + 1), 3(n − 1) */
const linN = ([a, b]) => a === 0 ? String(b) : `${a === 1 ? "" : a}n${b ? ` ${b < 0 ? MINUS : "+"} ${absI(b)}` : ""}`;
const prodN = z => { const [G1, S1] = z, c = G1[0] === 0 ? G1[1] : S1[0] === 0 ? S1[1] : null, o = G1[0] === 0 ? S1 : G1; if(c == null) return G1.join() === S1.join() && !G1[1] ? "n²" : null; if(o[0] === 0) return String(c * o[1]); if(c === 1) return linN(o); return o[1] === 0 ? `${c * o[0]}n` : `${c}(${linN(o)})`; };
const exprW = (id, w) => { const L = WAY[id][w].map(prodN); return L.some(z => z == null) ? null : L.length > 1 ? L.map(t => /^\d*n [+−]/.test(t) ? `(${t})` : t).join(" + ") : L[0]; };
const exLin = p => { const m = slP(p), b = icP(p); return `${m === 1 ? "" : m}n${b ? ` ${b < 0 ? MINUS : "+"} ${absI(b)}` : ""}`; };
/* letters in italics, on the page */
const NX = t => `<span class="nw eqn">${String(t).replace(/n/g, '<i class="lv xL">n</i>')}</span>`;
const nounP = (p, k) => k === 1 ? p.noun[0] : p.noun[1];
const LINP = VP.PATTERNS.filter(p => !p.nonlinear), byLev = { sweet:["sweet"], mild:["mild"], medium:["medium", "mild"], spicy:["medium", "spicy"] };
/* a pattern that suits this level and this question; one that hasn’t been on the paper yet if there is one */
let usedP = new Set();
const patFor = (level, ok, o) => { const L = shuffle((o && o.all ? VP.PATTERNS : LINP).filter(p => (o && o.spice || byLev[level]).includes(p.spice) && (!ok || ok(p)))); if(!L.length) return null; const p = L.find(q => !usedP.has(q.id)) || L[0]; usedP.add(p.id); return p; };
const wayFor = (p, ok) => { const L = shuffle(Object.keys(WAY[p.id] || {}).map(Number).filter(w => !ok || ok(p, w))); return L.length ? L[0] : null; };
/* =====================================================================
   THE MODEL FOR VISUAL PATTERNS: the tool's own figures (patterns.js) on
   one scale, coloured in one of the tool's ways of seeing them. A step is
   a scene; between two scenes every piece slides from where it was to
   where it goes. A question asks for the scenes it wants:
     { pat, w (a way of seeing), seq:["f3", "way", "new", "next", "zero",
       "sum", "far"], far: 10, ns:[1, 2, 3], say:{ step: words } }
   ===================================================================== */
const PIECE = new Map();
function pieceH(e, key){
  const k = [e.t, key, e.r || 0, e.s || 0, e.a || 0, e.L || 0, e.headAtStart ? 1 : 0, e.pts ? e.pts.join() : ""].join("|");
  if(!PIECE.has(k)){ const g = VP.drawEl(Object.assign({}, e, { x:0, y:0 }), null); VP.paintEl(g, key, false); PIECE.set(k, g.innerHTML); }
  return PIECE.get(k);
}
const colKey = (p, e, w) => e.count === false ? "t" : w == null ? p.base : typeof w === "function" ? w(e) : e.g && e.g[w] || p.base;
/* cubes from the back, tables under seats */
const zOf = e => e.t === "cube" ? (e.X + e.Y + e.Z) * 10 + e.Y : e.count === false ? -1 : 0;
const isNewP = (p, n) => { const b = new Set((VP.figure(p, n - 1) || []).map(e => e.id)); return id => !b.has(id); };
/* where the figures of a scene go on a board W × H. sl: [{ k, n, w, isNew, sum, lab, note }] */
function layVP(p, sl, W, H, o){
  o = o || {}; const f1 = VP.boxOf(VP.figure(p, 1)), pad = o.pad == null ? 14 : o.pad, gap = o.gap || clamp(W * .066, 20, 44), fs = o.fs || (W < 430 ? 12.5 : 15), fx = o.fx || fs + 1, two = sl.some(z => z.sum) || sl.some(z => z.note);
  const box = z => { const f = z.card ? null : VP.figure(p, z.n), b = f && f.length ? VP.boxOf(f) : null; return b || Object.assign({}, f1, { none:true }); }, B = sl.map(box);
  const lw = z => Math.max(chW(z.lab || `Figure ${z.n}`, fs), z.sum ? chW(z.sum, fx) : 0, z.note ? chW(z.note, fs) : 0) + 4, lab = fs * 1.55 + (two ? fx * 1.55 : 0);
  const rowsS = L => { let s = o.cap || clamp(Math.min(W, H * 1.5) / 11, 30, 62); for(let t = 0; t < 7; t++){ let sw = 0, fw = 0; L.forEach(i => { if(B[i].w * s < lw(sl[i])) fw += lw(sl[i]); else sw += B[i].w; }); const free = W - 2 * pad - gap * (L.length - 1) - fw, a = sw ? free / sw : 99; s = Math.min(s, Math.max(1, a)); } return s; };
  const mh = L => Math.max(...L.map(i => B[i].h)), all = sl.map((z, i) => i), far = sl.findIndex(z => z.big);
  const plan = P => { const free = H - 2 * pad - P.length * lab - (P.length - 1) * 12, s = Math.min(...P.map(rowsS), free / P.reduce((a, L) => a + mh(L), 0)); return { P, s }; };
  const cand = [plan([all])]; if(sl.length > 2 && !o.one){ if(far > 0) cand.push(plan([all.filter(i => i !== far), [far]])); else for(let k = sl.length - 1; k >= sl.length / 2; k--) cand.push(plan([all.slice(0, k), all.slice(k)])); }
  let best = cand[0]; cand.slice(1).forEach(c => { if(c.s > best.s * (far > 0 ? 1.12 : W < 430 ? 1.25 : 1.6)) best = c; }); const s = best.s, out = [];
  let y = (H - best.P.reduce((a, L) => a + mh(L) * s + lab, 0) - (best.P.length - 1) * 12) / 2;
  best.P.forEach(L => { const h = mh(L) * s, ws = L.map(i => Math.max(B[i].w * s, lw(sl[i]))), tot = ws.reduce((a, b) => a + b, 0) + gap * (L.length - 1); let x = (W - tot) / 2;
    L.forEach((i, j) => { const b = B[i], cx = x + ws[j] / 2, top = p.align === "bottom" ? y + h - b.h * s : y + (h - b.h * s) / 2; out[i] = { s, tx:cx - (b.minX + b.w / 2) * s, ty:top - b.minY * s, cx, yL:y + h + fs * 1.25, yS:y + h + fs * 1.25 + fx * 1.55, none:b.none, bx:[cx - b.w * s / 2, top, b.w * s, b.h * s], x0:x, x1:x + ws[j], top:y, bot:y + h, dv:j ? x - gap / 2 : null }; x += ws[j] + gap; });
    y += h + lab + 12; });
  return { P:out, s, fs, fx };
}
/* the pieces and the words of a scene, by name */
function spritesVP(p, sc, W, H, o){
  const L = layVP(p, sc.sl, W, H, o), M = new Map(), X = new Map();
  sc.sl.forEach((z, i) => { const q = L.P[i], f = z.card ? [] : VP.figure(p, z.n), nw = z.isNew ? isNewP(p, z.n) : null;
    if(q.dv != null) X.set(z.k + "|", { t:"dv", x:q.dv, y:q.top - L.fs * .3, h:q.yL });
    if(q.none) X.set(z.k + "!", { t:"none", x:q.bx[0], y:q.bx[1], w:q.bx[2], h:q.bx[3], fs:L.fs, say:z.card ? "too big to draw" : f === null ? "can’t be drawn" : "nothing" });
    (f || []).forEach(e => { const fr = nw && nw(e.id) && e.count !== false; M.set(z.k + ":" + e.id, { e, col:fr ? "N" : colKey(p, e, z.w), op:nw && !fr ? .34 : 1, x:q.tx + e.x * q.s, y:q.ty + e.y * q.s, s:q.s, z:i * 1e4 + zOf(e), n:z.n, b:z.big ? bornVP(p, e.id, z.n) : 0, sl:z }); });
    X.set(z.k + "l", { t:"tx", x:q.cx, y:q.yL, h:z.lab || `Figure ${z.n}`, fs:L.fs, c:"#334155", b:800 });
    if(z.sum) X.set(z.k + "s", { t:"tx", x:q.cx, y:q.yS, h:z.sum, fs:L.fx, c:"#0f172a", b:700, m:true }); if(z.note) X.set(z.k + "n", { t:"tx", x:q.cx, y:q.yS, h:z.note, fs:L.fs, c:"#475569", b:700 }); });
  return { M, X, L };
}
const BORN = new Map(), bornVP = (p, id, n) => { const k = p.id + ":" + n; if(!BORN.has(k)){ const m = {}; for(let i = 1; i <= n; i++) (VP.figure(p, i) || []).forEach(e => { if(m[e.id] == null) m[e.id] = i; }); BORN.set(k, m); } return BORN.get(k)[id] || 1; };
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, f2 = v => (Math.round(v * 100) / 100).toString();
const drawP = z => `<g transform="translate(${f2(z.x)} ${f2(z.y)}) scale(${f2(z.s * (z.k == null ? 1 : z.k))})"${z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}>${pieceH(z.e, z.col)}</g>`;
const drawX = z => z.t === "dv" ? `<path d="M${f2(z.x)} ${f2(z.y)}V${f2(z.h)}" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round"${z.op != null && z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}/>` : z.t === "none" ? `<g opacity="${f2(z.op == null ? 1 : z.op)}"><rect x="${f2(z.x + z.w / 2 - Math.max(z.w, z.fs * 9.4) / 2)}" y="${f2(z.y + z.h / 2 - Math.max(z.h, z.fs * 3.4) / 2)}" width="${f2(Math.max(z.w, z.fs * 9.4))}" height="${f2(Math.max(z.h, z.fs * 3.4))}" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="6 5"/><text x="${f2(z.x + z.w / 2)}" y="${f2(z.y + z.h / 2 + z.fs * .35)}" font-size="${f2(z.fs * .92)}" class="ui" font-weight="700" text-anchor="middle" fill="#475569">${z.say}</text></g>`
  : `<text x="${f2(z.x)}" y="${f2(z.y)}" font-size="${f2(z.fs)}" class="${z.m ? "vpM" : "ui"}" font-weight="${z.b}" text-anchor="middle" fill="${z.c}"${z.op != null && z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}>${z.h}</text>`;
/* one scene turning into the next: t from 0 to 1. What is there moves first, then the new pieces arrive */
function mixVP(A, B, t, from){
  const e = ease(clamp(t / .5, 0, 1)), out = [], lp = (a, b) => a + (b - a) * e;
  if(A) A.M.forEach((z, k) => { if(!B.M.has(k)) out.push(Object.assign({}, z, { op:z.op * (1 - e) })); });
  B.M.forEach((z, k) => { const a = A && A.M.get(k); if(a){ out.push(Object.assign({}, z, { x:lp(a.x, z.x), y:lp(a.y, z.y), s:lp(a.s, z.s), op:lp(a.op, z.op), col:e < .5 ? a.col : z.col })); return; }
    if(!A){ out.push(z); return; } const N = z.n, st = z.b ? N > from + 1 ? .46 + clamp((z.b - from) / (N - from + .001), 0, 1) * .4 : .7 : z.sl.big2 && isNewP(z.sl.p, N)(z.e.id) ? .74 : .48, q = clamp((t - st) / .13, 0, 1); if(q > 0) out.push(Object.assign({}, z, { op:z.op * q, k:.6 + .4 * ease(q) })); });
  out.sort((a, b) => a.z - b.z); let h = out.map(drawP).join("");
  B.X.forEach((z, k) => { const a = A && A.X.get(k); h += drawX(a ? Object.assign({}, z, { x:lp(a.x, z.x), y:lp(a.y, z.y) }, z.t === "dv" ? { h:lp(a.h, z.h) } : { fs:lp(a.fs, z.fs) }) : Object.assign({}, z, A ? { op:clamp((t - .55) / .4, 0, 1) } : {})); });
  if(A) A.X.forEach((z, k) => { if(!B.X.has(k)) h += drawX(Object.assign({}, z, { op:clamp(1 - t * 2.4, 0, 1) })); });
  return h;
}
/* a picture for the card: figures side by side */
function stripVP(p, sl, o){
  o = Object.assign({ W:470, H:196, pad:8, cap:34, fs:13 }, o || {}); if(typeof sl[0] === "number") sl = sl.map(n => ({ n })); sl = sl.map((z, i) => Object.assign({ k:"f" + z.n + (z.k || "") }, z, o.w != null && z.w === undefined ? { w:o.w } : {}));
  if(!o.fixH){ const T = layVP(p, sl, o.W, 4000, o), q = T.P, lo = Math.min(...q.map(z => z.top)), hi = Math.max(...q.map(z => z.yS)); const need = hi - lo + 2 * o.pad + (sl.some(z => z.sum || z.note) ? 4 : -T.fx * 1.3); o.H = Math.min(o.H, Math.max(70, need)); }
  const B = spritesVP(p, { sl }, o.W, o.H, o), Q = B.L.P, x0 = Math.max(0, Math.min(...Q.map(z => z.x0)) - o.pad), x1 = Math.min(o.W, Math.max(...Q.map(z => z.x1)) + o.pad), vw = Math.max(x1 - x0, 110), vx = (x0 + x1 - vw) / 2;      /* no empty space at the sides: the words stay readable in a narrow card */
  return `<svg class="pcPic vpS ${o.cls || ""}" style="--gw:${Math.round(vw * (o.up || 1.25))}px" viewBox="${f2(vx)} 0 ${f2(vw)} ${f2(o.H)}" role="img" aria-label="${esc(o.aria || sl.map(z => z.lab || `Figure ${z.n}`).join(", ") + ` of the pattern “${p.name}”`)}">${mixVP(null, B, 1)}</svg>`;
}
/* ---------- an engine with the same handles as the teaching tools' (c7_model.js drives it) ---------- */
function mkEng(api){
  const S = { set:{ tab:1 }, q:null, R:null, step:1, pr:1, votes:{} }, G = {}, ST = [], IDX = {};
  return { S, G, ST, IDX, NB, reset(){ if(api.reset) api.reset(); }, derive:q => api.derive(q), tipOf:s => s.tip || "",
    buildSteps(){ ST.length = 0; Object.keys(IDX).forEach(k => delete IDX[k]); [{ id:"_", t:"", tip:"" }].concat(api.steps(S.R, S.q)).forEach(z => ST.push(Object.assign({ dur:1300 }, z))); ST.forEach((s, i) => { IDX[s.id] = i; }); },
    layoutBoard(){ const w = $("boardWrap"); G.W = Math.max(260, w.clientWidth); G.H = Math.max(170, w.clientHeight); $("board").setAttribute("viewBox", `0 0 ${G.W} ${G.H}`); },
    renderBoard(){ $("board").innerHTML = api.draw(S.R, ST[S.step], S.step > 1 ? ST[S.step - 1] : null, S.pr, G); } };
}
ENG.vp = mkEng({
  derive:q => ({ q, p:PAT[q.pat], w:q.w == null ? null : q.w, ns:q.ns || [1, 2, 3] }),
  steps(R, q){
    const { p, w, ns } = R, sl = (L, f) => L.map(n => Object.assign({ k:"f" + n, n }, f ? f(n) : {})), pl = p.noun[1], hasW = w != null && !!(WAY[p.id] || {})[w], l3 = ns[ns.length - 1];
    const D = {
      f3:() => ({ t:ns.length === 1 ? `Figure ${ns[0]}` : "Look", tip:"What stays the same? What grows?", sc:{ sl:sl(ns) } }),
      way:() => ({ t:"See it in parts", tip:hasW ? `Figure ${l3} has ${sayW(p.id, w, l3)}.` : `${p.ways[w]}.`, sc:{ sl:sl(ns, () => ({ w })) } }),
      new:() => ({ t:"What is new?", tip:p.nonlinear ? "The orange ones are new. Is it the same number each time?" : `The orange ones are new. There ${slP(p) === 1 ? "is" : "are"} ${slP(p)} more each time.`, sc:{ sl:sl(ns, n => n === 1 && !(VP.figure(p, 0) || []).length ? {} : { isNew:n > 1 }) } }),
      sum:() => ({ t:"Write it as a sum", tip:`Each part of the sum is a part of the picture. Figure ${l3} is ${NW(sumW(p.id, w, l3))}.`, sc:{ sl:sl(ns, n => ({ w, sum:sumW(p.id, w, n) })) } }),
      next:() => ({ t:`Figure ${l3 + 1}`, tip:hasW ? `Figure ${l3 + 1} has ${sayW(p.id, w, l3 + 1)}.` : `${cap(cntP(p, l3 + 1) + "")} ${pl}.`, dur:1900, sc:{ sl:sl(ns.concat([l3 + 1]), n => ({ w, p, big2:n === l3 + 1 })) } }),
      zero:() => ({ t:"Go back to figure 0", tip:VP.figure(p, 0) === null ? "Going back takes away too many. There is no figure 0." : icP(p) === 0 ? "Nothing is left, so figure 0 is empty." : `Take away what is new in figure 1. ${icP(p) === 1 ? "There is 1" : `There are ${icP(p)}`} left.`, dur:1700, sc:{ sl:sl([0].concat(ns), () => ({ w })) } }),
      far:() => ({ t:`Figure ${q.far}`, tip:hasW ? `${cap(sayW(p.id, w, q.far))}: ${NW(sumW(p.id, w, q.far) + (/[+×]/.test(sumW(p.id, w, q.far)) ? ` = ${sumV(p.id, w, q.far)}` : ""))}.` : `${cntP(p, q.far)} ${pl}.`, dur:2600, sc:{ sl:sl(ns, () => ({ w })).concat([{ k:"far", n:q.far, w, big:true, card:bigF(p, q.far), sum:hasW ? sumW(p.id, w, q.far) : null }]) } })
    };
    return q.seq.map(k => { const z = D[k](); z.id = k; if(q.say && q.say[k]){ const y = q.say[k]; if(y[0]) z.t = y[0]; z.tip = y[1]; } return z; });
  },
  draw(R, cur, prev, pr, G){ const B = spritesVP(R.p, cur.sc, G.W, G.H); if(pr >= 1 || !prev) return mixVP(null, B, 1); return mixVP(spritesVP(R.p, prev.sc, G.W, G.H), B, pr, R.ns[R.ns.length - 1]); }
});
const bigF = (p, n) => n > 12 || VP.sizeOf(p, n) > 130;
const vpQ = (q, o) => Object.assign({ eng:"vp", view:"Visual Patterns", mq:Object.assign({ tab:1, ns:[1, 2, 3], seq:["f3"] }, q) }, o || {});
/* =====================================================================
   THE MODEL FOR ORDER OF OPERATIONS: the tool’s own engine (OO, cut from
   its page by build.py). A number sentence describes a picture: the tiles
   come first, then the words, then the symbols, then one amount is made
   at a time. Every tile keeps its name, so it slides to where it goes.
     { src:"5 + 3 × 5", seq:["pic", "say", "sym", "go"], oth: true }
   ===================================================================== */
const rootO = src => OO.parse(src), RUNS = new Map();
const runO = src => { if(!RUNS.has(src)) RUNS.set(src, OO.build(src, 160)); return RUNS.get(src); };
const valO = src => runO(src).value, hasNegN = n => n.t === "num" ? n.v < 0 : n.t === "pile" ? n.tiles.some(t => t.s < 0) : n.t === "grp" ? hasNegN(n.e) : hasNegN(n.a) || hasNegN(n.b), negO = src => runO(src).states.some(hasNegN);
const noDash = t => String(t).replace(/ — /g, ": ");
/* the words and the symbols of a sentence, on the page and as plain text. As in the tool (teacher decision, 19 Oct 2026), a run of the same
   kind of sign is shown with the brackets that the convention puts in: (20 ÷ 5) × 2. symT is the sentence as it is typed, dspT as it is shown */
const wdsT = src => OO.wordsPlain(rootO(src), { div:"frac" }), symT = src => OO.symText(rootO(src), true, { noAuto:true }), dspT = src => OO.symText(rootO(src), true);
const symH = t => `<span class="nw eqn">${String(t).replace(/ /g, "\u00a0")}</span>`, SY = src => symH(dspT(src)), WD = src => `<span class="oW">${wdsT(src)}</span>`, NO = v => symH(OO.fmt(v));
/* ---------- drawing ---------- */
const TCOL = { p:["#4ade80", "#15803d", "rgba(5,46,22,.8)"], n:["#ef4444", "#b91c1c", "rgba(255,255,255,.95)"] };
function tileH(t, x, y, z, sg, k){
  const red = t.s < 0 || t.mark && !sg, c = red ? TCOL.n : TCOL.p, f = v => f2(v), T0 = OO.T;
  const op = t.op == null ? t.fade ? .24 : 1 : t.op, kk = k == null ? 1 : k;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(z * kk)})"${op < .995 ? ` opacity="${f(op)}"` : ""}><rect width="${T0}" height="${T0}" rx="8" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.5"${t.fade ? ' stroke-dasharray="6 4"' : ""}/>${sg && !t.mark ? `<path d="M12 20H28${t.s > 0 ? "M20 12V28" : ""}" stroke="${c[2]}" stroke-width="3.6" stroke-linecap="round" fill="none"/>` : ""}${sg && t.mark ? '<path d="M9 9L31 31M31 9L9 31" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none"/>' : ""}</g>`;
}
/* only the tiles, as big as they fit: a picture for the card */
function picO(src, o){
  o = Object.assign({ W:430, H:190, pad:8, cap:.84 }, o || {}); const root = runO(src).root, L = OO.layout(root, { paper:true, measure:() => 0, div:"frac" }), X = L.tiles.map(t => t.x), Y = L.tiles.map(t => t.y), x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(...X) + OO.T - x0, h = Math.max(...Y) + OO.T - y0;
  const s = Math.min((o.W - 2 * o.pad) / w, (o.H - 2 * o.pad) / h, o.cap), H = Math.round(h * s + 2 * o.pad), W = o.snug ? Math.round(w * s + 2 * o.pad) : o.W, sg = o.sg == null ? negO(src) : o.sg;
  return `<svg class="pcPic ooS ${o.cls || ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || "A picture made of tiles")}">${L.tiles.map(t => tileH(t, (W - w * s) / 2 + (t.x - x0) * s, o.pad + (t.y - y0) * s, s, sg)).join("")}</svg>`;
}
const HUE = OO.HUES;
/* a state of the sentence on a board: tiles and words by name. ext: the size that every state of this question fits in */
function layOO(states, W, H){
  let wf = OO.WF, ex = null, Ls = null, z = 1; const m = 12;
  for(let t = 0; t < 9; t++){ const M = (tx, k) => k === "sym" ? chW(tx, OO.SYMF) * 1.04 : chW(tx, wf) * 1.1; Ls = states.map(st => OO.layout(st, { measure:M, div:"frac" })); ex = { w:Math.max(...Ls.map(l => l.w)), h:Math.max(...Ls.map(l => l.h)) + (wf - OO.WF) * .4 }; z = Math.min((W - 2 * m) / ex.w, (H - 2 * m) / ex.h, 1.15); if(wf * z >= (W < 430 ? 11 : 14) || wf > 54) break; wf *= 1.14; }
  return { Ls, ex, z, wf, P0:OO.layout(states[0], { paper:true, measure:() => 0, div:"frac" }) };
}
function spritesOO(A, i, sh, W, H, sg){
  /* with no words yet, a part that is taken out of an amount stays beside what is left of it: ten tiles, six of them red */
  const L = sh.pic ? A.P0 : A.Ls[i], z = sh.pic ? Math.min(A.z * 1.12, 1.15, (W - 24) / L.w) : A.z, ox = (W - L.w * z) / 2, oy = sh.pic ? (H - L.h * z) / 2 : (H - A.ex.h * z) / 2, M = new Map(), X = new Map();
  if(!sh.no) L.tiles.forEach(t => M.set(t.id, Object.assign({}, t, { X:ox + t.x * z, Y:oy + t.y * z, z, op:t.fade ? .24 : 1 })));
  L.texts.forEach(t => { const sy = t.kind === "sym" || t.kind === "op"; if(sy ? !sh.sym : !sh.say) return; X.set(t.key, { x:ox + t.x * z, y:oy + t.y * z, fs:(sy ? OO.SYMF : A.wf) * z, sy, h:esc(t.text), c:t.hue != null ? HUE[t.hue] : sy ? "#0f172a" : "#475569" }); });
  return { M, X, sg };
}
const wordX = z => `<text x="${f2(z.x)}" y="${f2(z.y)}" font-size="${f2(z.fs)}" class="${z.sy ? "ooM" : "ui"}" text-anchor="middle" font-weight="${z.sy ? 500 : 800}" fill="${z.c}"${z.op != null && z.op < .995 ? ` opacity="${f2(z.op)}"` : ""}>${z.h}</text>`;
function mixOO(A, B, t){
  const e = ease(clamp(t, 0, 1)), lp = (a, b) => a + (b - a) * e; let h = "";
  if(A) A.M.forEach((z, k) => { if(!B.M.has(k)) h += tileH(Object.assign({}, z, { op:z.op * clamp(1 - t * 2.2, 0, 1) }), z.X, z.Y, z.z, A.sg); });
  B.M.forEach((z, k) => { const a = A && A.M.get(k); if(a){ const q = t < .5 ? a : z; h += tileH(Object.assign({}, z, { s:q.s, mark:q.mark, fade:q.fade, op:lp(a.op, z.op) }), lp(a.X, z.X), lp(a.Y, z.Y), lp(a.z, z.z), B.sg); return; } const u = A ? clamp((t - .4) / .5, 0, 1) : 1; if(u > 0) h += tileH(Object.assign({}, z, { op:z.op * u }), z.X, z.Y, z.z, B.sg); });
  if(A) A.X.forEach((z, k) => { const b = B.X.get(k); if(!b || b.h !== z.h) h += wordX(Object.assign({}, z, { op:clamp(1 - t * 2.4, 0, 1) })); });
  B.X.forEach((z, k) => { const a = A && A.X.get(k); h += wordX(a && a.h === z.h ? Object.assign({}, z, { x:lp(a.x, z.x), y:lp(a.y, z.y), fs:lp(a.fs, z.fs) }) : Object.assign({}, z, A ? { op:clamp((t - .5) / .45, 0, 1) } : {})); });
  return h;
}
const STEPN = { mul:"Make one amount", div:"Make one amount", count:"How many?", add:"Put together", addmix:"Put together", cancel:"Zero pairs", zp:"Add zero pairs", out:"Take it out", sub:"Take away" };
ENG.oo = mkEng({
  derive(q){ const run = runO(q.src), o1 = q.oth ? (OO.otherReading(run.root) || {}).run : null, o = o1 && o1.maxTiles <= 72 ? o1 : null; return { q, run, alt:o || null, sg:negO(q.src) || !!(o && o.states.some(hasNegN)) }; },
  steps(R, q){
    const r = R.run, L = [], w = OO.wordsPlain(r.root, { div:"frac" }), n = r.steps.length;
    q.seq.forEach(k => {
      if(k === "pic") L.push({ id:"pic", t:"The picture", tip:"What amounts can you see?", sc:{ i:0, pic:1 } });
      if(k === "say") L.push({ id:"say", t:"Say what you see", tip:`${cap(w)}.`, sc:{ i:0, say:1 } });
      if(k === "sym") L.push({ id:"sym", t:"Write it", tip:`${cap(w)}: ${symH(OO.symText(r.root, true))}.`, sc:{ i:0, say:1, sym:1 } });
      if(k === "txt") L.push({ id:"txt", t:"Read it", tip:"How would you say it?", sc:{ i:0, sym:1, no:1 } });
      if(k === "wds") L.push({ id:"wds", t:"Say it", tip:`${cap(w)}.`, sc:{ i:0, say:1, sym:1, no:1 } });
      if(k === "all") L.push({ id:"all", t:"See it", tip:"Each amount is a part of the picture.", sc:{ i:0, say:1, sym:1 } });
      if(k === "go") r.steps.forEach((d, i) => { const last = i === n - 1; L.push({ id:"r" + (i + 1), t:STEPN[d.kind] || "Next", dur:1500, tip:noDash(OO.cueFor(r.states[i], d, { div:"frac" })) + (last ? ` That leaves ${NO(r.value)}.`.replace("That leaves", d.kind === "cancel" || d.kind === "sub" ? "That leaves" : "That makes") : ""), sc:{ i:i + 1, say:1, sym:1 } }); });
      if(k === "oth" && R.alt) L.push({ id:"oth", t:"The other reading", dur:1500, tip:`${symH(OO.symText(R.alt.root, true))} says “${OO.wordsPlain(R.alt.root, { div:"frac" })}”. ${R.alt.value === r.value ? "It makes the same number, but it is another picture." : `That is another picture, and it makes ${NO(R.alt.value)}.`}`, sc:{ alt:1, i:0, say:1, sym:1 } });
    });
    if(q.say) L.forEach(z => { const y = q.say[z.id]; if(y){ if(y[0]) z.t = y[0]; z.tip = y[1]; } });
    return L;
  },
  draw(R, cur, prev, pr, G){
    const key = `${G.W}x${G.H}`; if(R.key !== key){ R.key = key; R.A = layOO(R.run.states, G.W, G.H); R.B = R.alt ? layOO([R.alt.states[0]], G.W, G.H) : null; }
    const S1 = sc => spritesOO(sc.alt ? R.B : R.A, sc.alt ? 0 : sc.i, sc, G.W, G.H, R.sg), B = S1(cur.sc); return pr >= 1 || !prev ? mixOO(null, B, 1) : mixOO(S1(prev.sc), B, pr);
  }
});
const ooQ = (src, q, o) => Object.assign({ eng:"oo", view:"Say what you see", mq:Object.assign({ tab:1, src, seq:["pic", "say", "sym", "go"] }, q || {}) }, o || {});
/* =====================================================================
   ANSWERS THAT ARE MADE ON A PICTURE
     gr  squares, dots or sticks to put on a grid (click, or drag across)
     pk  pieces of a figure to click
   What is made is compared as a shape, wherever it is on the grid.
   s.g = { k:"sq" | "dot" | "stick", x0, x1, y0, y1 }, s.on = a Set of
   places, s.ans = the pieces of a right answer (the library’s pieces).
   ===================================================================== */
const rk = (x, y) => `${Math.round(x)},${Math.round(y)}`;
/* the place that a piece of the library stands on: a square’s corner, a dot, or the middle of a stick (in half units) */
const siteOf = e => { if(e.t === "stick"){ const c = VP.elCentre(e); return `${Math.round(c[0] * 2)},${Math.round(c[1] * 2)}`; } return rk(e.x, e.y); };
const okGrid = f => f.filter(e => e.count !== false).every(e => e.t === "sq" || e.t === "dot" ? Math.abs(e.x - Math.round(e.x)) < 1e-6 && Math.abs(e.y - Math.round(e.y)) < 1e-6 : e.t === "stick" && Math.abs(e.L - 1) < 1e-6 && Math.abs(Math.round(e.a / 90) * 90 - e.a) < 1e-6 && Math.abs(e.x - Math.round(e.x)) < 1e-6 && Math.abs(e.y - Math.round(e.y)) < 1e-6);
const sitesP = (p, n) => (VP.figure(p, n) || []).filter(e => e.count !== false).map(siteOf);
/* a shape, moved to the corner: two are the same when these are. Sticks are in half units, so a move is an even number of them */
const normS = (L, half) => { if(!L.length) return ""; const P = L.map(z => z.split(",").map(Number)), fl = v => half ? v - Math.abs(v % 2) : v, x = fl(Math.min(...P.map(p => p[0]))), y = fl(Math.min(...P.map(p => p[1]))); return P.map(p => `${p[0] - x},${p[1] - y}`).sort().join(" "); };
const turnS = (L, k) => L.map(z => { let [x, y] = z.split(",").map(Number); if(k >= 4) x = -x; for(let i = 0; i < k % 4; i++) [x, y] = [-y, x]; return `${x},${y}`; });
const sameS = (A, B, h) => A.length === B.length && normS(A, h) === normS(B, h), likeS = (A, B, h) => A.length === B.length && upTo(8).some(k => normS(turnS(A, k), h) === normS(B, h));
const gridFor = (L, k, m) => { const P = L.map(z => z.split(",").map(Number)), X = P.map(p => p[0]), Y = P.map(p => p[1]), d = k === "stick" ? 2 : 1; return { k, x0:Math.floor(Math.min(...X) / d) - m, x1:Math.ceil(Math.max(...X) / d) + m, y0:Math.floor(Math.min(...Y) / d) - m, y1:Math.ceil(Math.max(...Y) / d) + m }; };
const COLG = { on:["#8b5cf6", "#5b21b6"], ok:["#4ade80", "#15803d"], bad:["#fca5a5", "#b91c1c"], ans:["#bbf7d0", "#15803d"] };
function grIn(s){
  const g = s.g, u = 40, m = 14, done = isDone(s), nx = g.x1 - g.x0, ny = g.y1 - g.y0, sq = g.k === "sq", W = (nx + (sq ? 1 : 0)) * u + 2 * m, H = (ny + (sq ? 1 : 0)) * u + 2 * m, X = x => m + (x - g.x0) * u, Y = y => m + (y - g.y0) * u;
  const on = done && !s.last ? new Set(s.sol) : s.on, c = done ? s.last ? COLG.ok : COLG.ans : s.mk === false ? COLG.bad : COLG.on; let h = "", hit = "";
  if(sq){ let d = ""; for(let i = 0; i <= nx + 1; i++) d += `M${m + i * u} ${m}V${H - m}`; for(let j = 0; j <= ny + 1; j++) d += `M${m} ${m + j * u}H${W - m}`; h += `<rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" fill="#fff"/><path d="${d}" stroke="#cbd5e1" stroke-width="1.4" fill="none"/>`; for(let y = g.y0; y <= g.y1; y++) for(let x = g.x0; x <= g.x1; x++){ const k = `${x},${y}`; if(on.has(k)) h += `<rect x="${X(x) + 2}" y="${Y(y) + 2}" width="${u - 4}" height="${u - 4}" rx="5" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.6"/>`; } }
  else { for(let y = g.y0; y <= g.y1; y++) for(let x = g.x0; x <= g.x1; x++){ const k = `${x},${y}`; if(g.k === "dot" && on.has(k)) h += `<circle cx="${X(x)}" cy="${Y(y)}" r="13" fill="${c[0]}" stroke="${c[1]}" stroke-width="2.6"/>`; else h += `<circle cx="${X(x)}" cy="${Y(y)}" r="${g.k === "dot" ? 4.4 : 3.6}" fill="#94a3b8"/>`; }
    if(g.k === "stick") sitesG(g).forEach(([k, x, y]) => { const up = x % 2 === 0, cx = m + (x / 2 - g.x0) * u, cy = m + (y / 2 - g.y0) * u, a = u / 2 - 3.5; if(on.has(k)) h += `<path d="M${up ? cx : cx - a} ${up ? cy - a : cy}${up ? `V${cy + a}` : `H${cx + a}`}" stroke="${c[1]}" stroke-width="10" stroke-linecap="round"/><path d="M${up ? cx : cx - a} ${up ? cy - a : cy}${up ? `V${cy + a}` : `H${cx + a}`}" stroke="${c[0]}" stroke-width="5.6" stroke-linecap="round"/>`; }); }
  if(s.cur && !done){ const [x, y] = s.cur.split(",").map(Number), px = g.k === "stick" ? m + (x / 2 - g.x0) * u : sq ? X(x) + u / 2 : X(x), py = g.k === "stick" ? m + (y / 2 - g.y0) * u : sq ? Y(y) + u / 2 : Y(y); hit = `<rect x="${px - 17}" y="${py - 17}" width="34" height="34" rx="8" fill="none" stroke="#f59e0b" stroke-width="3"/>`; }
  return `<svg class="grS" id="grS" viewBox="0 0 ${W} ${H}" style="--gw:${Math.round(W * (s.zoom || 1))}px" tabindex="${done ? -1 : 0}" role="application" aria-label="A grid to build on. Use the arrow keys to move, and the space bar to put a piece in or take it out.">${h}${hit}</svg>`;
}
const sitesG = g => { const L = []; for(let y = g.y0 * 2; y <= g.y1 * 2; y++) for(let x = g.x0 * 2; x <= g.x1 * 2; x++) if((x + y) % 2 !== 0) L.push([`${x},${y}`, x, y]); return L; };
const grMsg = s => `${s.on.size} ${s.on.size === 1 ? s.noun[0] : s.noun[1]}`;
const grHTML = (it, s) => { const d = isDone(s); return `<div class="plotQ grQ${d ? " done" : ""}" id="grQ"><div id="grB">${grIn(s)}</div>${d ? "" : `<div class="plotF"><span id="grM" aria-live="polite">${grMsg(s)}</span><span class="grBt">${s.st0 && s.st0.length ? `<button type="button" class="plotX" data-g="st">${s.stT || "Start again"}</button>` : ""}<button type="button" class="plotX" data-g="cl">Clear</button></span></div>`}</div>`; };
function bindGr(it, s){
  const box = $("grQ"), g = s.g; let mode = null, lastK = null;
  const draw = () => { $("grB").innerHTML = grIn(s); const m = $("grM"); if(m) m.textContent = grMsg(s); };
  const at = e => { const v = $("grS"), r = v.getBoundingClientRect(), b = v.viewBox.baseVal, z = Math.min(r.width / b.width, r.height / b.height), x = (e.clientX - r.left - (r.width - b.width * z) / 2) / z, y = (e.clientY - r.top - (r.height - b.height * z) / 2) / z, u = 40, m = 14; let X = (x - m) / u + g.x0, Y = (y - m) / u + g.y0;
    if(g.k === "sq"){ X = Math.floor(X); Y = Math.floor(Y); } else if(g.k === "dot"){ X = Math.round(X); Y = Math.round(Y); } else { let best = null; sitesG(g).forEach(([k, a, c]) => { const d = Math.hypot(a / 2 - X, c / 2 - Y); if(!best || d < best[0]) best = [d, k]; }); return best && best[0] < .5 ? best[1] : null; }
    return X < g.x0 || X > g.x1 || Y < g.y0 || Y > g.y1 ? null : `${X},${Y}`; };
  const put = (k, on) => { s.mk = null; if(on) s.on.add(k); else s.on.delete(k); };
  $("grB").addEventListener("pointerdown", e => { if(isDone(s)) return; const k = at(e); if(!k) return; e.preventDefault(); mode = !s.on.has(k); lastK = k; s.cur = null; put(k, mode); draw(); try{ $("grB").setPointerCapture(e.pointerId); } catch(x){} });
  $("grB").addEventListener("pointermove", e => { if(mode == null) return; const k = at(e); if(!k || k === lastK) return; lastK = k; if(s.on.has(k) !== mode){ put(k, mode); draw(); } });
  ["pointerup", "pointercancel"].forEach(t => $("grB").addEventListener(t, () => { mode = null; lastK = null; }));
  $("grB").addEventListener("keydown", e => {
    if(isDone(s)) return; const D = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key];
    if(D){ e.preventDefault(); if(!s.cur) s.cur = g.k === "stick" ? `${g.x0 * 2 + 1},${g.y0 * 2}` : `${g.x0},${g.y0}`; else { let [x, y] = s.cur.split(",").map(Number); if(g.k === "stick"){ x += D[0]; y += D[1]; if((x + y) % 2 === 0){ if(D[0]) y += y < g.y1 * 2 ? 1 : -1; else x += x < g.x1 * 2 ? 1 : -1; } if(x < g.x0 * 2 || x > g.x1 * 2 || y < g.y0 * 2 || y > g.y1 * 2) return; } else { x = clamp(x + D[0], g.x0, g.x1); y = clamp(y + D[1], g.y0, g.y1); } s.cur = `${x},${y}`; } draw(); $("grS").focus({ preventScroll:true }); }
    else if(e.key === " " && s.cur){ e.preventDefault(); put(s.cur, !s.on.has(s.cur)); draw(); $("grS").focus({ preventScroll:true }); }
    else if(e.key === "Enter"){ e.preventDefault(); check(); }
  });
  box.addEventListener("click", e => { const b = e.target.closest("[data-g]"); if(!b) return; s.mk = null; s.on = new Set(b.dataset.g === "st" ? s.st0 : []); s.cur = null; draw(); });
}
function markGr(it, s){
  const L = [...s.on], hf = s.g.k === "stick"; if(!L.length) return { invalid:"Build it on the grid first." };
  if(s.st0 && s.st0.length && sameS(L, s.st0, hf)) return { invalid:s.same || "That is where you started. Now build the next figure." };
  if(sameS(L, s.sol, hf)) return { ok:true, marks:[true] };
  if(likeS(L, s.sol, hf)) return { nudge:"That is the right shape, turned round or flipped. Make it face the same way as the other figures." };
  const o = (s.oth || []).find(z => sameS(L, z[0], hf)); s.mk = false; const d = L.length - s.sol.length, w = Math.abs(d) === 1 ? s.noun[0] : s.noun[1];
  return { ok:false, marks:[false], fix:`${o ? o[1] : d ? `You have ${absI(d)} ${w} too ${d > 0 ? "many" : "few"}.`.replace(/^You have (\d+) (\S+) too few/, "You are $1 $2 short") : `You have the right number of ${s.noun[1]}, but one part is in another place.`} ${s.why()}` };
}
/* ---------- pieces to click ---------- */
const pkIn = s => { const p = s.p, f = VP.figure(p, s.n), b = VP.boxOf(f), u = 40, m = 12, W = b.w * u + 2 * m, H = b.h * u + 2 * m, done = isDone(s), sol = done && !s.last ? new Set(s.solI) : s.on; s.dims = { b, u, m };
  return `<svg class="grS pkS" id="pkS" viewBox="0 0 ${f2(W)} ${f2(H)}" style="--gw:${Math.round(W * (s.zoom || 1))}px" role="group" aria-label="Figure ${s.n}">${f.slice().sort((x, y) => zOf(x) - zOf(y)).map(e => { const on = sol.has(e.id), col = on ? done ? s.last ? "B" : "B" : s.mk === false ? "E" : "N" : p.base, c = VP.elCentre(e); return `<g transform="translate(${f2(m + (e.x - b.minX) * u)} ${f2(m + (e.y - b.minY) * u)}) scale(${u})" data-pk="${e.id}"${e.count === false ? "" : ` class="pkP${on ? " on" : ""}" tabindex="${done ? -1 : 0}" role="checkbox" aria-checked="${on}" aria-label="${esc(p.noun[0])} ${f2(c[0])}, ${f2(-c[1])}"`}${on && s.tk ? ' opacity=".38"' : ""}>${pieceH(e, col)}${e.t === "stick" ? `<rect x="0" y="-.25" width="${e.L}" height=".5" transform="rotate(${e.a})" fill="transparent"/>` : e.t === "dot" ? '<circle r=".46" fill="transparent"/>' : ""}</g>`; }).join("")}</svg>`; };
const pkMsg = s => `${s.on.size} ${s.tk ? "taken away" : "chosen"}`;
const pkHTML = (it, s) => { const d = isDone(s); return `<div class="plotQ grQ${d ? " done" : ""}" id="pkQ"><div id="pkB">${pkIn(s)}</div>${d ? "" : `<div class="plotF"><span id="pkM" aria-live="polite">${pkMsg(s)}</span><button type="button" class="plotX" data-g="cl">Clear</button></div>`}</div>`; };
function bindPk(it, s){
  const box = $("pkQ"), draw = f => { $("pkB").innerHTML = pkIn(s); $("pkM").textContent = pkMsg(s); if(f){ const e = box.querySelector(`[data-pk="${f}"]`); if(e) e.focus({ preventScroll:true }); } };
  const flip = id => { s.mk = null; if(s.on.has(id)) s.on.delete(id); else s.on.add(id); };
  box.addEventListener("click", e => { if(isDone(s)) return; if(e.target.closest("[data-g]")){ s.on = new Set(); s.mk = null; draw(); return; } const g = e.target.closest(".pkP"); if(g){ flip(g.dataset.pk); draw(); } });
  box.addEventListener("keydown", e => { const g = e.target.closest && e.target.closest(".pkP"); if(!g || isDone(s)) return; if(e.key === " "){ e.preventDefault(); flip(g.dataset.pk); draw(g.dataset.pk); } else if(e.key === "Enter"){ e.preventDefault(); check(); } });
}
/* what is left has to be the figure before: any choice that leaves it is right */
const fineS = e => { const c = e.t === "stick" ? VP.elCentre(e) : [e.x, e.y]; return `${Math.round(c[0] * 100)},${Math.round(c[1] * 100)}`; };
const nearS = (A, B) => { if(A.length !== B.length) return false; const f = L => { const P = L.map(z => z.split(",").map(Number)), x = Math.min(...P.map(p => p[0])), y = Math.min(...P.map(p => p[1])); return P.map(p => [p[0] - x, p[1] - y]); }; const a = f(A), b = f(B); return a.every(p => b.some(q => Math.abs(p[0] - q[0]) < 3 && Math.abs(p[1] - q[1]) < 3)); };
const leftOK = (p, n, gone) => { const L = VP.figure(p, n).filter(e => e.count !== false && !gone.has(e.id)).map(fineS), B = (VP.figure(p, n - 1) || []).filter(e => e.count !== false).map(fineS); return !B.length ? !L.length : L.length > 0 && nearS(L, B); };
const canPk = (p, n) => { const f = VP.figure(p, n), nw = isNewP(p, n); return !!f && !!VP.figure(p, n - 1) && f.every(e => e.t !== "seat" && e.t !== "cube" && e.count !== false) && leftOK(p, n, new Set(f.filter(e => nw(e.id)).map(e => e.id))); };
function markPk(it, s){
  if(!s.on.size) return { invalid:s.tk ? "Click the pieces to take away first." : "Click the pieces that are new first." }; if(leftOK(s.p, s.n, s.on)) return { ok:true, marks:[true] };
  s.mk = false; const w = cntP(s.p, s.n) - cntP(s.p, s.n - 1), d = s.on.size - w, z = k => k === 1 ? s.p.noun[0] : s.p.noun[1];
  return { ok:false, marks:[false], fix:`${d > 0 ? `That is ${d} ${z(d)} too many.` : d < 0 ? `There ${-d === 1 ? "is 1 more" : `are ${-d} more`}.` : `${cap(wordN(w))} is right, but what is left isn’t figure ${s.n - 1}.`} ${s.why()}` };
}
/* =====================================================================
   A NUMBER SENTENCE TO WRITE. s.src: the one that says it. A sentence that
   says the same thing is right; one that makes the same amount in another
   way gets a look again, for nothing; s.chk takes over when any sentence
   that fits will do.
   ===================================================================== */
const canO = n => { if(n.t === "grp") return canO(n.e); if(n.t === "num") return String(n.v); if(n.op === "+" || n.op === "-"){ const L = []; (function f(m, s){ if(m.t === "grp") return f(m.e, s); if(m.t === "op" && (m.op === "+" || m.op === "-")){ f(m.a, s); f(m.b, m.op === "-" ? -s : s); } else L.push((s < 0 ? "-" : "+") + canO(m)); })(n, 1); return `(${L.sort().join("")})`; } if(n.op === "*"){ const c = n.cnt === "a" ? n.a : n.b, x = n.cnt === "a" ? n.b : n.a; return `${canO(c)}g${canO(x)}`; } return `${canO(n.b)}f${canO(n.a)}`; };
const flipX = n => n.t === "grp" ? flipX(n.e) : n.t === "num" ? String(n.v) : n.op === "*" ? `[${[flipX(n.a), flipX(n.b)].sort().join("*")}]` : n.op === "/" ? `${flipX(n.b)}f${flipX(n.a)}` : `(${sumsX(n).sort().join("")})`;
const sumsX = n => { const L = []; (function f(m, s){ if(m.t === "grp") return f(m.e, s); if(m.t === "op" && (m.op === "+" || m.op === "-")){ f(m.a, s); f(m.b, m.op === "-" ? -s : s); } else L.push((s < 0 ? "-" : "+") + flipX(m)); })(n, 1); return L; };
/* what a typed sentence makes: parts that aren’t whole tiles are allowed here, only the picture needs whole ones */
const valF = n => n.t === "grp" ? valF(n.e) : n.t === "num" ? n.v : (a => (b => n.op === "+" ? a + b : n.op === "-" ? a - b : n.op === "*" ? a * b : b === 0 ? NaN : a / b)(valF(n.b)))(valF(n.a));
const readO = t => { try{ const r = OO.parse(String(t).replace(/=.*$/, "").replace(/\$|°\s*C?/g, "")); if(isNaN(valF(r))) return { err:"Nothing can be divided by 0." }; return { r }; } catch(e){ const m = noDash(e.message || "Check your number sentence."); return { err:/the tiles can show/.test(m) ? `${m.replace(/ is not .*/, "")} doesn’t belong in it. Use numbers, + − × ÷ and brackets.` : /^Powers/.test(m) ? "No powers here. Use numbers, + − × ÷ and brackets." : /^Type an/.test(m) ? "Write your number sentence first." : m }; } };
const SENQ = (o, z) => { const it = itemOf(o, stepOf(o.cat, "sen", Object.assign({ why:o.why, vals:[""], ops:["+", "-", "*", "/"], br:true, neg:false }, z))); it.calc = false; it.sig = o.sig || z.src || ""; return it; };
const OPG = { "+":"+", "-":MINUS, "*":"×", "/":"÷" };
function senHTML(it, s){
  const lock = isDone(s), m = s.marks ? s.marks[0] ? " right" : " wrong" : "", k = (v, t, c) => `<button type="button" class="wkB ${c || ""}" data-sk="${v}"${v === "del" ? ' aria-label="delete"' : ""}>${t}</button>`;
  return `<div class="senQ"><div class="eqLine"><input class="cell ans rowI${m}" id="senI" data-v="0" inputmode="none" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] || "")}"${lock ? " readonly" : ""} aria-label="Your number sentence"></div>${lock ? s.last ? "" : `<div class="rwS">${s.one || "One that says it"}: ${SY(s.src)}</div>` : `<div class="wkP">${[7, 8, 9, 4, 5, 6, 1, 2, 3, 0].map(v => k("d" + v, v, "n")).join("")}${s.br ? k("(", "(", "p") + k(")", ")", "p") : ""}${s.ops.map(o => k(o, OPG[o], "o")).join("")}${k("del", "⌫")}</div>`}</div>`;
}
function bindSen(it, s){
  const i = $("senI"), P = document.querySelector("#qCard .wkP"); if(!P) return; let pos = i.value.length; i.addEventListener("focusout", () => { pos = i.selectionStart; });
  P.addEventListener("pointerdown", () => { if(document.activeElement === i) pos = i.selectionStart; });
  P.addEventListener("click", e => {
    const b = e.target.closest("[data-sk]"); if(!b) return; const v = b.dataset.sk; let t = i.value, a = Math.min(document.activeElement === i ? i.selectionStart : pos, t.length), z = document.activeElement === i && i.selectionEnd > a ? i.selectionEnd : a;
    if(v === "del"){ if(a === z){ const c = t.slice(0, a).replace(/( [-+\u2212×÷] |.)$/, ""); t = c + t.slice(z); a = c.length; } else t = t.slice(0, a) + t.slice(z); }
    else { const L = t.slice(0, a); let h = v[0] === "d" ? v.slice(1) : v === "(" || v === ")" ? v : v === "-" && (!L.trim() || /[-+\u2212×÷(]\s*$/.test(L)) ? MINUS : ` ${OPG[v]} `; if(h[0] === " " && !L.trim()) h = h.trimStart(); t = L + h + t.slice(z); a += h.length; }
    i.value = t; s.vals[0] = t; pos = a; i.classList.remove("right", "wrong"); i.focus({ preventScroll:true }); i.setSelectionRange(a, a);
  });
}
function markSen(it, s){
  const raw = String(s.vals[0] || ""); if(empty(raw)) return { invalid:"Write your number sentence first." }; const R = readO(raw); if(R.err) return { invalid:R.err };
  if(R.r.t === "num") return { nudge:"Write the whole number sentence, not only the answer." };
  if(s.chk){ const c = s.chk(R.r, valF(R.r), raw); if(c === true) return { ok:true, marks:[true] }; if(c && (c.nudge || c.invalid)) return c; return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` }; }
  const T0 = rootO(s.src), w = OO.wordsPlain(R.r, { div:"frac" }); if(canO(R.r) === canO(T0)) return { ok:true, marks:[true] };
  if(flipX(R.r) === flipX(T0) && !s.oops){ s.oops = true; return { nudge:`That makes the same amount, but it says “${w}”. Write it the way that it is said.` }; }
  if(flipX(R.r) === flipX(T0)) return { ok:true, marks:[true] };
  return { ok:false, marks:[false], fix:`${symH(OO.symText(R.r, true, { noAuto:true }))} says “${w}”${near(valF(R.r), OO.val(T0)) ? ". It makes the same number, but it is another picture." : "."} ${s.why()}` };
}
/* =====================================================================
   ORDER OF OPERATIONS: SAY WHAT YOU SEE — THE QUESTIONS
   (MA3-MR-02, MA4-INT-C-01)
   A number sentence describes a picture. “3 × 5” is 3 groups of 5, one
   amount, and “4 ÷ 2” is half of 4, one amount. There is no list of rules
   to remember, and no acronym. Red tiles are taken away (or negative, at
   Spicy) and faded tiles are the part of a fraction that isn’t counted.
   ===================================================================== */
const X_O = "×", D_O = "÷";
const MIDG = [
  () => { const a = rnd(2, 3), b = rnd(2, 5), c = rnd(2, 3), d = rnd(2, 4); return `${a} ${X_O} ${b} + ${c} ${X_O} ${d}`; },
  () => { const a = rnd(2, 3), b = rnd(3, 5), c = rnd(2, 4), q = rnd(1, 3); return `${a} ${X_O} ${b} ${MINUS} ${c * q} ${D_O} ${c}`; },
  () => { const a = rnd(2, 3), b = rnd(2, 4), c = rnd(1, 3), d = rnd(2, 6); return `${a} ${X_O} (${b} + ${c}) + ${d}`; },
  () => { const a = rnd(2, 3), b = rnd(2, 4), c = rnd(1, 3); return `${a * (b + c) + rnd(1, 8)} ${MINUS} ${a} ${X_O} (${b} + ${c})`; },
  () => { const c = rnd(2, 4), q = rnd(2, 4), a = rnd(1, c * q - 1); return `${q + rnd(2, 8)} ${MINUS} (${a} + ${c * q - a}) ${D_O} ${c}`; },
  () => { const b = rnd(2, 3), c = rnd(2, 5), d = rnd(1, 6); return `${rnd(3, 9)} + ${b} ${X_O} ${c} ${MINUS} ${d}`; },
  () => { const c = rnd(2, 3), q = rnd(2, 4), a = c * q + rnd(2, 5); return `(${a} ${MINUS} ${a - c * q}) ${D_O} ${c} + ${rnd(2, 6)}`; },
  () => { const a = rnd(6, 9), b = rnd(2, 4); return `${rnd(2, 3)} ${X_O} (${a} ${MINUS} ${b})`; }
];
const POOL = { sweet:GENO.s3mul.filter((f, i) => ![3, 4].includes(i)), mild:GENO.s3div.concat([GENO.s3mul[3], GENO.s3mul[4], GENO.s3mul[2]]), medium:MIDG, spicy:GENO.ints };
/* a sentence for this level that suits this question. Nothing is 1 group of, or shared into 1 part */
const plainO = src => { const r = rootO(src); let ok = true; (function f(n){ if(n.t === "grp") return f(n.e); if(n.t !== "op") return; if(n.op === "*" || n.op === "/"){ const c = n.op === "/" ? n.b : n.cnt === "a" ? n.a : n.b, x = n.op === "/" ? n.a : n.cnt === "a" ? n.b : n.a; if(c.t === "num" && absI(c.v) < 2 || x.t === "num" && absI(x.v) < 2) ok = false; } f(n.a); f(n.b); })(r); return ok; };
let usedO = new Set();
const genO = (level, ok, pool, lim) => { for(let i = 0; i < 500; i++){ let src; try{ src = OO.symText(OO.build(pick(pool || POOL[level])(), lim || 42).root, true, { noAuto:true }); } catch(e){ continue; } if(usedO.has(src) && i < 300) continue; const v = valO(src); if(level !== "spicy" && (v < 1 || negO(src))) continue; if(level === "spicy" && !pool && !negO(src)) continue; if(!plainO(src)) continue; if(level !== "spicy"){ const o = othR(src); if(o && (o.v < 1 || negO(o.src))) continue; } { const A = amtsO(src).map(z => z.w); if(new Set(A).size < A.length) continue; } if(ok && !ok(src)) continue; usedO.add(src); return src; } return null; };
const othR = src => { const o = OO.otherReading(rootO(src)); return o && !o.same ? { src:symT(o.txt), v:o.run.value, kind:o.kind, w:OO.wordsPlain(o.run.root, { div:"frac" }) } : null; };
const HOWR = { ltr:"That works from left to right.", nobr:"That leaves out the brackets.", right:"That puts the last two together first." };
const slipO = src => { const o = othR(src); return o ? [[o.v, `${HOWR[o.kind]} It says “${o.w}”, but the sentence says “${wdsT(src)}”.`]] : []; };
/* the amounts that are put together or taken away: “5 and 15 make 20.” */
const amtsO = src => OO.chainItems(rootO(src)).map(z => ({ op:z.op, v:OO.val(z.node), w:OO.wordsPlain(z.node, { div:"frac" }), num:z.node.t === "num" }));
const whyO = src => { const A = amtsO(src), v = valO(src), S1 = A.map((z, i) => (i ? z.op === "-" ? " take away " : " and " : "") + OO.fmt(z.v)).join(""), M1 = A.filter(z => !z.num); return `${SY(src)} says “${wdsT(src)}”.${M1.length && A.length > 1 ? ` ${M1.map(z => `${cap(z.w)} is ${OO.fmt(z.v)}`).join(", and ").replace(/, and ([A-Z])/g, (m, c) => `, and ${c.toLowerCase()}`)}.` : ""} ${A.length > 1 ? `${cap(S1)} ${A.some(z => z.op === "-") || A.some(z => z.v < 0) ? "is" : "make"} ${OO.fmt(v)}` : `That is ${OO.fmt(v)}`}.`; };
/* the picture of a sentence as a list of tiles: 4 is drawn as 2 rows of 2, so two sentences can have the same picture */
const picS = s => { const T0 = OO.layout(runO(s).root, { paper:true, measure:() => 0, div:"frac" }).tiles, x = Math.min(...T0.map(t => t.x)), y = Math.min(...T0.map(t => t.y)); return T0.map(t => [Math.round(t.x - x), Math.round(t.y - y), t.s, t.mark ? 1 : 0, t.fade ? 1 : 0].join()).sort().join(" "); };
/* other sentences with nearly the same numbers and signs, the likeliest mistake first */
function nearO(src, level, n){
  const P = symT(src).split(" "), F = flipX(rootO(src)), o = othR(src), C = [], int = level === "spicy"; if(o) C.push(o.src);
  const N0 = symT(src).match(/\(−\d+\)|^−\d+|\d+/g), O0 = P.filter(z => /^[+−×÷]$/.test(z)), mk = (N, O, b) => N.map((x, i) => `${b && b[0] === i ? "(" : ""}${x}${b && b[1] === i ? ")" : ""}${O[i] ? ` ${O[i]} ` : ""}`).join("");
  let D = []; const k = N0.length, G = []; for(let i = 0; i < k; i++) for(let j = i + 1; j < k; j++) if(!(i === 0 && j === k - 1)) D.push(mk(N0, O0, [i, j])); D.push(mk(N0, O0)); G.push(shuffle(D)); D = [];
  O0.forEach((q, i) => { ["+", "−", "×"].forEach(z => { if(z !== q){ const L = O0.slice(); L[i] = z; D.push(mk(N0, L)); } }); }); G.push(shuffle(D)); D = []; for(let i = 0; i + 1 < k; i++){ const L = N0.slice(); [L[i], L[i + 1]] = [L[i + 1], L[i]]; D.push(mk(L, O0)); } G.push(shuffle(D)); D = []; N0.forEach((x, i) => { if(/^\d+$/.test(x)) [1, -1].forEach(d => { const L = N0.slice(); L[i] = String(+x + d); D.push(mk(L, O0)); }); });
  const seen = new Set([F, picS(src)]), out = []; C.concat(G[0].slice(0, 2), shuffle(G[1].concat(G[2])), G[0].slice(2), shuffle(D)).forEach(t => { if(out.length >= (n || 3)) return; let r; try{ r = runO(t); } catch(e){ return; } if(r.maxTiles > 44 || !int && (negO(t) || r.value < 1) || !plainO(t)) return; const s = symT(t), f = flipX(rootO(s)), g = picS(s); if(seen.has(f) || seen.has(g)) return; seen.add(f); seen.add(g); out.push(s); }); return out;
}
/* what the colours mean, when they are there */
const tk = (t, sg) => `<svg class="ooK" viewBox="0 0 44 44" aria-hidden="true">${tileH(t, 2, 2, 1, sg)}</svg>`;
const keyO = (...S0) => { const sg = S0.some(negO), has1 = (n, op) => n.t === "grp" ? has1(n.e, op) : n.t === "op" && (n.op === op || has1(n.a, op) || has1(n.b, op)), has = (r, op) => S0.some(s => has1(rootO(s), op)), r = null, L = []; if(sg) L.push(`${tk({ s:1 }, 1)} 1`, `${tk({ s:-1 }, 1)} ${MINUS}1`); if(has(r, "-")) L.push(`${tk({ s:1, mark:true }, sg)} taken away`); if(has(r, "/")) L.push(`${tk({ s:1, fade:true }, sg)} not counted`); return L.length ? `<div class="ooKey">${L.map(z => `<span>${z}</span>`).join("")}</div>` : ""; };
const cardO = (src, o) => picO(src, o) + keyO(src);
/* the model for this sentence: read it, say it, see it, then make one amount at a time */
const ownO = (src, o) => Object.assign(ooQ(src, { seq:["txt", "wds", "all"] }), { start:"txt", stop:"all", land:"all", mq2:{ tab:1, src, seq:["txt", "wds", "all", "go", "oth"], oth:true } }, o || {});
const exO = (level, src, seq2) => { const e = genO(level, s => s !== src && !!othR(s) && amtsO(s).length === 2) || (level === "spicy" ? "4 + 2 × (−3)" : "4 + 2 × 3"); return Object.assign(ooQ(e, { seq:["pic", "say", "sym"] }), { same:false, view:"Another one", view2:"Say what you see", start:"pic", stop:"last", land:seq2 ? "all" : "sym", mq2:{ tab:1, src, seq:seq2 || ["pic", "say", "sym", "go"] } }); };
/* ---------- the questions ---------- */
const saysW = s => `${SY(s)} says “${wdsT(s)}”.`;
const ooSee = level => { const src = genO(level), W = nearO(src, level, 3); if(W.length < 2) return null; return CH({ cat:"oo-see", key:"see", sig:src, q:"Which number sentence says what you see?", pic:cardO(src), two:true, why:() => `You can see ${wdsT(src)}: ${SY(src)}.`, ...exO(level, src) }, [[SY(src)]].concat(W.map(s => [SY(s), saysW(s)])), 4); };
/* a picture has to be readable when it is small */
const bigO = s => { const T0 = OO.layout(runO(s).root, { paper:true, measure:() => 0, div:"frac" }).tiles, X = T0.map(t => t.x), Y = T0.map(t => t.y); return Math.min(218 / (Math.max(...X) + 40 - Math.min(...X)), 118 / (Math.max(...Y) + 40 - Math.min(...Y))) >= .34; };
const ooDraw = level => { const src = genO(level, bigO, null, 26), W = nearO(src, level, 9).filter(s => runO(s).maxTiles < 34 && bigO(s)).slice(0, 3); if(W.length < 3) return null; const sg = [src, ...W].some(negO), pc = s => ({ svg:picO(s, { W:230, H:130, pad:6, cap:.7, sg }), name:wdsT(s) }); return CH({ cat:"oo-see", key:"draw", gph:true, sig:src, q:`Which picture shows ${SY(src)}?${keyO(src, ...W)}`, why:() => `${SY(src)} says “${wdsT(src)}”.`, ...exO(level, src) }, [[pc(src)]].concat(W.map(s => [pc(s), `That picture shows ${wdsT(s)}: ${SY(s)}.`])), 4); };
const ooSay = level => { const src = genO(level), W = nearO(src, level, 3); if(W.length < 2) return null; const cw = s => cap(wdsT(s)); return CH({ cat:"oo-say", key:"say", sig:src, q:`Which words say ${SY(src)}?`, why:() => whyO(src), ...exO(level, src, ["txt", "wds", "all", "go"]), land:"wds" }, [[cw(src)]].concat(W.map(s => [cw(s), `That is ${SY(s)}.`])), 4); };
const ooWrite = level => { const src = genO(level, s => !!othR(s) || level === "medium"); return SENQ({ cat:"oo-write", key:"write", q:`Write a number sentence that says this. Don’t work it out.<span class="claim oWs">${cap(wdsT(src))}</span>`, why:() => `“${cap(wdsT(src))}” is ${SY(src)}.`, ...exO(level, src), land:"sym" }, { src, br:level !== "sweet", ops:level === "sweet" ? ["+", "-", "*"] : ["+", "-", "*", "/"] }); };
/* the amounts first, then put them together */
const ooAmt = level => { const src = genO(level, s => { const A = amtsO(s); return A.length === 2 && A.some(z => !z.num) && !/^\(/.test(s) && !!othR(s); }), [a, b] = amtsO(src), mi = b.op === "-", v = valO(src), N = src.match(/\d+/g).map(Number);
  return MAKEQ({ cat:"oo-amt", key:"amt", sig:src, q:`${SY(src)} is two amounts ${mi ? "with one taken away from the other" : "put together"}. What are they, and what ${mi ? "is left" : "do they make"}?`, why:() => whyO(src), ...ownO(src, { stop:"all" }) }, [Fr_(a.v, [], { int:true, al:"The first amount" }), Fr_(b.v, [], { int:true, al:"The second amount" }), Fr_(v, [], { int:true, al:mi ? "What is left" : "Altogether" })], `@0@ <span class="uW">${mi ? "take away" : "and"}</span> @1@ <span class="uW">${mi ? "leaves" : "make"}</span> @2@`,
    ([x, y, t]) => { const f = near(x, a.v) && near(y, b.v), g = !mi && near(x, b.v) && near(y, a.v); if((f || g) && near(t, v)) return true; const mk = g ? [true, true, near(t, v)] : [near(x, a.v), near(y, b.v), near(t, v)], o = othR(src); return { marks:mk, say:f || g ? "The two amounts are right." : o && near(t, o.v) ? `${HOWR[o.kind]} It says “${o.w}”.` : [x, y].some(z => N.includes(z) && !near(z, a.v) && !near(z, b.v)) ? `One of those numbers says how many ${/÷/.test(src) ? "parts there are" : "groups there are"}. It isn’t an amount.` : `Say it in words first: “${wdsT(src)}”.` }; }, [a.v, b.v, v]); };
const ooVal = level => { const src = genO(level, s => !!othR(s)); return NUMQ({ cat:"oo-val", key:"val" + (/\(\d/.test(src) ? "b" : ""), sig:src, q:"What does it make?", calc:false, why:() => whyO(src), ...ownO(src) }, [Fr_(valO(src), slipO(src).concat([[-valO(src), valO(src) ? "Check whether there are more positive or more negative tiles." : null]].filter(z => z[1] && level === "spicy")), { int:true })], `${SY(src)} = @0@`); };
const ooChain = level => { const src = genO("medium", s => !!othR(s), GENO.chains, 48), o = othR(src), N = symT(src).split(" "), L1 = `(${N.slice(0, 3).join(" ")}) ${N[3]} ${N[4]}`, L2 = `${N[0]} ${N[1]} (${N.slice(2).join(" ")})`;
  return FORMQ({ cat:"oo-chain", key:"chain", sig:src, q:`${symH(symT(src))} has no brackets to say which amount is made first. What does it mean, and what does it make?`, why:() => `Two signs of the same kind are read from the left, so the first two go together. ${whyO(src)}`, ...ownO(src, { after:true }) }, [Object.assign({ lab:"It means" }, { opts:half() ? [["a", symH(L1)], ["b", symH(L2)]] : [["b", symH(L2)], ["a", symH(L1)]], ans:"a", whys:{ b:`That is another sentence: it makes ${NO(o.v)}.` } }), rowF("It makes", Fr_(valO(src), slipO(src), { int:true }), { full:true })]); };
/* the same three numbers and signs */
const ooThree = level => { const z = until(() => { const c = rnd(2, 4), b = c * rnd(1, 3), a = c * rnd(2, 5) + b, L = pick([[`${a} ${MINUS} ${b} ÷ ${c}`, `(${a} ${MINUS} ${b}) ÷ ${c}`, `${a} ÷ ${c} ${MINUS} ${b}`], [`${a} + ${b} ÷ ${c}`, `(${a} + ${b}) ÷ ${c}`, `${a} ÷ ${c} + ${b}`], [`${c} × ${b + 1} + ${c + 2}`, `${c} × (${b + 1} + ${c + 2})`, `${c} + ${b + 1} × ${c + 2}`]]); return L; }, L => { try{ const V = L.map(valO); return new Set(V).size === 3 && V.every(v => v > 0) && L.every(plainO); } catch(e){ return false; } }); if(!z) return null; const L = shuffle(z);
  return FORMQ({ cat:"oo-val", key:"three", sig:L.join(), q:"The same numbers and the same signs, three ways. What does each one make?", why:() => L.map(s => `${SY(s)} is ${wdsT(s)}, which is ${NO(valO(s))}.`).join(" "), ...ownO(z[1], { start:"txt" }) }, L.map(s => rowF(SY(s), Fr_(valO(s), slipO(s), { int:true }), { full:true }))); };
/* do they make the same amount? */
const PAIRS = {
  y:[() => { const [a, b, c] = [rnd(2, 4), rnd(2, 6), rnd(2, 9)]; return [`${a} × ${b} + ${c}`, `${c} + ${a} × ${b}`, `Both are ${c} and ${a} groups of ${b}, in another order.`]; }, () => { const [a, b, c] = [rnd(2, 9), rnd(2, 4), rnd(2, 6)]; return [`${a} + (${b} × ${c})`, `${a} + ${b} × ${c}`, `${b} groups of ${c} is one amount already, with brackets or without them.`]; }, () => { const [a, b, c] = [rnd(2, 4), rnd(2, 5), rnd(1, 4)]; return [`${a} × (${b} + ${c})`, `${a} × ${b} + ${a} × ${c}`, `${a} groups of (${b} and ${c}) is ${a} groups of ${b} and ${a} groups of ${c}.`]; }],
  n:[() => { const [a, b, c] = [rnd(2, 5), rnd(2, 4), rnd(2, 5)]; return [`${a} + ${b} × ${c}`, `(${a} + ${b}) × ${c}`]; }, () => { const [b, c] = [rnd(2, 3), rnd(2, 4)], a = b * c + rnd(1, 5); return [`${a} − ${b} × ${c}`, `(${a} − ${b}) × ${c}`]; }, () => { const [a, b, c] = [rnd(2, 4), rnd(2, 5), rnd(2, 5)]; return [`${a} × (${b} + ${c})`, `${a} × ${b} + ${c}`]; }],
  y2:[() => { const c = rnd(2, 4), a = c * rnd(1, 4), b = c * rnd(1, 4); return [`(${a} + ${b}) ÷ ${c}`, `${a} ÷ ${c} + ${b} ÷ ${c}`, ""]; }, () => { const c = rnd(2, 4), b = c * rnd(1, 4), a = rnd(2, 9); return [`${a} + (${b} ÷ ${c})`, `${b} ÷ ${c} + ${a}`, "The same two amounts are put together."]; }, () => { const a = rnd(9, 15), b = rnd(2, 5), c = rnd(2, 4); return [`${a} − ${b} − ${c}`, `${a} − (${b} + ${c})`, `Both take away ${b} and ${c}.`]; }],
  n2:[() => { const c = rnd(2, 4), b = c * rnd(1, 3), a = c * rnd(1, 4); return [`(${a} + ${b}) ÷ ${c}`, `${a} + ${b} ÷ ${c}`]; }, () => { const a = rnd(9, 15), b = rnd(3, 6), c = rnd(1, 2); return [`${a} − ${b} + ${c}`, `${a} − (${b} + ${c})`]; }, () => { const c = 2, b = c * rnd(1, 2), a = b * c * rnd(1, 3); return [`${a} ÷ ${b} ÷ ${c}`, `${a} ÷ (${b} ÷ ${c})`]; }]
};
const ooSame = level => { const [Y, N] = level === "sweet" ? [PAIRS.y, PAIRS.n] : level === "mild" ? [PAIRS.y.concat(PAIRS.y2[1]), PAIRS.n.concat(PAIRS.n2[0])] : [PAIRS.y2.concat(PAIRS.y[2]), PAIRS.n2.concat(PAIRS.n[2])], k = rnd(1, 2), A = shuffle(Y).slice(0, k).map(f => [f(), "y"]).concat(shuffle(N).slice(0, 3 - k).map(f => [f(), "n"])); if(A.some(([z, a]) => { try{ return (valO(z[0]) === valO(z[1])) !== (a === "y"); } catch(e){ return true; } })) return null; const L = shuffle(A);
  return SORTQ({ cat:"oo-same", key:"same", keep:true, sig:L.map(z => z[0].join()).join(), q:"Do the two sentences make the same number?", nudge:"Say each one in words.", why:() => L.map(([z, a], i) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${a === "y" ? z[2] || `“${cap(wdsT(z[0]))}” is ${wdsT(z[1])}.` : `“${cap(wdsT(z[0]))}” is ${NO(valO(z[0]))}. “${cap(wdsT(z[1]))}” is ${NO(valO(z[1]))}.`}</span>`).join(""), ...exO(level, L[0][0][0], ["txt", "wds", "all", "go"]) }, L.map(([z], i) => [`<b class="nR">${i + 1}.</b> ${SY(z[0])} and ${SY(z[1])}`, L[i][1]]), [["y", "The same"], ["n", "Not the same"]]); };
/* stories: [level, () => { t: the story, ask, src }] */
const STO = [
  ["sweet", () => { const [a, b, c] = [rnd(3, 9), rnd(2, 4), rnd(2, 5)]; return { t:`${a} people are at a picnic. ${cap(wordN(b))} cars bring ${c} more people each.`, ask:"How many people are there now?", src:`${a} + ${b} × ${c}` }; }],
  ["sweet", () => { const [b, c] = [rnd(2, 4), rnd(2, 5)], a = b * c + rnd(2, 9); return { t:`Mia has $${a}. She buys ${wordN(b)} pies for $${c} each.`, ask:"How many dollars does she have left?", src:`${a} − ${b} × ${c}` }; }],
  ["sweet", () => { const [a, b, c, d] = [rnd(2, 4), rnd(2, 6), 1, rnd(2, 5)]; void c; return { t:`${cap(wordN(a))} tables have ${b} chairs each. ${cap(wordN(d))} more chairs are along the wall.`, ask:"How many chairs are there?", src:`${a} × ${b} + ${d}` }; }],
  ["mild", () => { const [b, c, d] = [rnd(2, 4), rnd(2, 5), rnd(1, 4)]; return { t:`Each of ${b} bags has ${c} red apples and ${d} green apples.`, ask:"How many apples are there?", src:`${b} × (${c} + ${d})` }; }],
  ["mild", () => { const c = rnd(2, 4), b = c * rnd(2, 5), a = rnd(3, 9); return { t:`Leo has ${a} stickers. A pack of ${b} is shared equally by ${c} friends, and Leo is one of them.`, ask:"How many stickers does he have now?", src:`${a} + ${b} ÷ ${c}` }; }],
  ["mild", () => { const c = rnd(2, 4), b = c * rnd(1, 4), a = b / c + rnd(3, 9); return { t:`Ava has $${a}. A bill of $${b} is shared equally by ${c} people, and Ava pays her share.`, ask:"How many dollars does she have left?", src:`${a} − ${b} ÷ ${c}` }; }],
  ["mild", () => { const c = rnd(2, 4), s = c * rnd(3, 5), a = rnd(2, s - 2); return { t:`${a} cards and ${s - a} cards are put together. Then ${c} people share all of them equally.`, ask:"How many cards does each person get?", src:`(${a} + ${s - a}) ÷ ${c}` }; }],
  ["medium", () => { const [a, b, c, d] = [rnd(2, 4), rnd(2, 5), rnd(2, 3), rnd(2, 6)]; return { t:`A hall has ${a} rows of ${b} chairs and ${c} rows of ${d} chairs.`, ask:"How many chairs are there?", src:`${a} × ${b} + ${c} × ${d}` }; }],
  ["medium", () => { const [b, c, d] = [rnd(2, 3), rnd(2, 5), rnd(2, 4)], a = b * (c + d) + rnd(1, 8); return { t:`Zara has $${a}. For each of ${b} friends she buys a drink for $${c} and a snack for $${d}.`, ask:"How many dollars does she have left?", src:`${a} − ${b} × (${c} + ${d})` }; }],
  ["medium", () => { const c = rnd(2, 4), q = rnd(2, 5), d = rnd(2, 6), a = c * q + d; return { t:`There are ${a} pencils, but ${d} of them are broken. The rest are shared equally by ${c} groups.`, ask:"How many pencils does each group get?", src:`(${a} − ${d}) ÷ ${c}` }; }],
  ["medium", () => { const [b, c, d] = [rnd(2, 4), rnd(5, 8), rnd(2, 3)]; return { t:`${cap(wordN(b))} boxes had ${c} pens each. ${cap(wordN(d))} pens were taken out of <b>every</b> box.`, ask:"How many pens are left?", src:`${b} × (${c} − ${d})` }; }],
  ["spicy", () => { const [a, b, c] = [rnd(2, 6), rnd(3, 5), rnd(2, 4)]; return { t:`It is ${a} °C. The temperature goes down ${c} °C each hour, for ${b} hours.`, ask:"What is the temperature then, in °C?", src:`${a} − ${b} × ${c}`, deg:1 }; }],
  ["spicy", () => { const [a, b, c] = [rnd(5, 9), rnd(2, 4), rnd(2, 4)]; return { t:`It is −${a} °C. The temperature goes up ${c} °C each hour, for ${b} hours.`, ask:"What is the temperature then, in °C?", src:`−${a} + ${b} × ${c}`, deg:1 }; }],
  ["spicy", () => { const [a, b, c] = [rnd(5, 12), rnd(2, 5), rnd(2, 4)]; return { t:`In a game, Kai has ${a} points. He turns over ${wordN(b)} cards worth −${c} each.`, ask:"What is his score now?", src:`${a} + ${b} × (−${c})` }; }],
  ["spicy", () => { const [a, b, c] = [rnd(1, 3), rnd(2, 3), rnd(2, 4)]; return { t:`A lift is at floor −${a}. It goes down ${c} floors, ${b === 2 ? "twice" : "three times"}.`, ask:"What floor is it at now?", src:`−${a} − ${b} × ${c}` }; }]
];
const stoFor = level => { const L = STO.filter(z => z[0] === level || level === "medium" && z[0] === "mild" && half(.3)); return until(() => pick(L)[1](), z => { try{ const v = valO(z.src); return plainO(z.src) && (level === "spicy" ? absI(v) < 26 : v > 0) && runO(z.src).maxTiles < 64; } catch(e){ return false; } }, 200); };
const ooStory = level => { const z = stoFor(level); if(!z) return null; const src = symT(z.src); if(level === "sweet"){ const W = nearO(src, level, 3); return CH({ cat:"oo-story", key:"sto", two:true, sig:z.t, q:`${NB(z.t)} ${z.ask} Which number sentence says it?`, why:() => `It is ${wdsT(src)}: ${SY(src)}, which is ${NO(valO(src))}.`, ...exO(level, src), land:"sym" }, [[SY(src)]].concat(W.map(s => [SY(s), saysW(s)])), 4); }
  if(level === "mild" || half()) return SENQ({ cat:"oo-story", key:"stw", sig:z.t, q:`${NB(z.t)} ${z.ask} Write the number sentence. Don’t work it out.`, why:() => `It is ${wdsT(src)}: ${SY(src)}, which is ${NO(valO(src))}.`, ...exO(level, src), land:"sym" }, { src });
  return NUMQ({ cat:"oo-story", key:"stv", sig:z.t, q:`${NB(z.t)} ${z.ask}`, calc:false, why:() => `It is ${wdsT(src)}: ${NW(`${SY(src)} = ${NO(valO(src))}`)}.`, ...exO(level, src) }, [Fr_(valO(src), othR(src) ? [[othR(src).v, `That is ${wdsT(othR(src).src)}: ${SY(othR(src).src)}.`]] : [], { int:true })]); };
/* a sentence, and which story it tells: the same numbers in every story */
const ooTell = level => { const [b, c] = [rnd(2, 3), rnd(2, 4)], d = rnd(2, 5), a = b * (c + d) + rnd(1, 6), m = pick([0, 1, 2]);
  const S3 = m === 0 ? [[`${d} + ${b} × ${c}`, `${d} people are in a room. ${cap(wordN(b))} families of ${c} come in.`], [`${b} × (${d} + ${c})`, `${cap(wordN(b))} rooms each have ${d} adults and ${c} children in them.`], [`${d} + ${b} + ${c}`, `${d} people are in a room. ${b} adults and ${c} children come in.`]]
    : m === 1 ? [[`${a} − ${b} × ${c}`, `Tom has $${a}. He buys ${wordN(b)} books for $${c} each.`], [`${a} − ${b} − ${c}`, `Tom has $${a}. He spends $${b}, and then he spends $${c}.`], [`(${a} − ${b}) × ${c}`, `${c} people have $${a} each, and each of them spends $${b}.`]]
    : [[`${b} × (${c} + ${d})`, `${cap(wordN(b))} packs each have ${c} pens and ${d} pencils.`], [`${b} × ${c} + ${d}`, `${cap(wordN(b))} packs have ${c} pens each. ${cap(wordN(d))} more pens are on the desk.`], [`${b} + ${c} + ${d}`, `There ${b === 1 ? "is" : "are"} ${b} rulers, ${c} pens and ${d} pencils.`]];
  const L = S3.map(z => [symT(z[0]), z[1]]), i = pick([0, 0, 1]), ok = L[i], src = ok[0]; if(b === c || b === d || c === d || runO(src).maxTiles > 64 || new Set(L.map(z => valO(z[0]))).size < 3) return null;
  return CH({ cat:"oo-story", key:"tell", sig:src, q:`Which story does ${SY(src)} tell?`, why:() => `${SY(src)} says “${wdsT(src)}”.`, ...exO(level, src, ["txt", "wds", "all"]), land:"wds" }, [[ok[1]]].concat(shuffle(L.filter(z => z !== ok)).map(z => [z[1], `That story is ${wdsT(z[0])}: ${SY(z[0])}.`])), 3); };
/* a number that is missing */
const ooFit = level => { const sp = level === "spicy", z = until(() => { const k = pick(sp ? [0, 1, 2, 3] : [0, 1, 2, 3, 4]), [b, c] = [rnd(2, 4), rnd(2, 5)], a = rnd(2, 9), S0 = sp ? [[`☐ + ${b} × (−${c})`, `${a} + ${b} × (−${c})`, a], [`${a} − ☐ × ${c}`, `${a} − ${b} × ${c}`, b], [`−${a} + ☐ × ${c}`, `−${a} + ${b} × ${c}`, b], [`${b} × (☐ + ${a})`, `${b} × (−${c + a} + ${a})`, -(c + a)]] : [[`${a} + ☐ × ${c}`, `${a} + ${b} × ${c}`, b], [`${b * c + a} − ${b} × ☐`, `${b * c + a} − ${b} × ${c}`, c], [`${b} × (☐ + ${c})`, `${b} × (${a} + ${c})`, a], [`${a} + ☐ ÷ ${b}`, `${a} + ${b * c} ÷ ${b}`, b * c], [`(☐ + ${a}) ÷ ${b}`, a < b * c ? `(${b * c - a} + ${a}) ÷ ${b}` : "", b * c - a]]; const q = S0[k]; if(!q[1]) return null; let v; try{ v = valO(q[1]); } catch(e){ return null; } return { t:q[0], src:symT(q[1]), x:q[2], v, k }; }, z => (sp || z.v > 0) && z.x !== 1 && plainO(z.src)); if(!z) return null;
  const parts = z.t.split("☐"), A = amtsO(z.src);
  return NUMQ({ cat:"oo-fit", key:"fit" + z.k, sig:z.t + z.v, q:"What is the missing number?", calc:false, why:() => `${cap(wdsT(z.src))} is ${NO(z.v)}, so the missing number is ${NO(z.x)}.${A.length === 2 && !A[1].num ? ` ${cap(A[1].w)} has to be ${OO.fmt(A[1].v)}.` : ""}`, ...exO(level, z.src, ["txt", "wds", "all", "go"]) }, [Fr_(z.x, [], { int:true, al:"The missing number" })], `${NW(parts[0].trim() ? NB(parts[0]) : "")} @0@ ${NW(NB(parts[1]))} = ${OO.fmt(z.v)}`); };
/* two answers to one sentence */
const ooWho = level => { const ch = level === "medium" && half(), src = genO(level, s => { const o = othR(s); return !!o && o.v !== valO(s) && (level !== "spicy" || absI(o.v) < 40); }, ch ? GENO.chains : null), o = othR(src), v = valO(src), [a, b] = shuffle(PEOPLE).slice(0, 2), r = half(), R = r ? a : b, W0 = r ? b : a, bad = { ltr:[`${W0}: you always start at the left`, `Say it in words: “${wdsT(src)}”. Each amount comes first, wherever it is.`], nobr:[`${W0}: the brackets don’t change anything`, `Brackets make one amount. Without them it says “${o.w}”.`], right:[`${W0}: the last two go together first`, `Nothing holds the last two together. It says “${wdsT(src)}”.`] }[o.kind];
  return CH({ cat:"oo-who", key:"who", sig:src, q:`What does ${symH(symT(src))} make? ${CLAIM(a, NO(r ? v : o.v))}${CLAIM(b, NO(r ? o.v : v))}Who is right, and why?`, why:() => `${ch ? "Two signs of the same kind are read from the left. " : ""}${whyO(src)}`, ...ownO(src, ch ? { after:true } : null) }, [[`${R}: it says “${wdsT(src)}”`], bad, [`${W0}: it says “${o.w}”`, `That is ${SY(o.src)}.`], ["Both of them: it depends where you start", "One sentence says one thing, so it makes one number."]], 4); };
/* one of your own */
const ooMake = level => { const t = pick([-8, -7, -5, -4, -2, 0, 3, 5, 7]), sg = pick([["+", "×"], ["−", "×"], ["+", "÷"]]), sol = { "+×":() => `${t + 6 < 0 ? MINUS + (-6 - t) : t + 6} + 2 × (−3)`, "−×":() => `${t - 6 < 0 ? MINUS + (6 - t) : t - 6} − 2 × (−3)`, "+÷":() => `${t + 3} + (−6) ÷ 2` }[sg.join("")]();
  return SENQ({ cat:"oo-make", key:"make", sig:t + sg.join(), q:`Write a number sentence that makes <b>${NO(t)}</b>. Use a ${NW(sg[0])} and a ${NW(sg[1])}, and at least one negative number.`, why:() => `One that works is ${NW(`${SY(sol)} = ${NO(t)}`)}. There are many others.` }, { src:sol, one:"One that works", ops:["+", "-", "*", "/"], chk:(r, v, raw) => { const T0 = OO.symText(r, true); const miss = sg.filter(z => !T0.replace(/\(−|^−/g, "").includes(z)); if(miss.length) return { nudge:`Use a ${miss.join(" and a ")} as well.` }; if(!hasNegN(r)) return { nudge:"Use at least one negative number." }; const w = OO.wordsPlain(r, { div:"frac" }); return near(v, t) ? true : `${symH(OO.symText(r, true, { noAuto:true }))} says “${w}”, ${isInt(v) ? `which is ${NO(v)}` : "which isn’t a whole number"}.`; } }); };
const ooAsn = level => asnQ({ cat:"oo-asn", key:"asn", q:"Always, sometimes or never? The numbers can be any numbers.", ...exO(level, "3 + 2 × 4", ["txt", "wds", "all", "go", "oth"]), }, [
  ["With only + signs, moving the brackets changes the answer.", "n", `The same amounts are put together: ${SY("2 + (3 + 4)")} and ${SY("(2 + 3) + 4")} both make 9.`],
  ["With only × signs, moving the brackets changes the answer.", "n", `${SY("2 × (3 × 4)")} and ${SY("(2 × 3) × 4")} both make 24.`],
  ["With only − signs, moving the brackets changes the answer.", "s", `${SY("9 − (4 − 3)")} is 8 and ${SY("9 − 4 − 3")} is 2. With 0 at the end, they are the same.`],
  [`3 groups of (a number and 2) is the same as 3 groups of the number, and 6.`, "a", "Each of the 3 groups has a 2 in it."],
  [`5 and 3 groups of a number is the same as 8 groups of the number.`, "s", "Only when the number is 1."],
  [`Half of (a number and 6) is the same as half of the number, and 3.`, "a", "Half of the whole is half of each amount."],
  [`Half of (a number and 6) is the same as half of the number, and 6.`, "n", "Half of the 6 is 3, so it is always 3 less."],
  [`10 take away 2 groups of a number is a negative number.`, "s", "It is when the number is more than 5."],
  [`5 and (3 groups of a number) is the same without the brackets.`, "a", "3 groups of a number is one amount already."],
  [`2 groups of (a number and 1) is the same as 2 groups of the number, and 1.`, "n", "Both of the groups have a 1 in them, so it is always 1 more."]
], 4);
/* =====================================================================
   THE PAPERS — ten makers a level
   ===================================================================== */
const PLANS_Q = {
  vp:typeof vpNext === "undefined" ? null : {
    sweet:[vpNext, vpSum, vpNew, vpPart, vpZero, vpSay, vpNextB, vpSame, vpFar, vpMis],
    mild:[vpNext, vpCol, vpNew, vpPart, vpZero, vpWho, vpFar, vpBack, vpSame, vpMis],
    medium:[vpGap, vpCol, vpAny, vpPart, vpZero3, vpWho, vpExp, vpLeft, vpSort, vpMis],
    spicy:[vpNext, vpAny, vpNon, vpTwo, vpExp, vpLeft, vpWho, vpSay, vpMake, vpAsn] },
  oo:typeof ooSee === "undefined" ? null : {
    sweet:[ooSee, ooAmt, ooDraw, ooVal, ooSay, ooStory, ooWrite, ooVal, ooSame, ooWho],
    mild:[ooSee, ooVal, ooDraw, ooAmt, ooWrite, ooTell, ooVal, ooStory, ooSame, ooWho],
    medium:[ooVal, ooWrite, ooChain, ooDraw, ooStory, ooFit, ooThree, ooSee, ooSame, ooWho],
    spicy:[ooSee, ooVal, ooDraw, ooWrite, ooStory, ooVal, ooFit, ooMake, ooWho, ooAsn] }
};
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
  if(typeof usedP !== "undefined") usedP = new Set(); if(typeof usedO !== "undefined") usedO = new Set();
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__SIQ_DEBUG__) console.error(e); } } return last; };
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
const viewName = it => it && it.mq ? (it.after && !it.settled ? "The model" : it.settled && it.view2 || it.view || "The model") : "The model";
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
  const mq = it.settled && it.mq2 || it.mq, S = E.S; S.set.tab = mq.tab; Object.assign(S.set, SETQ, it.set || {});
  S.q = mq; S.R = E.derive(mq); Object.assign(S, TRANSIENT, { votes:{} });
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
function wordsOf(s){
  const it = MQ; if(!it.settled && it.stepT && it.stepT[s.id]) return it.stepT[s.id];
  let tip = ""; try{ tip = E.tipOf(s) || ""; } catch(e){}
  if(it.settled && it.tips && it.tips[s.id]) tip = it.tips[s.id];
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\s*(.)/, (m, a, c) => upX(c))}`;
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
  if(s.t === "sen") return markSen(it, s);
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
  if(s.sel == null) return { invalid:s.gph ? "Choose a picture first." : "Choose an answer first." };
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
  if(s.t === "sen") return senHTML(it, s);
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
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${lock ? " disabled" : ""}${G1 ? ` aria-label="Picture ${L}${o.h.name ? ": " + esc(o.h.name) : ""}"` : ""}><span class="key">${L}</span>${G1 ? o.h.svg : `<span class="mo">${NB(o.h)}</span>`}</button>`;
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
  if(!isDone(s)){ if(s.t === "bd") bindBd(it, s); if(s.t === "sen") bindSen(it, s); }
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
  "vp-next":"Building a figure", "vp-new":"Finding what is new", "vp-zero":"Going back to figure 0", "vp-sum":"Matching a sum with a way of seeing it", "vp-part":"The parts of a far figure", "vp-say":"Describing a far figure", "vp-far":"How many in a far figure", "vp-back":"Which figure is it?", "vp-same":"Patterns that add the same number", "vp-sort":"The same number each time, or not", "vp-non":"Patterns that grow by more each time", "vp-any":"Expressions that fit a pattern", "vp-exp":"Writing an expression for any figure", "vp-make":"Making up a pattern", "vp-asn":"Patterns: always, sometimes or never", "vp-mis":"Patterns: explaining what went wrong",
  "oo-see":"Matching a picture and a number sentence", "oo-say":"Saying a number sentence in words", "oo-write":"Writing a number sentence from words", "oo-amt":"Finding the amounts first", "oo-val":"Working out a number sentence", "oo-chain":"Signs of the same kind, in order", "oo-same":"Same answer, or not", "oo-story":"Stories and number sentences", "oo-fit":"A missing number", "oo-make":"Making a number sentence", "oo-asn":"Order of operations: always, sometimes or never", "oo-who":"Order of operations: who is right, and why"
};
const SUB = {
  vp:"Ten questions about patterns made of tiles, dots and matchsticks. What stays the same? What grows?",
  oo:"Ten questions. A number sentence says what is in a picture, so say it in words first."
};
const DESC = {
  vp:{ sweet:"Build the next figure, find what is new, and match a sum with the colours. The model sits beside you.", mild:"Figure 10 and beyond, going back to figure 0, and two ways of seeing one pattern.", medium:"Missing figures, figure 30, and expressions for any figure. Ask for the model if you need it.", spicy:"Figure 100, patterns that grow by more each time, and one that you make up. The model comes after you check." },
  oo:{ sweet:"Groups of tiles, with + and −. Match pictures, words and number sentences.", mild:"Now with ÷ (half of, a third of) and brackets. The model sits beside you.", medium:"Three amounts, signs in a row and missing numbers. Ask for the model if you need it.", spicy:"Positive and negative numbers. The model comes after you check." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg", "√":"sqrt", "π":"pi", "²":"sq" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/=/g, " =");
const CALC_KEY = "mmt.seeItQuiz.calc";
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
    tool:CFG.tool, topic:CFG.scope === "oo" ? "number" : "algebra", level:L0.name, levelKey:Q.levelKey, score:s.score, total:s.total, percent:pct, masteryTopic:CFG.mastery, types,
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
  Q.levelKey = k; Q.items = buildPaper(k); if(k === "spicy") Q.items.forEach(z => { if(z.view2) z.after = true; }); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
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
window.__SIQ__ = { run:window.__SIQ_DEBUG__ ? c => eval(c) : null, tidyS, readX, readQ, wkRead, solveFor:e => typeof bestW === "undefined" ? null : ({ v:vOf(e), best:bestW(e), min:pathK(e).length, q:"Solve " + EQ(e) + ".", why:() => chkS(e, vOf(e)), whyW:() => SOLVE(e) + chkS(e, vOf(e)), slip:(b, z) => slipOf(b.l + " = " + b.r, z) }), MMT_MATHBOX, scPcs:() => typeof scPcs === "undefined" ? null : scPcs, dimS:() => [SCW, SCH], Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
