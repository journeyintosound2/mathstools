/* =====================================================================
   STAGE 4 AREA — STUDENT QUIZZES (2026-12-30)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/area-4-quiz/parts/*.js, what the papers of the equations
   family share (tools/equations-quiz/parts), the card, the marking and the
   page of the linear family (tools/linear-quiz/parts) and the engines of
   the teaching tools How Big Is a Hectare? (ENG.hb), Which Height Goes
   with It? (ENG.wh) and How Many Formulas Do You Need? (ENG.hf), cut from
   their pages and wrapped by engines.py. Fix an engine in its tool (or in
   tools/relate), then re-run tools/area-4-quiz/build.py.

   Three pages, one engine (window.ARQ.scope): Units of Area (un), Base,
   Height and Any Side (bh), and Kites, Rhombuses and Trapeziums (kt).
   Each runs Sweet to Spicy, ten questions. Stage 4: MA4-ARE-C-01.

   Some answers are MADE: a set square slides along a side to find its
   height at Sweet and Mild, and a corner is dragged on centimetre squares
   until a shape has the right area. A unit is chosen with a reason, and
   more than one unit can be right: the reason decides. From Mild, there
   are lengths that aren't needed. Any right answer is right: it is worked
   out, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board, mostly for another one of the
   same kind, with Show me ▸ / ◀. Sweet and Mild: beside the question.
   Medium: the steps on request (recorded). Spicy: only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, moved
   or chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"un", tool:"units-of-area-student-quiz", title:"Units of Area", short:"Units of Area", mastery:"units-of-area" }, window.ARQ || {});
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
ENG.wh = (function(HOOK){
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
     WHICH HEIGHT GOES WITH IT?: settings
     ===================================================================== */
  const STORE = "mmt.whichHeight.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Lean it", 2:"Any side", 3:"Same area", 4:"What do you need?" };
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
  function optsL(L, n){ const O2 = [], W = {}, seen = new Set(); L.forEach(z => { if(!z) return; const [h, why, svg] = z, key = String(h).replace(/<span class="fd">/g, "/").replace(/<span class="rd">/g, "^").replace(/<[^>]+>/g, "").replace(/\s/g, "") + (svg || ""); if(seen.has(key) || O2.length >= (n || 3)) return; seen.add(key); const id = "abcdef"[O2.length]; O2.push(svg ? [id, String(h), svg] : [id, String(h)]); W[id] = why; }); return { ok:"a", opts:O2, why:W }; }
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


  /* ================= relate/heights.js: a base and the height that goes with it (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js and parts.js. Shapes are lists of corners in cm, y up, in order (either way round). Side i runs from corner i to corner i + 1.
       facts      areaP(P) · bsP(P, i) side i: { p, q, L its length, d along it, n into the shape } · hiP(P, i) the height that goes with it, always worked out from the area · apP(P, i) the corner the height comes down from (one whose foot is on the side, if there is one) · ftP(P, i) how far along the side its foot is (less than 0 or more than L: outside) · rtP(P, i) the turn that puts side i at the bottom
       making     triB(b, h, x) base b, top corner x along and h up · parB(b, h, x) · triS3([a, b, c]) from three sides, a at the bottom · parS(p, q, hp) two sides and the height for p
       bhS        one shape. State: { m:"bh", P, b the base (null: none yet), rot, h 0..1 the height drawn up from its foot, sq:{ at, on } a set square that slides along the base, sl:[words for each side], hs:i a side that is a height, hl words for the height, ra:[corners with a right angle]
                    xl:[{ p, q, n letter, w words, c colour, r:{ p, d, n } right angle, e:[p, q] the base line made longer }] other lines · pt:[{ p, n, st "g" "r" }] places · loc:[distances from the base] lines level with it · gh:[P] dashed outlines · cp:[P] copies, cpo how strong · mid words in the middle · gr a grid that turns with the shape · lawn a rectangle behind it · fc "path"
                    fit:[turns] and inc:[points] and wl the widest label keep the scale the same all through a question · hd:[{ k, p }] handles · tx:[lines on top, or [words, "g"]] }
       leS        a frame that is pushed over and a stack that slides. State: { m:"le", w, fr:{ s, a the angle from the ground, mx }, st:{ h, d, mx }, for each: e, k its edge and its area in words, hl how high, sl its sloping side (slw: it has one somewhere in this question), ag the angle in words · cut 0..1 the end cut off and moved across · gr squares · hd handles, tx }
       shT(P, o)  a small one for a choice
     The scale is true: every length is drawn as long as it says. ================= */
  const HTC = { fill:"#9fdcb5", edge:"#14532d", base:"#1d4ed8", ht:"#c2410c", oth:"#475569", pale:"#dcfce7", xx:"#7c3aed" };
  const areaP = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };
  const cwP = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0; };
  const bsP = (P, i) => { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, q, L, d, n:cwP(P) ? [d[1], -d[0]] : [-d[1], d[0]] }; };
  const hiP = (P, i) => areaP(P) * (P.length === 3 ? 2 : 1) / bsP(P, i).L;
  const alP = (P, i, z) => { const s = bsP(P, i); return (z[0] - s.p[0]) * s.d[0] + (z[1] - s.p[1]) * s.d[1]; };
  const apP = (P, i) => { if(P.length === 3) return (i + 2) % 3; const L = bsP(P, i).L, c = [(i + 3) % 4, (i + 2) % 4], out = j => { const x = alP(P, i, P[j]); return Math.max(0, -x, x - L); }; return out(c[0]) <= out(c[1]) + 1e-9 ? c[0] : c[1]; };
  const ftP = (P, i) => alP(P, i, P[apP(P, i)]);
  const rtP = (P, i) => { const s = bsP(P, i); return -Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI; };
  const triB = (b, h, x) => [[0, 0], [b, 0], [x, h]], parB = (b, h, x) => [[0, 0], [b, 0], [b + x, h], [x, h]];
  const triS3 = s => { const [a, b, c] = s, x = (a * a + c * c - b * b) / (2 * a); return [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, c * c - x * x))]]; }, parS = (p, q, hp) => parB(p, hp, Math.sqrt(Math.max(0, q * q - hp * hp)));
  const roP = (p, r) => { const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  const ptL = L => L.map(p => `${f1(p[0])},${f1(p[1])}`).join(" ");

  /* the lines over the picture. What goes keeps its name; what comes has another until it is there */
  function topT(sp, b, A, B, t, op, key){
    const u = Math.min(G.u, b.h / 11), fs = u * 1.42, n = Math.max((A.tx || []).length, (B.tx || []).length), lh = fs * 1.36; if(!n) return b; const z = (L, i) => { const q = (L.tx || [])[i]; return q == null ? ["", ""] : Array.isArray(q) ? q : [q, ""]; };
    for(let i = 0; i < n; i++){ const a = z(A, i), c = z(B, i), y = b.y + fs * .95 + i * lh, put = (q, k, o) => { if(q[0] && o > .02) sp.push(txS(k + i, b.x + b.w / 2, y, q[0], { fs:Math.min(fs, (b.w - u) / Math.max(1, txW(q[0], 1))), c:q[1] === "g" ? COL.ans : q[1] === "r" ? COL.red : COL.ink, fix:true, own:true, z:4, o:op * o })); }; if(a[0] === c[0]) put(c, key, 1); else { if(t < 1) put(a, key, 1 - seg(t, 0, .4)); put(c, t < 1 ? key + "n" : key, t < 1 ? seg(t, .6, 1) : 1); } }
    const h = n * lh + fs * .15; return { x:b.x, y:b.y + h, w:b.w, h:b.h - h };
  }
  /* a label that keeps its name: between two steps the stage fades one into the other; after an answer it fades here */
  function putL(sp, key, wa, wb, t, x, y, o){
    if(G.e < 1 || t >= 1 || wa === wb){ if(wb) sp.push(txS(key, x, y, wb, o)); return; } const on = Math.abs(2 * t - 1), w = t < .5 ? wa : wb; if(w && on > .02) sp.push(txS(key, x, y, w, Object.assign({}, o, { o:(o.o == null ? 1 : o.o) * on })));
  }

  /* ---------------- one shape ---------------- */
  const bhPts = Z => Z.P.concat(Z.inc || []), bhBox = L => { const x = L.map(p => p[0]), y = L.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  function bhL(Z, b, u){
    const mx = Math.min(b.w * .17, txW(Z.wl || "10 cm", u * 1.18) * .8 + u * .8), mt = u * (Z.mt == null ? 1.5 : Z.mt), mb = u * 2.1, S = Math.min(...(Z.fit || [Z.rot || 0]).map(r => { const q = bhBox(bhPts(Z).map(p => roP(p, r))); return Math.min((b.w - 2 * mx) / Math.max(.01, q[2] - q[0]), (b.h - mt - mb) / Math.max(.01, q[3] - q[1])); }));
    const hi = Math.max(...(Z.fit || [Z.rot || 0]).map(r => { const q = bhBox(bhPts(Z).map(p => roP(p, r))); return q[3] - q[1]; })) * S;      // on a phone it sits right under the question
    return { S, cx:b.x + b.w / 2, cy:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hi + u * 1.2, b.h - mt - mb)) / 2 };
  }
  const sqD = (P, i) => ftP(P, i) < bsP(P, i).L * .03 ? 1 : -1;      // the set square slides point first, with its body behind it
  const sqP = (s, at, H, dir, M) => { const f = (a, h) => M([s.p[0] + s.d[0] * a + s.n[0] * h, s.p[1] + s.d[1] * a + s.n[1] * h]), z = dir, e0 = f(at, 0), eH = f(at, H), eW = f(at + z * H * .62, 0), nm9 = Math.max(0, ...[0, 1].map(j => { const hi9 = j ? G.H : G.W, v = eW[j], d9 = v - e0[j]; return v < 3 ? (3 - v) / Math.abs(d9) : v > hi9 - 3 ? (v - hi9 + 3) / Math.abs(d9) : 0; })), w = H * .62 * Math.max(.4, 1 - nm9); return { o:[e0, eH, f(at + z * w, 0)], i:[f(at + z * w * .17, H * .13), f(at + z * w * .17, H * .57), f(at + z * w * .61, H * .13)] }; };
  /* a right-angle box at z: along d, and up n */
  const raS = (M, z, d, n, k, c) => { const p = M(z), a = M([z[0] + d[0], z[1] + d[1]]), b = M([z[0] + n[0], z[1] + n[1]]), un = (v, w) => { const L = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1; return [(w[0] - v[0]) / L * k, (w[1] - v[1]) / L * k]; }, e = un(p, a), f = un(p, b); return `<path d="M${f1(p[0] + e[0])} ${f1(p[1] + e[1])}l${f1(f[0])} ${f1(f[1])}l${f1(-e[0])} ${f1(-e[1])}" fill="none" stroke="${c}" stroke-width="2.2"/>`; };
  function bhS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "bt"), u = Math.min(G.u, b1.h / 11), a = bhL(A, b1, u), c = A === B ? a : bhL(B, b1, u), S = Math.exp(lerp(Math.log(a.S), Math.log(c.S), t)), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), r = n("rot"), same = A.P.length === B.P.length, P = same ? B.P.map((p, i) => [lerp(A.P[i][0], p[0], t), lerp(A.P[i][1], p[1], t)]) : B.P;
    const ct = Z => { const q = bhBox(P.concat(Z.inc || []).map(p => roP(p, r))); return [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; }, m1 = ct(A), m2 = ct(B), m = [lerp(m1[0], m2[0], t), lerp(m1[1], m2[1], t)], cx = lerp(a.cx, c.cx, t), cy = lerp(a.cy, c.cy, t), M = p => { const q = roP(p, r); return [cx + (q[0] - m[0]) * S, cy - (q[1] - m[1]) * S]; }, inv = z => roP([(z[0] - cx) / S + m[0], (cy - z[1]) / S + m[1]], -r);
    const id = `h${G.W | 0}x${G.card ? 1 : 0}`, lines = [], lw = Math.max(3, u * .24), fs = u * 1.18, cen = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`;
    const pair = (k, f) => { const x = A[k], y = B[k]; if(JSON.stringify(x) === JSON.stringify(y)){ if(y) f(y, 1, B); } else { if(x) f(x, 1 - seg(t, 0, .4), A); if(y) f(y, seg(t, .5, 1), B); } }, pg = (Q, fill, st, sw, d, on) => `<polygon points="${ptL(Q.map(M))}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}${on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`, ln = (p, q, st, sw, d, on) => { const e = M(p), f = M(q); return `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(f[0])}" y2="${f1(f[1])}" stroke="${st}" stroke-width="${f1(sw)}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`; }, seen = (p, q) => { const e = M(p), f = M(q); lines.push({ x1:e[0], y1:e[1], x2:f[0], y2:f[1] }); };
    pair("lawn", (Q, on) => { g += pg(Q, "#bbf7d0", "#15803d", 1.6, "", on); });
    const gr = n("gr"); if(gr > .02){ const q = bhBox(P.concat(B.inc || [])).map((v, i) => i < 2 ? Math.floor(v + 1e-6) - 1 : Math.ceil(v - 1e-6) + 1); let d = ""; for(let i = q[0]; i <= q[2]; i++){ const e = M([i, q[1]]), f = M([i, q[3]]); d += `M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}`; } for(let j = q[1]; j <= q[3]; j++){ const e = M([q[0], j]), f = M([q[2], j]); d += `M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}`; } g += `<path d="${d}" stroke="#94a3b8" stroke-width="1" fill="none" opacity="${(gr * .6).toFixed(2)}"/>`; }
    /* lines level with the base, where the top corner can go */
    pair("loc", (L, on, Z) => { const s = bsP(P, Z.b || 0); L.forEach(h => { const z = w => [s.p[0] + s.d[0] * w + s.n[0] * h, s.p[1] + s.d[1] * w + s.n[1] * h]; g += ln(z(-60), z(60), COL.ans, 2.6, "8 6", on); }); });
    const cpo = n("cpo"); if(cpo > .02) (B.cp || A.cp || []).forEach(Q => { g += pg(Q, "#bfe8cd", HTC.edge, 2, "", cpo); });
    const path = B.fc === "path"; g += pg(P, path ? "#fde9c8" : HTC.fill, path ? "#92400e" : HTC.edge, 2.6, "", 1); P.forEach((p, i) => seen(p, P[(i + 1) % P.length]));
    if(gr > .02 && !path) g += pg(P, "none", HTC.edge, 2.6, "", 1);
    pair("gh", (L, on) => { L.forEach(Q => { g += pg(Q, "none", "#64748b", 2.2, "7 5", on); }); });
    pair("dv", (L, on) => { L.forEach(z => { g += ln(z[0], z[1], HTC.edge, 1.8, "6 5", on); }); });
    /* the base, the base line where the height is outside, and the height */
    const drawB = (Z, on, hh) => {
      if(Z.b == null || on < .02) return; const s = bsP(P, Z.b), j = apP(P, Z.b), f = alP(P, Z.b, P[j]), H = hiP(P, Z.b), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], out = f < -1e-6 || f > s.L + 1e-6;
      if(out && hh > .02) g += ln(f < 0 ? s.p : s.q, [F[0] + s.d[0] * (f < 0 ? -.35 : .35) * Math.min(1, 14 / S), F[1] + s.d[1] * (f < 0 ? -.35 : .35) * Math.min(1, 14 / S)], HTC.base, 2.4, "7 5", on * Math.min(1, hh * 3));
      g += ln(s.p, s.q, HTC.base, lw * 1.5, "", on);
      if(hh > .02){ const T = [F[0] + s.n[0] * H * hh, F[1] + s.n[1] * H * hh]; g += ln(F, T, HTC.ht, lw, Z.hs != null ? "" : "9 5", on); seen(F, T); g += `<g opacity="${(on * seg(hh, .1, .4)).toFixed(2)}">${raS(M, F, f > s.L * .6 ? [-s.d[0], -s.d[1]] : s.d, s.n, Math.min(u * .75, H * S * .3), HTC.ht)}</g>`; { const p0 = M(F), k = f > s.L * .6 ? -1 : 1, e = M([F[0] + s.d[0] * k, F[1] + s.d[1] * k]), L = Math.hypot(e[0] - p0[0], e[1] - p0[1]) || 1, w = u * .85, v = [(e[0] - p0[0]) / L * w, (e[1] - p0[1]) / L * w]; lines.push({ x1:p0[0], y1:p0[1], x2:p0[0] + v[0] + v[1], y2:p0[1] + v[1] - v[0] }); } }
    }, hA = +(A.h || 0), hB = +(B.h || 0);
    if(A.b === B.b) drawB(B, 1, lerp(hA, hB, t)); else { drawB(A, 1 - seg(t, 0, .45), hA); drawB(B, seg(t, .45, 1), hB); }
    pair("ra", (L, on) => { g += `<g opacity="${on.toFixed(2)}">${L.map(i => { const k = P.length, p = P[i], a1 = P[(i + 1) % k], a2 = P[(i + k - 1) % k]; return raS(M, p, [a1[0] - p[0], a1[1] - p[1]], [a2[0] - p[0], a2[1] - p[1]], u * .75, COL.ink); }).join("")}</g>`; });
    /* other lines: a letter or a length on each */
    { const xa = A.xl || [], xb = B.xl || [], one = (z, on) => { if(!z || on < .02) return; const col = z.c || HTC.xx; if(z.e) g += ln(z.e[0], z.e[1], col, 1.8, "3 4", on * .8); g += ln(z.p, z.q, col, z.sw || lw * .9, z.sd ? "" : "9 5", on); if(on > .5) seen(z.p, z.q); if(z.r) g += `<g opacity="${on.toFixed(2)}">${raS(M, z.r.p, z.r.d, z.r.n, u * .7, col)}</g>`; }; for(let i = 0; i < Math.max(xa.length, xb.length); i++){ const x = xa[i], y = xb[i]; if(JSON.stringify(x) === JSON.stringify(y)) one(y, 1); else { one(x, 1 - seg(t, 0, .4)); one(y, seg(t, .5, 1)); } } }
    /* the set square */
    const qA = A.sq, qB = B.sq; if((qA || qB) && !G.card){ const Z = qB ? B : A, s = bsP(P, Z.b), on = lerp(qA ? 1 : 0, qB ? 1 : 0, t), at = qA && qB && A.b === B.b ? lerp(qA.at, qB.at, t) : (qB || qA).at, H = Math.max(hiP(P, Z.b) * 1.1, 34 / S), dr = sqD(P, Z.b), k = sqP(s, at, H, dr, M); g += `<g opacity="${on.toFixed(2)}"><path d="M${k.o.map(p => p.map(f1).join(" ")).join("L")}ZM${k.i.map(p => p.map(f1).join(" ")).join("L")}Z" fill="rgba(250,204,21,.42)" fill-rule="evenodd" stroke="#a16207" stroke-width="2"/>${raS(M, [s.p[0] + s.d[0] * at, s.p[1] + s.d[1] * at], [s.d[0] * dr, s.d[1] * dr], s.n, u * .7, "#a16207")}</g>`; }
    pair("pt", (L, on) => { L.forEach(z => { const p = M(z.p), col = z.st === "g" ? COL.ans : z.st === "r" ? COL.red : HTC.xx; g += `<g opacity="${on.toFixed(2)}"><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(u * .36)}" fill="${z.sm ? "#fff" : col}" stroke="${col}" stroke-width="${z.sm ? 2.4 : 2}"/></g>`; }); });
    g += "</g>"; sp.push(rawS("bh", g, { z:1, o:op, lines }));
    /* the words. Each has a few places to go, so that none sits on a line or on another */
    const lab = (key, w0, w1, z, nx, col, o2) => { const w = w1 || w0; if(!w) return; const f = (o2 && o2.fs) || fs, W = txW(w, f), at = (q, k) => [q[0] + nx[0] * k * (Math.abs(nx[0]) * W / 2 + Math.abs(nx[1]) * f * .42 + u * .55), q[1] + nx[1] * k * (Math.abs(nx[0]) * W / 2 + Math.abs(nx[1]) * f * .42 + u * .55) + f * .34], q = at(z[0], 1), AL = []; z.forEach((p, i) => { if(i) { const x = at(p, 1); AL.push({ x:x[0], y:x[1], pen:i * 2 }); } }); z.forEach((p, i) => { const x = at(p, -1); AL.push({ x:x[0], y:x[1], pen:(o2 && o2.both ? 1 : 7) + i }); }); putL(sp, key, w0, w1, t, q[0], q[1], Object.assign({ fs:f, c:col, pri:4, alts:AL, o:op, bg:o2 && o2.bg }, o2 && o2.cls ? { cls:o2.cls } : {})); };
    const scr = (d, k) => { const e = M([0, 0]), f = M(d), L = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; return [(f[0] - e[0]) / L * (k || 1), (f[1] - e[1]) / L * (k || 1)]; };
    P.forEach((p, i) => { const w0 = (A.sl || [])[i], w1 = (B.sl || [])[i]; if(!w0 && !w1) return; const s = bsP(P, i), out = scr([-s.n[0], -s.n[1]]), z = [.5, .36, .64, .24, .76].map(k => M([lerp(s.p[0], s.q[0], k), lerp(s.p[1], s.q[1], k)])); lab("bs" + i, w0, w1, z, out, i === B.b ? HTC.base : i === B.hs ? HTC.ht : HTC.oth); });
    const Zh = B.hl ? B : A.hl ? A : null; if(Zh && Zh.b != null){ const s = bsP(P, Zh.b), f = ftP(P, Zh.b), H = hiP(P, Zh.b), F = k => M([s.p[0] + s.d[0] * f + s.n[0] * H * k, s.p[1] + s.d[1] * f + s.n[1] * H * k]), sd = f > s.L ? 1 : f < 0 ? -1 : f > s.L * .5 ? -1 : 1; lab("bh", A.hl, B.hl, [F(.45), F(.32), F(.6)], scr([s.d[0] * sd, s.d[1] * sd]), HTC.ht, { both:1 }); }
    (B.xl || []).forEach((z, i) => { if(!z) return; const zA = (A.xl || [])[i], w = z.w || z.n, w0 = zA ? zA.w || zA.n : ""; if(!w) return; const d = [z.q[0] - z.p[0], z.q[1] - z.p[1]], F = k => M([lerp(z.p[0], z.q[0], k), lerp(z.p[1], z.q[1], k)]), e = scr([-d[1], d[0]], z.sg || 1); if(z.n && !z.w){ const y = F(z.k || .5); putL(sp, "bx" + i, w0, w, t, y[0], y[1] + u * .42, { fs:u * 1.2, cls:"ui", c:z.c || HTC.xx, bg:"#fff", fix:true, own:true, o:op }); } else lab("bx" + i, w0, w, [F(z.k || .5), F(.38), F(.62)], e, z.c || HTC.xx, { both:1 }); });
    (B.pt || []).forEach((z, i) => { if(!z.n) return; const p = M(z.p); putL(sp, "bp" + i, ((A.pt || [])[i] || {}).n, z.n, t, p[0], p[1] - u * .75, { fs:u * 1.2, cls:"ui", c:z.st === "g" ? COL.ans : z.st === "r" ? COL.red : HTC.xx, pri:4, o:op, alts:[{ x:p[0] + u * 1.1, y:p[1] + u * .4 }, { x:p[0] - u * 1.1, y:p[1] + u * .4 }, { x:p[0], y:p[1] + u * 1.5 }] }); });
    if(A.mid || B.mid){
      /* somewhere inside the shape, off the height and off the other words, if there is such a place */
      const f = u * 1.45, w = txW(B.mid || A.mid, f) / 2 + f * .3, Q = P.map(M), inQ = p => { let c = false; for(let i = 0, j = Q.length - 1; i < Q.length; j = i++) if((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; }, mi = M(cen), W = [], K = Q.length, near0 = p => { const b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - f * .95, y1:p[1] + f * .6 }; let s = 0; [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach(z => { if(!inQ(z)) s += 60; }); lines.slice(K).forEach(l => { if(onLine(l, b)) s += 45; }); return s + Math.hypot(p[0] - mi[0], p[1] - mi[1]) * .05; };
      const bx = bhBox(Q); for(let i = 1; i < 12; i++) for(let j = 1; j < 10; j++){ const p = [lerp(bx[0], bx[2], i / 12), lerp(bx[1], bx[3], j / 10) + f * .3]; W.push([near0(p), p]); } W.push([near0([mi[0], mi[1] + f * .3]) - 2, [mi[0], mi[1] + f * .3]]); W.sort((x, y) => x[0] - y[0]); const T = []; W.forEach(z => { if(T.length < 26 && !T.some(y => Math.hypot(y[1][0] - z[1][0], y[1][1] - z[1][1]) < u * 1.1)) T.push(z); });
      putL(sp, "bm", A.mid, B.mid, t, T[0][1][0], T[0][1][1], { fs:f, c:HTC.edge, bg:"rgba(255,255,255,.86)", pri:2, o:op, alts:T.slice(1).map(z => ({ x:z[1][0], y:z[1][1], pen:z[0] - T[0][0] })) });
    }
    if(B.lw) putL(sp, "blw", A.lw, B.lw, t, ...(q => [q[0], q[1]])(M(B.lwp)), { fs:u * 1.02, cls:"ui", c:"#166534", fix:true, own:true, o:op });
    if(!G.card){ G.bh = { M, inv, S }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("bd" + h.k, p, h.c || HTC.xx, u * .55)); }); }
  }

  /* ---------------- a frame that is pushed over, and a stack that slides ---------------- */
  const leR = Z => [["fr", "Frame"], ["st", "Stack"]].filter(z => Z[z[0]]);
  /* where everything stands: its own function, so that one layout can glide into another */
  function leL(Z, b1, u){
    const nar = b1.w < 440, w = Z.w, rows = leR(Z), Lr = rows.map(([k]) => Z[k]), fs = u * 1.12, tf = u * 1.05, wds = []; Lr.forEach(R => wds.push(R.we || "32 cm round", R.wk || "60 cm² inside"));
    const col = nar || G.card ? 0 : Math.max(...wds.map(z => txW(z, tf, "ui")), txW("Frame", tf * 1.15, "ui")) + u * 1.1, slW = Lr.some(R => R.slw) ? txW("12.5 cm", fs * .96) + u * 1.3 : 0, hR = Math.max(...Lr.map(R => txW(R.wh || "6 cm high", fs))) + u * 1.5 + slW * .55, hd = nar && !G.card ? u * 2 : u * .4, ft = u * 2.05;
    const W = Math.max(...Lr.map(R => w + R.mx)), Hs = Lr.reduce((a, R) => a + R.h0, 0), S = Math.min((b1.w - col - hR - u * .8) / W, (b1.h - rows.length * (hd + ft)) / Hs), tot = Hs * S + rows.length * (hd + ft), x0 = b1.x + (b1.w - col - hR - W * S) / 2 + col, yb = {}, xh = {};
    let y = b1.y + (G.wide || G.card ? (b1.h - tot) / 2 : Math.min(u * .4, (b1.h - tot) / 2)); rows.forEach(([k], i) => { y += hd; yb[k] = y + Lr[i].h0 * S; xh[k] = x0 + (w + Lr[i].mx) * S + u * .75 + Math.max(0, slW - Lr[i].mx * S / 2); y = yb[k] + ft; });
    return { S, x0, col, yb, xh, w, nar };
  }
  function leS(sp, b0, A, B, t, o){
    const op0 = o && o.o != null ? o.o : 1; if(op0 < .02) return; const b1 = topT(sp, b0, A, B, t, op0, "lt"), u = Math.min(G.u, b1.h / 11), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), fs = u * 1.12, tf = u * 1.05, la = leL(A, b1, u), lb = A === B ? la : leL(B, b1, u), S = lerp(la.S, lb.S, t), x0 = lerp(la.x0, lb.x0, t), col = lerp(la.col, lb.col, t), w = lerp(la.w, lb.w, t), nar = lb.nar, id = `l${G.W | 0}x${G.card ? 1 : 0}`;
    let g = ""; G.le = { S, fr:null, st:null }; const gr = n("gr"), cut = n("cut");
    [["fr", "Frame"], ["st", "Stack"]].forEach(([k, name]) => {
      const inA = !!A[k], inB = !!B[k]; if(!inA && !inB) return; const on9 = inA && inB ? 1 : inB ? seg(t, .45, 1) : 1 - seg(t, 0, .4), op = op0 * on9; if(op < .02) return;
      const a = A[k] || B[k], c = B[k] || A[k], F = k === "fr", m = (p, d) => lerp(p[k] == null ? d[k] : p[k], d[k] == null ? p[k] : d[k], t), yb = m(la.yb, lb.yb), xh = m(la.xh, lb.xh), h0 = lerp(a.h0, c.h0, t), mx = lerp(a.mx, c.mx, t), sd = F ? lerp(a.s, c.s, t) : 0, an = F ? lerp(a.a, c.a, t) * Math.PI / 180 : 0, h = F ? sd * Math.sin(an) : h0, x = F ? sd * Math.cos(an) : lerp(a.d, c.d, t), X = v => x0 + v * S, Y = v => yb - v * S, P = [[0, 0], [w, 0], [w + x, h], [x, h]], Q = P.map(p => [X(p[0]), Y(p[1])]), xl9 = c.hl || a.hl ? xh - u * .5 : X(w + mx) + u * .3;
      g += `<g opacity="${on9.toFixed(2)}">`;
      /* how high it was at the start */
      g += `<line x1="${f1(X(-.2))}" y1="${f1(Y(h0))}" x2="${f1(xl9)}" y2="${f1(Y(h0))}" stroke="${COL.soft}" stroke-width="2" stroke-dasharray="6 5"/><line x1="${f1(X(-.2))}" y1="${f1(Y(0) + (F ? u * .27 : 1.5))}" x2="${f1(xl9)}" y2="${f1(Y(0) + (F ? u * .27 : 1.5))}" stroke="${COL.soft}" stroke-width="2"/>`;
      if(cut > .001){ const T = [[0, 0], [x, 0], [x, h]].map(p => [X(p[0] + w * cut), Y(p[1])]), R = [[x, 0], [w, 0], [w + x, h], [x, h]].map(p => [X(p[0]), Y(p[1])]); g += `<polygon points="${ptL(R)}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2"/><polygon points="${ptL(T)}" fill="#bfe8cd" stroke="${HTC.edge}" stroke-width="2"/><polygon points="${ptL(Q)}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/>`; }
      else g += `<polygon points="${ptL(Q)}" fill="${F ? "#cdeed9" : HTC.fill}"/>`;
      const box = x < 1e-6 ? [0, w] : cut > .97 ? [x, w + x] : null; if(gr > .02 && box){ let d = ""; for(let v = 0; v <= Math.round(w); v++) d += `M${f1(X(box[0] + v))} ${f1(Y(0))}V${f1(Y(h))}`; for(let v = 0; v <= Math.round(h); v++) d += `M${f1(X(box[0]))} ${f1(Y(v))}H${f1(X(box[1]))}`; g += `<path d="${d}" stroke="${HTC.edge}" stroke-width="1.3" fill="none" opacity="${(gr * .75).toFixed(2)}"/>`; }
      if(!F && cut < .001){ const N = Math.max(14, Math.min(46, Math.round(h * S / 3.4))); let d = ""; for(let v = 1; v < N; v++) d += `M${f1(X(x * v / N))} ${f1(Y(h * v / N))}h${f1(w * S)}`; g += `<path d="${d}" stroke="#4d9e6c" stroke-width=".9" fill="none" opacity="${(1 - gr * .9).toFixed(2)}"/><polygon points="${ptL(Q)}" fill="none" stroke="${HTC.edge}" stroke-width="2.2"/>`; }
      if(F && cut < .5){ const sw = Math.max(6, u * .5), on = cut > .001 ? 1 - seg(cut, 0, .5) : 1, L = (p, q, c1) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${c1}" stroke-width="${f1(sw)}" stroke-linecap="round"/>`; g += `<g opacity="${on.toFixed(2)}">${L(Q[3], Q[0], "#0f766e")}${L(Q[1], Q[2], "#0f766e")}${L(Q[0], Q[1], "#6d28d9")}${L(Q[2], Q[3], "#6d28d9")}${Q.map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(sw * .3)}" fill="#fff" stroke="#1e293b" stroke-width="1.6"/>`).join("")}</g>`; }
      /* the angle its side makes with the ground */
      if(F && (c.ag || a.ag)){ const r = u * 2.5, e = [Q[0][0] + r * Math.cos(an), Q[0][1] - r * Math.sin(an)]; g += `<path d="M${f1(Q[0][0] + r)} ${f1(Q[0][1])}A${f1(r)} ${f1(r)} 0 0 0 ${f1(e[0])} ${f1(e[1])}" stroke="#be185d" stroke-width="2.6" fill="none"/>`; putL(sp, "la" + k, a.ag, c.ag, t, Q[0][0] + (r + u * 1.3) * Math.cos(an / 2), Q[0][1] - (r + u * .9) * Math.sin(an / 2) + fs * .2, { fs, a:"start", c:"#be185d", fix:true, own:true, o:op, bg:"rgba(255,255,255,.8)" }); }
      /* how high it is now */
      const br = `M${f1(xh - u * .28)} ${f1(Y(0))}h${f1(u * .56)}M${f1(xh)} ${f1(Y(0))}V${f1(Y(h))}M${f1(xh - u * .28)} ${f1(Y(h))}h${f1(u * .56)}`; if(c.hl || a.hl) g += `<path d="${br}" stroke="${HTC.ht}" stroke-width="2.4" fill="none"/>`;
      g += "</g>";
      putL(sp, "lh" + k, a.hl, c.hl, t, xh + u * .5, Y(h / 2) + fs * .34, { fs, a:"start", c:HTC.ht, fix:true, own:true, o:op });
      putL(sp, "lb" + k, a.bl, c.bl, t, X(w / 2), Y(0) + u * 1.62, { fs, c:HTC.base, fix:true, own:true, o:op });
      if((a.sl || c.sl) && cut < .02) putL(sp, "ls" + k, a.sl, c.sl, t, X(w + x / 2) + (x > .4 ? u * .75 : u * .55), Y(h / 2) + fs * (x > .4 ? .75 : .34), { fs:fs * .96, a:"start", c:HTC.oth, fix:true, own:true, o:op, bg:"rgba(255,255,255,.8)" });
      const ck = z => z ? Array.isArray(z) ? z : [z, ""] : ["", ""], cc = z => z === "g" ? COL.ans : z === "r" ? COL.red : COL.ink, e0 = ck(a.e), e1 = ck(c.e), k0 = ck(a.k), k1 = ck(c.k);
      if(!G.card){ if(!nar){ const xl = x0 - col, yt = yb - h0 * S / 2 - tf * .55; sp.push(txS("ln" + k, xl, yt, name, { fs:tf * 1.15, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, o:op })); putL(sp, "le" + k, e0[0], e1[0], t, xl, yt + tf * 1.45, { fs:tf, a:"start", cls:"ui", c:cc(e1[1]), fix:true, own:true, o:op }); putL(sp, "lk" + k, k0[0], k1[0], t, xl, yt + tf * 2.75, { fs:tf, a:"start", cls:"ui", c:cc(k1[1]), fix:true, own:true, o:op }); }
        else { const yt = yb - h0 * S - u * .85, f = Math.max(10.5, u * .92); sp.push(txS("ln" + k, x0, yt, name, { fs:f, a:"start", cls:"ui", c:COL.ink, fix:true, own:true, o:op })); const w1 = txW("Stack", f, "ui") + u * .8, w2 = lerp(txW(a.we || "32 cm round", f, "ui"), txW(c.we || "32 cm round", f, "ui"), t) + u * .9; putL(sp, "le" + k, e0[0], e1[0], t, x0 + w1, yt, { fs:f, a:"start", cls:"ui", c:cc(e1[1]), fix:true, own:true, o:op }); putL(sp, "lk" + k, k0[0], k1[0], t, x0 + w1 + w2, yt, { fs:f, a:"start", cls:"ui", c:cc(k1[1]), fix:true, own:true, o:op }); } }
      else sp.push(txS("ln" + k, X(w / 2), Y(h / 2) + u * .4, name, { fs:u * 1.05, cls:"ui", c:HTC.edge, fix:true, own:true, o:op, bg:"rgba(255,255,255,.85)" }));
      if(!G.card && inB){ G.le[k] = { x:X(w + x), y:Y(h), x0:X(w), y0:Y(0), h0, s:sd, w, S, mx }; if(B.hd && t >= 1) sp.push(hdlS("lg" + k, [X(w + x), Y(h)], "#db2777", u * .58)); }
    });
    sp.push(rawS("le", g, { z:1, o:op0 }));
  }

  /* a small one for a choice, with its base and its height written on it (o.lb, o.lh). o.h: the height drawn */
  const shT = (P, o) => { o = o || {}; const q = bhBox(P.concat(o.inc || [])), k = Math.min(108 / (q[2] - q[0]), 50 / (q[3] - q[1]), o.k || 1e9), M = p => [64 + (p[0] - (q[0] + q[2]) / 2) * k, 28 - (p[1] - (q[1] + q[3]) / 2) * k], z = o.b == null ? 0 : o.b, s = bsP(P, z), f = ftP(P, z), H = hiP(P, z), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], a = M(s.p), c = M(s.q), e = M(F), t = M([F[0] + s.n[0] * H, F[1] + s.n[1] * H]), tx = (x, y, v, c1, an) => `<text x="${f1(x)}" y="${f1(y)}" font-size="15" font-weight="700" fill="${c1}" text-anchor="${an}" style="font-family:var(--mathFont)">${v}</text>`; return `<svg viewBox="0 0 128 74" aria-hidden="true"><polygon points="${ptL(P.map(M))}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2" stroke-linejoin="round"/><line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="${HTC.base}" stroke-width="3.4" stroke-linecap="round"/>${o.h ? `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(t[0])}" y2="${f1(t[1])}" stroke="${HTC.ht}" stroke-width="2.6" stroke-dasharray="5 3"/>` : ""}${o.lb ? tx((a[0] + c[0]) / 2, a[1] + 16, o.lb, HTC.base, "middle") + tx(e[0] + 5, (e[1] + t[1]) / 2 + 5, o.lh, HTC.ht, "start") : ""}</svg>`; };


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)), up1 = z => z.charAt(0).toUpperCase() + z.slice(1), jcp = z => JSON.parse(JSON.stringify(z)), hyp = Math.hypot;
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  /* a number to 2 decimal places. exN: is that all of it? eqW: the sign to put before it. AR: an area that isn’t exact goes to 3 figures */
  const N = v => { const s = String(+(+v).toFixed(2)), [a, b] = s.replace("-", "").split("."), q = a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u202F") : a; return (s[0] === "-" ? "\u2212" : "") + q + (b ? "." + b : ""); };
  const exN = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, AR = v => exN(v) ? N(v) : N(+(+v).toPrecision(3)), eqW = v => exN(v) ? "=" : "≈";
  let UL_ = "cm"; const cm = v => `${N(v)}\u00a0${UL_}`, cm2 = v => `${AR(v)}\u00a0${UL_}²`;
  /* a short sum stays on one line, and a number stays beside its unit */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/[\d½][\d\u202F.]*(?: [+\u2212×÷=≈] [\d?][\d\u202F.]*)+/g, m => m.length < 24 ? `<span class="nw0">${m}</span>` : m)).join("");
  const NU = z => typeof z === "string" ? z.replace(/(\d) (cm|m)(?=²|\b)/g, "$1\u00a0$2") : z;
  const EL = t => `<span class="nw eqn eqE">${String(t).replace(" = ", " = <wbr>").replace(" ≈ ", " ≈ <wbr>")}</span>`;
  /* base × height, with the half for a triangle */
  const BHs = (t, b, h) => t === "t" ? `½ × ${N(b)} × ${N(h)}` : `${N(b)} × ${N(h)}`, ARv = (t, b, h) => t === "t" ? b * h / 2 : b * h, nmSh = t => t === "t" ? "triangle" : "parallelogram";
  const ARq = (t, b, h) => { const v = ARv(t, b, h); return `${BHs(t, b, h)} ${exN(b) && exN(h) ? eqW(v) : "≈"} ${cm2(v)}`; };

  /* =====================================================================
     THE QUESTIONS. Every length is worked out from the corners, never typed in
     1  { k:"fr", w, s, h } a frame pushed down until it is h high · { k:"pk", w, h, d } a stack that slides d across · { k:"bo", w, s, h, d } both, from the same size · { k:"st", w, q, h } what was it before? · { k:"ha", w, s } half of its area
     2  { k:"hl", t, b, h, x } which line is the height? · { k:"an", p, q, hp } two sides, two heights · { k:"ou", t, b, h, x } a height outside · { k:"th", s:[a, b, c] } three sides, three heights
     3  { k:"pr", A, a:[b, h], b:[b, h] } which would do? · { k:"tp", b, h, out } where can the top corner go? · { k:"db", t, b, h } double it · { k:"tb", b, h } a triangle and a parallelogram
     4  { k:"nd", t, b, h, x } a length you don’t need · { k:"nr", s:[c, b, a], r } a right-angled triangle, turned · { k:"nt", p, q, hp, r } a parallelogram, turned · { k:"bk", p, q, hp } backwards · { k:"bt", a, b, ha } backwards, with a triangle · { k:"pa", W, off, al } a path across a lawn
     t: "t" a triangle, "p" a parallelogram
     ===================================================================== */
  const BANK = {
    fr:[[8, 5, 4], [6, 5, 4], [9, 5, 3], [10, 5, 4], [7, 5, 3]], pk:[[8, 4, 3], [6, 4, 3], [7, 3, 4], [9, 4, 3], [5, 3, 4]],
    bo:[[10, 6, 3, 8], [9, 8, 6, 6], [12, 4, 3, 3], [10, 8, 4, 6], [12, 6, 4, 8], [8, 4, 2, 3], [10, 12, 9, 5]],
    st:[[10, 5, 4], [12, 5, 3], [8, 10, 6], [9, 10, 8], [6, 5, 4], [12, 13, 5]], ha:[[10, 6], [12, 8], [8, 5], [10, 10], [9, 4]],
    hl:[["t", 8, 5, 3], ["t", 10, 6, 4], ["t", 9, 4, 6], ["p", 8, 4, 2], ["p", 9, 5, 3], ["t", 7, 6, 5], ["p", 7, 6, 2]],
    an:[[15, 10, 8], [12, 9, 6], [15, 12, 8], [12, 8, 6], [20, 15, 12], [18, 15, 10], [18, 12, 10]],
    ou:[["t", 6, 4, 9], ["t", 5, 6, 13], ["t", 4, 3, 8], ["t", 6, 8, 12], ["p", 4, 6, 8], ["p", 3, 3, 4], ["p", 5, 8, 6]],
    thm:[[12, 10, 10], [25, 20, 15], [18, 15, 15], [10, 8, 6], [6, 5, 5], [15, 12, 9], [50, 40, 30]], ths:[[16, 10, 10], [30, 25, 11], [24, 15, 15], [8, 5, 5], [40, 39, 25]],
    pr:[[12, [4, 3], [6, 2]], [20, [5, 4], [10, 2]], [18, [6, 3], [9, 2]], [24, [6, 4], [8, 3]], [16, [4, 4], [8, 2]]],
    tp:[[6, 4], [8, 3], [10, 4], [5, 4], [12, 3]], db:[["t", 6, 4], ["p", 5, 3], ["t", 8, 3], ["p", 4, 3], ["t", 4, 5]], tb:[[8, 5], [6, 4], [10, 3], [5, 4], [12, 4.5]],
    nd:[["p", 8, 4, 3], ["t", 9, 4, 3], ["p", 10, 3, 4], ["p", 12, 8, 6], ["t", 14, 8, 6], ["t", 12, 4, 3], ["p", 7, 4, 3]],
    nr:[[10, 8, 6], [5, 4, 3], [13, 12, 5], [25, 20, 15], [15, 12, 9]], nt:[[12, 9, 6], [15, 10, 8], [20, 15, 12], [15, 12, 8]],
    bk:[[15, 10, 8], [12, 10, 8], [12, 8, 6], [6, 5, 4], [20, 15, 12], [10, 8, 6], [9, 6, 5]], bt:[[15, 12, 8], [12, 10, 8], [10, 8, 6], [20, 15, 12], [14, 10, 8]],
    pa:[[8, 6, 5], [12, 9, 5], [4, 3, 2.5], [20, 15, 5], [12, 16, 5], [12, 5, 2.6]] };
  const RT = [90, 200, -60, 130, -90], MKQ = {
    fr:z => ({ k:"fr", w:z[0], s:z[1], h:z[2] }), pk:z => ({ k:"pk", w:z[0], h:z[1], d:z[2] }), bo:z => ({ k:"bo", w:z[0], s:z[1], h:z[2], d:z[3] }), st:z => ({ k:"st", w:z[0], q:z[1], h:z[2] }), ha:z => ({ k:"ha", w:z[0], s:z[1] }),
    hl:z => ({ k:"hl", t:z[0], b:z[1], h:z[2], x:z[3] }), an:z => ({ k:"an", p:z[0], q:z[1], hp:z[2] }), ou:z => ({ k:"ou", t:z[0], b:z[1], h:z[2], x:z[3] }), th:z => ({ k:"th", s:z.slice() }),
    pr:z => ({ k:"pr", A:z[0], a:z[1].slice(), b:z[2].slice() }), tp:z => ({ k:"tp", b:z[0], h:z[1], out:0 }), db:z => ({ k:"db", t:z[0], b:z[1], h:z[2] }), tb:z => ({ k:"tb", b:z[0], h:z[1] }),
    nd:z => ({ k:"nd", t:z[0], b:z[1], h:z[2], x:z[3] }), nr:z => ({ k:"nr", s:z.slice(), r:pick(RT) }), nt:z => ({ k:"nt", p:z[0], q:z[1], hp:z[2], r:pick(RT) }), bk:z => ({ k:"bk", p:z[0], q:z[1], hp:z[2] }), bt:z => ({ k:"bt", a:z[0], b:z[1], ha:z[2] }), pa:z => ({ k:"pa", W:z[0], off:z[1], al:z[2] }) };
  const from = (k, bank) => MKQ[k](pick(BANK[bank || k]));
  const MIX = {
    1:{ sweet:() => from(pick(["fr", "pk"])), mild:() => from("bo"), med:() => from("st"), spicy:() => from("ha") },
    2:{ sweet:() => from("hl"), mild:() => from("an"), med:() => Math.random() < .5 ? from("ou") : from("th", "thm"), spicy:() => from("th", "ths") },
    3:{ sweet:() => from("pr"), mild:() => from("tp"), med:() => Math.random() < .5 ? from("db") : Object.assign(from("tp"), { out:1 }), spicy:() => from("tb") },
    4:{ sweet:() => from("nd"), mild:() => from(pick(["nr", "nt"])), med:() => from("bk"), spicy:() => from(pick(["bt", "pa"])) } };
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = MIX[tab][l](); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:MKQ.fr(BANK.fr[0]), mild:MKQ.bo(BANK.bo[0]), med:MKQ.st(BANK.st[0]), spicy:MKQ.ha(BANK.ha[0]) },
    2:{ sweet:MKQ.hl(BANK.hl[0]), mild:MKQ.an(BANK.an[0]), med:MKQ.ou(BANK.ou[0]), spicy:MKQ.th(BANK.ths[0]) },
    3:{ sweet:MKQ.pr(BANK.pr[0]), mild:MKQ.tp(BANK.tp[0]), med:MKQ.db(BANK.db[0]), spicy:MKQ.tb(BANK.tb[0]) },
    4:{ sweet:MKQ.nd(BANK.nd[0]), mild:Object.assign(MKQ.nr(BANK.nr[0]), { r:200 }), med:MKQ.bk(BANK.bk[0]), spicy:MKQ.pa(BANK.pa[0]) } };
  const OPEN = { 1:"mild", 2:"mild", 3:"mild", 4:"med" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0, r:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  /* a triangle with sides a and b that meet at the bottom right corner, ha high above a */
  const triAB = (a, b, ha) => [[0, 0], [a, 0], [a - Math.sqrt(Math.max(0, b * b - ha * ha)), ha]];
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}; UL_ = q.k === "pa" ? "m" : "cm";
    switch(q.k){
      case "fr": R.E = 2 * (q.w + q.s); R.A0 = q.w * q.s; R.A1 = q.w * q.h; R.mx = Math.sqrt(q.s * q.s - q.h * q.h); break;
      case "pk": R.q1 = r6(hyp(q.h, q.d)); R.E0 = 2 * (q.w + q.h); R.E1 = 2 * (q.w + R.q1); R.A = q.w * q.h; break;
      case "bo": R.E = 2 * (q.w + q.s); R.A0 = q.w * q.s; R.A1 = q.w * q.h; R.mx = Math.sqrt(q.s * q.s - q.h * q.h); R.q1 = r6(hyp(q.s, q.d)); R.E1 = 2 * (q.w + R.q1); break;
      case "st": R.x = r6(Math.sqrt(q.q * q.q - q.h * q.h)); R.P = parB(q.w, q.h, R.x); R.A = q.w * q.h; R.A0 = q.w * q.q; break;
      case "ha": R.A0 = q.w * q.s; R.h = q.s / 2; R.A = R.A0 / 2; R.E = 2 * (q.w + q.s); R.mx = q.s; break;
      case "hl": case "ou": case "nd": { R.P = q.t === "t" ? triB(q.b, q.h, q.x) : parB(q.b, q.h, q.x); R.A = ARv(q.t, q.b, q.h); R.sl = r6(q.t === "t" ? q.k === "ou" ? hyp(q.x - q.b, q.h) : hyp(q.x, q.h) : hyp(q.x, q.h)); break; }
      case "an": case "nt": case "bk": R.P = parS(q.p, q.q, q.hp); R.A = q.p * q.hp; R.hq = R.A / q.q; R.r1 = rtP(R.P, 1); break;
      case "th": R.P = triS3(q.s); R.A = areaP(R.P); R.H = [0, 1, 2].map(i => hiP(R.P, i)); R.r = [0, 1, 2].map(i => { let z = rtP(R.P, i); if(i === 2 && z > 0) z -= 360; return z; }); R.o = [0, 1, 2].map(i => { const f = ftP(R.P, i); return f < -1e-6 || f > q.s[i] + 1e-6; }); { const s = q.s, m = Math.max(...s); R.rt = near(2 * m * m, s[0] * s[0] + s[1] * s[1] + s[2] * s[2]); } break;
      case "pr": R.a = q.a; R.b = q.b; R.big = q.A / 2; break;
      case "tp": R.A = q.b * q.h / 2; { const b = q.b, h = q.h; R.p = q.out ? [[r6(b * .3), h], [b + 3, h], [r6(b * .6), h + 1]] : [[1, h], [b - 1, h], [Math.round(b / 2), h + 1]]; } break;
      case "db": R.A = ARv(q.t, q.b, q.h); break;
      case "tb": R.A = q.b * q.h; break;
      case "nr": R.P = triS3(q.s); R.A = q.s[1] * q.s[2] / 2; R.h = r6(2 * R.A / q.s[0]); break;
      case "bt": R.P = triAB(q.a, q.b, q.ha); R.A = q.a * q.ha / 2; R.hb = q.a * q.ha / q.b; R.r1 = rtP(R.P, 1); break;
      case "pa": R.e = r6(hyp(q.W, q.off)); R.P = parB(q.al, q.W, q.off); R.A = q.al * q.W; R.w = R.A / R.e; R.r1 = rtP(R.P, 1); break;
    }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [];
  const Y = (words, why, svg) => svg ? [words, Yes(why), svg] : [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n });
  const callS = (add, q0, tip, st0, q, W) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:"a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));
  const TIP = { 1:"Push the frame over, and slide the stack.", 2:"Drag the corners. Any side can be the base.", 3:"Drag the top corner, and look for the same area.", 4:"Play Enough? Two teams uncover as few lengths as they can." };
  /* one or two words before the answer: right goes green */
  const gd = (v, z) => v === "a" ? z : null;

  /* ---------------- the pictures of tab 1 ---------------- */
  const fA = (s, h) => Math.asin(clamp(h / s, 0, 1)) * 180 / Math.PI;
  const FRw = (w, s, mx, o) => Object.assign({ s, h0:s, a:90, mx, bl:cm(w), sl:cm(s), we:`${N(2 * (w + s))} cm round`, wk:`${N(w * s)} cm² inside`, wh:cm(12.5), slw:1 }, o || {}), SK = (w, h, mx, o) => Object.assign({ h0:h, d:0, mx, bl:cm(w), sl:cm(h), we:`${N(2 * (w + hyp(h, mx)))} cm round`, wk:`${N(w * h)} cm² inside`, wh:cm(12.5), slw:1 }, o || {}), LE = (w, o) => Object.assign({ m:"le", w, tx:[""] }, o);
  const rd = v => `${N(v)} cm round`, ins = v => `${N(v)} cm² inside`;

  /* ---------------- tab 1, Mild: both of them lean ---------------- */
  function stepsBo(add, q, R, set){
    const { w, s, h, d } = q, { E, A0, A1, q1, E1 } = R, F0 = FRw(w, s, R.mx, { e:rd(E), k:ins(A0) }), S0 = SK(w, s, d, { e:rd(E), k:ins(A0) }), P0 = LE(w, { fr:F0, st:S0 }), a = fA(s, h), F1 = o => Object.assign({}, F0, { a, e:null, k:null }, o || {}), S1 = o => Object.assign({}, S0, { d, sl:cm(q1), e:null, k:null }, o || {}), W = { a:"Only the stack", b:"Only the frame", c:"Both of them", d:"Neither of them" }, G1 = [rd(E), "g"], K1 = [ins(A0), "g"], f2 = F1({ e:G1, k:ins(A1), hl:cm(h) });
    if(set.what) callS(add, q, `They are both ${cm(w)} by ${cm(s)}.`, P0, "Push the frame over, and slide the stack so that it leans. Which one still has the same area?", W);
    add("pf", "Push the frame over", "The strips don’t bend or stretch.", { dur:1300, st0:LE(w, { fr:F1(), st:S0 }), ask:askD("The frame leans now. What is the same as before?", [Y("The distance round it: its perimeter", `it is the same four strips: ${N(w)} + ${N(s)} + ${N(w)} + ${N(s)} = ${cm(E)}.`), ["The area inside it", "Look under the dashed line. There is a gap that used to be inside."], ["How high it is", `The top has come down. It was ${cm(s)} high.`]]), stV:v => LE(w, { fr:F1(v === "a" ? { e:G1 } : {}), st:S0 }), fin:() => LE(w, { fr:F1({ e:G1 }), st:S0 }), w:[LINE(`Frame: perimeter ${cm(E)}, before and after`, { gate:"pf" })] });
    add("af", "How much is inside it now?", `It is ${cm(w)} along the bottom, and ${cm(h)} high.`, { dur:500, st0:LE(w, { fr:F1({ e:G1, hl:cm(h) }), st:S0 }), ask:askD("What is the area inside the frame now?", [Y(cm2(A1), `${N(w)} × ${N(h)}. It isn’t as high as it was.`), [cm2(A0), `That was before, when it was ${cm(s)} high.`], [cm2(E), `${cm(E)} is the distance round it.`]]), stV:v => LE(w, { fr:v === "a" ? f2 : F1({ e:G1, hl:cm(h) }), st:S0 }), fin:() => LE(w, { fr:f2, st:S0 }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A1)}`), { gate:"af" })] });
    add("ss", "Now slide the stack", "Push the top sheets across, and leave the bottom one where it is.", { dur:1300, st0:LE(w, { fr:f2, st:S1() }), ask:askD("The stack leans now. What is the same as before?", [Y("Its area", "it is the same sheets of paper. Nothing was added or taken away."), ["The distance round it", "The two sides lean now, so they are longer."], ["Nothing", "Count the sheets. They are all still there."]]), stV:v => LE(w, { fr:f2, st:S1(v === "a" ? { k:K1, hl:cm(s) } : {}) }), fin:() => LE(w, { fr:f2, st:S1({ k:K1, hl:cm(s) }) }), w:[LINE(`Stack: ${cm2(A0)}, before and after`, { gate:"ss" })] });
    const s2 = S1({ k:K1, hl:cm(s), e:rd(E1) }); if(set.what) add("es", "How far is it round the stack?", `Its sloping sides are ${cm(q1)} now.`, { st0:LE(w, { fr:f2, st:S1({ k:K1, hl:cm(s) }) }), ask:askD("How far is it round the stack now?", [Y(cm(E1), `${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)}.`), [cm(E), `That was before, when the sides were ${cm(s)}.`], [cm(w + q1), "That is only two of the sides."]]), stV:v => LE(w, { fr:f2, st:v === "a" ? s2 : S1({ k:K1, hl:cm(s) }) }), fin:() => LE(w, { fr:f2, st:s2 }), w:[LINE(`Perimeter: ${EL(`${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)} = ${cm(E1)}`)}`, { gate:"es" })] });
    const last = LE(w, { fr:f2, st:set.what ? s2 : S1({ k:K1, hl:cm(s) }) }); add("wy", "Why?", "Look at how high each one is.", { st0:last, back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("They both lean. Why does only the stack keep its area?", [Y("It is as high as it was at the start", "the base and the height are the same, so the area is the same."), ["It doesn’t lean as much", "It could lean much more than this, and still be as high."], ["Its sides are longer now", "They are, but that isn’t why. The area is the base × the height."]]), w:[SENT("Same base and same height, so the same area.", { gate:"wy", ans:true })] });
    if(set.tem) temS(add, "A student says that if the distance round a shape stays the same, its area stays the same too. What would you say?", [Y(`The frame shows that isn’t true`, `it was ${cm(E)} round both times, and its area went from ${cm2(A0)} to ${cm2(A1)}.`), ["That is right", `Look at the frame. It is still ${cm(E)} round. Is its area the same?`], ["It is only true for stacks", "It is the area that stays the same for the stack. The distance round it changed."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Sweet: a frame ---------------- */
  function stepsFr(add, q, R, set){
    const { w, s, h } = q, { E, A0, A1 } = R, a = fA(s, h), F = (o, g) => LE(w, Object.assign({ fr:FRw(w, s, R.mx, o) }, g || {})), P0 = F({ e:rd(E), k:ins(A0), hl:cm(s) }, { gr:1 }), L = (o, g) => F(Object.assign({ a, e:[rd(E), "g"], hl:cm(h) }, o || {}), g), W = { a:"Less", b:"The same", c:"More" };
    if(set.what) callS(add, q, `It has ${N(s)} rows of ${N(w)} squares inside it.`, P0, "Push the frame over. What will happen to the area inside it?", { a:"There will be less", b:"It will stay the same", c:"There will be more" });
    add("ed", "Push it over", "The strips don’t bend or stretch.", { dur:1300, st0:L({ e:null, hl:null }), ask:askD("What is the same as before?", [Y("The distance round it: its perimeter", `it is the same four strips: ${N(w)} + ${N(s)} + ${N(w)} + ${N(s)} = ${cm(E)}.`), ["How high it is", `The top has come down. It was ${cm(s)} high.`], ["The corners", "They were square corners. They aren’t now."]]), stV:v => L(v === "a" ? { hl:null } : { e:null, hl:null }), fin:() => L({ hl:null }), w:[LINE(`Perimeter: ${cm(E)}, before and after`, { gate:"ed" })] });
    add("ct", "Cut and slide", "Cut off the end, and slide it across. Then count the squares.", { dur:1700, st0:L({ sl:null }, { cut:1, gr:1 }), ask:askD("How many squares are there now?", [Y(N(A1), `${N(h)} rows of ${N(w)}.`), [N(A0), `That was before. There are only ${N(h)} rows now.`], [N(E), `${N(E)} is the distance round the frame.`]]), stV:v => L({ sl:null, k:v === "a" ? ins(A1) : null }, { cut:1, gr:1 }), fin:() => L({ sl:null, k:ins(A1) }, { cut:1, gr:1 }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A1)}`), { gate:"ct", ans:true })] });
    add("wy", "Where did it go?", `It had ${N(A0)} squares inside, and now it has ${N(A1)}.`, { dur:900, st0:L({ k:ins(A1) }), back:set.what ? calledBack("gs", { a:"There will be less", b:"It will stay the same", c:"There will be more" }, "a") : undefined, ask:askD("The strips are all still there. So why is there less inside?", [Y("It isn’t as high as it was", `there are ${N(h)} rows now, not ${N(s)}.`), ["Some of it was cut off", "The end was only moved across. It was all counted."], ["The strips got shorter", "They are the same strips."]]), w:[SENT("Same edge, but not as high, so less area.", { gate:"wy" })] });
    if(set.what) add("mr", "How can you get it back?", "Think about when there is the most inside.", { ask:askD("When does the frame have the most area inside it?", [Y("When it stands straight up", "then it is as high as it can be."), ["When it leans a little", "Every time it leans, the top comes down."], ["It is always the same", `It was ${cm2(A0)}, and now it is ${cm2(A1)}.`]]) });
    if(set.tem) temS(add, "A student says the area can’t change, because the frame is the same frame. What would you say?", [Y("The strips are the same, but the space inside isn’t", "the top came down, so there is less room."), ["That is right", `Count the squares: ${N(A0)} before, and ${N(A1)} now.`], ["The frame isn’t the same", "It is the same four strips."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Sweet: a stack ---------------- */
  function stepsPk(add, q, R, set){
    const { w, h, d } = q, { q1, E0, E1, A } = R, F = (o, g) => LE(w, Object.assign({ st:SK(w, h, d, o) }, g || {})), P0 = F({ e:rd(E0), k:ins(A), hl:cm(h) }, { gr:1 }), L = (o, g) => F(Object.assign({ d, sl:cm(q1), hl:cm(h) }, o || {}), g), W = { a:"It will stay the same", b:"There will be more", c:"There will be less" }, K = [ins(A), "g"];
    if(set.what) callS(add, q, `This is the front of a stack of paper. It has ${N(h)} rows of ${N(w)} squares on it.`, P0, "Slide the stack so that it leans. What will happen to the area?", W);
    add("sm", "Slide it over", "Push the top sheets across, and leave the bottom one where it is.", { dur:1300, st0:L({ hl:null }), ask:askD("What is the same as before?", [Y("How high it is", `it is the same sheets, one on top of the other: ${cm(h)}.`), ["The distance round it", "The two sides lean now, so they are longer."], ["The corners", "They were square corners. They aren’t now."]]), stV:v => L(v === "a" ? {} : { hl:null }), fin:() => L(), w:[LINE(`${cm(h)} high, before and after`, { gate:"sm" })] });
    add("ct", "Cut and slide", "Cut off the end, and slide it across. Then count the squares.", { dur:1700, st0:L({ sl:null }, { cut:1, gr:1 }), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("How many squares are there now?", [Y(N(A), `${N(h)} rows of ${N(w)}, the same as before.`), [N(w * q1), `That is ${N(w)} × ${N(q1)}. The sloping side isn’t how high it is.`], [N(E1), `${N(E1)} is the distance round it now.`]]), stV:v => L({ sl:null, k:v === "a" ? K : null }, { cut:1, gr:1 }), fin:() => L({ sl:null, k:K }, { cut:1, gr:1 }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A)}`), { gate:"ct", ans:true })] });
    add("ed", "What about the edge?", `Its sloping sides are ${cm(q1)} now. They were ${cm(h)}.`, { dur:900, st0:L({ k:K }), ask:askD("How far is it round the stack now?", [Y(cm(E1), `${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)}. It was ${cm(E0)}.`), [cm(E0), `That was before, when the sides were ${cm(h)}.`], [cm(w + q1), "That is only two of the sides."]]), stV:v => L({ k:K, e:v === "a" ? rd(E1) : null }), fin:() => L({ k:K, e:rd(E1) }), w:[LINE(`Perimeter: ${EL(`${N(w)} + ${N(q1)} + ${N(w)} + ${N(q1)} = ${cm(E1)}`)}`, { gate:"ed" })] });
    if(set.what) add("fu", "What if it slides further?", "Imagine pushing the top a long way across.", { ask:askD("If you slide it even further, what happens to the area?", [Y("It stays the same", "the base and the height don’t change, however far it leans."), ["It gets bigger", "It gets longer round the edge. The same sheets cover the same area."], ["It gets smaller", "The same sheets are all still there."]]), w:[SENT("Same base and same height, so the same area.", { gate:"fu" })] });
    if(set.tem) temS(add, `A student says the area is ${N(w)} × ${N(q1)}, because those are its two sides. What would you say?`, [Y(`Use how high it is: ${cm(h)}`, "the sloping side is longer than the height."), ["That is right", `${N(w)} × ${N(q1)} is ${N(w * q1)}. It only had ${N(A)} squares.`], ["Add the sides instead", "That gives half of the distance round it."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Medium: what was it before? ---------------- */
  function stepsSt(add, q, R, set){
    const { w, q:sd, h } = q, { P, A, A0, x } = R, u1 = [[0, 0], [w, 0], [w, sd], [0, sd]], u2 = [[0, 0], [w, 0], [w, h], [0, h]], F = o => Object.assign({ m:"bh", P, b:0, h:1, hl:cm(h), sl:[cm(w), cm(sd)], wl:cm(12.5), inc:[[0, 0], [w + x, Math.max(sd, h)]], tx:[""] }, o || {});
    add("ar", "Its area now", "Base × height.", { dur:700, st0:F(), ask:askD("What is the area of this parallelogram?", [Y(cm2(A), `${N(w)} × ${N(h)}.`), [cm2(w * sd), `${cm(sd)} is the sloping side. It is only ${cm(h)} high.`], [cm2(2 * (w + sd)), `${cm(2 * (w + sd))} is its perimeter: the distance round it.`]]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(`${N(w)} × ${N(h)} = ${cm2(A)}`), { gate:"ar" })] });
    add("fr", "If it was a frame", "A frame keeps its strips.", { ask:askD("Someone pushed a frame over to make this. What size was it before?", [Y(`${cm(w)} by ${cm(sd)}`, "the strips don’t change their length."), [`${cm(w)} by ${cm(h)}`, `The strips at the sides are ${cm(sd)} long, so it was ${cm(sd)} high.`], [`${cm(w + x)} by ${cm(h)}`, `The bottom strip is ${cm(w)} long.`]]), stV:v => F({ mid:cm2(A), gh:v === "a" ? [u1] : null }), fin:() => F({ mid:cm2(A), gh:[u1] }), w:[LINE(EL(`Frame: ${N(w)} × ${N(sd)} = ${cm2(A0)} before`), { gate:"fr" })] });
    add("pk", "If it was a stack", "A stack keeps its sheets.", { st0:F({ mid:cm2(A) }), ask:askD("Someone slid a stack of paper to make this. What size was it before?", [Y(`${cm(w)} by ${cm(h)}`, "the stack is as high as it was."), [`${cm(w)} by ${cm(sd)}`, `Then it would still be ${cm(sd)} high. Sliding doesn’t change the height.`], [`${cm(w + x)} by ${cm(h)}`, `Each sheet is ${cm(w)} long.`]]), stV:v => F({ mid:cm2(A), gh:v === "a" ? [u2] : null }), fin:() => F({ mid:cm2(A), gh:[u2] }), w:[LINE(EL(`Stack: ${N(w)} × ${N(h)} = ${cm2(A)} before`), { gate:"pk" })] });
    add("ch", "Which one changed?", `The frame was ${cm2(A0)}, and the stack was ${cm2(A)}.`, { st0:F({ mid:cm2(A), gh:[u1, u2] }), ask:askD("Which one has a different area now?", [Y("The frame", `it lost ${cm2(A0 - A)}. The stack is the same as it was.`), ["The stack", `It was ${N(w)} × ${N(h)}, and it is ${N(w)} × ${N(h)} now.`], ["Both of them", `The stack is still ${cm(h)} high.`]]), w:[SENT(`The frame lost ${cm2(A0 - A)}. The stack lost nothing.`, { gate:"ch", ans:true })] });
    if(set.what) add("tl", "Can you tell which it was?", "Nobody told you how it was made.", { ask:askD("You only see the leaning shape. Can you tell if it was a frame or a stack?", [Y("No. Either one can make it", "they started at different heights, and they look the same now."), ["Yes. It was a stack, because the area is the same", "The same as what? You didn’t see it before."], ["Yes. It was a frame, because it leans", "A stack can lean as well."]]) });
    if(set.tem) temS(add, `A student says a parallelogram with sides of ${cm(w)} and ${cm(sd)} always has an area of ${cm2(A0)}. What would you say?`, [Y(`Only when it stands straight up`, "the more it leans, the lower it is, and the less area it has."), ["That is right", `This one has those sides, and its area is ${cm2(A)}.`], [`It is always ${cm2(A)}`, "Lean it more and it gets lower. The sides don’t tell you how high it is."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Spicy: half of its area ---------------- */
  function stepsHa(add, q, R, set){
    const { w, s } = q, { A0, A, h, E } = R, F = o => LE(w, { fr:FRw(w, s, s, Object.assign({ we:rd(E), wk:`≈ ${ins(99.9)}` }, o || {})) }), P0 = F({ e:rd(E), k:ins(A0), hl:cm(s) }), W = { a:"More than halfway to the ground", b:"Exactly halfway to the ground, at 45°", c:"Less than halfway to the ground" }, H = F({ a:30, e:rd(E), k:[ins(A), "g"], hl:cm(h) }), s45 = Math.round(A0 * Math.SQRT1_2 * 10) / 10;
    if(set.what) callS(add, q, `It is ${cm(w)} by ${cm(s)}.`, P0, "You push the frame over until it has half of its area. How far over is it?", W);
    add("hi", "How high is it then?", `Half of ${cm2(A0)} is ${cm2(A)}.`, { dur:700, st0:P0, ask:ms(1500, askD(`The base is still ${cm(w)}. How high is it when the area is ${cm2(A)}?`, [Y(cm(h), `${N(w)} × ${N(h)} = ${N(A)}.`), [cm(s), `${N(w)} × ${N(s)} is all of the area.`], [cm(h / 2), `${N(w)} × ${N(h / 2)} is only ${N(w * h / 2)}.`]])), stV:v => v === "a" ? H : P0, fin:() => H, w:[LINE(EL(`${N(A)} ÷ ${N(w)} = ${cm(h)}`), { gate:"hi", ans:true })] });
    add("an", "How far over is that?", "The side makes an angle with the ground.", { st0:F({ a:30, e:rd(E), k:ins(A), hl:cm(h), ag:"30°" }), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("Now its side makes 30° with the ground. It started at 90°. Is that halfway over?", [Y("No, it is further than halfway", "it was pushed through 60°. Halfway is 45°."), ["Yes, because half of the area is left", "Half of the height is left. The angle went from 90° to 30°."], ["No, it isn’t halfway yet", "Halfway is 45°. At 30° it is closer to the ground than that."]]), w:[LINE("Half of the area: 30° from the ground", { gate:"an" })] });
    if(set.what) add("hf", "What about halfway?", "Now its side makes 45° with the ground.", { dur:1100, st0:F({ a:45, e:rd(E), ag:"45°" }), ask:askD("Halfway over, at 45°, how much of its area does it still have?", [Y("More than half", `about ${cm2(s45)} of the ${cm2(A0)}.`), ["Half", `It is still about ${cm(Math.round(s * Math.SQRT1_2 * 10) / 10)} high, and that is more than half of ${cm(s)}.`], ["Less than half", `It is still about ${cm(Math.round(s * Math.SQRT1_2 * 10) / 10)} high.`]]), stV:v => F({ a:45, e:rd(E), ag:"45°", k:v === "a" ? `≈ ${cm2(s45)} inside` : null }), fin:() => F({ a:45, e:rd(E), ag:"45°", k:`≈ ${cm2(s45)} inside` }), w:[LINE(`At 45°: about ${cm2(s45)}`, { gate:"hf" })] });
    add("fl", "All the way down", "Push it until it is flat.", { dur:1200, st0:F({ a:0, hl:null, sl:null }), ask:askD("The frame is flat on the ground. What are its area and the distance round it?", [Y(`No area, and ${cm(E)} round`, "the strips are all still there, but there is no room between them."), [`No area, and nothing round it`, `The four strips are still ${cm(E)} long altogether.`], [`${cm2(A0)}, and ${cm(E)} round`, "It has no height, so there is nothing inside it."]]), stV:v => F({ a:0, hl:null, sl:null, e:v === "a" ? [rd(E), "g"] : null, k:v === "a" ? ins(0) : null }), fin:() => F({ a:0, hl:null, sl:null, e:[rd(E), "g"], k:ins(0) }), w:[SENT(`It is ${cm(E)} round the whole time. The area goes from ${cm2(A0)} to 0.`, { gate:"fl" })] });
    if(set.tem) temS(add, "A student says two shapes that are the same distance round must have the same area. What would you say?", [Y(`This frame is always ${cm(E)} round, and its area can be anything up to ${cm2(A0)}`, "the area depends on how high it is."), ["That is right", "Push the frame flat. The distance round it hasn’t changed."], ["That is only true for rectangles", `Rectangles can be different too. ${cm(1)} by ${cm(E / 2 - 1)} is ${cm(E)} round.`]]);
    live(add, TIP[1]);
  }

  /* ---------------- the pictures of the other tabs ---------------- */
  const BH = (P, o) => Object.assign({ m:"bh", P, b:0, rot:0, h:0, sl:null, hl:null, wl:cm(12.5), tx:[""] }, o || {});
  /* the height for side i as a line that can be labelled */
  const hLn = (P, i, w, c) => { const s = bsP(P, i), f = ftP(P, i), H = hiP(P, i), F = [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], sd = f > s.L * .6 ? -1 : 1, e = f < -1e-6 ? [s.p, F] : f > s.L + 1e-6 ? [s.q, F] : null; return { e, p:F, q:[F[0] + s.n[0] * H, F[1] + s.n[1] * H], w, c, r:{ p:F, d:[s.d[0] * sd, s.d[1] * sd], n:s.n }, sg:f > s.L * .5 ? 1 : -1 }; };
  const sq0 = (P, i) => ({ at:0 }), sqF = (P, i) => ({ at:ftP(P, i) });

  /* ---------------- tab 2, Sweet: which line is the height? ---------------- */
  function stepsHl(add, q, R, set){
    const { t, b, h, x } = q, { P, A, sl } = R, nm = nmSh(t), T = [x, h], side = x > b / 2 ? [b, 0] : [0, 0], sF = t === "p" ? [0, 0] : side, fx = r6(clamp(x + (x > b / 2 ? -1 : 1) * Math.max(1.6, h * .42), .5, b - .5)), perm = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2]][hsh(t + b + h + x) % 4], LT = ["A", "B", "C"], ends = [[x, 0], [fx, 0], sF];
    /* line perm[i] has letter i: 0 the height, 1 a line that leans, 2 a side */
    const let_ = k => LT[perm.indexOf(k)], idk = k => "abc"[perm.indexOf(k)], ofV = v => perm["abc".indexOf(v)], rots = [90, 180, -60, 140], r1 = rots[hsh("r" + b + h + x) % 4], F = o => BH(P, Object.assign({ fit:[0, r1], inc:[[x, 0]] }, o || {})), X = LT.map((n, i) => { const e = ends[perm[i]]; return { p:e, q:T, n, k:perm[i] === 2 ? .36 : .5, sd:perm[i] === 2 ? 1 : 0 }; }), P0 = F({ xl:X }), PV = v => { const k = ofV(v); return k === 0 ? F({ h:1, xl:X.map((z, i) => perm[i] === 0 ? null : z), sq:{ at:x } }) : F({ xl:X, sq:{ at:ends[k][0] } }); }, WY = { 0:Yes("it goes straight up from the base, at a right angle."), 1:"That line leans. The edge of the set square goes straight up, and the line doesn’t follow it.", 2:"That is a side, and it leans. Hold the set square against it." };
    add("ln", "Which line is the height?", "The base is blue. Use the set square to check.", { dur:700, st0:P0, ask:{ q:"Which line is the height for the blue base?", keep:true, ms:1500, ok:idk(0), opts:LT.map((n, i) => ["abc"[i], `Line ${n}`]), why:Object.fromEntries([0, 1, 2].map(i => ["abc"[i], WY[perm[i]]])) }, stV:PV, fin:() => PV(idk(0)), w:[LINE(`Line ${let_(0)} is the height`, { gate:"ln" })] });
    if(set.what) add("wh", "How do you know?", "Look at where each line meets the base.", { ask:askD("What makes a line the height?", [Y("It meets the base at a right angle", "so it says how far the top is from the base."), ["It goes from the base to the top", "All three lines do that."], ["It is inside the shape", `Line ${let_(1)} is inside it too, but it leans.`]]), w:[SENT("The height meets the base at a right angle.", { gate:"wh" })] });
    const H1 = o => F(Object.assign({ h:1 }, o || {})); add("tu", "Turn the page", "The triangle hasn’t changed. Only the page has.".replace("triangle", nm), { dur:1300, st0:H1({ rot:r1 }), ask:askD("Is the orange line still the height for the blue base?", [Y("Yes", "it still meets the base at a right angle."), ["No, because the base has to be at the bottom", "Turn your head. It is the same shape, and the same base."], ["No, because the height has to go up the page", "It has to meet the base at a right angle. That can be in any direction."]]), w:[SENT("Turning the page doesn’t change the height.", { gate:"tu" })] });
    add("ar", "Now the area", `The base is ${cm(b)}, and the height is ${cm(h)}.`, { dur:1200, st0:H1({ sl:[cm(b)], hl:cm(h) }), ask:askD(`What is the area of the ${nm}?`, t === "t" ? [Y(cm2(A), `half of ${N(b)} × ${N(h)}.`), [cm2(b * h), `That is ${N(b)} × ${N(h)}. The triangle is half of that.`], [cm2(b + h), "That adds the two lengths. Multiply, and then halve it."]] : [Y(cm2(A), `${N(b)} × ${N(h)}.`), [cm2(A / 2), "That would be a triangle. This is all of the parallelogram."], [cm2(b + h), "That adds the two lengths. Multiply them."]]), stV:v => H1({ sl:[cm(b)], hl:cm(h), mid:v === "a" ? cm2(A) : null }), fin:() => H1({ sl:[cm(b)], hl:cm(h), mid:cm2(A) }), w:[LINE(EL(ARq(t, b, h)), { gate:"ar", ans:true })] });
    if(set.tem) temS(add, `A student used line ${let_(2)}, because it goes along the edge of the ${nm}. What would you say?`, [Y(`That line leans, so it is longer than the height`, `the height is ${cm(h)}, and that side is ${exN(sl) ? "" : "about "}${cm(+sl.toFixed(1))}.`), ["That is right", "Hold the corner of a page against the base. The side doesn’t follow it."], ["You can use any of the three lines", "They are different lengths, so they would give different areas."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Mild: two sides, two heights ---------------- */
  function stepsAn(add, q, R, set){
    const { p, q:s, hp } = q, { P, A, hq, r1 } = R, sl = [cm(p), cm(s)], ap = !exN(hq), F = o => BH(P, Object.assign({ fit:[0, r1], sl }, o || {})), L0 = c => hLn(P, 0, cm(hp), c), L1 = c => hLn(P, 1, cm(hq), c), G = "#64748b", A0 = F({ xl:[L0(), L1()] }), A1 = o => F(Object.assign({ h:1, hl:cm(hp), xl:[null, L1(G)] }, o || {})), B0 = F({ b:1, rot:r1, xl:[L0(), L1()] }), B1 = o => F(Object.assign({ b:1, rot:r1, h:1, hl:cm(hq), xl:[L0(G), null] }, o || {}));
    add("b1", "Choose a base", "The base is blue. Two heights are marked.", { dur:700, st0:A0, ask:ms(1500, askD("Which height goes with the blue base?", [Y(cm(hp), "it meets the blue side at a right angle."), [cm(hq), "It meets the other side at a right angle, not the blue one."], [cm(s), "That is a side, and it leans. It isn’t a height."]])), stV:v => v === "a" ? A1({ sq:sqF(P, 0) }) : A0, fin:() => A1({ sq:sqF(P, 0) }), w:[LINE(`Base ${cm(p)}, height ${cm(hp)}`, { gate:"b1" })] });
    add("a1", "The area", "Base × height.", { st0:A1(), ask:askD("What is the area?", [Y(cm2(A), `${N(p)} × ${N(hp)}.`), [cm2(p * s), `That is ${N(p)} × ${N(s)}. ${cm(s)} is a side, not a height.`], [cm2(p * hq), `${cm(hq)} goes with the other side.`], ...(near(p, s) ? [[cm2(A / 2), "That would be a triangle. This is all of the parallelogram."]] : [])]), stV:v => A1({ mid:v === "a" ? cm2(A) : null }), fin:() => A1({ mid:cm2(A) }), w:[LINE(EL(ARq("p", p, hp)), { gate:"a1" })] });
    add("b2", "Now use the other side", "Turn the page, so that the other side is at the bottom.", { dur:1500, st0:B0, ask:ms(1500, askD("The base is the other side now. Which height goes with it?", [Y(cm(hq), "it meets the blue side at a right angle."), [cm(hp), "That one goes with the other side."], [cm(p), "That is a side, and it leans. It isn’t a height."]])), stV:v => v === "a" ? B1({ sq:sqF(P, 1) }) : B0, fin:() => B1({ sq:sqF(P, 1) }), w:[LINE(`Base ${cm(s)}, height ${cm(hq)}`, { gate:"b2" })] });
    add("a2", "The area again", `This time it is ${N(s)} × ${N(hq)}.`, { st0:B1(), ask:askD("What is the area this time?", [Y(cm2(A), `${N(s)} × ${N(hq)}. It is the same as before.`), [cm2(s * hp), `${cm(hp)} goes with the other side.`], [cm2(p * hq), `${cm(p)} isn’t the base now.`], ...(near(p, s) ? [[cm2(p * s), `That is ${N(p)} × ${N(s)}. One of them is a side that leans.`], [cm2(A / 2), "That would be a triangle. This is all of the parallelogram."]] : [])]), stV:v => B1({ mid:v === "a" ? cm2(A) : null }), fin:() => B1({ mid:cm2(A) }), w:[LINE(EL(ARq("p", s, hq)), { gate:"a2", ans:true })] });
    if(set.what) add("wy", "Why is it the same?", `${N(p)} × ${N(hp)}, and ${N(s)} × ${N(hq)}.`, { ask:askD(`Both of them make ${cm2(A)}. Why?`, [Y("It is the same shape", "it covers the same amount, whichever side you call the base."), ["It is only luck", "Try another one in Explore. It happens every time."], near(p, s) ? ["Each one is half of the shape", "Each of them covers all of it."] : ["The two heights are the same", `One is ${cm(hp)}, and the other is ${cm(hq)}.`]]), w:[SENT("Any side can be the base. Then use the height that meets it at a right angle.", { gate:"wy" })] });
    if(set.tem) temS(add, "A student says the base is always the side at the bottom of the page. What would you say?", [Y("Any side can be the base", "turn the page, and another side is at the bottom."), ["That is right", "Then the area would depend on how you hold the page."], ["The base is always the longest side", `You used ${cm(p)} and then ${cm(s)}. Both of them worked.`]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Medium: the height is outside ---------------- */
  function stepsOu(add, q, R, set){
    const { t, b, h, x } = q, { P, A, sl } = R, nm = nmSh(t), xb = t === "t" ? x : x, SL = t === "t" ? [cm(b), cm(sl)] : [cm(b), null, null, cm(sl)], F = o => BH(P, Object.assign({ inc:[[0, 0], [x + (t === "t" ? 1 : 0), 0], [-h * .66, 0]], sl:[cm(b)] }, o || {})), ar = ARv(t, b, x), up = t === "t" ? triB(b, h, r6(b * .4)) : parB(b, h, 0), S1 = at => F({ sq:{ at } }), E1 = F({ h:1, sq:{ at:x } }), L = o => F(Object.assign({ h:1, sl:SL, hl:cm(h) }, o || {}));
    add("sq", "Slide the set square", "Slide it along the base, until its upright edge touches the top corner.", { dur:700, st0:F({ sq:{ at:0 } }), ask:ms(1700, askD(`Where will the set square be when it touches the top corner${t === "p" ? " on the left" : ""}?`, [Y("Past the end of the base", "the top corner isn’t above the base."), ["At the end of the base", "The top corner is further along than that."], ["In the middle of the base", "The top corner is a long way past the middle."]])), stV:v => v === "a" ? S1(x) : v === "b" ? S1(b) : S1(b / 2), fin:() => S1(x), w:[SENT("It goes past the end of the base.", { gate:"sq" })] });
    add("he", "Is that the height?", "Make the base line longer with a dashed line, so that they meet.", { dur:1100, st0:E1, ask:askD(`The orange line is outside the ${nm}. Is it the height?`, [Y("Yes. It is how far the top is from the base line", "it meets the line that the base is on at a right angle."), [`No. The height has to be inside the ${nm}`, "It doesn’t. It says how high the top is, wherever the top is."], [`No. The height is the ${cm(+sl.toFixed(1))} side`, "That side leans, so it is longer than the height."]]), w:[SENT("A height can be outside the shape.", { gate:"he" })] });
    add("ar", "Now the area", `The base is still ${cm(b)}.`, { st0:L(), ask:askD(`What is the area of the ${nm}?`, [Y(EL(ARq(t, b, h)), "the base, and the height that goes with it."), [EL(ARq(t, x, h)), `The base is only the side of the ${nm}: ${cm(b)}. The dashed part isn’t part of it.`], [EL(ARq(t, b, +sl.toFixed(1))), `${cm(+sl.toFixed(1))} is a side that leans. The height is ${cm(h)}.`]]), stV:v => L({ mid:v === "a" ? cm2(A) : null }), fin:() => L({ mid:cm2(A) }), w:[LINE(EL(ARq(t, b, h)), { gate:"ar", ans:true })] });
    if(set.what) add("cm", "Compare", `The dashed ${t === "t" ? "triangle" : "rectangle"} has the same base and the same height.`, { dur:800, st0:L({ mid:cm2(A), gh:[up] }), ask:askD(`Is the area of the dashed ${t === "t" ? "triangle" : "rectangle"} more, less or the same?`, [Y("The same", "same base and same height."), ["More, because its height is inside", "It doesn’t matter where the height is."], ["Less, because it isn’t as long", `It isn’t as long, but it has the same base and is as high.`]]), w:[SENT("Same base and same height, so the same area.", { gate:"cm" })] });
    if(set.tem) temS(add, `A student says that this ${nm} is ${cm(x)} along the bottom, because that is how far the dashed line goes. What would you say?`, [Y(`The base is a side of the ${nm}, so it is ${cm(b)}`, "the dashed line only shows where the height is."), ["That is right", `Put your finger on the ${nm}. How much of the line does it touch?`], [`The base is the ${cm(+sl.toFixed(1))} side`, "It could be, but then you would need the height that goes with it."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Medium and Spicy: three sides, three heights ---------------- */
  function stepsTh(add, q, R, set){
    const ab = v => exN(v) ? "" : "about ";
    const s = q.s, { P, A, H, r, o, rt } = R, D = 2 * A, sl = s.map(cm), fit = r.slice(), F = (i, z) => BH(P, Object.assign({ b:i, rot:r[i], fit, sl }, z || {})), same = i => [0, 1, 2].find(j => j < i && near(s[j], s[i])), big = s.indexOf(Math.max(...s)), low = s.indexOf(Math.min(...s)), hside = i => rt && i !== big ? [0, 1, 2].find(j => j !== big && j !== i) : null, Z = (i, z) => F(i, Object.assign({ h:1, hl:hside(i) != null ? null : cm(H[i]), hs:hside(i) }, z || {})), q0 = i => `${N(s[i])} × ${N(H[i])}`;
    const cmpW = (a, b) => near(a, b) ? "c" : b < a ? "a" : "b";
    add("t1", "The first side", `The base is ${cm(s[0])}, and the height is ${cm(H[0])}.`, { dur:700, st0:Z(0), ask:askD("What is the area of the triangle?", [Y(cm2(A), `half of ${q0(0)}.`), [cm2(D), `That is ${q0(0)}. The triangle is half of that.`], [cm2(s[0] * s[1] / 2), `That uses the ${cm(s[1])} side. It leans, so it isn’t the height.`]]), stV:v => Z(0, { mid:v === "a" ? cm2(A) : null }), fin:() => Z(0, { mid:cm2(A) }), w:[LINE(EL(ARq("t", s[0], H[0])), { gate:"t1" })] });
    const w1 = cmpW(s[0], s[1]), rz = { a:"A shorter base needs a longer height to make the same area.", b:"A longer base needs a shorter height to make the same area.", c:"The same base and the same area need the same height." }, op = [["a", `More than ${cm(H[0])}`], ["b", `Less than ${cm(H[0])}`], ["c", `${cm(H[0])}, the same as before`]];
    add("p2", "Another side", "It is the same triangle, with another side at the bottom.", { dur:1500, st0:F(1), ask:{ q:`Now the base is ${cm(s[1])}. What will its height be?`, keep:true, ok:w1, opts:op, why:Object.fromEntries(["a", "b", "c"].map(k => [k, k === w1 ? `Yes: ${rz[w1].charAt(0).toLowerCase() + rz[w1].slice(1)}` : rz[w1]])) } });
    const fd = (id, i, t, pre) => { const sm = same(i), hh = hside(i), b1 = N(s[i]); add(id, t, o[i] ? "Its height is outside the triangle this time." : hh != null ? "Look at how the other sides meet it." : `The area is still ${ab(A)}${cm2(A)}.`, { dur:i === 1 ? 900 : 1500, st0:hh != null ? F(i) : F(i, { hl:"?", h:1 }), ask:ms(1700, askD(`${EL(`½ × ${b1} × ? ${exN(A) ? "=" : "≈"} ${AR(A)}`)}. What is the height for this side?`, [Y(cm(H[i]), hh != null ? `half of ${b1} × ${N(H[i])}. It is the other side, because those two sides meet at a right angle.` : sm != null ? `this side is ${cm(s[i])}, the same as ${sm === 0 ? "the first one" : "the one before"}, so its height is the same too.` : `half of ${b1} × ${N(H[i])}.`), [cm(H[i] / 2), `Half of ${b1} × ${N(H[i] / 2)} is only ${exN(H[i]) ? ab(A / 2) : "about "}${cm2(A / 2)}. Remember the half.`], [cm(near(H[big], H[i]) ? H[i] * 2 : H[i === big ? low : big]), near(H[big], H[i]) ? `That would make twice the area.` : `That one goes with the ${cm(s[i === big ? low : big])} side.`]])), stV:v => v === "a" ? Z(i, { sq:sqF(P, i) }) : hh != null ? F(i) : F(i, { hl:"?", h:1 }), fin:() => Z(i, { sq:sqF(P, i) }), w:[LINE(EL(ARq("t", s[i], H[i])), { gate:id, ans:i === 2 })] }); };
    fd("h2", 1, "Find its height"); fd("h3", 2, "And the last side");
    if(set.what) add("pt", "Three bases, three heights", `The area is ${ab(A)}${cm2(A)} each time.`, { st0:Z(2, { mid:cm2(A) }), ask:askD("What do you notice about the three bases and their heights?", [Y("The longest side has the shortest height", `base × height is ${exN(D) ? "" : "about "}${AR(D)} every time, so when one is longer the other is shorter.`), ["The longest side has the longest height", `The longest side is ${cm(s[big])}, and its height is only ${cm(H[big])}.`], ["All of the heights are the same", `They are ${listAnd([...new Set(H.map(z => cm(z)))])}.`].map((z, i) => near(H[0], H[1]) && near(H[1], H[2]) && i ? "They are here, because the sides are all the same too." : z)]), w:[SENT("One triangle has three bases, three heights and one area.", { gate:"pt" })] });
    if(set.tem) temS(add, rt ? "A student says a right-angled triangle only has two heights, because two of them are its sides. What would you say?" : o.some(z => z) ? "A student says two of these sides can’t be the base, because their heights are outside. What would you say?" : "A student says a triangle has only one height, because it is as tall as it is. What would you say?", rt ? [Y("It has three. Each side has its own height", "two of them are sides, and the third one is inside."), ["That is right", `The ${cm(s[big])} side is a base too. Its height is ${cm(H[big])}.`], ["It only has one", "Turn the page, and another side is at the bottom."]] : o.some(z => z) ? [Y("They can. The height is still how far the top is from the base line", "make the base line longer, and they meet at a right angle."), ["That is right", "You used them, and the area came out the same."], ["Only the longest side can be the base", `All three gave ${cm2(A)}.`]] : [Y("It depends on which side is the base", `this one has heights of ${listAnd([...new Set(H.map(z => cm(z)))])}.`), ["That is right", "Turn it onto another side. Is it as tall as before?"], ["It has as many as you like", "It has three sides, so it has three heights."]]);
    live(add, TIP[2]);
  }

  /* ---------------- tab 3, Sweet: which ones make 12? ---------------- */
  function stepsPr(add, q, R, set){
    const { A, a, b } = q, g = R.big, [w, h] = a, mx = Math.max(a[0], b[0], g), Pz = (z, x) => parB(z[0], z[1], x == null ? 1 : x), inc = [[0, 0], [mx + 2, Math.max(2 * h, b[1])]], F = (P, o) => BH(P, Object.assign({ gr:1, h:1, inc }, o || {})), one = (z, x, o) => F(Pz(z, x), Object.assign({ sl:[cm(z[0])], hl:cm(z[1]) }, o || {})), pV = v => v === "b" ? one(b) : v === "c" ? BH(Pz([g, g]), { gr:1, h:1, inc:[[0, 0], [Math.max(mx + 2, g + 1), Math.max(2 * h, g)]], sl:[cm(g)], hl:cm(g) }) : one(a), T = (k, o) => F(triB(w, k, w - 1), Object.assign({ sl:[cm(w)], hl:cm(k) }, o || {}));
    add("wh", `Which ones make ${cm2(A)}?`, "More than one can be right.", { dur:700, st0:BH(Pz(a), { gr:1, inc }), ask:Object.assign(ms(900, askD(`You want a parallelogram with an area of ${cm2(A)}. Which base and height would you use? More than one can be right.`, [Y(`${cm(a[0])} and ${cm(a[1])}`, `${N(a[0])} × ${N(a[1])} = ${N(A)}.`, shT(Pz(a), { h:1, lb:cm(a[0]), lh:cm(a[1]) })), Y(`${cm(b[0])} and ${cm(b[1])}`, `${N(b[0])} × ${N(b[1])} = ${N(A)}.`, shT(Pz(b), { h:1, lb:cm(b[0]), lh:cm(b[1]) })), [`${cm(g)} and ${cm(g)}`, `${N(g)} + ${N(g)} = ${N(A)}, but the area is ${N(g)} × ${N(g)}, and that is ${N(g * g)}.`, shT(Pz([g, g]), { h:1, lb:cm(g), lh:cm(g) })]])), { also:["b"] }), stV:pV, fin:() => one(a), w:[LINE(() => { const z = S.votes.wh === "b" ? b : a; return EL(`${N(z[0])} × ${N(z[1])} = ${cm2(A)}`); }, { gate:"wh" })] });
    add("ln", "Make it lean more", `Take the one with a base of ${cm(w)}. Slide its top across.`, { dur:1400, st0:one(a, w, { gh:[Pz(a)] }), ask:askD("The top slides across. Does the area change?", [Y("No", "the base and the height are the same."), ["Yes, it gets bigger", "Its sides are longer now, but the base and the height are the same."], ["Yes, it gets smaller", "It leans more, but the base and the height are the same."]]), w:[SENT("Same base and same height, so the same area.", { gate:"ln" })] });
    add("tr", "Now a triangle", "It has the same base and the same height.", { dur:900, st0:T(h, { gh:[Pz(a, w - 1)] }), ask:askD("What is the area of the triangle?", [Y(cm2(A / 2), "it is half of the parallelogram."), [cm2(A), "That is the parallelogram. Two of these triangles would make it."], [cm2(A * 2), "Then it would be bigger than the parallelogram."]]), stV:v => T(h, { gh:[Pz(a, w - 1)], mid:v === "a" ? cm2(A / 2) : null }), fin:() => T(h, { gh:[Pz(a, w - 1)], mid:cm2(A / 2) }), w:[LINE(EL(ARq("t", w, h)), { gate:"tr" })] });
    if(set.what) add("tw", `A triangle that makes ${cm2(A)}`, `Keep the base of ${cm(w)}.`, { st0:T(h), ask:ms(1500, askD(`How high does the triangle have to be, to make ${cm2(A)}?`, [Y(cm(2 * h), `half of ${N(w)} × ${N(2 * h)} is ${N(A)}. It has to be twice as high as the parallelogram.`), [cm(h), `Half of ${N(w)} × ${N(h)} is only ${N(A / 2)}.`], [cm(4 * h), `Half of ${N(w)} × ${N(4 * h)} is ${N(2 * A)}.`]])), stV:v => v === "a" ? T(2 * h, { mid:cm2(A) }) : T(h), fin:() => T(2 * h, { mid:cm2(A) }), w:[LINE(EL(ARq("t", w, 2 * h)), { gate:"tw", ans:true })] });
    if(set.tem) temS(add, `A student says every parallelogram with an area of ${cm2(A)} is the same shape. What would you say?`, [Y("They can look very different", "they can be long or short, and lean a little or a lot."), ["That is right", "You have made two already that look different."], ["They are all the same distance round", "The more it leans, the further it is round it."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3: where can the top corner go? ---------------- */
  function stepsTp(add, q, R, set){
    const { b, h, out } = q, { A, p } = R, inc = [[Math.min(0, -1), -h], [b + (out ? 3 : 1), h + 1]], F = (x, y, o) => BH([[0, 0], [b, 0], [x, y]], Object.assign({ gr:1, inc, sl:[cm(b)] }, o || {})), T0 = p[0], pt = (g, z) => p.map((c, i) => ({ p:c, n:"ABC"[i], st:g ? i < 2 ? "g" : z === "c" && i === 2 ? "r" : "" : "" })), mark = Math.floor(b / 2), LT = o => F(T0[0], T0[1], Object.assign({ h:1, hl:cm(h) }, o || {}));
    /* with nothing chosen yet the board shows only the base */
    const Z0 = BH([[0, 0], [b, 0], [T0[0], .02]], { gr:1, inc, sl:[cm(b)] });
    add("hi", "How high is it?", `The base is ${cm(b)}. The area has to be ${cm2(A)}.`, { dur:700, st0:Z0, ask:ms(1200, askD(`${EL(`½ × ${N(b)} × ? = ${N(A)}`)}. How high does the triangle have to be?`, [Y(cm(h), `half of ${N(b)} × ${N(h)} is ${N(A)}.`), [cm(h / 2), `${N(b)} × ${N(h / 2)} is ${N(A)}, but the triangle is only half of that.`], [cm(h * 2), `Half of ${N(b)} × ${N(2 * h)} is ${N(2 * A)}.`]])), stV:v => v === "a" ? LT() : Z0, fin:() => LT(), w:[LINE(EL(ARq("t", b, h)), { gate:"hi", ans:true })] });
    add("wh", "Where can the top corner go?", `It has to make ${cm2(A)}.`, { dur:800, st0:F(T0[0], T0[1], { pt:pt(0) }), ask:Object.assign(ms(1100, { q:"The top corner is at A now. Where could you move it, and still have the same area?", keep:true, ok:"b", opts:[["b", "To B only"], ["c", "To C only"], ["d", "To B or C"], ["n", "Nowhere else"]], why:{ b:Yes(`B is ${cm(h)} from the base${out ? ". The height is outside, and that is fine" : ""}. C is ${cm(h + 1)} from it.`), c:`C is ${cm(h + 1)} from the base, so the area is ${cm2(b * (h + 1) / 2)}.`, d:`B is right. But C is ${cm(h + 1)} from the base, so the area is ${cm2(b * (h + 1) / 2)}.`, n:`Try B. It is ${cm(h)} from the base too.` } })), stV:v => v === "b" ? F(p[1][0], p[1][1], { h:1, hl:cm(h), pt:pt(1) }) : v === "c" ? F(p[2][0], p[2][1], { h:1, hl:cm(h + 1), pt:pt(1, "c") }) : F(T0[0], T0[1], { pt:pt(0) }), fin:() => F(p[1][0], p[1][1], { h:1, hl:cm(h), pt:pt(1) }), w:[LINE(`A and B: ${cm2(A)}`, { gate:"wh" }), LINE(EL(`C: ½ × ${N(b)} × ${N(h + 1)} = ${cm2(b * (h + 1) / 2)}`), { gate:"wh" })] });
    const M = [[-.5, h], [b * .5, h], [b + (out ? 1.6 : .4), h]].map(c => ({ p:c, st:"g", sm:1 })), AB = p.slice(0, 2).map((c, i) => ({ p:c, n:"AB"[i], st:"g" }));
    add("al", "Where else?", "Think of every place that would work.", { st0:F(p[1][0], p[1][1], { pt:AB }), ask:ms(1300, askD(`Where are all of the places that make ${cm2(A)}?`, [Y("Anywhere on a line that is level with the base", `then it is always ${cm(h)} from it.`), ["Only above the middle of the base", "A and B aren’t above the middle, and they both work."], ["Anywhere on a circle", `Then it wouldn’t always be ${cm(h)} from the base.`]])), stV:v => F(p[1][0], p[1][1], { pt:AB.concat(v === "a" ? M : []), loc:v === "a" ? [h] : null }), fin:() => F(p[1][0], p[1][1], { pt:AB.concat(M), loc:[h] }), w:[SENT(`Anywhere on the line, ${cm(h)} from the base.`, { gate:"al" })] });
    if(set.what){ add("be", "What about the other side?", "The triangle could go under the base.", { st0:F(p[1][0], p[1][1], { loc:[h] }), ask:ms(1500, askD(`Is there anywhere under the base that makes ${cm2(A)}?`, [Y(`Yes, on a line ${cm(h)} under it`, "turn the page round, and it is the same triangle."), ["No, because the height would be less than 0", `The height is a distance. It is ${cm(h)} from the base, on the other side.`], ["Yes, but only right under the base", `It can go further along as well. It only has to be ${cm(h)} from the line that the base is on.`]])), stV:v => v === "a" ? BH([[0, 0], [b, 0], [r6(b * .6), -h]], { gr:1, inc, sl:[cm(b)], loc:[h, -h], h:1, hl:cm(h) }) : F(p[1][0], p[1][1], { loc:[h] }), fin:() => BH([[0, 0], [b, 0], [r6(b * .6), -h]], { gr:1, inc, sl:[cm(b)], loc:[h, -h], h:1, hl:cm(h) }), w:[LINE("There are two lines: one on each side.", { gate:"be" })] }); }
    if(set.tem) temS(add, "A student says that the triangle gets bigger as its top corner moves further along the line, because it gets longer. What would you say?", [Y("It gets longer, but it gets thinner too", "the base and the height don’t change, so the area doesn’t."), ["That is right", `Work it out: half of ${N(b)} × ${N(h)}, wherever the top is.`], ["It gets smaller", "The base and the height don’t change."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Medium: double it ---------------- */
  function stepsDb(add, q, R, set){
    const { t, b, h } = q, { A } = R, x = t === "t" ? r6(b * .3) : 1, sh = (B, H, X) => t === "t" ? triB(B, H, X) : parB(B, H, X), nm = nmSh(t), x2 = 2 * x, inc = [[0, 0], [2 * b + (t === "t" ? 0 : x2), 2 * h]], F = (P, o) => BH(P, Object.assign({ inc, h:1 }, o || {})), P1 = sh(b, h, x), Pb = sh(2 * b, h, x), Ph = sh(b, 2 * h, x2), P4 = sh(2 * b, 2 * h, x2), lb = (B, H, o) => Object.assign({ sl:[cm(B)], hl:cm(H) }, o || {}), W = { a:"4 times as big", b:"Twice as big", c:"8 times as big" }, mv = (P, d) => P.map(p => [p[0] + d[0], p[1] + d[1]]);
    const dvB = t === "t" ? [[[b, 0], [x, h]]] : [[[b, 0], [b + x, h]]], dvH = t === "t" ? null : [[[x, h], [b + x, h]]], dv4 = t === "t" ? [[[b, 0], [x, h]], [[x, h], [b + x, h]], [[b, 0], [b + x, h]]] : [[[b, 0], [b + x2, 2 * h]], [[x, h], [2 * b + x, h]]];
    if(set.what) callS(add, q, "", F(P1, lb(b, h)), "You double the base, and you double the height. What happens to the area?", W);
    add("db", "Double the base", "Keep the same height.", { dur:1200, st0:F(Pb, lb(2 * b, h)), ask:askD("What happens to the area?", [Y("It is twice as big", t === "t" ? "the line cuts it into two triangles. They have the same base and the same height." : "two of the old ones fit in it, side by side."), ["It is 4 times as big", `Work it out: ${BHs(t, 2 * b, h)} = ${cm2(2 * A)}. It was ${cm2(A)}.`], [`It is ${cm2(b)} bigger`, `Work it out: ${BHs(t, 2 * b, h)} = ${cm2(2 * A)}. It was ${cm2(A)}.`]]), stV:v => F(Pb, lb(2 * b, h, { dv:v === "a" ? dvB : null })), fin:() => F(Pb, lb(2 * b, h, { dv:dvB })), w:[LINE(EL(ARq(t, b, h))), LINE(EL(ARq(t, 2 * b, h)), { gate:"db" })] });
    add("dh", "Double the height", "Go back to the first base.", { dur:1200, st0:F(Ph, lb(b, 2 * h)), ask:askD("What happens to the area this time?", [Y("It is twice as big", t === "t" ? `${BHs(t, b, 2 * h)} = ${cm2(2 * A)}.` : "two of the old ones fit in it, one on top of the other."), ["It stays the same", `It is twice as high now: ${BHs(t, b, 2 * h)} = ${cm2(2 * A)}.`], ["It is 4 times as big", `Work it out: ${BHs(t, b, 2 * h)} = ${cm2(2 * A)}. It was ${cm2(A)}.`]]), stV:v => F(Ph, lb(b, 2 * h, { dv:v === "a" ? dvH : null })), fin:() => F(Ph, lb(b, 2 * h, { dv:dvH })), w:[LINE(EL(ARq(t, b, 2 * h)), { gate:"dh" })] });
    add("bo", "Double both", "Twice the base, and twice the height.", { dur:1200, st0:F(P4, lb(2 * b, 2 * h)), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("And now?", [Y("It is 4 times as big", "twice as big, and then twice as big again. 4 of the old ones fit in it."), ["It is twice as big", `Work it out: ${BHs(t, 2 * b, 2 * h)} = ${cm2(4 * A)}. It was ${cm2(A)}.`], ["It is 8 times as big", `Work it out: ${BHs(t, 2 * b, 2 * h)} = ${cm2(4 * A)}. It was ${cm2(A)}.`]]), stV:v => F(P4, lb(2 * b, 2 * h, { dv:v === "a" ? dv4 : null })), fin:() => F(P4, lb(2 * b, 2 * h, { dv:dv4 })), w:[LINE(EL(ARq(t, 2 * b, 2 * h)), { gate:"bo", ans:true })] });
    if(set.what){ const P5 = sh(2 * b, h / 2, x); add("on", "Double one, halve the other", "Twice the base, and half of the height.", { dur:1200, st0:F(P5, lb(2 * b, h / 2)), ask:askD(`Compare it with the first ${nm}. What has happened to the area?`, [Y("It stays the same", `${BHs(t, 2 * b, h / 2)} = ${cm2(A)}.`), ["It is twice as big", `The base is, but the height is only half: ${BHs(t, 2 * b, h / 2)} = ${cm2(A)}.`], ["It is half as big", `The height is, but the base is twice as long: ${BHs(t, 2 * b, h / 2)} = ${cm2(A)}.`]]), w:[LINE(EL(ARq(t, 2 * b, h / 2)), { gate:"on" })] }); }
    if(set.tem) temS(add, `A student wants twice the area, so they double every length of the ${nm}. What would you say?`, [Y("That makes 4 times the area", "double the base or the height, but not both."), ["That is right", "Look at the big one. 4 of the old ones fit in it."], ["That doesn’t change the area", "It does. It is longer and higher."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Spicy: a triangle and a parallelogram ---------------- */
  function stepsTb(add, q, R, set){
    const { b, h } = q, { A } = R, Q = parB(b, h, 1), inc = [[0, 0], [2 * b, 2 * h]], F = (P, o) => BH(P, Object.assign({ inc, h:1 }, o || {})), T = (B, H, o) => F(triB(B, H, r6(B * .3)), Object.assign({ sl:[cm(B)], hl:cm(H) }, o || {})), P0 = F(Q, { sl:[cm(b)], hl:cm(h) });
    add("ar", "The parallelogram first", "Base × height.", { dur:700, st0:P0, ask:askD("What is its area?", [Y(cm2(A), `${N(b)} × ${N(h)}.`), [cm2(A / 2), "That would be a triangle with this base and height."], [cm2(b + h), "That adds the two lengths. Multiply them."]]), stV:v => F(Q, { sl:[cm(b)], hl:cm(h), mid:v === "a" ? cm2(A) : null }), fin:() => F(Q, { sl:[cm(b)], hl:cm(h), mid:cm2(A) }), w:[LINE(EL(ARq("p", b, h)), { gate:"ar" })] });
    add("hi", "A triangle on the same base", `Its area is ${cm2(A)} too.`, { dur:900, st0:T(b, h, { gh:[Q], hl:"?" }), ask:ms(1500, askD(`A triangle has the same base, ${cm(b)}, and the same area, ${cm2(A)}. How high is it?`, [Y(cm(2 * h), `half of ${N(b)} × ${N(2 * h)} is ${N(A)}.`), [cm(h), `Half of ${N(b)} × ${N(h)} is only ${N(A / 2)}.`], [cm(h / 2), "Then it would be even smaller."]])), stV:v => v === "a" ? T(b, 2 * h, { gh:[Q], mid:cm2(A) }) : T(b, h, { gh:[Q], hl:"?" }), fin:() => T(b, 2 * h, { gh:[Q], mid:cm2(A) }), w:[LINE(EL(ARq("t", b, 2 * h)), { gate:"hi", ans:true })] });
    add("ba", "Or with the same height", `Now it is ${cm(h)} high, and its area is still ${cm2(A)}.`, { dur:900, st0:T(b, h, { gh:[Q], sl:["?"] }), ask:ms(1500, askD(`A triangle has the same height, ${cm(h)}, and the same area, ${cm2(A)}. How long is its base?`, [Y(cm(2 * b), `half of ${N(2 * b)} × ${N(h)} is ${N(A)}.`), [cm(b), `Half of ${N(b)} × ${N(h)} is only ${N(A / 2)}.`], [cm(4 * b), `Half of ${N(4 * b)} × ${N(h)} is ${N(2 * A)}.`]])), stV:v => v === "a" ? T(2 * b, h, { gh:[Q], mid:cm2(A) }) : T(b, h, { gh:[Q], sl:["?"] }), fin:() => T(2 * b, h, { gh:[Q], mid:cm2(A) }), w:[LINE(EL(ARq("t", 2 * b, h)), { gate:"ba", ans:true })] });
    if(set.what) add("wy", "Does it always work?", "Try it with other numbers.", { ask:askD("A triangle and a parallelogram have the same area and the same base. What is always true?", [Y("The triangle is twice as high", "a triangle is half of its base × its height, so it needs twice the height."), ["The triangle is half as high", "Then its area would be a quarter of the other one."], ["They are the same height", "Then the triangle would have half of the area."]]), w:[SENT("Same base and same area: the triangle is twice as high.", { gate:"wy" })] });
    if(set.tem) temS(add, "A student says the triangle has to be half as high, because its rule has a half in it. What would you say?", [Y("It has to be twice as high, to make up for the half", `half of ${N(b)} × ${N(2 * h)} is ${N(A)}.`), ["That is right", `Work it out: half of ${N(b)} × ${N(h / 2)} is only ${N(A / 4)}.`], ["It should be the same height", `Half of ${N(b)} × ${N(h)} is ${N(A / 2)}.`]]);
    live(add, TIP[3]);
  }

  /* ---------------- tab 4, Sweet: a length you don’t need ---------------- */
  function stepsNd(add, q, R, set){
    const { t, b, h, x } = q, { P, A, sl } = R, nm = nmSh(t), F = o => BH(P, Object.assign({ b:null, sl:t === "t" ? [cm(b), null, cm(sl)] : [cm(b), null, null, cm(sl)], xl:[hLn(P, 0, cm(h), "#475569")] }, o || {})), Hh = o => BH(P, Object.assign({ h:1, hl:cm(h), sl:t === "t" ? [cm(b), null, cm(sl)] : [cm(b), null, null, cm(sl)] }, o || {})), E = 2 * (b + sl);
    add("wh", "Which two lengths?", "There are three lengths, and you only need two.", { dur:700, st0:F(), ask:ms(900, askD(`Which two lengths do you need for the area of the ${nm}?`, [Y(`${cm(b)} and ${cm(h)}`, "they meet at a right angle: the base, and its height."), [`${cm(b)} and ${cm(sl)}`, `The ${cm(sl)} side leans. It isn’t how high the ${nm} is.`], [`${cm(h)} and ${cm(sl)}`, "They don’t meet at a right angle."]])), stV:v => v === "a" ? Hh() : F(), fin:() => Hh(), w:[LINE(`Base ${cm(b)}, height ${cm(h)}`, { gate:"wh" })] });
    add("ar", "Now the area", t === "t" ? "Half of the base × the height." : "Base × height.", { st0:Hh(), ask:askD(`What is the area of the ${nm}?`, t === "t" ? [Y(cm2(A), `half of ${N(b)} × ${N(h)}.`), [cm2(b * h), `That is ${N(b)} × ${N(h)}. The triangle is half of that.`], [cm2(b * sl / 2), `That uses the ${cm(sl)} side, and it leans.`]] : [Y(cm2(A), `${N(b)} × ${N(h)}.`), [cm2(b * sl), `That uses the ${cm(sl)} side, and it leans.`], [cm2(A / 2), "That would be a triangle."]]), stV:v => Hh({ mid:v === "a" ? cm2(A) : null }), fin:() => Hh({ mid:cm2(A) }), w:[LINE(EL(ARq(t, b, h)), { gate:"ar", ans:true })] });
    add("ex", `What is the ${cm(sl)} for?`, "It is a real length. You just didn’t need it for the area.", { st0:Hh({ mid:cm2(A) }), ask:askD(`When would you need the ${cm(sl)} side?`, [Y(`To find how far it is round the ${nm}`, t === "p" ? `its perimeter is ${N(b)} + ${N(sl)} + ${N(b)} + ${N(sl)} = ${cm(E)}.` : "the edge goes along that side."), ["To find the area more exactly", `${BHs(t, b, h)} is exact already.`], ["Never. It is a mistake", "It is a real length of the shape. It is for a different question."]]), w:t === "p" ? [LINE(EL(`${N(b)} + ${N(sl)} + ${N(b)} + ${N(sl)} = ${cm(E)}`), { gate:"ex" })] : [] });
    if(set.what) add("sp", "How can you spot them?", "Next time, there might be more than one extra length.", { ask:askD("How can you spot the two lengths that you need?", [Y("Look for a right angle", "the base and its height always meet at one."), ["Choose the two biggest numbers", `Here that is ${cm(Math.max(b, sl))} and ${cm(sl === Math.max(b, sl) ? b : Math.max(sl, h))}, and that doesn’t work.`], ["Choose the two sides", "The sides are for the distance round it."]]) });
    if(set.tem) temS(add, `A student multiplies all three lengths. What would you say?`, [Y("An area only needs two: the base and its height", "it is how long, and how high."), ["That is right, because they are all there", "You can be given more than you need."], ["Add them instead", "That doesn’t count squares."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Mild: a right-angled triangle, turned ---------------- */
  function stepsNr(add, q, R, set){
    const [c, a, b] = q.s, { P, A, h } = R, r2 = rtP(P, 1), r0 = q.r, F = o => BH(P, Object.assign({ b:null, rot:r0, fit:[r0, r2, 0], sl:[cm(c), cm(a), cm(b)], ra:[2] }, o || {})), T = o => F(Object.assign({ rot:r2, b:1, h:1, hs:2 }, o || {})), k = hsh(q.s.join() + "k") % 2, H0 = o => F(Object.assign({ rot:0, b:0, h:1, hl:"?" }, o || {}));
    add("wh", "Which two lengths?", "You know all three sides, and you only need two of them.", { dur:700, st0:F(), ask:ms(1500, askD("Which two sides are a base and its height?", [Y(`${cm(a)} and ${cm(b)}`, "they meet at the right angle."), [`${cm(c)} and ${cm(a)}`, "They don’t meet at a right angle."], [`${cm(c)} and ${cm(b)}`, "They don’t meet at a right angle."]])), stV:v => v === "a" ? T() : F(), fin:() => T(), w:[LINE(`Base ${cm(a)}, height ${cm(b)}`, { gate:"wh" })] });
    add("ar", "Now the area", "Half of the base × the height.", { st0:T(), ask:askD("What is the area of the triangle?", [Y(cm2(A), `half of ${N(a)} × ${N(b)}.`), [cm2(a * b), `That is ${N(a)} × ${N(b)}. The triangle is half of that.`], [cm2(c * a / 2), `That uses the ${cm(c)} side. It doesn’t meet the ${cm(a)} side at a right angle.`]]), stV:v => T({ mid:v === "a" ? cm2(A) : null }), fin:() => T({ mid:cm2(A) }), w:[LINE(EL(ARq("t", a, b)), { gate:"ar", ans:true })] });
    if(set.what){ add("sw", "Swap them", "Turn the page, so that the other one is at the bottom.", { dur:1400, st0:F({ rot:rtP(P, 2), fit:[r0, r2, 0], b:2, h:1, hs:1, mid:cm2(A) }), ask:askD(`Now ${cm(b)} is the base, and ${cm(a)} is the height. Does the area change?`, [Y("No", `half of ${N(b)} × ${N(a)} is the same as half of ${N(a)} × ${N(b)}.`), ["Yes, because the triangle is taller now", "It is taller, but its base is shorter."], ["Yes, because the base is different", "The base is different, and so is the height. The triangle is the same."]]) });
      add("lo", "What about the longest side?", `The base is ${cm(c)} now.`, { dur:1400, st0:H0(), ask:ms(1300, askD(`Can the ${cm(c)} side be the base as well?`, [Y("Yes, but its height isn’t one of the sides", `it is inside, and it is ${exN(h) ? "" : "about "}${cm(h)}. Half of ${N(c)} × ${N(h)} is ${exN(h) ? "" : "about "}${N(A)} too.`), ["No, because it leans", "Turn the page, and it is at the bottom."], [`Yes, and its height is ${cm(a)}`, `The ${cm(a)} side doesn’t meet it at a right angle.`]])), stV:v => H0(v === "a" ? { hl:cm(h), sq:sqF(P, 0) } : {}), fin:() => H0({ hl:cm(h), sq:sqF(P, 0) }), w:[LINE(EL(ARq("t", c, h)), { gate:"lo" })] }); }
    if(set.tem) temS(add, `A student says the base is ${cm(c)}, because it is the longest side. What would you say?`, [Y("It can be, but then you need the height that goes with it", `the other two sides are easier, because they meet at a right angle.`), ["That is right, and the height is the next longest side", "Do they meet at a right angle?"], ["The longest side can’t be the base", "Any side can be the base."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Mild: a parallelogram, turned ---------------- */
  function stepsNt(add, q, R, set){
    const { p, q:s, hp, r:r0 } = q, { P, A, hq, r1 } = R, sl = [cm(p), cm(s)], F = o => BH(P, Object.assign({ b:null, rot:r0, fit:[r0, 0, r1], sl, xl:[hLn(P, 0, cm(hp), "#475569")] }, o || {})), T = o => BH(P, Object.assign({ fit:[r0, 0, r1], sl, h:1, hl:cm(hp) }, o || {})), U = o => BH(P, Object.assign({ fit:[r0, 0, r1], sl, b:1, rot:r1 }, o || {}));
    add("wh", "Which two lengths?", "There are three lengths, and you only need two.", { dur:700, st0:F(), ask:ms(1400, askD("Which two lengths do you need for the area?", [Y(`${cm(p)} and ${cm(hp)}`, "they meet at a right angle: a base, and its height."), [`${cm(p)} and ${cm(s)}`, "Those are the two sides. They don’t meet at a right angle."], [`${cm(s)} and ${cm(hp)}`, `The ${cm(hp)} line meets the ${cm(p)} side at a right angle, not the ${cm(s)} side.`]])), stV:v => v === "a" ? T() : F(), fin:() => T(), w:[LINE(`Base ${cm(p)}, height ${cm(hp)}`, { gate:"wh" })] });
    add("ar", "Now the area", "Base × height.", { st0:T(), ask:askD("What is the area of the parallelogram?", [Y(cm2(A), `${N(p)} × ${N(hp)}.`), [cm2(p * s), `That is ${N(p)} × ${N(s)}, and those are the two sides.`], [cm2(s * hp), `The ${cm(hp)} height doesn’t go with the ${cm(s)} side.`]]), stV:v => T({ mid:v === "a" ? cm2(A) : null }), fin:() => T({ mid:cm2(A) }), w:[LINE(EL(ARq("p", p, hp)), { gate:"ar", ans:true })] });
    if(set.what) add("ot", `What if ${cm(s)} is the base?`, "Turn the page, so that it is at the bottom.", { dur:1400, st0:U(), ask:ms(1300, askD(`Can you use the ${cm(s)} side as the base?`, [Y("Yes, with a different height", `its height is ${cm(hq)}, and ${N(s)} × ${N(hq)} is ${N(A)} as well.`), [`Yes, with the same height, ${cm(hp)}`, `Then the area would be ${cm2(s * hp)}. The ${cm(hp)} height goes with the other side.`], ["No. There is only one base", "Any side can be the base."]])), stV:v => U(v === "a" ? { h:1, hl:cm(hq), sq:sqF(P, 1) } : {}), fin:() => U({ h:1, hl:cm(hq), sq:sqF(P, 1) }), w:[LINE(EL(ARq("p", s, hq)), { gate:"ot" })] });
    if(set.tem) temS(add, "A student says you can’t tell which one is the height, because the page has been turned. What would you say?", [Y("Look for the right angle", "it doesn’t move when you turn the page."), ["That is right", "Turn your head, or turn the page back."], ["It is always the shortest length", `Here it is. But for the ${cm(s)} side the height is ${cm(hq)}, and that is longer than ${cm(hp)}.`]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Medium: backwards ---------------- */
  function stepsBk(add, q, R, set){
    const { p, q:s, hp } = q, { P, A, hq, r1 } = R, sl = [cm(p), cm(s)], F = o => BH(P, Object.assign({ fit:[0, r1], sl, h:1, hl:cm(hp) }, o || {})), T = o => BH(P, Object.assign({ fit:[0, r1], sl, b:1, rot:r1, h:1, hl:"?" }, o || {})), qE = eqW(hq);
    add("ar", "Start with the pair you know", `The ${cm(p)} side has a height of ${cm(hp)}.`, { dur:700, st0:F(), ask:askD("What is the area?", [Y(cm2(A), `${N(p)} × ${N(hp)}.`), [cm2(p * s), `That is ${N(p)} × ${N(s)}, and those are the two sides.`], [cm2(s * hp), `The ${cm(hp)} height goes with the ${cm(p)} side.`]]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(ARq("p", p, hp)), { gate:"ar" })] });
    if(set.what) add("mo", "Longer, or shorter?", `The ${cm(s)} side is shorter than the ${cm(p)} side.`, { dur:1400, st0:T({ mid:cm2(A) }), ask:askD(`Now the ${cm(s)} side is the base. Will its height be more or less than ${cm(hp)}?`, [Y("More", "the base is shorter, so it needs a longer height to make the same area."), ["Less, because this side is shorter", "Then the area would be smaller. It is the same shape."], ["The same", `Then the area would be only ${cm2(s * hp)}.`]]) });
    add("hq", "Same area, other base", `${N(p)} × ${N(hp)} and ${N(s)} × ? make the same area.`, { dur:1400, st0:T({ mid:cm2(A) }), ask:ms(1600, askD(`${EL(`${N(p)} × ${N(hp)} = ${N(s)} × ?`)}. How long is the other height?`, [Y(cm(hq), `${N(s)} × ${N(hq)} ${qE} ${N(A)}.`), [cm(hp), `${N(s)} × ${N(hp)} is only ${N(s * hp)}. It has to make ${N(A)}.`], [cm(hp + (p - s)), `That adds the difference. ${N(s)} × ${N(hp + p - s)} is ${N(s * (hp + p - s))}, not ${N(A)}.`]])), stV:v => v === "a" ? T({ h:1, hl:cm(hq), sq:sqF(P, 1), mid:cm2(A) }) : T({ mid:cm2(A) }), fin:() => T({ h:1, hl:cm(hq), sq:sqF(P, 1), mid:cm2(A) }), w:[LINE(EL(`${N(s)} × ? = ${N(A)}`)), LINE(EL(`${N(A)} ÷ ${N(s)} ${qE} ${cm(hq)}`), { gate:"hq", ans:true })] });
    if(set.what) add("wy", "Why does it work?", "You didn’t need a new formula.", { st0:T({ h:1, hl:cm(hq), mid:cm2(A) }), ask:askD(`Why does ${N(p)} × ${N(hp)} have to equal ${N(s)} × ${N(hq)}?`, [Y("They are both the area of the same shape", "it has two bases, and only one area."), ["The numbers happen to work out", "They always do. Try your own."], ["The two sides are the same length", `One is ${cm(p)}, and the other is ${cm(s)}.`]]), w:[SENT("One shape has one area, whichever side is the base.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says the other height is ${cm(hp)} as well, because it is the same parallelogram. What would you say?`, [Y("The area is the same, but the height goes with the base", "change the base, and the height changes too."), ["That is right", `Then the area would be ${cm2(p * hp)} one way, and ${cm2(s * hp)} the other way.`], [`The other height is ${cm(p)}`, `${cm(p)} is a side, and it leans.`]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: backwards, with a triangle ---------------- */
  function stepsBt(add, q, R, set){
    const { a, b, ha } = q, { P, A, hb, r1 } = R, sl = [cm(a), cm(b)], F = o => BH(P, Object.assign({ fit:[0, r1], sl, h:1, hl:cm(ha) }, o || {})), T = o => BH(P, Object.assign({ fit:[0, r1], sl, b:1, rot:r1, h:1, hl:"?" }, o || {})), D = a * ha;
    add("ar", "Start with the pair you know", `The ${cm(a)} side has a height of ${cm(ha)}.`, { dur:700, st0:F(), ask:askD("What is the area?", [Y(cm2(A), `half of ${N(a)} × ${N(ha)}.`), [cm2(D), `That is ${N(a)} × ${N(ha)}. The triangle is half of that.`], [cm2(a * b / 2), `That uses the ${cm(b)} side, and it leans.`]]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(ARq("t", a, ha)), { gate:"ar" })] });
    add("hb", "Same area, other base", `Now the ${cm(b)} side is the base.`, { dur:1400, st0:T({ mid:cm2(A) }), ask:ms(1600, askD(`${EL(`½ × ${N(b)} × ? = ${N(A)}`)}. How long is the other height?`, [Y(cm(hb), `half of ${N(b)} × ${N(hb)} is ${N(A)}.`), [cm(hb / 2), `Half of ${N(b)} × ${N(hb / 2)} is only ${N(A / 2)}. Remember the half.`], [cm(ha), `That one goes with the ${cm(a)} side.`]])), stV:v => v === "a" ? T({ h:1, hl:cm(hb), sq:sqF(P, 1), mid:cm2(A) }) : T({ mid:cm2(A) }), fin:() => T({ h:1, hl:cm(hb), sq:sqF(P, 1), mid:cm2(A) }), w:[LINE(EL(`½ × ${N(b)} × ? = ${N(A)}`)), LINE(`Other height: ${cm(hb)}`, { gate:"hb", ans:true })] });
    if(set.what) add("hf", "Do you need the half?", `${`½ × ${N(a)} × ${N(ha)} = ½ × ${N(b)} × ?`}`, { st0:T({ h:1, hl:cm(hb), mid:cm2(A) }), ask:askD("Could you find the other height without the ½?", [Y(`Yes. ${EL(`${N(a)} × ${N(ha)} = ${N(b)} × ?`)}`, `if the halves are the same, the wholes are the same. ${N(D)} ÷ ${N(b)} = ${N(hb)}.`), ["No. A triangle always needs the half", "It does for its area. Here both sides are halved, so the wholes are equal as well."], [`Yes. ${EL(`${N(a)} + ${N(ha)} = ${N(b)} + ?`)}`, "The base and the height are multiplied, not added."]]), w:[LINE(EL(`${N(a)} × ${N(ha)} = ${N(b)} × ${N(hb)}`), { gate:"hf" })] });
    if(set.what) add("ck", "Does it make sense?", `${cm(b)} is shorter than ${cm(a)}.`, { ask:askD(`The base is shorter, and its height is ${cm(hb)}, not ${cm(ha)}. Does that make sense?`, [Y("Yes. A shorter base needs a longer height", "the area has to stay the same."), ["No. A shorter base should have a shorter height", "Then the area would be smaller, and it is the same triangle."], ["No. A triangle has only one height", "It has three: one for each side."]]) });
    if(set.tem) temS(add, "A student says you have to know the third side too. What would you say?", [Y("You don’t need it", "one base and its height give the area, and that is enough to work back."), ["That is right", "You found the other height without it."], ["You need all three angles", "You found the other height without any angles."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: a path across a lawn ---------------- */
  function stepsPa(add, q, R, set){
    const { W, off, al } = q, { e, P, A, w, r1 } = R, m1 = Math.max(.6, W * .13), LW = [[-m1, 0], [al + off + m1, 0], [al + off + m1, W], [-m1, W]], F = o => BH(P, Object.assign({ fc:"path", lawn:LW, inc:LW, fit:[0, r1], sl:[cm(al), cm(e)], wl:cm(12.5) }, o || {})), a1 = F({ h:1, hl:cm(W) }), T = o => F(Object.assign({ b:1, rot:r1, h:1, hl:"?" }, o || {}));
    add("wh", "Which two lengths?", `The lawn is ${cm(W)} wide. The path cuts across it.`, { dur:700, st0:F({ b:null, xl:[hLn(P, 0, cm(W), "#475569")] }), ask:ms(1000, askD("Which two lengths give the area of the path?", [Y(`${cm(al)} and ${cm(W)}`, "the part along the edge of the lawn is a base, and the width of the lawn is its height."), [`${cm(al)} and ${cm(e)}`, "Those are the two sides of the path. They don’t meet at a right angle."], [`${cm(e)} and ${cm(W)}`, `The width of the lawn doesn’t meet the ${cm(e)} side at a right angle.`]])), stV:v => v === "a" ? a1 : F({ b:null, xl:[hLn(P, 0, cm(W), "#475569")] }), fin:() => a1, w:[LINE(`Base ${cm(al)}, height ${cm(W)}`, { gate:"wh" })] });
    add("ar", "The area of the path", "It is a parallelogram.", { st0:a1, ask:askD("What is the area of the path?", [Y(cm2(A), `${N(al)} × ${N(W)}.`), [cm2(al * e), `That is ${N(al)} × ${N(e)}, and those are its two sides.`], [cm2(A / 2), "That would be a triangle."]]), stV:v => F({ h:1, hl:cm(W), tx:[v === "a" ? [ARq("p", al, W), "g"] : ""] }), fin:() => F({ h:1, hl:cm(W), tx:[[ARq("p", al, W), "g"]] }), w:[LINE(EL(ARq("p", al, W)), { gate:"ar", ans:true })] });
    add("wi", "How wide is the path?", "Measure straight across it, the way you would walk over it.", { dur:1500, st0:T(), ask:ms(1500, askD(`The path is ${cm(e)} along each edge. ${EL(`${N(e)} × ? = ${N(A)}`)}. How wide is it, straight across?`, [Y(cm(w), `${N(A)} ÷ ${N(e)}.`), [cm(al), `${cm(al)} is along the edge of the lawn. That cuts across the path on a slant.`], [cm(W), "That is the width of the lawn."]])), stV:v => v === "a" ? T({ hl:cm(w), sq:sqF(P, 1), tx:[[`${N(e)} × ${N(w)} = ${cm2(A)}`, "g"]] }) : T(), fin:() => T({ hl:cm(w), sq:sqF(P, 1), tx:[[`${N(e)} × ${N(w)} = ${cm2(A)}`, "g"]] }), w:[LINE(EL(`${N(A)} ÷ ${N(e)} = ${cm(w)}`), { gate:"wi", ans:true })] });
    if(set.what) add("st", "What if it went straight across?", `A path that is ${cm(al)} wide, and goes straight across the lawn.`, { dur:1400, st0:F({ P:parB(al, W, 0).map(p => [p[0] + off / 2, p[1]]), gh:[P], sl:[cm(al)], h:1, hl:cm(W) }), ask:askD("Would a straight path need more paving, less, or the same?", [Y("The same", `it is ${cm(al)} along the edge and ${cm(W)} across, like the first one.`), ["Less, because it is shorter", "It is shorter, but it is wider: they have the same base and the same height."], ["More, because it is wider", "It is wider, but it is shorter: they have the same base and the same height."]]), w:[SENT("Same base and same height, so the same area.", { gate:"st" })] });
    if(set.tem) temS(add, `A student says a path that is ${cm(al)} along the edge of the lawn is ${cm(al)} wide. What would you say?`, [Y("Only if it goes straight across", "the more it slants, the narrower it is to walk on."), ["That is right", `Measure straight across it. It is ${cm(w)}.`], [`It is wider than ${cm(al)}`, `Straight across is the shortest way, so it is less than ${cm(al)}.`]]);
    live(add, TIP[4]);
  }
  const STEPS = { fr:stepsFr, pk:stepsPk, bo:stepsBo, st:stepsSt, ha:stepsHa, hl:stepsHl, an:stepsAn, ou:stepsOu, th:stepsTh, pr:stepsPr, tp:stepsTp, db:stepsDb, tb:stepsTb, nd:stepsNd, nr:stepsNr, nt:stepsNt, bk:stepsBk, bt:stepsBt, pa:stepsPa };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>"), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; UL_ = q.k === "pa" ? "m" : "cm"; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.st0 ? f0(s.st0) : BH(triB(8, 5, 3)); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  /* one picture on its way to the next. Two of different kinds fade; between two steps the stage does the fading */
  function shS(sp, b, A, B, t){ const D = Z => Z.m === "le" ? leS : bhS; if(A.m === B.m) return D(B)(sp, b, A, B, t); if(G.e >= 1 && t < 1) D(A)(sp, b, A, A, 1, { o:1 - seg(t, 0, .45) }); D(B)(sp, b, B, B, 1, G.e >= 1 && t < 1 ? { o:seg(t, .5, 1) } : null); }
  function sceneRaw(k){
    G.bh = G.le = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); shS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; G.rc = { x0:b.x - 2, x1:b.x + b.w + 2, y0:b.y, y1:b.y + b.h }; if(G.e < 1){ shS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; shS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const B = preS(k);
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ shS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) shS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else shS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands ---------------- */
  const moved = () => { REST.clear(); topSig = ""; };
  const nearH = p => {
    if(!liveOn() || !isS(S.step, "live") || !atRest() || S.run && S.run.lm) return null; const H = G.handles.find(h => dist(p, [h.x, h.y]) < Math.max(26, G.u * 1.5)); if(H) return { w:H.k, dx:H.x - p[0], dy:H.y - p[1] };
    if(S.set.tab === 4 && G.bh){ const L = needLive(); if(L.ph < 1){ const D = L.it.map((z, j) => L.up.includes(j) ? 1e9 : dist(p, G.bh.M(itM(L, z)))), i = D.indexOf(Math.min(...D)); if(D[i] < Math.max(30, G.u * 2)) return { w:"un" + i, tap:1 }; } }
    if(S.set.tab === 2 && G.bh){ const L = needLive(), n = L.t === "t" ? 3 : 2, D = [...Array(n).keys()].map(i => { const s = bsP(L.P, i), a = G.bh.M(s.p), b = G.bh.M(s.q), l = dist(a, b) || 1, t = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l / l, 0, 1); return dist(p, [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }), i = D.indexOf(Math.min(...D)); if(D[i] < Math.max(18, G.u)) return { w:"sd" + i, tap:1 }; }
    return null;
  };
  function handDown(p){ const h = nearH(p); if(!h) return false; S.lm = null; if(h.tap){ if(h.w.slice(0, 2) === "un") onAct("un", h.w.slice(2)); else onAct("bs", h.w.slice(2)); return true; } S.drag = h; return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(), w = S.drag.w, x = p[0] + S.drag.dx, y = p[1] + S.drag.dy;
    if(w === "lgfr" && G.le && G.le.fr){ const z = G.le.fr, a = clamp(Math.atan2(z.y0 - y, Math.max(.001, x - z.x0)), 0, Math.PI / 2); L.hf = clamp(Math.round(L.s * Math.sin(a) * 2) / 2, 0, L.s); moved(); }
    if(w === "lgst" && G.le && G.le.st){ const z = G.le.st; L.ds = clamp(Math.round((x - z.x0) / z.S * 2) / 2, 0, L.dm); moved(); }
    if(!G.bh) return; const q = G.bh.inv([x, y]).map(Math.round);
    if(w === "bdv0" || w === "bdv1" || w === "bdv2" || w === "bdv3"){ const i = +w[3]; setC(L, i, [clamp(q[0], 0, 12), clamp(q[1], 0, 8)]); moved(); }
    if(w === "bdt"){ top3(L, q[0], q[1]); moved(); } if(w === "bdb"){ const b = clamp(q[0], 1, 10); if(b !== L.b){ L.b = b; L.tr = []; if(L.t === "p") L.x = clamp(L.x, -3, 11 - b); note3(L); moved(); } }
  }
  function handUp(){} function handOver(p){ const h = nearH(p); return h ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, by = (a, b) => `${cm(a)} by ${cm(b)}`;
  function qLine(q, R){
    switch(q.k){
      case "bo": return `A frame and a stack of paper, both ${by(q.w, q.s)}. ${sQ("What changes when they lean?")}`; case "fr": return `A frame is ${by(q.w, q.s)}. ${sQ("What happens to its area when you push it over?")}`; case "pk": return `The front of a stack of paper is ${by(q.w, q.h)}. ${sQ("What happens to its area when it slides?")}`;
      case "st": return `A leaning shape. ${sQ("What was it before it leaned?")}`; case "ha": return `A frame is ${by(q.w, q.s)}. ${sQ("How far do you push it to halve its area?")}`;
      case "hl": return `A ${nmSh(q.t)}, and three lines. ${sQ("Which one is the height for the blue base?")}`; case "an": return `A parallelogram has sides of ${cm(q.p)} and ${cm(q.q)}. ${sQ("Which height goes with which side?")}`; case "ou": return `A ${nmSh(q.t)} that leans a long way. ${sQ("Where is its height?")}`; case "th": return `A triangle has sides of ${cm(q.s[0])}, ${cm(q.s[1])} and ${cm(q.s[2])}. ${sQ("What if you use each side as the base?")}`;
      case "pr": return `A shape has an area of ${cm2(q.A)}. ${sQ("What could it look like?")}`; case "tp": return `A triangle has a base of ${cm(q.b)} and an area of ${cm2(R.A)}. ${sQ("Where can its top corner go?")}`; case "db": return `A ${nmSh(q.t)} has a base of ${cm(q.b)} and a height of ${cm(q.h)}. ${sQ("What if you double them?")}`; case "tb": return `A parallelogram has a base of ${cm(q.b)} and a height of ${cm(q.h)}. ${sQ("Which triangles have the same area?")}`;
      case "nd": case "nr": case "nt": return `A ${q.k === "nr" ? "triangle" : q.k === "nt" ? "parallelogram" : nmSh(q.t)} with three lengths. ${sQ("Which two do you need for its area?")}`; case "bk": return `A parallelogram has sides of ${cm(q.p)} and ${cm(q.q)}. The height for the ${cm(q.p)} side is ${cm(q.hp)}. ${sQ("What is the other height?")}`; case "bt": return `A triangle has sides of ${cm(q.a)} and ${cm(q.b)}. The height for the ${cm(q.a)} side is ${cm(q.ha)}. ${sQ(`What is the height for the ${cm(q.b)} side?`)}`; case "pa": return `A path cuts across a lawn that is ${cm(q.W)} wide. ${sQ("How wide is the path?")}`;
    } return "";
  }
  const CT = { bo:["Push one, slide the other", "What stays the same?"], fr:["Push it over", "What stays the same, and what changes?"], pk:["Slide it over", "What stays the same, and what changes?"], st:["What was it before?", "Two different things can make this shape."], ha:["Half of the area", "Think about how high it is."], hl:["Three lines", "Look at where each one meets the base."], an:["Two sides, two heights", "Look for the right angles."], ou:["Slide the set square", "How far along the base does it go?"], th:["Every side has a turn", "It is the same triangle each time."], pr:["More than one answer", "Think about the base and the height."], tp:["Move the top corner", "The area has to stay the same."], db:["Double it", "Say what you think first."], tb:["A triangle and a parallelogram", "Remember the half."], nd:["Three lengths", "You don’t need all of them."], nr:["Three lengths", "Look for the right angle."], nt:["Three lengths", "Look for the right angle."], bk:["Work backwards", "One shape has one area."], bt:["Work backwards", "One triangle has one area."], pa:["A path across a lawn", "What shape is the path?"] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); }      // a longer or shorter line changes the room for the board

  /* =====================================================================
     EXPLORE
     1 { w, s, hf, ds } the frame is hf high, the stack has slid ds · 2 { t, P, b, up } corners on a grid, base b, up: turned so that it is at the bottom · 3 { t, b, x, h, A, tr } the top corner, the area to look for, and the places found · 4 the game: { t, P, r, it, up, pk, ph, tm }
     ===================================================================== */
  const inCm = f => { const u = UL_; UL_ = "cm"; try { return f(); } finally { UL_ = u; } };
  const about = v => `${exN(v) ? "" : "≈ "}${N(+v.toFixed(1))}`, aCm = v => { const z = +v.toFixed(1); return `${near(z, v) ? "" : "≈ "}${N(z)}\u00a0cm`; };
  const AL3 = [6, 8, 10, 12, 15, 16, 18, 20, 24];
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab;
    if(t === 1){ const w = q.w || 10, s = q.s || q.q || q.h || 6; const s2 = Math.min(s, 12), w2 = Math.min(w, 12); return { w:w2, s:s2, hf:s2, ds:0, dm:Math.max(6, Math.min(12, Math.round(s2 * 1.4))), ch:null }; }
    if(t === 2) return q.k === "an" || q.t === "p" ? { t:"p", P:[[1, 1], [8, 1], [11, 5], [4, 5]], b:0, up:0, ch:null } : { t:"t", P:[[1, 1], [9, 1], [4, 7]], b:0, up:0, ch:null };
    if(t === 3){ const A = R.A && AL3.includes(R.A) ? R.A : 12, L = { t:q.k === "pr" || q.t === "p" ? "p" : "t", b:q.b >= 1 && q.b <= 10 && isInt(q.b) ? q.b : 6, x:2, h:3, A, tr:[], ch:null }; if(L.t === "p") L.x = clamp(2, -3, 11 - L.b); note3(L); return L; }
    return newGame({ g:0 });
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, inCm(firstLive)); return S.live; }
  /* tab 2: move a corner, and keep it a shape */
  function setC(L, i, c){ const P = L.P.map(p => p.slice()); if(L.t === "t") P[i] = c; else { if(i === 0){ const d = [c[0] - P[0][0], c[1] - P[0][1]]; P[0] = c; P[1] = [P[1][0], P[1][1]]; P[2] = [P[1][0] + P[3][0] - c[0], P[1][1] + P[3][1] - c[1]]; } else if(i === 1) { P[1] = c; P[2] = [P[3][0] + c[0] - P[0][0], P[3][1] + c[1] - P[0][1]]; } else if(i === 3){ P[3] = c; P[2] = [P[1][0] + c[0] - P[0][0], P[1][1] + c[1] - P[0][1]]; } } let s = 0; P.forEach((p, j) => { const z = P[(j + 1) % P.length]; s += p[0] * z[1] - z[0] * p[1]; }); if(s / 2 < (L.t === "t" ? 2 : 4) - 1e-9 || P.some(p => p[0] < 0 || p[0] > 12 || p[1] < 0 || p[1] > 8)) return; L.P = P; }
  /* tab 3: the top corner. It can be under the base, but not on it */
  function top3(L, x, h){ h = clamp(h, -6, 6); if(h === 0) h = L.h > 0 ? 1 : -1; L.x = clamp(x, -3, L.t === "p" ? 11 - L.b : 11); L.h = h; note3(L); }
  const ar3 = L => ARv(L.t, L.b, Math.abs(L.h)), note3 = L => { if(near(ar3(L), L.A) && !L.tr.some(z => z[0] === L.x && z[1] === L.h)) L.tr.push([L.x, L.h]); };
  const P3 = L => L.t === "t" ? [[0, 0], [L.b, 0], [L.x, L.h]] : [[0, 0], [L.b, 0], [L.b + L.x, L.h], [L.x, L.h]];
  /* the game: a shape with every length covered. The base and its height are the two that you need */
  const SC = { p:0, t:0 }, GS = [["t", 12, 10, 10], ["p", 15, 10, 8], ["t", 25, 20, 15], ["p", 12, 9, 6], ["t", 16, 10, 10], ["p", 12, 10, 8], ["t", 10, 8, 6], ["p", 20, 15, 12], ["t", 18, 15, 15], ["p", 16, 12, 9], ["t", 15, 12, 9], ["p", 15, 12, 8], ["t", 24, 15, 15]];
  function newGame(L){ let i = rnd(0, GS.length - 1); const seen = L.seen || []; const F = GS.map((_, j) => j).filter(j => !seen.includes(j)); if(F.length) i = pick(F); L.seen = F.length > 1 ? seen.concat([i]) : [i]; const z = GS[i]; L.t = z[0]; L.P = z[0] === "t" ? triS3(z.slice(1)) : parS(z[1], z[2], z[3]); L.r = pick([0, 90, -60, 150, 200, 40]); const rt = z[0] === "t" && near(z[1] * z[1], z[2] * z[2] + z[3] * z[3]); L.rt = rt;
    const it = z[0] === "t" ? rt ? [["s", 0], ["s", 1], ["s", 2], ["h", 0]] : [["s", 0], ["s", 1], ["s", 2], ["h", 0], ["h", 1]] : [["s", 0], ["s", 1], ["h", 0], ["h", 1]]; L.it = shuffle(it.slice()); L.up = []; L.pk = []; L.ph = 0; L.g = (L.g || 0) + 1; L.tm = L.tm ? L.tm === "p" ? "t" : "p" : "p"; L.ch = null; return L; }
  const itV = (L, z) => z[0] === "s" ? bsP(L.P, z[1]).L : hiP(L.P, z[1]), itM = (L, z) => { const s = bsP(L.P, z[1]); if(z[0] === "s") return [(s.p[0] + s.q[0]) / 2, (s.p[1] + s.q[1]) / 2]; const l = hLn(L.P, z[1], ""); return [(l.p[0] + l.q[0]) / 2, (l.p[1] + l.q[1]) / 2]; };
  /* do these two go together? gives the base, or null */
  const goes = (L, a, b) => { const x = L.it[a], y = L.it[b]; if(!x || !y) return null; if(x[0] !== y[0]) return x[1] === y[1] ? x[1] : null; if(x[0] === "s" && L.rt && x[1] !== 0 && y[1] !== 0) return x[1]; return null; };
  function liveSt(L){ return inCm(() => liveS0(L)); }
  function liveS0(L){
    const t = S.set.tab, wl = "≈ 12.5\u00a0cm";
    if(t === 1){ const e = 2 * (L.w + L.s), q1 = hyp(L.s, L.ds), e1 = 2 * (L.w + q1); return LE(L.w, { hd:1, fr:FRw(L.w, L.s, L.s, { a:fA(L.s, L.hf), sl:null, slw:0, e:rd(e), k:ins(L.w * L.hf), hl:cm(L.hf), we:`≈ ${N(99.9)} cm round` }), st:SK(L.w, L.s, L.dm, { d:L.ds, sl:null, slw:0, e:`${near(+e1.toFixed(1), e1) ? "" : "≈ "}${N(+e1.toFixed(1))} cm round`, k:ins(L.w * L.s), hl:cm(L.s), we:`≈ ${N(99.9)} cm round` }) }); }
    if(t === 2){ const n = L.t === "t" ? 3 : 2, P = L.P, r = L.up ? rtP(P, L.b) : 0, c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), wn = [[0, 0], [12, 8]], inc = L.up ? [[-6, -4], [6, -4], [6, 4], [-6, 4]].map(p => { const z = roP(p, -r); return [z[0] + c[0], z[1] + c[1]]; }) : wn; return BH(P, { b:L.b, h:1, rot:r, gr:1, inc, wl, sl:[0, 1, 2].map(i => i < n ? `~${"abc"[i]}~${i === L.b ? ` ${near(+bsP(P, i).L.toFixed(1), bsP(P, i).L) ? "=" : "≈"} ${N(+bsP(P, i).L.toFixed(1))}\u00a0cm` : ""}` : null), hl:aCm(hiP(P, L.b)), hd:L.up ? [] : (L.t === "t" ? [0, 1, 2] : [0, 1, 3]).map(i => ({ k:"v" + i, p:P[i] })), fit:[r] }); }
    if(t === 3){ const P = P3(L), A = ar3(L), ok = near(A, L.A); return BH(P, { b:0, h:1, gr:1, wl, inc:[[-3, -6], [11, 6]], sl:[cm(L.b)], hl:cm(Math.abs(L.h)), pt:L.tr.map(z => ({ p:z, st:"g", sm:1 })), hd:[{ k:"t", p:[L.x, L.h] }, { k:"b", p:[L.b, 0], c:HTC.base }], tx:[[ARq(L.t, L.b, Math.abs(L.h)), ok ? "g" : ""]] }); }
    const lb = (z, j) => `${"ABCDE"[j]}: ${L.up.includes(j) || L.ph > 1 ? cm(itV(L, z)) : "?"}`, sl = [null, null, null], xl = [null, null], B = L.ph > 1 ? goes(L, L.pk[0], L.pk[1]) : null, A = areaP(L.P); L.it.forEach((z, j) => { if(z[0] === "s") sl[z[1]] = lb(z, j); else if(!(B === z[1])) xl[z[1]] = hLn(L.P, z[1], lb(z, j), HTC.oth); });
    const hj = B == null ? -1 : L.it.findIndex(z => z[0] === "h" && z[1] === B); return BH(L.P, { b:B, h:B == null ? 0 : 1, hl:hj >= 0 ? lb(L.it[hj], hj) : null, hs:B != null && hj < 0 ? (B === 1 ? 2 : 1) : null, rot:L.r, fit:[L.r], wl:"A: 12.5\u00a0cm", sl, xl, ra:L.rt ? [2] : null, mid:B == null ? null : cm2(A) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return inCm(() => t === 1 ? `A frame and a stack, both ${by(L.w, L.s)}. ${sQ("Lean them. What changes?")}` : t === 2 ? `Any ${nmSh(L.t)}. ${sQ("What if another side is the base?")}` : t === 3 ? `An area of ${cm2(L.A)}. ${sQ("Where can the top corner go?")}` : `Enough? ${sQ("How few lengths do you need?")}`); }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  const NMT = { p:"Purple", t:"Teal" };
  function liveCard(){ return inCm(liveC0); }
  function liveC0(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const e = 2 * (L.w + L.s); h = `${stepr("hf", "Frame: height", cm(L.hf), L.hf <= 0, L.hf >= L.s)}${stepr("ds", "Stack: slide", cm(L.ds), L.ds <= 0, L.ds >= L.dm)}${vsay(L.hf >= L.s && !L.ds ? "Drag a pink dot to push the frame over, or to slide the stack." : `The frame is always ${cm(e)} round. The stack always has ${cm2(L.w * L.s)}.`)}`; }
    else if(t === 2){ const n = L.t === "t" ? 3 : 2, s = bsP(L.P, L.b), H = hiP(L.P, L.b), f = ftP(L.P, L.b), A = areaP(L.P), r1 = v => +v.toFixed(1), ex = near(r1(s.L), s.L) && near(r1(H), H), out = f < -1e-6 || f > s.L + 1e-6; h = `${seg2("sh", [["t", "Triangle"], ["p", "Parallelogram"]], L.t, "sgB sm3")}<div class="lab4">Base</div>${seg2("bs", [...Array(n).keys()].map(i => [i, `<i class="upR">${"abc"[i]}</i>`]), L.b)}${vsay(EL(`${L.t === "t" ? "½ × " : ""}${N(r1(s.L))} × ${N(r1(H))} ${ex ? "=" : "≈"} ${cm2(A)}`), "good")}${out ? vsay("The height is outside the shape.") : ""}<div class="ovBtns">${gchip("up", L.up ? "Turn it back" : "Turn the page", L.up)}</div>`; }
    else if(t === 3){ const A = ar3(L), ok = near(A, L.A), n = L.tr.length, i = AL3.indexOf(L.A); h = `${seg2("sh", [["t", "Triangle"], ["p", "Parallelogram"]], L.t, "sgB sm3")}${stepr("A", "Area", cm2(L.A), i <= 0, i >= AL3.length - 1)}${stepr("b", "Base", cm(L.b), L.b <= 1, L.b >= 10)}${vsay(ok ? `That makes ${cm2(L.A)}. ${n === 1 ? "1 place" : `${n} places`} so far.` : `This is ${cm2(A)}, not ${cm2(L.A)} yet.${n ? ` ${n === 1 ? "1 place" : `${n} places`} so far.` : ""}`, ok ? "good" : "")}`; }
    else {
      const nm = `<b class="t${L.tm.toUpperCase()}">${NMT[L.tm]}</b>`, LT = j => "ABCDE"[j]; h = `<div class="scr"><span class="tP">Purple <b>${SC.p}</b></span><span class="tT">Teal <b>${SC.t}</b></span></div>`;
      if(L.ph === 0) h += `${vsay(`${nm}: uncover as few lengths as you can. Stop when you have enough to find the area.`)}<div class="tkR">${L.it.map((z, j) => L.up.includes(j) ? `<button type="button" class="ovChip on" disabled>${LT(j)}: ${cm(itV(L, z))}</button>` : gchip("un", LT(j), 0, 0, j)).join("")}</div><div class="ovBtns">${gchip("en", "That’s enough", 1, L.up.length < 2)}</div>`;
      else if(L.ph === 1) h += `${vsay(`${nm}: which two go together? ${L.t === "t" ? "The half is done for you." : ""}`)}<div class="tkR">${L.up.slice().sort().map(j => gchip("pk", `${LT(j)}: ${cm(itV(L, L.it[j]))}`, L.pk.includes(j), 0, j)).join("")}</div><div class="ovBtns">${gchip("ck", "Check", 1, L.pk.length !== 2)}${L.up.length < L.it.length ? gchip("bk", "Uncover another", 0) : ""}</div>`;
      else { const a = L.pk[0], b = L.pk[1], B = goes(L, a, b), x = itV(L, L.it[a]), y = itV(L, L.it[b]), ps = ptsG(L), sb = L.it[a][0] === "s" ? [x, y] : [y, x]; h += `${B != null ? `${vsay(`${EL(ARq(L.t, sb[0], sb[1]))}<br>They meet at a right angle.`, "good")}${vsay(`${nm} used ${L.up.length} lengths: <b>${ps} ${ps === 1 ? "point" : "points"}</b>.`)}` : `${vsay(`${LT(a)} and ${LT(b)} don’t go together. ${L.it[a][0] === "s" && L.it[b][0] === "s" ? "They are two sides, and they don’t meet at a right angle." : L.it[a][0] === "h" && L.it[b][0] === "h" ? "They are two heights. You need a base." : `That height goes with side ${LT(L.it.findIndex(z => z[0] === "s" && z[1] === (L.it[a][0] === "h" ? L.it[a] : L.it[b])[1]))}.`}`)}${vsay("No points this time.")}`}<div class="ovBtns">${gchip("ng", `Next one: ${NMT[L.tm === "p" ? "t" : "p"]}`, 1)}${SC.p + SC.t ? gchip("z0", "Start the score again", 0) : ""}</div>`; }
      return h;
    }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  const ptsG = L => L.up.length <= 2 ? 3 : L.up.length === 3 ? 2 : 1;
  /* things to do. Every one can be met: the test plays them all */
  const outL = L => { const s = bsP(L.P, L.b), f = ftP(L.P, L.b); return f < -1e-6 || f > s.L + 1e-6; }, rtL = P => P.length === 3 && [0, 1, 2].some(i => { const a = P[(i + 1) % 3], b = P[(i + 2) % 3], p = P[i]; return (a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1]) === 0; }), isL = P => P.length === 3 && [0, 1, 2].some(i => near(bsP(P, i).L, bsP(P, (i + 1) % 3).L));
  const CH = {
    1:[L => ({ h:"Push the frame until it has <b>half of its area</b>.", chk:z => near(z.hf, z.s / 2) }), L => { const k = pick([.25, .75]); const v = L.s * k; return isInt(v * 2) ? { h:`Make the area of the frame <b>${cm2(L.w * v)}</b>.`, chk:z => near(z.hf, v) } : null; }, L => { const g = Math.ceil(2 * (L.w + hyp(L.s, L.dm * .7))); return { h:`Slide the stack until it is more than <b>${cm(g)}</b> round.`, chk:z => 2 * (z.w + hyp(z.s, z.ds)) > g }; }, () => ({ h:"Make the area of the frame <b>0</b>. How far is it round it then?", chk:z => z.hf === 0 })],
    2:[() => ({ h:"Find a base with its height <b>outside</b> the shape.", chk:outL }), () => ({ h:"Make a triangle where <b>two of the heights are sides</b>.", chk:L => rtL(L.P) }), () => ({ h:"Make a triangle with <b>two heights that are the same</b>.", chk:L => isL(L.P) }), () => ({ h:"Make a <b>parallelogram</b> with an area of <b>20\u00a0cm²</b>.", chk:L => L.t === "p" && near(areaP(L.P), 20) }), () => ({ h:"Make a <b>triangle</b> with an area of <b>12\u00a0cm²</b>, and use a base that isn’t level.", chk:L => L.t === "t" && near(areaP(L.P), 12) && Math.abs(bsP(L.P, L.b).d[1]) > 1e-9 })],
    3:[() => ({ h:"Find <b>4 places</b> for the top corner that make the same area.", chk:L => L.tr.length >= 4 }), L => { const b = pick([3, 4, 6, 8].filter(b => b !== L.b && isInt((L.t === "t" ? 2 : 1) * L.A / b) && (L.t === "t" ? 2 : 1) * L.A / b <= 6)); return b ? { h:`Make <b>${cm2(L.A)}</b> with a base of <b>${cm(b)}</b>.`, chk:z => z.b === b && near(ar3(z), z.A) } : null; }, () => ({ h:"Make the right area with the height <b>outside</b>.", chk:L => near(ar3(L), L.A) && (L.x < 0 || L.x > L.b) }), () => ({ h:"Make the right area with the top corner <b>under</b> the base.", chk:L => near(ar3(L), L.A) && L.h < 0 })], 4:[]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = inCm(() => pick(P)(L)); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700;
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "hf"){ L.hf = clamp(L.hf + +v * .5, 0, L.s); ms = 350; } else if(act === "ds"){ L.ds = clamp(L.ds + +v * .5, 0, L.dm); ms = 350; } }
    else if(t === 2){ if(act === "sh" && v !== L.t){ L.t = v; L.P = v === "t" ? [[1, 1], [9, 1], [4, 7]] : [[1, 1], [8, 1], [11, 5], [4, 5]]; L.b = 0; L.up = 0; } else if(act === "bs"){ L.b = +v; ms = L.up ? 1200 : 600; } else if(act === "up"){ L.up = L.up ? 0 : 1; ms = 1200; } }
    else if(t === 3){ if(act === "sh" && v !== L.t){ L.t = v; L.tr = []; L.x = clamp(L.x, -3, v === "p" ? 11 - L.b : 11); note3(L); } else if(act === "A"){ L.A = AL3[clamp(AL3.indexOf(L.A) + +v, 0, AL3.length - 1)]; L.tr = []; note3(L); } else if(act === "b"){ L.b = clamp(L.b + +v, 1, 10); L.tr = []; if(L.t === "p") L.x = clamp(L.x, -3, 11 - L.b); note3(L); ms = 400; } }
    else {
      if(act === "un" && L.ph === 0 && !L.up.includes(+v)) L.up.push(+v); else if(act === "en" && L.up.length >= 2){ L.ph = 1; L.pk = L.up.length === 2 ? L.up.slice() : []; } else if(act === "bk") { L.ph = 0; L.pk = []; } else if(act === "pk"){ const j = +v; L.pk = L.pk.includes(j) ? L.pk.filter(z => z !== j) : L.pk.concat([j]).slice(-2); } else if(act === "ck" && L.pk.length === 2 && L.ph === 1){ L.ph = 2; if(goes(L, L.pk[0], L.pk[1]) != null) SC[L.tm] += ptsG(L); } else if(act === "ng"){ newGame(L); ms = 1; } else if(act === "z0") SC.p = SC.t = 0;
    }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN: a triangle from three sides, or a parallelogram from two sides and a height
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AL3(){ return AL3; },
      get AR(){ return AR; },
      get ARq(){ return ARq; },
      get ARv(){ return ARv; },
      get BANK(){ return BANK; },
      get BH(){ return BH; },
      get BHs(){ return BHs; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EL(){ return EL; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRw(){ return FRw; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GS(){ return GS; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HTC(){ return HTC; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LE(){ return LE; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIX(){ return MIX; },
      get MKQ(){ return MKQ; },
      get MN(){ return MN; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NMT(){ return NMT; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get P3(){ return P3; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RT(){ return RT; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SK(){ return SK; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TIP(){ return TIP; },
      get TW(){ return TW; },
      get UL_(){ return UL_; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get aCm(){ return aCm; },
      get about(){ return about; },
      get absR(){ return absR; },
      get alP(){ return alP; },
      get an(){ return an; },
      get apP(){ return apP; },
      get ar3(){ return ar3; },
      get areaP(){ return areaP; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get bhBox(){ return bhBox; },
      get bhL(){ return bhL; },
      get bhPts(){ return bhPts; },
      get bhS(){ return bhS; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get bsP(){ return bsP; },
      get buildSteps(){ return buildSteps; },
      get by(){ return by; },
      get callS(){ return callS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cwP(){ return cwP; },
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
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get esc(){ return esc; },
      get exN(){ return exN; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fA(){ return fA; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get from(){ return from; },
      get ftP(){ return ftP; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gchip(){ return gchip; },
      get gd(){ return gd; },
      get glide(){ return glide; },
      get goes(){ return goes; },
      get grows(){ return grows; },
      get hLn(){ return hLn; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hiP(){ return hiP; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get hyp(){ return hyp; },
      get idAt(){ return idAt; },
      get inCm(){ return inCm; },
      get inp(){ return inp; },
      get ins(){ return ins; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isL(){ return isL; },
      get isS(){ return isS; },
      get itM(){ return itM; },
      get itV(){ return itV; },
      get jcp(){ return jcp; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leL(){ return leL; },
      get leR(){ return leR; },
      get leS(){ return leS; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveC0(){ return liveC0; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS0(){ return liveS0; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get mxH(){ return mxH; },
      get near(){ return near; },
      get nearH(){ return nearH; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get newGame(){ return newGame; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmSh(){ return nmSh; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get note3(){ return note3; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outL(){ return outL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get parB(){ return parB; },
      get parS(){ return parS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get ptL(){ return ptL; },
      get ptsG(){ return ptsG; },
      get putL(){ return putL; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get raS(){ return raS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rd(){ return rd; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get roP(){ return roP; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rtL(){ return rtL; },
      get rtP(){ return rtP; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setC(){ return setC; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shS(){ return shS; },
      get shT(){ return shT; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sq0(){ return sq0; },
      get sqD(){ return sqD; },
      get sqF(){ return sqF; },
      get sqP(){ return sqP; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsAn(){ return stepsAn; },
      get stepsBk(){ return stepsBk; },
      get stepsBo(){ return stepsBo; },
      get stepsBt(){ return stepsBt; },
      get stepsDb(){ return stepsDb; },
      get stepsFor(){ return stepsFor; },
      get stepsFr(){ return stepsFr; },
      get stepsHa(){ return stepsHa; },
      get stepsHl(){ return stepsHl; },
      get stepsNd(){ return stepsNd; },
      get stepsNr(){ return stepsNr; },
      get stepsNt(){ return stepsNt; },
      get stepsOu(){ return stepsOu; },
      get stepsPa(){ return stepsPa; },
      get stepsPk(){ return stepsPk; },
      get stepsPr(){ return stepsPr; },
      get stepsSt(){ return stepsSt; },
      get stepsTb(){ return stepsTb; },
      get stepsTh(){ return stepsTh; },
      get stepsTp(){ return stepsTp; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get top3(){ return top3; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topT(){ return topT; },
      get triAB(){ return triAB; },
      get triB(){ return triB; },
      get triS3(){ return triS3; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get up1(){ return up1; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const HBE = ENG.hb, WHE = ENG.wh, HFE = ENG.hf, UNE = ENG.un, HDE = ENG.hd, HME = ENG.hm;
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
  } catch(e){ if(window.__ARQ_DEBUG__) console.error(e); out = ""; }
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
const UNIT_RE = /\s*(?:km\/h|m\/s|m each (?:second|minute)|km an hour|metres? (?:per|each) (?:second|minute)|°\s*[CF]?|degrees?|%|mm²|cm²|km²|m²|(?:mm|cm|km|m)\^?2|square (?:kilo|centi|milli)?metres?|(?:kilo|centi|milli)?metres? squared|(?:kilo|centi|milli)metres?|hectares?|ha|cm|mm|km|kL|mL|kJ|MB|kg|m|L|g|s|h|c|V|volts?|metres?|centimetres?|kilometres?|litres?|grams?|units?|squares?|blocks?|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|nights?|pages?|times|cents?|dollars?)\.?$/i;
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
const VIEW = { hb:"How Big Is a Hectare?", wh:"Which Height Goes with It?", hf:"How Many Formulas Do You Need?", hd:"How Do You See It?", hm:"How Much of the Circle?" };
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
const bdHTML = (it, s) => { const d = isDone(s) ? " done" : ""; if(s.mode === "scale") return scHTML(it, s); if(s.mode === "sq") return sqHTML(it, s); if(s.mode === "dg") return dgHTML(it, s); if(s.mode === "cu") return cuHTML(it, s); return s.mode === "ord" ? `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>` : `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; };
function bindBd(it, s){
  if(s.mode === "scale") return bindSc(it, s); if(s.mode === "sq") return bindSq(it, s); if(s.mode === "dg") return bindDg(it, s); if(s.mode === "cu") return bindCu(it, s);
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
}
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }); if(s.mode === "scale") return markSc(it, s); if(s.mode === "sq") return markSq(it, s); if(s.mode === "dg") return markDg(it, s); if(s.mode === "cu") return markCu(it, s);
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
  if(s.chkF) return markChk(it, s);
  const R0 = s.rows, res = R0.map((r, i) => r.field ? markNum(r.field, s.vals[i]) : s.picks[i] == null ? { invalid:PARSE_MSG.cf } : { ok:s.picks[i] === r.ans, why:(r.whys || {})[s.picks[i]] || null });
  const noPick = R0.findIndex((r, i) => !r.field && s.picks[i] == null), noNum = R0.findIndex((r, i) => r.field && empty(s.vals[i]));
  if(noPick >= 0 || noNum >= 0) return { invalid:R0.length === 1 ? PARSE_MSG.empty : `Finish every line first: ${plainT(R0[noPick >= 0 && (noNum < 0 || noPick < noNum) ? noPick : noNum].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
  const ok = res.every(r => r.ok), wr = res.map((r, i) => !r.ok && !r.nudge ? i : -1).filter(i => i >= 0), nu = res.find(r => r.nudge); if(!wr.length && nu) return { nudge:nu.nudge };
  const said = s.also ? s.also(s.picks, wr) : "", why = said || wr.map(i => res[i].why).find(Boolean) || "", part = !ok && wr.length < R0.length && !why ? `${wr.length === 1 ? `Look again at “${plainT(R0[wr[0]].lab).replace(/[:?…]+$/, "")}”.` : ""} ` : "";
  return { ok, marks:res.map(r => !!(r.ok || r.nudge)), fix:ok ? null : `${why || part}${why ? " " : ""}${s.why()}` };
}

/* =====================================================================
   SHAPES WITH THEIR LENGTHS WRITTEN ON THEM, for a card and for paper.
   A shape is a list of corners in cm (or m), y up. Side i runs from corner
   i to corner i + 1. The scale is true, so nothing is ever “not to scale”.
     arQ(P) its area · sdQ(P, i) side i · htQ(P, i) the height for it ·
     apQ(P, i) the corner that height comes down from · ftQ(P, i) how far
     along the side its foot is · toQ(P, i) the turn that puts it at the bottom
     TRI(b, h, x) · PAR(b, h, x) · TR3([a, b, c]) · PRS(p, q, hp) · KIT(x, y, cy, cx) · TRZ(a, b, h, x)
     SHP(P, o)    the picture. o: W, H the most room (px) · rot the page turned · sd words for each side · base:i a side in blue ·
                  ht:[{ i, w, c, t, l, no }] heights: for side i, words, how far along the opposite side (parallelogram), a letter, no right angle, k0 how far along it the words go ·
                  ln:[{ p, q, w, c, d, ra, l }] other lines · dg:[words across, words up] the diagonals of a kite, pa:[left, right, down, up] their parts ·
                  mw the middle width of a trapezium · box the box round it, bw its words · gr a grid of centimetres · mid words inside · tk ticks for each side ·
                  pal parallel marks on these sides · fc its colour · paper in black (SHP.paper: always) · S pixels for 1 cm, so that it can be drawn at its true size
     Words find their own place: beside their line, off every other line.
   ===================================================================== */
const arQ = P => { let s = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }); return absI(s) / 2; };
const sdQ = (P, i) => { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, q, L, d, n:[-d[1], d[0]] }; };      // corners go anticlockwise, so n points into the shape
const alQ = (P, i, z) => { const s = sdQ(P, i); return (z[0] - s.p[0]) * s.d[0] + (z[1] - s.p[1]) * s.d[1]; }, upQ = (P, i, z) => { const s = sdQ(P, i); return (z[0] - s.p[0]) * s.n[0] + (z[1] - s.p[1]) * s.n[1]; };
const htQ = (P, i) => P.length === 3 ? 2 * arQ(P) / sdQ(P, i).L : upQ(P, i, P[(i + 2) % 4]);
const apQ = (P, i) => { if(P.length === 3) return (i + 2) % 3; const L = sdQ(P, i).L, c = [(i + 3) % 4, (i + 2) % 4], out = j => { const x = alQ(P, i, P[j]); return Math.max(0, -x, x - L); }; return out(c[0]) <= out(c[1]) + 1e-9 ? c[0] : c[1]; };
const ftQ = (P, i) => alQ(P, i, P[apQ(P, i)]), toQ = (P, i) => { const s = sdQ(P, i); return -Math.atan2(s.d[1], s.d[0]) * 180 / Math.PI; };
const pxQ = v => (Math.round(v * 10) / 10).toString();
const TRI = (b, h, x) => [[0, 0], [b, 0], [x, h]], PAR = (b, h, x) => [[0, 0], [b, 0], [b + x, h], [x, h]], TR3 = ([a, b, c]) => { const x = (a * a + c * c - b * b) / (2 * a); return [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, c * c - x * x))]]; }, PRS = (p, q, hp) => PAR(p, hp, Math.sqrt(Math.max(0, q * q - hp * hp)));
const KIT = (x, y, cy, cx) => [[cx == null ? x / 2 : cx, 0], [x, cy], [cx == null ? x / 2 : cx, y], [0, cy]], TRZ = (a, b, h, x) => [[0, 0], [b, 0], [x + a, h], [x, h]];
const roQ = (p, r) => { const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const SC_ = { fill:"#dcfce7", edge:"#14532d", base:"#1d4ed8", ht:"#c2410c", oth:"#475569", dg:"#6d28d9", da:"#1d4ed8", du:"#c2410c", box:"#64748b", ink:"#0f172a" };
const NLab = v => `${nLen(v)}\u00a0cm`, nLen = v => { const r = r6(v); return isInt(r6(r * 100)) ? String(r).replace("-", MINUS) : r.toFixed(1); };
/* how wide words are, near enough */
const wLab = (t, fs) => [...plainT(String(t))].reduce((a, c) => a + (/[0-9]/.test(c) ? .5 : /[.,:]/.test(c) ? .25 : /\s/.test(c) ? .25 : /[ilj]/.test(c) ? .28 : /[mwMW]/.test(c) ? .8 : .5), 0) * fs;
/* rot can be a list: the page is turned one of those ways, one where every length has a clear place if there is one */
function SHP(P, o){
  o = o || {}; if(SHP.paper) o = Object.assign({ fs:20 }, o, { paper:true }); if(Array.isArray(o.rot)){ let h = null, m = 1e9; for(const r of shuffle(o.rot)){ const s = SHP(P, Object.assign({}, o, { rot:r })); if(SHP.bad < m){ m = SHP.bad; h = s; } if(!m) break; } SHP.bad = m; return h; }
  const rot = o.rot || 0, fs = o.fs || 17, K = o.paper ? { fill:"#fff", edge:"#000", base:"#000", ht:"#000", oth:"#000", dg:"#000", da:"#000", du:"#000", box:"#000", ink:"#000" } : Object.assign({}, SC_, o.fc ? { fill:o.fc } : {}), R = p => roQ(p, rot), g1 = v => (Math.round(v * 10) / 10).toString();
  const seg = [], lab = [], RAB = [], pts = P.map(R); let ext = pts.slice();
  /* the heights: from the foot to the opposite side, with the base line made longer when the foot is off its end */
  const HT = (o.ht || []).map(z => { const s = sdQ(P, z.i), h = htQ(P, z.i); let x = ftQ(P, z.i); if(P.length === 4 && z.t != null){ const a = alQ(P, z.i, P[(z.i + 3) % 4]), b = alQ(P, z.i, P[(z.i + 2) % 4]); x = a + (b - a) * z.t; } const f = [s.p[0] + s.d[0] * x, s.p[1] + s.d[1] * x], t = [f[0] + s.n[0] * h, f[1] + s.n[1] * h], out = x < -1e-6 ? s.p : x > s.L + 1e-6 ? s.q : null; ext.push(R(f), R(t)); return Object.assign({}, z, { f, t, s, x, out }); });
  (o.ln || []).forEach(z => ext.push(R(z.p), R(z.q))); if(o.inc) ext = ext.concat(o.inc.map(R));
  const bb = o.box ? [[0, 0], [Math.max(...P.map(p => p[0])), 0], [Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))], [0, Math.max(...P.map(p => p[1]))]] : null;
  const X = ext.map(p => p[0]), Y = ext.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const any = (o.sd || []).some(Boolean) || (o.bw || []).some(Boolean), longest = Math.max(0, ...[].concat(o.sd || [], o.bw || [], rot || HT.some(z => z.out && z.w) ? (o.ht || []).map(z => z.w) : []).filter(Boolean).map(t => wLab(t, fs))), mx = o.mx != null ? o.mx : longest && (rot % 180 || (o.sd || []).some((w, i) => w && Math.abs(sdQ(P, i).d[1]) > .3) || o.bw || HT.some(z => z.out && z.w)) ? Math.min(80, longest + 14) : 16, my = o.my != null ? o.my : any ? fs * 1.55 + 4 : 14, S = o.S || Math.min(((o.W || 380) - 2 * mx) / Math.max(.01, x1 - x0), ((o.H || 250) - 2 * my) / Math.max(.01, y1 - y0)), M = p => { const q = R(p); return [mx + (q[0] - x0) * S, my + (y1 - q[1]) * S]; }, W = (x1 - x0) * S + 2 * mx, H = (y1 - y0) * S + 2 * my;
  const pg = (Q, f, st, sw, d) => `<polygon points="${Q.map(M).map(p => p.map(g1).join(",")).join(" ")}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}/>`, lnS = (p, q, c, w, d, k) => { const a = M(p), b = M(q); if(k !== false) seg.push([a, b]); return `<line x1="${g1(a[0])}" y1="${g1(a[1])}" x2="${g1(b[0])}" y2="${g1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}/>`; };
  /* a right angle at c, along d and up n (in cm) */
  const raS_ = (c, d, n, z, col) => { const e = z / S, a = M([c[0] + d[0] * e, c[1] + d[1] * e]), b = M([c[0] + (d[0] + n[0]) * e, c[1] + (d[1] + n[1]) * e]), f = M([c[0] + n[0] * e, c[1] + n[1] * e]), o_ = M(c), XX = [a, b, f, o_].map(p => p[0]), YY = [a, b, f, o_].map(p => p[1]); RAB.push([Math.min(...XX), Math.min(...YY), Math.max(...XX), Math.max(...YY)]); return `<path d="M${a.map(g1).join(" ")}L${b.map(g1).join(" ")}L${f.map(g1).join(" ")}" fill="none" stroke="${col}" stroke-width="1.8"/>`; };
  let g = ""; if(bb) g += pg(bb, o.paper ? "#fff" : "#f5f3ff", K.box, o.paper ? 1.4 : 1.8, o.boxD || "");
  g += pg(P, K.fill, K.edge, 2.2);
  if(o.gr){ let d = ""; const ax0 = Math.floor(Math.min(...P.map(p => p[0])) + 1e-9), ax1 = Math.ceil(Math.max(...P.map(p => p[0])) - 1e-9), ay1 = Math.ceil(Math.max(...P.map(p => p[1])) - 1e-9), ay0 = Math.floor(Math.min(...P.map(p => p[1])) + 1e-9); for(let i = ax0; i <= ax1; i++){ const a = M([i, ay0]), b = M([i, ay1]); d += `M${g1(a[0])} ${g1(a[1])}L${g1(b[0])} ${g1(b[1])}`; } for(let j = ay0; j <= ay1; j++){ const a = M([ax0, j]), b = M([ax1, j]); d += `M${g1(a[0])} ${g1(a[1])}L${g1(b[0])} ${g1(b[1])}`; } g += `<path d="${d}" stroke="${o.paper ? "#999" : "#94a3b8"}" stroke-width="1" fill="none" opacity=".8"/>` + pg(P, "none", K.edge, 2.4); }
  P.forEach((p, i) => seg.push([M(p), M(P[(i + 1) % P.length])])); if(bb) bb.forEach((p, i) => seg.push([M(p), M(bb[(i + 1) % 4])]));
  if(o.base != null){ const s = sdQ(P, o.base); g += lnS(s.p, s.q, K.base, o.paper ? 6 : 5.5); }
  /* ticks on equal sides, arrows on parallel ones */
  (o.tk || []).forEach((n, i) => { if(!n) return; const a = M(P[i]), b = M(P[(i + 1) % P.length]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for(let k = 0; k < n; k++){ const z = (k - (n - 1) / 2) * 5, c = [m[0] + d[0] * z, m[1] + d[1] * z]; g += `<line x1="${g1(c[0] - d[1] * 6)}" y1="${g1(c[1] + d[0] * 6)}" x2="${g1(c[0] + d[1] * 6)}" y2="${g1(c[1] - d[0] * 6)}" stroke="${K.edge}" stroke-width="2"/>`; } });
  (o.pal || []).forEach(i => { let a = M(P[i]), b = M(P[(i + 1) % P.length]); if(b[0] < a[0]) [a, b] = [b, a]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = .3, m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; g += `<path d="M${g1(m[0] - d[0] * 7 - d[1] * 5)} ${g1(m[1] - d[1] * 7 + d[0] * 5)}L${g1(m[0])} ${g1(m[1])}L${g1(m[0] - d[0] * 7 + d[1] * 5)} ${g1(m[1] - d[1] * 7 - d[0] * 5)}" fill="none" stroke="${K.edge}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>`; });
  const mdl = p => [(p[0]), (p[1])], add = (t, a, b, nn, c, pri, both, k0) => { if(!t) return; const A = M(a), B = M(b), n0 = nn ? (() => { const z = M([a[0] + nn[0], a[1] + nn[1]]), l = Math.hypot(z[0] - A[0], z[1] - A[1]) || 1; return [(z[0] - A[0]) / l, (z[1] - A[1]) / l]; })() : [0, -1]; lab.push({ t, A, B, n:n0, c, pri, both, k0:k0 || .5, ins:!!(o.dg && both) }); };
  /* the diagonals of a kite */
  if(o.dg){ const c = [P[0][0], P[1][1]]; g += lnS(P[3], P[1], K.da, 3) + lnS(P[0], P[2], K.du, 3) + (o.noRa ? "" : raS_(c, [c[0] > (P[1][0] + P[3][0]) / 2 + 1e-9 ? -1 : 1, 0], [0, 1], 11, K.ink)); if(o.dg[0]) add(o.dg[0], P[3], P[1], [0, -1], K.da, 1, true, .3); if(o.dg[1]) add(o.dg[1], P[0], P[2], [1, 0], K.du, 1, true, .36); if(o.pa){ const e = [[P[3], c, [0, -1]], [c, P[1], [0, -1]], [P[0], c, [1, 0]], [c, P[2], [1, 0]]]; o.pa.forEach((t, i) => t && add(t, e[i][0], e[i][1], e[i][2], i < 2 ? K.da : K.du, 1, true)); } }
  if(o.mw){ const h = Math.max(...P.map(p => p[1])), a = [(P[0][0] + P[3][0]) / 2, h / 2], b = [(P[1][0] + P[2][0]) / 2, h / 2]; g += lnS(a, b, K.dg, 2.8, "7 5"); add(o.mw === true ? "" : o.mw, a, b, [0, 1], K.dg, 1, true); }
  HT.forEach(z => { const c = o.paper ? K.ht : z.c || K.ht; if(z.out) g += lnS(z.out, z.f, K.oth, 1.8, "5 5", false); g += lnS(z.f, z.t, c, 2.8, z.w || z.l || o.paper ? "7 5" : ""); if(!z.no) g += raS_(z.f, z.out ? [Math.sign(z.x < 0 ? 1 : -1) * z.s.d[0], Math.sign(z.x < 0 ? 1 : -1) * z.s.d[1]] : z.x > z.s.L / 2 ? [-z.s.d[0], -z.s.d[1]] : z.s.d, z.s.n, 12, c); if(P.length === 4 && z.t != null && (z.x < alQ(P, z.i, P[(z.i + 3) % 4]) - 1e-6)) void 0; add(z.w, z.f, z.t, z.out ? z.x < 0 ? [-z.s.d[0], -z.s.d[1]] : z.s.d : z.x > z.s.L / 2 ? [-z.s.d[0], -z.s.d[1]] : z.s.d, c, 1, true, z.k0); });
  (o.ln || []).forEach(z => { const c = z.c && !o.paper ? z.c : o.paper ? "#000" : K.oth; g += lnS(z.p, z.q, c, z.sw || 2.6, z.d == null ? "7 5" : z.d); if(z.ra) g += raS_(z.ra[0], z.ra[1], z.ra[2], 12, c); add(z.w, z.p, z.q, [(z.q[1] - z.p[1]), -(z.q[0] - z.p[0])], c, 1, true, z.k0); });
  (o.sd || []).forEach((t, i) => { const s = sdQ(P, i); add(t, s.p, s.q, [-s.n[0], -s.n[1]], i === o.base ? K.base : K.ink, 0, false); });
  if(o.bw && bb){ add(o.bw[0], bb[0], bb[1], [0, -1], K.box, 0); add(o.bw[1], bb[1], bb[2], [1, 0], K.box, 0); }
  /* the words: outside labels first, then the ones inside, each in the clearest of its places */
  const put = RAB.slice(), hitS = (s, b) => { let t0 = 0, t1 = 1; const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]]; for(const [p, q] of [[-d[0], s[0][0] - b[0]], [d[0], b[2] - s[0][0]], [-d[1], s[0][1] - b[1]], [d[1], b[3] - s[0][1]]]){ if(Math.abs(p) < 1e-9){ if(q < 0) return false; } else { const r = q / p; if(p < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; } } } return t1 > t0; };
  const PX = P.map(M), inP = q => { let r = false; for(let i = 0, j = PX.length - 1; i < PX.length; j = i++){ const a = PX[i], b = PX[j]; if((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  let bad = 0; lab.sort((a, b) => a.pri - b.pri).forEach(z => {
    const w = wLab(z.t, fs), h = fs * .74, best = { c:1e9 };
    for(const side of z.both ? [1, -1] : [1]) for(const k of [.5, .42, .58, .34, .66, .26, .74, .18, .82]) for(const far of [0, 5, 11]){ const n = [z.n[0] * side, z.n[1] * side], e = Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2 + 7 + far, c = [z.A[0] + (z.B[0] - z.A[0]) * k + n[0] * e, z.A[1] + (z.B[1] - z.A[1]) * k + n[1] * e], b = [c[0] - w / 2 - 2, c[1] - h / 2 - 2, c[0] + w / 2 + 2, c[1] + h / 2 + 2]; let cost = Math.abs(k - z.k0) * 20 + (side < 0 ? 5 : 0) + far * (z.ins ? 4 : 1); if(z.ins && !inP(c)) cost += 130; seg.forEach(s => { if(hitS(s, b)) cost += 100; }); put.forEach(q => { if(b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]) cost += 300; }); if(b[0] < 1 || b[1] < 1 || b[2] > W - 1 || b[3] > H - 1) cost += 120; if(cost < best.c) Object.assign(best, { c:cost, p:c, b }); }
    if(best.c >= 100) bad++; put.push(best.b); g += `<text x="${g1(best.p[0])}" y="${g1(best.p[1] + h / 2)}" font-size="${fs}" text-anchor="middle" fill="${z.c}" class="mtx halo">${z.t}</text>`;
  });
  /* letters on lines: at the far end */
  const LET = (t, p, q, c) => { const a = M(p), b = M(q), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = b[0] + (b[0] - a[0]) / l * 14, y = b[1] + (b[1] - a[1]) / l * 14; g += `<text x="${g1(x)}" y="${g1(y + 6)}" font-size="${fs + 1}" text-anchor="middle" fill="${c}" font-weight="800" class="halo">${t}</text>`; };
  HT.forEach(z => z.l && LET(z.l, z.f, z.t, z.c || K.ht)); (o.ln || []).forEach(z => z.l && LET(z.l, z.p, z.q, o.paper ? "#000" : z.c || K.oth));
  /* a letter in a ring ON its line, as far as it can be from the other lines */
  const dSeg = (q, s) => { const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]], l = d[0] * d[0] + d[1] * d[1] || 1, k = Math.max(0, Math.min(1, ((q[0] - s[0][0]) * d[0] + (q[1] - s[0][1]) * d[1]) / l)); return Math.hypot(q[0] - s[0][0] - d[0] * k, q[1] - s[0][1] - d[1] * k); }, LB = (o.ln || []).filter(z => z.b), RG = [];
  LB.forEach(z => { const s = [M(z.p), M(z.q)], oth = P.map((p, i) => [M(p), M(P[(i + 1) % P.length])]).concat(LB.filter(q => q !== z).map(q => [M(q.p), M(q.q)])); let b = null, f = -1; for(let k = .12; k < .9; k += .02){ const q = [s[0][0] + (s[1][0] - s[0][0]) * k, s[0][1] + (s[1][1] - s[0][1]) * k], m = Math.min(30, ...oth.map(e => dSeg(q, e)), ...RG.map(r => Math.hypot(q[0] - r[0], q[1] - r[1]) - 14)) - Math.abs(k - .5) * 4; if(m > f){ f = m; b = q; } } RG.push(b); if(f < 11) SHP.bad = ++bad; const c = o.paper ? "#000" : z.c || K.oth; g += `<circle cx="${g1(b[0])}" cy="${g1(b[1])}" r="${g1(fs * .66)}" fill="#fff" stroke="${c}" stroke-width="1.6"/><text x="${g1(b[0])}" y="${g1(b[1] + fs * .33)}" font-size="${g1(fs * .92)}" text-anchor="middle" fill="${c}" font-weight="800" class="mtx">${z.b}</text>`; });
  if(o.mid){ const c = M([P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length]); g += `<text x="${g1(c[0])}" y="${g1(c[1] + 6)}" font-size="${fs}" text-anchor="middle" fill="${K.edge}" font-weight="800" class="mtx halo">${o.mid}</text>`; }
  SHP.bad = bad; return `<svg class="shS${o.cls ? " " + o.cls : ""}" viewBox="0 0 ${g1(W)} ${g1(H)}" data-w="${g1(W)}"${bad ? ` data-bad="${bad}"` : ""} style="--ar:${(W / H).toFixed(3)}" role="img" aria-label="${esc(o.aria || "A shape with its lengths")}">${g}${o.more ? o.more(M, S) : ""}</svg>`;
}
/* what is said about a shape, for anyone who can’t see it */
const shSay = (n, L) => `${cap(n)}. ${L.filter(Boolean).join(". ")}`;
/* small shapes on answer cards */
const SM = (P, o) => SHP(P, Object.assign(SHP.paper ? { W:250, H:170, fs:21 } : { W:190, H:128, fs:18, my:22 }, o || {}));
/* a triangle with its base and height */
const triP = (b, h, x, o) => SHP(TRI(b, h, x), Object.assign({ H:210, sd:[NLab(b), null, null], ht:[{ i:0, w:NLab(h) }], aria:`A triangle with a base of ${b} cm and a height of ${h} cm` }, o || {}));
/* a form whose lines are tested together: chk(picks, numbers as read) → true, { say, bad:[lines that are wrong] } or { nudge } */
const FORMC = (o, rows, chk) => { const it = FORMQ(o, rows); it.steps[0].chkF = chk; return it; };
function markChk(it, s){
  const R0 = s.rows, miss = R0.findIndex((r, i) => r.field ? empty(s.vals[i]) : s.picks[i] == null); if(miss >= 0) return { invalid:`Finish every line first: ${plainT(R0[miss].lab).replace(/[:?…]+$/, "").replace(/^(.)/, m => m.toLowerCase())}.` };
  const V = R0.map((r, i) => r.field ? readNum(s.vals[i]) : null), e = V.find(v => v && v.err); if(e) return { invalid:PARSE_MSG[e.err] || PARSE_MSG.num };
  const c = s.chkF(s.picks, V.map(v => v && v.x), V); if(c && c.nudge) return c; if(c === true){ R0.forEach((r, i) => { if(!r.field) r.ans = s.picks[i]; }); return { ok:true, marks:R0.map(() => true) }; }
  return { ok:false, marks:R0.map((r, i) => !(c.bad || upTo(R0.length)).includes(i)), fix:`${c.say ? c.say + " " : ""}${s.why()}` };
}
/* a unit typed after the number that isn’t the one beside the box: a nudge, or null. An area needs its little 2, and a length has none */
const uKey = z => plainT(String(z)).toLowerCase().replace(/squared|square/g, "").replace(/[²2^.\s\u00a0]/g, "").replace(/millimetres?/, "mm").replace(/centimetres?/, "cm").replace(/kilometres?/, "km").replace(/hectares?/, "ha").replace(/metres?/, "m"), uSq = z => /²|2|square/i.test(plainT(String(z)));
const unitOff = (f, r) => { if(!f.unit || !r.unit) return null; const U = /^(mm|cm|m|km|ha)$/, a = uKey(r.unit), b = uKey(f.unit); if(!U.test(a) || !U.test(b)) return null; if(a !== b) return `The answer goes in ${f.unit} here. How many is that?`; if(a === "ha" || uSq(r.unit) === uSq(f.unit)) return null; return uSq(f.unit) ? `An area is a number of squares, so its unit is ${f.unit}. Look at the unit that you typed.` : `This is a length, so its unit is ${f.unit}. Look at the unit that you typed.`; };
/* =====================================================================
   A SET SQUARE TO SLIDE (bd sq). One edge of it stays on the blue side, and
   the class slides it until the upright edge shows the height: through the
   opposite corner of a triangle, or anywhere that reaches the opposite side
   of a parallelogram. Dragged, tapped, with the buttons or the arrow keys.
     SQQ(o, { P, i, rot, un })    P in cm, i the blue side, rot the page turned
   ===================================================================== */
const sqG = z => {      // where everything is: worked out once
  if(z.G) return z.G; const P = z.P, s = sdQ(P, z.i), h = htQ(P, z.i), L = s.L, bL = Math.min(h * .62, L * .5), up = h * 1.16, W = 430, R = p => roQ(p, z.rot || 0), at = (x, y) => [s.p[0] + s.d[0] * x + s.n[0] * y, s.p[1] + s.d[1] * x + s.n[1] * y], f = ftQ(P, z.i), lo = Math.min(0, f) - L * .06, hi = Math.max(L, f) + L * .06;
  const E = P.concat([at(lo, 0), at(hi + bL, 0), at(lo, up), at(hi, up)]).map(R), X = E.map(p => p[0]), Y = E.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), m = 24, S = Math.min((W - 2 * m) / (x1 - x0), 262 / (y1 - y0)), M = p => { const q = R(p); return [m + (q[0] - x0) * S + (W - 2 * m - (x1 - x0) * S) / 2, m + (y1 - q[1]) * S]; }, H = (y1 - y0) * S + 2 * m, inv = q => { const u = [(q[0] - m - (W - 2 * m - (x1 - x0) * S) / 2) / S + x0, y1 - (q[1] - m) / S], b = roQ(u, -(z.rot || 0)); return alQ(P, z.i, b); };
  /* where the upright edge would be right: one place, or a stretch of them */
  const ok = P.length === 3 ? [f, f] : [alQ(P, z.i, P[(z.i + 3) % 4]), alQ(P, z.i, P[(z.i + 2) % 4])].sort((a, b) => a - b), step = Math.max(.1, Math.round(L * .4) / 20), tol = Math.max(.24, L * .032); return z.G = { s, h, L, bL, up, W, H, S, M, at, lo, hi, inv, ok, f, step, tol };
};
/* it starts at an end of the side where the upright edge isn’t the height */
const SQQ = (o, z) => { const g = sqG(z), v0 = z.P.length === 3 ? g.hi : sqOK(z, g.hi) ? g.lo : g.hi; return BDQ(Object.assign({ sig:"sq" + z.P.flat().map(v => v.toFixed(2)).join() + z.i + (z.rot || 0) }, o), Object.assign({ mode:"sq", z, v:v0, moved:false }, {})); };
const sqOK = (z, v) => { const g = sqG(z); return v >= g.ok[0] - g.tol && v <= g.ok[1] + g.tol; };
function sqBody(z, v){      // the set square with its upright edge at v
  const g = sqG(z), Q = [[v, 0], [v + g.bL, 0], [v, g.up]].map(p => g.M(g.at(p[0], p[1]))), k = [[v + g.bL * .2, g.up * .13], [v + g.bL * .56, g.up * .13], [v + g.bL * .2, g.up * .5]].map(p => g.M(g.at(p[0], p[1]))), a = g.M(g.at(v, 0)), b = g.M(g.at(v, g.up)), P2 = L => L.map(p => p.map(pxQ).join(" ")).join("L");
  let t = ""; for(let i = 1; i < g.up; i++){ const e = g.M(g.at(v, i)), f = g.M(g.at(v + 5 / g.S * (i % 5 ? 1 : 1.7), i)); if(g.up > 26 && i % 5) continue; t += `M${e.map(pxQ).join(" ")}L${f.map(pxQ).join(" ")}`; }
  return `<path d="M${P2(Q)}ZM${P2(k)}Z" fill="#fde68a" fill-opacity=".55" fill-rule="evenodd" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/><path d="${t}" stroke="#b45309" stroke-width="1.4" fill="none"/><path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>`;
}
function sqInner(s){
  const z = s.z, g = sqG(z), done = isDone(s), mid = (g.ok[0] + g.ok[1]) / 2, at = done ? (sqOK(z, s.v) && s.moved ? clamp(s.v, g.ok[0], g.ok[1]) : z.P.length === 3 ? g.f : mid) : s.v; let h = sqBody(z, at);
  if(done){ const a = g.M(g.at(at, 0)), b = g.M(g.at(at, g.h)), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [g.s.d[0], g.s.d[1]], q = roQ(n, z.rot || 0), t = `${nLen(g.h)}\u00a0${z.un || "cm"}`, w = wLab(t, 19); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="#15803d" stroke-width="5" stroke-linecap="round"/><rect x="${pxQ(c[0] - q[0] * (w / 2 + 16) - w / 2 - 6)}" y="${pxQ(c[1] + q[1] * (w / 2 + 16) - 14)}" width="${pxQ(w + 12)}" height="28" rx="8" fill="#fff" stroke="#15803d" stroke-width="1.6"/><text x="${pxQ(c[0] - q[0] * (w / 2 + 16))}" y="${pxQ(c[1] + q[1] * (w / 2 + 16) + 6.5)}" font-size="19" text-anchor="middle" fill="#15803d" class="mtx">${t}</text>`; }
  return h;
}
function sqSvg(s){
  const z = s.z, g = sqG(z), done = isDone(s), a = g.M(g.at(g.lo, 0)), b = g.M(g.at(g.hi + g.bL, 0)), p = g.M(g.s.p), q = g.M(g.s.q), L = v => v.map(pxQ).join(" ");
  return `<svg class="sqS" id="sqS" viewBox="0 0 ${g.W} ${pxQ(g.H)}" role="${done ? "img" : "slider"}"${done ? "" : ` tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${sqPc(s)}" aria-valuetext="${sqSay(s)}"`} aria-label="A ${z.P.length === 3 ? "triangle" : "parallelogram"} with one blue side, and a set square that slides along that side"><path d="M${L(a)}L${L(b)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6"/><polygon points="${z.P.map(c => g.M(c).map(pxQ).join(",")).join(" ")}" fill="#dcfce7" stroke="#14532d" stroke-width="2.6" stroke-linejoin="round"/><path d="M${L(p)}L${L(q)}" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round"/><g id="sqM">${sqInner(s)}</g></svg>`;
}
const sqPc = s => { const g = sqG(s.z); return Math.round((s.v - g.lo) / (g.hi - g.lo) * 100); }, sqSay = s => { const z = s.z, g = sqG(z); return z.P.length === 3 ? Math.abs(s.v - g.f) <= g.tol ? "The upright edge goes through the opposite corner" : `The upright edge is ${s.v < g.f ? "before" : "past"} the opposite corner` : sqOK(z, s.v) ? "The upright edge reaches the opposite side" : "The upright edge misses the opposite side"; };
const sqHTML = (it, s) => `<div class="plotQ sqQ${isDone(s) ? " done" : ""}" id="sqQ">${sqSvg(s)}${isDone(s) ? "" : `<div class="chB"><button type="button" class="chT" data-sq="-1" aria-label="Slide it one way">−</button><span>Slide the set square</span><button type="button" class="chT" data-sq="1" aria-label="Slide it the other way">+</button></div>`}</div>`;
function bindSq(it, s){
  if(isDone(s)) return; const box = $("sqQ"), svg = $("sqS"), MV_ = $("sqM"), z = s.z, g = sqG(z); let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), k = g.W / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }, hit = p => { const x = g.inv(p); return x > s.v - 34 / g.S && x < s.v + g.bL + 22 / g.S; };
  const to = v => { v = r6(Math.round(clamp(v, g.lo, g.hi) * 20) / 20); if(v === s.v && s.moved) return; s.v = v; s.moved = true; MV_.innerHTML = sqInner(s); svg.setAttribute("aria-valuenow", sqPc(s)); svg.setAttribute("aria-valuetext", sqSay(s)); }, clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e), x = g.inv(p); D = { p, h:hit(p), d:s.v - x, mv:false }; if(D.h){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(q){} svg.classList.add("drag"); } });
  svg.addEventListener("pointermove", e => { if(!D || !D.h) return; const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) > 3) D.mv = true; if(D.mv) to(g.inv(p) + D.d); });
  svg.addEventListener("pointerup", e => { if(D && !D.mv && !D.h){ const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < 10) to(g.inv(p)); } D = null; svg.classList.remove("drag"); clr(); });
  svg.addEventListener("pointercancel", () => { D = null; svg.classList.remove("drag"); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hit(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1, PageUp:6, PageDown:-6 }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); to(s.v + k * g.step); clr(); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-sq]"); if(b){ to(s.v + g.step * b.dataset.sq); clr(); } });
}
function markSq(it, s){
  if(!s.moved) return { invalid:"Slide the set square along the blue side first." }; const z = s.z; if(sqOK(z, s.v)) return { ok:true, marks:[true] };
  return { ok:false, marks:[false], fix:`${z.P.length === 3 ? "There, the upright edge doesn’t go through the opposite corner." : "There, the upright edge doesn’t reach the opposite side."} ${s.why()}` };
}
/* =====================================================================
   A CORNER TO DRAG ON A GRID (bd dg). Each square is 1 cm by 1 cm.
     DGQ(o, { n, m, mk:v → corners, v0, lim:[[x0, x1], [y0, y1]], ax "x" "y" or "xy", chk:v → true, a message or { nudge }, sol, base, words, more:v → extra lines [[p, q, colour]] })
   v is where the ring is: it moves from one grid corner to the next.
   ===================================================================== */
const DGQ = (o, z) => BDQ(Object.assign({ sig:"dg" + JSON.stringify([z.n, z.m, z.v0, z.sol, z.ax]) }, o), { mode:"dg", z, v:z.v0.slice(), moved:false });
const dgC = 32, dgM = 14, dgP = (z, p) => [dgM + p[0] * dgC, dgM + (z.m - p[1]) * dgC];
function dgInner(s){
  const z = s.z, done = isDone(s), v = done && !s.last ? z.sol : s.v, P = z.mk(v), L = Q => Q.map(p => dgP(z, p).map(pxQ).join(",")).join(" "), c = dgP(z, v), good = done; let h = `<polygon points="${L(P)}" fill="${good ? "#bbf7d0" : "#ddd6fe"}" fill-opacity=".72" stroke="${good ? "#15803d" : "#6d28d9"}" stroke-width="3" stroke-linejoin="round"/>`;
  (z.more ? z.more(v) : []).forEach(q => { const a = dgP(z, q[0]), b = dgP(z, q[1]); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="${q[2] || "#c2410c"}" stroke-width="2.6" stroke-dasharray="6 5" fill="none"/>`; });
  if(z.base){ const a = dgP(z, z.base[0]), b = dgP(z, z.base[1]); h += `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round"/>`; }
  return done ? h : h + `<g id="dgH"><circle cx="${pxQ(c[0])}" cy="${pxQ(c[1])}" r="15" fill="#fdf2f8" fill-opacity=".7" stroke="#db2777" stroke-width="4"/><circle cx="${pxQ(c[0])}" cy="${pxQ(c[1])}" r="4" fill="#db2777"/></g>`;
}
function dgSvg(s){
  const z = s.z, W = z.n * dgC + 2 * dgM, H = z.m * dgC + 2 * dgM; let d = ""; for(let i = 0; i <= z.n; i++) d += `M${dgM + i * dgC} ${dgM}V${H - dgM}`; for(let j = 0; j <= z.m; j++) d += `M${dgM} ${dgM + j * dgC}H${W - dgM}`;
  return `<svg class="dgS" id="dgS" viewBox="0 0 ${W} ${H}" style="--w:${W}" role="group" ${isDone(s) ? "" : 'tabindex="0" '}aria-label="${esc(z.words)}. Each square is 1 cm by 1 cm. ${isDone(s) ? "" : "Use the arrow keys to move the pink ring."}"><rect x="${dgM}" y="${dgM}" width="${W - 2 * dgM}" height="${H - 2 * dgM}" fill="#fff"/><path d="${d}" stroke="#cbd5e1" stroke-width="1.3" fill="none"/><g id="dgG">${dgInner(s)}</g></svg>`;
}
const DGA = { x:[["-1,0", "←", "Left"], ["1,0", "→", "Right"]], y:[["0,-1", "↓", "Down"], ["0,1", "↑", "Up"]] };
const dgHTML = (it, s) => { const z = s.z, A = (z.ax === "xy" ? DGA.x.concat(DGA.y) : DGA[z.ax]); return `<div class="plotQ dgQ${isDone(s) ? " done" : ""}" id="dgQ">${dgSvg(s)}${isDone(s) ? "" : `<div class="chB">${A.slice(0, A.length / 2).map(a => `<button type="button" class="chT" data-dg="${a[0]}" aria-label="${a[2]}">${a[1]}</button>`).join("")}<span>Drag the ring</span>${A.slice(A.length / 2).map(a => `<button type="button" class="chT" data-dg="${a[0]}" aria-label="${a[2]}">${a[1]}</button>`).join("")}</div>`}</div>`; };
function bindDg(it, s){
  if(isDone(s)) return; const box = $("dgQ"), svg = $("dgS"), GG = $("dgG"), z = s.z; let D = null;
  const at = e => { const r = svg.getBoundingClientRect(), k = (z.n * dgC + 2 * dgM) / r.width; return [((e.clientX - r.left) * k - dgM) / dgC, z.m - ((e.clientY - r.top) * k - dgM) / dgC]; }, hit = p => Math.hypot(p[0] - s.v[0], p[1] - s.v[1]) < 1.35, lim = v => [z.ax === "y" ? z.v0[0] : clamp(Math.round(v[0]), z.lim[0][0], z.lim[0][1]), z.ax === "x" ? z.v0[1] : clamp(Math.round(v[1]), z.lim[1][0], z.lim[1][1])];
  const to = v => { v = lim(v); if(v[0] === s.v[0] && v[1] === s.v[1]) return; s.v = v; s.moved = true; GG.innerHTML = dgInner(s); }, clr = () => { const f = $("fb"); if(f && f.classList.contains("warn")) setPrompt("", ""); };
  svg.addEventListener("pointerdown", e => { if(e.button) return; const p = at(e); D = { p, h:hit(p), d:[s.v[0] - p[0], s.v[1] - p[1]], mv:false }; if(D.h){ e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(q){} svg.classList.add("drag"); } });
  svg.addEventListener("pointermove", e => { if(!D || !D.h) return; const p = at(e); D.mv = true; to([p[0] + D.d[0], p[1] + D.d[1]]); });
  svg.addEventListener("pointerup", e => { if(D && !D.mv && !D.h){ const p = at(e); if(Math.hypot(p[0] - D.p[0], p[1] - D.p[1]) < .4) to(p); } D = null; svg.classList.remove("drag"); clr(); });
  svg.addEventListener("pointercancel", () => { D = null; svg.classList.remove("drag"); });
  svg.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1 && e.cancelable && hit(at(t))) e.preventDefault(); }, { passive:false });
  svg.addEventListener("keydown", e => { const k = { ArrowRight:[1, 0], ArrowLeft:[-1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if(!k) return; e.preventDefault(); e.stopPropagation(); to([s.v[0] + k[0], s.v[1] + k[1]]); clr(); });
  box.addEventListener("click", e => { const b = e.target.closest("[data-dg]"); if(b){ const k = b.dataset.dg.split(",").map(Number); to([s.v[0] + k[0], s.v[1] + k[1]]); clr(); } });
}
function markDg(it, s){
  if(!s.moved) return { invalid:"Drag the pink ring first." }; const c = s.z.chk(s.v); if(c === true) return { ok:true, marks:[true] }; if(c && c.nudge) return c;
  return { ok:false, marks:[false], fix:`${c ? c + " " : ""}${s.why()}` };
}
/* =====================================================================
   BASE, HEIGHT AND ANY SIDE (bh) — the height goes with the side you choose.
   From Which Height Goes with It? NESA MA4-ARE-C-01, dot points 2 and 3.
   ===================================================================== */
const WHT = { fr:1, pk:1, bo:1, st:1, ha:1, hl:2, an:2, ou:2, th:2, pr:3, tp:3, db:3, tb:3, nd:4, nr:4, nt:4, bk:4, bt:4, pa:4 };
const whM = (k, z, o) => Object.assign({ eng:"wh", view:VIEW.wh, mq:Object.assign({ l:"sweet" }, WHE.MKQ[k](z), { tab:WHT[k] }, k === "nr" || k === "nt" ? { r:0 } : {}) }, o || {});
/* the same kind of thing with other numbers: all of it can be looked at. At Spicy it comes after the check */
const whA = (level, k, z, o) => whM(k, z, Object.assign({ view:`${VIEW.wh} Another one`, stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const other = (L, x) => pick(L.filter(z => JSON.stringify(z) !== JSON.stringify(x)));
const cmL = v => NLab(v), cm2 = v => `${nLen(v)}\u00a0cm²`, tW = t => t === "t" ? "triangle" : "parallelogram", aW = (t, b, h) => t === "t" ? r6(b * h / 2) : r6(b * h), sumA = (t, b, h) => `${t === "t" ? "½ × " : ""}${nLen(b)} × ${nLen(h)}`, SUMQ = s => `<span class="nw eqn">${s}</span>`, F2 = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm²", al:"The area" }, o || {})), F1 = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm", al:"The length" }, o || {}));
/* a place for a height of a parallelogram where its foot is on the side: how far along the opposite side */
const tIn = (P, i) => { const L = sdQ(P, i).L, a = alQ(P, i, P[(i + 3) % 4]), b = alQ(P, i, P[(i + 2) % 4]), lo = Math.max(0, Math.min(a, b)), hi = Math.min(L, Math.max(a, b)); if(hi - lo < L * .12) return null; return ((lo + hi) / 2 - a) / (b - a); };
const TURNS = [0, 25, -30, 65, -70, 115, 155, 200, -115, 180];
/* triangles with whole sides, and the sides whose height ends inside, with a neat length: [sides, side] */
const TRB = [[12, 10, 10], [15, 13, 14], [14, 13, 15], [25, 20, 15], [18, 15, 15], [10, 8, 6], [6, 5, 5], [15, 12, 9], [21, 17, 10], [28, 17, 25], [20, 15, 7], [13, 12, 5]];
const TRSLD = TRB.flatMap(s => [0, 1, 2].map(i => ({ s, i, P:TR3(s) }))).filter(z => { const L = sdQ(z.P, z.i).L, f = ftQ(z.P, z.i), h = htQ(z.P, z.i); return f > L * .16 && f < L * .84 && isInt(r6(h * 10)) && h > L * .28; });

/* ---------- slide the set square ---------- */
function bhSlide(level){
  let P, i = 0, rot = 0, t = pick(["t", "p"]), o = { cat:"bh-slide", key:"slide" + t };
  if(level === "sweet"){ const [b, h] = pick([[8, 5], [9, 6], [10, 6], [7, 5], [8, 6], [10, 7]]); P = t === "t" ? TRI(b, h, pick(upTo(b - 1).slice(1).filter(x => absI(x - b / 2) > .9))) : PAR(b, h, pick([2, 3, 4])); }
  else if(t === "t"){ const z = pick(TRSLD.filter(q => q.i > 0 || half())); P = z.P; i = z.i; rot = pick(TURNS); if(absI(toQ(P, i) + rot) % 360 < 20) rot += 70; }
  else { const [p, q, hp] = pick([[12, 10, 8], [15, 12, 9.6], [14, 10, 8], [20, 15, 12], [10, 8, 6], [18, 15, 12]]); P = PRS(p, q, hp); i = pick([0, 1]); if(tIn(P, i) == null) i = 0; rot = pick(TURNS.filter(r => r)); }
  const h = htQ(P, i);
  return SQQ(whA(level, "hl", other(WHE.BANK.hl.filter(z => z[0] === t), null), Object.assign(o, { start:"wh", land:"tu", q:level === "sweet" ? "The <b class=\"cB\">blue</b> side is the base. Slide the set square until it shows the height." : "Any side can be the base. Here it is the <b class=\"cB\">blue</b> side. Slide the set square until it shows the height that goes with it.", why:() => t === "t" ? `The height starts at the base, at a right angle, and ends at the opposite corner. Here it is ${cmL(h)}.` : `The height starts at the base, at a right angle, and ends at the opposite side. Here it is ${cmL(h)}, all the way along.` })), { P, i, rot });
}
/* ---------- three lines: which one is the height? ---------- */
function bhWhich(level){
  const mild = level !== "sweet", t = half(.65) ? "t" : "p", rot = mild ? pick([90, 180, -90, 150, 205, -60]) : 0; let P, b, h, x, L;
  if(t === "t"){ [b, h, x] = pick([[8, 5, 2], [10, 6, 3], [9, 6, 7], [8, 6, 6], [10, 7, 7], [9, 5, 2]]); P = TRI(b, h, x); const m = b / 2 + (x < b / 2 ? .9 : -.9), lo = x < b / 2, sx = lo ? x + (b - x) * .55 : x * .45, sy = lo ? h * (b - sx) / (b - x) : h * sx / x; L = [["ok", [x, 0], [x, h]], ["md", [m, 0], [x, h]], ["sh", [sx, 0], [sx, sy]]]; if(mild){ const j = lo ? 1 : 2, s = sdQ(P, j), f = ftQ(P, j); L[half() ? 1 : 2] = ["ot", [s.p[0] + s.d[0] * f, s.p[1] + s.d[1] * f], P[apQ(P, j)]]; } }
  else { [b, h, x] = pick([[9, 5, 3], [8, 5, 3], [10, 6, 4], [8, 6, 2]]); P = PAR(b, h, x); L = [["ok", [x + 1.2, 0], [x + 1.2, h]], ["md", [b * .72, 0], [b * .72 + x * .9 + .3, h]], ["dg", [0, 0], [b * .82 + x, h]]]; if(!mild) L[2] = ["sl", [b * .96, 0], [b * .5 + x * .4, h]]; }
  const K = shuffle([0, 1, 2]), LT = "ABC", ltr = {}; K.forEach((k, j) => { ltr[L[k][0]] = LT[j]; }); const wy = { md:`Line ${ltr.md} goes from the base to the ${t === "t" ? "top corner" : "opposite side"}, but it leans. It doesn’t meet the base at a right angle.`, sh:`Line ${ltr.sh} meets the base at a right angle, but it stops before it gets to the opposite corner.`, ot:`Line ${ltr.ot} is a height, but it goes with another side.`, dg:`Line ${ltr.dg} leans a long way. It doesn’t meet the base at a right angle.`, sl:`Line ${ltr.sl} leans. It doesn’t meet the base at a right angle.` };
  return MC(whA(level, "hl", other(WHE.BANK.hl, [t, b, h, x]), { cat:"bh-which", key:"which" + t, start:"wh", land:"tu", keep:true, right:LT.indexOf(ltr.ok), row:true, q:"Which line is the height for the <b class=\"cB\">blue</b> base?", pic:SHP(P, { rot, base:0, ln:K.map(k => ({ p:L[k][1], q:L[k][2], b:ltr[L[k][0]], c:SC_.ht, d:"" })), fs:19, H:240, aria:`A ${tW(t)} with a blue base, and three lines drawn on it, A, B and C` }), opts:["Line A", "Line B", "Line C"], whys:[0, 1, 2].map(j => { const k = K[j]; return L[k][0] === "ok" ? null : wy[L[k][0]]; }), why:() => `Line ${ltr.ok} meets the base at a right angle, and it goes all the way to the ${t === "t" ? "opposite corner" : "opposite side"}.` }));
}
/* ---------- the page is turned ---------- */
function bhTurn(level){
  const yes = half(.55), t = pick(["t", "p"]), [b, h, x] = t === "t" ? pick([[8, 5, 2], [10, 6, 3], [9, 6, 6]]) : pick([[9, 5, 2], [8, 5, 3], [10, 6, 3]]), P = t === "t" ? TRI(b, h, x) : PAR(b, h, x), rot = pick([90, -90, 180, 135, -125]);
  const ln = yes ? null : t === "t" ? [[x + (x < b / 2 ? 2.6 : -2.6), 0], [x, h]] : [[b * .45, 0], [b * .45 + 2.4, h]], N = t === "t" ? "opposite corner" : "opposite side";
  return MC(whA(level, "hl", other(WHE.BANK.hl.filter(z => z[0] === t), [t, b, h, x]), { cat:"bh-turn", key:"turn", start:"tu", land:"tu", keep:true, right:yes ? 0 : 1, q:`The base is <b class="cB">blue</b>. Is the <b class="cO">orange</b> line the height that goes with it?`, sig:`${yes}${b}${h}${x}${rot}`, pic:SHP(P, Object.assign({ rot, base:0, H:230, aria:`A ${tW(t)}, turned. Its base is blue, and an orange line goes from the base to the ${N}${yes ? ", at a right angle to the base" : ", but not at a right angle to the base"}` }, yes ? { ht:[{ i:0, t:t === "t" ? null : .3 }] } : { ln:[{ p:ln[0], q:ln[1], c:SC_.ht, d:SHP.paper ? "7 5" : "" }] })),
    opts:["Yes", "No, because it doesn’t meet the base at a right angle", "No, because the base isn’t at the bottom"], whys:[yes ? null : "Look at the corner where it meets the base. It isn’t a right angle.", yes ? "There is a right angle where the orange line meets the base." : null, "The base can be anywhere. Turn the page, and nothing about the shape changes."], why:() => yes ? `It meets the base at a right angle, and it ends at the ${N}. Turning the page doesn’t change that.` : `It gets to the ${N}, but it leans. A height meets the base at a right angle.` }));
}
/* ---------- the area. From Mild, there is a length that you don’t need ---------- */
const THG = (t, un, A) => un === "cm" ? t === "t" ? ["a flag", "a piece of glass", "a tile"] : ["a tile", "a piece of paper", "a piece of glass"] : t === "t" ? A > 30 ? ["a lawn", "a block of land"] : ["a sail", "a garden bed", "a roof panel"] : A > 15 ? ["a lawn", "a car park"] : ["a garden bed", "a wall panel"];
function bhArea(level){
  const t = pick(["t", "p"]), T = tW(t); let b, h, x, rot = 0, extra = [], P, un = "cm", i = 0, q = `What is the area of this ${T}?`, r2 = false;
  if(level === "sweet"){ [b, h] = until(() => [rnd(4, 10), rnd(3, 8)], z => (t === "p" || z[0] * z[1] % 2 === 0) && !near(aW(t, z[0], z[1]), z[0] + z[1])); x = t === "t" ? pick([1, 2, 3].filter(k => k < b)) : pick([1, 2, 3]); P = t === "t" ? TRI(b, h, x) : PAR(b, h, x); }
  else if(level === "mild"){ if(t === "t" && half(.5)){ r2 = true; const [c, a, d] = pick([[25, 20, 15], [5, 4, 3], [25, 24, 7], [15, 12, 9], [17, 15, 8], [20, 16, 12]]); b = a; h = d; P = [[0, 0], [a, 0], [0, d]]; rot = [0, 90, 180, -90, 155, 215]; extra = [c]; } else { [b, h, x] = t === "t" ? pick([[14, 8, 6], [9, 4, 3], [12, 12, 5], [16, 8, 6], [11, 8, 6]]) : pick([[8, 4, 3], [11, 3, 4], [12, 8, 6], [9, 12, 5], [7, 4, 3], [15, 6, 8]]); P = t === "t" ? TRI(b, h, x) : PAR(b, h, x); rot = [0, 0, 180, 90, 30, -40]; extra = [Math.hypot(x, h)]; } }
  else if(level === "medium"){ un = pick(["cm", "m"]); if(t === "t"){ const z = half(.6) ? pick([[6, 8, 21], [4, 3, 8], [6, 4, 9], [11, 8, 17], [5, 12, 14], [7, 24, 25]].filter(w => isInt(Math.hypot(w[2] - w[0], w[1])))) : null; if(z){ [b, h, x] = z; P = TRI(b, h, x); extra = [Math.hypot(x - b, h)]; } else { const s = pick([[21, 17, 10], [14, 13, 15], [28, 17, 25], [25, 17, 12]].filter(w => isInt(r6(htQ(TR3(w), 0))))); P = TR3(s); b = s[0]; h = r6(htQ(P, 0)); extra = [s[1], s[2]]; rot = [0, 180, 90, -50]; } } else { [b, h, x] = pick([[4.5, 4, 3], [7.5, 8, 6], [2.5, 1.2, .5], [6.5, 12, 5], [3.5, 2.4, .7], [12.5, 8, 6]]); P = PAR(b, h, x); extra = [Math.hypot(x, h)]; rot = [0, 180, 90, 35]; } }
  else { un = "m"; if(t === "t"){ const s = pick([[4.2, 4, 2.6], [5.6, 3.9, 2.5], [2.5, 1.7, 1.2], [6.3, 5.1, 3], [2.8, 2.5, 1.7], [2.1, 2, 1.3], [4.4, 3.7, 1.5], [5.2, 4.1, 1.5], [1.4, 1.5, 1.3]]); P = TR3(s); b = s[0]; h = r6(htQ(P, 0)); extra = [s[1], s[2]]; rot = [0, 200, 180, 90, -60, 15]; } else { const [p, q1, hp] = pick([[4.5, 3.9, 3.6], [3.5, 2.5, 2.4], [6.5, 5.1, 4.5], [2.4, 2.6, 2.4], [5.2, 4.1, 4], [2.8, 3.5, 2.1], [7.5, 4.5, 3.6], [3.2, 2.9, 2.1]]); P = PRS(p, q1, hp); b = p; h = hp; x = P[3][0]; extra = [q1]; rot = [180, 90, 40]; } }
  const A = aW(t, b, h), oth = extra[0], u2 = `${un}²`, sd = P.map((p, k) => { const L = r6(sdQ(P, k).L); if(k === 0) return `${nLen(b)}\u00a0${un}`; if(r2 && k === 2) return `${nLen(h)}\u00a0${un}`; return level !== "sweet" && extra.some(e => absI(e - L) < 1e-6) && !(t === "p" && k > 1) && isInt(r6(L * 10)) ? `${nLen(L)}\u00a0${un}` : null; });
  const nm = level === "medium" && half(.7) || level === "spicy" ? pick(THG(t, un, A)) : null; if(nm) q = `${cap(nm)} is a ${T}. What is its area?`; const ex = sd.filter(Boolean).length - (r2 ? 2 : 1);
  const L = [t === "t" ? [r6(b * h), `That is ${SUMQ(`${nLen(b)} × ${nLen(h)}`)}, a parallelogram with the same base and height. The triangle is half of it.`] : [r6(b * h / 2), "That is half of it. Only a triangle needs the half."]].concat(ex > 0 ? extra.flatMap(e => [[r6(t === "t" ? b * e / 2 : b * e), `That uses ${nLen(e)}\u00a0${un}, and that side leans. It isn’t the height.`], [r6(t === "t" ? h * e / 2 : h * e), `${nLen(h)}\u00a0${un} is the height for the ${nLen(b)}\u00a0${un} side, not for the ${nLen(e)}\u00a0${un} side.`]]) : [], [[r6(b + h), "That adds the lengths. Multiply the base by the height."], [r6(P.reduce((s, p, k) => s + sdQ(P, k).L, 0)), "That is how far it is round the edge."]]);
  const k1 = r2 ? "nr" : "nd", m1 = r2 ? whA(level, "nr", other(WHE.BANK.nr, [oth, b, h]), { start:"wh", land:"ar" }) : level === "medium" && t === "t" && x > b ? whA(level, "ou", other(WHE.BANK.ou.filter(z => z[0] === "t"), [t, b, h, x]), { start:"sq", land:"ar" }) : whA(level, "nd", other(WHE.BANK.nd.filter(z => z[0] === t), [t, b, h, x]), { start:"wh", land:"ar" }); void k1;
  return NUMQ(Object.assign(m1, { cat:t === "t" ? "bh-atri" : "bh-apar", key:"area" + t + (r2 ? "r" : "") + (nm || ""), calc:level === "medium" || level === "spicy", keys:`${t === "t" ? "0.5*" : ""}${nLen(b)}*${nLen(h)}=`, q, pic:SHP(P, { rot, sd, H:level === "sweet" ? 230 : 250, ht:r2 ? [] : [{ i:0, w:`${nLen(h)}\u00a0${un}`, t:t === "p" ? clamp((b * .5 - x) / b, .06, .9) : null }], ln:[], more:r2 ? (M, S) => { const a = M([0, 0]), z = 13 / S, p = M([z, 0]), q2 = M([z, z]), r = M([0, z]); void a; return `<path d="M${pxQ(p[0])} ${pxQ(p[1])}L${pxQ(q2[0])} ${pxQ(q2[1])}L${pxQ(r[0])} ${pxQ(r[1])}" fill="none" stroke="#0f172a" stroke-width="2"/>`; } : null, aria:`A ${T}. Its base is ${nLen(b)} ${un} and its height is ${nLen(h)} ${un}${ex > 0 ? `. It also has a side of ${extra.map(nLen).join(" and ")} ${un}` : ""}` }), why:() => `${r2 ? "The two sides at the right angle are a base and its height. " : ex > 0 ? `The height is ${nLen(h)}\u00a0${un}, because it meets the base at a right angle. ` : ""}${SUMQ(`${sumA(t, b, h)} = ${nLen(A)}`)}, so the area is ${nLen(A)}\u00a0${u2}.` }), [F2(A, L, { unit:u2 })]);
}
/* ---------- which lengths do you need? ---------- */
function bhPick(level){
  if(level === "mild"){ const t = pick(["t", "p"]), z = other(WHE.BANK.nd.filter(q => q[0] === t), null), [, b, h, x] = z, P = t === "t" ? TRI(b, h, x) : PAR(b, h, x), c = r6(Math.hypot(x, h)), rot = [0, 180, 90, -35];
    return CH(whA(level, "nd", other(WHE.BANK.nd.filter(q => q[0] === t), z), { cat:"bh-pick", row:true, key:"pick" + t, start:"wh", land:"wh", q:`There are three lengths here. Which two do you need for the area of the ${tW(t)}?`, sig:"p" + z.join(), pic:SHP(P, { rot, sd:[cmL(b), null, null, null].slice(0, P.length).map((w, k) => k === P.length - 1 ? cmL(c) : w), ht:[{ i:0, w:cmL(h), t:t === "p" ? clamp((b * .55 - x) / b, .06, .9) : null }], aria:`A ${tW(t)} with a base of ${b} cm, a height of ${h} cm and a sloping side of ${nLen(c)} cm` }), why:() => `The height meets the base at a right angle, so ${cmL(b)} and ${cmL(h)} go together. The ${cmL(c)} side leans.` }), [[`${cmL(b)} and ${cmL(h)}`], [`${cmL(b)} and ${cmL(c)}`, `The ${cmL(c)} side leans, so it doesn’t say how high the ${tW(t)} is.`], [`${cmL(h)} and ${cmL(c)}`, "Those two don’t meet at a right angle."]]); }
  const tri = level === "spicy" || half(.35); if(!tri){ const [p, q, hp] = pick(WHE.BANK.an), hq = r6(p * hp / q), P = PRS(p, q, hp), a = half(), s = a ? q : p, g = a ? hq : hp, w = a ? hp : hq, rot = [0, 180, 90, -60], t0 = tIn(P, 0), t1 = tIn(P, 1);
    return CH(whA(level, "an", other(WHE.BANK.an, [p, q, hp]), { cat:"bh-pick", row:true, key:"pickh", start:"b1", land:"b2", q:`The base is the <b class="cB">${cmL(s)}</b> side. How high is the parallelogram then?`, sig:"h" + [p, q, a].join(), pic:SHP(P, { rot, base:a ? 1 : 0, H:260, sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:t0 == null ? .2 : clamp(t0 - .12, .04, .9) }, { i:1, w:cmL(hq), t:t1 == null ? .5 : t1, c:"#6d28d9", k0:.3 }], aria:`A parallelogram with sides of ${p} cm and ${q} cm, and two heights drawn, ${nLen(hp)} cm and ${nLen(hq)} cm` }), why:() => `The height has to meet the ${cmL(s)} side at a right angle: that one is ${cmL(g)}. Check it: ${SUMQ(`${p} × ${nLen(hp)}`)} and ${SUMQ(`${q} × ${nLen(hq)}`)} are both ${r6(p * hp)}.` }), [[cmL(g)], [cmL(w), `That one meets the ${cmL(a ? p : q)} side at a right angle. It goes with that side.`], [cmL(a ? p : q), "That is the other side. It leans when this one is the base."]]); }
  const S = pick([[25, 20, 15], [15, 12, 9], [10, 8, 6], [50, 40, 30]].concat(level === "spicy" ? [[30, 25, 11], [39, 25, 40]] : [])), P = TR3(S), H = [0, 1, 2].map(i => r6(htQ(P, i))), i = pick([0, 1, 2]), A = r6(arQ(P)), sm = (j, h) => SUMQ(`½ × ${nLen(S[j])} × ${nLen(h)}`), o2 = [0, 1, 2].filter(j => j !== i);
  return CH(whA(level, "th", other(WHE.BANK[level === "spicy" ? "ths" : "thm"], S), { cat:"bh-pick", row:true, key:"pickt", start:"t1", land:"pt", q:`A triangle has sides of ${S.map(cmL).join(", ").replace(/, ([^,]*)$/, " and $1")}. The height for the ${cmL(S[0])} side is ${cmL(H[0])}. Which sum also gives its area?`, sig:"t" + S.join() + i, pic:SHP(P, { sd:S.map(cmL), ht:[{ i:0, w:cmL(H[0]) }], rot:[0, 180, 0], aria:`A triangle with sides of ${S.join(", ")} cm, and the height for the ${S[0]} cm side` }), why:() => `Each side has its own height, and the area is always ${cm2(A)}. ${sm(o2[0] === 0 ? o2[1] : o2[0], H[o2[0] === 0 ? o2[1] : o2[0]])} is ${nLen(A)}, the same as ${sm(0, H[0])}.` }), (() => { const j = o2[0] === 0 ? o2[1] : o2[0], k = [1, 2].find(q => q !== j); return [[sm(j, H[j])], [sm(j, H[0]), `${cmL(H[0])} is the height for the ${cmL(S[0])} side. The ${cmL(S[j])} side has another one.`], near(S[0] * S[k], S[j] * H[j]) ? null : [sm(0, S[k]), `The ${cmL(S[k])} side isn’t at a right angle to the ${cmL(S[0])} side.`], [sm(j, H[k]), `${cmL(H[k])} is the height for the ${cmL(S[k])} side.`]].filter(Boolean); })());
}
/* ---------- two sides, two heights ---------- */
function bhPair(level){
  const [p, q, hp] = pick(WHE.BANK.an.concat([[14, 10, 8], [18, 12, 8]])), hq = r6(p * hp / q), P = PRS(p, q, hp), rot = [0, 180, 90], O = (a, b, ok) => ({ opts:shuffle([["h", cmL(a)], ["o", cmL(b)]]), ans:"h", whys:{ o:ok } });
  return FORMQ(whA(level, "an", other(WHE.BANK.an, [p, q, hp]), { cat:"bh-pair", key:"pair", start:"b1", land:"wy", q:"This parallelogram has two heights drawn on it. Which height goes with each side?", sig:"pr" + [p, q].join(), pic:SHP(P, { rot, H:260, sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:clamp((tIn(P, 0) == null ? .3 : tIn(P, 0)) - .1, .04, .9) }, { i:1, w:cmL(hq), t:tIn(P, 1) == null ? .5 : tIn(P, 1), c:"#6d28d9", k0:.3 }], aria:`A parallelogram with sides of ${p} cm and ${q} cm, and two heights drawn, ${nLen(hp)} cm and ${nLen(hq)} cm` }), why:() => `Look for the right angle. Both pairs make the same area: ${SUMQ(`${p} × ${nLen(hp)} = ${r6(p * hp)}`)} and ${SUMQ(`${q} × ${nLen(hq)} = ${r6(p * hp)}`)}.` }), [Object.assign({ lab:`The height for the ${cmL(p)} side` }, O(hp, hq, `The ${cmL(hq)} line meets the ${cmL(q)} side at a right angle.`)), Object.assign({ lab:`The height for the ${cmL(q)} side` }, O(hq, hp, `The ${cmL(hp)} line meets the ${cmL(p)} side at a right angle.`))]);
}
/* ---------- a frame that is pushed over, a stack that slides ---------- */
function bhLean(level){
  const fr = half();
  if(level === "sweet"){ const z = pick(WHE.BANK[fr ? "fr" : "pk"]), [w, a] = z, ask = half(.7); return CH(whM(fr ? "fr" : "pk", z, { cat:"bh-lean", key:"lean", start:fr ? "ed" : "sm", stop:fr ? "ed" : "sm", land:fr ? "wy" : "ct", sig:"l" + z.join() + ask, q:fr ? `Four strips make a frame, ${w}\u00a0cm by ${a}\u00a0cm. You push it over, so that it leans. What happens to ${ask ? "the area inside it" : "the distance round it"}?` : `The front of a stack of paper is ${w}\u00a0cm by ${a}\u00a0cm. You slide it, so that it leans. What happens to ${ask ? "the area of the front" : "the distance round the front"}?`, why:() => fr ? ask ? "The strips are as long as they were, but the frame isn’t as high now. So there is less inside it." : "The strips don’t bend or stretch, so it is just as far round as before." : ask ? "Every sheet is still there, and the stack is just as high. So the front covers the same amount." : "The top and the bottom are the same, but the sloping sides are longer than they were." }), fr ? ask ? [["There is less"], ["It stays the same", "The edge stays the same. But look at how high the frame is now."], ["There is more", "Imagine pushing it until it is flat. How much would be inside it then?"]] : [["It stays the same"], ["It is shorter", "The strips haven’t changed. Only the corners have."], ["It is longer", "The strips haven’t changed. Only the corners have."]] : ask ? [["It stays the same"], ["There is less", "No paper has been taken away, and the stack is just as high."], ["There is more", "No paper has been added, and the stack is just as high."]] : [["It is longer"], ["It stays the same", "The area does. But look at the sloping sides now."], ["It is shorter", "A side that leans is longer than one that goes straight up."]]); }
  if(level === "mild"){ const z = pick(WHE.BANK.bo), [w, s] = z, L = [["s", "The same"], ["l", "Less"], ["m", "More"]]; return SORTQ(whM("bo", z, { cat:"bh-lean", key:"leanS", start:fr ? "pf" : "ss", stop:fr ? "gs" : "gs", land:"wy", labs:L, keep:true, sig:"b" + z.join() + fr, q:fr ? `A frame is made of strips, ${w}\u00a0cm by ${s}\u00a0cm. You push it over, so that it leans. What happens to each of these?` : `A stack of paper is ${w}\u00a0cm by ${s}\u00a0cm at the front. You slide it, so that it leans. What happens to each of these?`, nudge:fr ? "The strips don’t bend or stretch." : "No sheets are added or taken away.", why:() => fr ? "The strips don’t change, so the distance round is the same. But it isn’t as high, so there is less area inside." : "It is just as high, so the area is the same. But the sloping sides are longer, so it is further round." }), [["How high it is", fr ? "l" : "s"], ["Its area", fr ? "l" : "s"], ["The distance round it", fr ? "s" : "m"]], L); }
  if(level === "medium"){ const z = pick(WHE.BANK.fr.concat([[12, 7, 5], [10, 6, 3]])), [w, s, h] = z; return FORMQ(whM("fr", z, { cat:"bh-lean", key:"leanN", start:"ed", stop:"ed", land:"ct", sig:"n" + z.join(), q:`A frame is ${w}\u00a0cm by ${s}\u00a0cm. You push it over until it is ${h}\u00a0cm high. How big are these now?`, why:() => `The base is still ${w}\u00a0cm, and the height is ${h}\u00a0cm: ${SUMQ(`${w} × ${h} = ${w * h}`)}. The strips are the same length, so it is still ${SUMQ(`2 × (${w} + ${s}) = ${2 * (w + s)}`)}\u00a0cm round.` }), [rowF("The area inside it", F2(w * h, [[w * s, `That was its area before. It is only ${h}\u00a0cm high now.`], [w * h / 2, "That is a triangle. The frame is a parallelogram."]])), rowF("The distance round it", F1(2 * (w + s), [[2 * (w + h), `The sloping strips are still ${s}\u00a0cm long.`], [w + s, "That is only two of the strips."]], { al:"The distance round it" }))]); }
  const [w, s] = pick([[10, 6], [12, 8], [9, 4], [15, 6], [8, 12]]), k = pick([[2, "half"], [4, "a quarter"]].filter(z => isInt(s / z[0] * 2))), h = s / k[0];
  return NUMQ(whM("ha", [w, s], { cat:"bh-lean", key:"leanH", calc:false, start:"hi", land:k[0] === 2 ? "an" : "hi", stop:"hi", sig:"q" + [w, s, k[0]].join(), q:`A frame is ${w}\u00a0cm by ${s}\u00a0cm, standing on its ${w}\u00a0cm side. You push it over until it has <b>${k[1]}</b> of its area. How high is it then?`, why:() => `The base doesn’t change, so the height has to be ${k[1]} of what it was: ${SUMQ(`${s} ÷ ${k[0]} = ${nLen(h)}`)}.` }), [F1(h, [[w * h, `That is its area now. How high is it, if the base is ${w}\u00a0cm?`], [w * s / k[0], "That is its area now. How high is it?"], [s, "That is how long the sloping strips are."], [w / k[0], "The base doesn’t change. Only the height does."]], { al:"The height" })]);
}
/* ---------- every shape with this area ---------- */
function bhMany(level){
  const A = pick([12, 18, 24, 20]), ok = { 12:[["p", 4, 3], ["p", 6, 2], ["t", 6, 4], ["t", 8, 3], ["t", 3, 8], ["t", 4, 6]], 18:[["p", 6, 3], ["p", 9, 2], ["t", 9, 4], ["t", 6, 6], ["t", 12, 3]], 24:[["p", 6, 4], ["p", 8, 3], ["t", 8, 6], ["t", 12, 4], ["t", 6, 8]], 20:[["p", 5, 4], ["p", 10, 2], ["t", 10, 4], ["t", 8, 5], ["t", 5, 8]] }[A], no = { 12:[["t", 4, 3], ["t", 6, 2], ["p", 6, 4], ["p", 8, 3], ["p", 4, 6]], 18:[["t", 6, 3], ["t", 9, 2], ["p", 9, 4], ["p", 6, 6]], 24:[["t", 6, 4], ["t", 8, 3], ["p", 8, 6], ["p", 12, 4]], 20:[["t", 5, 4], ["p", 10, 4], ["p", 8, 5], ["t", 10, 2]] }[A];
  const n = level === "sweet" ? 2 : pick([2, 3, 3]), G = shuffle(ok.filter(z => z[0] === "p")).slice(0, 1).concat(shuffle(ok.filter(z => z[0] === "t")).slice(0, n - 1)), B = shuffle([pick(no.filter(z => z[0] === "t")), pick(no.filter(z => z[0] === "p"))]).slice(0, 4 - n), dr = (z, u) => { const [t, b, h] = z, lean = level !== "sweet", x = t === "t" ? pick([b * .25, b * .6]) : 1.5, P = t === "t" ? TRI(b, h, x) : PAR(b, h, x); return SM(P, { sd:[cmL(b)].concat(P.slice(1).map(() => null)), ht:[{ i:0, w:cmL(h), t:t === "p" ? clamp((b * .5 - x) / b, .05, .9) : null }], rot:lean ? pick([0, 0, 180, 90]) : 0, aria:`A ${tW(t)} with a base of ${b} cm and a height of ${h} cm` }); };
  const L = shuffle(G.map(z => ({ h:dr(z), ok:true, z })).concat(B.map(z => ({ h:dr(z), ok:false, z, why:z[0] === "t" ? `${SUMQ(`${z[1]} × ${z[2]}`)} is ${z[1] * z[2]}, but a triangle is half of that.` : `That parallelogram is ${SUMQ(`${z[1]} × ${z[2]} = ${z[1] * z[2]}`)}. Only a triangle needs the half.` }))));
  return BDQ(whA(level, "pr", other(WHE.BANK.pr, null), { cat:"bh-many", key:"many", start:"wh", land:"tr", sig:"m" + A + L.map(z => z.z.join("")).join(), q:`Choose <b>every</b> shape with an area of <b>${A}\u00a0cm²</b>.`, why:() => `A parallelogram is base × height, and a triangle is half of that: ${G.map(z => SUMQ(`${sumA(...z)} = ${A}`)).join(", ").replace(/, ([^,]*)$/, " and $1")}.` }), { mode:"many", L, cards:true });
}
/* ---------- drag the top corner ---------- */
function bhDrag(level){
  const past = level === "medium", [b, h] = pick(level === "sweet" ? [[6, 4], [4, 5], [6, 5], [8, 3], [4, 3], [6, 3]] : [[6, 5], [8, 4], [4, 6], [5, 4], [8, 3], [5, 6], [6, 4]]), A = b * h / 2, n = past ? b + 5 : Math.max(9, b + 2), x0 = past ? 1 : 1, m = 7, v0 = [x0 + 1, h === 2 ? 5 : pick([1, 2, 6].filter(y => y !== h && y * b !== A))];
  return DGQ(whA(level, "tp", other(WHE.BANK.tp, [b, h]), { cat:"bh-drag", key:"drag", start:"wh", land:"al", q:past ? `Drag the ring to make a triangle with an area of <b>${A}\u00a0cm²</b>, and with its top corner <b>past the end</b> of the blue base.` : `Drag the ring to make a triangle with an area of <b>${A}\u00a0cm²</b>.`, why:() => `The base is ${b}\u00a0cm. ${SUMQ(`½ × ${b} × ${h} = ${A}`)}, so the top corner has to be ${h} squares up. ${past ? "It can be past the end: the height is still straight up from the line of the base." : "Anywhere along that row works."}` }), { n, m, ax:"xy", lim:[[0, n], [1, m]], v0, base:[[x0, 0], [x0 + b, 0]], mk:v => [[x0, 0], [x0 + b, 0], v], sol:past ? [x0 + b + 2, h] : [x0 + 1, h], words:`A triangle on a grid, with a blue base of ${b} cm`,
    more:v => v[0] > x0 + b || v[0] < x0 ? [[[v[0] > x0 + b ? x0 + b : x0, 0], [v[0], 0], "#94a3b8"], [[v[0], 0], v]] : [[[v[0], 0], v]],
    chk:v => { const a = b * v[1] / 2; if(!near(a, A)) return near(b * v[1], A) ? `Its base × its height is ${A} now, and a triangle is half of that.` : `Now it has an area of ${nLen(a)}\u00a0cm².`; if(past && v[0] <= x0 + b && v[0] >= x0) return { nudge:"The area is right. Now move the top corner past the end of the base." }; return true; } });
}
/* ---------- a triangle and a parallelogram ---------- */
function bhTwice(level){
  if(level === "sweet"){ const [b, h] = pick([[8, 5], [6, 4], [10, 3], [6, 5], [8, 3]]), A = b * h, up = half(); return NUMQ(whA(level, "pr", other(WHE.BANK.pr, null), { cat:"bh-twice", key:"twice", calc:false, start:"ln", land:"tr", sig:"tw" + [b, h, up].join(), q:`This triangle and this parallelogram have the same base and the same height. The ${up ? "triangle" : "parallelogram"} has an area of ${up ? A / 2 : A}\u00a0cm². What is the area of the ${up ? "parallelogram" : "triangle"}?`, pic:`<div class="pairP">${SM(TRI(b, h, b * .3), { W:215, H:170, base:0, ht:[{ i:0 }], aria:"A triangle with a blue base, and its height" })}${SM(PAR(b, h, 1.5), { W:235, H:170, base:0, ht:[{ i:0, t:.25 }], fc:"#ede9fe", aria:"A parallelogram with a blue base that is just as long, and just as high" })}</div>`, why:() => `Two of the triangles fit together to make the parallelogram, so it is twice as big: ${up ? SUMQ(`2 × ${A / 2} = ${A}`) : SUMQ(`${A} ÷ 2 = ${A / 2}`)}.` }), [F2(up ? A : A / 2, [[up ? A / 2 : A, "They have the same base and height, but not the same area. How many of the triangles make the parallelogram?"], [up ? A / 4 : 2 * A, "That is the wrong way round. Which one is bigger?"]])]); }
  const [b, h] = pick([[8, 5], [6, 4], [10, 3], [5, 4], [12, 4.5], [7, 6], [9, 2.5]]), A = r6(b * h), k = pick(["h", "b"]);
  return NUMQ(whM("tb", [b, h], { cat:"bh-twice", key:"same", calc:false, start:"ar", land:k === "h" ? "hi" : "ba", stop:"ar", sig:"tb" + [b, h, k].join(), q:`A parallelogram has a base of ${cmL(b)} and a height of ${cmL(h)}. A triangle has the <b>same area</b>, and the same ${k === "h" ? "base" : "height"}. ${k === "h" ? "How high is the triangle?" : "How long is its base?"}`, why:() => `A triangle needs the half, so it has to be twice as ${k === "h" ? "high" : "long"}: ${SUMQ(k === "h" ? `½ × ${nLen(b)} × ${nLen(2 * h)}` : `½ × ${nLen(2 * b)} × ${nLen(h)}`)} is ${nLen(A)}, and so is ${SUMQ(`${nLen(b)} × ${nLen(h)}`)}.` }), [F1(k === "h" ? 2 * h : 2 * b, [[k === "h" ? h : b, "Then the triangle would have only half of the area."], [k === "h" ? h / 2 : b / 2, `That makes the triangle even smaller. It needs to be bigger.`], [A, "That is the area. How long is the length?"]], { al:k === "h" ? "The height" : "The base" })]);
}
/* ---------- backwards ---------- */
function bhBack(level){
  const tri = level === "spicy" && half(.6);
  if(!tri){ const z = pick(WHE.BANK.bk.concat([[20, 16, 12], [15, 10, 6], [18, 12, 10]])), [p, q, hp] = z, hq = r6(p * hp / q), P = PRS(p, q, hp), t1 = tIn(P, 1); return NUMQ(whA(level, "bk", other(WHE.BANK.bk, z), { cat:"bh-back", key:"back", calc:true, keys:`${p}*${nLen(hp)}/${q}=`, start:"ar", land:"hq", sig:"bk" + z.join(), q:"What is the missing height of this parallelogram?", pic:SHP(P, { H:260, rot:[0, 180, 0], sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:clamp((tIn(P, 0) == null ? .3 : tIn(P, 0)) - .1, .04, .9) }, { i:1, w:"?", t:t1 == null ? .5 : t1, c:"#6d28d9", k0:.3 }], aria:`A parallelogram with sides of ${p} cm and ${q} cm. The height for the ${p} cm side is ${hp} cm. The height for the ${q} cm side is missing` }), why:() => `The area is ${SUMQ(`${p} × ${nLen(hp)} = ${r6(p * hp)}`)}, whichever side is the base. ${SUMQ(`${r6(p * hp)} ÷ ${q} = ${nLen(hq)}`)}.` }), [F1(hq, [[hp, `That is the height for the ${cmL(p)} side. This one goes with the ${cmL(q)} side.`], [r6(p * hp), `That is the area. Now divide by ${q}.`], [p, "That is a side. The missing line is shorter than a side that leans."], [r6(q * hp / p), `The height goes with the ${cmL(q)} side: divide the area by ${q}.`], [r6(2 * hq), "A parallelogram doesn’t need the half."], [r6(hq / 2), "A parallelogram doesn’t need the half."]], { al:"The missing height" })]); }
  const z = pick(WHE.BANK.bt.concat([[18, 12, 8], [16, 10, 5]])), [a, b, ha] = z, hb = r6(a * ha / b), P = [[0, 0], [a, 0], [a - Math.sqrt(Math.max(0, b * b - ha * ha)), ha]], A = r6(a * ha / 2), rot = pick([0, 180, 0]);
  return NUMQ(whA(level, "bt", other(WHE.BANK.bt, z), { cat:"bh-back", key:"backt", calc:true, keys:`${a}*${ha}/${b}=`, start:"ar", land:"hb", sig:"bt" + z.join(), q:"Two of the heights of this triangle are drawn. What is the missing one?", pic:SHP(P, { H:270, rot, sd:[cmL(a), cmL(b), null], ht:[{ i:0, w:cmL(ha) }, { i:1, w:"?", c:"#6d28d9", k0:.3 }], aria:`A triangle with sides of ${a} cm and ${b} cm. The height for the ${a} cm side is ${ha} cm. The height for the ${b} cm side is missing` }), why:() => `The area is ${SUMQ(`½ × ${a} × ${ha} = ${nLen(A)}`)}, and it is also ${SUMQ(`½ × ${b} × ?`)}. So ${SUMQ(`${a} × ${ha} = ${b} × ?`)}, and the height is ${cmL(hb)}.` }), [F1(hb, [[ha, `That is the height for the ${cmL(a)} side.`], [A, "That is the area."], [r6(A / b), `Both of them need the half: ${SUMQ(`½ × ${b} × ? = ${nLen(A)}`)}.`], [a, "That is one of the sides."], [r6(b * ha / a), `The height goes with the ${cmL(b)} side, and that side is shorter. So its height is longer than ${cmL(ha)}.`]], { al:"The missing height" })]);
}
/* ---------- the area and one length ---------- */
function bhMiss(level){
  const t = pick(["t", "p"]), wh = pick(["h", "b"]), [b, h] = until(() => [rnd(4, 15), rnd(3, 12)], z => z[0] !== z[1] && (t === "p" || z[0] * z[1] % 2 === 0) && z[0] * z[1] > 23), A = aW(t, b, h), g = wh === "h" ? b : h, a = wh === "h" ? h : b, wd = wh === "h" ? "height" : "base", wg = wh === "h" ? "base" : "height";
  return NUMQ(whA(level, "tp", other(WHE.BANK.tp, [b, h]), { cat:"bh-miss", key:"miss" + t, calc:false, start:"hi", land:"hi", sig:"ms" + [t, b, h, wh].join(), q:`A ${tW(t)} has an area of ${A}\u00a0cm², and a ${wg} of ${g}\u00a0cm. What is its ${wd}?`, why:() => t === "t" ? `${SUMQ(`½ × ${g} × ? = ${A}`)}, so ${SUMQ(`${g} × ? = ${2 * A}`)}. It is ${SUMQ(`${2 * A} ÷ ${g} = ${a}`)}.` : `${SUMQ(`${g} × ? = ${A}`)}, so it is ${SUMQ(`${A} ÷ ${g} = ${a}`)}.` }), [F1(a, t === "t" ? [[A / g, `${SUMQ(`${g} × ${nLen(A / g)}`)} is ${A}, but a triangle is only half of that.`], [A / g / 2, "Double the area first, then divide."], [A - g, "Undo the × with a ÷."]] : [[2 * A / g, "Only a triangle needs the half."], [A / g / 2, "Only a triangle needs the half."], [A - g, "Undo the × with a ÷."]], { al:`The ${wd}` })]);
}
/* ---------- three sides, three heights ---------- */
function bhThree(level){
  if(level === "medium"){ const S = pick([[12, 10, 9], [25, 20, 15], [15, 12, 9], [10, 8, 6], [16, 10, 14], [9, 7, 5], [14, 13, 15]]), P = TR3(S), hi = pick([true, false]), srt = [0, 1, 2].sort((a, b) => S[a] - S[b]), ok = hi ? srt[0] : srt[2], A = r6(arQ(P)); return MC(whA(level, "th", other(WHE.BANK.thm, S), { cat:"bh-three", key:"three", start:"t1", land:"pt", keep:true, right:[0, 1, 2].indexOf(ok), sig:"3" + S.join() + hi, q:`Each side of this triangle can be the base. Which side has the <b>${hi ? "longest" : "shortest"}</b> height?`, pic:SHP(P, { rot:[0, 180, 90, -40], sd:S.map(cmL), aria:`A triangle with sides of ${S.join(", ")} cm` }), opts:S.map(s => `The ${cmL(s)} side`).concat(["All three heights are the same"]), whys:[0, 1, 2].map(i => i === ok ? null : `½ × that side × its height is always the same area. So which side needs the ${hi ? "longest" : "shortest"} height?`).concat(["The area is the same, but the sides aren’t. So the heights can’t all be the same."]), why:() => `The area is the same whichever side is the base. A ${hi ? "shorter" : "longer"} base needs a ${hi ? "longer" : "shorter"} height, so it is the ${cmL(S[ok])} side.` })); }
  const S = pick([[25, 20, 15], [15, 12, 9], [10, 8, 6], [50, 40, 30], [20, 16, 12]]), P = TR3(S), H = [0, 1, 2].map(i => r6(htQ(P, i))), A = r6(arQ(P));
  return FORMQ(whA(level, "th", other(WHE.BANK.ths, S), { cat:"bh-three", key:"threeN", calc:true, start:"t1", land:"pt", sig:"3n" + S.join(), q:`A triangle has sides of ${cmL(S[0])}, ${cmL(S[1])} and ${cmL(S[2])}. The height for the ${cmL(S[0])} side is ${cmL(H[0])}. What are the other two heights?`, pic:SHP(P, { sd:S.map(cmL), ht:[{ i:0, w:cmL(H[0]) }], aria:`A triangle with sides of ${S.join(", ")} cm, and a height of ${nLen(H[0])} cm for the ${S[0]} cm side` }), why:() => `The area is ${SUMQ(`½ × ${S[0]} × ${nLen(H[0])} = ${nLen(A)}`)}. Then ${SUMQ(`½ × ${S[1]} × ${nLen(H[1])}`)} and ${SUMQ(`½ × ${S[2]} × ${nLen(H[2])}`)} are ${nLen(A)} too. This triangle has a right angle, so two of its sides are heights for each other.` }), [1, 2].map(i => rowF(`The height for the ${cmL(S[i])} side`, F1(H[i], [[H[0], `That goes with the ${cmL(S[0])} side.`], [r6(A / S[i]), "Both of them need the half."], [r6(H[i] * 2), "That is twice too long. Work out the area first."]], { al:`The height for the ${S[i]} cm side` }))));
}
/* ---------- twice as long, twice as high ---------- */
function bhDouble(level){
  const t = pick(["t", "p"]), K = level === "medium" ? [["You double the base. The height stays the same.", 2], ["You double the base, and you double the height.", 4], ["You double the base, and you halve the height.", 1], ["You halve the height. The base stays the same.", .5]] : [["You make the base 3 times as long, and the height twice as long.", 6], ["You make the base 4 times as long, and you halve the height.", 2], ["You make both of them 3 times as long.", 9], ["You make the base 3 times as long, and the height a third as long.", 1], ["You halve the base, and you halve the height.", .25]], [w, k] = pick(K), say = { .25:"It is a quarter as big", .5:"It is half as big", 1:"It stays the same", 2:"It is twice as big", 4:"It is 4 times as big", 6:"It is 6 times as big", 9:"It is 9 times as big", 5:"It is 5 times as big", 3:"It is 3 times as big", 8:"It is 8 times as big" }, bad = { 2:[4, 1], 4:[2, 8], 1:[2, 4], .5:[.25, 1], 6:[5, 3], 9:[3, 6], .25:[.5, 1] }[k];
  return CH(whA(level, "db", other(WHE.BANK.db.filter(z => z[0] === t), null), { cat:"bh-double", key:"double", start:"db", land:"on", sig:"db" + t + w, q:`You have a ${tW(t)}. ${w} What happens to its area?`, why:() => `Multiply what you did to the base by what you did to the height: ${SUMQ({ 2:level === "medium" ? "2 × 1 = 2" : "4 × ½ = 2", 4:"2 × 2 = 4", 1:level === "medium" ? "2 × ½ = 1" : "3 × ⅓ = 1", .5:"1 × ½ = ½", 6:"3 × 2 = 6", 9:"3 × 3 = 9", .25:"½ × ½ = ¼" }[k])}. ${say[k]}${k === 1 ? "" : " as before"}.` }), [[say[k]], [say[bad[0]], "Try it with a base of 4 and a height of 6. What is the area before, and after?"], [say[bad[1]], "Try it with a base of 4 and a height of 6. What is the area before, and after?"]]);
}
/* ---------- a path across a lawn ---------- */
function bhPath(level){
  const z = pick(WHE.BANK.pa.concat([[8, 15, 3.4], [24, 7, 5], [12, 16, 4]]).filter(q => isInt(r6(Math.hypot(q[0], q[1]))) && isInt(r6(q[2] * q[0] / Math.hypot(q[0], q[1]) * 10)))), [W, off, al] = z, e = r6(Math.hypot(W, off)), A = r6(al * W), w = r6(A / e), P = PAR(al, W, off * .999999), wd = half(.6), m = 1.5;
  return NUMQ(whA(level, "pa", other(WHE.BANK.pa, z), { cat:"bh-path", key:"path" + wd, calc:true, keys:wd ? `${nLen(al)}*${W}/${nLen(e)}=` : `${nLen(al)}*${W}=`, start:"wh", land:wd ? "wi" : "ar", sig:"pa" + z.join() + wd, q:wd ? `A path crosses a lawn. What is the shortest distance across the path, from one edge to the other?` : "A path crosses a lawn. What is the area of the path?", pic:SHP(P, { H:270, W:420, fc:"#fef3c7", inc:[[-m, 0], [al + off + m, W]], sd:[`${nLen(al)}\u00a0m`, `${nLen(e)}\u00a0m`, null, null], ln:[{ p:[-m * .5, 0], q:[-m * .5, W], w:`${W}\u00a0m`, d:"", sw:1.8, c:"#475569" }], more:(M, S) => { const a = M([-m, 0]), b = M([al + off + m, 0]), c = M([-m, W]), d = M([al + off + m, W]); return `<path d="M${a.map(pxQ).join(" ")}L${b.map(pxQ).join(" ")}M${c.map(pxQ).join(" ")}L${d.map(pxQ).join(" ")}" stroke="#15803d" stroke-width="3" fill="none"/>`; }, aria:`A path that crosses a lawn at an angle. The lawn is ${W} m wide. The path is ${nLen(al)} m along the edge of the lawn, and ${nLen(e)} m along its own edge` }), why:() => `The path is a parallelogram, ${nLen(al)}\u00a0m along the lawn and ${W}\u00a0m across it: ${SUMQ(`${nLen(al)} × ${W} = ${nLen(A)}`)}\u00a0m².${wd ? ` Its other side is ${nLen(e)}\u00a0m, so ${SUMQ(`${nLen(e)} × ? = ${nLen(A)}`)}, and it is ${nLen(w)}\u00a0m across.` : ""}` }), [wd ? F1(w, [[al, `That is along the edge of the lawn. Straight across the path is shorter.`], [A, "That is the area of the path, in square metres."], [W, "That is how wide the lawn is."], [r6(al * e / W), `Find the area first. Then divide by ${nLen(e)}, the edge of the path.`]], { unit:"m", al:"How far across the path" }) : F2(A, [[r6(al * e), `The ${nLen(e)}\u00a0m edge leans. How far is it straight across the lawn?`], [r6(W * e), "Those two don’t go together. Which side of the path is on the edge of the lawn?"], [A / 2, "Only a triangle needs the half."]], { unit:"m²" })]);
}
/* ---------- make one ---------- */
function bhMake(level){
  const A = pick([18, 24, 30, 20, 36]), k = pick(["tall", "same"]), t = pick(["t", "p"]), sol = t === "t" ? { 18:[4, 9], 24:[6, 8], 30:[5, 12], 20:[5, 8], 36:[8, 9] }[A] : { 18:[3, 6], 24:[4, 6], 30:[5, 6], 20:[4, 5], 36:[4, 9] }[A];
  return MAKEQ(whA(level, "tb", other(WHE.BANK.tb, null), { cat:"bh-make", key:"make", start:"ar", land:"wy", sig:"mk" + A + t + k, q:k === "tall" ? `A ${tW(t)} has an area of <b>${A}\u00a0cm²</b>, and its height is <b>longer</b> than its base. Give a base and a height that work.` : `A ${tW(t)} has an area of <b>${A}\u00a0cm²</b>. Its base and its height are both whole numbers, and <b>neither of them is 1 or 2</b>. Give a base and a height that work.`, why:() => `There are many answers. One is a base of ${sol[0]}\u00a0cm and a height of ${sol[1]}\u00a0cm: ${SUMQ(`${sumA(t, sol[0], sol[1])} = ${A}`)}.` }), [Fr_(sol[0], [], { al:"The base", unit:"cm" }), Fr_(sol[1], [], { al:"The height", unit:"cm" })], "Base @0@|Height @1@", ([b, h]) => { if(b <= 0 || h <= 0) return "A length has to be more than 0."; const a = aW(t, b, h); if(!near(a, A)) return near(b * h, 2 * A) && t === "p" ? `${SUMQ(`${nLen(b)} × ${nLen(h)}`)} is ${nLen(b * h)}. Only a triangle needs the half.` : near(b * h, A) && t === "t" ? `${SUMQ(`${nLen(b)} × ${nLen(h)}`)} is ${A}, but a triangle is half of that.` : `That has an area of ${nLen(a)}\u00a0cm².`; if(k === "tall" && h <= b) return { nudge:"The area is right. But the height has to be longer than the base." }; if(k === "same" && !(isInt(b) && isInt(h))) return { nudge:"The area is right. Now find two whole numbers." }; if(k === "same" && Math.min(b, h) < 3) return { nudge:"The area is right. Now find a pair without a 1 or a 2." }; return true; }, sol);
}
/* ---------- always, sometimes or never? ---------- */
const BHASN = [
  ["You can use any side of a triangle as the base.", "a", "Every side has a height that goes with it."],
  ["A parallelogram has twice the area of a triangle with the same base and the same height.", "a", "Two copies of the triangle make the parallelogram."],
  ["When one side of a triangle is longer than another one, its height is shorter.", "a", "½ × side × height is the same area each time, so a longer side needs a shorter height."],
  ["The height of a triangle is inside the triangle.", "s", "If the top corner is past the end of the base, the height is outside."],
  ["The height of a triangle is one of its sides.", "s", "Only when the triangle has a right angle."],
  ["Two triangles with the same area have the same base.", "s", "They can, but a base of 6 and a height of 4 has the same area as a base of 8 and a height of 3."],
  ["When two parallelograms have the same sides, they have the same area.", "s", "Only if they lean by the same amount. Push a frame over, and its sides don’t change, but its area does."],
  ["The height of a parallelogram is longer than its sloping side.", "n", "Straight across is the shortest way, so the height is never longer than the sloping side."],
  ["You halve the base and halve the height of a triangle, and its area stays the same.", "n", "½ × ½ is ¼, so only a quarter of the area is left."],
  ["When you push a rectangular frame over, there is more area inside it.", "n", "It isn’t as high any more, so there is less inside it."] ];
const bhAsn = () => asnQ({ cat:"bh-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, BHASN, 4);
/* ---------- what went wrong? ---------- */
const parPic = (b, h, x, o) => { const c = r6(Math.hypot(x, h)); return SHP(PAR(b, h, x), Object.assign({ H:220, sd:[cmL(b), null, null, cmL(c)], ht:[{ i:0, w:cmL(h), t:clamp((b * .5 - x) / b, .06, .9) }], aria:`A parallelogram with a base of ${b} cm, a height of ${h} cm and a sloping side of ${nLen(c)} cm` }, o || {})); };
const BHM = {
  half:() => { const [b, h] = pick([[8, 5], [6, 7], [10, 4], [9, 6]]); return { pic:triP(b, h, 2), q:`“The area is ${SUMQ(`${b} × ${h} = ${b * h}`)}\u00a0cm².”`, w:`${SUMQ(`${b} × ${h}`)} is a parallelogram. The triangle is half of it: ${SUMQ(`½ × ${b} × ${h} = ${b * h / 2}`)}.`, L:[["That is twice as big as the triangle"], ["They should have added the lengths", "Adding gives a length, not an area."], ["They used the wrong side as the base", `${cmL(h)} is the height for that side, so those two do go together.`]], o:whA("sweet", "pr", other(WHE.BANK.pr, null), { start:"tr", land:"tr" }) }; },
  lean:() => { const [b, h, x] = pick([[8, 4, 3], [10, 3, 4], [12, 8, 6], [7, 4, 3]]), c = r6(Math.hypot(x, h)); return { pic:parPic(b, h, x), q:`“The area is ${SUMQ(`${b} × ${c} = ${b * c}`)}\u00a0cm².”`, w:`The ${cmL(c)} side leans, so the parallelogram is only ${cmL(h)} high. Its area is ${SUMQ(`${b} × ${h} = ${b * h}`)}\u00a0cm².`, L:[["The height isn’t the side that leans"], ["They should have halved it", "Only a triangle needs the half."], ["They should have multiplied all three lengths", "An area needs only two lengths, at a right angle to each other."]], o:whA("sweet", "nd", other(WHE.BANK.nd.filter(z => z[0] === "p"), ["p", b, h, x]), { start:"wh", land:"ar" }) }; },
  bott:() => { const S = pick([[15, 12, 9], [10, 8, 6], [25, 20, 15]]); return { pic:SHP(TR3(S), { rot:[90, 160], base:0, W:310, H:210, sd:S.map(cmL), aria:`A triangle with sides of ${S.join(", ")} cm. It is turned, and one side is blue` }), q:"“The blue side can’t be the base, because it isn’t at the bottom.”", ask:" That isn’t right. What would you say?", w:"Turn the page, and the blue side is at the bottom. The triangle hasn’t changed.", L:[["Turn the page, and it is"], ["That is right for triangles, but not for parallelograms", "It isn’t right for either of them. Any side can be the base."], ["Only the longest side can be the base", "Any side can be. Each one has its own height."]], o:whA("mild", "th", other(WHE.BANK.thm, S), { start:"t1", land:"pt" }) }; },
  same:() => { const [p, q, hp] = pick(WHE.BANK.an); return { pic:SHP(PRS(p, q, hp), { sd:[cmL(p), cmL(q), null, null], ht:[{ i:0, w:cmL(hp), t:.1 }], H:240, aria:`A parallelogram with sides of ${p} cm and ${q} cm, and a height of ${hp} cm for the ${p} cm side` }), q:`“I used the ${cmL(q)} side as the base, so the area is ${SUMQ(`${q} × ${hp}`)}.”`, w:`${cmL(hp)} is the height for the ${cmL(p)} side. The ${cmL(q)} side has another one.`, L:[[`${cmL(hp)} doesn’t go with that side`], [`The ${cmL(q)} side can’t be the base`, "Any side can be the base, but it needs its own height."], ["They forgot to halve it", "Only a triangle needs the half."]], o:whA("mild", "an", other(WHE.BANK.an, [p, q, hp]), { start:"b1", land:"wy" }) }; },
  edge:() => { const [w, s, h] = pick(WHE.BANK.fr); return { q:`“I pushed a ${w} by ${s} frame over. It is still ${2 * (w + s)}\u00a0cm round, so it still has the same area.”`, w:"Two shapes can be just as far round, and have different areas. The frame isn’t as high now, so there is less inside it.", L:[["The distance round doesn’t tell you the area"], [`It isn’t ${2 * (w + s)}\u00a0cm round any more`, "The strips are still the same length, so it is."], ["The area got bigger", "It isn’t as high now, so there is less inside it."]], o:whA("mild", "fr", other(WHE.BANK.fr, [w, s, h]), { start:"ed", land:"wy" }) }; },
  out:() => { const [b, h, x] = pick([[6, 4, 9], [5, 6, 13], [4, 3, 8]]); return { pic:triP(b, h, x, { base:0 }), q:"“You can’t find its area, because the height isn’t inside the triangle.”", ask:" That isn’t right. What would you say?", w:`The height says how far the top corner is from the line of the base. ${SUMQ(`½ × ${b} × ${h} = ${b * h / 2}`)}.`, L:[["The height can be outside"], ["Use the sloping side", "The sloping side isn’t at a right angle to the base."], ["Make the base longer, up to the height", `That would be another triangle. The base is still ${cmL(b)}.`]], o:whA("medium", "ou", other(WHE.BANK.ou.filter(z => z[0] === "t"), ["t", b, h, x]), { start:"sq", land:"ar" }) }; },
  back:() => { const [A, b] = pick([[24, 8], [30, 10], [18, 6], [20, 5]]); return { q:`“A triangle has an area of ${A}\u00a0cm² and a base of ${b}\u00a0cm. So its height is ${SUMQ(`${A} ÷ ${b} = ${A / b}`)}\u00a0cm.”`, w:`${SUMQ(`½ × ${b} × ${A / b}`)} is only ${A / 2}. Double the area first: ${SUMQ(`${2 * A} ÷ ${b} = ${2 * A / b}`)}.`, L:[["They forgot that a triangle is half of base × height"], [`They should have multiplied by ${b}`, "Then the height would be much too long. Check it with ½ × base × height."], [`They should have taken away ${b}`, "Undo the × with a ÷."]], o:whA("medium", "tp", other(WHE.BANK.tp, null), { start:"hi", land:"hi" }) }; },
};
const bhMis = misQ("bh-mis", BHM, { sweet:["half", "lean"], mild:["bott", "same", "edge", "lean"], medium:["out", "back", "same", "edge"], spicy:["out", "back"] });
/* =====================================================================
   THE PAPERS — ten makers a level. From Mild, some lengths aren't needed
   (Jeff, 30 Dec 2026). Sweet: see it, build it. Mild: find the one that
   goes with it. Medium: choose for yourself, and go backwards. Spicy: more
   than one step, make one, or say when it is true.
   ===================================================================== */
const PLANS_Q = {
  un:typeof unSee === "undefined" ? null : {
    sweet:[unSee, unFill, unWhy, unSides, unMore, unTrue, unOrd, unAbout, unUp, unMis],
    mild:[unFill, unSides, unWhy, unCan, unUp, unPart, unOrd, unTrue, unAbout, unMis],
    medium:[unFill, unSides, unWhy, unUp, unTwo, unPart, unCmp, unFit, unOrd, unMis],
    spicy:[unDown, unUp, unWhy, unSide, unCmp, unPlace, unTwo, unJob, unMake, unAsn] },
  bh:typeof bhSlide === "undefined" ? null : {
    sweet:[bhSlide, bhWhich, bhArea, bhLean, bhMany, bhTurn, bhDrag, bhArea, bhTwice, bhMis],
    mild:[bhSlide, bhPick, bhArea, bhLean, bhPair, bhWhich, bhArea, bhDrag, bhMany, bhMis],
    medium:[bhPick, bhArea, bhBack, bhLean, bhMiss, bhThree, bhDrag, bhArea, bhDouble, bhMis],
    spicy:[bhBack, bhArea, bhPath, bhTwice, bhThree, bhLean, bhPick, bhDouble, bhMake, bhAsn] },
  kt:typeof ktBox === "undefined" ? null : {
    sweet:[ktBox, ktRect, ktDiag, ktTurn, ktSlide, ktArea, ktSort, ktDrag, ktTrap, ktMis],
    mild:[ktArea, ktPick, ktMid, ktTrap, ktSort, ktRect, ktDrag, ktFor, ktArea, ktMis],
    medium:[ktMissD, ktBoth, ktTrap, ktShrink, ktTop, ktPick, ktSame, ktDrag, ktArea, ktMis],
    spicy:[ktPast, ktSquare, ktTop, ktCut, ktBed, ktPick, ktBoth, ktMissD, ktMake, ktAsn] },
  cs:typeof csSum === "undefined" ? null : {
    sweet:[csSum, csWork, csLen, csArea, csMove, csWhich, csFront, csName, csSame, csMis],
    mild:[csTake, csPickC, csLen, csFront, csOdd, csWall, csArrow, csLean, csUse, csMis],
    medium:[csDraw, csPad, csPark, csFromS, csBack, csLawn, csDec, csBanner, csCost, csMis],
    spicy:[csTwice, csSlant, csLand, csSums, csPool, csWords, csBack, csQuarter, csMake, csAsn] },
  sc:typeof scSum === "undefined" ? null : {
    sweet:[scFrac, scWhole, scRad, scRadius, scSum, scFour, scRow, scDoorS, scWhole, scMis],
    mild:[scPart, scDia, scAngW, scSlice, scCorn, scDoor, scTwice, scCut, scTri, scMis],
    medium:[scDeg, scAny, scArcA, scTwice, scField, scWiper, scPizza, scShade, scCost, scMis],
    spicy:[scExact, scAngB, scPath, scLeaf, scReach, scDog, scPeg, scArcB, scMake, scAsn] }
};
/* Mixed: two from each quiz (Jeff, 30 Dec 2026). “What went wrong?” and “always, sometimes or never” come from one of the five quizzes only, or half of the paper could be those */
const MIX5 = ["un", "bh", "kt", "cs", "sc"], MIXPAT = Object.fromEntries([["sweet", 0], ["mild", 1], ["medium", 2], ["spicy", 3]].map(([l, i]) => [l, MIX5.map((k, j, L) => L[(i + j) % 5]).concat(MIX5.map((k, j, L) => L[(i + j * 2 + 1) % 5]))]));
let mixK = null; const mixP = (k, level) => { if(k === MIXPAT[level][0]) mixK = pick(MIX5); const L = PLANS_Q[k][level]; return shuffle(L.slice(0, k === mixK ? 10 : 9)); };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__ARQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    const left = {}; [...new Set(MIXPAT[level])].forEach(k => { left[k] = mixP(k, level); });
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
function onceTip(a, b){ const t = plainT(a).trim().replace(/[.:;]$/, ""), u = plainT(b).trim(), c = u.split(/[.:;,](?= |$)/)[0]; if(c.length < 5 || !/\d/.test(c) || !t.endsWith(c)) return null; if(u === c || u === c + ".") return a; let k = 0; while(k < b.length && plainT(b.slice(0, k)).trim() !== c) k++; const m = /^(?:<[^>]*>)*/.exec(b.slice(k))[0]; if(/<(?!\/)/.test(m)) return null; return `${String(a).trim().replace(/[.:;]$/, "")}${b.slice(k + m.length)}`; }
function joinTip(a, b){ { const o = onceTip(a, b); if(o) return o; } const t = plainT(a).trim(); const u = plainT(b).trim(); return !t ? b : !u ? a : /\d\.$/.test(t) && /^[−(]?\d/.test(u) ? `${String(a).trim().replace(/\.(<\/\w+>)*$/, '$1;')} ${b}` : /[.?!…]$/.test(t) ? `${a} ${b}` : /^\d+\.\s/.test(u) ? `${a}, which is ${b}` : /^\d/.test(u) ? `${a}, then ${b}` : `${a}. ${b}`; }
/* the line under a model step: the reason, with the right choice in front of it when the reason carries on from that choice */
function sayOk(a, tip){
  { const z = a.opts && a.opts.find(x => String(x[0]) === String(a.ok)); if(z && /\d/.test(z[1]) && /^(Yes: )?it is [\d.\s]+(ha|[kcm]*m²) and [\d.\s]+(ha|[kcm]*m²)\.?$/i.test(plainT(a.why[a.ok]))) return `${E.NB(String(z[1]))} is bigger`; }
  const flat = h => plainT(h).replace(/\s+/g, " ").trim().toLowerCase();
  const w = E.NB(a.why[a.ok]).replace(/^(Yes|Right|That’s right)(?:, that is right)?[:.]\s*(.)/, (m, y, c) => upX(c)), k = (/^(So|And|Then|Because|Whether|Just as|It|They|That|This time|Here|One (?:is|part|number|rectangle)|Each of them|There) /.exec(plainT(w)) || [])[1], z = a.opts && a.opts.find(x => String(x[0]) === String(a.ok));
  const m = /^(.{9,}?), so /.exec(flat(w)); if(m && flat(tip || "").includes(m[1])) return w.replace(/^.*?, so /, "So ");
  if(!k || !z || /^(Then|So|And) (put|test|look)/.test(plainT(w))) return w;
  let o = E.NB(String(z[1])).replace(/^(Yes|No)[:,.]\s*(because |and )?/, "").replace(/[.]$/, ""); const t = plainT(o).trim(), low = w[0].toLowerCase() + w.slice(1); if(!t || /\?$/.test(t) || t.length > 8 && flat(tip || "").includes(flat(o))) return w;
  if(/^\d+ and [^,]*$/.test(t) && /area is/.test(plainT(w))) o = `its sides are ${o}`;
  const capW = h => h.replace(/^([a-z])(?=[a-z’]+)/, m => m.toUpperCase());
  o = capW(o);
  if(k === "Then") return /^When /.test(t) ? `${o}, ${low}` : `${o}. ${w}`;
  if(k === "And" && /, and /.test(t)) return `${o}. ${capW(w.replace(/^And /, ""))}`;
  if(k === "So" && /, so /.test(t)) return `${o}. ${w}`;
  if(/^(So|And|Because|Whether|Just as)$/.test(k)) return `${o}, ${low}`;
  return t.length < 17 ? `${o}: ${low}` : `${o}. ${w}`;
}
function wordsOf(s){
  const it = MQ; if(!it.settled && it.stepT && it.stepT[s.id]) return it.stepT[s.id];
  let tip = ""; try{ tip = E.tipOf(s) || ""; } catch(e){}
  if(it.settled && it.tips && it.tips[s.id]) tip = it.tips[s.id];
  else if(it.settled && s.ask && !s.ask.hold && s.ask.why && s.ask.why[s.ask.ok]) tip = joinTip(tip, sayOk(s.ask, tip));
  return [s.t, gapN(tip.replace(/ ?(Click|Drag|Slide|Use your finger)\b[^.?!]*[.?!]/g, ""))];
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
if(window.__ARQ_DEBUG__) window.__ARQ_WORDS__ = () => E ? E.ST.map((s, i) => i ? plainT(stepHTML(i, limitStep(), true)) : "").filter(Boolean) : [];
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
  if(f.pi && /π|pi/i.test(raw)) raw = String(raw).replace(/[×*\s]*(?:π|pi)\s*(?:(?:cm|m)\s*(?:²|\^?2)?)?\s*$/i, "").trim() || "1";      /* 9π in a box that says π */
  const r = readNum(raw); if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  { const u = unitOff(f, r); if(u) return { nudge:u }; }
  const x = r.x, dp = f.dp, a = f.ans;
  if(f.tol != null){ if(Math.abs(x - a) <= f.tol + 1e-9) return { ok:true }; }
  else if(dp != null){
    if(eqv(x, a) && (r.frac || r.dpW <= dp)) return { ok:true }; if(eqv(x, a)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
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
  "un-see":"What a square centimetre is", "un-fill":"How many small squares fill a big one", "un-why":"Choosing a unit, with a reason", "un-sides":"Changing the sides first", "un-more":"Bigger or smaller number", "un-true":"Areas that are the same", "un-ord":"Areas in order of size", "un-about":"About how big it is", "un-up":"Into a bigger unit", "un-down":"Into a smaller unit", "un-part":"A part of a big square", "un-can":"Can that be right?", "un-two":"Sides in two different units", "un-cmp":"Comparing areas in different units", "un-fit":"How many fit", "un-side":"A missing side", "un-place":"Real places in hectares and km²", "un-job":"Areas in a job", "un-make":"Making a hectare", "un-asn":"Units of area: always, sometimes or never", "un-mis":"Units of area: explaining what went wrong",
  "bh-slide":"Finding the height with a set square", "bh-which":"Which line is the height", "bh-turn":"A base that isn’t at the bottom", "bh-atri":"The area of a triangle", "bh-apar":"The area of a parallelogram", "bh-pick":"Choosing the lengths you need", "bh-pair":"Two sides, two heights", "bh-lean":"What changes when a shape leans", "bh-many":"Shapes with the same area", "bh-drag":"Making a triangle with a given area", "bh-twice":"A triangle and a parallelogram", "bh-back":"A missing height", "bh-miss":"Working backwards from the area", "bh-three":"Three bases and three heights", "bh-double":"Changing the base and the height", "bh-path":"A path across a lawn", "bh-make":"Making a shape that fits", "bh-asn":"Base and height: always, sometimes or never", "bh-mis":"Base and height: explaining what went wrong",
  "kt-box":"Half of a box", "kt-rect":"A rectangle with the same area", "kt-diag":"The diagonals", "kt-turn":"Turning a trapezium into a rectangle", "kt-slide":"Sliding the place where the diagonals cross", "kt-area":"The area of a kite or a rhombus", "kt-trap":"The area of a trapezium", "kt-mid":"The middle width", "kt-sort":"Which way finds the area", "kt-pick":"Choosing the lengths you need", "kt-for":"What a length is for", "kt-drag":"Making a shape with a given area", "kt-missd":"A missing diagonal", "kt-top":"A missing top", "kt-both":"A rhombus, two ways", "kt-shrink":"Shrinking the top", "kt-same":"Shapes with the same area", "kt-past":"Other shapes with diagonals at a right angle", "kt-square":"A square from its diagonal", "kt-cut":"A kite cut from a sheet", "kt-bed":"Trapeziums in a job", "kt-make":"Making a shape that fits", "kt-asn":"Kites and trapeziums: always, sometimes or never", "kt-mis":"Kites and trapeziums: explaining what went wrong",
  "cs-sum":"Matching a sum and a picture", "cs-cut":"Choosing a cut that helps", "cs-len":"A side that isn’t written on it", "cs-join":"Joining pieces", "cs-move":"Moving a piece", "cs-front":"The front of a house", "cs-same":"One shape, one area", "cs-take":"Taking a piece away", "cs-use":"Choosing the lengths you need", "cs-draw":"Drawing your own cuts", "cs-job":"Areas in a job", "cs-back":"A missing length", "cs-twice":"A part that is counted twice", "cs-words":"Shapes described in words", "cs-make":"Making a shape to fit", "cs-asn":"Composite shapes: always, sometimes or never", "cs-mis":"Composite shapes: explaining what went wrong",
  "sc-frac":"What fraction of the circle", "sc-part":"The area of a part of a circle", "sc-rad":"The radius, and the square on it", "sc-sum":"Choosing a sum for a part of a circle", "sc-row":"Half of the arc × the radius", "sc-join":"Shapes joined to a part of a circle", "sc-cut":"Parts of circles cut out", "sc-twice":"Twice the angle, or twice the radius", "sc-job":"Parts of circles in a job", "sc-back":"Back to the angle, the radius or the arc", "sc-pi":"Answers in terms of π", "sc-make":"Making a sector to fit", "sc-asn":"Sectors: always, sometimes or never", "sc-mis":"Sectors: explaining what went wrong"
};
const SUB = {
  un:"Ten questions about units of area. An area is a number of squares, so think about how big the squares are.",
  bh:"Ten questions about triangles and parallelograms. Any side can be the base, and each side has its own height.",
  kt:"Ten questions about kites, rhombuses and trapeziums. Look for a rectangle with the same area.",
  cs:"Ten questions about shapes made of other shapes. One shape has one area, however you see it.",
  sc:"Ten questions about parts of circles, and shapes joined to them. What fraction of the circle is it?",
  mix:"Ten questions, two from each of the five area quizzes: units, heights, kites and trapeziums, composite shapes, and parts of circles."
};
const DESC = {
  un:{ sweet:"Small squares you can count, and mm², cm² and m². The model sits beside you.", mild:"Change between cm² and m², choose a unit and say why, and spot an area that can’t be right.", medium:"Hectares and km², decimals, and sides in two different units.", spicy:"No pictures to start from: missing sides, real places, and always, sometimes or never." },
  bh:{ sweet:"Slide a set square to find the height, with only the lengths you need. The model sits beside you.", mild:"Shapes are turned, and there is a length you don’t need.", medium:"Heights outside the triangle, missing heights, and three sides to choose from.", spicy:"Decimals, two steps, a path across a lawn, and always, sometimes or never." },
  kt:{ sweet:"Kites in their boxes, and trapeziums that turn into rectangles. The model sits beside you.", mild:"The parts of the diagonals, the middle width, and lengths you don’t need.", medium:"A missing diagonal, a missing top, and a rhombus in two ways.", spicy:"Past kites, a square from its diagonal, jobs to work out, and always, sometimes or never." },
  cs:{ sweet:"Cuts that are drawn for you, and only the lengths you need. The model sits beside you.", mild:"Take a piece away, choose a cut that helps, and spot a length you don’t need.", medium:"Draw your own cuts. Missing lengths, costs and decimals.", spicy:"Parts that are counted twice, only words, jobs with three shapes, and always, sometimes or never." },
  sc:{ sweet:"Halves, quarters and three quarters of a circle that you know. The model sits beside you.", mild:"Start from the radius or the diameter, and join a part of a circle to a shape.", medium:"Any angle, two ways to find a sector, wipers, fields and costs.", spicy:"In terms of π, back to the angle or the radius, and always, sometimes or never." },
  mix:{ sweet:"The first ideas from all five quizzes. The model sits beside you.", mild:"Turned shapes, lengths you don’t need, and a unit with a reason.", medium:"Decimals, hectares, missing lengths, your own cuts, and any angle.", spicy:"More than one step, no pictures to start from, and answers in terms of π." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg", "√":"sqrt", "π":"pi", "²":"sq", "^":"pow" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/\^/g, " xʸ ").replace(/=/g, " =");
const CALC_KEY = "mmt.areaQuiz.calc";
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
  const atLevel = () => allowed && !!Q.levelKey && (!lowL(Q.levelKey) || Q.items.some(z => z.cal1));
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
  Q.levelKey = k; Q.items = buildPaper(k); if(lowL(k)) Q.items.forEach(z => { z.calc = !!z.cal1; }); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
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
window.__ARQ__ = { tidyS, readX, readQ, wkRead, solveFor:e => true ? null : ({ v:vOf(e), best:bestW(e), min:pathK(e).length, q:"Solve " + EQ(e) + ".", why:() => chkS(e, vOf(e)), whyW:() => SOLVE(e) + chkS(e, vOf(e)), slip:(b, z) => slipOf(b.l + " = " + b.r, z) }), MMT_MATHBOX, scPcs:() => typeof scPcs === "undefined" ? null : scPcs, dimS:() => [SCW, SCH], Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
