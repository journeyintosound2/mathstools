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
ENG.hf = (function(HOOK){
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
     HOW MANY FORMULAS DO YOU NEED?: settings
     ===================================================================== */
  const STORE = "mmt.howManyFormulas.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Half the box", 2:"A rhombus", 3:"Shrink the top", 4:"One idea" };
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


  /* ================= relate/halves.js: shapes that are half of a box, and shapes that are a middle width × a height (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js, parts.js and heights.js. Lengths are in cm (or m), y up, and the scale is true.
       kiS        a shape made by two lines that cross at a right angle, in its box. State: { m:"ki", x how far across, y how far up, cx, cy where they cross (from the left, from the bottom), fx, fy the biggest box in this question (it keeps the scale)
                    box 0..1 the box · tn 0..1 its corners turned half a turn, onto the shape · dg 0..1 the two diagonals · q 0..1 the four small boxes · gr squares · ra right angle at the crossing · tk equal sides marked
                    bw, bh words for the box: along the bottom, and up the side · xl, yl words on the diagonals · pl:[left, right, down, up] words on their parts · sl:[bottom left, bottom right, top right, top left] words on the sides · mid words in the middle · wl the widest label
                    gh:[[cx, cy]] outlines with another crossing · hd handles · tx lines on top }
       wiS        one or two shapes on one line, each of which can turn into a rectangle. State: { m:"wi", it:[…], ex:[[x0, y0, x1, y1] room for each], wl, hd, tx }. An item is
                    { k:"z", a the top, b the bottom, h, x how far along the top starts, tn 0..1 the corners cut at the middles of the sides and turned, mn 0..1 the line across the middle, hh 0..1 the height, gr, al bl hl ml rl(the rectangle’s width) sl sr mid nm words, gh:[[a, b, h, x]] }: a parallelogram when a = b, a triangle when a = 0
                    { k:"k", x, y, cy, mv 0..1 its left half flipped into the gaps on the right, dg, gr, xl yl rl hl mid nm words }
       kiP, zP    the corners · zM the middle width · kiN(z) the name of a kiS shape · rcT(w, h, k) a small rectangle for a choice, with its two lengths ================= */
  const HVC = { off:"#ddd6fe", offE:"#6d28d9", box:"#64748b", mid:"#7c3aed", pale:"#f5f3ff" };
  const kiP = z => [[z.cx, 0], [z.x, z.cy], [z.cx, z.y], [0, z.cy]], zP = z => z.a < 1e-9 ? [[0, 0], [z.b, 0], [z.x, z.h]] : [[0, 0], [z.b, 0], [z.x + z.a, z.h], [z.x, z.h]], zM = z => (z.a + z.b) / 2;
  const eqN = (a, b) => Math.abs(a - b) < 1e-7, kiN = z => { const e = eqN(z.cx, 0) || eqN(z.cx, z.x) || eqN(z.cy, 0) || eqN(z.cy, z.y), v = eqN(z.cx, z.x / 2), h = eqN(z.cy, z.y / 2); return e ? "triangle" : v && h ? eqN(z.x, z.y) ? "square" : "rhombus" : v || h ? "kite" : ""; };
  const turnA = (p, c, a) => { const d = [p[0] - c[0], p[1] - c[1]], s = Math.sin(a), k = Math.cos(a); return [c[0] + d[0] * k - d[1] * s, c[1] + d[0] * s + d[1] * k]; };
  /* words beside a line: P the places along it (px), n which way to step off it. The other side is there too, if this one is taken */
  function labS(sp, key, w0, w1, t, P, n, fs, col, o){ o = o || {}; const w = w1 || w0; if(!w) return; const W = txW(w, fs), k = Math.abs(n[0]) * W / 2 + Math.abs(n[1]) * fs * .42 + G.u * (o.gap == null ? .5 : o.gap), at = (q, s) => [q[0] + n[0] * k * s, q[1] + n[1] * k * s + fs * .34], q = at(P[0], 1), AL = []; P.forEach((p, i) => { if(i){ const z = at(p, 1); AL.push({ x:z[0], y:z[1], pen:i * 2 }); } }); P.forEach((p, i) => { const z = at(p, -1); AL.push({ x:z[0], y:z[1], pen:(o.both ? 1 : 9) + i }); }); putL(sp, key, w0, w1, t, q[0], q[1], Object.assign({ fs, c:col, pri:o.pri || 4, alts:AL, o:o.o == null ? 1 : o.o }, o.bg ? { bg:o.bg } : {}, o.fix ? { fix:true, own:true } : {})); }
  /* a clear place for words inside a shape: off the lines, and off its edges */
  function clearP(Q, lines, w, f){
    const inQ = p => { let c = false; for(let i = 0, j = Q.length - 1; i < Q.length; j = i++) if((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; }, bx = bhBox(Q), mi = [(bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2], cost = p => { const b = { x0:p[0] - w, x1:p[0] + w, y0:p[1] - f * .95, y1:p[1] + f * .6 }; let s = 0; [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].forEach(z => { if(!inQ(z)) s += 60; }); lines.forEach(l => { if(onLine(l, b)) s += 45; }); return s + Math.hypot(p[0] - mi[0], p[1] - mi[1]) * .05; }, W = [];
    for(let i = 1; i < 14; i++) for(let j = 1; j < 11; j++){ const p = [lerp(bx[0], bx[2], i / 14), lerp(bx[1], bx[3], j / 11) + f * .3]; W.push([cost(p), p]); } W.sort((a, b) => a[0] - b[0]); const T = []; W.forEach(z => { if(T.length < 26 && !T.some(y => Math.hypot(y[1][0] - z[1][0], y[1][1] - z[1][1]) < G.u * 1.1)) T.push(z); }); return T;
  }
  const midS = (sp, key, w0, w1, t, Q, lines, f, op, col) => { if(!w0 && !w1) return; const T = clearP(Q, lines, txW(w1 || w0, f) / 2 + f * .3, f); putL(sp, key, w0, w1, t, T[0][1][0], T[0][1][1], { fs:f, c:col || HTC.edge, bg:"rgba(255,255,255,.88)", pri:2, o:op, alts:T.slice(1).map(z => ({ x:z[1][0], y:z[1][1], pen:z[0] - T[0][0] })) }); };
  const mkD = (M) => ({ pg:(Q, fill, st, sw, d, on) => `<polygon points="${ptL(Q.map(M))}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`, ln:(p, q, st, sw, d, on) => { const e = M(p), f = M(q); return `<line x1="${f1(e[0])}" y1="${f1(e[1])}" x2="${f1(f[0])}" y2="${f1(f[1])}" stroke="${st}" stroke-width="${f1(sw)}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}${on != null && on < 1 ? ` opacity="${on.toFixed(2)}"` : ""}/>`; }, grid:(x0, y0, x1, y1, on) => { let d = ""; for(let i = Math.ceil(x0 - 1e-6); i <= x1 + 1e-6; i++){ const e = M([i, y0]), f = M([i, y1]); d += `M${f1(e[0])} ${f1(e[1])}V${f1(f[1])}`; } for(let j = Math.ceil(y0 - 1e-6); j <= y1 + 1e-6; j++){ const e = M([x0, j]), f = M([x1, j]); d += `M${f1(e[0])} ${f1(e[1])}H${f1(f[0])}`; } return `<path d="${d}" stroke="#475569" stroke-width="1.1" fill="none" opacity="${(on * .5).toFixed(2)}"/>`; } });
  const lnP = (M, p, q) => { const e = M(p), f = M(q); return { x1:e[0], y1:e[1], x2:f[0], y2:f[1] }; };

  /* ---------------- half of a box ---------------- */
  function kiL(Z, b, u){ const fs = u * 1.18, side = Z.bh || Z.sl || Z.sd, mx = Math.min(b.w * .2, side ? txW(Z.wl || "10 cm", fs) + u * 1.15 : u * 1.2), mt = u * 1.1, mb = u * (Z.bw || Z.lo ? 2.2 : 1.2), S = Math.min((b.w - 2 * mx) / Z.fx, (b.h - mt - mb) / Z.fy), hh = Z.fy * S; return { S, cx:b.x + b.w / 2, cy:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2 }; }
  function kiS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "kt"), u = Math.min(G.u, b1.h / 11), la = kiL(A, b1, u), lb = A === B ? la : kiL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), n = k => lerp(+(A[k] || 0), +(B[k] || 0), t), x = n("x"), y = n("y"), cx = n("cx"), cy = n("cy"), X0 = lerp(la.cx, lb.cx, t), Y0 = lerp(la.cy, lb.cy, t), M = p => [X0 + (p[0] - x / 2) * S, Y0 - (p[1] - y / 2) * S], inv = z => [(z[0] - X0) / S + x / 2, (Y0 - z[1]) / S + y / 2], fs = u * 1.18, D = mkD(M), id = `k${G.W | 0}x${G.card ? 1 : 0}`, Z = { x, y, cx, cy }, K = kiP(Z), C = [cx, cy], lines = [], bx = n("box"), tn = n("tn"), dg = n("dg"), gr = n("gr"), q = n("q");
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`; const box = [[0, 0], [x, 0], [x, y], [0, y]];
    const fade = (k, f) => { const a = A[k], c = B[k]; if(JSON.stringify(a) === JSON.stringify(c)){ if(c) f(c, 1); } else { if(a) f(a, 1 - seg(t, 0, .4)); if(c) f(c, seg(t, .5, 1)); } };
    if(bx > .02) g += D.pg(box, HVC.pale, HVC.box, 2.2, "", bx);
    g += D.pg(K, HTC.fill, HTC.edge, 2.4);
    if(gr > .02) g += D.grid(0, 0, x, y, gr);
    /* the four corners of the box: right-angled triangles that share a side with the shape */
    if(bx > .02) [[[0, 0], K[0], K[3], -1], [[x, 0], K[0], K[1], 1], [[x, y], K[2], K[1], -1], [[0, y], K[2], K[3], 1]].forEach(z => { const c = [(z[1][0] + z[2][0]) / 2, (z[1][1] + z[2][1]) / 2], T = z.slice(0, 3).map(p => turnA(p, c, z[3] * Math.PI * tn)); if(areaP(T) > 1e-6) g += D.pg(T, HVC.off, HVC.offE, 2, "", bx * (tn > .001 ? .8 : .72)); });
    if(gr > .02 && bx > .02 && tn < .999) g += `<g opacity="${(1 - tn).toFixed(2)}">${D.grid(0, 0, x, y, gr * .7)}</g>`;
    g += D.pg(K, "none", HTC.edge, 2.6); K.forEach((p, i) => lines.push(lnP(M, p, K[(i + 1) % 4]))); if(bx > .5) g += D.pg(box, "none", HVC.box, 2.2, "", bx);
    fade("gh", (L, on) => L.forEach(z => { g += D.pg(kiP({ x, y, cx:z[0], cy:z[1] }), "none", "#64748b", 2.2, "7 5", on); }));
    if(q > .02) [[0, 0, cx, cy], [cx, 0, x, cy], [cx, cy, x, y], [0, cy, cx, y]].forEach(z => { g += D.pg([[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]], "none", HVC.offE, 3, "", q); });
    const lw = Math.max(3, u * .24); if(dg > .02){ g += D.ln([0, cy], [x, cy], HTC.base, lw, "", dg) + D.ln([cx, 0], [cx, y], HTC.ht, lw, "", dg); if(dg > .5) lines.push(lnP(M, [0, cy], [x, cy]), lnP(M, [cx, 0], [cx, y])); }
    fade("ra", (v, on) => { const l = cy < y * .5 ? 1 : -1; g += `<g opacity="${on.toFixed(2)}">${raS(M, C, [cx > x * .7 ? -1 : 1, 0], [0, l], u * .7, COL.ink)}</g>`; });
    fade("tk", (v, on) => { K.forEach((p, i) => { const e = M(p), f = M(K[(i + 1) % 4]), m = [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2], l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, d = [-(f[1] - e[1]) / l * u * .42, (f[0] - e[0]) / l * u * .42]; g += `<line x1="${f1(m[0] - d[0])}" y1="${f1(m[1] - d[1])}" x2="${f1(m[0] + d[0])}" y2="${f1(m[1] + d[1])}" stroke="${HTC.edge}" stroke-width="2.6" opacity="${on.toFixed(2)}"/>`; }); });
    g += "</g>"; sp.push(rawS("ki", g, { z:1, o:op, lines }));
    const pt = (a, c) => M([a, c]), row = (a, c, L) => L.map(k => pt(lerp(a[0], c[0], k), lerp(a[1], c[1], k)));
    const lo = Math.max(y - lb.cy * 0, 0); labS(sp, "kbw", A.bw, B.bw, t, [pt(x / 2, 0)], [0, 1], fs, HTC.base, { o:op, fix:true }); labS(sp, "kbh", A.bh, B.bh, t, [pt(x, y / 2)], [1, 0], fs, HTC.ht, { o:op, fix:true });
    labS(sp, "kxl", A.xl, B.xl, t, row([cx, cy], [x, cy], [.5, .36, .66]).concat(row([0, cy], [cx, cy], [.5, .36])), [0, cy > y * .5 ? 1 : -1], fs, HTC.base, { both:1, o:op }); labS(sp, "kyl", A.yl, B.yl, t, row([cx, cy > y * .5 ? 0 : cy], [cx, cy > y * .5 ? cy : y], [.5, .36, .64, .78, .24]), [1, 0], fs, HTC.ht, { both:1, o:op });
    const p0 = A.pl || [], p1 = B.pl || []; [[[0, cy], C, [0, -1], HTC.base], [C, [x, cy], [0, -1], HTC.base], [[cx, 0], C, [1, 0], HTC.ht], [C, [cx, y], [1, 0], HTC.ht]].forEach((z, i) => labS(sp, "kp" + i, p0[i], p1[i], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), z[2], fs, z[3], { both:1, o:op }));
    const s0 = A.sl || [], s1 = B.sl || []; [[K[3], K[0], -1, 1], [K[0], K[1], 1, 1], [K[1], K[2], 1, -1], [K[2], K[3], -1, -1]].forEach((z, i) => { const e = M(z[0]), f = M(z[1]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; labS(sp, "ks" + i, s0[i], s1[i], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), [z[2] * Math.abs(f[1] - e[1]) / l, z[3] * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op }); });
    midS(sp, "kmd", A.mid, B.mid, t, K.map(M), lines.slice(4), u * 1.45, op);
    if(!G.card){ G.ki = { M, inv, S, x, y }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("kd" + h.k, p, h.c || HTC.xx, u * .58)); }); }
  }

  /* ---------------- a width × a height: shapes that turn into rectangles ---------------- */
  const wiK = Z => Z.it.map(z => z.k).join("");
  function wiL(Z, b, u){ const fs = u * 1.18, n = Z.ex.length, m = txW(Z.wl || "10 cm", fs), gp = n > 1 ? m * 1.15 + u * .9 : 0, mx = Math.min(b.w * .16, m + u * .7), mt = u * 1.75, mb = u * (Z.nm ? 3.9 : 2.3), W = Z.ex.reduce((s, e) => s + e[2] - e[0], 0), Hh = Math.max(...Z.ex.map(e => e[3] - e[1])), S = Math.min((b.w - 2 * mx - (n - 1) * gp) / W, (b.h - mt - mb) / Hh), tw = W * S + (n - 1) * gp, hh = Hh * S; let x = b.x + (b.w - tw) / 2; const cy = b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2, y1 = cy + hh / 2, O = Z.ex.map(e => { const p = [x - e[0] * S, y1 + e[1] * S]; x += (e[2] - e[0]) * S + gp; return p; }); return { S, O }; }
  function wiS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "wt"), u = Math.min(G.u, b1.h / 11), la = wiL(A, b1, u), lb = A === B ? la : wiL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), fs = u * 1.18, lw = Math.max(3, u * .24), id = `w${G.W | 0}x${G.card ? 1 : 0}`; let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y)}" width="${f1(b0.w)}" height="${f1(b1.h)}"/></clipPath></defs><g clip-path="url(#${id})">`; const lines = [], words = []; if(!G.card) G.wi = { S, it:[] };
    B.it.forEach((c, i) => {
      const a = A.it[i], n = k => lerp(+(a[k] || 0), +(c[k] || 0), t), O = [lerp(la.O[i][0], lb.O[i][0], t), lerp(la.O[i][1], lb.O[i][1], t)], M = p => [O[0] + p[0] * S, O[1] - p[1] * S], inv = z => [(z[0] - O[0]) / S, (O[1] - z[1]) / S], D = mkD(M), gr = n("gr"), row = (p, q, L) => L.map(k => M([lerp(p[0], q[0], k), lerp(p[1], q[1], k)])), fade = (k, f) => { const x = a[k], y = c[k]; if(JSON.stringify(x) === JSON.stringify(y)){ if(y) f(y, 1); } else { if(x) f(x, 1 - seg(t, 0, .4)); if(y) f(y, seg(t, .5, 1)); } }, L9 = []; if(!G.card) G.wi.it.push({ M, inv });
      const W = (key, z, ...r) => words.push(() => labS(sp, `w${key}${i}`, a[z], c[z], t, ...r));
      if(c.k === "k"){
        const x = n("x"), y = n("y"), cy = n("cy"), cx = x / 2, mv = n("mv"), dg = n("dg"), R = [[cx, 0], [x, cy], [cx, y]], go = (p, up) => { const m = up ? (cy + y) / 2 : cy / 2; return [p[0] + cx * mv, m + (p[1] - m) * Math.cos(Math.PI * mv)]; }, U = [[cx, cy], [cx, y], [0, cy]].map(p => go(p, 1)), L = [[cx, cy], [cx, 0], [0, cy]].map(p => go(p, 0));
        if(gr > .02) g += D.grid(0, 0, x, y, gr * .55); g += D.pg(R, HTC.fill, HTC.edge, 2.4) + D.pg(U, mv > .001 ? HVC.off : HTC.fill, mv > .001 ? HVC.offE : HTC.edge, 2.2) + D.pg(L, mv > .001 ? HVC.off : HTC.fill, mv > .001 ? HVC.offE : HTC.edge, 2.2);
        if(mv < .5){ const K = [[cx, 0], [x, cy], [cx, y], [0, cy]]; K.forEach((p, j) => L9.push(lnP(M, p, K[(j + 1) % 4]))); }
        if(gr > .02) g += `<g opacity="${gr.toFixed(2)}">${D.grid(cx, 0, x, y, .55)}</g>`;
        if(dg > .02){ g += D.ln([lerp(0, cx, mv), cy], [x, cy], HTC.base, lw, "", dg * (1 - mv)) + D.ln([cx, 0], [cx, y], HTC.ht, lw, "", dg); if(mv < .5) L9.push(lnP(M, [0, cy], [x, cy])); L9.push(lnP(M, [cx, 0], [cx, y])); fade("ra", (v, on) => { g += `<g opacity="${(on * (1 - mv)).toFixed(2)}">${raS(M, [cx, cy], [1, 0], [0, cy < y / 2 ? 1 : -1], u * .7, COL.ink)}</g>`; }); }
        W("xl", "xl", row([cx, cy], [x, cy], [.5, .36, .66]).concat(row([0, cy], [cx, cy], [.5])), [0, cy > y * .5 ? 1 : -1], fs, HTC.base, { both:1, o:op }); W("yl", "yl", row([cx, cy > y * .5 ? 0 : cy], [cx, cy > y * .5 ? cy : y], [.5, .36, .64, .78]), [1, 0], fs, HTC.ht, { both:1, o:op }); W("rl", "rl", [M([cx + cx / 2, 0])], [0, 1], fs, HVC.mid, { o:op }); W("hl", "hl", [M([x, y / 2])], [1, 0], fs, HTC.ht, { o:op });
        const s0 = a.sl || [], s1 = c.sl || [], K = [[cx, 0], [x, cy], [cx, y], [0, cy]]; [[K[3], K[0], -1, 1], [K[0], K[1], 1, 1], [K[1], K[2], 1, -1], [K[2], K[3], -1, -1]].forEach((z, j) => { const e = M(z[0]), f = M(z[1]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; if(s0[j] || s1[j]) words.push(() => labS(sp, `ws${i}${j}`, s0[j], s1[j], t, row(z[0], z[1], [.5, .4, .6, .3, .7]), [z[2] * Math.abs(f[1] - e[1]) / l, z[3] * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op })); });
        words.push(() => midS(sp, "wmd" + i, a.mid, c.mid, t, (mv > .5 ? [[cx, 0], [x, 0], [x, y], [cx, y]] : K).map(M), L9.slice(mv < .5 ? 4 : 0), u * 1.4, op)); words.push(() => { if(a.nm || c.nm){ const p = M([mv > .5 ? cx * 1.5 : cx, 0]); putL(sp, "wnm" + i, a.nm, c.nm, t, p[0], p[1] + u * 3.35, { fs:u * 1.15, cls:"ui", c:COL.ink, fix:true, own:true, o:op }); } });
      } else {
        const Z = { a:n("a"), b:n("b"), h:n("h"), x:n("x") }, { a:ta, b:bb, h, x } = Z, tn = n("tn"), mn = n("mn"), hh = n("hh"), P = zP(Z), dx = bb - x - ta, ML = [x / 2, h / 2], MR = [(bb + x + ta) / 2, h / 2], cut = tn > .001;
        fade("gh", (L, on) => L.forEach(z => { g += D.pg(zP({ a:z[0], b:z[1], h:z[2], x:z[3] }), "none", "#64748b", 2.2, "7 5", on); }));
        const ex = c.k === "z" ? B.ex[i] : null; if(gr > .02 && ex) g += D.grid(Math.floor(ex[0]), 0, Math.ceil(ex[2]), Math.ceil(ex[3]), gr * .5);
        if(!cut) g += D.pg(P, HTC.fill, HTC.edge, 2.4); else {
          const BL = x > 0 ? [x / 2, 0] : [0, 0], TL = x > 0 ? [x, h] : [x / 2, h], BR = dx > 0 ? [MR[0], 0] : [bb, 0], TR = dx > 0 ? [x + ta, h] : [MR[0], h], pcs = []; g += D.pg(P, "none", "#94a3b8", 1.8, "6 5", tn) + D.pg([BL, BR, MR, TR, TL, ML], HTC.fill, HTC.edge, 2.4);
          if(Math.abs(x) > 1e-6) pcs.push([x > 0 ? [[0, 0], [x / 2, 0], ML] : [[x, h], [x / 2, h], ML], ML, -1]); if(Math.abs(dx) > 1e-6) pcs.push([dx > 0 ? [[bb, 0], [MR[0], 0], MR] : [[x + ta, h], [MR[0], h], MR], MR, 1]);
          pcs.forEach(p => { g += D.pg(p[0].map(z => turnA(z, p[1], p[2] * Math.PI * tn)), HVC.off, HVC.offE, 2.2); });
        }
        if(gr > .02) g += `<g opacity="${gr.toFixed(2)}">${D.grid(Math.floor(tn > .5 ? ML[0] : Math.min(0, x)), 0, Math.ceil(tn > .5 ? MR[0] : Math.max(bb, x + ta)), h, .5)}</g>`;
        const E = tn > .5 ? [[ML[0], 0], [MR[0], 0], [MR[0], h], [ML[0], h]] : P; E.forEach((p, j) => L9.push(lnP(M, p, E[(j + 1) % E.length]))); const nE = E.length;
        fade("bs", (v, on) => { g += D.ln([0, 0], [bb, 0], HTC.base, lw * 1.3, "", on * (1 - tn)); if(ta > .01) g += D.ln([x, h], [x + ta, h], HTC.base, lw * 1.3, "", on * (1 - tn)); });
        const hx = clamp(x, 0, Math.min(bb, x + ta + 1e-9)), sd = eqN(hx, 0) && eqN(x, 0) && tn < .5; if(hh > .02){ g += D.ln([hx, 0], [hx, h * hh], HTC.ht, lw, sd ? "" : "9 5"); L9.push(lnP(M, [hx, 0], [hx, h])); g += raS(M, [hx, 0], [hx > bb * .6 ? -1 : 1, 0], [0, 1], Math.min(u * .75, h * S * .3), HTC.ht); }
        if(mn > .02){ const m = (ML[0] + MR[0]) / 2, w = (MR[0] - ML[0]) / 2 * mn; g += D.ln([m - w, h / 2], [m + w, h / 2], HVC.mid, lw * 1.2); L9.push(lnP(M, ML, MR)); if(tn < .98) [ML, MR].forEach(p => { const e = M(p); g += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(u * .26)}" fill="#fff" stroke="${HVC.mid}" stroke-width="2.4" opacity="${mn.toFixed(2)}"/>`; }); }
        W("bl", "bl", [M([bb / 2, 0])], [0, 1], fs, HTC.base, { o:op }); W("al", "al", [M([x + ta / 2, h])], [0, -1], fs, HTC.base, { o:op }); W("rl", "rl", [M([(ML[0] + MR[0]) / 2, 0])], [0, 1], fs, HVC.mid, { o:op });
        W("hl", "hl", row([hx, 0], [hx, h], [.28, .2, .72, .8]), [sd ? -1 : 1, 0], fs, HTC.ht, { both:sd ? 0 : 1, o:op }); W("ml", "ml", row(ML, MR, [.5, .62, .38, .74, .26]), [0, -1], fs, HVC.mid, { both:1, o:op, gap:.35 });
        { const e = M([0, 0]), f = M([x, h]), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; W("sl", "sl", row([0, 0], [x, h], [.5, .62, .38]), [-Math.abs(f[1] - e[1]) / l, -(x >= 0 ? 1 : -1) * Math.abs(f[0] - e[0]) / l], fs, HTC.oth, { gap:.35, o:op }); const e2 = M([bb, 0]), f2 = M([x + ta, h]), l2 = Math.hypot(f2[0] - e2[0], f2[1] - e2[1]) || 1; W("sr", "sr", row([bb, 0], [x + ta, h], [.5, .62, .38]), [Math.abs(f2[1] - e2[1]) / l2, -(dx >= 0 ? 1 : -1) * Math.abs(f2[0] - e2[0]) / l2], fs, HTC.oth, { gap:.35, o:op }); }
        words.push(() => midS(sp, "wmd" + i, a.mid, c.mid, t, E.map(M), L9.slice(nE), u * 1.4, op)); words.push(() => { if(a.nm || c.nm){ const p = M([tn > .5 ? (ML[0] + MR[0]) / 2 : bb / 2, 0]); putL(sp, "wnm" + i, a.nm, c.nm, t, p[0], p[1] + u * 3.35, { fs:u * 1.15, cls:"ui", c:COL.ink, fix:true, own:true, o:op }); } });
      }
      lines.push(...L9);
    });
    g += "</g>"; sp.push(rawS("wi", g, { z:1, o:op, lines })); words.forEach(f => f()); if(!G.card && t >= 1) (B.hd || []).forEach(h => { const p = G.wi.it[h.i || 0].M(h.p); sp.push(hdlS("wd" + h.k, p, h.c || HTC.xx, u * .58)); });
  }
  /* a small rectangle for a choice. k: pixels for 1 cm, the same for all the choices, so that they can be compared */
  const rcT = (w, h, k, lw, lh) => { const W = w * k, Hh = h * k, x = 58 - W / 2, y = 27 - Hh / 2, tx = (X, Y, v, c, a) => `<text x="${f1(X)}" y="${f1(Y)}" font-size="15" font-weight="700" fill="${c}" text-anchor="${a}" style="font-family:var(--mathFont)">${v}</text>`; return `<svg viewBox="0 0 128 74" aria-hidden="true"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(W)}" height="${f1(Hh)}" fill="${HTC.fill}" stroke="${HTC.edge}" stroke-width="2"/>${tx(58, y + Hh + 16, lw, HVC.mid, "middle")}${tx(x + W + 5, y + Hh / 2 + 5, lh, HTC.ht, "start")}</svg>`; };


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
  /* the three ways an area is written here: half of a box, a middle width × a height, and the usual formula for a trapezium */
  const HX = (x, y) => `½ × ${N(x)} × ${N(y)}`, HXq = (x, y) => `${HX(x, y)} ${eqW(x * y / 2)} ${cm2(x * y / 2)}`, WH = (w, h) => `${N(w)} × ${N(h)}`, WHq = (w, h) => `${WH(w, h)} ${exN(w) ? eqW(w * h) : "≈"} ${cm2(w * h)}`, FT = (a, b, h) => `½ × (${N(a)} + ${N(b)}) × ${N(h)}`;

  /* =====================================================================
     THE QUESTIONS. Every area is worked out from the lengths, never typed in
     1  { k:"kb", x, y, cy } a kite in its box · { k:"kd", x, y, cy } the parts of its diagonals · { k:"km", A, x } one diagonal is missing · { k:"kq", x, y, cx, cy, r:[w, h, d] } any shape with diagonals that meet at a right angle
     2  { k:"sk", x, y, cy } slide the crossing · { k:"sr", x, y, s } a rhombus, with a side you don’t need · { k:"sb", x, y, s } a rhombus, two ways · { k:"ss", d } a square from its diagonal
     3  { k:"tg", a, b, h, x } cut and turn · { k:"tm", a, b, h, s } the middle width · { k:"tf", b, h } shrink the top · { k:"tk", A, b, h } the top is missing
     4  { k:"or", t, … } which rectangle? · { k:"wl", t, … } too many lengths · { k:"sm", A, t:[h], z:[h, b], v:[x] } three shapes with one area · { k:"wk", x, y } a kite cut from a sheet · { k:"wb", a, b, h, c } a garden bed
     x across, y up, cy how far up they cross. a the top, b the bottom, h how high
     ===================================================================== */
  const BANK = {
    kb:[[6, 8, 5], [8, 10, 7], [4, 10, 7], [6, 10, 6], [8, 6, 4], [10, 8, 5], [4, 6, 4], [10, 6, 4]],
    kd:[[8, 12, 9], [6, 10, 8], [10, 9, 6], [12, 10, 7], [6, 12, 8], [8, 9, 6], [10, 14, 9], [14, 10, 6]],
    km:[[40, 8], [24, 6], [45, 9], [30, 10], [36, 8], [54, 12], [35, 7], [42, 12]],
    kq:[[10, 8, 3, 5, [8, 6, 10]], [12, 9, 4, 6, [8, 6, 10]], [9, 8, 6, 3, [4, 3, 5]], [14, 10, 5, 7, [12, 5, 13]], [8, 9, 2, 4, [15, 8, 17]], [11, 6, 4, 4, [4, 3, 5]]],
    sk:[[6, 8, 6], [8, 6, 5], [4, 8, 6], [6, 10, 8], [8, 10, 8], [10, 8, 6]],
    sr:[[6, 8, 5], [10, 24, 13], [16, 12, 10], [24, 18, 15], [16, 30, 17], [12, 16, 10]],
    sb:[[6, 8, 5], [12, 16, 10], [18, 24, 15], [30, 40, 25], [9, 12, 7.5], [24, 32, 20], [15, 20, 12.5]],
    ss:[[10], [6], [8], [12], [14], [20]],
    tg:[[4, 8, 4, 2], [6, 10, 4, 2], [4, 10, 4, 4], [5, 9, 4, 2], [2, 8, 4, 2], [6, 12, 4, 4], [3, 7, 4, 2], [2, 10, 6, 4]],
    tm:[[6, 12, 4, 5], [8, 14, 4, 5], [8, 20, 8, 10], [10, 16, 4, 5], [9, 21, 8, 10], [15, 25, 12, 13], [12, 22, 12, 13]],
    tf:[[12, 5], [8, 5], [16, 4], [20, 6], [12, 7], [10, 6]],
    tk:[[45, 12, 5], [36, 12, 4], [40, 11, 5], [42, 9, 6], [60, 13, 6], [54, 14, 6], [39, 8, 6]],
    or:[["t", 8, 5, 3], ["z", 4, 8, 4, 2], ["k", 8, 6, 4], ["p", 6, 4, 2], ["t", 10, 4, 6], ["z", 2, 8, 4, 4], ["k", 6, 8, 5], ["z", 6, 10, 4, 2], ["t", 12, 4, 4], ["k", 4, 8, 6], ["p", 5, 4, 3], ["t", 6, 6, 2]],
    wl:[["k", 24, 14, 5, [13, 15]], ["z", 8, 11, 4, 5], ["k", 16, 21, 6, [10, 17]], ["z", 6, 12, 8, 10], ["k", 30, 28, 8, [17, 25]], ["z", 10, 15, 12, 13], ["k", 24, 21, 5, [13, 20]], ["z", 5, 14, 12, 15]],
    sm:[[24, [6], [12], [4, 8]], [36, [8], [9], [4, 12]], [30, [5], [6], [5, 8]], [48, [8], [12], [6, 10]], [20, [5], [10], [4, 7]], [60, [8], [10], [6, 13]]],
    wk:[[60, 90], [50, 80], [40, 70], [80, 100], [44, 60]], wb:[[4, 6, 3, 2], [5, 8, 2, 2], [3, 6, 2, 2], [6, 9, 3, 4], [4, 7, 4, 3]] };
  const orQ = z => z[0] === "k" ? { k:"or", t:"k", x:z[1], y:z[2], cy:z[3] } : z[0] === "z" ? { k:"or", t:"z", a:z[1], b:z[2], h:z[3], x:z[4] } : { k:"or", t:z[0], b:z[1], h:z[2], x:z[3], a:z[0] === "t" ? 0 : z[1] };
  const MKQ = {
    kb:z => ({ k:"kb", x:z[0], y:z[1], cy:z[2] }), kd:z => ({ k:"kd", x:z[0], y:z[1], cy:z[2] }), km:z => ({ k:"km", A:z[0], x:z[1] }), kq:z => ({ k:"kq", x:z[0], y:z[1], cx:z[2], cy:z[3], r:z[4].slice() }),
    sk:z => ({ k:"sk", x:z[0], y:z[1], cy:z[2] }), sr:z => ({ k:"sr", x:z[0], y:z[1], s:z[2] }), sb:z => ({ k:"sb", x:z[0], y:z[1], s:z[2] }), ss:z => ({ k:"ss", d:z[0] }),
    tg:z => ({ k:"tg", a:z[0], b:z[1], h:z[2], x:z[3] }), tm:z => ({ k:"tm", a:z[0], b:z[1], h:z[2], s:z[3] }), tf:z => ({ k:"tf", b:z[0], h:z[1] }), tk:z => ({ k:"tk", A:z[0], b:z[1], h:z[2] }),
    or:orQ, wl:z => z[0] === "k" ? { k:"wl", t:"k", x:z[1], y:z[2], cy:z[3], s:z[4].slice() } : { k:"wl", t:"z", a:z[1], b:z[2], h:z[3], s:z[4] }, sm:z => ({ k:"sm", A:z[0], t:z[1].slice(), v:z[2].slice(), z:z[3].slice() }), wk:z => ({ k:"wk", x:z[0], y:z[1] }), wb:z => ({ k:"wb", a:z[0], b:z[1], h:z[2], c:z[3] }) };
  const from = (k, bank) => MKQ[k](pick(BANK[bank || k]));
  const MIX = {
    1:{ sweet:() => from("kb"), mild:() => from("kd"), med:() => from("km"), spicy:() => from("kq") },
    2:{ sweet:() => from("sk"), mild:() => from("sr"), med:() => from("sb"), spicy:() => from("ss") },
    3:{ sweet:() => from("tg"), mild:() => from("tm"), med:() => from("tf"), spicy:() => from("tk") },
    4:{ sweet:() => from("or"), mild:() => from("wl"), med:() => from("sm"), spicy:() => from(pick(["wk", "wb"])) } };
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = MIX[tab][l](); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:MKQ.kb(BANK.kb[0]), mild:MKQ.kd(BANK.kd[0]), med:MKQ.km(BANK.km[0]), spicy:MKQ.kq(BANK.kq[0]) },
    2:{ sweet:MKQ.sk(BANK.sk[0]), mild:MKQ.sr(BANK.sr[0]), med:MKQ.sb(BANK.sb[0]), spicy:MKQ.ss(BANK.ss[0]) },
    3:{ sweet:MKQ.tg(BANK.tg[0]), mild:MKQ.tm(BANK.tm[0]), med:MKQ.tf(BANK.tf[0]), spicy:MKQ.tk(BANK.tk[0]) },
    4:{ sweet:MKQ.or(BANK.or[0]), mild:MKQ.wl(BANK.wl[0]), med:MKQ.sm(BANK.sm[0]), spicy:MKQ.wk(BANK.wk[0]) } };
  const OPEN = { 1:"sweet", 2:"sweet", 3:"med", 4:"sweet" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}; UL_ = q.k === "wb" ? "m" : "cm";
    switch(q.k){
      case "kb": case "kd": R.A = q.x * q.y / 2; R.B = q.x * q.y; break;
      case "km": R.B = 2 * q.A; R.y = R.B / q.x; R.cy = Math.round(R.y * .65); if(near(R.cy, R.y / 2)) R.cy = Math.round(R.y * .65) + 1; break;
      case "kq": R.A = q.x * q.y / 2; R.B = q.x * q.y; R.s = [hyp(q.cx, q.cy), hyp(q.x - q.cx, q.cy), hyp(q.x - q.cx, q.y - q.cy), hyp(q.cx, q.y - q.cy)]; R.ra = q.r[0] * q.r[1]; R.rw = q.r[2] * q.r[2] / 2; break;
      case "sk": R.A = q.x * q.y / 2; R.B = q.x * q.y; break;
      case "sr": R.A = q.x * q.y / 2; R.E = 4 * q.s; break;
      case "sb": R.A = q.x * q.y / 2; R.h = R.A / q.s; R.P = parS(q.s, q.s, R.h); R.r0 = 90 - Math.atan2(R.P[2][1], R.P[2][0]) * 180 / Math.PI; break;
      case "ss": R.A = q.d * q.d / 2; R.lo = Math.floor(Math.sqrt(R.A) + 1e-9); R.d2 = [6, 8, 10, 12].filter(z => z !== q.d)[hsh("d" + q.d) % 3]; R.A2 = R.d2 * R.d2 / 2; break;
      case "tg": R.m = (q.a + q.b) / 2; R.A = R.m * q.h; break;
      case "tm": R.m = (q.a + q.b) / 2; R.A = R.m * q.h; R.x = (q.b - q.a) / 2; R.E = q.a + q.b + 2 * q.s; break;
      case "tf": R.v = [q.b, q.b / 2, 0].map(a => ({ a, m:(a + q.b) / 2, A:(a + q.b) / 2 * q.h })); R.xx = a => (q.b - a) * .4 + (a / q.b) * q.b * .25; break;
      case "tk": R.m = q.A / q.h; R.a = 2 * R.m - q.b; R.b2 = q.b - 2; R.a2 = 2 * R.m - R.b2; break;
      case "or": if(q.t === "k"){ R.W = q.x / 2; R.H = q.y; R.big = q.x; } else { R.W = (q.a + q.b) / 2; R.H = q.h; R.big = q.b; } R.A = R.W * R.H; break;
      case "wl": if(q.t === "k"){ R.A = q.x * q.y / 2; R.E = 2 * (q.s[0] + q.s[1]); } else { R.m = (q.a + q.b) / 2; R.A = R.m * q.h; R.E = q.a + q.b + q.h + q.s; } break;
      case "sm": R.b = 2 * q.A / q.t[0]; R.y = 2 * q.A / q.v[0]; R.m = q.A / q.z[0]; R.a = 2 * R.m - q.z[1]; break;
      case "wk": R.A = q.x * q.y / 2; R.B = q.x * q.y; R.cy = Math.round(q.y * .65); break;
      case "wb": R.m = (q.a + q.b) / 2; R.A = R.m * q.h; R.g = R.A / q.c; R.n = Math.ceil(R.g - 1e-9); break;
    }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [];
  const Y = (words, why, svg) => svg ? [words, Yes(why), svg] : [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n });
  const callS = (add, q0, tip, st0, q, W, ok) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:ok || "a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));
  const TIP = { 1:"Move the crossing, and change the size of the box.", 2:"Pull the corners of the rhombus, and read its area two ways.", 3:"Drag the corners. Turn it into other shapes.", 4:"Play Same or Not? Decide before you work it out." };
  const gd = (v, z) => v === "a" ? z : null;
  /* the pictures: a shape in its box, a trapezium (or two), a kite on a line, and a rhombus that turns */
  const KI = (x, y, cx, cy, o) => Object.assign({ m:"ki", x, y, cx, cy, fx:x, fy:y, box:1, dg:0, tn:0, gr:0, tx:[""] }, o || {});
  const WI = (it, ex, o) => Object.assign({ m:"wi", it, ex, tx:[""] }, o || {}), TZ = (a, b, h, x, o) => Object.assign({ k:"z", a, b, h, x, tn:0, mn:0, hh:1, gr:0, bs:1 }, o || {}), KT = (x, y, cy, o) => Object.assign({ k:"k", x, y, cy, mv:0, dg:1, gr:0, ra:1 }, o || {});
  const BH = (P, o) => Object.assign({ m:"bh", P, b:0, h:0, tx:[""] }, o || {});
  /* ---------------- tab 1, Sweet: a kite in its box ---------------- */
  const HALF = { a:"Half of it", b:"More than half of it", c:"Less than half of it" };
  function stepsKb(add, q, R, set){
    const { x, y, cy } = q, { A, B } = R, gr = [x, y, cy].every(isInt) && x <= 14 && y <= 14 ? 1 : 0, F = o => KI(x, y, x / 2, cy, Object.assign({ gr, bw:cm(x), bh:cm(y) }, o || {})), D = o => F(Object.assign({ dg:1, bw:null, bh:null, xl:cm(x), yl:cm(y), ra:1, mid:cm2(A) }, o || {})), nm = kiN({ x, y, cx:x / 2, cy });
    if(set.what) callS(add, q, `The ${nm} touches all four sides of the box.`, F(), `How much of the box does the ${nm} cover?`, HALF);
    add("cu", "Turn the corners in", `Turn each corner of the box half a turn, so that it lands on the ${nm}.`, { dur:1900, st0:F({ tn:1 }), back:set.what ? calledBack("gs", HALF, "a") : undefined, ask:askD(`The four corners of the box are on the ${nm} now. What does that tell you?`, [Y(`The ${nm} is half of the box`, "the corners cover it exactly, so there are two equal amounts."), [`The ${nm} is a quarter of the box`, `It takes all four corners to cover the ${nm} once.`], [`The ${nm} is as big as the box`, "The corners are part of the box as well."]]), w:[SENT(`The corners cover the ${nm}, so it is half of the box.`, { gate:"cu" })] });
    add("ar", "Now the area", `The box is ${cm(x)} by ${cm(y)}.`, { dur:1100, st0:F(), ask:askD(`What is the area of the ${nm}?`, [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(B), `That is ${WH(x, y)}: the whole box.`], [cm2(x + y), `That adds ${N(x)} and ${N(y)}. Multiply them to find the box.`], ...(near(x + y, A) || near(x + y, B) ? [[cm2(A / 2), "That halves it twice."]] : [])]), stV:v => F({ mid:v === "a" ? cm2(A) : null }), fin:() => F({ mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("dg", `Find them on the ${nm}`, `${cm(x)} and ${cm(y)} are lengths on the ${nm} too.`, { dur:900, st0:D(), ask:askD("What are these two lines called?", [Y("Its diagonals", "they go from corner to corner, so they are as long as the box is wide and high."), ["Its sides", "The sides are the edges. Nobody has measured them."], ["Its base and its height", `${up1(nm === "kite" ? "a kite" : "this one")} stands on a corner here. It isn’t standing on a side.`]]), w:[SENT(`Area of a ${nm} = ½ × one diagonal × the other`, { gate:"dg" })] });
    if(set.tem) temS(add, `A student says the area is ${WH(x, y)}, because those are its two lengths. What would you say?`, [Y("That is the whole box", `the ${nm} is only half of it.`), ["That is right", `The corners of the box aren’t part of the ${nm}.`], [`It is ${N(x)} + ${N(y)}`, "An area counts squares. Adding two lengths makes a longer line."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Mild: the parts of the diagonals ---------------- */
  function stepsKd(add, q, R, set){
    const { x, y, cy } = q, { A, B } = R, lg = Math.max(cy, y - cy), F = o => KI(x, y, x / 2, cy, Object.assign({ box:0, dg:1, ra:1 }, o || {})), P0 = F({ pl:[cm(x / 2), cm(x / 2), cm(cy), cm(y - cy)] }), L = o => F(Object.assign({ xl:cm(x), yl:cm(y) }, o || {}));
    add("di", "How long are the diagonals?", "Each one goes from corner to corner.", { dur:700, st0:P0, ask:askD("How long are the two diagonals?", [Y(`${cm(x)} and ${cm(y)}`, `${N(x / 2)} + ${N(x / 2)}, and ${N(cy)} + ${N(y - cy)}.`), [`${cm(x / 2)} and ${cm(y)}`, `${cm(x / 2)} is only halfway across.`], [`${cm(x)} and ${cm(lg)}`, `${cm(lg)} is only the longer part of it.`]]), stV:v => v === "a" ? L() : P0, fin:() => L(), w:[LINE(`Diagonals: ${cm(x)} and ${cm(y)}`, { gate:"di" })] });
    add("qu", "Put it in a box", "The diagonals cut the box into four small boxes.", { dur:900, st0:L({ box:1, q:1 }), ask:askD("How much of each small box is the kite?", [Y("Half of it", "a side of the kite goes from corner to corner of each small box."), ["It is different for each one", "They are different sizes, and the kite is still half of each one."], ["A quarter of it", "A side of the kite cuts each small box into two equal triangles."]]), w:[SENT("Half of each small box, so half of the whole box.", { gate:"qu" })] });
    add("ar", "Now the area", `The whole box is ${cm(x)} by ${cm(y)}.`, { dur:700, st0:L({ box:1 }), ask:askD("What is the area of the kite?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(B), `That is ${WH(x, y)}: the whole box.`], [cm2(A / 2), "That halves it twice."]]), stV:v => L({ box:1, mid:v === "a" ? cm2(A) : null }), fin:() => L({ box:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    if(set.what) add("ez", "The easy way", "You can halve before you multiply.", { ask:askD(`What is an easy way to work out ${EL(HX(x, y))}?`, [Y(EL(WH(x / 2, y)), "halve one of them, and then multiply."), [EL(WH(x / 2, y / 2)), "That halves both of them, so it is only a quarter of the box."], [EL(`${N(x)} + ${N(y)}, then halve`), "The diagonals are multiplied, not added."]]), w:[LINE(EL(WHq(x / 2, y)), { gate:"ez" })] });
    if(set.tem) temS(add, "A student says you need the four sides to find the area of a kite. What would you say?", [Y("The two diagonals are enough", "they tell you the size of its box."), ["That is right", "You found the area, and nobody told you the sides."], ["You need the sides and the diagonals", "The sides are for how far it is round the kite."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Medium: one diagonal is missing ---------------- */
  function stepsKm(add, q, R, set){
    const { A, x } = q, { B, y, cy } = R, F = o => KI(x, y, x / 2, cy, Object.assign({ dg:1, ra:1, xl:cm(x), yl:"?", wl:cm(12.5), mid:cm2(A) }, o || {})), T = [`Box: ${cm2(B)}`, "g"], c2 = near(y - cy, y / 2) ? y * .25 : y - cy;
    add("bx", "Start with its box", "A kite is half of its box.", { dur:700, st0:F(), ask:askD("How big is the box around this kite?", [Y(cm2(B), "it is twice as big as the kite."), [cm2(A), "That is the kite."], [cm2(A / 2), "That is smaller than the kite, and the kite is inside the box."]]), stV:v => F({ tx:[v === "a" ? T : ""] }), fin:() => F({ tx:[T] }), w:[LINE(EL(`Box: 2 × ${N(A)} = ${cm2(B)}`), { gate:"bx" })] });
    add("di", "The other diagonal", `The box is ${cm(x)} wide.`, { st0:F({ tx:[T] }), ask:askD(`${EL(`${N(x)} × ? = ${N(B)}`)}. How long is the other diagonal?`, [Y(cm(y), `half of ${WH(x, y)} is ${N(A)}.`), [cm(y / 2), `${WH(x, y / 2)} is ${N(A)}. That is the kite, and you need its box.`], [cm(B - x), `That subtracts. ${N(x)} is multiplied by something to make ${N(B)}.`]]), stV:v => F({ tx:[T], yl:v === "a" ? cm(y) : "?" }), fin:() => F({ tx:[T], yl:cm(y) }), w:[LINE(EL(`${N(B)} ÷ ${N(x)} = ${cm(y)}`), { gate:"di", ans:true })] });
    if(set.what) add("an", "Is it the only one?", `Its diagonals are ${cm(x)} and ${cm(y)}.`, { st0:F({ yl:cm(y) }), ask:ms(1500, askD("Can a different kite have the same two diagonals?", [Y("Yes, and it has the same area", "move the place where they cross. The box stays the same."), ["Yes, but its area is different", "The box is the same, and a kite is always half of it."], ["No. The diagonals decide its shape", "They can cross in other places."]])), stV:v => v === "a" ? Object.assign(F({ yl:cm(y), gh:[[x / 2, cy]] }), { cy:c2 }) : F({ yl:cm(y) }), fin:() => Object.assign(F({ yl:cm(y), gh:[[x / 2, cy]] }), { cy:c2 }), w:[SENT("Same diagonals, so the same area.", { gate:"an" })] });
    if(set.tem) temS(add, `A student works out ${N(A)} ÷ ${N(x)}, and says the other diagonal is ${cm(A / x)}. What would you say?`, [Y("That is only half of it", `the box is twice as big as the kite, so start with ${N(B)}.`), ["That is right", `Check it: half of ${WH(x, A / x)} is only ${N(A / 2)}.`], [`It is ${N(A)} − ${N(x)}`, "The diagonals are multiplied, not added."]]);
    live(add, TIP[1]);
  }
  /* ---------------- tab 1, Spicy: past kites ---------------- */
  function stepsKq(add, q, R, set){
    const { x, y, cx, cy, r } = q, { A, B, ra, rw } = R, F = o => KI(x, y, cx, cy, Object.assign({ box:0, dg:1, ra:1, xl:cm(x), yl:cm(y) }, o || {})), Q = [[0, 0], [r[0], 0], [r[0], r[1]], [0, r[1]]], RC = o => BH(Q, Object.assign({ b:null, sl:[cm(r[0]), cm(r[1])], xl:[{ p:Q[0], q:Q[2], w:cm(r[2]), c:HTC.base, sd:1, k:.74 }, { p:Q[1], q:Q[3], w:cm(r[2]), c:HTC.ht, sd:1, k:.74 }] }, o || {}));
    add("nm", "Is it a kite?", "Its diagonals meet at a right angle.", { dur:700, st0:F(), ask:askD("Is this shape a kite?", [Y("No. None of its sides are equal", "a kite has two pairs of equal sides."), ["Yes, because its diagonals meet at a right angle", "A kite’s do, and one of them cuts the other in half as well."], ["Yes, because it has four corners", "Lots of shapes with four corners aren’t kites."]]), w:[SENT("It isn’t a kite.", { gate:"nm" })] });
    add("qu", "Put it in a box", "The diagonals still cut the box into four small boxes.", { dur:900, st0:F({ box:1, q:1 }), ask:ms(1900, askD("Is it still half of its box?", [Y("Yes", "each side cuts a small box in half, whatever its size."), ["No, because it isn’t a kite", "Look at one small box at a time. Where does the side go?"], ["You can’t tell without the sides", "You don’t need them. Look at one small box at a time."]])), stV:v => F({ box:1, q:v === "a" ? 0 : 1, tn:v === "a" ? 1 : 0 }), fin:() => F({ box:1, tn:1 }), w:[SENT("Half of each small box, so half of the whole box.", { gate:"qu" })] });
    add("ar", "Now the area", `The box is ${cm(x)} by ${cm(y)}.`, { dur:1100, st0:F({ box:1 }), ask:askD("What is the area of the shape?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(B), "That is the whole box."], [cm2(A / 2), "That halves it twice."]]), stV:v => F({ box:1, mid:v === "a" ? cm2(A) : null }), fin:() => F({ box:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("rt", "What if they don’t meet at a right angle?", `This rectangle is ${cm(r[0])} by ${cm(r[1])}. Its diagonals are both ${cm(r[2])}.`, { dur:900, st0:RC(), ask:askD(`Does ${EL(HX(r[2], r[2]))} give the area of the rectangle?`, [Y(`No. That is ${cm2(rw)}, and its area is ${cm2(ra)}`, "its diagonals don’t meet at a right angle, so they aren’t the width and height of a box."), [`Yes. Its area is ${cm2(rw)}`, `The rectangle is ${WH(r[0], r[1])} = ${cm2(ra)}.`], ["Yes. It works for any two diagonals", `Work out ${WH(r[0], r[1])}, and compare.`]]), stV:v => RC({ mid:v === "a" ? cm2(ra) : null }), fin:() => RC({ mid:cm2(ra) }), w:[SENT("½ × one diagonal × the other only works when they meet at a right angle.", { gate:"rt" })] });
    if(set.tem) temS(add, "A student says ½ × one diagonal × the other is only for kites. What would you say?", [Y("It worked for a shape that isn’t a kite", "all it needs is two diagonals that meet at a right angle."), ["That is right", "The first shape wasn’t a kite, and it worked."], ["It works for every shape with four sides", "It didn’t work for the rectangle."]]);
    live(add, TIP[1]);
  }

  /* ---------------- tab 2, Sweet: slide the crossing ---------------- */
  function stepsSk(add, q, R, set){
    const { x, y, cy } = q, { A, B } = R, F = (c, o) => KI(x, y, x / 2, c, Object.assign({ gr:1, dg:1, xl:cm(x), yl:cm(y) }, o || {})), W = { a:"It stays the same", b:"It is biggest when they cross in the middle", c:"It is smallest when they cross in the middle" };
    if(set.what) callS(add, q, `The diagonals are ${cm(x)} and ${cm(y)}.`, F(cy), `Slide the ${cm(x)} diagonal up and down. What happens to the area?`, W);
    add("md", "Slide it to the middle", "Now the diagonals cut each other in half.", { dur:1400, st0:F(y / 2, { gh:[[x / 2, cy]] }), ask:askD("What else can you call this kite now?", [Y("A rhombus", "all four of its sides are the same length."), ["A square", "Its corners aren’t right angles. The diagonals of a square are the same length."], ["A rectangle", "Its corners aren’t right angles."]]), stV:v => F(y / 2, { gh:[[x / 2, cy]], tk:v === "a" ? 1 : null }), fin:() => F(y / 2, { gh:[[x / 2, cy]], tk:1 }), w:[SENT("Crossing in the middle: a rhombus.", { gate:"md" })] });
    add("ar", "Its area now", "The box hasn’t changed.", { st0:F(y / 2, { tk:1 }), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("What is the area of the rhombus?", [Y(cm2(A), `it is still half of ${WH(x, y)}.`), [cm2(B), "That is the whole box."], [cm2(A / 2), "That halves it twice."]]), stV:v => F(y / 2, { tk:1, mid:v === "a" ? cm2(A) : null }), fin:() => F(y / 2, { tk:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("en", "Slide it to the end", "Now they meet right at the bottom.", { dur:1500, st0:F(0), ask:askD("What shape is it now?", [Y("A triangle", `the two bottom sides make one straight line. ${EL(HXq(x, y))} again.`), ["A kite", "A kite has four corners, and this has three."], ["A rhombus", "A rhombus has four corners, and this has three."]]), stV:v => F(0, { mid:v === "a" ? cm2(A) : null }), fin:() => F(0, { mid:cm2(A) }), w:[LINE(`Triangle: ${EL(HXq(x, y))}`, { gate:"en" })] });
    if(set.what) add("wy", "Why?", "A kite, a rhombus and a triangle.", { ask:askD("Why does the area never change?", [Y("The box stays the same, and the shape is always half of it", "only the crossing moves."), ["The sides stay the same length", "They change as it slides. It is the diagonals that stay the same."], ["It does change, but only a little", `It is ${EL(HX(x, y))} every time.`]]), w:[SENT("Same diagonals, so the same area.", { gate:"wy" })] });
    if(set.tem) temS(add, "A student says a triangle and a kite need different formulas. What would you say?", [Y("It is the same formula here", `${EL(HX(x, y))} is half of the box for both of them.`), ["That is right", `Look at the working. It is ${EL(HX(x, y))} each time.`], ["A triangle doesn’t need the half", "It does. It covers half of its box."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Mild: a side you don’t need ---------------- */
  function stepsSr(add, q, R, set){
    const { x, y, s } = q, { A, E } = R, F = o => KI(x, y, x / 2, y / 2, Object.assign({ box:0, dg:1, ra:1, tk:1, xl:cm(x), yl:cm(y), sl:[null, cm(s)] }, o || {}));
    add("wh", "Which two lengths?", "There are three lengths, and you only need two.", { dur:700, st0:F(), ask:askD("Which two lengths give the area of this rhombus?", [Y(`${cm(x)} and ${cm(y)}`, "they are its diagonals, and they meet at a right angle."), [`${cm(s)} and ${cm(s)}`, "Its sides don’t meet at a right angle. If they did, it would be a square."], [`${cm(s)} and ${cm(y)}`, `${cm(s)} is a side, and ${cm(y)} is a diagonal. They don’t meet at a right angle.`]]), stV:v => F({ box:v === "a" ? 1 : 0 }), fin:() => F({ box:1 }), w:[LINE(`Diagonals: ${cm(x)} and ${cm(y)}`, { gate:"wh" })] });
    add("ar", "Now the area", "A rhombus is a kite as well.", { st0:F({ box:1 }), ask:askD("What is the area of the rhombus?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(x * y), "That is the whole box."], [cm2(s * s), `That is ${WH(s, s)}: a square with sides of ${cm(s)}.`]]), stV:v => F({ box:1, mid:v === "a" ? cm2(A) : null }), fin:() => F({ box:1, mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar", ans:true })] });
    add("fo", `What is the ${cm(s)} for?`, "All four sides are the same.", { ask:askD(`When would you need the ${cm(s)}?`, [Y("To find how far it is round the rhombus", `its perimeter is 4 × ${N(s)} = ${cm(E)}.`), ["To find the area more exactly", `${EL(HX(x, y))} is exact already.`], ["Never. It is a mistake", "It is a real length. It answers a different question."]]), w:[LINE(`Perimeter: ${EL(`4 × ${N(s)} = ${cm(E)}`)}`, { gate:"fo" })] });
    if(set.what) add("sq", `Why isn’t it ${WH(s, s)}?`, `A square with sides of ${cm(s)} has an area of ${cm2(s * s)}.`, { ask:askD("Why does the rhombus have less area than that square?", [Y(`It leans, so it isn’t ${cm(s)} high`, "push a square over, and its sides stay the same, but it gets lower."), ["Its sides are shorter", `All of its sides are ${cm(s)}, the same as the square.`], ["It has more area, not less", `The rhombus is ${cm2(A)}, and the square is ${cm2(s * s)}.`]]) });
    if(set.tem) temS(add, "A student multiplies all three lengths. What would you say?", [Y("An area only needs two of them", "one across and one up, and then the half."), ["That is right, because they are all there", "You can be given more than you need."], ["Add them instead", "That doesn’t count squares."]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Medium: a rhombus, two ways ---------------- */
  function stepsSb(add, q, R, set){
    const { x, y, s } = q, { A, h, P, r0 } = R, mi = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2], un = (a, b) => { const l = hyp(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, sl = [cm(s)], D = o => BH(P, Object.assign({ b:null, rot:r0, fit:[r0, 0], sl, xl:[{ p:P[3], q:P[1], w:cm(x), c:HTC.base, sd:1, k:.74, r:{ p:mi, d:un(mi, P[1]), n:un(mi, P[2]) } }, { p:P[0], q:P[2], w:cm(y), c:HTC.ht, sd:1, k:.74 }] }, o || {})), T = o => BH(P, Object.assign({ fit:[r0, 0], sl, h:1, hl:"?", wl:cm(12.5), mid:cm2(A) }, o || {}));
    add("ar", "Start with its diagonals", "A rhombus is a kite.", { dur:700, st0:D({ wl:cm(12.5) }), ask:askD("What is the area of this rhombus?", [Y(cm2(A), `half of ${WH(x, y)}.`), [cm2(x * y), "That is the whole box."], [cm2(s * s), `That is a square with sides of ${cm(s)}.`]]), stV:v => D({ wl:cm(12.5), mid:v === "a" ? cm2(A) : null }), fin:() => D({ wl:cm(12.5), mid:cm2(A) }), w:[LINE(EL(HXq(x, y)), { gate:"ar" })] });
    add("ba", "It is a parallelogram too", "Turn the page, so that a side is at the bottom.", { dur:1500, st0:T({ h:0, hl:null }), ask:askD("What is the formula for the area of a parallelogram?", [Y("Base × height", `any side can be the base, and they are all ${cm(s)}.`), ["Side × side", "That only works when it stands straight up."], ["½ × base × height", "That is a triangle."]]), w:[SENT("Any parallelogram: base × height.", { gate:"ba" })] });
    add("hi", "Same shape, same area", `The base is ${cm(s)}.`, { st0:T(), ask:ms(1700, askD(`${EL(`${N(s)} × ? = ${N(A)}`)}. How high is it?`, [Y(cm(h), `${WH(s, h)} = ${N(A)}.`), [cm(s), `Then it would be a square: ${WH(s, s)} = ${N(s * s)}.`], [cm(h / 2), `${WH(s, h / 2)} is only ${N(A / 2)}.`]])), stV:v => v === "a" ? T({ hl:cm(h), sq:{ at:ftP(P, 0) } }) : T(), fin:() => T({ hl:cm(h), sq:{ at:ftP(P, 0) } }), w:[LINE(EL(`${N(A)} ÷ ${N(s)} = ${cm(h)}`), { gate:"hi", ans:true })] });
    if(set.what) add("wy", "Two formulas, one area", `${HX(x, y)}, and ${WH(s, h)}.`, { st0:T({ hl:cm(h) }), ask:askD("Which one is the right formula for a rhombus?", [Y("Both of them", "it is a kite and a parallelogram. Use the lengths that you have."), ["Only the one with the diagonals", `${WH(s, h)} is ${N(A)} as well.`], ["Only base × height", `${EL(HX(x, y))} is ${N(A)} as well.`]]), w:[SENT("One shape has one area. Use the lengths that you have.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says it is ${cm(s)} high, because all of its sides are ${cm(s)}. What would you say?`, [Y("That is only true for a square", `this one leans, so it is only ${cm(h)} high.`), ["That is right", `Then its area would be ${cm2(s * s)}, and it is ${cm2(A)}.`], [`It is ${cm(y)} high, like its diagonal`, `The ${cm(y)} diagonal leans now. It is longer than the height.`]]);
    live(add, TIP[2]);
  }
  /* ---------------- tab 2, Spicy: a square from its diagonal ---------------- */
  function stepsSs(add, q, R, set){
    const { d } = q, { A, lo, d2, A2 } = R, f = Math.max(d, d2), F = o => KI(d, d, d / 2, d / 2, Object.assign({ box:0, dg:1, ra:1, tk:1, xl:cm(d), fx:f, fy:f }, o || {})), E = o => KI(d2, d2, d2 / 2, d2 / 2, Object.assign({ box:0, dg:1, ra:1, tk:1, xl:"?", fx:f, fy:f, mid:cm2(A2) }, o || {}));
    add("kn", "A square on its corner", "Only one diagonal has been measured.", { dur:700, st0:F(), ask:askD("How long is the other diagonal?", [Y(cm(d), "a square looks the same when you give it a quarter turn."), [`More than ${cm(d)}`, "Give the square a quarter turn. Does it look different?"], ["You can’t tell", "You can, because it is a square. Give it a quarter turn."]]), stV:v => F({ yl:v === "a" ? cm(d) : null }), fin:() => F({ yl:cm(d) }), w:[LINE(`Both diagonals are ${cm(d)}`, { gate:"kn" })] });
    add("ar", "Now the area", "A square is a kite as well.", { st0:F({ yl:cm(d), box:1 }), ask:askD("What is the area of the square?", [Y(cm2(A), `it is half of its box, ${WH(d, d)}.`), [cm2(d * d), "That is the box around it."], [cm2(A / 2), `That is ${WH(d / 2, d / 2)}, and ${cm(d / 2)} is half of a diagonal. It isn’t a side.`]]), stV:v => F({ yl:cm(d), box:1, mid:v === "a" ? cm2(A) : null }), fin:() => F({ yl:cm(d), box:1, mid:cm2(A) }), w:[LINE(EL(HXq(d, d)), { gate:"ar", ans:true })] });
    if(set.what) add("sd", "How long are its sides?", `Side × side has to make ${N(A)}.`, { ask:askD("How long is each side of the square?", [Y(`Between ${cm(lo)} and ${cm(lo + 1)}`, `${WH(lo, lo)} = ${N(lo * lo)}, and ${WH(lo + 1, lo + 1)} = ${N((lo + 1) * (lo + 1))}.`), [`Exactly ${cm(d / 2)}`, `${WH(d / 2, d / 2)} is only ${N(d * d / 4)}.`], [`Exactly ${cm(A / 2)}`, `${WH(A / 2, A / 2)} is ${N(A * A / 4)}. The side is multiplied by itself, not by 2.`]]), w:[LINE(`Side: between ${cm(lo)} and ${cm(lo + 1)}`, { gate:"sd" })] });
    add("bk", "Now go backwards", `Another square has an area of ${cm2(A2)}.`, { dur:1100, st0:E(), ask:askD("How long is its diagonal?", [Y(cm(d2), `its box is ${N(2 * A2)}, and that is ${WH(d2, d2)}.`), [cm(d2 / 2), `Half of ${WH(d2 / 2, d2 / 2)} is only ${N(d2 * d2 / 8)}.`], [cm(A2 / 2), `Half of ${WH(A2 / 2, A2 / 2)} is ${N(A2 * A2 / 8)}.`]]), stV:v => E(v === "a" ? { xl:cm(d2), box:1 } : {}), fin:() => E({ xl:cm(d2), box:1 }), w:[LINE(EL(`2 × ${N(A2)} = ${N(2 * A2)} = ${WH(d2, d2)}`)), LINE(`Diagonal: ${cm(d2)}`, { gate:"bk", ans:true })] });
    if(set.tem) temS(add, "A student says you can’t find the area of a square without its side. What would you say?", [Y("One diagonal is enough", "it gives you the box, and the square is half of it."), ["That is right", `You found ${cm2(A)}, and nobody measured a side.`], ["You need both diagonals and a side", "The diagonals are equal, and you didn’t need the side."]]);
    live(add, TIP[2]);
  }

  /* ---------------- tab 3, Sweet: cut and turn ---------------- */
  const exT = (a, b, h, x) => [Math.min(0, x), 0, Math.max(b, x + a), h];
  function stepsTg(add, q, R, set){
    const { a, b, h, x } = q, { m, A } = R, gr = [a, b, h, x, m].every(isInt) && b <= 14 && h <= 10 ? 1 : 0, F = o => WI([TZ(a, b, h, x, Object.assign({ gr, al:cm(a), bl:cm(b), hl:cm(h) }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) }), C = o => F(Object.assign({ tn:1, mn:1, al:null, bl:null }, o || {})), W = { a:`${cm(m)} by ${cm(h)}`, b:`${cm(b)} by ${cm(h)}`, c:`${cm(a)} by ${cm(h)}` };
    if(set.what) callS(add, q, `The top is ${cm(a)}, and the bottom is ${cm(b)}.`, F(), "Which rectangle has the same area as this trapezium?", W);
    add("cu", "Cut and turn", "Cut straight down from the middle of each sloping side. Turn the corners up.", { dur:1900, st0:C(), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("It is a rectangle now. How wide is it?", [Y(cm(m), `halfway between ${N(a)} and ${N(b)}.`), [cm(b), "The corners came off the bottom, so it is narrower than that."], [cm(a), "The corners went on at the top, so it is wider than that."]]), stV:v => C({ rl:v === "a" ? cm(m) : null }), fin:() => C({ rl:cm(m) }), w:[LINE(`Middle width: ${cm(m)}`, { gate:"cu" })] });
    add("ar", "Now the area", `It is ${cm(h)} high.`, { st0:C({ rl:cm(m) }), ask:askD("What is the area?", [Y(cm2(A), `${WH(m, h)}.`), [cm2(b * h), `That is ${WH(b, h)}, as wide as the bottom.`], [cm2(a * h), `That is ${WH(a, h)}, as wide as the top.`]]), stV:v => C({ rl:cm(m), mid:v === "a" ? cm2(A) : null }), fin:() => C({ rl:cm(m), mid:cm2(A) }), w:[LINE(EL(WHq(m, h)), { gate:"ar", ans:true })] });
    add("wy", "Turn them back", `Halfway up, the trapezium is ${cm(m)} wide.`, { dur:1500, st0:F({ mn:1, ml:cm(m) }), ask:askD("Why is the middle halfway between the top and the bottom?", [Y("What came off the bottom went on at the top", "one end lost as much as the other end gained."), ["The two sloping sides are the same length", "It works when they are different as well. Try it in Explore."], ["The top is half of the bottom", "It doesn’t have to be. It works for any top and bottom."]]), w:[SENT("Area = the middle width × the height", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says the area is ${WH(b, h)}, because it is ${cm(b)} long. What would you say?`, [Y("It is only that wide at the bottom", `it gets narrower as you go up. In the middle it is ${cm(m)}.`), ["That is right", "Put that rectangle around it. It has empty corners at the top."], [`It is ${WH(a, h)}`, "It is only that wide at the top."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Mild: the middle width, and the usual formula ---------------- */
  function stepsTm(add, q, R, set){
    const { a, b, h, s } = q, { m, A, x, E } = R, F = o => WI([TZ(a, b, h, x, Object.assign({ al:cm(a), bl:cm(b), hl:cm(h), sr:cm(s), mn:1 }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) });
    add("mw", "The middle width", `Halfway up, its width is halfway between ${cm(a)} and ${cm(b)}.`, { dur:700, st0:F({ ml:"?" }), ask:askD("How wide is it halfway up?", [Y(cm(m), `add ${N(a)} and ${N(b)}, and halve.`), [cm(a + b), "That is the top and the bottom together. Halve it."], [cm(b - a), "That is how much longer the bottom is."]]), stV:v => F({ ml:v === "a" ? cm(m) : "?" }), fin:() => F({ ml:cm(m) }), w:[LINE(`Middle: ${EL(`(${N(a)} + ${N(b)}) ÷ 2 = ${cm(m)}`)}`, { gate:"mw" })] });
    add("ar", "Now the area", "The middle width × the height.", { st0:F({ ml:cm(m) }), ask:askD("What is the area of the trapezium?", [Y(cm2(A), `${WH(m, h)}.`), [cm2((a + b) * h), "That uses the top and the bottom together. Halve it."], [cm2(m * s), `${cm(s)} is the sloping side. It is only ${cm(h)} high.`]]), stV:v => F({ ml:cm(m), mid:v === "a" ? cm2(A) : null }), fin:() => F({ ml:cm(m), mid:cm2(A) }), w:[LINE(EL(WHq(m, h)), { gate:"ar", ans:true })] });
    add("fo", "The usual formula", `You will also see it written ${FT(a, b, h)}.`, { st0:F({ ml:cm(m), mid:cm2(A) }), ask:askD(`Which part of ${EL(FT(a, b, h))} is the middle width?`, [Y(EL(`½ × (${N(a)} + ${N(b)})`), `add them, and halve: ${N(m)}.`), [EL(`(${N(a)} + ${N(b)})`), `That is ${N(a + b)}: the top and the bottom together.`], [EL(`½ × ${N(h)}`), "That is half of the height."]]), w:[LINE(EL(`${FT(a, b, h)} = ${cm2(A)}`), { gate:"fo" }), SENT(`${EL("½(<i>a</i> + <i>b</i>)<i>h</i>")} is the middle width × the height.`, { gate:"fo" })] });
    if(set.what) add("pe", `What is the ${cm(s)} for?`, "Both sloping sides are the same here.", { ask:askD(`When would you need the ${cm(s)}?`, [Y("To find how far it is round the trapezium", `its perimeter is ${N(a)} + ${N(s)} + ${N(b)} + ${N(s)} = ${cm(E)}.`), ["To find the area more exactly", `${EL(WH(m, h))} is exact already.`], ["Never. It is a mistake", "It is a real length. It answers a different question."]]), w:[LINE(`Perimeter: ${cm(E)}`, { gate:"pe" })] });
    if(set.tem) temS(add, `A student says the area is ${WH(b, h)}, because the base is ${cm(b)}. What would you say?`, [Y("It is only that wide at the bottom", `it gets narrower as you go up. Its middle width is ${cm(m)}.`), ["That is right", "That is a parallelogram, with a top as long as its bottom."], [`It is ½ × ${WH(b, h)}`, "That is a triangle, with a top of 0."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Medium: shrink the top ---------------- */
  function stepsTf(add, q, R, set){
    const { b, h } = q, V = R.v, ex = [0, 0, b * 1.25, h], F = (i, o, g) => WI([TZ(V[i].a, b, h, R.xx(V[i].a), Object.assign({ al:i === 2 ? null : cm(V[i].a), bl:cm(b), hl:cm(h), mn:1 }, o || {}))], [ex], Object.assign({ wl:cm(12.5), tx:[""] }, g || {})), D = (i, o) => F(i, Object.assign({ ml:cm(V[i].m), mid:cm2(V[i].A) }, o || {})), wk = i => `Top ${cm(V[i].a)}: ${EL(WHq(V[i].m, h))}`;
    add("pa", "The top is as long as the bottom", "It is a parallelogram, and it is the same width all the way up.", { dur:700, st0:F(0, { ml:cm(b) }), ask:askD("What is its area?", [Y(cm2(V[0].A), `${WH(b, h)}.`), [cm2(V[2].A), "That halves it. A triangle would need the half."], [cm2(b + h), "That adds the two lengths. Multiply them."]]), stV:v => v === "a" ? D(0) : F(0, { ml:cm(b) }), fin:() => D(0), w:[LINE(wk(0), { gate:"pa" })] });
    add("hf", "Shrink the top", `Now the top is ${cm(b / 2)}, and it is a trapezium.`, { dur:1300, st0:F(1, { ml:"?" }), ask:askD("How wide is it in the middle now?", [Y(cm(V[1].m), `halfway between ${N(b / 2)} and ${N(b)}.`), [cm(b / 2), "That is the top. The middle is wider."], [cm(b), "That is the bottom. The middle is narrower."]]), stV:v => v === "a" ? D(1) : F(1, { ml:"?" }), fin:() => D(1), w:[LINE(wk(1), { gate:"hf" })] });
    if(set.what) add("ha", "Is that half?", `The top was ${cm(b)}. Now it is ${cm(b / 2)}, and that is half as long.`, { st0:D(1), ask:askD("Is the area half of what it was?", [Y("No, it is more than half", `it was ${cm2(V[0].A)}, and it is ${cm2(V[1].A)}. The bottom is as long as before.`), ["Yes, because the top is half as long", "Only the top has changed. The bottom is as long as before."], ["No, it is less than half", `Half of ${N(V[0].A)} is ${N(V[2].A)}, and it is ${N(V[1].A)} now.`]]) });
    add("ze", "Shrink it to nothing", "Now the top is 0, and it is a triangle.", { dur:1300, st0:F(2, { ml:"?" }), ask:askD("How wide is the triangle in the middle?", [Y(cm(V[2].m), `halfway between 0 and ${N(b)}.`), [cm(0), "That is the top. Halfway up it is wider than that."], [cm(b), "That is the bottom. The middle is narrower."]]), stV:v => v === "a" ? D(2) : F(2, { ml:"?" }), fin:() => D(2), w:[LINE(wk(2), { gate:"ze" })] });
    add("on", "How many formulas?", "A parallelogram, a trapezium and a triangle.", { st0:D(2), ask:askD("How many formulas did you need for the three shapes?", [Y("One: the middle width × the height", "you did the same thing every time."), ["Three: one for each shape", "Look at the working. It is the same each time."], ["Two: a triangle needs its own", `${EL(HX(b, h))} is ${N(V[2].A)} too, because half of the base is its middle width.`]]), w:[SENT("One idea: the middle width × the height", { gate:"on", ans:true })] });
    if(set.tem) temS(add, "A student says a triangle has no middle width, because it has no top. What would you say?", [Y("Its top is 0", `halfway between 0 and ${N(b)} is ${N(b / 2)}.`), ["That is right", "Look halfway up. It is still that wide."], ["Its middle width is the same as its base", "It gets narrower as you go up."]]);
    live(add, TIP[3]);
  }
  /* ---------------- tab 3, Spicy: the top is missing ---------------- */
  function stepsTk(add, q, R, set){
    const { A, b, h } = q, { m, a, b2, a2 } = R, x = (b - a) * .4, F = o => WI([TZ(a, b, h, x, Object.assign({ al:"?", bl:cm(b), hl:cm(h), mid:cm2(A) }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) }), M = o => F(Object.assign({ mn:1, ml:cm(m) }, o || {})), x2 = (b2 - a2) * .4, Q = o => WI([TZ(a2, b2, h, x2, Object.assign({ al:"?", bl:cm(b2), hl:cm(h), mn:1, ml:cm(m), gh:[[a, b, h, x]] }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) });
    add("mi", "The middle width first", "The middle width × the height is the area.", { dur:700, st0:F({ mn:1, ml:"?" }), ask:askD(`${EL(`? × ${N(h)} = ${N(A)}`)}. How wide is it in the middle?`, [Y(cm(m), `${N(A)} ÷ ${N(h)}.`), [cm(2 * m), "That is the top and the bottom together."], [cm(A - h), "That subtracts. The width is multiplied by the height."]]), stV:v => F({ mn:1, ml:v === "a" ? cm(m) : "?" }), fin:() => M(), w:[LINE(`Middle: ${EL(`${N(A)} ÷ ${N(h)} = ${cm(m)}`)}`, { gate:"mi" })] });
    add("to", "Now the top", `${cm(m)} is halfway between the top and the ${cm(b)} bottom.`, { st0:M(), ask:askD("How long is the top?", [Y(cm(a), `${N(b)} − ${N(b - m)} = ${N(m)}, and ${N(m)} − ${N(b - m)} = ${N(a)}.`), [cm(b - m), `That is how far it is from ${N(b)} to ${N(m)}. Go down by the same again from ${N(m)}.`], [cm((m + b) / 2), `That is halfway between ${N(m)} and ${N(b)}. The ${N(m)} has to be in the middle.`]]), stV:v => M({ al:v === "a" ? cm(a) : "?" }), fin:() => M({ al:cm(a) }), w:[LINE(`Top: ${cm(a)}`, { gate:"to", ans:true })] });
    add("fo", "With the usual formula", `${FT(1, b, h).replace("(1 ", "(? ")} = ${N(A)}`, { ask:askD(`${EL(`${FT(1, b, h).replace("(1 ", "(? ")} = ${N(A)}`)}. What does ? + ${N(b)} have to be?`, [Y(N(2 * m), `half of ${N(2 * m)} is ${N(m)}, and ${WH(m, h)} = ${N(A)}.`), [N(m), `Then half of it is only ${N(m / 2)}.`], [N(A), "That is the area."]]), w:[LINE(EL(`${FT(a, b, h)} = ${cm2(A)}`), { gate:"fo" })] });
    if(set.what) add("mo", "Another one with the same area", `Make the bottom ${cm(2)} shorter. Keep the height, and the area.`, { dur:1100, st0:Q(), ask:askD("How long does the top have to be now?", [Y(cm(a2), `the middle width stays ${cm(m)}, so one end gains what the other loses.`), [cm(a), `Then the middle would be ${cm(m - 1)}.`], [cm(a - 2), "Then both ends are shorter, and the area is less."]]), stV:v => Q({ al:v === "a" ? cm(a2) : "?" }), fin:() => Q({ al:cm(a2) }), w:[SENT("Same middle width and same height, so the same area.", { gate:"mo" })] });
    if(set.tem) temS(add, `A student works out ${N(A)} ÷ ${N(h)} = ${N(m)}, and says the top is ${cm(m)}. What would you say?`, [Y(`${cm(m)} is the middle width`, "the top is as far below it as the bottom is above it."), ["That is right", `Then the middle would be halfway between ${N(m)} and ${N(b)}.`], [`The top is ${cm(2 * m)}`, "That is the top and the bottom together."]]);
    live(add, TIP[3]);
  }

  /* ---------------- tab 4, Sweet: which rectangle? ---------------- */
  const NMS = { t:"triangle", z:"trapezium", p:"parallelogram", k:"kite" };
  function stepsOr(add, q, R, set){
    const t = q.t, { W, H, A } = R, nm = NMS[t], K = t === "k", ex = K ? [0, 0, q.x, q.y] : exT(q.a, q.b, q.h, q.x), S0 = o => WI([K ? KT(q.x, q.y, q.cy, Object.assign({ gr:1, xl:cm(q.x), yl:cm(q.y) }, o || {})) : TZ(q.a, q.b, q.h, q.x, Object.assign({ gr:1, bl:cm(q.b), al:t === "z" ? cm(q.a) : null, hl:cm(q.h) }, o || {}))], [ex], { wl:cm(12.5) }), S1 = o => S0(Object.assign(K ? { mv:1, xl:null, yl:null, hl:cm(H) } : { tn:1, al:null, bl:null }, { rl:cm(W) }, o || {}));
    const L = K ? [[q.x, H, "That is its box, and the kite is only half of it."], [W, H / 2, "That is only half as high as the kite."]] : t === "t" ? [[q.b, H, "That is as wide as the base. The triangle gets narrower as you go up."], [W, H / 2, "That is only half as high as the triangle."]] : t === "z" ? [[q.b, H, "That is as wide as the bottom. It is too big."], [q.a, H, "That is as wide as the top. It is too small."]] : [[q.b + q.x, H, "Leaning over doesn’t make it any wider. Look along the bottom."], [q.b / 2, H, "That is half of it. A triangle would need the half."]], k = Math.min(78 / Math.max(W, ...L.map(z => z[0])), 42 / H), by = (w, h) => `${cm(w)} by ${cm(h)}`, pic = (w, h) => rcT(w, h, k, N(w), N(h));
    const FROM = { t:["Half of its base", "halfway up, the triangle is that wide."], z:["Halfway between its top and its bottom", "it is the middle width."], p:["All of its base", "it is the same width all the way up."], k:["Half of the diagonal that goes across", "the left half filled the gaps on the right."] }, WR = { t:[["All of its base", "The rectangle is only half as wide as the base."], ["Half of its height", `It is still ${cm(H)} high.`]], z:[["All of the bottom", `The bottom is ${cm(q.b)}.`], ["The top and the bottom together", "That is twice as wide."]], p:[["Half of its base", `The base is ${cm(q.b)}, the same as the rectangle.`], ["Its sloping side", "Nobody measured the sloping side."]], k:[["All of the diagonal that goes across", `That diagonal is ${cm(q.x)}.`], ["Half of the diagonal that goes up", `The rectangle is still ${cm(H)} high.`]] };
    add("or", "Which rectangle?", `Cut the ${nm} up, and move the pieces.`, { dur:700, st0:S0(), ask:ms(2000, askD(`Which rectangle has the same area as this ${nm}?`, [Y(by(W, H), "the pieces fill it exactly.", pic(W, H))].concat(L.map(z => [by(z[0], z[1]), z[2], pic(z[0], z[1])])))), stV:v => v === "a" ? S1() : S0(), fin:() => S1(), w:[LINE(`Rectangle: ${cm(W)} by ${cm(H)}`, { gate:"or" })] });
    if(set.what) add("wy", "Is it the same amount?", "It has a different shape now.", { st0:S1(), ask:askD(`Why does the rectangle have the same area as the ${nm}?`, [Y("The pieces moved, and that is all", "nothing was added, and nothing was taken away."), ["They are the same height", "Two shapes can be the same height and have different areas."], ["All shapes have the same area as a rectangle that is as wide as they are", `The ${nm} was ${cm(K ? q.x : Math.max(q.b, q.x + q.a))} wide.`]]) });
    add("ar", "Now the area", "A rectangle is easy.", { st0:S1(), ask:askD(`What is the area of the ${nm}?`, [Y(cm2(A), `${WH(W, H)}.`), [cm2(L[0][0] * L[0][1]), `That is ${WH(L[0][0], L[0][1])}, and the rectangle is only ${cm(W)} wide.`], [cm2(W + H), "That adds the two lengths. Multiply them."], ...(near(W + H, A) || near(W + H, L[0][0] * L[0][1]) ? [[cm2(A / 2), "That halves it. It is a rectangle now."]] : [])]), stV:v => S1({ mid:v === "a" ? cm2(A) : null }), fin:() => S1({ mid:cm2(A) }), w:[LINE(EL(WHq(W, H)), { gate:"ar", ans:true })] });
    add("wd", "Turn it back", `The rectangle was ${cm(W)} wide.`, { dur:1500, st0:S0(Object.assign({ mid:cm2(A) }, K ? {} : { mn:1 })), ask:askD(`Where on the ${nm} does the ${cm(W)} come from?`, [Y(...FROM[t])].concat(WR[t])), w:[SENT({ t:"Triangle: half of the base × the height", z:"Trapezium: the middle width × the height", p:"Parallelogram: the base × the height", k:"Kite: half of one diagonal × the other" }[t], { gate:"wd" })] });
    if(set.tem) temS(add, "A student says every shape needs its own idea. What would you say?", [Y("Each one turns into a rectangle", "so the idea is always a width × a height."), ["That is right", "Try another shape. It turns into a rectangle too."], ["Only rectangles have a width and a height", `You found both of them for a ${nm}.`]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Mild: too many lengths ---------------- */
  function stepsWl(add, q, R, set){
    const K = q.t === "k", { A, E, m } = R, nm = NMS[q.t], F = K ? o => KI(q.x, q.y, q.x / 2, q.cy, Object.assign({ box:0, dg:1, ra:1, xl:cm(q.x), yl:cm(q.y), sl:[null, cm(q.s[0]), cm(q.s[1])] }, o || {})) : o => WI([TZ(q.a, q.b, q.h, 0, Object.assign({ al:cm(q.a), bl:cm(q.b), hl:cm(q.h), sr:cm(q.s) }, o || {}))], [exT(q.a, q.b, q.h, 0)], { wl:cm(12.5) });
    const G1 = K ? { box:1 } : { mn:1, ml:cm(m) }, L3 = (...z) => listAnd(z.map(cm));
    add("wh", "Which lengths?", K ? "There are four lengths here." : "Four lengths, and you don’t need all of them.", { dur:700, st0:F(), ask:askD("Which lengths do you need for the area?", K ? [Y(L3(q.x, q.y), "they are its diagonals, and they meet at a right angle."), [L3(q.s[0], q.s[1]), "Those are two of its sides."], [L3(q.x, q.s[1]), "One is a diagonal, and one is a side."]] : [Y(L3(q.a, q.b, q.h), "the top, the bottom, and how high it is."), [L3(q.a, q.b, q.s), `${cm(q.s)} is the sloping side. It isn’t how high it is.`], ["All four of them", "You can be given more than you need."]]), stV:v => F(v === "a" ? G1 : {}), fin:() => F(G1), w:[LINE(K ? `Diagonals: ${cm(q.x)} and ${cm(q.y)}` : `Middle width ${cm(m)}, height ${cm(q.h)}`, { gate:"wh" })] });
    add("ar", "Now the area", K ? "Half of its box." : "The middle width × the height.", { st0:F(G1), ask:askD(`What is the area of the ${nm}?`, K ? [Y(cm2(A), `half of ${WH(q.x, q.y)}.`), [cm2(q.x * q.y), "That is the whole box."], [cm2(q.s[0] * q.s[1]), "That multiplies two of its sides."]] : [Y(cm2(A), `${WH(m, q.h)}.`), [cm2((q.a + q.b) * q.h), "That uses the top and the bottom together. Halve it."], [cm2(m * q.s), `That uses the sloping side, ${cm(q.s)}.`]]), stV:v => F(Object.assign({}, G1, { mid:v === "a" ? cm2(A) : null })), fin:() => F(Object.assign({}, G1, { mid:cm2(A) })), w:[LINE(EL(K ? HXq(q.x, q.y) : WHq(m, q.h)), { gate:"ar", ans:true })] });
    add("ot", K ? "What are the others for?" : "What is the other one for?", "You didn’t use every length.", { ask:askD(K ? `When would you need ${L3(q.s[0], q.s[1])}?` : `When would you need the ${cm(q.s)}?`, [Y(`To find how far it is round the ${nm}`, K ? `its perimeter is ${N(q.s[0])} + ${N(q.s[0])} + ${N(q.s[1])} + ${N(q.s[1])} = ${cm(E)}.` : `its perimeter is ${N(q.a)} + ${N(q.s)} + ${N(q.b)} + ${N(q.h)} = ${cm(E)}.`), ["To find the area more exactly", "The area is exact already."], ["Never. They are there to trick you", "They are real lengths. They answer a different question."]]), w:[LINE(`Perimeter: ${cm(E)}`, { gate:"ot" })] });
    if(set.what) add("sp", "How can you spot them?", "Next time it will be a different shape.", { ask:askD("How can you spot the lengths you need for an area?", [Y("Look for a right angle", "a width and a height always meet at one."), ["Choose the biggest ones", "A side that leans is often one of the biggest."], ["Choose the ones along the edge", "The edge is for the perimeter."]]) });
    if(set.tem) temS(add, "A student says you have to use every length in the picture. What would you say?", [Y("Use the ones that answer the question", "the others are true, but they are for something else."), ["That is right", "You found the area without all of them."], ["Use the first two you see", "Check that they meet at a right angle."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Medium: three shapes with one area ---------------- */
  function stepsSm(add, q, R, set){
    const { A } = q, { b, y, m, a } = R, h1 = q.t[0], x2 = q.v[0], [h3, b3] = q.z, cy = y * .65, xt = b * .35, xz = (b3 - a) * .4, TR = o => WI([TZ(0, b, h1, xt, Object.assign({ bl:"?", hl:cm(h1), mid:cm2(A) }, o || {}))], [exT(0, b, h1, xt)], { wl:cm(12.5) }), KQ = o => KI(x2, y, x2 / 2, cy, Object.assign({ box:0, dg:1, ra:1, xl:cm(x2), yl:"?", mid:cm2(A), wl:cm(12.5) }, o || {})), ZQ = o => WI([TZ(a, b3, h3, xz, Object.assign({ al:"?", bl:cm(b3), hl:cm(h3), mn:1, ml:cm(m), mid:cm2(A) }, o || {}))], [exT(a, b3, h3, xz)], { wl:cm(12.5) });
    add("t1", `A triangle, ${cm(h1)} high`, `Its area has to be ${cm2(A)}.`, { dur:700, st0:TR(), ask:askD(`${EL(`½ × ? × ${N(h1)} = ${N(A)}`)}. How long is its base?`, [Y(cm(b), `half of ${N(b)} is ${N(b / 2)}, and ${WH(b / 2, h1)} = ${N(A)}.`), [cm(b / 2), `${WH(b / 2, h1)} is ${N(A)}, but a triangle only uses half of its base.`], [cm(A - h1), "That subtracts. The base and the height are multiplied."]]), stV:v => TR({ bl:v === "a" ? cm(b) : "?" }), fin:() => TR({ bl:cm(b) }), w:[LINE(`Triangle: ${EL(HXq(b, h1))}`, { gate:"t1" })] });
    add("t2", `A kite, ${cm(x2)} across`, `Its area has to be ${cm2(A)} too.`, { dur:900, st0:KQ(), ask:askD(`${EL(`½ × ${N(x2)} × ? = ${N(A)}`)}. How long is its other diagonal?`, [Y(cm(y), `half of ${N(x2)} is ${N(x2 / 2)}, and ${WH(x2 / 2, y)} = ${N(A)}.`), [cm(y / 2), `${WH(x2, y / 2)} is ${N(A)}. That is all of its box, and a kite is only half.`], [cm(A - x2), "That subtracts. The diagonals are multiplied."]]), stV:v => KQ({ yl:v === "a" ? cm(y) : "?" }), fin:() => KQ({ yl:cm(y) }), w:[LINE(`Kite: ${EL(HXq(x2, y))}`, { gate:"t2" })] });
    add("t3", `A trapezium, ${cm(h3)} high`, `${N(A)} ÷ ${N(h3)} = ${N(m)}, so it is ${cm(m)} wide in the middle.`, { dur:900, st0:ZQ(), ask:askD(`Its bottom is ${cm(b3)}. How long is its top?`, [Y(cm(a), `${N(m)} is halfway between ${N(a)} and ${N(b3)}.`), [cm(m), "That is the middle width."], [cm(b3 - m), `That is how far it is from ${N(b3)} to ${N(m)}. Go down by the same again from ${N(m)}.`]]), stV:v => ZQ({ al:v === "a" ? cm(a) : "?" }), fin:() => ZQ({ al:cm(a) }), w:[LINE(`Trapezium: ${EL(WHq(m, h3))}`, { gate:"t3", ans:true })] });
    if(set.what) add("al", "What was the same each time?", "Three shapes, three formulas in the book.", { ask:askD(`What did you look for every time?`, [Y(`A width that makes ${N(A)} with the height`, "half a base, half a diagonal, or a middle width."), ["Two sides to multiply", "You didn’t use any of the sloping sides."], [`Two lengths that add up to ${N(A)}`, "A width and a height are multiplied."]]), w:[SENT("One idea: a width × a height", { gate:"al" })] });
    if(set.tem) temS(add, "A student says that if two shapes have the same area, they must have the same height. What would you say?", [Y("Look at these three", `they all make ${cm2(A)}, and their heights are different.`.replace("their heights are different", h1 === y && y === h3 ? "their widths are different" : "they aren’t all the same height")), ["That is right", `This triangle is ${cm(h1)} high, and the kite is ${cm(y)} high.`], ["They must have the same width", "A narrow one can be high, and a wide one can be low."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: a kite cut from a sheet ---------------- */
  function stepsWk(add, q, R, set){
    const { x, y } = q, { A, B, cy } = R, F = (c, o) => KI(x, y, x / 2, c, Object.assign({ bw:cm(x), bh:cm(y), wl:cm(100) }, o || {})), c2 = Math.round(y * .5);
    add("ar", "How much fabric is in the kite?", `The sheet is ${cm(x)} by ${cm(y)}.`, { dur:700, st0:F(cy), ask:askD("What is the area of the kite?", [Y(cm2(A), "half of the sheet."), [cm2(B), "That is the whole sheet."], [cm2(2 * (x + y)), "That is how far it is round the sheet."]]), stV:v => F(cy, { mid:v === "a" ? cm2(A) : null }), fin:() => F(cy, { mid:cm2(A) }), w:[LINE(`Kite: ${EL(HXq(x, y))}`, { gate:"ar", ans:true }), LINE(`Left over: ${cm2(A)}`, { gate:"ar" })] });
    add("mo", "Can you waste less?", `${cm2(A)} was cut off. Use the same sheet, and touch all four sides.`, { st0:F(cy), ask:ms(1500, askD("Could you cut out a kite that wastes less fabric?", [Y("No. It is always half", "move the crossing up or down, and the corners that are left still make half."), ["Yes, if the sticks cross in the middle", "Then it is a rhombus, and it is still half of the sheet."], ["Yes, if the sticks cross near the top", "The top corners get smaller, and the bottom ones get bigger."]])), stV:v => v === "a" ? F(c2, { gh:[[x / 2, cy]] }) : F(cy), fin:() => F(c2, { gh:[[x / 2, cy]] }), w:[SENT("Any kite that touches all four sides uses half of the sheet.", { gate:"mo" })] });
    add("an", "Use the corners", "Four pieces were cut off the first kite.", { dur:1900, st0:F(cy, { tn:1 }), ask:askD("What could you make if you sewed the four pieces together?", [Y("Another kite, the same size", "they cover the first one exactly."), ["Another kite, half as big", "Together they have as much fabric as the first kite."], ["A kite with a hole in the middle", "There are no gaps when they are turned in."]]), w:[SENT("The four corners make a second kite.", { gate:"an" })] });
    if(set.what) add("st", "How much stick?", "One stick goes along each diagonal.", { dur:1300, st0:F(cy, { dg:1, box:0, bw:null, bh:null, xl:cm(x), yl:cm(y), ra:1 }), ask:askD("How much stick does one kite need?", [Y(cm(x + y), `${N(x)} + ${N(y)}.`), [cm(2 * (x + y)), "That is how far it is round the sheet."], [cm((x + y) / 2), "Each stick goes all the way, from corner to corner."]]), w:[LINE(`Stick: ${EL(`${N(x)} + ${N(y)} = ${cm(x + y)}`)}`, { gate:"st" })] });
    if(set.tem) temS(add, "A student says a bigger kite always wastes more of its sheet. What would you say?", [Y("It wastes a bigger amount, but it is always half", "half of a big sheet is more than half of a small one."), ["That is right, so small kites are better", "A small kite uses half of its sheet as well."], ["A bigger kite wastes less", "It is always half of its own sheet."]]);
    live(add, TIP[4]);
  }
  /* ---------------- tab 4, Spicy: a garden bed ---------------- */
  function stepsWb(add, q, R, set){
    const { a, b, h, c } = q, { m, A, g, n } = R, x = (b - a) * .5, F = o => WI([TZ(a, b, h, x, Object.assign({ al:cm(a), bl:cm(b), hl:cm(h) }, o || {}))], [exT(a, b, h, x)], { wl:cm(12.5) }), eq = eqW(g);
    add("ar", "How big is the garden bed?", "It is a trapezium.", { dur:700, st0:F(), ask:askD("What is its area?", [Y(cm2(A), `the middle width is ${N(m)}, and ${WH(m, h)} = ${N(A)}.`), [cm2((a + b) * h), "That uses both ends together. Halve it."], [cm2(b * h), "It is only that wide at the bottom."]]), stV:v => F(v === "a" ? { mn:1, ml:cm(m), mid:cm2(A) } : {}), fin:() => F({ mn:1, ml:cm(m), mid:cm2(A) }), w:[LINE(EL(WHq(m, h)), { gate:"ar" })] });
    add("bg", "How many bags?", `One bag of mulch covers ${cm2(c)}.`, { st0:F({ mn:1, ml:cm(m), mid:cm2(A) }), ask:askD("How many bags do you have to buy?", [Y(`${n} bags`, `${N(A)} ÷ ${N(c)} ${eq} ${N(g)}, and you can’t buy part of a bag.`), [`${n - 1} bags`, `${n - 1} bags only cover ${cm2((n - 1) * c)}.`], [`${N(A * c)} bags`, `That multiplies. Each bag covers ${cm2(c)}, so you need fewer than ${N(A)} bags.`]]), w:[LINE(EL(`${N(A)} ÷ ${N(c)} ${eq} ${N(g)}`)), LINE(`${n} bags`, { gate:"bg", ans:true })] });
    if(set.what) add("re", "Make it a rectangle", `The gardener wants a rectangle instead. It is still ${cm(h)} from front to back.`, { st0:F({ mn:1, ml:cm(m), mid:cm2(A) }), ask:ms(1900, askD(`How long is a rectangle with the same area?`, [Y(cm(m), "it is as long as the middle of the trapezium."), [cm(b), `Then it would be ${cm2(b * h)}.`], [cm(a + b), `Then it would be ${cm2((a + b) * h)}: twice as big.`]])), stV:v => v === "a" ? F({ tn:1, mn:1, al:null, bl:null, rl:cm(m), mid:cm2(A) }) : F({ mn:1, ml:cm(m), mid:cm2(A) }), fin:() => F({ tn:1, mn:1, al:null, bl:null, rl:cm(m), mid:cm2(A) }), w:[SENT("Same middle width and same height, so the same area.", { gate:"re" })] });
    if(set.tem) temS(add, `A student rounds ${N(g)} down to ${n - 1} bags, to save money. What would you say?`, [Y("Then part of the bed has no mulch", `${n - 1} bags only cover ${cm2((n - 1) * c)} of the ${cm2(A)}.`), ["That is right", "Part of the bed would be bare."], ["Buy one bag for each metre", "The bags cover an area, not a length."]]);
    live(add, TIP[4]);
  }
  const STEPS = { kb:stepsKb, kd:stepsKd, km:stepsKm, kq:stepsKq, sk:stepsSk, sr:stepsSr, sb:stepsSb, ss:stepsSs, tg:stepsTg, tm:stepsTm, tf:stepsTf, tk:stepsTk, or:stepsOr, wl:stepsWl, sm:stepsSm, wk:stepsWk, wb:stepsWb };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>"), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; UL_ = q.k === "wb" ? "m" : "cm"; STEPS[q.k](add, q, R, set); }
  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.st0 ? f0(s.st0) : KI(6, 8, 3, 5); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  /* one picture on its way to the next. Two of different kinds fade; between two steps the stage does the fading */
  const DRW = { ki:kiS, wi:wiS, bh:bhS };
  function shS(sp, b, A, B, t){ if(A.m === B.m && (A.m !== "wi" || wiK(A) === wiK(B))) return DRW[B.m](sp, b, A, B, t); if(G.e >= 1 && t < 1) DRW[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .45) }); DRW[B.m](sp, b, B, B, 1, G.e >= 1 && t < 1 ? { o:seg(t, .5, 1) } : null); }
  function sceneRaw(k){
    G.bh = G.ki = G.wi = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); shS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; G.rc = { x0:b.x - 2, x1:b.x + b.w + 2, y0:b.y, y1:b.y + b.h }; if(G.e < 1){ shS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; shS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const B = preS(k);
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ shS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) shS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else shS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands ---------------- */
  const moved = () => { REST.clear(); topSig = ""; };
  const nearH = p => { if(!liveOn() || !isS(S.step, "live") || !atRest() || S.run && S.run.lm) return null; let best = null, D = Math.max(26, G.u * 1.5); G.handles.forEach(h => { const d = dist(p, [h.x, h.y]); if(d < D){ D = d; best = h; } }); return best ? { w:best.k, dx:best.x - p[0], dy:best.y - p[1] } : null; };
  function handDown(p){ const h = nearH(p); if(!h) return false; S.lm = null; S.drag = h; return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(), w = S.drag.w, z = [p[0] + S.drag.dx, p[1] + S.drag.dy];
    if(w === "kdc" && G.ki){ const q = G.ki.inv(z).map(Math.round); L.cx = clamp(q[0], 0, L.x); L.cy = clamp(q[1], 0, L.y); moved(); }
    if((w === "bdr" || w === "bdt") && G.bh){ const q = G.bh.inv(z), v = c => clamp(Math.round(2 * Math.abs(c)), 2, 12); if(w === "bdr") L.x = v(q[0]); else L.y = v(q[1]); moved(); }
    if(w[0] === "w" && G.wi){ const q = G.wi.it[0].inv(z).map(Math.round); if(w === "wdl"){ L.x = clamp(q[0], 0, Math.min(L.b, 12 - L.a)); L.h = clamp(q[1], 1, 8); } if(w === "wdr"){ L.a = clamp(q[0] - L.x, 0, 12 - L.x); L.h = clamp(q[1], 1, 8); } if(w === "wdb") L.b = clamp(q[0], Math.max(1, L.x), 12); moved(); }
  }
  function handUp(){} function handOver(p){ const h = nearH(p); return h ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, by = (a, b) => `${cm(a)} by ${cm(b)}`;
  function qLine(q, R){
    switch(q.k){
      case "kb": return `A ${kiN({ x:q.x, y:q.y, cx:q.x / 2, cy:q.cy })} fits exactly inside a box that is ${by(q.x, q.y)}. ${sQ("What is its area?")}`; case "kd": return `The diagonals of a kite cross, and each part has been measured. ${sQ("What is its area?")}`; case "km": return `A kite has an area of ${cm2(q.A)}, and one of its diagonals is ${cm(q.x)}. ${sQ("How long is the other one?")}`; case "kq": return `The diagonals of this shape are ${cm(q.x)} and ${cm(q.y)}, and they meet at a right angle. ${sQ("What is its area?")}`;
      case "sk": return `A kite has diagonals of ${cm(q.x)} and ${cm(q.y)}. ${sQ("What if you slide the place where they cross?")}`; case "sr": return `A rhombus with three lengths. ${sQ("Which two do you need for its area?")}`; case "sb": return `A rhombus has diagonals of ${cm(q.x)} and ${cm(q.y)}, and sides of ${cm(q.s)}. ${sQ("How high is it when it stands on a side?")}`; case "ss": return `The diagonal of a square is ${cm(q.d)}. ${sQ("What is its area?")}`;
      case "tg": return `A trapezium is ${cm(q.a)} along the top, ${cm(q.b)} along the bottom, and ${cm(q.h)} high. ${sQ("What is its area?")}`; case "tm": return `A trapezium with four lengths. ${sQ("How wide is it in the middle, and what is its area?")}`; case "tf": return `The bottom is ${cm(q.b)}, and the height is ${cm(q.h)}. ${sQ("What happens when the top shrinks?")}`; case "tk": return `A trapezium has an area of ${cm2(q.A)}. It is ${cm(q.b)} along the bottom, and ${cm(q.h)} high. ${sQ("How long is its top?")}`;
      case "or": return `A ${NMS[q.t]}. ${sQ("Which rectangle has the same area?")}`; case "wl": return `A ${NMS[q.t]} with four lengths. ${sQ("Which ones do you need for its area?")}`; case "sm": return `Three shapes, and each one has an area of ${cm2(q.A)}. ${sQ("What are the missing lengths?")}`; case "wk": return `A kite is cut from a sheet of fabric that is ${by(q.x, q.y)}. It touches all four sides. ${sQ("How much is wasted?")}`; case "wb": return `A garden bed is ${cm(q.a)} along one edge, ${cm(q.b)} along the other, and ${cm(q.h)} from front to back. ${sQ("How many bags of mulch does it need?")}`;
    } return "";
  }
  const CT = { kb:["A kite in a box", "How much of the box is it?"], kd:["The parts of its diagonals", "Think about going from corner to corner."], km:["One is missing", "Think about its box."], kq:["Is this a kite?", "Look at where its diagonals cross."], sk:["Slide the crossing", "Say what you think will happen."], sr:["Three lengths", "Look for the right angle."], sb:["One rhombus, two ways", "It is more than one kind of shape."], ss:["Only the diagonal", "Nobody has measured a side."], tg:["Cut and turn", "It gets narrower as it goes up."], tm:["Four lengths", "You won’t need all of them."], tf:["Shrink the top", "The bottom and the height stay the same."], tk:["The top is missing", "Think about the middle first."], or:["A rectangle in disguise", "Imagine moving some of it."], wl:["Four lengths", "You don’t need all of them."], sm:["Make them all the same", "There is one idea behind all three."], wk:["Cut out a kite", "The rest of the sheet is left over."], wb:["A garden bed", "One edge is longer than the other."] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); }      // a longer or shorter line changes the room for the board

  /* =====================================================================
     EXPLORE
     1 { x, y, cx, cy, tn } a box, and the place where the diagonals cross · 2 { x, y, up } a rhombus, and is it standing on a side? · 3 { a, b, h, x, cut } a trapezium or its relatives on a grid · 4 the game: { it:[two shapes], v:{ p, t } the calls, ph }
     ===================================================================== */
  const inCm = f => { const u = UL_; UL_ = "cm"; try { return f(); } finally { UL_ = u; } };
  function firstLive(){
    const q = S.q, t = q.tab, i2 = (v, a, b, d) => isInt(v) && v >= a && v <= b ? v : d;
    if(t === 1){ const x = i2(q.x, 2, 12, 6), y = i2(q.y, 2, 10, 8), even = x % 2 ? x + 1 : x; return { x:Math.min(12, even), y, cx:Math.min(12, even) / 2, cy:i2(q.cy, 0, y, Math.round(y * .65)), tn:0, ch:null }; }
    if(t === 2) return { x:i2(q.x, 2, 12, 6), y:i2(q.y, 2, 12, 8), up:0, ch:null };
    if(t === 3){ const b = i2(q.b, 2, 12, 10), h = i2(q.h, 1, 8, 4), a = i2(q.a, 0, b, Math.round(b / 2)); return { a, b, h, x:clamp(Math.floor((b - a) / 2), 0, 12 - a), cut:0, ch:null }; }
    return newGame({ g:0 });
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, inCm(firstLive)); return S.live; }
  const nm3 = L => L.a === 0 ? "triangle" : L.a === L.b ? L.x === 0 ? L.h === L.b ? "square" : "rectangle" : "parallelogram" : "trapezium";
  /* the game: pairs of shapes, some with the same area and some that only look like it. k: x, y, cy · z: a, b, h, x (a = 0 a triangle, a = b a parallelogram) */
  const SC = { p:0, t:0 }, GS = [[["k", 8, 6, 4], ["z", 6, 6, 4, 0]], [["z", 0, 12, 4, 3], ["k", 8, 6, 2]], [["z", 4, 8, 4, 2], ["z", 6, 6, 4, 2]], [["z", 3, 9, 4, 3], ["z", 5, 7, 4, 1]], [["z", 0, 10, 6, 4], ["z", 5, 5, 6, 2]], [["k", 10, 6, 4], ["z", 0, 10, 6, 7]], [["k", 6, 8, 5], ["k", 6, 8, 2]], [["z", 2, 8, 5, 1], ["z", 0, 10, 5, 8]], [["k", 8, 8, 5], ["z", 4, 4, 8, 0]],
    [["k", 8, 6, 4], ["z", 8, 8, 6, 0]], [["z", 4, 8, 5, 2], ["z", 6, 6, 4, 0]], [["z", 2, 8, 6, 3], ["z", 0, 11, 6, 4]], [["k", 9, 6, 4], ["z", 0, 7, 8, 2]], [["k", 10, 5, 3], ["z", 4, 6, 4, 1]], [["z", 0, 8, 7, 3], ["z", 5, 5, 5, 2]], [["z", 3, 6, 6, 1], ["k", 10, 6, 3]], [["k", 7, 8, 5], ["z", 5, 5, 6, 0]], [["z", 1, 9, 6, 2], ["z", 4, 8, 5, 1]]];
  const gA = z => z[0] === "k" ? z[1] * z[2] / 2 : (z[1] + z[2]) / 2 * z[3], gW = z => z[0] === "k" ? z[1] / 2 : (z[1] + z[2]) / 2, gH = z => z[0] === "k" ? z[2] : z[3], gR = L => near(gA(L.it[0]), gA(L.it[1])) ? "s" : gA(L.it[0]) > gA(L.it[1]) ? "l" : "r";
  function newGame(L){ let F = GS.map((_, j) => j).filter(j => !(L.seen || []).includes(j)); if(!F.length){ F = GS.map((_, j) => j).filter(j => j !== L.i); L.seen = []; } L.i = pick(F); L.seen = (L.seen || []).concat([L.i]); L.it = jcp(GS[L.i]); if(Math.random() < .5) L.it.reverse(); L.v = { p:null, t:null }; L.ph = 0; L.g = (L.g || 0) + 1; L.ch = null; return L; }
  function liveSt(L){ return inCm(() => liveS0(L)); }
  const RING = [...Array(24).keys()].map(i => [6.1 * Math.cos(i * Math.PI / 12), 6.1 * Math.sin(i * Math.PI / 12)]);
  function liveS0(L){
    const t = S.set.tab;
    if(t === 1) return KI(L.x, L.y, L.cx, L.cy, { fx:12, fy:10, gr:1, dg:1, tn:L.tn, bw:cm(L.x), bh:cm(L.y), sd:1, hd:[{ k:"c", p:[L.cx, L.cy] }] });
    if(t === 2){ const a = L.x / 2, c = L.y / 2, P = [[0, -c], [a, 0], [0, c], [-a, 0]], s = hyp(a, c), H = L.x * L.y / 2 / s, ap = v => `${exN(v) ? "" : "≈ "}${cm(v)}`; return BH(P, { b:L.up ? 0 : null, h:L.up ? 1 : 0, rot:L.up ? rtP(P, 0) : 0, inc:RING, wl:"≈ 12.55\u00a0cm", hl:L.up ? ap(H) : null, sl:[ap(s)], xl:[{ p:P[3], q:P[1], w:cm(L.x), c:HTC.base, sd:1, k:.74 }, { p:P[0], q:P[2], w:cm(L.y), c:HTC.ht, sd:1, k:.74 }], hd:L.up ? [] : [{ k:"r", p:P[1] }, { k:"t", p:P[2] }] }); }
    if(t === 3){ const m = (L.a + L.b) / 2; return WI([TZ(L.a, L.b, L.h, L.x, { gr:1, mn:1, tn:L.cut, al:L.cut || !L.a ? null : cm(L.a), bl:L.cut ? null : cm(L.b), hl:cm(L.h), rl:L.cut ? cm(m) : null, ml:L.cut ? null : cm(m) })], [[0, 0, 12, 8]], { wl:cm(12.5), hd:L.cut ? [] : [{ k:"l", p:[L.x, L.h] }].concat(L.a ? [{ k:"r", p:[L.x + L.a, L.h] }] : [], [{ k:"b", p:[L.b, 0], c:HTC.base }]) }); }
    const on = L.ph ? 1 : 0; return WI(L.it.map((z, i) => { const o = on ? { rl:cm(gW(z)), hl:cm(gH(z)), mid:cm2(gA(z)) } : {}, nm = i ? "Right" : "Left"; return z[0] === "k" ? KT(z[1], z[2], z[3], Object.assign({ mv:on, xl:on ? null : cm(z[1]), yl:on ? null : cm(z[2]), nm }, o)) : TZ(z[1], z[2], z[3], z[4], Object.assign({ tn:on, al:on || !z[1] || z[1] === z[2] ? null : cm(z[1]), bl:on ? null : cm(z[2]), hl:cm(z[3]), nm }, o)); }), L.it.map(z => z[0] === "k" ? [0, 0, z[1], z[2]] : exT(z[1], z[2], z[3], z[4])), { nm:1, wl:cm(12) });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return inCm(() => t === 1 ? `Two lines that cross at a right angle. ${sQ("How much of the box is the shape?")}` : t === 2 ? `Any rhombus. ${sQ("What do its diagonals tell you?")}` : t === 3 ? `A top, a bottom and a height. ${sQ("What shapes can you make?")}` : `Same or not? ${sQ("Decide before you work it out.")}`); }
  const seg2 = (act, opts, cur, cls, dis) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}"${dis ? " disabled" : ""}>${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  const NMT = { p:"Purple", t:"Teal" }, CALL = [["l", "Left"], ["s", "Same"], ["r", "Right"]];
  function liveCard(){ return inCm(liveC0); }
  function liveC0(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const n = kiN(L), A = L.x * L.y / 2; h = `${stepr("x", "Across", cm(L.x), L.x <= 2, L.x >= 12)}${stepr("y", "Up", cm(L.y), L.y <= 2, L.y >= 10)}${vsay(`${n ? `A <b>${n}</b>.` : "Not a kite."} ${EL(HXq(L.x, L.y))}`, "good")}<div class="ovBtns">${gchip("tn", L.tn ? "Turn them back" : "Turn the corners in", L.tn)}</div>`; }
    else if(t === 2){ const s = hyp(L.x, L.y) / 2, A = L.x * L.y / 2, H = A / s, e = exN(s) && exN(H) ? "=" : "≈"; h = `${stepr("x", "Across", cm(L.x), L.x <= 2, L.x >= 12)}${stepr("y", "Up", cm(L.y), L.y <= 2, L.y >= 12)}${vsay(`${L.x === L.y ? "This one is a <b>square</b>. " : ""}${EL(HXq(L.x, L.y))}`, "good")}${L.up ? vsay(`Side × height: ${EL(`${N(s)} × ${N(H)} ${e} ${cm2(A)}`)}`) : ""}<div class="ovBtns">${gchip("up", L.up ? "Stand it on a corner" : "Stand it on a side", L.up)}</div>`; }
    else if(t === 3){ const m = (L.a + L.b) / 2; h = `${stepr("a", "Top", cm(L.a), L.a <= 0, L.a >= 12 - L.x)}${stepr("b", "Bottom", cm(L.b), L.b <= Math.max(1, L.x), L.b >= 12)}${stepr("h", "Height", cm(L.h), L.h <= 1, L.h >= 8)}${vsay(`A <b>${nm3(L)}</b>. ${EL(WHq(m, L.h))}`, "good")}<div class="ovBtns">${gchip("cut", L.cut ? "Turn them back" : "Cut and turn", L.cut)}</div>`; }
    else {
      const r = gR(L), W2 = i => EL(WHq(gW(L.it[i]), gH(L.it[i]))); h = `<div class="scr"><span class="tP">Purple <b>${SC.p}</b></span><span class="tT">Teal <b>${SC.t}</b></span></div>`;
      if(!L.ph) h += `${vsay("Which one has more area? Both teams write down a call first.")}${["p", "t"].map(k => `<div class="lab4 t${k.toUpperCase()}">${NMT[k]}</div>${seg2("v" + k, CALL, L.v[k])}`).join("")}<div class="ovBtns">${gchip("sh", "Show the areas", 1, !L.v.p || !L.v.t)}</div>`;
      else h += `${vsay(`Left: ${W2(0)}<br>Right: ${W2(1)}`, "good")}${vsay(`${r === "s" ? "They are the <b>same</b>." : `The <b>${r === "l" ? "left" : "right"}</b> one has more.`} ${["p", "t"].map(k => `${NMT[k]} ${L.v[k] === r ? "called it" : "didn’t"}`).join(", and ").replace("called it, and Teal called it", "and Teal both called it").replace("didn’t, and Teal didn’t", "and Teal both missed it")}.`)}<div class="ovBtns">${gchip("ng", "Next pair", 1)}${SC.p + SC.t ? gchip("z0", "Start the score again", 0) : ""}</div>`;
      return h;
    }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const CH = {
    1:[() => ({ h:"Make a <b>rhombus</b>.", chk:L => ["rhombus", "square"].includes(kiN(L)) }), () => ({ h:"Make a <b>square</b>.", chk:L => kiN(L) === "square" }), () => ({ h:"Make a <b>triangle</b>.", chk:L => kiN(L) === "triangle" }), () => ({ h:"Make a <b>kite</b> with an area of <b>20\u00a0cm²</b>.", chk:L => ["kite", "rhombus", "square"].includes(kiN(L)) && L.x * L.y === 40 }), () => ({ h:"Make a shape that <b>isn’t a kite</b>, with four corners and an area of <b>18\u00a0cm²</b>.", chk:L => kiN(L) === "" && L.x * L.y === 36 })],
    2:[() => ({ h:"Make a <b>square</b>.", chk:L => L.x === L.y }), () => ({ h:"Make the sides exactly <b>5\u00a0cm</b>.", chk:L => L.x * L.x + L.y * L.y === 100 }), () => ({ h:"Make an area of <b>30\u00a0cm²</b>.", chk:L => L.x * L.y === 60 }), () => ({ h:"Make one diagonal <b>3 times</b> as long as the other, with an area of <b>24\u00a0cm²</b>.", chk:L => L.x * L.y === 48 && (L.x === 3 * L.y || L.y === 3 * L.x) })],
    3:[() => ({ h:"Make a <b>triangle</b> with an area of <b>20\u00a0cm²</b>.", chk:L => L.a === 0 && L.b * L.h === 40 }), () => ({ h:"Make a <b>parallelogram</b> that leans, with an area of <b>24\u00a0cm²</b>.", chk:L => L.a === L.b && L.x > 0 && L.b * L.h === 24 }), () => ({ h:"Make a trapezium with a middle width of <b>7\u00a0cm</b>.", chk:L => L.a !== L.b && L.a > 0 && L.a + L.b === 14 }), () => ({ h:"Make the <b>top longer</b> than the bottom, with an area of <b>30\u00a0cm²</b>.", chk:L => L.a > L.b && (L.a + L.b) * L.h === 60 })], 4:[]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = inCm(() => pick(P)(L)); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700;
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "x"){ L.x = clamp(L.x + +v, 2, 12); L.cx = Math.min(L.cx, L.x); ms = 400; } else if(act === "y"){ L.y = clamp(L.y + +v, 2, 10); L.cy = Math.min(L.cy, L.y); ms = 400; } else if(act === "tn"){ L.tn = L.tn ? 0 : 1; ms = 1700; } }
    else if(t === 2){ if(act === "x"){ L.x = clamp(L.x + +v, 2, 12); ms = 400; } else if(act === "y"){ L.y = clamp(L.y + +v, 2, 12); ms = 400; } else if(act === "up"){ L.up = L.up ? 0 : 1; ms = 1300; } }
    else if(t === 3){ if(act === "a"){ L.a = clamp(L.a + +v, 0, 12 - L.x); ms = 400; } else if(act === "b"){ L.b = clamp(L.b + +v, Math.max(1, L.x), 12); ms = 400; } else if(act === "h"){ L.h = clamp(L.h + +v, 1, 8); ms = 400; } else if(act === "cut"){ L.cut = L.cut ? 0 : 1; ms = 1700; } }
    else { if((act === "vp" || act === "vt") && !L.ph) L.v[act[1]] = v; else if(act === "sh" && !L.ph && L.v.p && L.v.t){ L.ph = 1; ms = 1700; const r = gR(L); ["p", "t"].forEach(k => { if(L.v[k] === r) SC[k]++; }); } else if(act === "ng"){ newGame(L); ms = 1; } else if(act === "z0") SC.p = SC.t = 0; }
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
     YOUR OWN: a kite from its two diagonals, or a trapezium from its top, bottom and height
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AR(){ return AR; },
      get BANK(){ return BANK; },
      get BH(){ return BH; },
      get CALL(){ return CALL; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DRW(){ return DRW; },
      get EL(){ return EL; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FT(){ return FT; },
      get G(){ return G; },
      get GR(){ return GR; },
      get GS(){ return GS; },
      get HALF(){ return HALF; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HTC(){ return HTC; },
      get HVC(){ return HVC; },
      get HX(){ return HX; },
      get HXq(){ return HXq; },
      get IDX(){ return IDX; },
      get KI(){ return KI; },
      get KT(){ return KT; },
      get LASTR(){ return LASTR; },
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
      get NMS(){ return NMS; },
      get NMT(){ return NMT; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RING(){ return RING; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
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
      get TZ(){ return TZ; },
      get UL_(){ return UL_; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WHq(){ return WHq; },
      get WI(){ return WI; },
      get WL(){ return WL; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get alP(){ return alP; },
      get an(){ return an; },
      get apP(){ return apP; },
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
      get clearP(){ return clearP; },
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
      get eqN(){ return eqN; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqW(){ return eqW; },
      get esc(){ return esc; },
      get exN(){ return exN; },
      get exT(){ return exT; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get from(){ return from; },
      get ftP(){ return ftP; },
      get gA(){ return gA; },
      get gBtn(){ return gBtn; },
      get gH(){ return gH; },
      get gR(){ return gR; },
      get gW(){ return gW; },
      get gcd(){ return gcd; },
      get gchip(){ return gchip; },
      get gd(){ return gd; },
      get glide(){ return glide; },
      get grows(){ return grows; },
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
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get jcp(){ return jcp; },
      get kiL(){ return kiL; },
      get kiN(){ return kiN; },
      get kiP(){ return kiP; },
      get kiS(){ return kiS; },
      get labS(){ return labS; },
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
      get lnP(){ return lnP; },
      get lnS(){ return lnS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get midS(){ return midS; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mkD(){ return mkD; },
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
      get nm3(){ return nm3; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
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
      get orQ(){ return orQ; },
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
      get putL(){ return putL; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get raS(){ return raS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcT(){ return rcT; },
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
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shS(){ return shS; },
      get shT(){ return shT; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get sqD(){ return sqD; },
      get sqP(){ return sqP; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stepsKb(){ return stepsKb; },
      get stepsKd(){ return stepsKd; },
      get stepsKm(){ return stepsKm; },
      get stepsKq(){ return stepsKq; },
      get stepsOr(){ return stepsOr; },
      get stepsSb(){ return stepsSb; },
      get stepsSk(){ return stepsSk; },
      get stepsSm(){ return stepsSm; },
      get stepsSr(){ return stepsSr; },
      get stepsSs(){ return stepsSs; },
      get stepsTf(){ return stepsTf; },
      get stepsTg(){ return stepsTg; },
      get stepsTk(){ return stepsTk; },
      get stepsTm(){ return stepsTm; },
      get stepsWb(){ return stepsWb; },
      get stepsWk(){ return stepsWk; },
      get stepsWl(){ return stepsWl; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get topT(){ return topT; },
      get triB(){ return triB; },
      get triS3(){ return triS3; },
      get tsp(){ return tsp; },
      get turnA(){ return turnA; },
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
      get wholeS(){ return wholeS; },
      get wiK(){ return wiK; },
      get wiL(){ return wiL; },
      get wiS(){ return wiS; },
      get zM(){ return zM; },
      get zP(){ return zP; }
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
   KITES, RHOMBUSES AND TRAPEZIUMS (kt) — look for a rectangle with the
   same area. From How Many Formulas Do You Need? NESA MA4-ARE-C-01, dot
   points 9 and 10.
   ===================================================================== */
const HFT = { kb:1, kd:1, km:1, kq:1, sk:2, sr:2, sb:2, ss:2, tg:3, tm:3, tf:3, tk:3, or:4, wl:4, sm:4, wk:4, wb:4 };
const hfM = (k, z, o) => Object.assign({ eng:"hf", view:VIEW.hf, mq:Object.assign({ l:"sweet" }, HFE.MKQ[k](z), { tab:HFT[k] }) }, o || {});
const hfA = (level, k, z, o) => hfM(k, z, Object.assign({ view:"How Many Formulas? Another one", stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const oth = (k, x) => pick(HFE.BANK[k].filter(z => JSON.stringify(z) !== JSON.stringify(x)));
const LCM = v => NLab(v), SQC = v => `${nLen(v)}\u00a0cm²`, SMQ = s => `<span class="nw eqn">${s}</span>`, HXS = (x, y) => `½ × ${nLen(x)} × ${nLen(y)}`, ARF = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm²", al:"The area" }, o || {})), LNK = (ans, L, o) => Fr_(ans, L, Object.assign({ unit:"cm", al:"The length" }, o || {}));
const kSay = (x, y) => `A kite with diagonals of ${nLen(x)} cm and ${nLen(y)} cm`, tSay = (a, b, h, s) => `A trapezium, ${nLen(a)} cm along the top, ${nLen(b)} cm along the bottom and ${nLen(h)} cm high${s ? `. Its sloping side is ${nLen(s)} cm` : ""}`;
/* a kite, its diagonals marked; a trapezium, its lengths marked */
const kPic = (x, y, cy, o) => SHP(KIT(x, y, cy), Object.assign({ dg:[LCM(x), LCM(y)], H:250, W:360, aria:kSay(x, y) }, o || {})), tPic = (a, b, h, x, o) => SHP(TRZ(a, b, h, x), Object.assign({ sd:[LCM(b), null, LCM(a), null], ht:[{ i:0, w:LCM(h), t:.5 }], pal:[0, 2], H:220, W:380, aria:tSay(a, b, h) }, o || {}));

/* ---------- half of its box ---------- */
function ktBox(level){
  const z = pick(HFE.BANK.kb.concat([[12, 6, 4], [6, 6, 4], [8, 4, 3], [10, 10, 7]])), [x, y, cy] = z, A = x * y / 2;
  return FORMQ(hfA(level, "kb", oth("kb", z), { cat:"kt-box", key:"box", start:"cu", land:"dg", sig:"bx" + z.join(), q:`A kite fits exactly inside a box that is ${LCM(x)} by ${LCM(y)}. What are the two areas?`, pic:SHP(KIT(x, y, cy), { box:true, bw:[LCM(x), LCM(y)], H:230, W:340, aria:`A kite in a box that is ${x} cm by ${y} cm. It touches all four sides of the box` }), why:() => `The four corners of the box turn in and cover the kite exactly. So the kite is half of the box: ${SMQ(`½ × ${x * y} = ${nLen(A)}`)}.` }), [
    rowF("The box", ARF(x * y, [[A, "That is half of it. The box is a whole rectangle."], [x + y, "Multiply the two sides. Don’t add them."], [2 * (x + y), "That is how far it is round the box."]], { al:"The area of the box" })),
    rowF("The kite", ARF(A, [[x * y, "That is the whole box. How much of it does the kite cover?"], [A / 2, "It covers more than a quarter of the box. Turn the corners in."]], { al:"The area of the kite" }))]);
}
/* ---------- which rectangle has the same area? ---------- */
function ktRect(level){
  const mild = level === "mild", t = pick(mild ? ["z", "k", "z"] : ["k", "z", "t"]), z = t === "k" ? pick([[8, 6, 4], [6, 8, 5], [10, 6, 4], [8, 10, 7]]) : t === "t" ? pick([[8, 5, 3], [10, 4, 6], [6, 6, 2], [12, 4, 4]]) : pick([[4, 8, 4, 2], [6, 10, 4, 2], [2, 8, 4, 2], [3, 7, 4, 2], [8, 12, 5, 1], [5, 9, 6, 2]]), R = (w, h) => `${LCM(w)} by ${LCM(h)}`;
  let P, w, h, bad, say, n;
  if(t === "z"){ const [a, b, hh, x] = z; w = (a + b) / 2; h = hh; P = tPic(a, b, h, x, { rot:mild ? [0, 180, 90] : 0 }); n = "trapezium"; bad = [[b, h, "It is only that wide at the bottom."], [a, h, "It is only that wide at the top."], [a + b, h, "That is the top and the bottom together. It is twice as wide as it should be."]]; say = `Turn the bottom corners up, and it is a rectangle: ${LCM(w)} wide, halfway between ${LCM(a)} and ${LCM(b)}, and ${LCM(h)} high.`; }
  else { const [x, y, cy] = z; w = x / 2; h = y; if(t === "k"){ P = kPic(x, y, cy, { rot:mild ? [0, 90, 30] : 0 }); n = "kite"; } else { P = triP(x, y, cy); n = "triangle"; } bad = [[x, y, `That is the whole box. The ${n} is half of it.`], [x / 2, y / 2, `That is only a quarter of the box. The ${n} is half of it.`], [x + 2, y - 1, "Cut it up and move the pieces. How wide is it then?"]]; say = `The ${n} is half of its box. A rectangle that is only half as wide as the box has the same area.`; }
  bad = bad.filter(q => !near(q[0] * q[1], w * h)); return CH(hfA(level, "or", pick(HFE.BANK.or.filter(q => q[0] === t && String(q.slice(1)) !== String(z))), { cat:"kt-rect", key:"rect" + t, row:true, start:"or", land:"wd", sig:"rc" + t + z.join(), q:`Which rectangle has the same area as this ${n}?`, pic:P, why:() => `${say} Both are ${SQC(w * h)}.` }), [[R(w, h)]].concat(bad.slice(0, 2).map(q => [R(q[0], q[1]), q[2]])));
}
/* ---------- the box and the diagonals ---------- */
function ktDiag(level){
  const [x, y, cy] = pick([[10, 6, 4], [8, 12, 9], [6, 10, 7], [12, 8, 5], [14, 6, 4], [4, 10, 7]]), k = pick(["len", "nm"]);
  if(k === "len") return CH(hfA(level, "kb", oth("kb", [x, y, cy]), { cat:"kt-diag", key:"diag", start:"cu", land:"dg", sig:"dl" + x + y, q:`This kite touches all four sides of its box. The box is ${LCM(x)} by ${LCM(y)}. How long are the kite’s two diagonals?`, pic:SHP(KIT(x, y, cy), { box:true, bw:[LCM(x), LCM(y)], dg:[null, null], H:230, W:340, aria:`A kite in a box that is ${x} cm by ${y} cm, with its two diagonals drawn` }), why:() => `One diagonal goes straight across the box, and the other one goes straight up it. So they are ${LCM(x)} and ${LCM(y)}.` }), [[`${LCM(x)} and ${LCM(y)}`], [`${LCM(x / 2)} and ${LCM(y / 2)}`, "The diagonals go all the way from side to side of the box."], ["You can’t tell without a ruler", "Look at where each diagonal starts and ends. How wide is the box there?"]]);
  const P = KIT(x, y, cy), L = shuffle([["dg", P[3], P[1]], ["sd", P[0], P[1]], ["up", P[0], P[2]]]), LT = "ABC", ok = [["dg", "up"].map(q => LT[L.findIndex(v => v[0] === q)])].map(v => v.sort().join(" and "))[0], s = LT[L.findIndex(v => v[0] === "sd")], o2 = ["dg", "up"].map(q => [LT[L.findIndex(v => v[0] === q)], s].sort().join(" and "));
  return CH(hfA(level, "kb", oth("kb", [x, y, cy]), { cat:"kt-diag", key:"diagn", row:true, start:"ar", land:"dg", sig:"dn" + x + y + ok, q:"Which two lines on this kite are its diagonals?", pic:SHP(P, { H:240, W:340, fs:19, ln:L.map((v, i) => ({ p:v[1], q:v[2], c:"#6d28d9", d:"", sw:v[0] === "sd" ? 5 : 3, w:LT[i] })), aria:"A kite with three lines marked, A, B and C. Two go from corner to opposite corner, and one is a side" }), why:() => `A diagonal goes from one corner to the opposite corner, across the inside. ${s} is a side.` }), [[ok]].concat(o2.map(v => [v, `${s} joins two corners that are next to each other. It is a side.`])));
}
/* ---------- turn the bottom corners up ---------- */
const TZ = [[4, 8, 4, 2], [6, 10, 4, 2], [4, 10, 4, 3], [5, 9, 4, 2], [2, 8, 4, 3], [6, 12, 4, 3], [3, 7, 4, 2], [7, 11, 5, 2], [8, 10, 5, 1], [3, 11, 6, 3]];
function ktTurn(level){
  const z = pick(TZ), [a, b, h, x] = z, w = (a + b) / 2, l = x / 2, r = b - (b - a - x) / 2;
  return NUMQ(hfA(level, "tg", oth("tg", z), { cat:"kt-turn", key:"turn", calc:false, start:"cu", stop:"wy", land:"ar", sig:"tn" + z.join(), q:"Cut straight down from the middle of each sloping side, and turn the corners up. It is a rectangle now. How wide is it?", pic:tPic(a, b, h, x, { ht:[], ln:[{ p:[l, 0], q:[l, h / 2], c:"#c2410c" }, { p:[r, 0], q:[r, h / 2], c:"#c2410c" }], aria:`${tSay(a, b, h)}. Two dashed lines show where to cut the bottom corners off` }), why:() => `What comes off the bottom goes on at the top. So the rectangle is halfway between ${LCM(a)} and ${LCM(b)}: ${LCM(w)} wide.` }), [LNK(w, [[b, "That is the bottom. The corners have gone from there."], [a, "That is the top. It has got longer."], [a + b, "That is the top and the bottom together. How wide is it halfway?"], [b - a, "That is how much longer the bottom is than the top."], [h, "That isn’t one of the two lengths on the picture. How wide is it halfway up?"]], { al:"How wide the rectangle is" })]);
}
/* ---------- slide the place where they cross ---------- */
function ktSlide(level){
  const z = pick(HFE.BANK.sk), [x, y, cy] = z, up = half(); void up; const P1 = SHP(KIT(x, y, cy), { dg:[null, null], W:200, H:180, aria:`A kite whose diagonals cross near the top` }), P2 = SHP(KIT(x, y, y * .3), { dg:[null, null], W:200, H:180, aria:`A kite with the same diagonals, but they cross near the bottom` });
  return CH(hfM("sk", z, { cat:"kt-slide", key:"slide", start:"gs", stop:"gs", land:"wy", sig:"sl" + z.join(), q:"One diagonal of this kite slides down, and it stays just as long. What happens to the area?", pic:`<div class="pairP">${P1}${P2}</div>`, why:() => `The box round it doesn’t change, and the kite is always half of the box: ${SMQ(`${HXS(x, y)} = ${x * y / 2}`)}.` }), [["It stays the same"], ["It gets bigger, because the kite is wider at the bottom", "It is wider at the bottom and narrower at the top. Think about the box."], ["It gets smaller, because the kite is flatter", "It is just as tall and just as wide. Think about the box."]]);
}
/* ---------- the area of a kite or a rhombus ---------- */
function ktArea(level){
  if(level === "sweet"){ const z = pick([[8, 6, 4], [6, 10, 7], [10, 6, 4], [9, 4, 3], [12, 5, 3], [6, 6, 3], [8, 10, 5], [10, 8, 4]]), [x, y, cy] = z, A = x * y / 2, rh = near(cy * 2, y); return NUMQ(hfA(level, "kb", oth("kb", z), { cat:"kt-area", key:"area", calc:false, start:"cu", land:"ar", sig:"a" + z.join(), q:`What is the area of this ${rh ? x === y ? "kite" : "rhombus" : "kite"}?`, pic:kPic(x, y, cy, { aria:`${rh ? "A rhombus" : "A kite"} with diagonals of ${x} cm and ${y} cm` }), why:() => `Its box is ${x} by ${y}, and it is half of that: ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}.` }), [ARF(A, [[x * y, "That is the whole box. This shape is half of it."], [x + y, "That adds the diagonals. Multiply them, and then halve."], [A / 2, "That halves twice. It is half of the box."]])]); }
  if(level === "mild" && half()){ const z = pick([[8, 12, 9], [6, 10, 8], [10, 9, 6], [12, 10, 7], [12, 6, 4], [8, 9, 6], [10, 14, 9]]), [x, y, cy] = z, A = x * y / 2; return NUMQ(hfA(level, "kd", oth("kd", z), { cat:"kt-area", key:"areap", calc:false, start:"di", land:"ar", sig:"ap" + z.join(), q:"The diagonals of this kite cross, and each part has been measured. What is its area?", pic:SHP(KIT(x, y, cy), { dg:[null, null], pa:[LCM(x / 2), LCM(x / 2), LCM(cy), LCM(y - cy)], H:270, W:380, aria:`A kite. One diagonal is cut into two parts of ${x / 2} cm. The other one is cut into ${cy} cm and ${y - cy} cm` }), why:() => `The diagonals are ${SMQ(`${x / 2} + ${x / 2} = ${x}`)} and ${SMQ(`${cy} + ${y - cy} = ${y}`)}. So the area is ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}\u00a0cm².` }), [ARF(A, [[x * y, "That is the whole box. The kite is half of it."], [x * y / 4, `Use the whole diagonal: ${LCM(x)}, not ${LCM(x / 2)}.`], [x / 2 * cy, `Use the whole of each diagonal, from corner to corner.`], [x / 2 * cy / 2, "That is only one of the four triangles."], [x + y, "That adds the diagonals. Multiply them, and then halve."]])]); }
  const m = level === "medium", rh = half(.6), nm = rh ? pick([["a tile", "cm"], ["a sign", "cm"], ["a window", "m"], ["a garden bed", "m"]]) : pick([["a sail", "m"], ["a kite", "cm"], ["a banner", "cm"], ["a garden bed", "m"]]);
  const z = rh ? m ? pick([[3, 4, 2.5], [2.4, 1.8, 1.5], [9, 12, 7.5], [1.6, 1.2, 1], [12, 5, 6.5], [.6, .8, .5]]) : pick([[6, 8, 5], [24, 10, 13], [16, 12, 10], [24, 18, 15], [30, 16, 17], [12, 16, 10]]) : m ? pick([[2.4, 1.4, .5, [1.3, 1.5]], [1.6, 2.1, .6, [1, 1.7]], [3, 2.8, .8, [1.7, 2.5]], [4.8, 4.2, 1, [2.6, 4]]]) : pick([[24, 14, 5, [13, 15]], [16, 21, 6, [10, 17]], [30, 28, 8, [17, 25]], [24, 21, 5, [13, 20]]]), un = m ? nm[1] : "cm", [x, y] = z, cy = rh ? y / 2 : z[2], S0 = rh ? [z[2]] : z[3], A = r6(x * y / 2), U2 = v => `${nLen(v)}\u00a0${un}`, sd = rh ? [U2(S0[0]), null, null, null] : [U2(S0[0]), U2(S0[1]), null, null], T = rh ? "rhombus" : "kite";
  return NUMQ(hfA(level, rh ? "sr" : "wl", rh ? oth("sr", z) : pick(HFE.BANK.wl.filter(q => q[0] === "k" && q[1] !== x)), { cat:"kt-area", key:"areas" + T, calc:true, keys:`0.5*${nLen(x)}*${nLen(y)}=`, start:"wh", land:"ar", sig:"as" + z.join(), q:m && nm[0] !== "a kite" ? `${cap(nm[0])} is a ${T}. What is its area?` : `What is the area of this ${T}?`, pic:SHP(KIT(x, y, cy), { dg:[U2(x), U2(y)], sd, tk:rh ? [1, 1, 1, 1] : null, H:270, W:400, rot:m ? [0, 0, 90, 25] : 0, aria:`A ${T} with diagonals of ${nLen(x)} ${un} and ${nLen(y)} ${un}, and ${rh ? `sides of ${nLen(S0[0])} ${un}` : `sides of ${nLen(S0[0])} ${un} and ${nLen(S0[1])} ${un}`}` }), why:() => `The diagonals are at a right angle to each other, so they are as long as its box: ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}. You don’t need the ${rh ? "side" : "sides"}.` }), [ARF(A, [[r6(x * y), "That is the whole box. This shape is half of it."], [r6(S0[0] * S0[0]), "The sides lean, so side × side is too big."], [r6(S0[0] * (S0[1] || S0[0])), "The sides aren’t at a right angle to each other."], [r6(S0[0] * x / 2), `${U2(S0[0])} is a side. Use the two diagonals.`], [r6(S0[0] * y / 2), `${U2(S0[0])} is a side. Use the two diagonals.`], [r6(4 * S0[0]), "That is how far it is round."]], { unit:`${un}²` })]);
}
/* ---------- half of its box, or not? ---------- */
function ktSort(level){
  if(level === "sweet"){ const w = pick([6, 8]), h = 4, D = (P, a) => SHP(P, { box:true, W:104, H:62, mx:4, my:4, cls:"inS", aria:a }), B = [[D(KIT(w, h, 2.8), "A kite in its box"), "Kite", "h"], [D(TRI(w, h, 2), "A triangle in its box"), "Triangle", "h"], [D(KIT(w, h, 2), "A rhombus in its box"), "Rhombus", "h"], [D(TRZ(w / 2, w, h, 1), "A trapezium in its box"), "Trapezium", "m"], [D([[0, 0], [w, 0], [w, h], [1.5, h], [0, h / 2]], "A shape with five sides in its box"), "Shape with five sides", "m"]], L = shuffle([B[3 + rnd(0, 1)]].concat(shuffle(B.slice(0, 3)).slice(0, 2)).concat(half() ? [] : [B[pick([3, 4])]])).filter((v, i, X) => X.findIndex(q => q[1] === v[1]) === i); return SORTQ(hfA(level, "sk", pick(HFE.BANK.sk), { cat:"kt-sort", key:"sort", start:"md", land:"wy", sig:"so" + L.map(v => v[1]).join(), q:"Each shape touches all four sides of its box. Does it cover half of the box, or more than half?", nudge:"Could the parts of the box that are left over cover the shape exactly?", why:() => `A kite, a rhombus and a triangle are always half of a box like this. ${L.some(v => v[1] === "Trapezium") ? "A trapezium is wider at the top than a triangle is, so it is more." : "The five-sided one has only one corner cut off, so it is more."}` }), L.map(v => [`<span class="inR">${v[0]}<span>${v[1]}</span></span>`, v[2]]), [["h", "Half"], ["m", "More"]]); }
  const [x, y] = pick([[8, 6], [10, 4], [6, 5], [12, 7], [9, 4]]), B = [[`A kite with diagonals of ${LCM(x)} and ${LCM(y)}`, "h"], [`A triangle, ${LCM(x)} along its base and ${LCM(y)} high`, "h"], [`A rhombus with diagonals of ${LCM(x)} and ${LCM(y)}`, "h"], [`A parallelogram, ${LCM(x)} along its base and ${LCM(y)} high`, "w"], [`A trapezium, ${LCM(x)} wide in the middle and ${LCM(y)} high`, "w"], [`A rhombus with sides of ${LCM(x)}, and ${LCM(y)} high`, "w"]], L = shuffle(shuffle(B.slice(0, 3)).slice(0, 2).concat(shuffle(B.slice(3)).slice(0, 2)));
  return SORTQ(hfA(level, "tf", pick(HFE.BANK.tf), { cat:"kt-sort", key:"sorts", start:"pa", land:"on", sig:"ss" + x + y + L.map(v => v[0]).join(), q:"Which sum gives the area of each shape?", nudge:`Does the shape fill a ${x} by ${y} rectangle when you cut it and move the pieces, or only half of it?`, why:() => `${SMQ(`${x} × ${y}`)} is a rectangle. A parallelogram makes a rectangle with its base and its height, and a trapezium makes one with its middle width and its height. A triangle is half of one, and so is a kite with those diagonals.` }), L, [["h", `½ × ${x} × ${y}`], ["w", `${x} × ${y}`]]);
}
/* ---------- drag until it has the right area ---------- */
function ktDrag(level){
  if(level === "sweet"){ const w = pick([4, 6, 8]), cy = 2, v = pick([4, 5, 6, 7].filter(k => k !== cy)), A = w * v / 2, c = 1 + w / 2, v0 = pick([3, 4, 5, 6, 7].filter(k => k !== v)); return DGQ(hfA(level, "kb", oth("kb", null), { cat:"kt-drag", key:"dragk", start:"cu", land:"ar", q:`Drag the ring to make a kite with an area of <b>${A}\u00a0cm²</b>.`, why:() => `It is ${LCM(w)} across. ${SMQ(`${HXS(w, v)} = ${A}`)}, so it has to be ${v} squares tall.` }), { n:w + 2, m:8, ax:"y", lim:[[c, c], [cy + 1, 8]], v0:[c, v0], mk:q => [[c, 0], [c + w / 2, cy], q, [c - w / 2, cy]], sol:[c, v], words:`A kite on a grid, ${w} cm across`, more:q => [[[c - w / 2, cy], [c + w / 2, cy], "#6d28d9"], [[c, 0], q, "#6d28d9"]], chk:q => { const a = w * q[1] / 2; return near(a, A) ? true : near(w * q[1], A) ? `Its box is ${A}\u00a0cm² now, and the kite is half of that.` : `Now it has an area of ${SQC(a)}.`; } }); }
  const md = level === "medium", h = pick([3, 4, 5]), b = pick([6, 7, 8]), tl = pick([1, 2]), a = pick([2, 3, 4, 5].filter(k => k !== b && isInt((k + b) * h / 2 * 2) && tl + 1 + k < 12)), A = (a + b) * h / 2, x0 = 1, X = x0 + tl, a0 = pick([1, 2, 3, 4, 5, 6].filter(k => k !== a)), n = Math.max(x0 + b, X + 7) + 1;
  return DGQ(hfA(level, "tg", oth("tg", null), { cat:"kt-drag", key:"dragt" + (md ? "2" : ""), start:"cu", land:"ar", q:md ? `Drag the ring to make a trapezium with an area of <b>${SQC(A)}</b>, and with a top that is <b>shorter than its bottom</b>.` : `Drag the ring to make a trapezium with an area of <b>${SQC(A)}</b>.`, why:() => `${md ? `There are many. In one of them, the top is ${LCM(a)} and the height is ${LCM(h)}` : `The top has to be ${LCM(a)}`}. Then it is ${LCM((a + b) / 2)} wide in the middle, and ${SMQ(`${nLen((a + b) / 2)} × ${h} = ${nLen(A)}`)}.` }), { n, m:md ? 7 : h + 1, ax:md ? "xy" : "x", lim:[[X + 1, n], md ? [1, 7] : [h, h]], v0:[X + a0, md ? pick([2, 3, 4, 5, 6].filter(k => k !== h && !near((a0 + b) * k / 2, A))) : h], base:[[x0, 0], [x0 + b, 0]], mk:q => [[x0, 0], [x0 + b, 0], q, [X, q[1]]], sol:[X + a, h], words:`A trapezium on a grid. The bottom is ${b} cm`,
    more:q => md ? [] : [[[(x0 + X) / 2, q[1] / 2], [(x0 + b + q[0]) / 2, q[1] / 2], "#6d28d9"]], chk:q => { const t = q[0] - X, ar = (t + b) * q[1] / 2; if(!near(ar, A)) return near((t + b) * q[1], A) ? `The top and the bottom together × the height is ${nLen(A)}. The area is half of that.` : `Now it has an area of ${SQC(ar)}.`; if(md && t >= b) return { nudge:"The area is right. But its top has to be shorter than its bottom." }; return true; } });
}
/* ---------- the area of a trapezium ---------- */
const TZS = [[6, 12, 4, 5], [8, 14, 4, 5], [8, 20, 8, 10], [10, 16, 4, 5], [9, 21, 8, 10], [15, 25, 12, 13], [12, 22, 12, 13], [4, 10, 4, 5], [5, 15, 12, 13]];
function ktTrap(level){
  if(level === "sweet"){ const z = pick(TZ), [a, b, h, x] = z, w = (a + b) / 2, A = w * h; return FORMQ(hfA(level, "tg", oth("tg", z), { cat:"kt-trap", key:"trap", start:"cu", land:"ar", sig:"tr" + z.join(), q:"How wide is this trapezium halfway up, and what is its area?", pic:tPic(a, b, h, x), why:() => `Halfway between ${a} and ${b} is ${nLen(w)}. So it has the same area as a rectangle ${LCM(w)} by ${LCM(h)}: ${SMQ(`${nLen(w)} × ${h} = ${nLen(A)}`)}.` }), [rowF("Halfway up", LNK(w, [[a + b, "That is the top and the bottom together. Halve it."], [b - a, "That is how much longer the bottom is."], [b, "It is narrower than its bottom halfway up."], [a, "It is wider than its top halfway up."]], { al:"How wide it is halfway up" })), rowF("The area", ARF(A, [[(a + b) * h, "That uses the top and the bottom together. Halve it."], [b * h, "That is a rectangle as wide as the bottom. The trapezium doesn’t fill it."], [a * h, "That is a rectangle as wide as the top. The trapezium is bigger."]]))]); }
  if(level === "mild"){ const z = pick(TZS), [a, b, h, s] = z, w = (a + b) / 2, A = w * h; return NUMQ(hfA(level, "tm", oth("tm", z), { cat:"kt-trap", key:"traps", calc:false, start:"mw", land:"fo", stop:"ar", sig:"ts" + z.join(), q:"What is the area of this trapezium?", pic:tPic(a, b, h, (b - a) / 2, { sd:[LCM(b), LCM(s), LCM(a), null], tk:[0, 1, 0, 1], rot:[0, 0, 180], H:240, W:400, aria:tSay(a, b, h, s) }), why:() => `Halfway up it is ${LCM(w)} wide, so its area is ${SMQ(`${nLen(w)} × ${h} = ${nLen(A)}`)}. Or ${SMQ(`½ × (${a} + ${b}) × ${h}`)}. You don’t need the ${LCM(s)}.` }), [ARF(A, [[(a + b) * h, "The top and the bottom together are twice as wide as the middle. Halve it."], [w * s, `The ${LCM(s)} side leans. How high is the trapezium?`], [(a + b) * s, `The ${LCM(s)} side leans. How high is the trapezium?`], [b * h, "That is a rectangle as wide as the bottom. The trapezium doesn’t fill it."], [a * h, "That is a rectangle as wide as the top. The trapezium is bigger."], [a + b + 2 * s, "That is how far it is round."]])]); }
  /* medium: sloping sides of two lengths, decimals, turned, real things */
  const z = pick([[8, 29, 8, 6, [17, 10], "cm"], [9, 23, 12, 5, [15, 13], "cm"], [4.5, 9, 3.6, 2.7, [4.024922, 4.5], "x"], [3, 5.1, 2, 1.5, [Math.sqrt(4.36), 2.5], "x"], [2.4, 4.5, .8, .6, [1.7, 1], "m"], [6, 12.3, 2.4, .7, [6.092618, 2.5], "x"], [10, 24, 12, 9, [13, 15], "cm"], [3.5, 5.6, 2, 0, [2.9, 2], "m"], [1.5, 4.7, 2.4, .7, [3.465545, 2.5], "x"], [12, 21, 12, 9, [12, 15], "cm"]].filter(q => q[5] !== "x")), [a, b, h, x, S, un] = z, w = r6((a + b) / 2), A = r6(w * h), U = v => `${nLen(v)}\u00a0${un}`, rt = x === 0 || near(b - a - x, 0), nm = pick(un === "m" ? ["A stage", "A garden bed", "A wall", "A roof panel"] : ["A lampshade panel", "A piece of glass", "A bag panel", "A tile"]);
  return NUMQ(hfA(level, "wl", pick(HFE.BANK.wl.filter(q => q[0] === "z")), { cat:"kt-trap", key:"trapm", calc:true, keys:`0.5*(${nLen(a)}+${nLen(b)})*${nLen(h)}=`, start:"wh", land:"ar", sig:"tm" + z.join(), q:`${nm} is a trapezium. What is its area?`, pic:SHP(TRZ(a, b, h, x), { sd:[U(b), near(S[0], h) && rt ? null : U(S[0]), U(a), near(S[1], h) && rt ? null : U(S[1])], ht:[{ i:0, w:U(h), t:rt ? .5 : .5 }], pal:[0, 2], rot:[0, 180, 90], H:260, W:410, aria:`A trapezium. Its parallel sides are ${nLen(a)} ${un} and ${nLen(b)} ${un}, and it is ${nLen(h)} ${un} from one to the other` }), why:() => `The arrows show which two sides are parallel. Halfway between ${nLen(a)} and ${nLen(b)} is ${nLen(w)}: ${SMQ(`${nLen(w)} × ${nLen(h)} = ${nLen(A)}`)}. You don’t need the sides that lean.` }), [ARF(A, [[r6((a + b) * h), "The two parallel sides together are twice the middle width. Halve it."]].concat(S.map(s => [r6(w * s), `The ${U(s)} side isn’t the height.`]), [[r6((S[0] + S[1]) / 2 * h), "Use the two sides that are parallel. The arrows show them."], [r6(b * h), "That is a rectangle as wide as the longest side."], [r6(a * h), "That is a rectangle as wide as the shorter parallel side."]]), { unit:`${un}²` })]);
}
/* ---------- which lengths do you need? ---------- */
function ktPick(level){
  const kite = level === "spicy" ? half(.35) : half(); if(kite){ const [x, y, cy, S] = pick([[24, 14, 5, [13, 15]], [16, 21, 6, [10, 17]], [30, 28, 8, [17, 25]], [24, 21, 5, [13, 20]]]); return CH(hfA(level, "wl", pick(HFE.BANK.wl.filter(q => q[0] === "k" && q[1] !== x)), { cat:"kt-pick", key:"pickk", row:true, start:"wh", land:"sp", sig:"pk" + x + y, q:"Which lengths do you need for the area of this kite?", pic:SHP(KIT(x, y, cy), { dg:[LCM(x), LCM(y)], sd:[LCM(S[0]), LCM(S[1]), null, null], H:240, W:390, rot:[0, 90, 180], aria:`A kite with diagonals of ${x} cm and ${y} cm, and sides of ${S.join(" cm and ")} cm` }), why:() => `The two diagonals are at a right angle to each other, so they tell you how wide and how high its box is: ${SMQ(HXS(x, y))}.` }), [[`${LCM(x)} and ${LCM(y)}`], [`${LCM(S[0])} and ${LCM(S[1])}`, "Those are two sides. They aren’t at a right angle to each other."], [`${LCM(S[1])} and ${LCM(x)}`, `${LCM(S[1])} is a side, and it leans.`]]); }
  const Z = level === "mild" ? pick(TZS.map(q => [q[0], q[1], q[2], (q[1] - q[0]) / 2, [q[3], q[3]]])) : pick([[8, 29, 8, 6, [17, 10]], [9, 23, 12, 5, [15, 13]], [10, 24, 12, 9, [13, 15]], [11, 32, 8, 6, [17, 10]]]), [a, b, h, x, S] = Z, two = S[0] !== S[1], spc = level === "spicy", sm = (p, q, r) => SMQ(`½ × (${p} + ${q}) × ${r}`);
  return CH(hfA(level, "wl", pick(HFE.BANK.wl.filter(q => q[0] === "z" && q[1] !== a)), { cat:"kt-pick", key:"pickz", start:"wh", land:"sp", sig:"pz" + Z.join(), q:spc ? "Which sum gives the area of this trapezium?" : "Which lengths do you need for the area of this trapezium?", pic:SHP(TRZ(a, b, h, x), { sd:[LCM(b), LCM(S[0]), LCM(a), two ? LCM(S[1]) : null], tk:two ? null : [0, 1, 0, 1], ht:[{ i:0, w:LCM(h), t:.5 }], pal:[0, 2], H:200, W:360, rot:level === "mild" ? 0 : [0, 90, 180], aria:tSay(a, b, h) + `. The sides that lean are ${S.join(" cm and ")} cm` }), why:() => `You need the two parallel sides, and the height, which is at a right angle to them: ${sm(a, b, h)}.` }), spc ? [[sm(a, b, h)], [sm(S[0], S[1], h), "Those two sides aren’t parallel. Look for the arrows."], [sm(a, b, S[1]), `The ${LCM(S[1])} side leans. It isn’t the height.`], [SMQ(`(${a} + ${b}) × ${h}`), "That is twice as big as it should be. The middle width is half of the two together."]] : [[`${LCM(a)}, ${LCM(b)} and ${LCM(h)}`], [`${LCM(a)}, ${LCM(b)} and ${LCM(S[0])}`, `The ${LCM(S[0])} side leans. It isn’t the height.`], [two ? `${LCM(S[0])}, ${LCM(S[1])} and ${LCM(h)}` : `${LCM(b)}, ${LCM(S[0])} and ${LCM(h)}`, "You need the two sides that are parallel."], ["All of them", "An area needs a width and a height. The sides that lean only tell you how far round it is."]], 3);
}
/* ---------- halfway up ---------- */
function ktMid(level){
  const [a, b, h, x] = pick([[6, 11, 4, 2], [4, 9, 4, 1], [7, 15, 5, 3], [3, 10, 4, 3], [5, 14, 5, 4], [8, 13, 5, 2], [2, 11, 5, 5], [9, 16, 6, 1]]), w = (a + b) / 2, bk = half(.4);
  return NUMQ(hfA(level, "tm", oth("tm", null), { cat:"kt-mid", key:"mid" + bk, calc:false, start:"mw", stop:"mw", land:"mw", sig:"md" + a + b + bk, q:bk ? "The dashed line is halfway up this trapezium. How long is the bottom?" : "The dashed line is halfway up this trapezium. How long is it?", pic:SHP(TRZ(a, b, h, x), { sd:[bk ? "?" : LCM(b), null, LCM(a), null], mw:bk ? LCM(w) : "?", pal:[0, 2], H:220, W:390, aria:`A trapezium. The top is ${a} cm${bk ? `, and it is ${nLen(w)} cm wide halfway up. The bottom is missing` : ` and the bottom is ${b} cm. The width halfway up is missing`}` }), why:() => bk ? `${nLen(w)} is ${nLen(w - a)} more than ${a}, so the bottom is ${nLen(w - a)} more again: ${LCM(b)}.` : `It is halfway between ${a} and ${b}: ${SMQ(`½ × (${a} + ${b}) = ${nLen(w)}`)}.` }), [LNK(bk ? b : w, bk ? [[(a + w) / 2, `That is between ${a} and ${nLen(w)}. The bottom is longer than the middle.`], [a + w, "The middle is halfway between the top and the bottom."], [w + 1, "How much longer is the middle than the top? The bottom is that much longer again."], [2 * w, "That is the top and the bottom together."]] : [[a + b, "That is the top and the bottom together. Halve it."], [b - a, "That is how much longer the bottom is than the top."], [(b - a) / 2, `That is how much longer it is than the top. Add it to ${a}.`], [a * b / 2, "Add them, and then halve."]], { al:bk ? "The bottom" : "The dashed line" })]);
}
/* ---------- what is this length for? ---------- */
function ktFor(level){
  const tz = half(), z = pick(tz ? TZS.filter(q => HFE.BANK.tm.some(v => String(v) === String(q))) : HFE.BANK.sr), s = tz ? z[3] : z[2], [a, b, h] = z, T = tz ? "trapezium" : "rhombus";
  return CH(hfM(tz ? "tm" : "sr", z, { cat:"kt-for", key:"for" + tz, start:"ar", stop:"ar", land:tz ? "pe" : "fo", sig:"fo" + z.join(), q:`You don’t need the ${LCM(s)} for the area of this ${T}. When would you need it?`, pic:tz ? tPic(a, b, h, (b - a) / 2, { sd:[LCM(b), LCM(s), LCM(a), null], tk:[0, 1, 0, 1], H:230, W:400, aria:tSay(a, b, h, s) }) : SHP(KIT(Math.max(a, b), Math.min(a, b), Math.min(a, b) / 2), { dg:[LCM(Math.max(a, b)), LCM(Math.min(a, b))], sd:[LCM(s), null, null, null], tk:[1, 1, 1, 1], H:260, W:380, aria:`A rhombus with diagonals of ${a} cm and ${b} cm, and sides of ${s} cm` }), why:() => tz ? `The two sloping sides are both ${LCM(s)}, so it is ${SMQ(`${a} + ${b} + ${s} + ${s} = ${a + b + 2 * s}`)}\u00a0cm round.` : `All four sides are ${LCM(s)}, so it is ${SMQ(`4 × ${s} = ${4 * s}`)}\u00a0cm round.` }), [[`To find how far it is round the ${T}`], ["To find the area more exactly", "The area is exact without it."], ["Never. Somebody made a mistake", `Imagine that you want to put tape round the edge of the ${T}.`]]);
}
/* ---------- one diagonal is missing ---------- */
function ktMissD(level){
  if(level === "medium"){ const z = pick(HFE.BANK.km.concat([[32, 8], [27, 6], [50, 20], [26, 13]])), [A, x] = z, y = 2 * A / x, cy = y * .62; return NUMQ(hfA(level, "km", oth("km", z), { cat:"kt-missd", key:"missd", calc:false, start:"bx", land:"di", sig:"mi" + z.join(), q:`A kite has an area of ${SQC(A)}. How long is its other diagonal?`, pic:SHP(KIT(x, y, cy), { dg:[LCM(x), "?"], H:240, W:360, aria:`A kite. One diagonal is ${x} cm, and the other one is missing` }), why:() => `Its box is twice as big: ${SQC(2 * A)}. ${SMQ(`${x} × ? = ${2 * A}`)}, so it is ${LCM(y)}.` }), [LNK(y, [[A / x, `${SMQ(`${x} × ${nLen(A / x)}`)} is ${A}, but the kite is only half of that.`], [A / x / 2, "Double the area first, to find the box."], [2 * A, "That is the area of the box."], [2 * A - x, "Undo the × with a ÷."]], { al:"The other diagonal" })]); }
  const Z = pick([[10, 60, 3], [8, 48, 4], [12, 90, 6], [7, 42, 4], [9, 63, 4], [16, 80, 3]]), [x, A, t] = Z, y = 2 * A / x, r = y - t;
  return NUMQ(hfA(level, "km", oth("km", null), { cat:"kt-missd", key:"missp", calc:true, keys:`2*${A}/${x}-${t}=`, start:"bx", land:"an", sig:"mp" + Z.join(), q:`This kite has an area of ${SQC(A)}. What is the missing length?`, pic:SHP(KIT(x, y, r), { dg:[LCM(x), null], pa:[null, null, "?", LCM(t)], H:280, W:360, aria:`A kite. One diagonal is ${x} cm. It cuts the other one into two parts. The top part is ${t} cm, and the bottom part is missing` }), why:() => `The box is ${SQC(2 * A)}, and ${SMQ(`${2 * A} ÷ ${x} = ${y}`)}. So the whole diagonal is ${LCM(y)}, and the missing part is ${SMQ(`${y} − ${t} = ${r}`)}.` }), [LNK(r, [[y, `That is the whole diagonal. ${LCM(t)} of it is above the other one.`], [A / x, "Double the area first, to find the box."], [r6(A / x - t), "Double the area first, to find the box."], [y + t, `The whole diagonal is ${LCM(y)}, and ${LCM(t)} is a part of it.`]].filter(q => q[0] > 0), { al:"The missing length" })]);
}
/* ---------- a rhombus, two ways ---------- */
function ktBoth(level){
  const z = pick(HFE.BANK.sb), [x, y, s] = z, A = x * y / 2, h = r6(A / s), P = KIT(x, y, y / 2), i = 0, f = ftQ(P, i), hgt = w => ({ i, w }); void f; void hgt;
  const flat = (o, w1, w2) => SHP(PRS(s, s, h), Object.assign({ sd:[LCM(s), null, null, null], tk:[1, 1, 1, 1], ht:[{ i:0, w:w1, t:.12 }], ln:w2 ? [{ p:[0, 0], q:PRS(s, s, h)[2], w:w2[0], c:"#6d28d9", d:"" }, { p:[s, 0], q:PRS(s, s, h)[3], w:w2[1], c:"#6d28d9", d:"" }] : [], H:270, W:420 }, o));
  if(level === "medium") return FORMQ(hfA(level, "sb", oth("sb", z), { cat:"kt-both", key:"both", calc:true, keys:`0.5*${x}*${y}/${nLen(s)}=`, start:"ar", land:"wy", sig:"bo" + z.join(), q:`This rhombus has diagonals of ${LCM(x)} and ${LCM(y)}, and sides of ${LCM(s)}. What is its area, and how high is it?`, pic:flat({ aria:`A rhombus standing on a side of ${nLen(s)} cm. Its diagonals are ${x} cm and ${y} cm, and its height is missing` }, "?", [LCM(Math.max(x, y)), LCM(Math.min(x, y))]), why:() => `Half of the box round its diagonals is ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}. It is a parallelogram too, so ${SMQ(`${nLen(s)} × ? = ${nLen(A)}`)}, and it is ${LCM(h)} high.` }), [rowF("The area", ARF(A, [[x * y, "That is the whole box. The rhombus is half of it."], [s * s, "It leans, so it is less than a square with the same sides."]])), rowF("The height", LNK(h, [[s, "It leans, so its height is less than its side."], [r6(x * y / s), "Halve the box first. Then divide by the side."], [r6(h / 2), "A parallelogram doesn’t need the half: base × height."]], { al:"The height" }))]);
  const [p, q] = half() ? [x, y] : [y, x]; return NUMQ(hfA(level, "sb", oth("sb", z), { cat:"kt-both", key:"bothb", calc:true, keys:`${nLen(s)}*${nLen(h)}*2/${p}=`, start:"ar", land:"wy", sig:"bb" + z.join() + p, q:`A rhombus has sides of ${LCM(s)}, and it is ${LCM(h)} high when it stands on one of them. One of its diagonals is ${LCM(p)}. How long is the other one?`, pic:flat({ aria:`A rhombus standing on a side of ${nLen(s)} cm. It is ${nLen(h)} cm high` }, LCM(h)), why:() => `As a parallelogram, its area is ${SMQ(`${nLen(s)} × ${nLen(h)} = ${nLen(A)}`)}. As a kite, ${SMQ(`½ × ${p} × ? = ${nLen(A)}`)}. So the other diagonal is ${SMQ(`${nLen(2 * A)} ÷ ${p} = ${q}`)}\u00a0cm.` }), [LNK(q, [[A, "That is its area, in cm²."], [r6(A / p), "½ × one diagonal × the other one is the area. Double the area first."], [p, "Then its diagonals would be the same length. It would be a square."], [r6(q * 2), "That is twice too long. Check it with ½ × one diagonal × the other one."]], { al:"The other diagonal" })]);
}
/* ---------- shrink the top ---------- */
function ktShrink(level){
  const [b, h] = pick([[12, 5], [8, 5], [16, 4], [20, 6], [12, 7], [10, 6], [8, 6], [12, 4]]), D = (a, w) => SHP(a ? TRZ(a, b, h, (b - a) / 2) : TRI(b, h, b / 2), { W:150, H:92, mx:4, my:4, cls:"inS", aria:w });
  void D; return FORMQ(hfM("tf", [b, h], { cat:"kt-shrink", key:"shrink", start:"pa", stop:"pa", land:"on", scn:{ skip:["ar*"] }, sig:"sh" + b + h, q:`A shape is ${LCM(b)} along the bottom and ${LCM(h)} high. Its top shrinks. What is its area each time?`, why:() => `Halfway up it is ${b}, then ${nLen(b * 3 / 4)}, then ${nLen(b / 2)}\u00a0cm wide, and it is always ${LCM(h)} high. Half of the top is gone in the second one, but not half of the area.` }), [
    rowF(`The top is ${LCM(b)}`, ARF(b * h, [[b * h / 2, "It is the same width all the way up, so it doesn’t need the half."], [2 * b * h, "That uses the top and the bottom together. How wide is it in the middle?"]], { al:`The area when the top is ${b} cm` })), rowF(`The top is ${LCM(b / 2)}`, ARF(b * 3 / 4 * h, [[b * h / 2, "It is more than half of the first one. How wide is it in the middle?"], [b * 1.5 * h, "That uses the top and the bottom together. Halve it."]], { al:`The area when the top is ${b / 2} cm` })), rowF("The top is 0\u00a0cm", ARF(b * h / 2, [[b * h, "It is a triangle now. How wide is it in the middle?"], [0, "The top is 0, but the shape isn’t. It is a triangle now."], [b * h / 4, "How wide is the triangle in the middle?"]], { al:"The area when the top is 0 cm" }))]);
}
/* ---------- the top is missing ---------- */
function ktTop(level){
  const sp = level === "spicy", z = pick(sp ? [[40, 11, 5, 5.2], [54, 14, 6, 6.5], [39, 8, 6, 6.5], [60, 13, 6, 6.5], [57, 13, 6, 6.5], [52.5, 16, 5, 6]] : HFE.BANK.tk.concat([[50, 13, 5], [28, 10, 4], [48, 11, 6]])), [A, b, h] = z, w = A / h, a = 2 * w - b, x = Math.max(0, (b - a) / 2);
  return NUMQ(hfA(level, "tk", oth("tk", z.slice(0, 3)), { cat:"kt-top", key:"top", calc:sp, keys:`2*${nLen(A)}/${h}-${b}=`, start:"mi", land:"to", sig:"to" + z.join(), q:`A trapezium has an area of ${SQC(A)}. It is ${LCM(b)} along the bottom, and ${LCM(h)} high. How long is its top?`, pic:SHP(TRZ(a, b, h, x), { sd:[LCM(b), null, "?", null], ht:[{ i:0, w:LCM(h), t:.5 }], pal:[0, 2], H:220, W:390, aria:`A trapezium. The bottom is ${b} cm and the height is ${h} cm. The top is missing` }), why:() => `It is ${SMQ(`${nLen(A)} ÷ ${h} = ${nLen(w)}`)}\u00a0cm wide in the middle. That is ${nLen(b - w)} less than the bottom, so the top is ${nLen(b - w)} less again: ${LCM(a)}.` }), [LNK(a, [[w, "That is how wide it is in the middle. The top is shorter than that."], [2 * w, "That is the top and the bottom together."], [r6(w / 2), "The area ÷ the height is the middle width. The top isn’t half of that."], [b, "Then it would be the same width all the way up. Check its area."], [r6(b - w), "That is how much shorter the middle is than the bottom."], [r6((w + b) / 2), "The middle is halfway between the top and the bottom."]], { al:"The top" })]);
}
/* ---------- three shapes with the same area ---------- */
function ktSame(level){
  const z = pick(HFE.BANK.sm.concat([[42, [7], [6], [6, 9]], [28, [4], [7], [4, 9]]])), [A, [th], [kx], [zh, zb]] = z, tb = 2 * A / th, ky = 2 * A / kx, za = 2 * A / zh - zb;
  return FORMQ(hfA(level, "sm", oth("sm", z), { cat:"kt-same", key:"same", calc:true, start:"t1", land:"al", sig:"sm" + z.join(), q:`Three shapes each have an area of <b>${SQC(A)}</b>. What are the missing lengths?`, why:() => `Each time, look for a width that makes ${A} with the height. ${SMQ(`${HXS(tb, th)}`)}, ${SMQ(`${HXS(kx, ky)}`)} and ${SMQ(`½ × (${nLen(za)} + ${zb}) × ${zh}`)} are all ${A}.` }), [
    rowF(`A triangle, ${LCM(th)} high. Its base`, LNK(tb, [[A / th, "A triangle is half of base × height. Double the area first."], [tb * 2, "Check it with ½ × base × height."]], { al:"The base of the triangle" })), rowF(`A kite with a diagonal of ${LCM(kx)}. The other diagonal`, LNK(ky, [[A / kx, "A kite is half of its box. Double the area first."], [ky * 2, "Check it with ½ × one diagonal × the other one."]], { al:"The other diagonal of the kite" })), rowF(`A trapezium, ${LCM(zh)} high and ${LCM(zb)} along the bottom. Its top`, LNK(za, [[r6(A / zh), "That is how wide it is in the middle."], [2 * A / zh, "That is the top and the bottom together."]], { al:"The top of the trapezium" }))]);
}
/* ---------- past kites ---------- */
function ktPast(level){
  if(half(.4)){ const [w, h, d] = pick([[8, 6, 10], [4, 3, 5], [12, 5, 13], [15, 8, 17], [24, 7, 25]]), half2 = r6(d * d / 2), P = [[0, 0], [w, 0], [w, h], [0, h]]; return CH(hfA(level, "kq", oth("kq", null), { cat:"kt-past", key:"pastr", start:"nm", land:"rt", sig:"pr" + w, q:`This rectangle has two diagonals, and both are ${LCM(d)}. Does ${SMQ(`½ × ${d} × ${d}`)} give its area?`, pic:SHP(P, { sd:[LCM(w), LCM(h), null, null], ln:[{ p:P[0], q:P[2], c:"#6d28d9", d:"" }, { p:P[3], q:P[1], c:"#6d28d9", d:"" }], H:240, W:380, aria:`A rectangle, ${w} cm by ${h} cm, with its two diagonals` }), why:() => `Its area is ${SMQ(`${w} × ${h} = ${w * h}`)}, and ${SMQ(`½ × ${d} × ${d} = ${nLen(half2)}`)}. Half of one × the other only works when the diagonals meet at a right angle.` }), [["No, because the diagonals don’t meet at a right angle"], ["Yes, because it has two diagonals", `Work out ${w} × ${h}. Is it the same?`], ["No, because a rectangle isn’t a kite", "Being a kite isn’t what matters. A square is a rectangle, and it works for a square."], ["Yes, because the diagonals are the same length", `Work out ${w} × ${h}. Is it the same?`]], 4); }
  const z = pick([[10, 8, 3, 5], [12, 9, 4, 6], [9, 8, 6, 3], [14, 10, 5, 7], [8, 9, 2, 4], [11, 6, 4, 4], [13, 10, 4, 6]]), [x, y, cx, cy] = z, P = KIT(x, y, cy, cx), A = x * y / 2, ex = r6(Math.hypot(cx, cy));
  return NUMQ(hfA(level, "kq", pick(HFE.BANK.kq.filter(q => q[0] !== x)), { cat:"kt-past", key:"past", calc:true, keys:`0.5*${x}*${y}=`, start:"nm", land:"rt", sig:"ps" + z.join(), q:"This shape isn’t a kite, but its diagonals meet at a right angle. What is its area?", pic:SHP(P, { dg:[LCM(x), LCM(y)], sd:[null, null, null, isInt(ex * 10) ? LCM(ex) : null], H:270, W:390, rot:[0, 90, 0], aria:`A shape with four different sides. Its diagonals are ${x} cm and ${y} cm, and they meet at a right angle` }), why:() => `The diagonals still cut its box into four small boxes, and the shape is half of each one: ${SMQ(`${HXS(x, y)} = ${nLen(A)}`)}.` }), [ARF(A, [[x * y, "That is the whole box. The shape is half of it."], [A / 2, "That halves twice. It is half of its box."], [x + y, "That adds the diagonals. Multiply them, and then halve."]])]);
}
/* ---------- a square from its diagonal ---------- */
function ktSquare(level){
  const d = pick([6, 18, 10, 12, 14, 16, 20, 5, 9]), A = d * d / 2, bk = half(.45);
  return NUMQ(hfA(level, "ss", oth("ss", [d]), { cat:"kt-square", key:"sq" + bk, calc:!bk, keys:`0.5*${d}*${d}=`, start:"kn", land:"bk", sig:"sq" + d + bk, q:bk ? `A square has an area of ${SQC(A)}. How long is its diagonal?` : `The diagonal of a square is ${LCM(d)}. What is its area?`, pic:bk ? "" : SHP(KIT(d, d, d / 2), { ln:[{ p:[0, d / 2], q:[d, d / 2], w:LCM(d), c:"#6d28d9", d:"" }], rot:45, H:220, W:300, aria:`A square with a diagonal of ${d} cm` }), why:() => `A square is a kite, and both of its diagonals are the same: ${SMQ(`${HXS(d, d)} = ${nLen(A)}`)}.` }), [bk ? LNK(d, [[r6(Math.sqrt(A)), "That is how long its side is. The diagonal is longer."], [A / 2, "½ × the diagonal × itself is the area. What number, times itself, makes twice the area?"], [2 * A, "That is the diagonal times itself."], [A / 4, "Side × side is the area. But how is the diagonal connected to it?"]], { al:"The diagonal" }) : ARF(A, [[d * d, `That would be a square with sides of ${LCM(d)}. Here it is the diagonal.`], [A / 2, "½ × one diagonal × the other one. Both of them are the same."], [4 * d, "That is a distance, not an area."], [2 * d, "That is the two diagonals together."]])]);
}
/* ---------- a kite cut from a sheet ---------- */
function ktCut(level){
  const [x, y] = pick(HFE.BANK.wk.concat([[60, 80], [90, 120], [30, 50]])), k = pick(["m2", "left", "many"]), A = x * y / 2, n = pick([10, 20, 25].filter(q => isInt(r6(A * q / 1e4 * 100)))) || 20;
  if(k === "many"){ const M2 = r6(A * n / 1e4); return NUMQ(hfA(level, "wk", oth("wk", [x, y]), { cat:"kt-cut", key:"cutn", calc:true, keys:`0.5*${x}*${y}*${n}/10000=`, start:"ar", land:"an", sig:"cn" + x + y + n, q:`A class makes ${n} kites. Each one has two sticks for its diagonals, ${LCM(x)} and ${LCM(y)}. How many square metres of kite is that altogether?`, why:() => `One kite is ${SMQ(`${HXS(x, y)} = ${nU4(A)}`)}\u00a0cm². ${n} of them are ${nU4(A * n)}\u00a0cm², and 1\u00a0m² is ${nU4(1e4)}\u00a0cm².` }), [ARF(M2, [[r6(M2 * 2), "That is twice too much. Each kite is half of its box."], [A * n, "That is in cm². How many m² is it?"], [r6(A / 1e4), `That is one kite. There are ${n}.`], [r6(A * n / 100), "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."]], { unit:"m²" })]); }
  const st = k === "left"; return NUMQ(hfM("wk", [x, y], { cat:"kt-cut", key:"cut" + k, calc:true, after:true, land:"mo", sig:"cu" + x + y + k, q:st ? `You cut the biggest kite that you can from a sheet of fabric, ${LCM(x)} by ${LCM(y)}. Its sticks go straight across the sheet and straight up it. How much fabric is left over?` : `A kite has two sticks for its diagonals, ${LCM(x)} and ${LCM(y)}. The tail is 2\u00a0m long. What is the area of the kite, in cm²?`, why:() => `${st ? "The kite is half of the sheet, wherever the sticks cross, so the other half is left over" : "The kite is half of its box. You don’t need the tail"}: ${SMQ(`${HXS(x, y)} = ${nU4(A)}`)}.` }), [ARF(A, [[x * y, st ? "That is the whole sheet." : "That is its whole box. The kite is half of it."], [A / 2, st ? "The kite is half of the sheet. So how much is left?" : "That halves twice."], [x + y, "That is how long the sticks are together."], [A * 2 - x - y, "Work out the area of the kite first."]])]);
}
const nU4 = v => { const s = String(r6(v)), [a, b] = s.split("."); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u202F") : a) + (b ? "." + b : ""); };
/* ---------- a trapezium in a job ---------- */
function ktBed(level){
  const Z = pick([
    { a:4, b:6, h:3, s:3.2, q:"A garden bed is a trapezium. One bag of mulch covers 2\u00a0m². How many bags do you have to buy?", n:8, un:"", w:`Its area is ${SMQ("½ × (4 + 6) × 3 = 15")}\u00a0m². 7 bags cover only 14\u00a0m², so buy 8.`, L:[[7.5, "You can’t buy half of a bag."], [7, "7 bags cover only 14\u00a0m²."], [15, "That is the area, in m². How many bags is that?"], [30, "Halve it to find the area. Then share it out into bags."]] },
    { a:3, b:7, h:4, s:4.5, q:"A deck is a trapezium. The wood costs $80 for each square metre. What does the wood for the deck cost?", n:1600, un:"dollars", w:`Its area is ${SMQ("½ × (3 + 7) × 4 = 20")}\u00a0m², and ${SMQ("20 × 80 = 1600")}.`, L:[[20, "That is the area, in m². What does it cost?"], [3200, "That is twice too much. How wide is the deck in the middle?"], [1800, "The 4.5\u00a0m side leans. How far is it from the top to the bottom?"]] },
    { a:8, b:12, h:5, s:5.4, q:"A stage is a trapezium. Its owner wants a rectangle with the same area instead, just as far from front to back. How long will the rectangle be?", n:10, un:"m", w:`It is ${SMQ("½ × (8 + 12) = 10")}\u00a0m wide in the middle, and that is the rectangle.`, L:[[50, "That is the area, in m². How long is the rectangle?"], [20, "That is the front and the back together."], [12, "Then the rectangle would be bigger than the stage."]] },
    { a:20, b:35, h:16, s:17.7, u:"cm", q:"A lampshade has 6 panels, and each one is a trapezium like this. How much fabric does it need?", n:2640, un:"cm²", w:`One panel is ${SMQ("½ × (20 + 35) × 16 = 440")}\u00a0cm², and ${SMQ("6 × 440 = 2640")}.`, L:[[440, "That is one panel. There are 6."], [5280, "That is twice too much. How wide is a panel in the middle?"], [2920.5, "The 17.7\u00a0cm side leans. How high is a panel?"]] },
    { a:9, b:15, h:7, s:7.6, q:"A wall is a trapezium. One litre of paint covers 12\u00a0m², and the wall gets two coats. How many litres is that?", n:14, un:"L", w:`The wall is ${SMQ("½ × (9 + 15) × 7 = 84")}\u00a0m². Two coats are 168\u00a0m², and ${SMQ("168 ÷ 12 = 14")}.`, L:[[7, "That is one coat. It gets two."], [84, "That is the area of the wall, in m²."], [28, "How wide is the wall in the middle?"]] } ]), u = Z.u || "m", U = v => `${nLen(v)}\u00a0${u}`, i = Z.a === 4 ? 1 : 0;
  return NUMQ(hfA(level, "wb", HFE.BANK.wb[i], { cat:"kt-bed", key:"bed" + Z.a, calc:true, keys:`0.5*(${Z.a}+${Z.b})*${Z.h}=`, start:"ar", land:"re", sig:"be" + Z.a, q:Z.q, pic:SHP(TRZ(Z.a, Z.b, Z.h, (Z.b - Z.a) / 2), { sd:[U(Z.b), U(Z.s), U(Z.a), null], ht:[{ i:0, w:U(Z.h), t:.5 }], pal:[0, 2], H:210, W:390, aria:`A trapezium. Its parallel sides are ${Z.a} ${u} and ${Z.b} ${u}, it is ${Z.h} ${u} from one to the other, and its sloping side is ${Z.s} ${u}` }), why:() => Z.w }), [Fr_(Z.n, Z.L, { unit:Z.un, al:"Your answer" })]);
}
/* ---------- make one ---------- */
function ktMake(level){
  if(half()){ const [A, S0] = pick([[24, [6, 8]], [30, [5, 12]], [18, [4, 9]], [20, [5, 8]], [36, [8, 9]], [42, [7, 12]]]), w = half(); return MAKEQ(hfA(level, "km", oth("km", null), { cat:"kt-make", key:"makek", start:"bx", land:"an", sig:"mk" + A + w, q:`A kite has an area of <b>${SQC(A)}</b>. ${w ? "Its two diagonals are whole numbers, and <b>neither of them is 1 or 2</b>." : "One diagonal is <b>more than 10\u00a0cm</b>."} Give two diagonals that work.`, why:() => `The two diagonals multiply to make ${2 * A}. One answer is ${w ? `${LCM(S0[0])} and ${LCM(S0[1])}` : `${LCM(A / 2 > 10 ? A : 2 * A)} and ${LCM(A / 2 > 10 ? 2 : 1)}`}.` }), [Fr_(S0[0], [], { al:"One diagonal", unit:"cm" }), Fr_(S0[1], [], { al:"The other diagonal", unit:"cm" })], "@0@ and @1@", ([p, q]) => { if(p <= 0 || q <= 0) return "A length has to be more than 0."; if(!near(p * q / 2, A)) return near(p * q, A) ? `Its box is ${SQC(A)} then. The kite is half of that.` : `That kite has an area of ${SQC(r6(p * q / 2))}.`; if(w && !(isInt(p) && isInt(q))) return { nudge:"The area is right. Now find two whole numbers." }; if(w && Math.min(p, q) < 3) return { nudge:"The area is right. Now find a pair without a 1 or a 2." }; if(!w && Math.max(p, q) <= 10) return { nudge:"The area is right. But one diagonal has to be more than 10\u00a0cm." }; return true; }, w ? S0 : [A / 2 > 10 ? A : 2 * A, A / 2 > 10 ? 2 : 1]); }
  const [A, h, S0] = pick([[24, 4, [5, 7]], [30, 5, [4, 8]], [36, 4, [7, 11]], [40, 5, [6, 10]], [21, 3, [5, 9]], [48, 6, [6, 10]]]), sm = 2 * A / h;
  return MAKEQ(hfA(level, "tk", oth("tk", null), { cat:"kt-make", key:"makez", start:"mi", land:"mo", sig:"mz" + A, q:`A trapezium has an area of <b>${SQC(A)}</b>, and it is ${LCM(h)} high. Its top is <b>shorter than its bottom</b>. Give a top and a bottom that work.`, why:() => `It has to be ${LCM(sm / 2)} wide in the middle, so the top and the bottom make ${sm}\u00a0cm together. One answer is ${LCM(S0[0])} and ${LCM(S0[1])}.` }), [Fr_(S0[0], [], { al:"The top", unit:"cm" }), Fr_(S0[1], [], { al:"The bottom", unit:"cm" })], "Top @0@|Bottom @1@", ([a, b]) => { if(a <= 0 || b <= 0) return "A length has to be more than 0."; if(!near((a + b) * h / 2, A)) return near((a + b) * h, A) ? `The top and the bottom together × the height is ${A}. The area is half of that.` : `That one has an area of ${SQC(r6((a + b) * h / 2))}.`; if(near(a, b)) return { nudge:"The area is right, but it is the same width all the way up. Make the top shorter than the bottom." }; if(a > b) return { nudge:"The area is right. Now turn it over, so that the top is the shorter one." }; return true; }, S0);
}
/* ---------- always, sometimes or never? ---------- */
const KTASN = [
  ["½ × one diagonal × the other diagonal gives the area of a kite.", "a", "The kite is half of the box that is as wide and as high as its diagonals."],
  ["Two kites with the same two diagonals have the same area.", "a", "They can look different, but each one is half of the same box."],
  ["You can find the area of a rhombus with base × height.", "a", "A rhombus is a parallelogram, and a kite as well."],
  ["The middle width × the height gives the area of a trapezium.", "a", "Turn the bottom corners up, and it is a rectangle with that width."],
  ["Two rhombuses with the same sides have the same area.", "s", "Only if they lean by the same amount. Push one over, and its area is less."],
  ["½ × one diagonal × the other diagonal gives the area of a rectangle.", "s", "Only for a square. In other rectangles the diagonals don’t meet at a right angle."],
  ["The diagonals of a kite are the same length.", "s", "They can be. In a square, they always are."],
  ["Side × side gives the area of a rhombus.", "s", "Only when it is a square. If it leans, its area is less."],
  ["You make the top of a trapezium half as long, and nothing else changes. Now its area is half as big.", "n", "The bottom hasn’t changed, so more than half of it is left."],
  ["The height of a trapezium is longer than its sloping sides.", "n", "Straight across is the shortest way from the top to the bottom."],
  ["A trapezium is wider halfway up than it is along its longer parallel side.", "n", "Halfway up, it is halfway between the two of them."] ];
const ktAsn = () => asnQ({ cat:"kt-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, KTASN, 4);
/* ---------- what went wrong? ---------- */
const KTM = {
  full:() => { const z = pick([[8, 6, 4], [10, 6, 4], [12, 8, 5], [10, 8, 5]]), [x, y, cy] = z; return { pic:kPic(x, y, cy, { H:200 }), q:`“The area is ${SMQ(`${x} × ${y} = ${x * y}`)}\u00a0cm².”`, w:`${SMQ(`${x} × ${y}`)} is the whole box. The kite is half of it: ${SQC(x * y / 2)}.`, L:[["That is the box round the kite, not the kite"], ["They should have added the diagonals", "Adding gives a length, not an area."], ["They should have measured the sides", "The sides aren’t at a right angle to each other, so they don’t help."]], o:hfA("sweet", "kb", oth("kb", z), { start:"cu", land:"dg" }) }; },
  bott:() => { const z = pick(TZ), [a, b, h, x] = z; return { pic:tPic(a, b, h, x, { H:180 }), q:`“The area is ${SMQ(`${b} × ${h} = ${b * h}`)}\u00a0cm².”`, w:`It is only ${LCM(b)} wide at the bottom. Halfway up it is ${LCM((a + b) / 2)} wide, so its area is ${SQC((a + b) / 2 * h)}.`, L:[[`It isn’t ${LCM(b)} wide all the way up`], [`They should have used ${SMQ(`${a} × ${h}`)}`, "It is only that wide at the top. That would be too small."], ["They should have halved it", `Then it would be a triangle. How wide is it halfway up?`]], o:hfA("sweet", "tg", oth("tg", z), { start:"cu", land:"wy" }) }; },
  side:() => { const z = pick(HFE.BANK.sr), s = z[2], x = Math.max(z[0], z[1]), y = Math.min(z[0], z[1]); return { pic:SHP(KIT(x, y, y / 2), { dg:[LCM(x), LCM(y)], sd:[LCM(s), null, null, null], tk:[1, 1, 1, 1], H:220, W:360, aria:`A rhombus with diagonals of ${x} cm and ${y} cm, and sides of ${s} cm` }), q:`“All the sides are ${LCM(s)}, so the area is ${SMQ(`${s} × ${s} = ${s * s}`)}\u00a0cm².”`, w:`That is a square with the same sides. The rhombus leans, so it isn’t ${LCM(s)} high. Its area is ${SMQ(`${HXS(x, y)} = ${x * y / 2}`)}\u00a0cm².`, L:[["That is only right for a square"], ["The four sides aren’t the same", "They are. The marks show it."], ["They should have multiplied by 4", "That gives how far round it is."]], o:hfA("mild", "sr", oth("sr", z), { start:"wh", land:"sq" }) }; },
  slope:() => { const z = pick(HFE.BANK.tm), [a, b, h, s] = z, w = (a + b) / 2; return { pic:tPic(a, b, h, (b - a) / 2, { sd:[LCM(b), LCM(s), LCM(a), null], H:180, W:330, aria:tSay(a, b, h, s) }), q:`“It is ${LCM(w)} wide in the middle, so the area is ${SMQ(`${w} × ${s} = ${w * s}`)}\u00a0cm².”`, w:`The ${LCM(s)} side leans. The trapezium is only ${LCM(h)} high: ${SMQ(`${w} × ${h} = ${w * h}`)}.`, L:[[`${LCM(s)} isn’t its height`], [`It isn’t ${LCM(w)} wide in the middle`, `It is. ${w} is halfway between ${a} and ${b}.`], ["They should have halved it", "The middle width has been halved already."]], o:hfA("mild", "tm", oth("tm", z), { start:"mw", land:"pe" }) }; },
  part:() => { const z = pick([[8, 12, 9], [12, 10, 7], [12, 6, 4], [10, 14, 9]]), [x, y, cy] = z; return { pic:SHP(KIT(x, y, cy), { dg:[null, null], pa:[LCM(x / 2), LCM(x / 2), LCM(cy), LCM(y - cy)], H:230, W:360, aria:`A kite with the parts of its diagonals marked: ${x / 2} cm and ${x / 2} cm, and ${cy} cm and ${y - cy} cm` }), q:`“The area is ${SMQ(`½ × ${x / 2} × ${y} = ${x * y / 4}`)}\u00a0cm².”`, w:`${LCM(x / 2)} is only half of that diagonal. The whole of it is ${LCM(x)}, so the area is ${SMQ(`${HXS(x, y)} = ${x * y / 2}`)}\u00a0cm².`, L:[["They used only half of one diagonal"], ["They didn’t need the ½", "They do. The kite is half of its box."], [`The other diagonal isn’t ${LCM(y)}`, `It is: ${cy} + ${y - cy} = ${y}.`]], o:hfA("mild", "kd", oth("kd", z), { start:"di", land:"ez" }) }; },
  dback:() => { const z = pick([[40, 8], [24, 6], [30, 10], [36, 12], [45, 9]]), [A, x] = z; return { q:`“A kite has an area of ${SQC(A)}, and one diagonal is ${LCM(x)}. So the other one is ${SMQ(`${A} ÷ ${x} = ${A / x}`)}\u00a0cm.”`, w:`${SMQ(`½ × ${x} × ${A / x}`)} is only ${A / 2}. The box is ${2 * A}, so it is ${SMQ(`${2 * A} ÷ ${x} = ${2 * A / x}`)}\u00a0cm.`, L:[["They forgot that a kite is half of its box"], [`They should have multiplied by ${x}`, "Then the diagonal would be much too long."], ["You can’t find it without the sides", "You can. The two diagonals are enough for the area."]], o:hfA("medium", "km", oth("km", z), { start:"bx", land:"di" }) }; },
  tback:() => { const z = pick(HFE.BANK.tk), [A, b, h] = z, w = A / h, a = 2 * w - b; return { q:`“A trapezium has an area of ${SQC(A)}. It is ${LCM(b)} along the bottom and ${LCM(h)} high. ${SMQ(`${A} ÷ ${h} = ${nLen(w)}`)}, so the top is ${LCM(w)}.”`, w:`${LCM(w)} is halfway between the top and the bottom. So the top is ${LCM(a)}.`, L:[["That is how wide it is in the middle"], ["They should have doubled it", `That is the top and the bottom together.`], [`They should have divided by ${b}`, "The area ÷ the height gives a width."]], o:hfA("medium", "tk", oth("tk", z), { start:"mi", land:"to" }) }; },
  hlf:() => { const z = pick(HFE.BANK.tf), [b, h] = z; return { q:`“A parallelogram is ${LCM(b)} along the bottom and along the top. I make the top half as long, so now it has half the area.”`, w:`Halfway up, it was ${LCM(b)} wide. Now it is ${LCM(b * .75)} wide, so three quarters of the area is left.`, L:[["Only the top is half as long. The bottom isn’t"], ["The area hasn’t changed", "It is narrower than it was, all the way up to the top."], ["It has less than half the area now", "How wide is it in the middle now?"]], o:hfA("medium", "tf", oth("tf", z), { start:"pa", land:"ze" }) }; },
};
const ktMis = misQ("kt-mis", KTM, { sweet:["full", "bott"], mild:["side", "slope", "part"], medium:["dback", "tback", "hlf"], spicy:["dback", "tback"] });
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
