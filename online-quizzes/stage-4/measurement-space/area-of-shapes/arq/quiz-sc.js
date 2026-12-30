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
ENG.hm = (function(HOOK){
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
     HOW MUCH OF THE CIRCLE?: settings
     ===================================================================== */
  const STORE = "mmt.howMuchOfTheCircle.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Radius squares", 2:"Sweep it", 3:"Unroll it", 4:"Join and cut" };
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


  /* ================= relate/cuts.js: shapes made of shapes, and cuts drawn by hand (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js, parts.js, heights.js and halves.js. A shape is a list of corners [x, y] in cm (or m), y up, in order. The scale is true.
       shapes     smP(P) corners that aren’t corners taken out · inP(P, z) inside? · sideP(P, i) · bbP(P) [x0, y0, x1, y1] · chOK(P, a, b) does the line from a to b, two places on the edge, stay inside? · splitP(P, a, b) → the two pieces
       naming     fmP(P, any) → { nm, n sides, A, ok a formula and lengths you can read, why (if not), ex "½ × 4 × 3", L:[lengths], ms:[{ p, q, v, h: a height }] what to measure }. any: a shape with diagonals that meet at a right angle counts too
                  exSum(F) the pieces as one sum · aP(nm) “a triangle”, “an …”
       cutting    candP(P) every level or upright cut from a corner · snapC(L, a, b, tol) the one a rough line means · freeC(L, a, b, near, sn) the line as it was drawn, its ends moved to the edge (to a corner when they are close, else to a whole number) → { i the piece, a, b } or { err }
       lengths    gvL(labs, p, q) is this length written on the shape already? · fnL(labs, p, q) → { v, how "7 − 4", big, oth } how to find one that isn’t (no how: it can’t be found). labs: [{ p, q }]
       coS        the picture. State: { m:"co", it:[…], ex:[x0, y0, x1, y1] room for everything in this question, … }. it: { k name, P, f colour (CUC), on 0..1, d:[dx, dy] moved, r turned (degrees) about c, t words in it (tp: where, or else a clear place is found), dash }, drawn in order, matched by k between two states
                    ln:[{ k, p, q, w words, c colour, n:[x, y] which way to put the words (else both ways are tried), sw how thick a line to draw (0: none), dash, ra, dm a dimension line with ends }] · cl:[[p, q]] cuts · bx a dashed box · gr squares, gz:[x0, y0, x1, y1] where · pt places · cv covered up · hd handles · tx lines on top · wl the widest label
       thS(it, ex, w, h)   a small one for a choice ================= */
  const CUC = { a:["#9fdcb5", "#14532d"], b:["#ddd6fe", "#6d28d9"], c:["#fde68a", "#92400e"], d:["#bae6fd", "#0369a1"], e:["#fed7aa", "#c2410c"], x:["#fdf2f8", "#be185d"], g:["#bbf7d0", "#15803d"], p:["#fde9c8", "#92400e"], w:["#ffffff", "#334155"], s:["#e2e8f0", "#475569"], n:["none", "#334155"], h:["#f5b0cb", "#9d174d"] }, CUL = ["a", "b", "c", "d", "e"], CUN = { a:"green", b:"purple", c:"yellow", d:"blue", e:"orange" };
  const EPS = 1e-6, eq2 = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6, crs = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), dsP = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const smP = P => { let L = P.filter((p, i) => !eq2(p, P[(i + 1) % P.length])); for(let ch = true; ch && L.length > 3;){ ch = false; for(let i = 0; i < L.length; i++){ const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; if(Math.abs(crs(a, L[i], b)) < 1e-7 * Math.max(1, dsP(a, b))){ L.splice(i, 1); ch = true; break; } } } return L; };
  const sideP = (P, i) => [P[i], P[(i + 1) % P.length]], bbP = P => { const x = P.map(p => p[0]), y = P.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const nrS = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0, q = [a[0] + dx * t, a[1] + dy * t]; return { t, q, d:dsP(p, q) }; };
  const onE = (P, z) => { let B = null; P.forEach((p, i) => { const r = nrS(z, p, P[(i + 1) % P.length]); if(!B || r.d < B.d - 1e-9) B = Object.assign({ i }, r); }); return B; };
  const inP = (P, z) => { let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++) if((P[i][1] > z[1]) !== (P[j][1] > z[1]) && z[0] < (P[j][0] - P[i][0]) * (z[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const chOK = (P, a, b) => { if(dsP(a, b) < 1e-3 || onE(P, a).d > 1e-5 || onE(P, b).d > 1e-5) return false; for(let k = 1; k < 40; k++){ const z = [lerp(a[0], b[0], k / 40), lerp(a[1], b[1], k / 40)]; if(!inP(P, z) || onE(P, z).d < 1e-5) return false; } return true; };
  function splitP(P, a, b){
    if(!chOK(P, a, b)) return null; const L = []; P.forEach((p, i) => { L.push(p); const q = P[(i + 1) % P.length], ad = [a, b].filter(z => !eq2(z, p) && !eq2(z, q) && nrS(z, p, q).d < 1e-5).sort((x, y) => dsP(p, x) - dsP(p, y)); L.push(...ad); });
    const i = L.findIndex(p => eq2(p, a)), j = L.findIndex(p => eq2(p, b)), run = (s, e) => { const o = []; for(let k = s; ; k = (k + 1) % L.length){ o.push(L[k]); if(k === e) break; } return o; }; return [smP(run(i, j)), smP(run(j, i))];
  }
  /* ---------------- names, and which lengths each one needs ---------------- */
  const lvl = (p, q) => Math.abs(p[1] - q[1]) < 1e-6, upr = (p, q) => Math.abs(p[0] - q[0]) < 1e-6, axS = (p, q) => lvl(p, q) || upr(p, q);
  const wdN = n => ["", "", "", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n), aP = w => `${/^[aeiou]/.test(w) ? "an" : "a"} ${w}`;
  const cN = v => String(+(+v).toFixed(4));
  function fmP(P0, any){
    const P = smP(P0), n = P.length, A = areaP(P), S4 = P.map((_, i) => sideP(P, i)), cw = cwP(P), F = { P, n, A, ok:false, L:[], ms:[], ex:"", nm:`shape with ${wdN(n)} sides` };
    const foot = (z, s) => lvl(...s) ? [z[0], s[0][1]] : [s[0][0], z[1]], M = (p, q, h) => ({ p, q, v:r6(dsP(p, q)), h:h ? 1 : 0 }), done = (nm, L, ms, ex) => Object.assign(F, { nm, L, ms, ex, ok:true });
    if(n === 3){
      F.nm = "triangle"; const c = S4.map((s, i) => ({ s, i, z:P[(i + 2) % 3] })).filter(o => axS(...o.s)).sort((a, b) => { const oa = foot(a.z, a.s), ob = foot(b.z, b.s), ia = nrS(oa, ...a.s).d < 1e-6 ? 0 : 1, ib = nrS(ob, ...b.s).d < 1e-6 ? 0 : 1; return ia - ib || (lvl(...a.s) ? 0 : 1) - (lvl(...b.s) ? 0 : 1); })[0];
      if(!c){ F.why = "none of its sides is level or straight up, so you can’t read a base and a height"; return F; } const b = M(...c.s), h = M(c.z, foot(c.z, c.s), 1); return done("triangle", [b.v, h.v], [b, h], `½ × ${cN(b.v)} × ${cN(h.v)}`);
    }
    if(n === 4){
      if(P.some((_, i) => (crs(P[(i + 3) % 4], P[i], P[(i + 1) % 4]) > 0) === cw)){ F.nm = "shape with four sides"; F.why = "there is no formula for this one"; return F; }
      const pr = (a, b) => Math.abs((a[1][0] - a[0][0]) * (b[1][1] - b[0][1]) - (a[1][1] - a[0][1]) * (b[1][0] - b[0][0])) < 1e-6, p0 = pr(S4[0], S4[2]), p1 = pr(S4[1], S4[3]), rt = Math.abs((P[1][0] - P[0][0]) * (P[2][0] - P[1][0]) + (P[1][1] - P[0][1]) * (P[2][1] - P[1][1])) < 1e-6, eqS = Math.abs(dsP(...S4[0]) - dsP(...S4[1])) < 1e-6;
      if(p0 && p1){
        F.nm = rt ? eqS ? "square" : "rectangle" : "parallelogram"; if(rt && !axS(...S4[0])){ F.why = "its sides lean, so you can’t read how long they are"; return F; }
        if(rt){ const i = lvl(...S4[0]) ? 0 : 1, b = M(...S4[i]), h = M(...S4[i + 1]); return done(F.nm, [b.v, h.v], [b, h], `${cN(b.v)} × ${cN(h.v)}`); }
        const i = [0, 1].find(k => lvl(...S4[k])), j = i == null ? [0, 1].find(k => upr(...S4[k])) : i; if(j != null){ const s = S4[j], o = S4[j + 2], f = o.map(z => ({ z, q:foot(z, s) })).sort((x, y) => nrS(x.q, ...s).d - nrS(y.q, ...s).d)[0], b = M(...s), h = M(f.z, f.q, 1); return done("parallelogram", [b.v, h.v], [b, h], `${cN(b.v)} × ${cN(h.v)}`); }
      } else if(p0 || p1){
        F.nm = "trapezium"; const s = S4[p0 ? 0 : 1], o = S4[p0 ? 2 : 3]; if(axS(...s)){ const [bg, sm] = dsP(...s) >= dsP(...o) ? [s, o] : [o, s], f = sm.map(z => ({ z, q:foot(z, bg) })).sort((x, y) => nrS(x.q, ...bg).d - nrS(y.q, ...bg).d)[0], a = M(...sm), b = M(...bg), h = M(f.z, f.q, 1); return done("trapezium", [a.v, b.v, h.v], [a, b, h], `½ × (${cN(a.v)} + ${cN(b.v)}) × ${cN(h.v)}`); }
      }
      const d = [[P[0], P[2]], [P[1], P[3]]]; if(axS(...d[0]) && axS(...d[1])){ const k = [0, 1].some(i => { const m = [(d[i][0][0] + d[i][1][0]) / 2, (d[i][0][1] + d[i][1][1]) / 2]; return nrS(m, ...d[1 - i]).d < 1e-6 || Math.abs(crs(d[1 - i][0], d[1 - i][1], m)) < 1e-6; }), rh = k && S4.every(s => Math.abs(dsP(...s) - dsP(...S4[0])) < 1e-6), [x, y] = lvl(...d[0]) ? d : [d[1], d[0]], a = M(...x), b = M(...y); if(k || any) return done(rh ? "rhombus" : k ? "kite" : "shape with four sides", [a.v, b.v], [a, b], `½ × ${cN(a.v)} × ${cN(b.v)}`); }
      F.why = F.nm === "shape with four sides" ? "there is no formula for this one" : "its sides lean, so you can’t read the lengths it needs"; if(F.nm === "shape with four sides" && !p0 && !p1) F.why = "no two sides are parallel, and it isn’t a kite"; return F;
    }
    F.why = `it has ${wdN(n)} sides, and there is no formula for that`; return F;
  }
  const exSum = F => F.map(f => f.ex).join(" + ");
  /* ---------------- cuts ---------------- */
  function candP(P){
    const o = [], put = (a, b) => { if(chOK(P, a, b) && !o.some(z => eq2(z[0], a) && eq2(z[1], b) || eq2(z[0], b) && eq2(z[1], a))) o.push([a, b]); };
    P.forEach(v => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { let T = 1e9; P.forEach((p, i) => { const q = P[(i + 1) % P.length], den = d[0] * (q[1] - p[1]) - d[1] * (q[0] - p[0]); if(Math.abs(den) < 1e-9) return; const t = ((p[0] - v[0]) * (q[1] - p[1]) - (p[1] - v[1]) * (q[0] - p[0])) / den, s = ((p[0] - v[0]) * d[1] - (p[1] - v[1]) * d[0]) / den; if(t > 1e-6 && s > -1e-9 && s < 1 + 1e-9) T = Math.min(T, t); }); if(T < 1e8) put(v.slice(), [r6(v[0] + d[0] * T), r6(v[1] + d[1] * T)]); })); return o;
  }
  /* L: the pieces. a, b: where the hand started and stopped. A rough line means the closest cut that starts at a corner */
  function snapC(L, a, b, tol){ let B = null; if(dsP(a, b) < 1e-6) return { err:"short" }; L.forEach((P, i) => candP(P).forEach(c => { const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = Math.min(Math.max(dsP(a, c[0]), dsP(b, c[1])), Math.max(dsP(a, c[1]), dsP(b, c[0]))), l = dsP(...c), far = Math.max(nrS(a, ...c).d, nrS(b, ...c).d), out = Math.max(0, dsP(a, b) - l) * .5, s = Math.min(e, far + out + Math.max(0, l - dsP(a, b)) * .4) + nrS(mid, ...c).d * .5; if(!B || s < B.s) B = { s, i, a:c[0], b:c[1] }; })); return B && B.s < tol ? B : { err:"off" }; }
  const whE = (p, s, sn) => { const [a, b] = s; if(eq2(a, b)) return a; const R = v => Math.round(v / sn) * sn, c = []; if(!upr(a, b)) c.push([0, R(p[0])], [0, R(p[0]) + sn], [0, R(p[0]) - sn]); if(!lvl(a, b)) c.push([1, R(p[1])], [1, R(p[1]) + sn], [1, R(p[1]) - sn]); let B = null; c.forEach(([k, v]) => { const t = (v - a[k]) / (b[k] - a[k]); if(t > 1e-6 && t < 1 - 1e-6){ const z = [r6(lerp(a[0], b[0], t)), r6(lerp(a[1], b[1], t))], w = [0, 1].filter(j => Math.abs(z[j] / sn - Math.round(z[j] / sn)) < 1e-6).length, d = dsP(p, z) - w * .12 * sn; if(!B || d < B.d) B = { d, z }; } }); return B ? B.z : dsP(p, a) < dsP(p, b) ? a : b; };
  function freeC(L, a, b, near, sn){
    if(dsP(a, b) < 1e-6) return { err:"short" }; const end = (P, z) => { const c = P.map(p => ({ p, d:dsP(p, z) })).sort((x, y) => x.d - y.d)[0]; if(c.d < near) return c.p; const e = onE(P, z); return whE(e.q, sideP(P, e.i), sn || 1); }; let B = null;
    L.forEach((P, i) => { const p = end(P, a), q = end(P, b), s = dsP(p, a) + dsP(q, b); if(chOK(P, p, q) && (!B || s < B.s)) B = { s, i, a:p, b:q }; }); if(B) return B;
    return { err:L.length > 1 ? "one" : "out" };
  }
  /* ---------------- lengths that are written on it, and lengths that have to be found ---------------- */
  const itv = (p, q) => lvl(p, q) ? [0, Math.min(p[0], q[0]), Math.max(p[0], q[0])] : upr(p, q) ? [1, Math.min(p[1], q[1]), Math.max(p[1], q[1])] : null;
  const gvL = (labs, p, q) => { const z = itv(p, q); return labs.some(s => { const y = itv(s.p, s.q); return z && y && y[0] === z[0] && Math.abs(y[1] - z[1]) < 1e-6 && Math.abs(y[2] - z[2]) < 1e-6 || eq2(s.p, p) && eq2(s.q, q) || eq2(s.p, q) && eq2(s.q, p); }); };
  /* the places along one direction are joined by the lengths that are written on it, so any two that are joined have a length that can be worked out: the shortest chain gives the sum. xk: [{ p, q, how, big }] lengths known another way */
  function fnL(labs, p, q, xk){
    const z = itv(p, q), v = r6(dsP(p, q)); if(!z) return { v }; const X = (xk || []).find(y => { const w = itv(y.p, y.q); return w && w[0] === z[0] && Math.abs(w[1] - z[1]) < 1e-6 && Math.abs(w[2] - z[2]) < 1e-6; }); if(X) return { v, how:X.how, big:X.big, oth:X.oth, cn:X.cn };
    const E = labs.map(s => itv(s.p, s.q)).filter(y => y && y[0] === z[0]), key = c => c.toFixed(4), Q = [[z[1], []]], seen = new Set([key(z[1])]); while(Q.length){ const [c, T] = Q.shift(); if(Math.abs(c - z[2]) < 1e-6){ if(!T.length) return { v }; const pos = T.filter(w => w > 0).sort((a, b) => b - a), neg = T.filter(w => w < 0).map(w => -w).sort((a, b) => b - a); return { v, how:pos.map(cN).join(" + ") + neg.map(w => " − " + cN(w)).join(""), big:pos[0], oth:neg.length ? neg[0] : pos[1], sub:neg.length > 0, n:T.length }; } E.forEach(y => [[y[1], y[2]], [y[2], y[1]]].forEach(([a, b]) => { if(Math.abs(a - c) < 1e-6 && !seen.has(key(b))){ seen.add(key(b)); Q.push([b, T.concat([r6(b - a)])]); } })); }
    return { v };
  }

  /* ---------------- the picture ---------------- */
  const mvP = (z, p) => { let q = p; if(z.r){ const a = z.r * Math.PI / 180, c = z.c || [0, 0], x = p[0] - c[0], y = p[1] - c[1], s = Math.sin(a), k = Math.cos(a); q = [c[0] + x * k - y * s, c[1] + x * s + y * k]; } return z.d ? [q[0] + z.d[0], q[1] + z.d[1]] : q; };
  const outN = (P, i) => { const s = bsP(P, i); return [-s.n[0], s.n[1]]; };      // which way is out, on the screen
  function coL(Z, b, u){ const fs = u * 1.12, w = txW(Z.wl || "10 cm", fs), e = Z.ex, mx = Math.min(b.w * .17, (Z.lr == null ? 1 : Z.lr) * (w + u * .5) + u * .3), mt = u * (Z.mt == null ? 1.7 : Z.mt), mb = u * (Z.mb == null ? 1.7 : Z.mb), S = Math.min((b.w - 2 * mx) / (e[2] - e[0]), (b.h - mt - mb) / (e[3] - e[1])), hh = (e[3] - e[1]) * S; return { S, x:b.x + b.w / 2 - (e[0] + e[2]) / 2 * S, y:b.y + mt + (G.wide || G.card ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2 + (e[1] + e[3]) / 2 * S }; }
  const htch = (id, c) => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fff"/><path d="M0 0V9" stroke="${c}" stroke-width="3" opacity=".45"/></pattern>`;
  function coS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = topT(sp, b0, A, B, t, op, "ct"), u = Math.min(G.u, b1.h / 11), la = coL(A, b1, u), lb = A === B ? la : coL(B, b1, u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), ox = lerp(la.x, lb.x, t), oy = lerp(la.y, lb.y, t), M = p => [ox + p[0] * S, oy - p[1] * S], inv = z => [(z[0] - ox) / S, (oy - z[1]) / S], fs = u * 1.12, D = mkD(M), id = `c${G.W | 0}x${G.card ? 1 : 0}`, lines = [], n = k => lerp(+(A[k] || 0), +(B[k] || 0), t);
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(b1.y - u * .4)}" width="${f1(b0.w)}" height="${f1(b1.h + u * .4)}"/></clipPath>${htch("hx" + id, CUC.x[1])}${htch("hh" + id, CUC.h[1])}</defs><g clip-path="url(#${id})">`;
    const cv = n("cv"), fade = (k, f) => { const a = A[k], c = B[k]; if(JSON.stringify(a) === JSON.stringify(c)){ if(c) f(c, 1); } else { if(a) f(a, 1 - seg(t, 0, .45)); if(c) f(c, seg(t, .45, 1)); } };
    const ia = {}, ib = {}; (A.it || []).forEach(z => { ia[z.k] = z; }); (B.it || []).forEach(z => { ib[z.k] = z; }); const same = A === B || t >= 1, NOW = [], tw = (a, c) => a && a.P.length === c.P.length && Math.abs(areaP(a.P) - areaP(c.P)) < 1e-6;      // the same piece, on its way: anything else fades
    const mix = (a, c) => { if(a === c || t >= 1) return c; const q = Object.assign({}, c), l = k => lerp(a[k] == null ? k === "on" ? 1 : 0 : a[k], c[k] == null ? k === "on" ? 1 : 0 : c[k], t); if(a.P.length === c.P.length) q.P = c.P.map((p, i) => [lerp(a.P[i][0], p[0], t), lerp(a.P[i][1], p[1], t)]); q.on = l("on"); q.r = l("r"); q.c = c.c || a.c; const d0 = a.d || [0, 0], d1 = c.d || [0, 0]; q.d = [lerp(d0[0], d1[0], t), lerp(d0[1], d1[1], t)]; if(a.lift || c.lift) q.d[1] += Math.sin(Math.PI * t) * (c.lift || a.lift); return q; };
    if(!same) (A.it || []).forEach(z => { if(!ib[z.k] || !tw(z, ib[z.k])) NOW.push([Object.assign({}, z, { k:z.k + "~" }), (z.on == null ? 1 : z.on) * (1 - seg(t, .35, 1)), z]); });
    (B.it || []).forEach(z => { const a = ia[z.k]; if(tw(a, z)) NOW.push([mix(a, z), null, a]); else NOW.push([z, (z.on == null ? 1 : z.on) * (same ? 1 : seg(t, 0, .7)), null]); });
    const pc = NOW.map(([z, on, a]) => ({ z, on:on == null ? z.on == null ? 1 : z.on : on, a, Q:z.P.map(p => mvP(z, p)) }));
    const fillOf = f => f === "x" ? `url(#hx${id})` : f === "h" ? `url(#hh${id})` : CUC[f][0], gz = B.gz || A.gz || B.ex, gr = n("gr");
    if(gr > .02 && !(B.gu || 0)) g += D.grid(gz[0], gz[1], gz[2], gz[3], gr * .55);
    pc.forEach(x => { if(x.on < .02 || cv > .98) return; const f = x.z.f || "a", a = x.a && !same && x.a.f !== f ? x.a.f || "a" : null; if(a) g += D.pg(x.Q, fillOf(a), CUC[a][1], 2.4, "", x.on * (1 - cv)); g += D.pg(x.Q, fillOf(f), CUC[f][1], x.z.sw || 2.4, x.z.dash ? "7 5" : "", x.on * (1 - cv) * (a ? t : 1)); x.Q.forEach((p, i) => { if(x.on > .5) lines.push(lnP(M, p, x.Q[(i + 1) % x.Q.length])); }); });
    if(gr > .02 && B.gt) pc.forEach(x => { if(x.on > .5 && x.z.f !== "x"){ const q = bbP(x.Q); g += `<clipPath id="g${id}${esc(String(x.z.k))}"><polygon points="${ptL(x.Q.map(M))}"/></clipPath><g clip-path="url(#g${id}${esc(String(x.z.k))})">${D.grid(Math.floor(q[0]), Math.floor(q[1]), Math.ceil(q[2]), Math.ceil(q[3]), gr * (1 - cv) * .8)}</g>`; } });
    fade("bx", (P, on) => { g += D.pg(P, "none", CUC.x[1], 2.6, "9 6", on * (1 - cv)); P.forEach((p, i) => lines.push(lnP(M, p, P[(i + 1) % P.length]))); });
    fade("cl", (L, on) => L.forEach(z => { g += D.ln(z[0], z[1], "#fff", Math.max(5, u * .36), "", on * (1 - cv)) + D.ln(z[0], z[1], HVC.mid, Math.max(3, u * .2), "9 6", on * (1 - cv)); lines.push(lnP(M, z[0], z[1])); }));
    const na = {}, nb = {}; (A.ln || []).forEach(z => { na[z.k] = z; }); (B.ln || []).forEach(z => { nb[z.k] = z; }); const LL = []; if(!same) (A.ln || []).forEach(z => { if(!nb[z.k]) LL.push([z, z, null, 1 - seg(t, 0, .45)]); }); (B.ln || []).forEach(z => { const a = na[z.k]; LL.push([z, a || null, z, a ? 1 : same ? 1 : seg(t, .45, 1)]); });
    LL.forEach(L => { const [z, a, c, on] = L, y = a && c && a !== c && t < 1 ? { p:[lerp(a.p[0], c.p[0], t), lerp(a.p[1], c.p[1], t)], q:[lerp(a.q[0], c.q[0], t), lerp(a.q[1], c.q[1], t)] } : z; L.push(y); const s = z.sw == null ? 0 : z.sw, col = z.c || HTC.oth; if(s) g += D.ln(y.p, y.q, col, Math.max(2.6, u * s), z.dash ? "8 5" : "", on * (1 - cv)); if(z.dm){ const e = M(y.p), f = M(y.q), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, d = [-(f[1] - e[1]) / l * u * .38, (f[0] - e[0]) / l * u * .38]; g += `<path d="M${f1(e[0] - d[0])} ${f1(e[1] - d[1])}L${f1(e[0] + d[0])} ${f1(e[1] + d[1])}M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}M${f1(f[0] - d[0])} ${f1(f[1] - d[1])}L${f1(f[0] + d[0])} ${f1(f[1] + d[1])}" stroke="${col}" stroke-width="1.8" fill="none" opacity="${(on * (1 - cv)).toFixed(2)}"/>`; lines.push(lnP(M, y.p, y.q)); } else if(s) lines.push(lnP(M, y.p, y.q)); if(z.ra){ const q = z.q, d = z.ra; g += `<g opacity="${(on * (1 - cv)).toFixed(2)}">${raS(M, q, d[0], d[1], Math.min(u * .7, dsP(z.p, z.q) * S * .3), col)}</g>`; } });
    fade("pt", (L, on) => L.forEach(z => { const e = M(z); g += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(u * .3)}" fill="#fff" stroke="${HVC.mid}" stroke-width="2.6" opacity="${(on * (1 - cv)).toFixed(2)}"/>`; }));
    if(cv > .02){ const e = B.ex, p = M([e[0], e[3]]), w = (e[2] - e[0]) * S, h = (e[3] - e[1]) * S; g += `<g opacity="${cv.toFixed(2)}"><rect x="${f1(p[0])}" y="${f1(p[1])}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u)}" fill="#ede9fe" stroke="${HVC.mid}" stroke-width="2.6"/><g transform="translate(${f1(p[0] + w / 2)} ${f1(p[1] + h / 2)}) scale(${(u * .17).toFixed(2)})"><path d="M-17 0Q0 -15 17 0Q0 15 -17 0Z" fill="#fff" stroke="${HVC.mid}" stroke-width="2"/><circle r="5.500" fill="${HVC.mid}"/></g></g>`; }
    g += "</g>"; sp.push(rawS("co", g, { z:1, o:op, lines }));
    LL.forEach(([z, a, c, on, y]) => { const w0 = a ? a.w : null, w1 = c ? c.w : null; if(!w0 && !w1) return; const N = z.n, e = M(y.p), f = M(y.q), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, nn = N || [Math.abs(f[1] - e[1]) / l, -Math.abs(f[0] - e[0]) / l]; labS(sp, "cl" + z.k, c ? a ? w0 : w1 : w0, c ? w1 : w0, t, (z.at || [.5, .4, .6, .3, .7, .2, .8]).map(k => M([lerp(y.p[0], y.q[0], k), lerp(y.p[1], y.q[1], k)])), nn, fs * (z.fs || 1), z.c || HTC.oth, { both:N ? 0 : 1, o:op * on * (1 - cv), gap:z.gap == null ? .42 : z.gap }); });
    pc.forEach(x => { const w = x.z.t; if(!(w || x.a && x.a.t) || x.on < .3) return; if(x.z.tp){ const p = M(x.z.tp); putL(sp, "cm" + x.z.k, x.a ? x.a.t : w, w, t, p[0], p[1] + u * .42, { fs:u * 1.2, c:CUC[x.z.f || "a"][1], bg:"rgba(255,255,255,.9)", fix:true, own:true, o:op * x.on * (1 - cv) }); } else midS(sp, "cm" + x.z.k, x.a ? x.a.t : w, w, t, x.Q.map(M), lines, u * 1.25, op * x.on * (1 - cv), CUC[x.z.f || "a"][1]); });
    if(!G.card){ G.co = { M, inv, S }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("cd" + h.k, p, h.c || HTC.xx, u * .58)); }); }
  }
  /* a small picture for a choice */
  function thS(it, ex, w, h, o){ o = o || {}; const k = Math.min((w - 6) / (ex[2] - ex[0]), (h - 6) / (ex[3] - ex[1])), X = p => [(w - (ex[2] - ex[0]) * k) / 2 + (p[0] - ex[0]) * k, h - (h - (ex[3] - ex[1]) * k) / 2 - (p[1] - ex[1]) * k], pg = (P, f, s, d) => `<polygon points="${ptL(P.map(X))}" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"${d ? ` stroke-dasharray="5 4"` : ""}/>`; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${it.map(z => pg(z.P, CUC[z.f][0], CUC[z.f][1], z.dash)).join("")}</svg>`; }


  /* ================= relate/pct.js: a percentage of what? (the Fractions, Decimals and Percentages series) =================
     After stage.js, bits.js, steps.js and parts.js.
       the picture  a bar of an amount (amtF, amtS) with a percentage ruler beside it (rulS). The 100% of the ruler is pinned to the end of the whole; when the whole changes, the ruler stretches
                    amtS(sp, key, F, [[from, to, fill, edge, { dash, hat, o }] …], o) · rulS(sp, key, F, W, o) W is where 100% goes, o = { y, h, max, up, marks:[[percentage, words, colour, how much of it]], dec: decimals on it, with 1 where 100% was, nums the ones to write: when nothing is said, every 10%, 20%, 25% or 50%, whichever fits } · labsS amounts under (or over) a bar, kept apart · eqS a row, made to fit
       amounts      amH(7.5, "$") as HTML, amT on the board · UN the units and how many of the smallest one they hold · sameU(a, ua, b, ub) both in the smaller unit · readAmt("45 min") reads one that was typed
       percentages  pT(37.5) 37.5%, thirds as 33⅓%, others to one decimal place (pX says whether it is exact) · mT(37.5) its decimal, 0.375 · planP(35) the easy percentages it is made from: [[10, 3], [5, 1]]
       questions    askV(q, [words, reason], value, [[words, reason, value] …]) leaves out a wrong choice that is worth the same as the right one or as another; with { u:unit } no half students are offered · holdA a choice that is judged later
     ================= */
  const UN = { s:["t", 1], min:["t", 60], h:["t", 3600], days:["t", 86400], weeks:["t", 604800], mm:["l", 1], cm:["l", 10], m:["l", 1000], km:["l", 1e6], g:["m", 1], kg:["m", 1000], t:["m", 1e6], mL:["v", 1], L:["v", 1000], c:["$", 1], $:["$", 100] };
  const UW = { s:"seconds", min:"minutes", h:"hours", days:"days", weeks:"weeks", mm:"millimetres", cm:"centimetres", m:"metres", km:"kilometres", g:"grams", kg:"kilograms", t:"tonnes", mL:"millilitres", L:"litres", c:"cents", $:"dollars" }, uW = (u, n) => { const w = UW[u] || u; return n === 1 ? w.replace(/s$/, "") : w; };
  const amT = (v, u) => u === "$" ? money(v) : u === "c" ? `${vs(v, 2)}c` : !u ? vs(v, 3) : `${vs(v, 3)}\u00a0${v === 1 && !UN[u] || v === 1 && (u === "days" || u === "weeks") ? u.replace(/s$/, "") : u}`, amH = (v, u) => `<span class="nw">${amT(v, u)}</span>`;
  const amX = (v, u) => isInt(r6(v * (u === "$" ? 100 : 1000)));   // written exactly?
  /* the same with more decimal places: for a small part that will be multiplied */
  const amLT = (v, u) => amX(v, u) ? amT(v, u) : u === "$" ? `$${vs(v, 5)}` : amT(+v.toFixed(5), u).replace(/^[\d.\u202F]+/, vs(v, 5)), amL = (v, u) => `<span class="nw">${amLT(v, u)}</span>`, amXL = v => isInt(r6(v * 1e5));
  function sameU(a, ua, b, ub){ const x = UN[ua], y = UN[ub]; if(ua === ub || !x || !y || x[0] !== y[0]) return { a, b, u:ub, f:1 }; const s = Math.min(x[1], y[1]); return { a:r6(a * x[1] / s), b:r6(b * y[1] / s), u:x[1] < y[1] ? ua : ub, f:Math.max(x[1], y[1]) / s }; }
  /* what someone typed: $45, 45 min, 2 h, 1.2kg, 60c, 24 students */
  function readAmt(t){
    let s = String(t).trim().replace(/[,\s]+(?=\d{3}(\D|$))/g, "").replace(/\s+/g, " "), m; if(!s) return { err:"Type an amount, such as $60, 45 min or 2 h." }; if(/^[-\u2212]/.test(s)) return { err:"Use amounts bigger than 0." };
    if(m = /^\$ ?(\d{1,6}(?:\.\d{1,2})?|\.\d{1,2})$/.exec(s)) return { v:+m[1], u:"$" };
    if(!(m = /^(\d{1,6}(?:\.\d{1,3})?|\.\d{1,3}) ?([a-zA-Z$]{0,14})$/.exec(s))) return { err:`I can’t read “${esc(s)}”. Type a number and its unit, such as $60, 45 min or 2 h.` };
    const w = m[2], k = { sec:"s", secs:"s", second:"s", seconds:"s", mins:"min", minute:"min", minutes:"min", hr:"h", hrs:"h", hour:"h", hours:"h", day:"days", week:"weeks", metre:"m", metres:"m", litre:"L", litres:"L", l:"L", ml:"mL", gram:"g", grams:"g", kgs:"kg", cent:"c", cents:"c", dollars:"$", H:"h", KM:"km", Kg:"kg", KG:"kg", CM:"cm", ML:"mL" }[w] || w; return { v:+m[1], u:k };
  }
  /* a percentage, as it is written */
  const TH = { 1:"⅓", 2:"⅔" };
  function pT(p){ if(isInt(r6(p * 1000))) return `${vs(p, 3)}%`; const t = Math.round(p * 3); if(Math.abs(p * 3 - t) < 1e-6) return `${Math.floor(t / 3) ? vs(Math.floor(t / 3)) : ""}${TH[t % 3]}%`; return `${vs(p, 1)}%`; }
  const pX = p => isInt(r6(p * 1000)) || Math.abs(p * 3 - Math.round(p * 3)) < 1e-6, pH = p => `<span class="nw">${pT(p)}</span>`, pE = p => pX(p) ? "=" : "≈", mT = p => vs(p / 100, 4);
  /* the easy percentages one is made from */
  function planP(p){
    if([50, 25, 20, 10, 1].includes(p)) return [[p, 1]]; if(p === 75) return [[25, 3]]; const L = []; let r = p;
    for(const b of [100, 10, 5, 2.5, 1, .5]){ if(b === 2.5 && isInt(r)) continue; const n = Math.floor(r / b + 1e-9); if(n){ L.push([b, n]); r = r6(r - n * b); } } return L;
  }

  /* ---------------- on the board ---------------- */
  const PC_ = { ink:"#6d28d9", pale:"#ede9fe", mid:"#c4b5fd", part:"#93c5fd", whole:"#eff6ff", up:"#fed7aa", down:"#fce7f3", ok:"#bbf7d0" };
  const amtF = (x, s, y, h) => ({ x, s, y, h, X:v => x + v * s, V:px => (px - x) / s });
  /* centres of labels kept apart: L = [[x, width], …] in order, between x0 and x1 */
  function spreadX(L, x0, x1, gap){
    const c = L.map(z => clamp(z[0], x0 + z[1] / 2, x1 - z[1] / 2)); for(let i = 0; i < 60; i++){ let mv = 0; for(let j = 1; j < c.length; j++){ const o = (L[j][1] + L[j - 1][1]) / 2 + gap - (c[j] - c[j - 1]); if(o > .2){ mv = 1; const a = c[j - 1] - o / 2 < x0 + L[j - 1][1] / 2 ? 0 : c[j] + o / 2 > x1 - L[j][1] / 2 ? o : o / 2; c[j - 1] -= a; c[j] += o - a; } } L.forEach((z, j) => { c[j] = clamp(c[j], x0 + z[1] / 2, x1 - z[1] / 2); }); if(!mv) break; }
    return c;
  }
  function amtS(sp, key, F, L, o){
    o = o || {}; let s = ""; const id = `am${key}${qKey}${G.card ? "c" : ""}`;
    L.forEach(([a, b, f, c, z], i) => {
      z = z || {}; const x = F.X(a), w = (b - a) * F.s, op = z.o == null ? 1 : z.o; if(w < .4 || op < .01) return; const r = Math.min(6, F.h * .14, w * .3); s += `<g opacity="${op.toFixed(2)}"><rect x="${f1(x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h)}" rx="${f1(r)}" fill="${f}" stroke="${c}" stroke-width="${z.sw || 2.2}"${z.dash ? ` stroke-dasharray="7 5"` : ""}/>`;
      if(z.hat){ s += `<clipPath id="${id}${i}"><rect x="${f1(x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(F.h)}" rx="${f1(r)}"/></clipPath><g clip-path="url(#${id}${i})">`; for(let q = x - F.h; q < x + w; q += 10) s += `<line x1="${f1(q)}" y1="${f1(F.y + F.h)}" x2="${f1(q + F.h)}" y2="${f1(F.y)}" stroke="${c}" stroke-width="1.3" opacity=".5"/>`; s += "</g>"; }
      s += "</g>";
    });
    /* cuts: [size of a part, from, to, colour, how much of it] */
    (o.cuts || []).forEach(([z, a, b, c, t]) => { if(t < .01 || z * F.s < 2.4) return; for(let v = a + z; v < b - z * .01; v += z) s += `<line x1="${f1(F.X(v))}" y1="${f1(F.y)}" x2="${f1(F.X(v))}" y2="${f1(F.y + F.h * t)}" stroke="${c}" stroke-width="${z * F.s < 7 ? .8 : 1.6}" opacity=".8"/>`; });
    sp.push(rawS(key, s, { z:o.z == null ? 1 : o.z, o:o.o == null ? 1 : o.o }));
  }
  /* words in the parts of a bar, all the same size. They are left out when they wouldn't be easy to read (all of them, or with each:true only the ones that don't fit) */
  function inS(sp, key, F, L, o){
    o = o || {}; let fs = o.fs || G.u * 1.15; const min = Math.max(9, G.u * .68), fit = z => (z[1] - z[0]) * F.s * .86 / Math.max(.01, txW(z[2], 1, "ui")); if(o.each) L = L.filter(z => fit(z) >= min); L.forEach(z => { fs = Math.min(fs, fit(z)); }); fs = Math.min(fs, F.h * .5); if(fs < min || !L.length) return false;
    L.forEach(([a, b, t, c, op], i) => { if(op == null || op > .01) sp.push(txS(key + i, F.X((a + b) / 2), F.y + F.h / 2 + fs * .35, t, { fs, c:c || COL.ink, cls:"ui", fix:true, own:true, halo:false, o:op == null ? 1 : op })); }); return true;
  }
  /* amounts beside a bar, with a little line to where each one is. L = [[value, words, colour, how much of it, size] …]; up: above the bar */
  function labsS(sp, key, F, L, o){
    o = o || {}; const u = G.u, up = !!o.up, y0 = up ? F.y : F.y + F.h, d = up ? -1 : 1, A = L.map((z, i) => ({ z, i, x:F.X(z[0]), fs:(z[4] || 1.15) * u })).filter(a => (a.z[3] == null ? 1 : a.z[3]) > .01).sort((a, b) => a.x - b.x || a.i - b.i), rc = G.rc, c = spreadX(A.map(a => [a.x, txW(a.z[1], a.fs, "ui")]), (rc ? rc.x0 : 0) + 2, (rc ? rc.x1 : G.W) - 2, u * .55), far = o.far == null ? 1 : o.far;
    A.forEach((a, j) => { const [, t, col, op] = a.z, q = op == null ? 1 : op; sp.push(rawS(`${key}l${a.i}`, `<path d="M${f1(a.x)} ${f1(y0)}L${f1(a.x)} ${f1(y0 + d * u * .32)}L${f1(c[j])} ${f1(y0 + d * u * .72)}" fill="none" stroke="${col || COL.line}" stroke-width="2"/>`, { z:1, o:q })); capS(sp, `${key}t${a.i}`, c[j], y0 + d * (u * .85 * far) + (up ? 0 : a.fs * .8), t, { c:col || COL.line, fs:a.fs, o:q }); });
  }
  /* the percentage ruler. W: the amount that is 100%. o = { y, h, max the percentage it goes to, up: its numbers are above it, marks, o, band:[from, to, colour] a part of it picked out, pin:[y, y] a line down through the end of the whole, nums } */
  function rulS(sp, key, F, W, o){
    const u = G.u, op = o.o == null ? 1 : o.o, h = o.h || u * .95, y = o.y, mx = o.max || 100, X = p => F.X(W * p / 100), up = o.up !== false, px = W * F.s / 100, col = PC_.ink, id = `ru${key}${qKey}${G.card ? "c" : ""}`; if(op < .01) return;
    let s = `<rect x="${f1(X(0))}" y="${f1(y)}" width="${f1(Math.max(1, X(Math.min(100, mx)) - X(0)))}" height="${f1(h)}" rx="3" fill="${PC_.pale}" stroke="${col}" stroke-width="1.8"/>`; if(mx > 100) s += `<rect x="${f1(X(100))}" y="${f1(y)}" width="${f1(X(mx) - X(100))}" height="${f1(h)}" rx="3" fill="#faf5ff" stroke="${col}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    const st = px * 10 >= 5 ? px >= 7 ? 1 : px * 5 >= 6 ? 5 : 10 : 50; for(let p = st; p < mx - 1e-6; p += st){ const k = p % 50 === 0 ? .82 : p % 10 === 0 ? .56 : p % 5 === 0 ? .4 : .24; s += `<line x1="${f1(X(p))}" y1="${f1(up ? y : y + h)}" x2="${f1(X(p))}" y2="${f1(up ? y + h * k : y + h - h * k)}" stroke="${col}" stroke-width="${p % 10 ? 1 : 1.5}" opacity=".85"/>`; }
    if(o.band && Math.abs(o.band[1] - o.band[0]) > 1e-6){ const [p0, p1, bc] = o.band; s += `<rect x="${f1(X(p0))}" y="${f1(y)}" width="${f1(X(p1) - X(p0))}" height="${f1(h)}" fill="${bc}" opacity=".32"/><rect x="${f1(X(p0))}" y="${f1(y)}" width="${f1(X(p1) - X(p0))}" height="${f1(h)}" fill="none" stroke="${bc}" stroke-width="2.4"/>`; }
    if(o.pin) s += `<line x1="${f1(X(100))}" y1="${f1(o.pin[0])}" x2="${f1(X(100))}" y2="${f1(o.pin[1])}" stroke="${col}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
    sp.push(rawS(key, s, { z:o.pin ? 2 : 1, o:op }));
    /* its numbers: the pill for 100% and the marks first, then the easy ones that still have room */
    const fs = u * 1.02, ly = up ? y - u * .5 : y + h + u * 1.28, M = [[100, o.dec ? "1" : "100%", "pin", 1]].concat((o.marks || []).filter(m => m[3] == null || m[3] > .01)).map((m, i) => ({ m, i, w:txW(m[1], fs, "ui") + u * .62 })).sort((a, b) => a.m[0] - b.m[0] || a.i - b.i), rc = G.rc, x0 = (rc ? rc.x0 : 0) + 2, x1 = (rc ? rc.x1 : G.W) - 2, c = spreadX(M.map(a => [X(a.m[0]), a.w]), x0, x1, u * .22), B = M.map((a, j) => [c[j] - a.w / 2, c[j] + a.w / 2]);
    M.forEach((a, j) => { const [p, t, cc, q] = a.m, pin = cc === "pin", k = pin ? "P" : a.i, xx = X(p), oo = op * (q == null ? 1 : q); sp.push(rawS(`${key}m${k}`, `<path d="M${f1(xx)} ${f1(up ? y + h * .5 : y + h * .5)}L${f1(xx)} ${f1(up ? y - u * .1 : y + h + u * .1)}L${f1(c[j])} ${f1(up ? ly + u * .3 : ly - u * .9)}" fill="none" stroke="${pin ? col : cc}" stroke-width="2.4"/><rect x="${f1(c[j] - a.w / 2)}" y="${f1(ly - fs * .98)}" width="${f1(a.w)}" height="${f1(fs * 1.36)}" rx="${f1(fs * .42)}" fill="${pin ? col : "#fff"}" stroke="${pin ? col : cc}" stroke-width="2"/>`, { z:2, o:oo })); sp.push(txS(`${key}n${k}`, c[j], ly, t, { fs, c:pin ? "#fff" : cc, cls:"ui", fix:true, own:true, halo:false, z:3, o:oo })); });
    const every = [10, 20, 25, 50].find(z => px * z >= txW(o.dec ? "0.25" : "150%", fs * .84, "ui") + u * .5) || 100, L = o.nums ? o.nums.slice() : []; if(!o.nums) for(let p = 0; p <= mx + 1e-6; p += every) L.push(p);
    L.forEach(p => { if(p > mx + 1e-6) return; const t = o.dec ? vs(p / 100, 2) : p ? `${p}%` : "0%", w = txW(t, fs * .84, "ui") + u * .5, x = clamp(X(p), x0 + w / 2, x1 - w / 2); if(B.some(b => Math.min(b[1], x + w / 2) - Math.max(b[0], x - w / 2) > 0)) return; B.push([x - w / 2, x + w / 2]); sp.push(txS(`${key}s${p}`, x, ly, t, { fs:fs * .84, c:"#8b5cf6", cls:"ui", fix:true, own:true, z:2, o:op })); });
  }
  /* a row of numbers and signs (as sumS), made smaller when it is too wide */
  function eqS(sp, key, x, y, L, fs, maxW, o){ if(o != null && o < .01) return 0; const g = z => { let w = 0; L.forEach(a => { w += a[0] === "f" ? fracW(a[1], a[2], z) : a[0] === "x" ? nmW(a[1], z * 1.1) : txW(a[1], z * 1.05) + (a[1].length < 2 ? z * .5 : z * .24); }); return w; }, f = Math.min(fs, fs * maxW / Math.max(1, g(fs))), n = sp.length; sumS(sp, key, x, y, L, f, 9); if(o != null && o < 1) for(let i = n; i < sp.length; i++) sp[i].o *= o; return f; }

  /* ---------------- questions ---------------- */
  const holdA = (q1, opts) => ({ q:q1, opts, ok:"", hold:true, why:{} });
  function wrongs(v, L){ const seen = [v]; return L.filter(z => z && isFinite(z[2]) && !seen.some(x => Math.abs(x - z[2]) < 1e-6 * Math.max(1, Math.abs(x))) && seen.push(z[2])).map(z => [z[0], z[1]]); }
  const askV = (q1, right, v, L, o) => { let W = wrongs(v, L); if(o && o.u && !UN[o.u] && isInt(v)){ const I = wrongs(v, L.filter(z => z && isInt(r6(z[2])))); if(I.length > 1) W = I; } return askD(q1, [right].concat(W), o && o.ms ? { ms:o.ms } : null); };


  /* ================= relate/dnl.js: a double number line (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js and pct.js. ONE line with two scales on it (Jeff, 28 Dec): one amount is written above the line and the other one below it, with their zeros together. A place on it is f, from 0 at the zeros to 1 at the last mark, and a pair of amounts is always at the same f, so a pair is one mark right across the line.
       dnlF(b, names, o)   where it goes: { x0, x1, y (the line), yT, yB (the same as y), fs, X(f), f(px) }, with room at the left for the names; o.top, o.bot how much room is kept above and below the line (in units of the text)
       dnlS(sp, key, D, o) the line: o = { t, b: the marks above and below, [[f, words, colour, how much of it, pill]] · names · tie:[[f, colour, how much]] a mark right across the line in that colour · o }. The zeros and the pills always show; other words are left out if they would run into something
       jmpS(sp, key, D, f0, f1, words, o)  the same jump above and below, as far as o.t; o.only "t" (above) or "b" (below); D.pt and D.pb push them further out when something else is written there
       lineS, sideS        the parts: the bare line with its arrow, and one side of it (half marks and words)
     ================= */
  const DLN = { a:1.42, b:2.1, k:.95, s:.42 };   // how far from the line: the words above it (their foot), the words below it, half a mark, half a small mark
  const lnU = () => G.lu || G.u;   // the size of the words on the line: dnlF makes them bigger when there is room
  function dnlF(b, names, o){
    o = o || {}; const tb = (o.top == null ? 4.4 : o.top) + (o.bot == null ? 4.6 : o.bot), u = G.lu = G.u * clamp(Math.min(b.w / (G.u * 31), b.h / (G.u * (tb + 1))), 1, 1.32); let fs = u * 1.02, lw = Math.max(...names.map(t => txW(t, fs, "ui"))); const c = b.w * .26; if(lw > c){ fs = Math.max(u * .68, fs * c / lw); lw = Math.max(...names.map(t => txW(t, fs, "ui"))); }
    const x0 = b.x + lw + u * 1.95, x1 = b.x + b.w - u * (o.r == null ? 2.2 : o.r), T = (o.top == null ? 4.4 : o.top) * u, B = (o.bot == null ? 4.6 : o.bot) * u, y = b.y + T + Math.max(0, b.h - T - B) * .42; return { x0, x1, y, yT:y, yB:y, fs, X:f => x0 + (x1 - x0) * f, f:px => (px - x0) / (x1 - x0) };
  }
  function lineS(sp, key, x0, x1, y, o){
    const u = lnU(), e = u * 1.35; sp.push(rawS(key, `<path d="M${f1(x0)} ${f1(y)}H${f1(x1 + e)}M${f1(x1 + e - u * .5)} ${f1(y - u * .36)}l${f1(u * .55)} ${f1(u * .36)}l${f1(-u * .55)} ${f1(u * .36)}" fill="none" stroke="${COL.line}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`, { z:1, o:o == null ? 1 : o }));
  }
  /* one side of a line: d −1 above it, 1 below it. M = [[px, words, colour, how much of it, key]]: a key (or 0 for the zero) makes it a big mark whose words always show, in a box if it has a name. o = { o, at how far from the line the words are, nk no marks } */
  function sideS(sp, key, y, d, M, o){
    o = o || {}; const u = lnU(), op = o.o == null ? 1 : o.o; if(op < .01) return; const L = M.filter(m => m[3] == null || m[3] > .01), rc = G.rc, fs = u * 1.08, ly = y + u * (o.at == null ? d < 0 ? -DLN.a : DLN.b : o.at);
    if(!o.nk){ let s = ""; L.forEach(m => { const big = m[4] || m[4] === 0; s += `<line x1="${f1(m[0])}" y1="${f1(y)}" x2="${f1(m[0])}" y2="${f1(y + d * u * (big ? DLN.k : DLN.s))}" stroke="${big ? COL.line : COL.muted}" stroke-width="${big ? 3.8 : 2.2}" stroke-linecap="round" opacity="${(m[3] == null ? 1 : m[3]).toFixed(2)}"/>`; }); sp.push(rawS(key, s, { z:1, o:op })); }
    const lo = (rc ? rc.x0 : 0) + 2, hi = (rc ? rc.x1 : G.W) - 2, A = L.map((m, i) => ({ m, i, w:txW(m[1] || "", fs * (m[4] ? 1.06 : 1), "ui") + u * (m[4] ? .75 : .4) })).filter(a => a.m[1]), K = A.filter(a => a.m[4] || a.m[4] === 0).sort((a, b) => a.m[0] - b.m[0]), z0 = K.length && K[0].m[4] === 0 ? Math.max(lo, K[0].m[0] - K[0].w / 2 - u * .1) : lo, kc = spreadX(K.map(a => [a.m[0], a.w]), z0, hi, u * .12), B = []; K.forEach((a, i) => { a.x = kc[i]; });
    /* the zero and the boxes always show: the zero stays where it is and a box that is too close moves along, with a little line back to its place */
    K.concat(A.filter(a => a.x == null).sort((a, b) => b.m[0] - a.m[0])).forEach(a => {
      const [px, t, c, q, pill] = a.m, x = a.x == null ? clamp(px, lo + a.w / 2, hi - a.w / 2) : a.x, bx = [x - a.w / 2, x + a.w / 2]; if(a.x == null && B.some(z => Math.min(z[1], bx[1]) - Math.max(z[0], bx[0]) > 0)) return; B.push(bx); const oo = op * (q == null ? 1 : q), z = fs * (pill ? 1.06 : 1), tag = pill && pill !== true ? pill : pill === 0 ? "z" : t + "@" + a.i, far = Math.abs(x - px) > 2;
      if(pill) sp.push(rawS(`${key}p${tag}`, `${far ? `<path d="M${f1(px)} ${f1(y + d * u * DLN.k * .9)}L${f1(clamp(px, x - a.w / 2 + u * .3, x + a.w / 2 - u * .3))} ${f1(y + d * u * (DLN.k + .12))}" stroke="${COL.line}" stroke-width="2.6" stroke-linecap="round"/>` : ""}<rect x="${f1(x - a.w / 2)}" y="${f1(ly - z * 1.02)}" width="${f1(a.w)}" height="${f1(z * 1.42)}" rx="${f1(z * .42)}" fill="#fff" stroke="${c || COL.line}" stroke-width="2.2"/>`, { z:2, o:oo }));
      sp.push(txS(`${key}t${tag}`, x, ly, t, { fs:z, c:c || COL.ink, cls:"ui", fix:true, own:true, halo:!pill, z:3, o:oo }));
    });
  }
  const namL = (sp, key, D, x, y, d, t, c, o) => capS(sp, key, x, y + lnU() * (d < 0 ? -DLN.a : d > 0 ? DLN.b : .36) - (D.fs < lnU() * .95 ? (lnU() - D.fs) * .3 : 0), t, { a:"end", fs:D.fs, c, o });
  function dnlS(sp, key, D, o){
    const u = lnU(), op = o.o == null ? 1 : o.o; if(op < .01) return; const M = k => (o[k] || []).map(m => [D.X(m[0]), m[1], m[2], m[3], m[4] || (m[0] === 0 ? 0 : undefined)]);
    lineS(sp, key + "l", D.x0, D.x1, D.y, op); sideS(sp, key + "t", D.y, -1, M("t"), { o:op }); sideS(sp, key + "b", D.y, 1, M("b"), { o:op });
    (o.tie || []).forEach(([f, c, q], i) => { if((q == null || q > .01) && c && c !== COL.soft) sp.push(rawS(`${key}l${i}`, `<line x1="${f1(D.X(f))}" y1="${f1(D.y - u * DLN.k)}" x2="${f1(D.X(f))}" y2="${f1(D.y + u * DLN.k)}" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`, { z:1, o:op * (q == null ? 1 : q) })); });
    (o.names || []).forEach((t, i) => namL(sp, `${key}n${i}`, D, D.x0 - u * 1.2, D.y, i ? 1 : -1, t, o.nc ? o.nc[i] : COL.ink, op));
  }
  function jmpS(sp, key, D, f0, f1_, words, o){
    o = o || {}; const u = lnU(), t = o.t == null ? 1 : o.t, c = o.c || COL.times, op = o.o == null ? 1 : o.o; if(t < .02 || op < .01) return; const x0 = D.X(f0), x1 = D.X(lerp(f0, f1_, t)), xm = D.X((f0 + f1_) / 2), lift = u * (o.lift || 2.1), fw = o.fit ? Math.min(1, (Math.abs(D.X(f1_) - x0) - u * .3) / Math.max(1, txW(words, u * 1.12, "ui"))) : 1;
    [["t", D.yT - u * (2.85 + (D.pt || 0)), -1], ["b", D.yB + u * (2.85 + (D.pb || 0)), 1]].forEach(([k, y, d]) => { if(o.only && o.only !== k) return; const hh = Math.min(lift, Math.abs(x1 - x0) * .5 + 2) * d, a = Math.atan2(-hh * 2, (x1 - x0) || 1), dir = x1 >= x0 ? 1 : -1, A = [x1 - dir * Math.abs(Math.cos(a)) * u * .5 - 0, y + Math.sin(Math.abs(a)) * d * u * .5]; sp.push(rawS(key + k, `<path d="M${f1(x0)} ${f1(y)}Q${f1((x0 + x1) / 2)} ${f1(y + 2 * hh)} ${f1(x1)} ${f1(y)}" fill="none" stroke="${c}" stroke-width="2.6"/>${t > .9 ? `<path d="M${f1(A[0] - u * .22)} ${f1(A[1] - d * u * .05)}L${f1(x1)} ${f1(y)}L${f1(A[0] + dir * u * .42)} ${f1(A[1] + d * u * .12)}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` : ""}`, { z:1, o:op })); if(t > .5) capS(sp, `${key}w${k}`, xm, y + d * lift + (d < 0 ? -u * .3 : u * 1.15), words, { c, fs:u * 1.12 * fw, o:op * seg(t, .5, 1), z:3 }); });
  }


  /* ================= relate/sectors.js: a circle and the parts of its inside (the Stage 4 Area series) =================
     After stage.js, bits.js, steps.js, parts.js, heights.js, halves.js, cuts.js, pct.js and dnl.js (cuts.js has the colours, CUC). Lengths are in cm (or m), y up, and the scale is true. Angles are in degrees, anticlockwise from the right.
       maths      onA(c, r, a) the point at angle a · secA(r, a) area · arcL(r, a) length · secP(s, ri) a sector as a list of corners · cellN(m) how many small squares of a quarter circle have their middle inside it, when the radius is m squares long · slP(z) the corners of every slice of a u item
       seS        the picture, which glides between any two states. State: { m:"se", it:[…], ex:[x0, y0, x1, y1] room for everything in this question, … }
                    it: { k name, f colour (CUC), on 0..1, d:[dx, dy] moved, r turned about c, t words in it, tp where they go, sw, dash } and ONE of
                      s:[cx, cy, r, a0, a1]  a sector (with ri: a piece of a ring). From 0 to 360 it is a whole circle, with no radius drawn
                      P:[corners]            any other shape
                      u:{ r, ri, a0, an, n, op, c:[x, y], at:[x, y], f2 } a sector in n slices: op 0 they make the sector about c · 1 they stand in a row, every second one turned over, from at (its bottom left corner)
                    ln lengths, as in cuts.js · ar:[{ k, c, r, a0, a1, w words, col, sw, q which way (1 outside, −1 inside), at }] a curved edge · an:[{ k, c, a0, a1, w, col, z size }] an angle · ce:{ r, m, n quarters } a quarter circle as small squares
                    gr squares, gz where · bx a dashed outline · dv:[[p, q]] thin lines · nl a double number line under it: { t:[[f, words]], b:[[f, words]], names, cur:{ f, t, b, c } } · spk:[x, y] a sprinkler · hd handles · tx lines on top · wl the widest label
       seT(it, ex, w, h)   a small one for a choice ================= */
  const SXR = Math.PI / 180, onA = (c, r, a) => [c[0] + r * Math.cos(a * SXR), c[1] + r * Math.sin(a * SXR)], secA = (r, a) => a / 360 * Math.PI * r * r, arcL = (r, a) => a / 360 * 2 * Math.PI * r;
  const arcQ = (c, r, a0, a1) => { const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 2.5)), P = []; for(let i = 0; i <= n; i++) P.push(onA(c, r, a0 + (a1 - a0) * i / n)); return P; };
  const secP = (s, ri) => { const [x, y, r, a, b] = s, c = [x, y], O = arcQ(c, r, a, b); if(Math.abs(b - a) >= 359.99) return ri > 1e-6 ? O.concat(arcQ(c, ri, b, a)) : O.slice(0, -1); return ri > 1e-6 ? O.concat(arcQ(c, ri, b, a)) : [c].concat(O); };
  const cellR = m => [...Array(m).keys()].map(j => { let n = 0; for(let i = 0; i < m; i++) if((i + .5) ** 2 + (j + .5) ** 2 <= m * m) n++; return n; }), cellN = m => cellR(m).reduce((a, b) => a + b, 0);
  /* slices: each one keeps its shape, and slides and turns to its place in the row */
  const rowW = u => (u.r + (u.ri || 0)) / 2 * u.an * SXR;
  function slP(u){
    const R = u.r, ri = u.ri || 0, d = u.an / u.n, w = d * SXR * (R + ri) / 2, m = (R + ri) / 2, h = R - ri, op = u.op || 0, L = []; const nr = (a, b) => { let k = (b - a) % 360; if(k > 180) k -= 360; if(k < -180) k += 360; return a + k; };
    for(let i = 0; i < u.n; i++){ const a = u.a0 + (i + .5) * d, up = i % 2, b = nr(a, up ? 90 : -90), p = onA(u.c, m, a), x = u.at[0] + (i + .5) * w, y = up ? u.at[1] + h - R + m : u.at[1] + R - m, q = [lerp(p[0], x, op), lerp(p[1], y, op)], g = lerp(a, b, op), ap = onA(q, -m, g), P = arcQ(ap, R, g - d / 2, g + d / 2); L.push({ P:ri > 1e-6 ? P.concat(arcQ(ap, ri, g + d / 2, g - d / 2)) : [ap].concat(P), up }); } return L;
  }
  const seP = z => z.s ? secP(z.s, z.ri) : z.P || [];
  const SE = (it, ex, o) => Object.assign({ m:"se", it, ex, tx:[""] }, o || {});
  const NLH = 5.7;      // how much room the line of degrees takes, in units of the text
  function seL(Z, b, u){ const fs = u * 1.12, w = txW(Z.wl || "10 cm", fs), e = Z.ex, mx = Math.min(b.w * .17, (Z.lr == null ? 1 : Z.lr) * (w + u * .5) + u * .3), mt = u * (Z.mt == null ? 1.7 : Z.mt), mb = u * (Z.mb == null ? 1.7 : Z.mb), S = Math.min((b.w - 2 * mx) / (e[2] - e[0]), (b.h - mt - mb) / (e[3] - e[1])), hh = (e[3] - e[1]) * S; return { S, x:b.x + b.w / 2 - (e[0] + e[2]) / 2 * S, y:b.y + mt + (G.wide || G.card || Z.nl ? b.h - mt - mb : Math.min(hh + u, b.h - mt - mb)) / 2 + (e[1] + e[3]) / 2 * S }; }
  function seS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const bT = topT(sp, b0, A, B, t, op, "st"), u = Math.min(G.u, bT.h / 11), nlb = { x:bT.x, y:bT.y + bT.h - NLH * u, w:bT.w, h:NLH * u }, room = Z => Z.nl ? { x:bT.x, y:bT.y, w:bT.w, h:bT.h - NLH * u } : bT;
    const la = seL(A, room(A), u), lb = A === B ? la : seL(B, room(B), u), S = Math.exp(lerp(Math.log(la.S), Math.log(lb.S), t)), ox = lerp(la.x, lb.x, t), oy = lerp(la.y, lb.y, t), M = p => [ox + p[0] * S, oy - p[1] * S], inv = z => [(z[0] - ox) / S, (oy - z[1]) / S], fs = u * 1.12, D = mkD(M), id = `s${G.W | 0}x${G.card ? 1 : 0}`, lines = [], n = k => lerp(+(A[k] || 0), +(B[k] || 0), t), same = A === B || t >= 1;
    let g = `<defs><clipPath id="${id}"><rect x="${f1(b0.x)}" y="${f1(bT.y - u * .4)}" width="${f1(b0.w)}" height="${f1(bT.h + u * .4)}"/></clipPath>${htch("hx" + id, CUC.x[1])}${htch("hh" + id, CUC.h[1])}</defs><g clip-path="url(#${id})">`;
    const fade = (k, f) => { const a = A[k], c = B[k]; if(JSON.stringify(a) === JSON.stringify(c)){ if(c) f(c, 1); } else { if(a) f(a, 1 - seg(t, 0, .45)); if(c) f(c, seg(t, .45, 1)); } }, segs = (Q, on) => { if(on > .5) for(let i = 0, k = Q.length > 24 ? 3 : 1; i < Q.length; i += k) lines.push(lnP(M, Q[i], Q[Math.min(i + k, Q.length) % Q.length])); };
    const ia = {}, ib = {}; (A.it || []).forEach(z => { ia[z.k] = z; }); (B.it || []).forEach(z => { ib[z.k] = z; }); const NOW = [], tw = (a, c) => a && (a.s && c.s || a.P && c.P && a.P.length === c.P.length || a.u && c.u && a.u.n === c.u.n);
    const mix = (a, c) => { if(a === c || same) return c; const q = Object.assign({}, c), l = (k, d) => lerp(a[k] == null ? d : a[k], c[k] == null ? d : c[k], t), lp = (x, y) => x.map((v, i) => lerp(v, y[i], t)); if(c.s){ q.s = lp(a.s, c.s); q.ri = l("ri", 0); } else if(c.P) q.P = c.P.map((p, i) => lp(a.P[i], p)); else { q.u = Object.assign({}, c.u, { r:lerp(a.u.r, c.u.r, t), ri:lerp(a.u.ri || 0, c.u.ri || 0, t), a0:lerp(a.u.a0, c.u.a0, t), an:lerp(a.u.an, c.u.an, t), op:lerp(a.u.op || 0, c.u.op || 0, t), c:lp(a.u.c, c.u.c), at:lp(a.u.at, c.u.at) }); } q.on = l("on", 1); q.r = l("r", 0); q.c = c.c || a.c; q.d = lp(a.d || [0, 0], c.d || [0, 0]); return q; };
    if(!same) (A.it || []).forEach(z => { if(!ib[z.k] || !tw(z, ib[z.k])) NOW.push([Object.assign({}, z, { k:z.k + "~" }), (z.on == null ? 1 : z.on) * (1 - seg(t, .3, .9)), z]); });
    (B.it || []).forEach(z => { const a = ia[z.k]; if(tw(a, z)) NOW.push([mix(a, z), null, a]); else NOW.push([z, (z.on == null ? 1 : z.on) * (same ? 1 : seg(t, 0, .7)), null]); });
    const pc = NOW.map(([z, on, a]) => ({ z, on:on == null ? z.on == null ? 1 : z.on : on, a, Q:seP(z).map(p => mvP(z, p)) })), fillOf = f => f === "x" ? `url(#hx${id})` : f === "h" ? `url(#hh${id})` : CUC[f][0], gz = B.gz || A.gz || B.ex, gr = n("gr"); if(gr > .02) g += D.grid(gz[0], gz[1], gz[2], gz[3], gr * .55);
    pc.forEach(x => {
      if(x.on < .02) return; const f = x.z.f || "a"; if(x.z.u){ const U = slP(x.z.u), w = Math.min(2, 40 / Math.sqrt(x.z.u.n) * S / 60, 28 / Math.max(1, x.z.u.n / 2)); U.forEach(q => { const c = CUC[q.up ? x.z.u.f2 || "b" : f], P = q.P.map(p => mvP(x.z, p)); g += D.pg(P, c[0], c[1], Math.max(.5, w), "", x.on); if(x.on > .5) lines.push(lnP(M, P[0], P[1])); }); return; }
      const a = x.a && !same && x.a.f !== f ? x.a.f || "a" : null; if(a) g += D.pg(x.Q, fillOf(a), CUC[a][1], x.z.sw || 2.4, "", x.on); g += D.pg(x.Q, fillOf(f), CUC[f][1], x.z.sw || 2.4, x.z.dash ? "7 5" : "", x.on * (a ? t : 1)); segs(x.Q, x.on);
    });
    fade("ce", (c, on) => { const R = cellR(c.m), h = c.r / c.m; for(let q = 0; q < (c.n || 1); q++){ const sx = q === 1 || q === 2 ? -1 : 1, sy = q > 1 ? -1 : 1; let d = ""; R.forEach((k, j) => { if(k){ const a = M([0, sy * j * h]), e = M([sx * k * h, sy * (j + 1) * h]); d += `M${f1(a[0])} ${f1(a[1])}H${f1(e[0])}V${f1(e[1])}H${f1(a[0])}Z`; } }); g += `<path d="${d}" fill="${CUC.c[0]}" opacity="${(on * .95).toFixed(2)}"/>`; if(h * S > 5.5){ let l = ""; for(let i = 0; i <= c.m; i++){ const p = M([sx * i * h, 0]), z = M([0, sy * i * h]), e = M([sx * c.r, sy * c.r]); l += `M${f1(p[0])} ${f1(p[1])}V${f1(e[1])}M${f1(z[0])} ${f1(z[1])}H${f1(e[0])}`; } g += `<path d="${l}" stroke="${CUC.c[1]}" stroke-width=".9" fill="none" opacity="${(on * .6).toFixed(2)}"/>`; } } });
    fade("cq", (c, on) => { g += D.pg(arcQ([0, 0], c, 0, 360).slice(0, -1), "none", CUC.a[1], 3, "", on); });
    fade("bx", (P, on) => { g += D.pg(P, "none", CUC.x[1], 2.6, "9 6", on); segs(P, on); });
    fade("dv", (L, on) => L.forEach(z => { g += D.ln(z[0], z[1], z[2] || HVC.mid, 2, z[3] ? "" : "7 5", on); lines.push(lnP(M, z[0], z[1])); }));
    const pairs = (k, f) => { const na = {}, nb = {}; (A[k] || []).forEach(z => { na[z.k] = z; }); (B[k] || []).forEach(z => { nb[z.k] = z; }); if(!same) (A[k] || []).forEach(z => { if(!nb[z.k]) f(z, z, null, 1 - seg(t, 0, .45)); }); (B[k] || []).forEach(z => { const a = na[z.k]; f(z, a || null, z, a ? 1 : same ? 1 : seg(t, .45, 1)); }); }, two = (a, c, k) => a && c && a !== c && t < 1 ? Array.isArray(c[k]) ? c[k].map((v, i) => lerp(a[k][i], v, t)) : lerp(a[k], c[k], t) : (c || a)[k], LL = [], AR = [], AN = [];
    pairs("ln", (z, a, c, on) => { const y = { p:two(a, c, "p"), q:two(a, c, "q") }; LL.push([z, a, c, on, y]); const s = z.sw == null ? 0 : z.sw, col = z.c || HTC.oth; if(s) g += D.ln(y.p, y.q, col, Math.max(2.6, u * s), z.dash ? "8 5" : "", on); if(z.dm){ const e = M(y.p), f = M(y.q), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, d = [-(f[1] - e[1]) / l * u * .38, (f[0] - e[0]) / l * u * .38]; g += `<path d="M${f1(e[0] - d[0])} ${f1(e[1] - d[1])}L${f1(e[0] + d[0])} ${f1(e[1] + d[1])}M${f1(e[0])} ${f1(e[1])}L${f1(f[0])} ${f1(f[1])}M${f1(f[0] - d[0])} ${f1(f[1] - d[1])}L${f1(f[0] + d[0])} ${f1(f[1] + d[1])}" stroke="${col}" stroke-width="1.8" fill="none" opacity="${on.toFixed(2)}"/>`; lines.push(lnP(M, y.p, y.q)); } else if(s) lines.push(lnP(M, y.p, y.q)); if(z.ra) g += `<g opacity="${on.toFixed(2)}">${raS(M, z.q, z.ra[0], z.ra[1], Math.min(u * .7, dsP(z.p, z.q) * S * .3), col)}</g>`; });
    pairs("ar", (z, a, c, on) => { const y = { c:two(a, c, "c"), r:two(a, c, "r"), a0:two(a, c, "a0"), a1:two(a, c, "a1") }; AR.push([z, a, c, on, y]); if(z.sw !== 0 && Math.abs(y.a1 - y.a0) > .1) g += `<path d="${arcQ(y.c, y.r, y.a0, y.a1).map((p, i) => { const e = M(p); return `${i ? "L" : "M"}${f1(e[0])} ${f1(e[1])}`; }).join("")}" fill="none" stroke="${z.col || HTC.xx}" stroke-width="${f1(Math.max(3, u * (z.sw || .24)))}" stroke-linecap="round" opacity="${on.toFixed(2)}"/>`; });
    pairs("an", (z, a, c, on) => { const y = { c:two(a, c, "c"), a0:two(a, c, "a0"), a1:two(a, c, "a1") }, r = u * (z.z || 1.15) / S; AN.push([z, a, c, on, y, r]); const rt = Math.abs(y.a1 - y.a0 - 90) < .01 && Math.abs(y.a0 % 90) < .01, col = z.col || HTC.ht; if(rt) g += `<g opacity="${on.toFixed(2)}">${raS(M, y.c, onA([0, 0], 1, y.a0), onA([0, 0], 1, y.a1), u * .7, col)}</g>`; else if(y.a1 - y.a0 > .3) g += `<path d="${arcQ(y.c, r, y.a0, y.a1).map((p, i) => { const e = M(p); return `${i ? "L" : "M"}${f1(e[0])} ${f1(e[1])}`; }).join("")}" fill="none" stroke="${col}" stroke-width="2.6" opacity="${on.toFixed(2)}"/>`; });
    fade("spk", (p, on) => { const e = M(p); g += `<g transform="translate(${f1(e[0])} ${f1(e[1])})" opacity="${on.toFixed(2)}"><circle r="${f1(u * .42)}" fill="#334155" stroke="#fff" stroke-width="2"/><circle r="${f1(u * .15)}" fill="#fff"/></g>`; });
    g += "</g>"; sp.push(rawS("se", g, { z:1, o:op, lines }));
    LL.forEach(([z, a, c, on, y]) => { const w0 = a ? a.w : null, w1 = c ? c.w : null; if(!w0 && !w1) return; const N = z.n, e = M(y.p), f = M(y.q), l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, nn = N || [Math.abs(f[1] - e[1]) / l, -Math.abs(f[0] - e[0]) / l]; labS(sp, "sl" + z.k, c ? a ? w0 : w1 : w0, c ? w1 : w0, t, (z.at || [.5, .4, .6, .3, .7, .2, .8]).map(k => M([lerp(y.p[0], y.q[0], k), lerp(y.p[1], y.q[1], k)])), nn, fs * (z.fs || 1), z.c || HTC.oth, { both:N ? 0 : 1, o:op * on, gap:z.gap == null ? .42 : z.gap }); });
    AR.forEach(([z, a, c, on, y]) => { const w0 = a ? a.w : null, w1 = c ? c.w : null; if(!w0 && !w1) return; const s = z.q || 1, W = txW(w1 || w0, fs), at = k => { const h = lerp(y.a0, y.a1, k), d = [Math.cos(h * SXR) * s, -Math.sin(h * SXR) * s], p = M(onA(y.c, y.r, h)), q = Math.abs(d[0]) * W / 2 + Math.abs(d[1]) * fs * .42 + u * .55; return { x:p[0] + d[0] * q, y:p[1] + d[1] * q + fs * .34 }; }, K = z.at || [.5, .4, .6, .3, .7, .22, .78], q = at(K[0]); putL(sp, "sr" + z.k, c ? a ? w0 : w1 : w0, c ? w1 : w0, t, q.x, q.y, { fs, c:z.col || HTC.xx, pri:3, o:op * on, alts:K.slice(1).map((k, i) => Object.assign(at(k), { pen:2 * (i + 1) })) }); });
    AN.forEach(([z, a, c, on, y, r]) => { const w0 = a ? a.w : null, w1 = c ? c.w : null; if(!w0 && !w1 || y.a1 - y.a0 < .3) return; const h = (y.a1 - y.a0) / 2, m = (y.a0 + y.a1) / 2, W = txW(w1 || w0, fs), hw = Math.hypot(W / 2, fs * .4), R = z.R ? z.R * S : 1e9, near9 = u * (z.z || 1.15) + hw + u * .15, wide = h >= 89 ? 0 : (hw + u * .1) / Math.sin(h * SXR), dd = Math.max(near9, wide), ins = dd + hw < R, put = (g9, d9) => { const p = M(y.c); return { x:p[0] + Math.cos(g9 * SXR) * d9, y:p[1] - Math.sin(g9 * SXR) * d9 + fs * .34 }; }, q = ins ? put(m, dd) : put(m + 180, hw + u * .5); putL(sp, "sa" + z.k, c ? a ? w0 : w1 : w0, c ? w1 : w0, t, q.x, q.y, { fs, c:z.col || HTC.ht, pri:3, o:op * on, alts:ins ? [Object.assign(put(m, dd + u * .8), { pen:2 }), Object.assign(put(m + 180, hw + u * .5), { pen:6 })] : [Object.assign(put(m + 140, hw + u * .5), { pen:2 }), Object.assign(put(m + 220, hw + u * .5), { pen:2 })] }); });
    pc.forEach(x => { const w = x.z.t; if(!(w || x.a && x.a.t) || x.on < .3) return; const col = CUC[x.z.f || "a"][1]; if(x.z.tp){ const p = M(mvP(x.z, x.z.tp)); putL(sp, "sm" + x.z.k, x.a ? x.a.t : w, w, t, p[0], p[1] + u * .42, { fs:u * 1.2, c:col, bg:"rgba(255,255,255,.9)", fix:true, own:true, o:op * x.on }); } else midS(sp, "sm" + x.z.k, x.a ? x.a.t : w, w, t, x.Q.map(M), lines, u * 1.25, op * x.on, col); });
    /* the line of degrees, under the picture */
    if(A.nl || B.nl){
      const Zb = B.nl || A.nl, on = op * (A.nl && B.nl ? 1 : same ? 1 : A.nl ? 1 - seg(t, 0, .45) : seg(t, .5, 1)); if(on > .02){ const L = dnlF(nlb, Zb.names || ["", ""], { top:2.7, bot:2.9 }), a = A.nl && A.nl.cur, c = B.nl && B.nl.cur, C = a && c && !same ? Object.assign({}, t < .5 ? a : c, { f:lerp(a.f, c.f, t) }) : c || (same ? null : a), hid = (m, w) => C && Math.abs(m[0] - C.f) < .001 && C[w], M9 = k => (Zb[k] || []).filter(m => !hid(m, k)), col = C && C.c || HTC.ht; dnlS(sp, "nl", L, { t:M9("t").concat(C && C.t ? [[C.f, C.t, col, 1, "p"]] : []), b:M9("b").concat(C && C.b ? [[C.f, C.b, col, 1, "q"]] : []), names:Zb.names, tie:C ? [[C.f, col]] : [], o:on }); if(!G.card) G.nl = L; }
    }
    if(!G.card){ G.co = { M, inv, S }; if(t >= 1) (B.hd || []).forEach(h => { const p = M(h.p); sp.push(hdlS("cd" + h.k, p, h.c || HTC.xx, u * .58)); }); }
  }
  /* a small picture for a choice */
  function seT(it, ex, w, h){ const k = Math.min((w - 8) / (ex[2] - ex[0]), (h - 8) / (ex[3] - ex[1])), X = p => [w / 2 + (p[0] - (ex[0] + ex[2]) / 2) * k, h / 2 - (p[1] - (ex[1] + ex[3]) / 2) * k], pg = (P, f, d) => `<polygon points="${ptL(P.map(X))}" fill="${f === "x" ? "#fce7f3" : CUC[f][0]}" stroke="${CUC[f][1]}" stroke-width="2" stroke-linejoin="round"${d ? ` stroke-dasharray="5 4"` : ""}/>`; return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${it.map(z => z.u ? slP(z.u).map(q => `<polygon points="${ptL(q.P.map(X))}" fill="${CUC[q.up ? "b" : z.f || "a"][0]}" stroke="${CUC[q.up ? "b" : z.f || "a"][1]}" stroke-width="1"/>`).join("") : pg(seP(z).map(p => mvP(z, p)), z.f || "a", z.dash)).join("")}</svg>`; }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)), up1 = z => z.charAt(0).toUpperCase() + z.slice(1), jcp = z => JSON.parse(JSON.stringify(z)), hyp = Math.hypot, PI = Math.PI;
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const N = v => { const s = String(+(+v).toFixed(4)), [a, b] = s.replace("-", "").split("."), q = a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, "\u202F") : a; return (s[0] === "-" ? "\u2212" : "") + q + (b ? "." + b : ""); };
  let UL_ = "cm"; const cm = v => `${N(v)}\u00a0${UL_}`, cm2 = v => `${N(v)}\u00a0${UL_}²`, $$ = v => { const c = Math.round(v * 100); return "$" + (c % 100 ? (c / 100).toFixed(2) : N(c / 100)); };
  /* 1 decimal place: a number that has been rounded always goes with ≈ or “about” */
  const R1 = v => +(+v).toFixed(1), N1 = v => { const w = R1(v), s = N(w); return isInt(w) && Math.abs(v - w) > 1e-9 ? s + ".0" : s; }, a2 = v => `about ${N1(v)}\u00a0${UL_}²`, a1 = v => `about ${N1(v)}\u00a0${UL_}`, e2 = v => `${N1(v)}\u00a0${UL_}²`, piT = k => near(k, 1) ? "π" : `${N(k)}π`, piA = k => `${piT(k)}\u00a0${UL_}²`;
  /* a short sum stays on one line, and a number stays beside its unit */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/[\d½¼¾$π][\d\u202F.π]*(?: [+\u2212×÷=≈] [\d½¼¾?$π][\d\u202F.π]*)+/g, m => m.length < 24 ? `<span class="nw0">${m}</span>` : m)).join("");
  const NU = z => typeof z === "string" ? z.replace(/(\d|π) (cm|m)(?=²|\b)/g, "$1\u00a0$2") : z;
  /* a long sum breaks before +, −, = or ≈, and never inside brackets */
  const EL = t => { let d = 0, o = "", c = "<span class=\"nw0\">"; const s = String(t).split(/(<[^>]*>)/).flatMap(z => z[0] === "<" ? [z] : [...z]); for(let i = 0; i < s.length; i++){ const h = s[i]; if(h === "(") d++; if(h === ")") d--; if(h === " " && !d && (/^[+−=≈]$/.test(s[i + 1] || "") && s[i + 2] === " " || s[i - 1] === ")")){ o += c + "</span> "; c = "<span class=\"nw0\">"; } else c += h; } return `<span class="eqn eqE">${o}${c}</span></span>`; };
  const WH = (w, h) => `${N(w)} × ${N(h)}`, PRR = r => `π × ${N(r)} × ${N(r)}`, THf = a => nmH(FN(a, 360)), FW = { 90:"a quarter", 180:"half", 270:"three quarters", 360:"all" }, FS = { 90:"¼", 180:"½", 270:"¾" }, FD9 = { 90:[1, 4], 180:[1, 2], 270:[3, 4] }, DG = a => `${N(a)}°`, by = (a, b) => `${cm(a)} by ${cm(b)}`;

  /* =====================================================================
     THE QUESTIONS
     1  { k:"rs", r } how many radius squares cover the circle? · { k:"rd", d } from the diameter · { k:"pz", D, d, n } one big pizza or n small ones · { k:"pg", r } a round peg in a square hole
     2  { k:"sw", A, a } the whole circle is known · { k:"sm", r, a } from the reach · { k:"sa", r, a } any angle, and the rule · { k:"se", r, a, g, r2, a2 } in terms of π; which angle waters more; how far does another one reach?
     3  { k:"u1", e, r } a slice opened out · { k:"u2", e, r } a slice of pizza, and a triangle · { k:"u3", r, a } two ways · { k:"u4", p, q, w, A2, r2 } a curved path, and backwards
     4  { k:"j1", W, H } half a circle on a rectangle · { k:"j2", s, t } a piece cut from a square · { k:"j3", L, W, c } a field with two round ends · { k:"j4", R, i, a } a wiper · { k:"j5", L, w, h } a dog on a rope at the corner of a shed · { k:"j6", s } a leaf, counted twice
     ===================================================================== */
  const BANK = {
    rs:[[5], [4], [6], [10], [3], [8]], rd:[[10], [12], [8], [20], [16], [6]],
    pz:[[30, 20, 2], [40, 30, 2], [36, 18, 4], [32, 18, 3], [28, 16, 3], [30, 24, 2]], pg:[[10], [5], [6], [20]],
    sw:[[48, 90], [60, 90], [80, 270], [36, 180], [120, 90], [200, 270], [28, 180], [100, 90]], sm:[[6, 90], [8, 180], [5, 270], [10, 90], [4, 270], [12, 180], [9, 90], [7, 270]],
    sa:[[6, 40], [10, 72], [9, 100], [12, 50], [5, 144], [8, 75], [15, 20], [7, 200]], se:[[9, 40, 120, 6, 60], [6, 100, 150, 12, 20], [12, 75, 30, 9, 80], [10, 72, 90, 6, 80], [6, 70, 130, 9, 160], [12, 50, 80, 6, 110]],
    u1:[[12, 8], [10, 7], [16, 9], [14, 10], [18, 10], [8, 6]], u2:[[15, 14], [18, 15], [12, 13], [20, 16], [10, 11]],
    u3:[[6, 120], [9, 80], [10, 100], [8, 60], [12, 75], [5, 150]], u4:[[20, 26, 3, 60, 10], [8, 12, 4, 45, 9], [15, 21, 4, 56, 8], [30, 40, 5, 36, 6], [10, 16, 4, 100, 10]],
    j1:[[6, 5], [4, 6], [8, 5], [10, 6], [6, 8], [12, 7]], j2:[[10, "q"], [8, "c"], [8, "h"], [6, "q"], [10, "c"], [12, "h"]],
    j3:[[8, 6, 12], [12, 8, 9], [10, 4, 15], [14, 10, 8], [9, 6, 11]], j4:[[60, 20, 120], [50, 20, 90], [45, 15, 120], [60, 30, 150], [40, 10, 180]],
    j5:[[5, 4, 3], [10, 8, 6], [6, 5, 4], [8, 6, 4], [7, 5, 3], [9, 7, 5]], j6:[[10], [8], [6], [12], [20]] };
  const KEY = { rs:["r"], rd:["d"], pz:["D", "d", "n"], pg:["r"], sw:["A", "a"], sm:["r", "a"], sa:["r", "a"], se:["r", "a", "g", "r2", "a2"], u1:["e", "r"], u2:["e", "r"], u3:["r", "a"], u4:["p", "q", "w", "A2", "r2"], j1:["W", "H"], j2:["s", "t"], j3:["L", "W", "c"], j4:["R", "i", "a"], j5:["L", "w", "h"], j6:["s"] };
  const MKQ = {}; Object.keys(KEY).forEach(k => { MKQ[k] = z => { const q = { k }; KEY[k].forEach((n, i) => { q[n] = z[i]; }); return q; }; });
  const LS = k => BANK[k], from = k => MKQ[k](pick(LS(k)));
  const MIX = { 1:{ sweet:["rs"], mild:["rd"], med:["pz"], spicy:["pg"] }, 2:{ sweet:["sw"], mild:["sm"], med:["sa"], spicy:["se"] }, 3:{ sweet:["u1"], mild:["u2"], med:["u3"], spicy:["u4"] }, 4:{ sweet:["j1"], mild:["j2"], med:["j3", "j4"], spicy:["j5", "j6"] } };
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = from(pick(MIX[tab][l])); q.tab = tab; q.l = l; return q; }
  const FIRST = {}; TABS.forEach(t => { FIRST[t] = {}; LEVS.forEach(l => { const k = MIX[t][l][0]; FIRST[t][l] = MKQ[k](LS(k)[0]); }); });
  const OPEN = { 1:"sweet", 2:"sweet", 3:"sweet", 4:"sweet" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  const inM = q => /^s|^j[35]$|^u4$/.test(q.k), rcP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}; UL_ = inM(q) ? "m" : "cm";
    switch(q.k){
      case "rs": R.sq = q.r * q.r; R.A = PI * R.sq; break;
      case "rd": R.r = q.d / 2; R.sq = R.r * R.r; R.A = PI * R.sq; break;
      case "pz": R.R = q.D / 2; R.r = q.d / 2; R.big = R.R ** 2; R.sm = R.r ** 2; R.two = q.n * R.sm; R.win = near(R.big, R.two) ? "c" : R.big > R.two ? "a" : "b"; R.dA = PI * Math.abs(R.big - R.two); break;
      case "pg": R.sq = q.r * q.r; R.A = PI * R.sq; R.ho = 4 * R.sq; R.pe = 2 * R.sq; break;
      case "sw": R.f = q.a / 360; R.w = q.A * R.f; R.r = Math.sqrt(q.A / PI); break;
      case "sm": case "sa": R.f = q.a / 360; R.A = PI * q.r * q.r; R.w = R.A * R.f; R.arc = arcL(q.r, q.a); break;
      case "se": R.K = q.r * q.r; R.w = R.K * q.a / 360; R.g = R.K * q.g / 360; R.K2 = q.r2 * q.r2; R.w2 = R.K2 * q.a2 / 360; break;
      case "u1": case "u2": R.an = q.e / q.r / SXR; R.hf = q.e / 2; R.A = R.hf * q.r; break;
      case "u3": R.an = q.a; R.l = arcL(q.r, q.a); R.hf = R.l / 2; R.A = secA(q.r, q.a); break;
      case "u4": R.th = (q.q - q.p) / q.w; R.R = q.q / R.th; R.ri = q.p / R.th; R.an = R.th / SXR; R.m = (q.p + q.q) / 2; R.A = R.m * q.w; R.l2 = 2 * q.A2 / q.r2; break;
      case "j1": R.r = q.W / 2; R.re = q.W * q.H; R.hc = PI * R.r * R.r / 2; R.A = R.re + R.hc; break;
      case "j2": R.r = q.t === "q" ? q.s : q.s / 2; R.sq = q.s * q.s; R.cp = PI * R.r * R.r * { q:.25, c:1, h:.5 }[q.t]; R.A = R.sq - R.cp; break;
      case "j3": R.r = q.W / 2; R.re = q.L * q.W; R.ci = PI * R.r * R.r; R.A = R.re + R.ci; R.n = Math.ceil(R.A - 1e-9); R.co = R.n * q.c; break;
      case "j4": R.f = q.a / 360; R.bg = R.f * PI * q.R * q.R; R.sl = R.f * PI * q.i * q.i; R.A = R.bg - R.sl; break;
      case "j5": R.k1 = .75 * q.L * q.L; R.a = q.L - q.w; R.b = q.L - q.h; R.ka = R.a * R.a / 4; R.kb = R.b * R.b / 4; R.K = R.k1 + R.ka + R.kb; R.A = PI * R.K; break;
      case "j6": R.kq = q.s * q.s / 4; R.sq = q.s * q.s; R.A = 2 * R.kq * PI - R.sq; break;
    }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     hand: { show, at, goal } an arm the class turns on the board. show() does it for them
     ===================================================================== */
  const REVEAL = [];
  const Y = (words, why, svg) => svg ? [words, Yes(why), svg] : [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n });
  const callS = (add, q0, tip, st0, q, W, ok) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:ok || "a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));
  const nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>");
  const TIP = { 1:"Which is more pizza? Compare the squares on the radius.", 2:"Turn it yourself, or stop it at the right moment.", 3:"Change the slice, and open it out.", 4:"Choose what each side does: flat, out or in." };
  /* something the class does with its hands. body: what to do, until it is done · after: what the card says then · why: what it means */
  function handA(id, body, after, why){ const A = { ms:900, keep:true, ok:"done" }, f = z => noOrph(nd(typeof z === "function" ? z() : z)); Object.defineProperty(A, "q", { get:() => S.votes[id] != null ? f(after) : f(body), set(){}, enumerable:true }); Object.defineProperty(A, "why", { get:() => ({ done:f(why) }), set(){}, enumerable:true }); Object.defineProperty(A, "opts", { get:() => [["done", "Show me"]], set(){}, enumerable:true }); return A; }
  const BT = (act, w, v, dis) => `<button type="button" class="ovChip" data-act="${act}" data-v="${v == null ? 1 : v}"${dis ? " disabled" : ""}>${w}</button>`, TIPB = t => `<div class="bTip">${t}</div>`, MSGB = t => `<div class="bMsg" role="status">${t}</div>`;
  /* S.fd keeps what the class has done on each step of this question */
  function FD(id){ if(!S.fd || S.fd.q !== S.q) S.fd = { q:S.q, by:{} }; return S.fd.by[id] || (S.fd.by[id] = { a:0, d:[0, 0], msg:"" }); }
  const WR = () => cm(100).length;

  /* ---------------- tab 1: how many radius squares? ---------------- */
  const CI = (r, f, o) => Object.assign({ k:"C", s:[0, 0, r, 0, 360], f:f || "a" }, o || {}), QD = [[1, 1], [-1, 1], [-1, -1], [1, -1]], sqQ = (i, r) => [[0, 0], [QD[i][0] * r, 0], [QD[i][0] * r, QD[i][1] * r], [0, QD[i][1] * r]], hfQ = (i, r) => [[0, 0], [QD[i][0] * r, 0], [0, QD[i][1] * r]], RL = (r, o) => Object.assign({ k:"r", p:[0, 0], q:[r, 0], w:cm(r), sw:.22, c:CUC.b[1], n:[0, 1] }, o || {});
  function stepsRs(add, q, R, set){
    const { r } = q, { sq, A } = R, ex = [-r, -r, r, r], F = (it, o) => SE(it, ex, Object.assign({ wl:cm(10), lr:.35 }, o || {})), one = t => F([CI(r), { k:"q0", P:sqQ(0, r), f:"b", on:.92, t:t || null }], { ln:[RL(r)], cq:r }), four = F([CI(r)].concat([0, 1, 2, 3].map(i => ({ k:"q" + i, P:sqQ(i, r), f:"b", on:.86 }))), { cq:r }), two = F([CI(r)].concat([0, 1, 2, 3].map(i => ({ k:"h" + i, P:hfQ(i, r), f:"b" }))), { cq:r }), n10 = cellN(10), n40 = cellN(40), W = { a:"3 and a bit", b:"Exactly 4", c:"2" };
    add("on", "A square on the radius", "Its side is as long as the radius.", { dur:700, st0:one(), ask:askD("What is the area of the purple square?", [Y(cm2(sq), `${WH(r, r)}.`), r === 4 ? [cm2(4 * sq), "That is four of them."] : [cm2(4 * r), "That is how far it is round the square."], [cm2(2 * r), "That adds two of its sides. Multiply them."]]), stV:v => one(v === "a" ? cm2(sq) : null), fin:() => one(cm2(sq)), w:[LINE(`Radius square: ${EL(`${WH(r, r)} = ${cm2(sq)}`)}`, { gate:"on" })] });
    if(set.what) callS(add, q, "You can cut the squares up, to make them fit.", one(cm2(sq)), "How many squares like this would cover the circle?", W);
    add("fo", "Four of them", "One in each quarter.", { dur:900, st0:four, ask:askD("Do four squares cover the circle?", [Y("Yes, with some left over", "the corners stick out. So the circle is less than 4 squares."), ["Yes, exactly", "Look at the four corners. They are outside the circle."], ["No, there are gaps", "Every part of the circle has a square over it."]]), w:[LINE("Less than <b>4</b> squares.", { gate:"fo" })] });
    add("tw", "Now cut each one in half", "Keep the half that is inside the circle.", { dur:900, st0:two, ask:askD("How many whole squares are inside the circle now?", [Y("2", "four halves make 2 squares, and there are still gaps. So the circle is more than 2."), ["4", "There are four pieces, but each one is only half a square."], ["1", "Two halves make a whole one. Count the halves again."]]), w:[LINE("More than <b>2</b> squares.", { gate:"tw" })] });
    const ce = m => F([CI(r)], { ce:{ r, m, n:1 }, cq:r, bx:sqQ(0, r) });
    add("ct", "Look at one quarter", `Now it has 100 small squares, and ${n10} of them have their middle in the circle.`, { dur:900, st0:ce(10), back:set.what ? calledBack("gs", W, "a") : undefined, ask:askD("So how many radius squares are in the whole circle?", [Y("About 3.16", `4 quarters have 4 × ${n10} = ${4 * n10} small squares, and 100 of them make one radius square.`), ["About 0.79", "That is only one quarter of the circle."], [`About ${4 * n10}`, "Those are the small squares. It takes 100 of them to make one radius square."]]), w:[LINE(EL(`4 × ${n10} ÷ 100 = ${N(4 * n10 / 100)}`), { gate:"ct" })] });
    if(set.what) add("pi", "Smaller squares", `Now it has ${N(1600)} tiny squares, and ${N(n40)} of them have their middle in the circle.`, { dur:900, st0:ce(40), ask:askD(`4 × ${N(n40)} ÷ ${N(1600)} = 3.14. Which number is it getting close to?`, [Y("π", "it is 3.14159… You have met it before, on the way round a circle."), ["3", "Three squares don’t quite cover the circle."], ["3.5", "3.16, and then 3.14. It isn’t going up."]]), w:[LINE("Every circle is <b>π</b> radius squares.", { gate:"pi" })] });
    add("ar", "So what is its area?", `The circle is π squares, and each one is ${cm2(sq)}.`, { dur:700, st0:F([CI(r), { k:"q0", P:sqQ(0, r), f:"b", on:.92, t:cm2(sq) }], { cq:r }), ask:askD("What is the area of the circle?", [Y(a2(A), `${PRR(r)}.`), [a2(2 * PI * r), "That is π × 2 × the radius. It is how far it is round the edge."], [a2(PI * r), `That is π × ${N(r)}. One square is ${N(sq)}, not ${N(r)}.`]]), w:[LINE(EL(`${PRR(r)} ≈ ${e2(A)}`), { gate:"ar", ans:true })] });
    if(set.tem) temS(add, `A student works out ${PRR(r)} as π × ${N(2 * r)}. What would you say?`, [Y(`${WH(r, r)} is a square`, `it is ${N(sq)}, and ${N(2 * r)} is only two radii end to end.`), ["That is right", `Draw the square. How many little squares are in it?`], ["Use the diameter, and square that", "Then the square would be bigger than the whole circle."]]);
    live(add, TIP[1]);
  }
  function stepsRd(add, q, R, set){
    const { d } = q, { r, sq, A } = R, ex = [-r, -r, r, r], dm = { k:"d", p:[-r, 0], q:[r, 0], w:cm(d), sw:.2, dash:1, c:HTC.ht, n:[0, 1] }, F = (it, o) => SE([CI(r)].concat(it || []), ex, Object.assign({ wl:cm(10), lr:.35, cq:r }, o || {})), rq = t => F([{ k:"q0", P:sqQ(0, r), f:"b", on:.92, t:t || null }], { ln:[RL(r)] }), bg = F([{ k:"B", P:rcP(-r, -r, d, d), f:"x", on:.8 }], { ln:[dm] });
    add("wh", "Which square?", `It is ${cm(d)} right across.`, { dur:700, st0:F([], { ln:[dm] }), ask:askD("A circle is π squares. How big is each square?", [Y(`${N(r)} by ${N(r)}`, `it is the square on the radius, and the radius is half of ${N(d)}.`), [`${N(d)} by ${N(d)}`, "Just one of those covers the whole circle. The circle can’t be 3 of them."], [`${N(d)} by ${N(r)}`, "That isn’t a square. Both sides are the radius."]]), stV:v => v === "a" ? rq() : v === "b" ? bg : F([], { ln:[dm] }), fin:() => rq(), w:[LINE(`Radius: ${EL(`${N(d)} ÷ 2 = ${cm(r)}`)}`, { gate:"wh" })] });
    add("sq", "How big is it?", "Its side is the radius.", { st0:rq(), ask:askD("What is the area of the radius square?", [Y(cm2(sq), `${WH(r, r)}.`), [cm2(d), `That is ${N(r)} + ${N(r)}. Multiply them.`], [cm2(d * d), "That is the square on the diameter."]]), stV:v => rq(v === "a" ? cm2(sq) : null), fin:() => rq(cm2(sq)), w:[LINE(`Radius square: ${EL(`${WH(r, r)} = ${cm2(sq)}`)}`, { gate:"sq" })] });
    add("ar", "And the circle?", "It is π of those squares.", { ask:askD("What is the area of the circle?", [Y(a2(A), `${PRR(r)}.`), [a2(4 * A), `That is ${PRR(d)}. It is 4 times too big.`], [a2(PI * d), `That is π × ${N(d)}. It is how far it is round the edge.`]]), w:[LINE(EL(`${PRR(r)} ≈ ${e2(A)}`), { gate:"ar", ans:true })] });
    if(set.what) add("bx", "Does it make sense?", `The box round the circle is ${WH(d, d)} = ${cm2(d * d)}.`, { dur:700, st0:F([], { bx:rcP(-r, -r, d, d), ln:[dm] }), ask:askD(`Is ${a2(A)} a sensible answer?`, [Y("Yes, it is a bit more than three quarters of the box", "the box is 4 radius squares, and the circle is π of them."), [`No, it should be more than ${cm2(d * d)}`, "The circle fits inside the box, so it has to be less."], ["No, it should be about half of the box", "Half of the box is 2 radius squares. The circle is 3 and a bit."]]), w:[SENT("The circle is π out of 4 squares: a bit more than ¾ of its box.", { gate:"bx" })] });
    if(set.tem) temS(add, `A student gets ${a2(4 * A)}. How can you tell that it is wrong, without working anything out?`, [Y("It is more than the box round the circle", `the box is only ${cm2(d * d)}.`), ["It isn’t a whole number", "The area of a circle hardly ever is."], ["You can’t tell", `Think about the box round the circle. It is ${WH(d, d)}.`]]);
    live(add, TIP[1]);
  }
  /* pizzas: the big one on the left, the small ones in a block beside it */
  function pzAt(D, n, d){ const c = n <= 3 ? 1 : n <= 6 ? 2 : 3, rw = Math.ceil(n / c), g = d * .08, w = c * d + (c - 1) * g, h = rw * d + (rw - 1) * g, X = D / 2 + Math.max(D, d) * .16; return { ex:[-D / 2, Math.min(-D / 2, -h / 2), X + w, Math.max(D / 2, h / 2)], c:[...Array(n).keys()].map(i => { const y = Math.floor(i / c), m = y === rw - 1 ? n - y * c : c; return [X + w / 2 + (i % c - (m - 1) / 2) * (d + g), h / 2 - d / 2 - y * (d + g)]; }) }; }
  function pzSt(D, n, d, o){
    o = o || {}; const P = pzAt(D, n, d), rq = (c, r) => [[c[0], c[1]], [c[0] + r, c[1]], [c[0] + r, c[1] + r], [c[0], c[1] + r]], it = [{ k:"C", s:[0, 0, D / 2, 0, 360], f:"p" }].concat(P.c.map((c, i) => ({ k:"c" + i, s:[c[0], c[1], d / 2, 0, 360], f:"p" }))); if(o.b) it.push({ k:"Q", P:rq([0, 0], D / 2), f:"b", t:o.b === 2 ? N((D / 2) ** 2) : null }); if(o.s) P.c.forEach((c, i) => it.push({ k:"q" + i, P:rq(c, d / 2), f:"b", t:o.s === 2 ? N((d / 2) ** 2) : null }));
    return SE(it, P.ex, Object.assign({ lr:.1, mt:1.2, mb:2.2, wl:cm(10), ln:o.d === 0 ? [] : [{ k:"D", p:[-D / 2, -D / 2], q:[D / 2, -D / 2], w:cm(D), n:[0, 1], c:CUC.p[1] }, { k:"d", p:[P.c[n - 1][0] - d / 2, P.c[n - 1][1] - d / 2], q:[P.c[n - 1][0] + d / 2, P.c[n - 1][1] - d / 2], w:cm(d), n:[0, 1], c:CUC.p[1] }] }, o.x || {}));
  }
  const NW = n => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] || String(n);
  function stepsPz(add, q, R, set){
    const { D, d, n } = q, { big, sm, two, win, dA } = R, F = o => pzSt(D, n, d, o), W = { a:"The big one", b:`The ${NW(n)} small ones`, c:"They are the same" }, sd = `The ${NW(n)} small ones have more`, bd = "The big one has more", eq = "They have the same amount";
    callS(add, q, "They cost the same.", F(), "Which one is more pizza?", W, win);
    add("bg", "The big pizza", "Both pizzas are π radius squares, so compare the squares.", { st0:F({ b:1 }), ask:askD(`It is ${cm(D)} across. How big is its radius square?`, [Y(cm2(big), `${WH(D / 2, D / 2)}. Its radius is ${cm(D / 2)}.`), [cm2(D * D), `That uses the ${cm(D)}. The radius is half of it.`], [cm2(D), `Its side is ${cm(D / 2)}. Multiply ${N(D / 2)} by itself.`]]), stV:v => F({ b:v === "a" ? 2 : 1 }), fin:() => F({ b:2 }), w:[LINE(`Big: ${EL(`${WH(D / 2, D / 2)} = ${N(big)}`)}`, { gate:"bg" })] });
    add("sm", "The small pizzas", `There are ${NW(n)} of them, ${cm(d)} across.`, { st0:F({ b:2, s:1 }), ask:askD(`How big are their ${NW(n)} squares, all together?`, [Y(cm2(two), `${N(n)} × ${WH(d / 2, d / 2)}.`), near(sm, two / 2) || n > 2 ? [cm2(sm), "That is only one of them."] : [cm2(sm), "That is only one of them."], [cm2(n * d * d), "That uses the diameter. The radius is half of it."]]), stV:v => F({ b:2, s:v === "a" ? 2 : 1 }), fin:() => F({ b:2, s:2 }), w:[LINE(`Small: ${EL(`${N(n)} × ${WH(d / 2, d / 2)} = ${N(two)}`)}`, { gate:"sm" })] });
    const ans = { a:Y(bd, `${N(big)} is more than ${N(two)}.`), b:Y(sd, `${N(two)} is more than ${N(big)}.`), c:Y(eq, `${N(n)} × ${N(sm)} is ${N(big)} as well.`) }[win], oth = [["a", bd], ["b", sd], ["c", eq]].filter(z => z[0] !== win).map(z => [z[1], `Compare ${N(big)} with ${N(two)}.`]);
    add("co", "So which is more pizza?", "Each of them is π times its squares.", { st0:F({ b:2, s:2 }), back:calledBack("gs", W, win), ask:askD(`It is ${N(big)} for the big one, and ${N(two)} for the small ones. Which is more?`, [ans].concat(oth)), w:[LINE(win === "c" ? `${EL(`${N(two)} = ${N(big)}`)}: the same amount.` : `${EL(`${N(Math.max(big, two))} > ${N(Math.min(big, two))}`)}: ${win === "a" ? "the big one." : "the small ones."}`, { gate:"co", ans:true })] });
    if(win !== "c") add("mo", "How much more?", "The squares are only part of it. A circle is π of them.", { ask:askD(`${N(Math.max(big, two))} − ${N(Math.min(big, two))} = ${N(Math.abs(big - two))}. How much more pizza is that?`, [Y(a2(dA), `π × ${N(Math.abs(big - two))}.`), [cm2(Math.abs(big - two)), "That is how much more the squares are. The pizzas are π times as much."], [a2(2 * dA), `That is 2 × π × ${N(Math.abs(big - two))}. The 2 is for the way round.`]]), w:[LINE(EL(`π × ${N(Math.abs(big - two))} ≈ ${e2(dA)}`), { gate:"mo" })] });
    if(set.what){ const G4 = o => pzSt(D, 4, D / 2, o); add("db", "Twice as wide", `This one is ${cm(D)} across, and the others are ${cm(D / 2)}.`, { dur:1000, st0:G4({ b:1, s:1 }), ask:askD("How many small ones are as much pizza as the big one?", [Y("4", `twice as wide is 2 × 2 as many squares: ${N(D * D / 4)} and ${N(D * D / 16)}.`), ["2", `Two of them have ${N(2 * D * D / 16)} between them. The big one has ${N(D * D / 4)}.`], ["3", `Three of them have ${N(3 * D * D / 16)} between them. The big one has ${N(D * D / 4)}.`]]), w:[SENT("Twice as wide is 4 times as much pizza.", { gate:"db" })] }); }
    if(set.tem) temS(add, `A student says ${n} × ${N(d)} = ${N(n * d)}, and ${N(n * d)} is ${n * d > D ? "more than" : n * d < D ? "less than" : "the same as"} ${N(D)}, so ${n * d > D ? "the small ones are more" : n * d < D ? "the big one is more" : "they are the same"}. What would you say?`, [Y("That compares how wide they are, not how much there is", "a circle gets bigger in two directions, so compare the squares."), ["That is right", "Lay the small ones in a row. That is only how far across they are."], ["You can’t compare them without π", "They both have π in them, so the squares are enough."]]);
    live(add, TIP[1]);
  }
  function stepsPg(add, q, R, set){
    const { r } = q, { sq, A, ho, pe } = R, X = 2.45 * r, ex = [-r, -r, X + r, r], HO = rcP(-r, -r, 2 * r, 2 * r), DI = [[X + r, 0], [X, r], [X - r, 0], [X, -r]], F = (o) => { o = o || {}; return SE([{ k:"H", P:HO, f:"s", on:o.l === 0 ? .25 : 1 }, { k:"P", s:[0, 0, r, 0, 360], f:"a", on:o.l === 0 ? .25 : 1, t:o.a || null }, { k:"G", s:[X, 0, r, 0, 360], f:"s", on:o.r === 0 ? .25 : 1 }, { k:"D", P:DI, f:"b", on:o.r === 0 ? .25 : 1, t:o.b || null }], ex, Object.assign({ lr:.1, mt:.8, mb:2.2, wl:cm(10), ln:[{ k:"a", p:[-r, -r], q:[r, -r], w:cm(2 * r), n:[0, 1] }, { k:"b", p:[X - r, -r], q:[X + r, -r], w:cm(2 * r), n:[0, 1] }], dv:o.dv || [] }, o.x || {})); }, W = { a:"The round peg in the square hole", b:"The square peg in the round hole", c:"They fit just as well" };
    const p1 = R1(A / ho * 100), p2 = R1(pe / A * 100), c1 = [[[-r, 0], [r, 0]], [[0, -r], [0, r]]], c2 = [[[X - r, 0], [X + r, 0]], [[X, -r], [X, r]]];
    callS(add, q, "Which one fills more of its hole?", F(), "Which one fits better?", W);
    add("p1", "The round peg", "Count in radius squares.", { st0:F({ r:0, dv:c1 }), ask:askD("How much of the square hole does it fill?", [Y("π out of 4 squares, about 79%", "π ÷ 4 = 0.785…"), ["3 out of 4 squares, 75%", "The circle is 3 and a bit squares, not 3."], ["4 out of 4 squares, 100%", "Look at the corners. They are empty."]]), stV:v => F({ r:0, dv:c1, a:v === "a" ? "79%" : null }), fin:() => F({ r:0, dv:c1, a:"79%" }), w:[LINE(`Round peg: ${EL("π ÷ 4 ≈ 79%")}`, { gate:"p1" })] });
    add("p2", "The square peg", "Its corners touch the edge of the hole.", { st0:F({ l:0, a:"79%", dv:c2 }), ask:askD("How much of the round hole does it fill?", [Y("2 out of π squares, about 64%", "four halves are 2 squares, and 2 ÷ π = 0.636…"), ["2 out of 4 squares, 50%", "The hole is round, so it is π squares, not 4."], ["3 out of 4 squares, 75%", "The peg is four halves of a radius square. That is 2."]]), stV:v => F({ l:0, a:"79%", dv:c2, b:v === "a" ? "64%" : null }), fin:() => F({ l:0, a:"79%", dv:c2, b:"64%" }), w:[LINE(`Square peg: ${EL("2 ÷ π ≈ 64%")}`, { gate:"p2" })] });
    add("co", "So which fits better?", "Compare how much of each hole is full.", { st0:F({ a:"79%", b:"64%" }), back:calledBack("gs", W, "a"), ask:askD("Which one fits better?", [Y("The round peg in the square hole", "79% is more than 64%."), ["The square peg in the round hole", "64% is less than 79%."], ["They fit just as well", "Compare 79% with 64%."]]), w:[LINE("The round peg fits better.", { gate:"co" })] });
    add("le", "How much is empty?", `The square hole is ${by(2 * r, 2 * r)}.`, { dur:700, st0:F({ r:0, a:piA(sq) }), ask:askD("What is the exact area of the empty part of the square hole?", [Y(piEx(ho, sq), `${WH(2 * r, 2 * r)} = ${N(ho)}, and take away ${piT(sq)}.`), [piEx(sq, sq), `The hole is 4 radius squares: ${N(ho)}.`], [piEx(ho, 2 * r), `That takes away ${piT(2 * r)}: the way round, not the inside.`]]), w:[LINE(EL(`${N(ho)} − ${piT(sq)} ≈ ${e2(ho - A)}`), { gate:"le", ans:true })] });
    if(set.what) add("sz", "Bigger pegs", "What if everything were twice as big?", { st0:F({ a:"79%", b:"64%" }), ask:askD("Would the round peg still fill 79% of its hole?", [Y("Yes", "the peg is always π squares, and the hole is always 4, whatever the size."), ["No, more of it", "The peg and the hole both grow, by the same amount."], ["No, less of it", "The peg and the hole both grow, by the same amount."]]), w:[SENT("It is the same for every size.", { gate:"sz" })] });
    if(set.tem) temS(add, "A student says the square peg must fit better, because it touches the edge in 4 places. What would you say?", [Y("Touching isn’t filling", "the round peg touches in 4 places as well. Compare the areas."), ["That is right", "Count the places where the round peg touches its hole."], ["Turn the square peg, and it will fill more", "It is the same peg, so it fills the same amount."]]);
    live(add, TIP[1]);
  }
  /* 400 − 100π cm² */
  const piEx = (a, k, sg) => `${N(a)} ${sg || "−"} ${piA(k)}`.replace(/(\S+) (−|\+) (\S+)(\u00a0.*)$/, "($1 $2 $3)$4");

  /* ---------------- tab 2: part of the way round ---------------- */
  const DEG5 = [[0, "0°"], [.25, "90°"], [.5, "180°"], [.75, "270°"], [1, "360°"]], NLN = ["Turn", "Area"];
  /* a sprinkler that has turned a degrees. o: t words on the wet part, th words for the angle, rl words for the reach, tot words for the whole circle (the line), ct cb words for the marks at a on the line, hd a handle, w a wall, wh the whole circle */
  function swS(r, a, o){
    o = o || {}; const w = r * .11, X = r * 1.06, WL = { 90:[rcP(-w, -w, X + w, w), rcP(-w, 0, w, X)], 180:[rcP(-X, -w, 2 * X, w)], 270:[rcP(0, -X, X, X)] }[o.w] || [], it = [o.w ? { k:"O", s:[0, 0, r, 0, 360], f:"n", dash:1, on:.45 } : { k:"O", s:[0, 0, r, 0, 360], f:"a", on:o.dim || 1 }].concat(WL.map((P, i) => ({ k:"w" + i, P, f:"s", on:o.wh ? 0 : 1 })), [{ k:"W", s:[0, 0, r, 0, Math.max(.001, a)], f:"d", on:a > .2 ? .96 : 0, t:o.t || null, tp:o.t && a > 359 ? [0, r * .45] : null }]);
    return SE(it, [-r, -r, r, r], Object.assign({ wl:o.rl || cm(10), lr:.5, mt:1.3, mb:o.tot ? .9 : 1.5, spk:[0, 0], ln:o.rl ? [{ k:"r", p:[0, 0], q:[r, 0], w:o.rl, sw:.2, c:CUC.d[1], n:[0, o.w ? -1 : 1] }] : [], an:o.th || o.av && a > 14 ? [{ k:"a", c:[0, 0], a0:0, a1:a, w:o.th || "", R:r }] : [], hd:o.hd ? [{ k:"arm", p:onA([0, 0], r, a), c:HTC.ht }] : [] }, o.tot ? { nl:{ t:DEG5, b:[[0, "0"], [1, o.tot]], names:NLN, cur:o.ct || o.cb ? { f:a / 360, t:o.ct, b:o.cb } : null } } : {}));
  }
  /* turn the arm until it has gone goal degrees. st: 5 or 10 at a time */
  function handT(id, goal, st, body, after, why, far, less){
    const F = () => FD(id), A = handA(id, () => `${body}${stepr("arm", "Turn", DG(F().a), F().a <= 0, F().a >= 360)}${F().msg ? MSGB(F().msg) : TIPB("Drag the end of the arm, or press + and −.")}`, after, why);
    return { ask:A, hands:true, hand:{ goal, st, show(){ F().a = goal; }, chk(){ const f = F(); if(f.a === goal) return true; f.msg = f.a === 0 ? "" : f.a > goal ? far : less; return false; } } };
  }
  function stepsSw(add, q, R, set){
    const { A, a } = q, { r, w } = R, tot = cm2(A), F = (x, o) => swS(r, x, Object.assign({ tot, ct:x ? DG(x) : null, th:x ? DG(x) : null }, o || {})), g = a === 180 ? 270 : 180, gw = g === 180 ? "half" : "three quarters";
    const op = { 90:[["A quarter", "4 turns of 90° go all the way round."], ["Half", "Half of a turn is 180°."], ["A third", "A third of a turn is 120°."]], 180:[["Half", "2 turns of 180° go all the way round."], ["A quarter", "A quarter of a turn is 90°."], ["Three quarters", "Three quarters of a turn is 270°."]], 270:[["Three quarters", "it is 3 turns of 90°, out of 4."], ["Two thirds", "Two thirds of a turn is 240°."], ["Half", "Half of a turn is 180°."]] }[a];
    add("fr", "How far does it turn?", "All the way round is 360°.", { dur:900, st0:F(a), ask:askD(`It turns ${DG(a)}. How much of a whole turn is that?`, [Y(op[0][0], op[0][1])].concat(op.slice(1))), w:[LINE(`${DG(a)} is <b>${FW[a]}</b> of 360°.`, { gate:"fr" })] });
    const wr = a === 270 ? [[cm2(A / 4), "That is only one quarter of it."], [cm2(A / 2), "That is half of it."]] : a === 180 ? [[cm2(A / 4), "That is a quarter of it."], [cm2(A * .75), "That is three quarters of it."]] : [[cm2(A / 2), "That is half of it."], [cm2(A * .75), "That is what stays dry."]];
    add("ar", "How much gets wet?", `All the way round is ${tot}.`, { st0:F(a), ask:askD("How much of the lawn gets watered?", [Y(cm2(w), a === 270 ? `${N(A)} ÷ 4 = ${N(A / 4)}, and 3 of those.` : `${N(A)} ÷ ${360 / a}.`)].concat(wr)), stV:v => F(a, v === "a" ? { t:cm2(w), cb:cm2(w) } : {}), fin:() => F(a, { t:cm2(w), cb:cm2(w) }), w:[LINE(a === 270 ? EL(`${N(A)} ÷ 4 × 3 = ${cm2(w)}`) : EL(`${N(A)} ÷ ${360 / a} = ${cm2(w)}`), { gate:"ar", ans:true })] });
    const H = handT("hu", g, 10, `Turn it until ${gw} of the lawn is wet.`, `It is wet for ${DG(g)}.`, `${up1(gw)} of 360° is ${DG(g)}, and ${gw} of ${N(A)} is ${N(A * g / 360)}.`, `That is too far. What is ${gw} of 360°?`, `Not far enough yet. What is ${gw} of 360°?`);
    add("hu", "Your turn", "The arm starts on the right.", Object.assign(H, { dur:900, st0:() => { const x = FD("hu").a; return F(x, { hd:1, ct:DG(x) }); }, stV:() => F(g, { t:cm2(A * g / 360), cb:cm2(A * g / 360) }), fin:() => F(g, { t:cm2(A * g / 360), cb:cm2(A * g / 360) }), w:[LINE(`${up1(gw)}: ${EL(`${cm2(A * g / 360)}`)}`, { gate:"hu" })] }));
    if(set.what) add("hf", "Half as far", `Now it turns ${DG(a / 2)}, and not ${DG(a)}.`, { dur:900, st0:F(a / 2, { ct:DG(a / 2) }), ask:askD("How much gets watered?", [Y("Half as much", `the angle is half, so the area is half: ${cm2(w / 2)}.`), ["A quarter as much", "It reaches just as far. Only the angle is half."], ["You can’t tell", "Look at the line. The turn and the area go along together."]]), w:[SENT("Half the angle, half the area.", { gate:"hf" })] });
    if(set.tem) temS(add, `A student says it waters ${cm2(a)}, because it turns ${DG(a)}. What would you say?`, [Y("Degrees say how far it turns, not how much is wet", `${DG(a)} is ${FW[a]} of the way round, so it is ${FW[a]} of ${N(A)}.`), ["That is right", `The whole circle is only ${tot}.`], [`It should be 360 − ${N(a)}`, "That is still degrees. What fraction of the circle is it?"]]);
    live(add, TIP[2]);
  }
  const PLC = { 90:["in the corner of a yard", "Two walls stop it, so it turns 90°."], 180:["against a wall", "The wall stops it, so it turns 180°."], 270:["at the corner of a house", "The house stops it, so it turns 270°."] };
  function stepsSm(add, q, R, set){
    const { r, a } = q, { A, w, arc } = R, F = o => swS(r, a, Object.assign({ w:a, rl:cm(r), th:DG(a) }, o || {})), ALL = o => swS(r, 360, Object.assign({ w:a, wh:1, rl:cm(r) }, o || {}));
    add("wh", "The whole circle first", "What if there were nothing in the way?", { dur:900, st0:ALL(), ask:askD("How much would it water, all the way round?", [Y(a2(A), `${PRR(r)}.`), [a2(2 * PI * r), `That is 2 × π × ${N(r)}: how far it is round the edge.`], [a2(4 * A), `That is π × ${N(2 * r)} × ${N(2 * r)}. The radius is ${cm(r)} already.`]]), stV:v => ALL({ t:v === "a" ? e2(A).replace(/^/, "≈ ") : null }), fin:() => ALL({ t:"≈ " + e2(A) }), w:[LINE(`All of it: ${EL(`${PRR(r)} ≈ ${e2(A)}`)}`, { gate:"wh" })] });
    add("fr", "How much of the circle?", PLC[a][1], { dur:900, st0:F(), ask:askD("What fraction of the circle does it water?", [Y(nmH(FN(...FD9[a])), `${DG(a)} out of 360°.`)].concat([90, 180, 270].filter(z => z !== a).map(z => [nmH(FN(...FD9[z])), `That would be ${DG(z)}.`]))), w:[LINE(`${EL(`${N(a)} ÷ 360 = ${nmH(FN(...FD9[a]))}`)}`, { gate:"fr" })] });
    add("ar", "So how much does it water?", "The same fraction of the area.", { ask:askD("How much ground does it water?", [Y(a2(w), a === 270 ? `${nmH(FN(3, 4))} × ${PRR(r)}.` : `${nmH(FN(...FD9[a]))} × ${PRR(r)}.`), [a2(arc), "That is part of the edge: how long the arc is."], a === 270 ? [a2(A / 4), "That is only one quarter."] : a === 180 ? [a2(A), "That is all the way round."] : [a2(A - w), "That is the part that it doesn’t water."]]), stV:v => F({ t:v === "a" ? "≈ " + e2(w) : null }), fin:() => F({ t:"≈ " + e2(w) }), w:[LINE(EL(`${nmH(FN(...FD9[a]))} × ${PRR(r)} ≈ ${e2(w)}`), { gate:"ar", ans:true })] });
    if(set.what){ const b = a === 90 ? 180 : 90; add("mv", "Move it", `Now it stands ${PLC[b][0]}.`, { dur:900, st0:swS(r, b, { w:b, rl:cm(r), th:DG(b) }), ask:askD(`It turns ${DG(b)} here. How much does it water now?`, [Y(b === 180 ? "Twice as much as before" : a === 180 ? "Half as much as before" : "A third as much as before", `${DG(b)} is ${b === 180 ? "twice" : a === 180 ? "half of" : "a third of"} ${DG(a)}. It is ${a2(A * b / 360)}.`), ["The same as before", "It reaches just as far, but it doesn’t turn as far as it did.".replace("doesn’t turn as far as it did", b > a ? "turns further" : "turns less")], b === 180 ? ["4 times as much as before", `4 turns of ${DG(a)} go all the way round.`] : ["None of these", `Compare ${DG(b)} with ${DG(a)}.`]]), w:[SENT("The reach is the same, so only the angle matters.", { gate:"mv" })] }); }
    if(set.tem) temS(add, `A student finds ${nmH(FN(...FD9[a]))} of the radius first: ${N(r * a / 360)} m. Then the area of a circle with that radius. What would you say?`, [Y("Find the area first, then take the fraction", "a smaller radius makes a smaller circle, not a part of this one."), ["That is right", "It still reaches just as far. Only the turn is shorter."], ["It makes no difference", `Try it: ${PRR(+(r * a / 360).toFixed(2))} is about ${N1(PI * (r * a / 360) ** 2)}.`]]);
    live(add, TIP[2]);
  }
  function stepsSa(add, q, R, set){
    const { r, a } = q, { A, w, arc } = R, F = (x, o) => swS(r, x, Object.assign({ rl:cm(r) }, o || {})), TH2 = nmH(FN(a, 360));
    add("on", "One degree", "A whole turn is 360°, so cut the circle into 360 thin slices.", { dur:900, st0:F(1, { th:"1°" }), ask:askD("How much of the circle is one slice?", [Y(nmH(FN(1, 360)), "360 of them make the whole circle."), [nmH(FN(1, 100)), "There are 360 slices, not 100."], [nmH(FN(1, 180)), "180 of them only go half way round."]]), w:[LINE(`1° is ${nmH(FN(1, 360))} of the circle.`, { gate:"on" })] });
    add("fo", `Now ${N(a)} slices`, `The sprinkler turns ${DG(a)}.`, { dur:1000, st0:F(a, { th:DG(a) }), ask:askD("What fraction of the circle does it water?", [Y(TH2, `it is ${N(a)} of the 360 slices.`), [nmH(FN(a, 100)), "100 is for percentages. A whole turn is 360°."], [nmH(FN(a, 180)), "180° is only half way round."]]), w:[LINE(`${DG(a)} is ${TH2} of the circle.`, { gate:"fo" })] });
    add("ru", "Write the sum", `It reaches ${cm(r)}.`, { ask:askD("Which sum gives the area that it waters?", [Y(EL(`${TH2} × ${PRR(r)}`), "the fraction of the way round, times the whole circle."), r === 2 ? null : [EL(`${TH2} × 2 × π × ${N(r)}`), "That is the same fraction of the edge: how long the arc is."], [EL(`${nmH(FN(360, a))} × ${PRR(r)}`), "That is more than the whole circle."], [EL(`${TH2} × ${PRR(2 * r)}`), `That uses twice the reach. The radius is ${cm(r)}.`]]), w:[LINE(EL(`${TH2} × ${PRR(r)}`), { gate:"ru" })] });
    add("ar", "Work it out", "Use the calculator, and round at the end.", { ask:askD("How much does it water?", [Y(a2(w), `${TH2} of ${N1(A)}.`), [a2(arc), "That is the length of the arc."], [a2(A), "That is the whole circle."], [a2(4 * w), `That uses ${cm(2 * r)}. The radius is ${cm(r)}.`]]), stV:v => F(a, { th:DG(a), t:v === "a" ? "≈ " + e2(w) : null }), fin:() => F(a, { th:DG(a), t:"≈ " + e2(w) }), w:[LINE(EL(`≈ ${e2(w)}`), { gate:"ar", ans:true })] });
    if(set.what){
      const th = FR(LV("θ"), "360"); add("le", "For any slice", "Say it in words first: how much of the way round, times the whole circle.", { ask:askD(`The angle is ${LV("θ")}, and the radius is ${LV("r")}. What is the area?`, [Y(EL(`${th} × π${LV("r")}²`), "the fraction, times the whole circle."), [EL(`${th} × 2π${LV("r")}`), "That is the arc. It is the same fraction of the edge."], [EL(`${FR("360", LV("θ"))} × π${LV("r")}²`), "The fraction is upside down."]]), w:[LINE(`Area of a sector: ${EL(`${th} × π${LV("r")}²`)}`, { gate:"le" })] });
      const T3 = v => SE([{ k:"A", s:[0, 0, 5, 0, 40], f:"d" }, { k:"B", s:[8, 0, 5, 0, 80], f:v ? "b" : "d", t:v ? "× 2" : null }, { k:"C", s:[15.5, 0, 10, 0, 40], f:v ? "b" : "d", t:v ? "× 4" : null }], [0, 0, 25.5, 6.5], { lr:.1, mt:1.2, mb:2.1, wl:"10 m", ln:[{ k:"a", p:[0, 0], q:[5, 0], w:cm(5), n:[0, 1] }, { k:"b", p:[8, 0], q:[13, 0], w:cm(5), n:[0, 1] }, { k:"c", p:[15.5, 0], q:[25.5, 0], w:cm(10), n:[0, 1] }], an:[{ k:"a", c:[0, 0], a0:0, a1:40, w:"40°", R:5 }, { k:"b", c:[8, 0], a0:0, a1:80, w:"80°", R:5 }, { k:"c", c:[15.5, 0], a0:0, a1:40, w:"40°", R:10 }] });
      add("tw", "Twice as much?", "The first one turns 40° and reaches 5 m. The next one turns twice as far. The last one reaches twice as far.", { dur:900, st0:T3(0), ask:askD("Which change waters more?", [Y("Reaching twice as far", "the radius is used twice, so it is 2 × 2 = 4 times as much."), ["Turning twice as far", "That is 2 times as much. What does reaching twice as far do?"], ["They are the same", "Look at how big each one is."]]), stV:v => T3(v === "a" ? 1 : 0), fin:() => T3(1), w:[SENT("Twice the angle is 2 times as much. Twice the radius is 4 times as much.", { gate:"tw" })] });
    }
    if(set.tem) temS(add, `A student works out ${N(a)} ÷ 100 × ${PRR(r)}, because a fraction is out of 100. What would you say?`, [Y("All the way round is 360, not 100", a > 100 ? "their answer is more than the whole circle." : `100° isn’t a whole turn. It is only about ${N(Math.round(1000 / 36))}% of one.`), ["That is right", "How many degrees are there all the way round?"], ["It should be out of 180", "180° is only half way round."]]);
    live(add, TIP[2]);
  }
  function stepsSe(add, q, R, set){
    const { r, a, g, r2, a2 } = q, { K, w, K2, w2 } = R, F = (x, o) => swS(r, x, Object.assign({ rl:cm(r), tot:piA(K) }, o || {})), F2 = o => swS(r2, a2, Object.assign({ th:DG(a2), t:piA(w2) }, o || {}));
    add("wh", "The whole circle", "Leave π in it. Then nothing is rounded.", { dur:900, st0:F(360, { tot:"?" }), ask:askD("How much would it water, all the way round?", [Y(piA(K), `π × ${WH(r, r)}.`), [piA(2 * r), "That is how far it is round the edge."], near(K, r) ? null : [piA(r), `The radius is used twice: ${WH(r, r)}.`]]), stV:v => F(360, v === "a" ? { t:piA(K) } : { tot:"?" }), fin:() => F(360, { t:piA(K) }), w:[LINE(`All of it: ${EL(piA(K))}`, { gate:"wh" })] });
    add("ar", "Part of the way", `It turns ${DG(a)}.`, { dur:900, st0:F(a, { th:DG(a), ct:DG(a) }), ask:askD("Exactly how much does it water?", [Y(piA(w), `${nmH(FN(a, 360))} × ${N(K)} = ${N(w)}.`), [piA(R1(K * a / 180)), `That is ${N(a)} out of 180. A whole turn is 360°.`], [piA(+(2 * r * a / 360).toFixed(2)), "That is the length of the arc."]]), stV:v => F(a, { th:DG(a), ct:DG(a), t:v === "a" ? piA(w) : null, cb:v === "a" ? piA(w) : null }), fin:() => F(a, { th:DG(a), ct:DG(a), t:piA(w), cb:piA(w) }), w:[LINE(EL(`${nmH(FN(a, 360))} × ${piT(K)} = ${piA(w)}`), { gate:"ar" })] });
    const G9 = R.g, H = handT("hu", g, 10, `Turn it until it has watered ${piA(G9)}.`, `It has turned ${DG(g)}.`, `${piT(G9)} out of ${piT(K)} is ${nmH(FN(G9, K))} of the circle, and ${N(G9)} ÷ ${N(K)} × 360 = ${N(g)}.`, `That is too far. What fraction of ${piT(K)} is ${piT(G9)}?`, `Not far enough yet. What fraction of ${piT(K)} is ${piT(G9)}?`);
    add("hu", "Which angle?", "Work out the fraction first.", Object.assign(H, { dur:900, st0:() => { const x = FD("hu").a; return F(x, { hd:1, ct:DG(x) }); }, stV:() => F(g, { t:piA(G9), cb:piA(G9), ct:DG(g) }), fin:() => F(g, { t:piA(G9), cb:piA(G9), ct:DG(g) }), w:[LINE(EL(`${N(G9)} ÷ ${N(K)} × 360 = ${DG(g)}`), { gate:"hu" })] }));
    add("rb", "How far does it reach?", `Another sprinkler turns ${DG(a2)}, and waters ${piA(w2)}.`, { dur:900, st0:F2(), ask:askD("What is its reach? Think about the whole circle first.", [Y(cm(r2), `the whole circle is ${piT(w2)} × 360 ÷ ${N(a2)} = ${piT(K2)}, and ${WH(r2, r2)} = ${N(K2)}.`), [cm(K2), `The whole circle is ${piT(K2)}. Which number, times itself, is ${N(K2)}?`], [cm(K2 / 2), "Halving isn’t the same as finding the square root."]]), stV:v => F2({ rl:v === "a" ? cm(r2) : null }), fin:() => F2({ rl:cm(r2) }), w:[LINE(`Whole circle: ${EL(`${piT(w2)} × ${N(360)} ÷ ${N(a2)} = ${piT(K2)}`)}`, { gate:"rb" }), LINE(`Reach: ${EL(`${RAD(N(K2))} = ${cm(r2)}`)}`, { gate:"rb", ans:true })] });
    if(set.what) add("dc", "Exact, or about?", `${piA(w)} is ${a2_(PI * w)}.`, { st0:F(a, { th:DG(a), ct:DG(a), t:piA(w), cb:piA(w) }), ask:askD("When is the answer with π in it the better one?", [Y("When there is more to work out", "nothing has been rounded, so nothing goes wrong later."), ["When you buy grass seed", `A shop needs a number. ${piT(w)} square metres is no use there.`], ["Never", "It is exact, and it is quicker to write."]]), w:[SENT("Exact while you work, and a decimal at the end if you need one.", { gate:"dc" })] });
    if(set.tem) temS(add, `A student says a sprinkler that waters ${piA(2 * w)} must reach twice as far as this one. What would you say?`, [Y("It could turn twice as far instead", `${DG(2 * a)} with the same reach is ${piT(2 * w)}. Twice the reach would be 4 times as much.`), ["That is right", `Twice the reach is ${piT(4 * w)}, not ${piT(2 * w)}.`], ["That can’t be done", "Turn it further, and look at the line."]]);
    live(add, TIP[2]);
  }
  const a2_ = v => `about ${N1(v)}\u00a0${UL_}²`;

  /* ---------------- tab 3: a slice, cut up and opened out ---------------- */
  /* n 0: the slice in one piece. op 1: the slices in a row. o: lw words on the arc, li on the inner arc, rw on a straight side, wd ht words for the row */
  function unS(r, an, n, op, o){
    o = o || {}; const ri = o.ri || 0, W = rowW({ r, ri, an }), a0 = 90 - an / 2, xf = an < 180 ? r * Math.sin(an / 2 * SXR) : r, lo = ri > 1e-6 ? Math.min(ri * Math.cos(an / 2 * SXR), ri) : Math.min(0, r * Math.cos(an / 2 * SXR)), h = r - ri, y0 = ri > 1e-6 ? (r + lo) / 2 - h / 2 : 0, X = Math.max(xf, W / 2), P0 = o.keep || [-X, lo, X, r], pz = o.f === "p", it = n ? [{ k:"U" + n, u:{ r, ri, a0, an, n, op, c:[0, 0], at:[-W / 2, y0], f2:pz ? "c" : "b" }, f:o.f || "a" }] : [{ k:"S", s:[0, 0, r, a0, a0 + an], ri, f:o.f || "a", t:o.t || null }];
    const ln = op ? [{ k:"w", p:[-W / 2, y0], q:[W / 2, y0], w:o.wd || null, n:[0, 1], c:HTC.base }, { k:"h", p:[W / 2, y0], q:[W / 2, y0 + h], w:o.ht || null, n:[1, 0], c:HTC.ht }] : [{ k:"r", p:onA([0, 0], ri, a0), q:onA([0, 0], r, a0), w:o.rw || null, n:[Math.sin(a0 * SXR), Math.cos(a0 * SXR)].map(v => Math.abs(v) < .02 ? 0 : v), c:HTC.ht }];
    return SE(it, P0, Object.assign({ wl:o.wl || cm(10), mt:1.8, ln, ar:op || !o.lw && !o.li ? [] : [{ k:"o", c:[0, 0], r, a0, a1:a0 + an, w:o.lw || null, col:HTC.base }].concat(o.li ? [{ k:"i", c:[0, 0], r:ri, a0, a1:a0 + an, w:o.li, q:-1, col:HTC.base }] : []), an:o.th && !op ? [{ k:"t", c:[0, 0], a0, a1:a0 + an, w:o.th, R:r }] : [] }, o.x || {}));
  }
  function stepsU1(add, q, R, set){
    const { e:l, r } = q, { an, hf, A } = R, F = (n, op, o) => unS(r, an, n, op, Object.assign({ lw:cm(l), rw:cm(r) }, o || {})), B = o => F(32, 1, Object.assign({ wd:cm(hf), ht:cm(r) }, o || {}));
    add("cu", "Cut it into slices", "Every second slice turns over, and they slide together.", { dur:900, st0:F(8, 0), ask:ms(1700, askD("What will they nearly make?", [Y("A rectangle", "it has a bumpy top and a bumpy bottom."), ["A triangle", "Half of the points go up, and half go down."], ["A longer slice", "They don’t meet at one point any more."]])), stV:v => F(8, v === "a" ? 1 : 0), fin:() => F(8, 1), w:[LINE("The slices nearly make a <b>rectangle</b>.", { gate:"cu" })] });
    if(set.what) add("th", "Thinner slices", "It is the same shape, cut into 32.", { dur:900, st0:F(8, 1), ask:askD("What happens when the slices get thinner?", [Y("The bumps get flatter", "so it gets closer and closer to a real rectangle."), ["The area gets smaller", "Nothing has been thrown away."], ["It gets much longer", "The bumps get flatter. It hardly changes at all."]]), stV:v => F(v === "a" ? 32 : 8, 1), fin:() => F(32, 1), w:[SENT("The thinner the slices, the straighter the edges.", { gate:"th" })] });
    add("wi", "How wide is it?", `The curved edge was ${cm(l)} long. Where has it gone?`, { dur:700, st0:B({ wd:"?" , ht:null }), ask:askD("How wide is the rectangle?", [Y(cm(hf), "half of the curved edge is along the bottom, and the other half is along the top."), [cm(l), "Only half of the slices have their curved edge at the bottom."], [cm(r), "That is the straight edge of a slice. It goes up."]]), stV:v => B(v === "a" ? { ht:null } : { wd:"?", ht:null }), fin:() => B({ ht:null }), w:[LINE(`Wide: ${EL(`${N(l)} ÷ 2 = ${cm(hf)}`)}`, { gate:"wi" })] });
    add("hi", "How high is it?", "Look for an edge that goes from the bottom to the top.", { st0:B({ ht:"?" }), ask:askD("How high is the rectangle?", [Y(cm(r), "every straight edge goes from the bottom to the top."), near(hf, r) ? null : [cm(hf), "That is how wide it is."], [cm(l), "That was the curved edge."], [cm(r / 2), "The slices go all the way from the bottom to the top."]]), stV:v => B(v === "a" ? {} : { ht:"?" }), fin:() => B(), w:[LINE(`High: ${EL(cm(r))}`, { gate:"hi" })] });
    add("ar", "So what is the area?", "Nothing was thrown away, so the slice has the same area.", { st0:B(), ask:askD("What is the area of the slice?", [Y(cm2(A), `${WH(hf, r)}.`), [cm2(l * r), `That uses all ${cm(l)} of the curved edge. The rectangle is only half as wide.`], [cm2(2 * (hf + r)), "That is how far it is round the rectangle."]]), w:[LINE(`Area: ${EL(`${WH(hf, r)} = ${cm2(A)}`)}`, { gate:"ar", ans:true })] });
    if(set.what) add("sy", "Say it in words", "This works for every slice, and for a whole circle.", { ask:askD("How do you find the area of a slice?", [Y("Half of the curved edge × the straight edge", "that is the rectangle: how wide, times how high."), ["The curved edge × the straight edge", "That is twice too much."], ["Add the three edges", "That is how far it is round the slice."]]), w:[SENT("Half of the curved edge × the straight edge.", { gate:"sy" })] });
    if(set.tem) temS(add, "A student says it isn’t a rectangle, because the top is bumpy, so the answer is wrong. What would you say?", [Y("Cut it thinner, and the bumps go away", "the area stays the same the whole time."), ["That is right", "What happens to the bumps when there are 100 slices?"], ["The bumps don’t matter, because they are small", "They do matter. But they can be as small as you like."]]);
    live(add, TIP[3]);
  }
  function stepsU2(add, q, R, set){
    const { e:l, r } = q, { an, hf, A } = R, F = (n, op, o) => unS(r, an, n, op, Object.assign({ f:"p", lw:cm(l), rw:cm(r) }, o || {})), W = { a:"Half of the crust × a cut", b:"The crust × a cut", c:"You need the angle first" }, X = r * Math.sin(Math.min(90, an / 2) * SXR), G9 = X * .5 + 1, T = o => { o = o || {}; const x0 = X + G9, P = [[x0, 0], [x0 + l, 0], [x0 + l / 2, r]]; return SE([{ k:"S", s:[0, 0, r, 90 - an / 2, 90 + an / 2], f:"p", t:o.t || null }, { k:"T", P, f:"b", t:o.t || null }], [-X, 0, x0 + l, r], { wl:cm(10), lr:.5, ar:[{ k:"o", c:[0, 0], r, a0:90 - an / 2, a1:90 + an / 2, w:cm(l), col:HTC.base }], ln:[{ k:"r", p:[0, 0], q:onA([0, 0], r, 90 + an / 2), w:cm(r), n:[-Math.cos(an / 2 * SXR), Math.sin(an / 2 * SXR)], c:HTC.ht }, { k:"b", p:P[0], q:P[1], w:cm(l), n:[0, 1], c:HTC.base }, { k:"h", p:P[2], q:[x0 + l / 2, 0], w:cm(r), sw:.18, dash:1, c:HTC.ht, ra:[[1, 0], [0, 1]] }] }); };
    callS(add, q, "You know the crust and the cuts, and nothing else.", F(0, 0), "What is the best way to find how much pizza there is?", W);
    add("wi", "Open it out", "Cut it into thin slices, and turn every second one over.", { dur:1300, st0:F(32, 1, { wd:"?", ht:cm(r) }), ask:askD("How wide is the row of slices?", [Y(cm(hf), "half of the crust is along the bottom, and half is along the top."), [cm(l), "Only half of the slices have their crust at the bottom."], [cm(2 * l), "The crust is shared between the bottom and the top."]]), stV:v => F(32, 1, { wd:v === "a" ? cm(hf) : "?", ht:cm(r) }), fin:() => F(32, 1, { wd:cm(hf), ht:cm(r) }), w:[LINE(`Half of the crust: ${EL(`${N(l)} ÷ 2 = ${cm(hf)}`)}`, { gate:"wi" })] });
    add("ar", "How much pizza?", "The row is a rectangle, near enough.", { back:calledBack("gs", W, "a"), ask:askD("What is the area of the slice?", [Y(cm2(A), `${WH(hf, r)}.`), [cm2(l * r), "That is the whole crust × the cut. The row is half as wide."], [cm2(l + 2 * r), "That is how far it is round the slice."]]), w:[LINE(`Area: ${EL(`${WH(hf, r)} = ${cm2(A)}`)}`, { gate:"ar", ans:true })] });
    add("tr", "Now a triangle", `Its base is as long as the crust, and its height is as long as a cut.`, { dur:900, st0:T(), ask:askD("Which one has more area?", [Y("They are the same", `${HB(l, r)} is ${cm2(A)} as well.`), ["The slice of pizza", `Work out ${HB(l, r)}.`], ["The triangle", `Work out ${HB(l, r)}.`]]), stV:v => T(v === "a" ? { t:cm2(A) } : {}), fin:() => T({ t:cm2(A) }), w:[LINE(`Triangle: ${EL(`${HB(l, r)} = ${cm2(A)}`)}`, { gate:"tr" })] });
    if(set.what) add("sy", "Base and height", "Imagine that the crust is pulled straight.", { ask:askD("A slice is a triangle with a curved base. Where is its height?", [Y("Along a cut, from the point to the crust", "it is the same all the way along the crust."), ["Straight across the crust", "That is more like the base."], ["It hasn’t got one", "How far is it from the point to the crust?"]]), w:[SENT("½ × the curved edge × the radius, like ½ × base × height.", { gate:"sy" })] });
    if(set.tem) temS(add, "A student says it can’t be done, because nobody measured the angle. What would you say?", [Y("The crust tells you how big the slice is", "a wider angle makes a longer crust, so you don’t need both."), ["That is right", "What changes when the angle gets bigger?"], ["Guess the angle", "You don’t have to. Half of the crust × a cut is enough."]]);
    live(add, TIP[3]);
  }
  const HB = (b, h) => `½ × ${N(b)} × ${N(h)}`, R2 = v => +(+v).toFixed(2), N2c = v => N(R2(v)), a12 = v => `about ${N2c(v)}\u00a0${UL_}`;
  /* an arc with enough places that ½ × it × the radius rounds to the true area */
  const arT = (l, r) => { for(const d of [2, 3, 4]){ const v = +l.toFixed(d); if(R1(v / 2 * r) === R1(l / 2 * r)) return isInt(v) && Math.abs(v - l) > 1e-9 ? N(v) + ".00" : N(v); } return N(l); };
  function stepsU3(add, q, R, set){
    const { r, a } = q, { l, hf, A } = R, F = (n, op, o) => unS(r, a, n, op, Object.assign({ rw:cm(r), th:DG(a) }, o || {})), TH2 = nmH(FN(a, 360)), lw = "≈ " + N2c(l) + "\u00a0" + UL_;
    add("ln", "The arc first", `The arc is the curved edge. It is ${N(a)} out of 360 of the way round.`, { dur:900, st0:F(0, 0, { lw:"?" }), ask:askD("How long is the curved edge?", [Y(a12(l), `${TH2} × 2 × π × ${N(r)}.`), [a12(2 * PI * r), "That is all the way round."], [a12(l / 2), "The way round is 2 × π × the radius. That left out the 2."]]), stV:v => F(0, 0, { lw:v === "a" ? lw : "?" }), fin:() => F(0, 0, { lw }), w:[LINE(`Arc: ${EL(`${TH2} × 2 × π × ${N(r)} ≈ ${N2c(l)}\u00a0${UL_}`)}`, { gate:"ln" })] });
    add("ar", "Open it out", "Half of the curved edge is along the bottom.", { dur:1300, st0:F(32, 1, { wd:"½ × " + N2c(l), ht:cm(r) }), ask:askD("What is the area of the slice?", [Y(a2(A), `${EL(`½ × ${N2c(l)} × ${N(r)}`)}.`), [a2(2 * A), "The row is only half as wide as the curved edge."], [a2(hf + r), "That adds the two sides. Multiply them."]]), w:[LINE(`${EL(`½ × ${N2c(l)} × ${N(r)} ≈ ${e2(A)}`)}`, { gate:"ar", ans:true })] });
    add("ot", "The other way", "It is also a fraction of the whole circle.", { dur:1100, st0:F(0, 0), ask:askD(`What do you get from ${EL(`${TH2} × ${PRR(r)}`)}?`, [Y("The same", `it is ${a2(A)}.`), ["Twice as much", "Try it on the calculator."], ["Half as much", "Try it on the calculator."]]), stV:v => F(0, 0, v === "a" ? { t:"≈ " + e2(A) } : {}), fin:() => F(0, 0, { t:"≈ " + e2(A) }), w:[LINE(`Or: ${EL(`${TH2} × ${PRR(r)} ≈ ${e2(A)}`)}`, { gate:"ot" })] });
    if(set.what) add("wy", "Why do they agree?", `One way is ${EL(`½ × ${TH2} × 2 × π × ${N(r)} × ${N(r)}`)}.`, { ask:askD("Why does that always give the same answer as the other way?", [Y("½ × 2 is 1", `so all that is left is ${EL(`${TH2} × ${PRR(r)}`)}.`), ["It is only luck", "It works for every slice. Look for the ½ and the 2."], ["Because they were rounded", "They are the same even before you round."]]), w:[SENT("Halving undoes the 2, so both ways are the same sum.", { gate:"wy" })] });
    add("wh", "Which way would you use?", "It depends on what you know.", { ask:askD("You know the curved edge and the radius of a garden bed, but not the angle. Which way is quicker?", [Y("Half of the curved edge × the radius", "you have both of them already."), ["The fraction of the circle", "You would have to find the angle first."], ["Neither of them works", "Which one doesn’t need the angle?"]]), w:[SENT("Know the arc? Half of it × the radius. Know the angle? A fraction of the circle.", { gate:"wh" })] });
    if(set.tem) temS(add, `A student rounds the curved edge to ${N(Math.round(l))} first, and gets ${cm2(R2(Math.round(l) / 2 * r))}. What would you say?`, [Y("Keep more places until the end", `then it is ${a2(A)}.`), ["That is right", "It is close, but the rounding was done too early."], ["The way they did it is wrong", "The way is fine. They only rounded too soon."]]);
    live(add, TIP[3]);
  }
  function stepsU4(add, q, R, set){
    const { p, q:o9, w, A2, r2 } = q, { R:RR, ri, an, m, A, l2 } = R, W9 = { a:"A length in between", b:`The outer edge, ${cm(o9)}`, c:`The inner edge, ${cm(p)}` }, F = (n, op, o) => unS(RR, an, n, op, Object.assign({ ri, lw:cm(o9), li:cm(p), rw:cm(w) }, o || {})), B = o => F(32, 1, Object.assign({ wd:cm(m), ht:cm(w) }, o || {})), a9 = l2 / r2 / SXR;
    callS(add, q, "The outside of a bend is longer than the inside.", F(0, 0), `The area is the width × a length. Which length would you use?`, W9);
    add("wi", "Open it out", "Cut the path into thin slices, and turn every second one over.", { dur:1300, st0:B({ wd:"?" }), back:calledBack("gs", W9, "a"), ask:askD("How long is the strip now?", [Y(cm(m), `it is halfway between ${N(p)} and ${N(o9)}: half of each edge is along the bottom.`), [cm(o9), "That is the outer edge. The inner edge is shorter."], [cm(p + o9), "Half of the edges are along the bottom, and half are along the top."]]), stV:v => B(v === "a" ? {} : { wd:"?" }), fin:() => B(), w:[LINE(`Middle: ${EL(`(${N(p)} + ${N(o9)}) ÷ 2 = ${cm(m)}`)}`, { gate:"wi" })] });
    add("ar", "How much path?", `It is ${cm(w)} wide.`, { ask:askD("What is the area of the path?", [Y(cm2(A), `${WH(m, w)}.`), [cm2(2 * A), "That adds both edges, and doesn’t halve."], [cm2(o9 * w), "That uses the outer edge all the way. The path is shorter on the inside."]]), w:[LINE(`Path: ${EL(`${WH(m, w)} = ${cm2(A)}`)}`, { gate:"ar", ans:true })] });
    if(set.what) add("tz", "You have seen this before", "The middle length × the width.", { dur:900, st0:F(0, 0), ask:askD("Which other shape works like that?", [Y("A trapezium", "it is halfway between its two parallel sides, times its height."), ["A kite", "A kite is half of its box."], ["A circle", "A circle is π of its radius squares."]]), w:[SENT("A curved path is like a trapezium that has been bent.", { gate:"tz" })] });
    add("in", "Shrink the inner edge", "Now the inner edge is 0, and it comes to a point.", { dur:1300, st0:unS(RR, an, 0, 0, { lw:cm(o9), rw:cm(R1(RR)) === cm(RR) ? cm(RR) : "≈ " + N1(RR) + "\u00a0m", keep:[-Math.max(RR * Math.sin(Math.min(90, an / 2) * SXR), m / 2), 0, Math.max(RR * Math.sin(Math.min(90, an / 2) * SXR), m / 2), RR] }), ask:askD("How do you find its area now?", [Y("Half of the curved edge × the radius", `halfway between 0 and ${N(o9)} is ${N(o9 / 2)}.`), ["The curved edge × the radius", "The middle is only half as long as the outer edge."], ["You can’t use the same idea", `What is halfway between 0 and ${N(o9)}?`]]), w:[SENT("A slice is a curved path with an inner edge of 0.", { gate:"in" })] });
    add("bk", "Backwards", `A garden bed is a slice with an area of ${cm2(A2)} and a radius of ${cm(r2)}.`, { dur:900, st0:unS(r2, a9, 0, 0, { lw:"?", rw:cm(r2), t:cm2(A2) }), ask:askD("How long is its curved edge?", [Y(cm(l2), `${N(A2)} ÷ ${N(r2)} = ${N(A2 / r2)}, and that is half of it.`), [cm(l2 / 2), "That is half of the curved edge."], [cm(A2 - r2), "Undo the × with a ÷."]]), stV:v => unS(r2, a9, 0, 0, { lw:v === "a" ? cm(l2) : "?", rw:cm(r2), t:cm2(A2) }), fin:() => unS(r2, a9, 0, 0, { lw:cm(l2), rw:cm(r2), t:cm2(A2) }), w:[LINE(`Curved edge: ${EL(`${N(A2)} ÷ ${N(r2)} × 2 = ${cm(l2)}`)}`, { gate:"bk" })] });
    if(set.tem) temS(add, `A student uses only the outer edge, because the outside is what you walk along. What would you say?`, [Y("Then the inside is counted too long", `the strip would be ${N(o9)} long all the way across.`), ["That is right", "Open the path out. How long is the strip?"], ["Use the inner edge", "Then the outside is counted too short."]]);
    live(add, TIP[3]);
  }

  /* ---------------- tab 4: circles joined to other shapes, or cut out of them ---------------- */
  function stepsJ1(add, q, R, set){
    const { W, H } = q, { r, re, hc, A } = R, F = o => { o = o || {}; return SE([{ k:"B", P:rcP(0, 0, W, H), f:"a", t:o.a || null, tp:o.a ? [W / 2, H * (o.cut ? .22 : .5)] : null }, { k:"S", s:[W / 2, H, r, o.cut ? -180 : 0, o.cut ? 0 : 180], f:o.cut ? "x" : "b", t:o.b || null }], [0, 0, W, H + r], { wl:cm(10), ln:[{ k:"w", p:[0, 0], q:[W, 0], w:cm(W), n:[0, 1] }, { k:"h", p:[W, 0], q:[W, H], w:cm(H), n:[1, 0] }].concat(o.r ? [{ k:"r", p:[W / 2, H], q:[W, H], w:o.r, sw:.2, c:CUC.b[1], n:[0, -1] }] : []) }); };
    add("se", "What can you see?", "It is a door with a round top.", { dur:700, st0:F(), ask:askD("What is it made of?", [Y("A rectangle and half a circle", "you know how to find the area of each one."), ["A rectangle and a quarter of a circle", "The top goes from one side to the other. That is half of a circle."], ["Two rectangles", "One edge is curved."]]), w:[LINE("A rectangle, and half a circle.", { gate:"se" })] });
    add("ra", "How big is the circle?", "The half circle goes right across the rectangle.", { st0:F({ r:"?" }), ask:askD("What is its radius?", [Y(cm(r), `${cm(W)} is right across, and the radius is half of that.`), [cm(W), "That is right across. It is the diameter."], near(H, r) ? null : [cm(H), "That is how high the rectangle is."], [cm(2 * W), "The radius is half of the diameter, not twice."]]), stV:v => F({ r:v === "a" ? cm(r) : "?" }), fin:() => F({ r:cm(r) }), w:[LINE(`Radius: ${EL(`${N(W)} ÷ 2 = ${cm(r)}`)}`, { gate:"ra" })] });
    add("hc", "Half of a circle", `A whole one would be ${PRR(r)}.`, { ask:askD("What is the area of the half circle?", [Y(a2(hc), `half of ${N1(2 * hc)}.`), [a2(2 * hc), "That is the whole circle."], [a2(PI * r), "That is half of the way round. It isn’t the inside."], [a2(4 * hc), `That uses ${cm(W)}, right across. The radius is ${cm(r)}.`]]), stV:v => F({ r:cm(r), b:v === "a" ? "≈ " + e2(hc) : null }), fin:() => F({ r:cm(r), b:"≈ " + e2(hc) }), w:[LINE(`Half circle: ${EL(`½ × ${PRR(r)} ≈ ${e2(hc)}`)}`, { gate:"hc" })] });
    add("to", "Put them together", `The rectangle is ${WH(W, H)} = ${cm2(re)}.`, { st0:F({ a:cm2(re), b:"≈ " + e2(hc) }), ask:askD("What is the area of the whole door?", [Y(a2(A), `${N(re)} + ${N1(hc)}.`), [a2(re + 2 * hc), "That adds a whole circle. Only half of one is there."], [a2(re - hc), "That takes the half circle away. It is joined on."]]), w:[LINE(`Together: ${EL(`${N(re)} + ${N1(hc)} ≈ ${e2(A)}`)}`, { gate:"to", ans:true })] });
    if(set.what && r <= H + 1e-9) add("cu", "Cut it out instead", "The half circle swings down, and it is cut out of the rectangle.", { dur:1100, st0:F({ cut:1, a:null, b:null }), ask:askD("What is the area of the green part now?", [Y(a2(re - hc), `${N(re)} − ${N1(hc)}.`), [a2(A), "Now it is a hole, so take it away."], [cm2(re), "That is the rectangle before anything was cut out."]]), stV:v => F({ cut:1, a:v === "a" ? "≈ " + e2(re - hc) : null }), fin:() => F({ cut:1, a:"≈ " + e2(re - hc) }), w:[LINE(`Cut out: ${EL(`${N(re)} − ${N1(hc)} ≈ ${e2(re - hc)}`)}`, { gate:"cu" })] });
    if(set.tem) temS(add, `A student uses ${N(W)} as the radius. What would you say?`, [Y("The circle would be twice as wide as the door", `${cm(W)} is right across the half circle, so the radius is ${cm(r)}.`), ["That is right", "Draw the radius, from the middle of the circle to the edge."], [`Use ${N(H)}`, "That is how high the rectangle is."]]);
    live(add, TIP[4]);
  }
  const J2N = { q:"a quarter of a circle", c:"a circle", h:"half of a circle" }, J2F = { q:"¼ × ", c:"", h:"½ × " };
  function stepsJ2(add, q, R, set){
    const { s, t } = q, { r, sq, cp, A } = R, HL = { q:[0, 0, s, 0, 90], c:[s / 2, s / 2, s / 2, 0, 360], h:[s / 2, s, s / 2, 180, 360] }[t], rl = { q:{ p:[0, 0], q:[s, 0], n:[0, 1] }, c:{ p:[s / 2, s / 2], q:[s, s / 2], n:[0, -1] }, h:{ p:[s / 2, s], q:[s, s], n:[0, -1] } }[t], tp = { q:[s * .75, s * .9], c:null, h:[s / 2, s * .22] }[t], F = o => { o = o || {}; return SE([{ k:"B", P:rcP(0, 0, s, s), f:"a", t:o.a || null, tp:o.a && tp ? tp : null }, { k:"S", s:HL, f:"x", t:o.b || null }], [0, 0, s, s], { wl:cm(10), ln:[{ k:"w", p:[0, 0], q:[s, 0], w:t === "q" && o.r ? null : cm(s), n:[0, 1] }, { k:"h", p:[0, 0], q:[0, s], w:cm(s), n:[-1, 0] }].concat(o.r ? [Object.assign({ k:"r", w:o.r, sw:.2, c:CUC.x[1] }, rl)] : []) }); };
    add("hw", "What can you see?", `A square with ${J2N[t]} cut out of it.`, { dur:700, st0:F(), ask:askD("How will you find the green part?", [Y("The square, take away the piece", "you know how to find both of them."), ["Cut it into rectangles", "It has a curved edge, so that won’t work."], ["The piece, take away the square", "The square is bigger."]]), w:[LINE("The square − the piece.", { gate:"hw" })] });
    add("ra", "The piece", `It is ${J2N[t]}.`, { st0:F({ r:"?" }), ask:askD("What is its radius?", [Y(cm(r), t === "q" ? "it reaches from the corner, all the way along a side." : `it is ${cm(s)} right across, and the radius is half of that.`), t === "q" ? [cm(s / 2), "It goes all the way along the side, not half way."] : [cm(s), "That is right across. It is the diameter."], [cm(2 * s), "It has to fit inside the square."]]), stV:v => F({ r:v === "a" ? cm(r) : "?" }), fin:() => F({ r:cm(r) }), w:[LINE(`Radius: ${EL(cm(r))}`, { gate:"ra" })] });
    add("cp", "How big is it?", t === "c" ? "It is a whole circle." : `It is ${J2N[t]}.`, { ask:askD("What is the area of the piece?", [Y(a2(cp), `${J2F[t]}${PRR(r)}.`), t === "c" ? [a2(4 * cp), "That uses the diameter. The radius is half of it."] : [a2(PI * r * r), "That is a whole circle."], [a2({ q:PI * r / 2, c:2 * PI * r, h:PI * r }[t]), "That is how long its curved edge is."]]), stV:v => F({ r:cm(r), b:v === "a" ? "≈ " + e2(cp) : null }), fin:() => F({ r:cm(r), b:"≈ " + e2(cp) }), w:[LINE(`The piece: ${EL(`${J2F[t]}${PRR(r)} ≈ ${e2(cp)}`)}`, { gate:"cp" })] });
    add("ar", "What is left?", `The square is ${WH(s, s)} = ${cm2(sq)}.`, { ask:askD("What is the area of the green part?", [Y(a2(A), `${N(sq)} − ${N1(cp)}.`), [a2(sq + cp), "That adds the piece. It has been cut out."], [a2(cp), "That is the piece."]]), stV:v => F({ a:v === "a" ? "≈ " + e2(A) : null }), fin:() => F({ a:"≈ " + e2(A) }), w:[LINE(`Left: ${EL(`${N(sq)} − ${N1(cp)} ≈ ${e2(A)}`)}`, { gate:"ar", ans:true })] });
    if(set.what){ const X = s * 1.35, h = s / 2, P2 = v => SE([{ k:"L", P:rcP(0, 0, s, s), f:"a" }, { k:"c", s:[h, h, h, 0, 360], f:"x" }, { k:"R", P:rcP(X, 0, s, s), f:"a" }].concat([[X, 0, 0], [X + s, 0, 90], [X + s, s, 180], [X, s, 270]].map((z, i) => ({ k:"q" + i, s:[z[0], z[1], h, z[2], z[2] + 90], f:"x", d:v ? [i === 0 || i === 3 ? h : -h, i < 2 ? h : -h] : [0, 0] }))), [0, 0, X + s, s], { lr:.2, mt:1, mb:2.1, wl:cm(10), ln:[{ k:"a", p:[0, 0], q:[s, 0], w:cm(s), n:[0, 1] }, { k:"b", p:[X, 0], q:[X + s, 0], w:cm(s), n:[0, 1] }] });
      add("fo", "Two squares", "One circle is cut from the first, and four quarter circles are cut from the second.", { dur:900, st0:P2(0), ask:ms(1700, askD("Which one has more green left?", [Y("They are the same", "the four quarters go together to make the same circle."), ["The one with one circle", "Put the four quarters together. What do they make?"], ["The one with four quarters", "Put the four quarters together. What do they make?"]])), stV:v => P2(v === "a" ? 1 : 0), fin:() => P2(1), w:[SENT("Four quarters make one circle.", { gate:"fo" })] }); }
    if(set.tem) temS(add, "A student finds the green part by guessing how many little squares it is. What would you say?", [Y("That is a good check, but taking away is closer", `it gives ${a2(A)}.`), ["That is the only way", "You know how to find the square, and the piece."], ["You can’t count bits of squares", "You can put them together, so it does work, roughly."]]);
    live(add, TIP[4]);
  }
  function stepsJ3(add, q, R, set){
    const { L, W, c } = q, { r, re, ci, A, n, co } = R, X0 = -r, F = (d, o) => { o = o || {}; return SE([{ k:"B", P:rcP(0, 0, L, W), f:"a", t:o.a || null }, { k:"R", s:[L, r, r, -90, 90], f:"b" }, { k:"S", s:[0, r, r, 90, 270], f:"b", d:[d || 0, 0] }], [X0, 0, L + r, W], Object.assign({ wl:cm(10), lr:.3, ln:[{ k:"w", p:[0, 0], q:[L, 0], w:cm(L), n:[0, 1] }, { k:"h", p:[L * .5, 0], q:[L * .5, W], w:o.a ? null : cm(W), sw:.16, dash:1 }].concat(o.r ? [{ k:"r", p:[L, r], q:[L + r, r], w:o.r, sw:.2, c:CUC.b[1], n:[0, 1] }] : []) }, o.x || {})); }, tt = v => { const s = F(L, { a:cm2(re), r:cm(r) }); return s; };
    add("wh", "Turf, or a fence?", "Turf covers the ground. A fence goes round the outside.", { dur:700, st0:F(0), ask:askD("They are buying turf. What do they need to know?", [Y("The area", "turf covers the inside."), ["How far it is round the edge", "That is for the fence."], ["How long it is, from end to end", "Turf covers all of it, not just a line."]]), w:[LINE("Turf covers the inside: <b>area</b>.", { gate:"wh" })] });
    const A9 = handA("mv", "Drag the round end on the left across to the other end.", "Now the two ends are together.", `They make one whole circle, ${cm(W)} across.`);
    add("mv", "Two round ends", "Slide one of them across.", { dur:700, ask:A9, hands:true, hand:{ to:[L, 0], show(){ FD("mv").d = [L, 0]; } }, st0:() => F(FD("mv").d[0], { x:{ hd:[{ k:"end", p:[FD("mv").d[0] - r * .55, r], c:HTC.xx }] } }), stV:() => F(L), fin:() => F(L), w:[LINE("Two half circles make <b>one circle</b>.", { gate:"mv" })] });
    add("ci", "The circle", "It is made from the two round ends.", { st0:F(L, { r:cm(r) }), ask:askD("What is its area?", [Y(a2(ci), `${PRR(r)}.`), [a2(4 * ci), `That uses ${cm(W)}, right across. The radius is ${cm(r)}.`], [a2(ci / 2), "That is only one of the ends."]]), w:[LINE(`Circle: ${EL(`${PRR(r)} ≈ ${e2(ci)}`)}`, { gate:"ci" })] });
    add("to", "The whole field", `The rectangle in the middle is ${WH(L, W)} = ${cm2(re)}.`, { dur:900, st0:F(0, { a:cm2(re), r:cm(r) }), ask:askD("What is the area of the field?", [Y(a2(A), `${N(re)} + ${N1(ci)}.`), [a2(re + ci / 2), "There are two round ends, so add a whole circle."], [a2((L + W) * W), "That is the box round it. The corners are empty."]]), w:[LINE(`Field: ${EL(`${N(re)} + ${N1(ci)} ≈ ${e2(A)}`)}`, { gate:"to", ans:true })] });
    add("co", "What will it cost?", `Turf is $${c} for each square metre, and you buy whole square metres.`, { ask:askD("How much will the turf cost?", [Y($$(co), `${N(n)} × ${$$(c)}. You need a bit more than ${N(n - 1)}, so buy ${N(n)}.`), [$$((n - 1) * c), `${cm2(n - 1)} isn’t quite enough.`], [$$(n + c), "That adds the price. Every square metre costs the same, so multiply."]]), w:[LINE(`Cost: ${EL(`${N(n)} × ${$$(c)} = ${$$(co)}`)}`, { gate:"co" })] });
    if(set.tem) temS(add, "A student puts 1 m of turf for each metre round the edge. What would you say?", [Y("That covers a strip round the edge, not the middle", "turf has to cover all of it, so use the area."), ["That is right", "What happens in the middle of the field?"], ["Double it, for both sides", "It still won’t cover the middle."]]);
    live(add, TIP[4]);
  }
  function stepsJ4(add, q, R, set){
    const { R:RR, i, a } = q, { bg, sl, A } = R, a0 = 90 - a / 2, xf = a < 180 ? RR * Math.sin(a / 2 * SXR) : RR, TH2 = nmH(FN(a, 360)), F = o => { o = o || {}; return SE([{ k:"I", s:[0, 0, i, a0, a0 + a], f:o.sm ? "x" : "w", dash:1, t:o.st || null }, { k:"W", s:[0, 0, RR, a0, a0 + a], ri:o.all ? 0 : i, f:o.all ? "b" : "d", on:o.all ? .85 : 1, t:o.t || null }], [-xf, 0, xf, RR], { wl:cm(10), lr:.8, ln:[{ k:"R", p:[0, 0], q:onA([0, 0], RR, a0 + a), w:cm(RR), n:[-Math.cos((90 - a / 2) * SXR) * 0 - Math.cos(a / 2 * SXR), Math.sin(a / 2 * SXR)], at:[.72, .6, .85] , c:HTC.ht }, { k:"i", p:[0, 0], q:onA([0, 0], i, a0), w:cm(i), n:[Math.cos(a / 2 * SXR), Math.sin(a / 2 * SXR)], c:HTC.base }], an:[{ k:"t", c:[0, 0], a0, a1:a0 + a, w:null }] }); };
    add("wh", "What does it clean?", `The rubber goes from ${cm(i)} to ${cm(RR)} away from the middle, and it swings ${DG(a)}.`, { dur:900, st0:F(), ask:askD("How will you find the part that it cleans?", [Y("The big slice, take away the small one", "the small slice near the middle never gets cleaned."), [`One slice, with a radius of ${cm(RR - i)}`, "The part it cleans isn’t a slice. It doesn’t come to a point."], ["Just the big slice", "There is no rubber near the middle."]]), w:[LINE("The big slice − the small slice.", { gate:"wh" })] });
    add("bg", "The big slice", `Its radius is ${cm(RR)}.`, { dur:700, st0:F({ all:1 }), ask:askD("What is its area?", [Y(a2(bg), `${TH2} × ${PRR(RR)}.`), [a2(PI * RR * RR), "That is a whole circle."], [a2(arcL(RR, a)), "That is how long its curved edge is."]]), stV:v => F({ all:1, t:v === "a" ? "≈ " + e2(bg) : null }), fin:() => F({ all:1, t:"≈ " + e2(bg) }), w:[LINE(`Big: ${EL(`${TH2} × ${PRR(RR)} ≈ ${e2(bg)}`)}`, { gate:"bg" })] });
    add("sm", "The small slice", `Its radius is ${cm(i)}, and the angle is the same.`, { dur:700, st0:F({ sm:1 }), ask:askD("What is its area?", [Y(a2(sl), `${TH2} × ${PRR(i)}.`), near(bg * i / RR, PI * i * i) ? [a2(arcL(i, a)), "That is how long its curved edge is."] : [a2(bg * i / RR), `It isn’t ${nmH(FN(...frA(i, RR)))} of the big one. The radius is used twice.`], [a2(PI * i * i), "That is a whole circle."]]), w:[LINE(`Small: ${EL(`${TH2} × ${PRR(i)} ≈ ${e2(sl)}`)}`, { gate:"sm" })] });
    add("ar", "So how much does it clean?", "Take the small slice away from the big one.", { dur:700, st0:F(), ask:askD("What is the area that it cleans?", [Y(a2(A), `${N1(bg)} − ${N1(sl)}.`), [a2(a / 360 * PI * (RR - i) ** 2), `That is a slice with a radius of ${cm(RR - i)}. It isn’t the same.`], [a2(bg + sl), "That adds the small slice."]]), stV:v => F({ t:v === "a" ? "≈ " + e2(A) : null }), fin:() => F({ t:"≈ " + e2(A) }), w:[LINE(`Cleaned: ${EL(`${N1(bg)} − ${N1(sl)} ≈ ${e2(A)}`)}`, { gate:"ar", ans:true })] });
    if(set.what) add("lg", "A longer rubber", `The arm stays the same, but the rubber starts ${cm(i / 2)} from the middle.`, { ask:askD(`It is ${cm(i / 2)} longer. How much more does it clean?`, [Y(`Only ${a2(sl * .75)} more`, "near the middle, it hardly moves at all."), ["Twice as much", "The new bit is close to the middle, where it doesn’t move far."], ["The same as before", "It is longer, so it does clean a bit more."]]), w:[SENT("The end of the arm does most of the cleaning.", { gate:"lg" })] });
    if(set.tem) temS(add, `A student says the rubber is ${cm(RR - i)} long, so use ${N(RR - i)} as the radius. What would you say?`, [Y("The radius goes from the middle of the circle", `the edges are ${cm(i)} and ${cm(RR)} away from it.`), ["That is right", "Draw that slice. Does it look like the part that is clean?"], [`Use ${N((RR + i) / 2)}, half way along the rubber`, "It is a good length for the middle arc, but it isn’t the radius of a slice."]]);
    live(add, TIP[4]);
  }
  const gcd9 = (a, b) => b ? gcd9(b, a % b) : a, frA = (a, b) => { const g = gcd9(a, b); return [a / g, b / g]; };
  function stepsJ5(add, q, R, set){
    const { L, w, h } = q, { k1, a, b, ka, kb, K, A } = R, SH = rcP(0, -h, w, h), F = o => { o = o || {}; return SE([{ k:"D", s:[0, 0, L, 0, 270], f:"a", t:o.t1 || null, tp:o.t1 ? [L * .1, L * .55] : null }, { k:"P", s:[w, 0, a, 270, 360], f:"b", on:o.q ? 1 : 0, t:o.ta || null }, { k:"Q", s:[0, -h, b, 270, 360], f:"c", on:o.q ? 1 : 0, t:o.tb || null }, { k:"H", P:SH, f:"s", t:o.nt ? null : "Shed" }], [-L, -Math.max(L, h + b), Math.max(L, w + a), L], { wl:cm(10), lr:.4, spk:[0, 0], ln:[{ k:"r", p:[0, 0], q:onA([0, 0], L, 180), w:cm(L), sw:.2, c:HTC.ht }, { k:"w", p:[0, 0], q:[w, 0], w:cm(w), n:[0, -1] }, { k:"h", p:[0, 0], q:[0, -h], w:cm(h), n:[-1, 0] }].concat(o.ra ? [{ k:"a", p:[w, 0], q:[w + a, 0], w:o.ra, n:[0, -1], sw:.2, c:CUC.b[1] }] : [], o.rb ? [{ k:"b", p:[0, -h], q:[0, -h - b], w:o.rb, n:[-1, 0], sw:.2, c:CUC.c[1] }] : []) }); };
    add("bg", "While the rope is straight", "The dog is tied to the corner of the shed.", { dur:900, st0:F(), ask:askD("How much of a circle can it reach, before the rope touches a wall?", [Y("Three quarters", "the shed is in the way of the other quarter."), ["All of it", "The dog can’t walk through the shed."], ["Half", "The shed only blocks 90°."]]), w:[LINE("Three quarters of a circle.", { gate:"bg" })] });
    add("k1", "How much ground is that?", `The rope is ${cm(L)} long. Leave π in the answer.`, { ask:askD("What is the exact area of the green part?", [Y(piA(k1), `¾ × π × ${WH(L, L)}.`), [piA(L * L), "That is the whole circle."], [piA(L * 1.5), "That is how long its curved edge is."]]), stV:v => F({ t1:v === "a" ? piA(k1) : null }), fin:() => F({ t1:piA(k1) }), w:[LINE(`Big part: ${EL(`¾ × π × ${WH(L, L)} = ${piA(k1)}`)}`, { gate:"k1" })] });
    add("le", "Round the corner", `Now the dog walks along the ${cm(w)} wall, and turns the corner.`, { dur:900, st0:F({ t1:piA(k1), q:1 }), ask:askD("How much rope is left at that corner?", [Y(cm(a), `${N(L)} − ${N(w)}. The rest lies along the wall.`), [cm(L), "Some of the rope lies along the wall."], near(a, b) ? [cm(w), "That is the part that lies along the wall."] : [cm(b), "That is for the other corner."]]), stV:v => F({ t1:piA(k1), q:1, ra:v === "a" ? cm(a) : null }), fin:() => F({ t1:piA(k1), q:1, ra:cm(a) }), w:[LINE(`Left over: ${EL(`${N(L)} − ${N(w)} = ${cm(a)}`)}`, { gate:"le" })] });
    add("qu", "Two small quarters", `The other wall is ${cm(h)}, so there is ${cm(b)} of rope at that corner.`, { st0:F({ t1:piA(k1), q:1, ra:cm(a), rb:cm(b) }), ask:askD("What do the two small quarters come to, together?", [Y(piA(ka + kb), `¼ × ${piT(a * a)} + ¼ × ${piT(b * b)}.`), [piA((a + b) ** 2 / 4), `That is one quarter with a radius of ${cm(a + b)}. Work them out one at a time.`], [piA(a * a + b * b), "Those are whole circles. Only a quarter of each one is there."]]), w:[LINE(`Small parts: ${EL(piA(ka + kb))}`, { gate:"qu" })] });
    add("to", "All together", "Now add the parts.", { ask:askD("How much ground can the dog reach?", [Y(`${piA(K)}, ${a2(A)}`, `${piT(k1)} + ${piT(ka + kb)}.`), [`${piA(k1 - ka - kb)}, ${a2(PI * (k1 - ka - kb))}`, "That takes the small parts away. The dog can reach them."], [`${piA(L * L)}, ${a2(PI * L * L)}`, "That is the whole circle, as if there were no shed."]]), w:[LINE(`Together: ${EL(`${piT(k1)} + ${piT(ka + kb)} = ${piA(K)}`)}`, { gate:"to", ans:true }), LINE(`About ${e2(A)}`, { gate:"to" })] });
    if(set.tem) temS(add, `A student works out the whole circle, and takes away the shed: ${piEx(L * L, 0).split(" ")[0].replace("(", "")}π − ${N(w * h)}. What would you say?`, [Y("The rope bends at the corners", "the dog can’t get to all of the ground behind the shed."), ["That is right", "Could the dog reach the ground straight behind the shed?"], ["Don’t take the shed away", "The dog can’t stand in the shed either."]]);
    live(add, TIP[4]);
  }
  function stepsJ6(add, q, R, set){
    const { s } = q, { kq, sq, A } = R, LF = arcQ([0, 0], s, 0, 90).concat(arcQ([s, s], s, 180, 270)), F = o => { o = o || {}; return SE([{ k:"B", P:rcP(0, 0, s, s), f:"w" }, { k:"X", s:[0, 0, s, 0, 90], f:"a", on:o.x == null ? 1 : o.x, t:o.tx || null }, { k:"Y", s:[s, s, s, 180, 270], f:"b", on:o.y == null ? 1 : o.y }, { k:"L", P:LF, f:o.f || "c", on:o.l == null ? 1 : o.l, t:o.t || null }], [0, 0, s, s], { wl:cm(10), ln:[{ k:"w", p:[0, 0], q:[s, 0], w:cm(s), n:[0, 1] }, { k:"h", p:[s, 0], q:[s, s], w:cm(s), n:[1, 0] }] }); };
    add("on", "One quarter circle", `Its middle is a corner of the square.`, { dur:900, cd:() => F(), st0:F({ y:0, l:0 }), ask:askD("What is its exact area?", [Y(piA(kq), `¼ × π × ${WH(s, s)}.`), [piA(sq), "That is a whole circle."], near(s / 2, kq) ? null : [piA(s / 2), "That is how long its curved edge is."]]), stV:v => F({ y:0, l:0, tx:v === "a" ? piA(kq) : null }), fin:() => F({ y:0, l:0, tx:piA(kq) }), w:[LINE(`One quarter: ${EL(`¼ × π × ${WH(s, s)} = ${piA(kq)}`)}`, { gate:"on" })] });
    add("tw", "Two of them", `Add them: ${EL(`${piT(kq)} + ${piT(kq)} = ${piT(2 * kq)}`)}. That is more than the square.`, { dur:1000, st0:F({ f:"h" }), ask:askD("Why is it more than the square?", [Y("The leaf is counted twice", "it is in both of the quarter circles."), ["The quarters stick out of the square", "They stay inside it. Look at the leaf in the middle."], ["Something is wrong with the sum", "The sum is right. Which part is in both of them?"]]), w:[LINE(`Two quarters: ${EL(piA(2 * kq))}`, { gate:"tw" })] });
    add("ex", "So how big is the leaf?", "The two quarters cover the whole square once, and the leaf once more.", { ask:askD("What is the exact area of the leaf?", [Y(piEx2(2 * kq, sq), "the two quarters, take away the square."), [piEx2(sq, sq), `Two quarters make ${piT(2 * kq)}, not ${piT(sq)}.`], [piEx(sq, 2 * kq), "That is the wrong way round. It comes to less than 0."]]), w:[LINE(`Leaf: ${EL(`${piT(2 * kq)} − ${N(sq)}`)}`, { gate:"ex" })] });
    add("ab", "About how much is that?", "Use the calculator.", { dur:700, st0:F({ x:.35, y:.35, f:"g" }), ask:askD("What is the area of the leaf?", [Y(a2(A), `${N1(2 * kq * PI)} − ${N(sq)}.`), [a2(sq - kq * PI), "That is one of the two white corners."], [a2(PI * kq), "That is one of the quarter circles."]]), stV:v => F({ x:.35, y:.35, f:"g", t:v === "a" ? "≈ " + e2(A) : null }), fin:() => F({ x:.35, y:.35, f:"g", t:"≈ " + e2(A) }), w:[LINE(EL(`${N1(2 * kq * PI)} − ${N(sq)} ≈ ${e2(A)}`), { gate:"ab", ans:true })] });
    if(set.what) add("sz", "Any size of square", `Here the leaf is about ${N(Math.round(A / sq * 100))}% of the square.`, { ask:askD("What if the square were 1 m wide?", [Y(`Still about ${N(Math.round(A / sq * 100))}%`, "everything grows together."), ["More than that", "The leaf grows, and the square grows with it."], ["Less than that", "The square grows, and the leaf grows with it."]]), w:[SENT("The leaf is always the same part of its square.", { gate:"sz" })] });
    if(set.tem) temS(add, "A student says there is no formula for a leaf, so it can’t be done. What would you say?", [Y("Find shapes that you know which cover it", "two quarter circles count the leaf twice."), ["That is right", `You have just found that it is ${a2(A)}.`], ["Measure it with a ruler", "A ruler won’t give you the area of a curved shape."]]);
    live(add, TIP[4]);
  }
  const piEx2 = (k, b) => `(${piT(k)} − ${N(b)})\u00a0${UL_}²`;
  const STEPS = { rs:stepsRs, rd:stepsRd, pz:stepsPz, pg:stepsPg, sw:stepsSw, sm:stepsSm, sa:stepsSa, se:stepsSe, u1:stepsU1, u2:stepsU2, u3:stepsU3, u4:stepsU4, j1:stepsJ1, j2:stepsJ2, j3:stepsJ3, j4:stepsJ4, j5:stepsJ5, j6:stepsJ6 };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; UL_ = inM(q) ? "m" : "cm"; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.cd ? f0(s.cd) : s && s.st0 ? f0(s.st0) : SE([], [0, 0, 8, 6]); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : S.votes[ST[k].id] == null && ST[k].fin ? ST[k].fin() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const shS = (sp, b, A, B, t) => seS(sp, b, A, B, t);
  function sceneRaw(k){
    G.co = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); shS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; G.rc = { x0:b.x - 2, x1:b.x + b.w + 2, y0:b.y, y1:b.y + b.h }; if(G.e < 1){ shS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; shS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const B = preS(k), v = S.votes[s.id], C = askOf(s, v); if(!C){ shS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) shS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else shS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands ---------------- */
  const moved = () => { REST.clear(); topSig = ""; }, handNow = () => { const s = ST[S.step]; return s && s.hand && atRest() && S.votes[s.id] == null && !(S.run && S.run.lm) ? s : null; };
  const nearH = p => { if(!liveOn() && !handNow() || !atRest() || S.run && (S.run.lm || S.run.sg)) return null; let best = null, D = Math.max(30, G.u * 1.8); G.handles.forEach(h => { const d = dist(p, [h.x, h.y]); if(d < D){ D = d; best = h; } }); return best ? { w:best.k, dx:best.x - p[0], dy:best.y - p[1] } : null; };
  /* the angle under the hand, without a jump from 360 back to 0 */
  const angB = (p, was) => { const z = G.co.inv(p), v = (Math.atan2(z[1], z[0]) / SXR + 360) % 360, L = [v - 360, v, v + 360].sort((a, b) => Math.abs(a - was) - Math.abs(b - was)); return clamp(L[0], 0, 360); };
  function handDown(p){
    const s = handNow(); if(!s && !(liveOn() && isS(S.step, "live")) || !G.co) return false; const h = nearH(p);
    if(s && s.hand.to){ const F = FD(s.id), z = G.co.inv(p), on = inP(secP([F.d[0], S.R.r, S.R.r, 90, 270]), z); if(!h && !on) return false; S.drag = { w:"mv", z, d:F.d.slice(), id:s.id }; return true; }
    if(!h) return false; const L = s ? FD(s.id) : needLive(); S.lm = null; S.drag = Object.assign(h, { raw:s ? L.a : armA(L), id:s ? s.id : null }); return true;
  }
  const armA = L => L.md === "g" ? L.g.a : L.a, setA = (L, v) => { if(L.md === "g") L.g.a = v; else L.a = v; };
  function handMove(p){
    const D = S.drag; if(!D || !G.co) return;
    if(D.w === "mv"){ const s = ST[IDX[D.id]], to = s.hand.to[0], z = G.co.inv(p); FD(D.id).d = [clamp(D.d[0] + z[0] - D.z[0], 0, to), 0]; moved(); return; }
    D.raw = angB([p[0] + D.dx, p[1] + D.dy], D.raw); if(D.id){ const st = ST[IDX[D.id]].hand.st; FD(D.id).a = Math.round(D.raw / st) * st; } else { const L = needLive(); setA(L, L.md === "g" ? Math.round(D.raw) : Math.round(D.raw / 5) * 5); } moved();
  }
  function handUp(){ const D = S.drag; if(!D) return; S.drag = null; if(!D.id){ moved(); return; } const s = ST[IDX[D.id]]; if(D.w === "mv"){ if(s.hand.to[0] - FD(D.id).d[0] < Math.max(.12 * s.hand.to[0], 10 / G.co.S)) vote("done"); else moved(); return; } if(s.hand.chk()) vote("done"); else { hintKey = ""; moved(); draw(); } }
  function handOver(p){ return (handNow() || isS(S.step, "live") && liveOn()) && nearH(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    switch(q.k){
      case "rs": return `A circle has a radius of ${cm(q.r)}. ${sQ("How many squares on the radius would cover it?")}`; case "rd": return `A circle is ${cm(q.d)} across. ${sQ("What is its area?")}`; case "pz": return `One ${cm(q.D)} pizza, or ${NW(q.n)} ${cm(q.d)} pizzas, for the same price. ${sQ("Which is more pizza?")}`; case "pg": return `A round peg in a square hole, or a square peg in a round hole. ${sQ("Which one fits better?")}`;
      case "sw": return `A sprinkler waters ${cm2(q.A)} when it goes all the way round. Today it turns ${DG(q.a)}. ${sQ("How much gets watered?")}`; case "sm": return `A sprinkler stands ${PLC[q.a][0]}. It reaches ${cm(q.r)}. ${sQ("How much ground does it water?")}`; case "sa": return `A sprinkler reaches ${cm(q.r)}, and turns ${DG(q.a)}. ${sQ("How much ground does it water?")}`; case "se": return `A sprinkler reaches ${cm(q.r)}. Leave π in your answers. ${sQ("How much ground does it water?")}`;
      case "u1": return `The curved edge of a slice is ${cm(q.e)} long, and its straight edges are ${cm(q.r)}. ${sQ("What is its area?")}`; case "u2": return `A slice of pizza has a ${cm(q.e)} crust, and each cut is ${cm(q.r)}. ${sQ("How much pizza is it?")}`; case "u3": return `A slice of a circle has a radius of ${cm(q.r)} and an angle of ${DG(q.a)}. ${sQ("Can you find its area in two ways?")}`; case "u4": return `A curved path is ${cm(q.w)} wide. Its edges are ${cm(q.p)} and ${cm(q.q)} long. ${sQ("How much path is there?")}`;
      case "j1": return `A door has a round top. The straight part is ${by(q.W, q.H)}. ${sQ("What is the area of the door?")}`; case "j2": return `${q.s === 8 || q.s === 18 || q.s === 80 ? "An" : "A"} ${cm(q.s)} square has ${J2N[q.t]} cut out of it. ${sQ("How much is left?")}`; case "j3": return `A field has two round ends. The middle part is ${by(q.L, q.W)}. ${sQ("What will the turf cost?")}`; case "j4": return `A wiper swings ${DG(q.a)}. Its rubber goes from ${cm(q.i)} to ${cm(q.R)} from the middle. ${sQ("How much glass does it clean?")}`; case "j5": return `A dog is on a ${cm(q.L)} rope, tied to the corner of a shed that is ${by(q.w, q.h)}. ${sQ("How much ground can it reach?")}`; case "j6": return `Two quarter circles overlap inside a ${cm(q.s)} square. ${sQ("How big is the leaf in the middle?")}`;
    } return "";
  }
  const CT = { rs:["Cover the circle", "There is no need to be sure yet."], rd:["Right across", "Think about which length you need."], pz:["Pizza night", "They cost the same."], pg:["Pegs and holes", "Say what you think first."], sw:["Part of the way", "All the way round is 360°."], sm:["Something in the way", "Think about the whole circle first."], sa:["Any angle", "Start with just 1°."], se:["Leave π in it", "Then nothing is rounded."], u1:["Open it out", "Only two lengths, and no angle."], u2:["A slice of pizza", "Nobody has measured the angle."], u3:["Two ways", "Do they agree?"], u4:["A curved path", "Which length would you use?"], j1:["A round top", "Look for shapes that you know."], j2:["Something is missing", "Look for shapes that you know."], j3:["Lay the turf", "Turf covers the inside."], j4:["A wiper", "It doesn’t clean near the middle."], j5:["A dog on a rope", "What happens when the rope meets a corner?"], j6:["A leaf", "Look at which parts overlap."] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); }      // a longer or shorter line changes the room for the board

  /* =====================================================================
     EXPLORE
     1 { D, n, d } one big pizza and n small ones · 2 { md:"t", r, a } turn it, or { md:"g", g } stop the sprinkler, for two teams · 3 { r, a, n, op } a slice in n slices · 4 { W, H, s:[top, right, bottom, left] } a rectangle: each side is straight (0), out (1) or in (−1)
     ===================================================================== */
  const inU = (u, f) => { const w = UL_; UL_ = u; try { return f(); } finally { UL_ = w; } }, unT = () => S.set.tab === 2 ? "m" : "cm", SC = { p:0, t:0 }, NMT = { p:"Purple", t:"Teal" };
  const okB = L => { const [a, b, c, d] = L.s.map(v => v < 0), W = L.W, H = L.H; return !((a || c) && (b || d)) && (!(a && c) || W < H) && (!(a || c) || W / 2 < H) && (!(b && d) || H < W) && (!(b || d) || H / 2 < W); }, fixB = L => { for(let i = 0; i < 4 && !okB(L); i++) if(L.s[i] < 0) L.s[i] = 0; return L; };
  const bA = L => { const c = L.s.reduce((s, v, i) => s + v * (i % 2 ? L.H : L.W) ** 2 / 8, 0); return { re:L.W * L.H, k:c, cu:PI * c, A:L.W * L.H + PI * c }; };
  /* the game: how much to water, and what the class knows */
  function newGame(L){
    const l = S.q.l, was = L.g ? L.g.sig : "", n = (L.g ? L.g.n : 0) + 1; let g = null; for(let i = 0; i < 40; i++){ if(l === "med"){ const r = pick([5, 6, 8, 10]), A = PI * r * r, t = 5 * Math.round((.15 + Math.random() * .7) * A / 5); g = { r, A, t, know:`It reaches ${cm(r)}.`, say:cm2(t), all:"≈ " + e2(A) }; } else if(l === "spicy"){ const r = pick([6, 9, 12]), K = r * r, t = Math.max(3, Math.round((.12 + Math.random() * .76) * K)); g = { r, A:PI * K, t:PI * t, know:`It reaches ${cm(r)}.`, say:piA(t), all:piA(K) }; } else { const A = pick([24, 36, 48, 60, 120]), f = pick(l === "sweet" ? [[1, 4], [1, 2], [3, 4]] : [[1, 3], [2, 3], [1, 6], [5, 6], [1, 4], [3, 4], [1, 12], [5, 12]]); g = { r:Math.sqrt(A / PI), A, t:A * f[0] / f[1], know:`All the way round is ${cm2(A)}.`, say:cm2(A * f[0] / f[1]), all:cm2(A) }; } g.sig = g.know + g.say; if(g.sig !== was) break; }
    L.g = Object.assign(g, { n, a:0, ph:"r", tn:n % 2 ? "p" : "t", res:{}, go:g.t / g.A * 360 }); return L;
  }
  function firstLive(){
    const q = S.q, t = q.tab; if(t === 1) return q.k === "pz" ? { D:q.D, n:q.n, d:q.d, ch:null } : { D:30, n:2, d:20, ch:null };
    if(t === 2) return newGame({ md:"t", r:q.r && isInt(q.r) && q.r <= 10 && q.r >= 4 ? q.r : 6, a:q.a && q.a % 5 === 0 ? q.a : 90, ch:null });
    if(t === 3) return { r:q.r && isInt(q.r) && q.r <= 10 && q.r >= 3 ? q.r : 6, a:120, n:8, op:0, ch:null }; return { W:8, H:6, s:[1, 0, 0, 0], ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey){ const g = S.live.g; if(g && g.ph === "go" && g.a < 360 && !(S.run && S.run.sg)){ g.ph = "r"; g.a = 0; } return S.live; } S.live = Object.assign({ key:qKey }, inU(unT(), firstLive)); return S.live; }
  function liveSt(L){ return inU(unT(), () => liveS0(L)); }
  const TMC = { p:"#6d28d9", t:"#0f766e" };
  function liveS0(L){
    const t = S.set.tab; if(t === 1) return pzSt(L.D, L.n, L.d, { b:2, s:L.d >= 14 && L.n < 7 ? 2 : 1 });
    if(t === 2 && L.md === "t"){ const A = PI * L.r * L.r; return Object.assign(swS(L.r, L.a, { rl:cm(L.r), av:1, tot:"≈ " + e2(A), ct:L.a ? DG(L.a) : null, cb:L.a ? "≈ " + e2(A * L.a / 360) : null, hd:1 }), { ex:[-10, -10, 10, 10] }); }
    if(t === 2){ const g = L.g, d = g.ph === "d", s = swS(g.r, d ? g.go : g.a, { tot:g.all, th:d ? DG(R1(g.go)) : null, ct:d ? DG(R1(g.go)) : null, cb:d ? g.say : null, hd:g.ph !== "d" && reduceMotion ? 1 : 0 }); if(d) s.dv = ["p", "t"].filter(k => g.res[k] != null).map(k => [[0, 0], onA([0, 0], g.r, g.res[k]), TMC[k], 1]); return s; }
    if(t === 3){ const l = arcL(L.r, L.a); return unS(L.r, L.a, L.n, L.op, { lw:"≈ " + arT(l, L.r) + "\u00a0cm", rw:cm(L.r), ht:cm(L.r), wd:"½ × " + arT(l, L.r), wl:"≈ 10.55 cm" }); }
    const { W, H, s } = L, C = [[W / 2, H, W / 2, 0], [W, H / 2, H / 2, -90], [W / 2, 0, W / 2, 180], [0, H / 2, H / 2, 90]]; return SE([{ k:"B", P:rcP(0, 0, W, H), f:"a" }].concat(C.map((z, i) => s[i] ? { k:"s" + i, s:[z[0], z[1], z[2], z[3] + (s[i] < 0 ? 180 : 0), z[3] + (s[i] < 0 ? 360 : 180)], f:s[i] < 0 ? "x" : "b" } : null).filter(z => z)), [-3, -3, 11, 11], { wl:cm(10), lr:.3, mt:.6, mb:.6, ln:[{ k:"w", p:[0, H * .5], q:[W, H * .5], w:cm(W), sw:.14, dash:1, n:[0, -1], at:[.3, .7, .2, .8] }, { k:"h", p:[W * .5, 0], q:[W * .5, H], w:cm(H), sw:.14, dash:1, n:[1, 0], at:[.25, .75, .15, .85] }] });
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; return t === 1 ? `One big pizza, and some small ones. ${sQ("Which is more pizza?")}` : t === 2 ? L.md === "t" ? `Turn the sprinkler, or change how far it reaches. ${sQ("What happens to the area?")}` : `${inU("m", () => L.g.know)} ${sQ(`Stop it when it has watered ${L.g.say}.`)}` : t === 3 ? `Cut a slice up, and open it out. ${sQ("How wide is the row, and how high?")}` : `Start with a rectangle, and change its sides. ${sQ("What happens to the area?")}`; }
  const seg2 = (act, opts, cur, cls, dis) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}"${dis ? " disabled" : ""}>${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  function liveCard(){ return inU(unT(), liveC0); }
  const SDN = ["Top", "Right", "Bottom", "Left"], SDW = { "0":"flat", "1":"out", "-1":"in" };
  function liveC0(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const b = L.D * L.D / 4, s = L.n * L.d * L.d / 4; h = `${stepr("D", "Big one", cm(L.D), L.D <= 16, L.D >= 40)}${stepr("d", "Small ones", cm(L.d), L.d <= 8, L.d >= 20)}${stepr("n", "How many", N(L.n), L.n <= 1, L.n >= 9)}${vsay(`Big: ${EL(`${WH(L.D / 2, L.D / 2)} = <b>${N(b)}</b>`)}<br>Small: ${EL(`${N(L.n)} × ${WH(L.d / 2, L.d / 2)} = <b>${N(s)}</b>`)}`)}${vsay(near(b, s) ? "They are the same amount." : b > s ? "The big one is more." : L.n === 1 ? "The small one is more." : "The small ones are more.", "good")}`; }
    else if(t === 2 && L.md === "t"){ const A = PI * L.r * L.r; h = `${seg2("md", [["t", "Turn it"], ["g", "Game"]], L.md)}${stepr("a", "Turn", DG(L.a), L.a <= 0, L.a >= 360)}${stepr("r", "Reach", cm(L.r), L.r <= 4, L.r >= 10)}${vsay(`${EL(`${THf(L.a)} × ${PRR(L.r)}`)}<br>${L.a ? "≈" : "="} <b>${e2(A * L.a / 360)}</b>`, "good")}`; }
    else if(t === 2){
      const g = L.g, w = g.tn, o = w === "p" ? "t" : "p"; h = `${seg2("md", [["t", "Turn it"], ["g", "Game"]], L.md)}<div class="scr"><span class="tP">Purple <b>${SC.p}</b></span><span class="tT">Teal <b>${SC.t}</b></span></div>`;
      if(g.ph !== "d"){ h += `<div class="lab4 t${w.toUpperCase()}">${g.res[o] == null ? `${NMT[w]} goes first.` : `${NMT[o]} has stopped it. Now ${NMT[w]}, for the same area.`}</div>`; h += g.ph === "go" ? `<div class="ovBtns">${gchip("gs", "Stop!", 1)}</div>` : reduceMotion ? `${TIPB("Drag the arm to where you think it is.")}<div class="ovBtns">${gchip("gs", "Stop here", 1, !g.a)}</div>` : `${TIPB(`Stop it when ${g.say} is wet.`)}<div class="ovBtns">${gchip("gg", "Start", 1)}</div>`; return h; }
      const e = k => Math.abs(g.res[k] - g.go) / 360 * g.A, ep = e("p"), et = e("t"), same = Math.abs(Math.abs(g.res.p - g.go) - Math.abs(g.res.t - g.go)) < .5; h += `${vsay(`Purple stopped at ${DG(Math.round(g.res.p))}.<br>Teal stopped at ${DG(Math.round(g.res.t))}.<br>It takes ${isInt(R1(g.go)) ? "" : "about "}<b>${DG(R1(g.go))}</b>.`)}${vsay(same ? "Both teams get a point." : `${ep < et ? "Purple" : "Teal"} was closer.`, "good")}<div class="ovBtns">${gchip("ng", "Next one", 1)}${SC.p + SC.t ? gchip("z0", "Start the score again", 0) : ""}</div>`; return h;
    }
    else if(t === 3){ const l = arcL(L.r, L.a), A = secA(L.r, L.a); h = `${stepr("r", "Radius", cm(L.r), L.r <= 3, L.r >= 10)}${stepr("a", "Angle", DG(L.a), L.a <= 30, L.a >= 360)}<div class="lab4">Slices</div>${seg2("sn", [["4", "4"], ["8", "8"], ["16", "16"], ["32", "32"], ["64", "64"]], String(L.n), "sgB sm3")}<div class="ovBtns">${gchip("op", L.op ? "Put it back" : "Open it out", 1)}</div>${vsay(`${EL(`½ × ${arT(l, L.r)} × ${N(L.r)}`)}<br>≈ <b>${e2(A)}</b>`, "good")}`; }
    else { const Z = bA(L); h = `${stepr("W", "Wide", cm(L.W), L.W <= 2, L.W >= 8)}${stepr("H", "High", cm(L.H), L.H <= 2, L.H >= 8)}<div class="prG">${SDN.map((w, i) => `<button type="button" class="ovChip${L.s[i] ? " on" : ""}" data-act="sd" data-v="${i}">${w}: ${SDW[L.s[i]]}</button>`).join("")}</div>${vsay(Z.k ? `${EL(`${N(Z.re)} ${Z.cu < 0 ? "−" : "+"} ${N1(Math.abs(Z.cu))}`)}<br>≈ <b>${e2(Z.A)}</b>` : `${EL(`${WH(L.W, L.H)} = `)}<b>${cm2(Z.A)}</b>`, "good")}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const CH = {
    1:[() => ({ h:"Make them <b>exactly the same</b>, with 4 small ones.", chk:L => L.n === 4 && L.D === 2 * L.d }), () => ({ h:"Make them <b>exactly the same</b>, with 9 small ones.", chk:L => L.n === 9 && L.D === 3 * L.d }), () => ({ h:"Make <b>3</b> small ones that are more than the big one.", chk:L => L.n === 3 && 3 * L.d * L.d > L.D * L.D }), () => ({ h:"Make <b>5</b> small ones that are less than the big one.", chk:L => L.n === 5 && 5 * L.d * L.d < L.D * L.D })],
    2:[() => ({ h:"Reach <b>10 m</b>, and water as much as a full circle with a reach of <b>5 m</b>.", chk:L => L.md === "t" && L.r === 10 && L.a === 90 }), () => ({ h:"Reach <b>6 m</b>, and water as much as a full circle with a reach of <b>3 m</b>.", chk:L => L.md === "t" && L.r === 6 && L.a === 90 }), () => ({ h:"Water <b>half</b> of the circle.", chk:L => L.md === "t" && L.a === 180 }), () => ({ h:"Water between <b>50 and 52 m²</b>.", chk:L => { const v = secA(L.r, L.a); return L.md === "t" && v >= 50 && v <= 52; } }), () => ({ h:"Water <b>more than 100 m²</b>, and turn <b>less than half way</b>.", chk:L => L.md === "t" && secA(L.r, L.a) > 100 && L.a < 180 })],
    3:[() => ({ h:"Open out a <b>whole circle</b>. How many times as wide as it is high is the row?", chk:L => L.a === 360 && L.op === 1 }), () => ({ h:"Make a row that is <b>wider</b> than it is high.", chk:L => L.op === 1 && L.a * SXR / 2 > 1 }), () => ({ h:"Make the area between <b>50 and 53 cm²</b>.", chk:L => { const v = secA(L.r, L.a); return v >= 50 && v <= 53; } }), () => ({ h:"Open out a <b>half circle</b> in 32 slices or more.", chk:L => L.a === 180 && L.n >= 32 && L.op === 1 })],
    4:[() => ({ h:"Use <b>two</b> curves, and keep the area the <b>same as the rectangle</b>.", chk:L => L.s.filter(v => v).length >= 2 && near(bA(L).k + 1, 1) }), () => ({ h:"Make a running track: a rectangle with <b>two round ends</b>.", chk:L => { const [a, b, c, d] = L.s; return a === 1 && c === 1 && !b && !d || b === 1 && d === 1 && !a && !c; } }), () => ({ h:"Make a shape with <b>no straight sides</b>.", chk:L => L.s.every(v => v) }), () => ({ h:"Make the area more than <b>100\u00a0cm²</b>.", chk:L => bA(L).A > 100 }), () => ({ h:"Cut away more than <b>half</b> of the rectangle.", chk:L => bA(L).A < bA(L).re / 2 })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    const s = ST[S.step]; if(s && s.hand && !isS(S.step, "live")){ if(act === "arm" && S.votes[s.id] == null){ const F = FD(s.id), was = F.a; F.a = clamp(F.a + +v * s.hand.st, 0, 360); F.msg = ""; if(F.a !== was && F.a === s.hand.goal){ vote("done"); return; } moved(); draw(); } return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive();
    if(act === "gs" && L.md === "g" && L.g.ph !== "d"){ const g = L.g, o = g.tn === "p" ? "t" : "p"; if(g.ph !== "go" && !reduceMotion) return; S.run = null; g.res[g.tn] = g.a; if(g.res[o] == null){ g.tn = o; g.ph = "r"; g.a = 0; } else { g.ph = "d"; const e = k => Math.abs(g.res[k] - g.go); if(Math.abs(e("p") - e("t")) < .5){ SC.p++; SC.t++; } else SC[e("p") < e("t") ? "p" : "t"]++; } moved(); draw(); return; }
    if(S.run && S.run.sg) return; if(act === "gg" && L.md === "g" && L.g.ph === "r" && !reduceMotion){ L.g.ph = "go"; L.g.a = 0; S.lm = null; S.run = { sg:true }; moved(); draw(); wake(); return; }
    const A = liveSt(L); REST.clear(); S.lm = null; let ms = 450; const st = (k, lo, hi, d) => { L[k] = clamp(L[k] + +v * d, lo, hi); };
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "D") st("D", 16, 40, 2); else if(act === "d") st("d", 8, 20, 2); else if(act === "n") st("n", 1, 9, 1); }
    else if(t === 2){ if(act === "md" && v !== L.md){ L.md = v; if(v === "g" && (L.g.ph === "d" || L.g.ph === "go")) newGame(L); ms = 1; } else if(act === "a") st("a", 0, 360, 5); else if(act === "r") st("r", 4, 10, 1); else if(act === "ng") { newGame(L); ms = 1; } else if(act === "z0") SC.p = SC.t = 0; }
    else if(t === 3){ if(act === "r") st("r", 3, 10, 1); else if(act === "a") st("a", 30, 360, 30); else if(act === "sn"){ L.n = +v; ms = 600; } else if(act === "op"){ L.op = L.op ? 0 : 1; ms = 1500; } }
    else { if(act === "W") st("W", 2, 8, 2); else if(act === "H") st("H", 2, 8, 2); else if(act === "sd"){ const i = +v, nx = { "0":1, "1":-1, "-1":0 }[L.s[i]]; L.s[i] = nx; if(nx < 0 && !okB(L)){ const j = (i + 1) % 4, k = (i + 3) % 4, o = (i + 2) % 4; [j, k, o].forEach(z => { if(!okB(L) && L.s[z] < 0) L.s[z] = 0; }); if(!okB(L)) L.s[i] = 0; } ms = 700; } if(act === "W" || act === "H") fixB(L); }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null;
    /* something done by hand: from the picture just before it to the finished one */
    if(s.hand){ delete S.votes[id]; st = Object.assign({}, f0(s.st0), { hd:[] }); S.votes[id] = v; if(s.hand.goal != null) FD(id).a = s.hand.goal; hintKey = ""; }
    else if(first && s.st0) st = Object.assign({}, f0(s.st0));
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){
    if(S.run && S.run.sg){ const L = needLive(), g = L.g; if(!g || g.ph !== "go" || L.md !== "g") return false; g.a = Math.min(360, g.a + dt * 360 / 7000); REST.clear(); return g.a < 360; }
    if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt);
  };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); const h = !!(ST[S.step] && ST[S.step].hand); if($("app").classList.contains("handS") !== h){ $("app").classList.toggle("handS", h); if(Math.abs($("boardWrap").clientHeight - G.H) > 1) requestAnimationFrame(() => draw()); } }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN: a slice from its radius and angle, or a door with a round top
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BANK(){ return BANK; },
      get BT(){ return BT; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CI(){ return CI; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get CUC(){ return CUC; },
      get CUL(){ return CUL; },
      get CUN(){ return CUN; },
      get DEFQ(){ return DEFQ; },
      get DEG5(){ return DEG5; },
      get DG(){ return DG; },
      get DLN(){ return DLN; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EL(){ return EL; },
      get EPS(){ return EPS; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get FD(){ return FD; },
      get FD9(){ return FD9; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FS(){ return FS; },
      get FW(){ return FW; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HB(){ return HB; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HTC(){ return HTC; },
      get HVC(){ return HVC; },
      get IDX(){ return IDX; },
      get J2F(){ return J2F; },
      get J2N(){ return J2N; },
      get KEY(){ return KEY; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LS(){ return LS; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MIX(){ return MIX; },
      get MKQ(){ return MKQ; },
      get MN(){ return MN; },
      get MSGB(){ return MSGB; },
      get N(){ return N; },
      get N1(){ return N1; },
      get N2c(){ return N2c; },
      get NB(){ return NB; },
      get NLH(){ return NLH; },
      get NLN(){ return NLN; },
      get NMT(){ return NMT; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PC_(){ return PC_; },
      get PI(){ return PI; },
      get PLC(){ return PLC; },
      get PN(){ return PN; },
      get PRR(){ return PRR; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get QD(){ return QD; },
      get R1(){ return R1; },
      get R2(){ return R2; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RL(){ return RL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SDN(){ return SDN; },
      get SDW(){ return SDW; },
      get SE(){ return SE; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SXR(){ return SXR; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get THf(){ return THf; },
      get TIP(){ return TIP; },
      get TIPB(){ return TIPB; },
      get TMC(){ return TMC; },
      get TW(){ return TW; },
      get UL_(){ return UL_; },
      get UN(){ return UN; },
      get UW(){ return UW; },
      get VF(){ return VF; },
      get WH(){ return WH; },
      get WL(){ return WL; },
      get WR(){ return WR; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get a1(){ return a1; },
      get a12(){ return a12; },
      get a2(){ return a2; },
      get a2_(){ return a2_; },
      get aP(){ return aP; },
      get absR(){ return absR; },
      get alP(){ return alP; },
      get amH(){ return amH; },
      get amL(){ return amL; },
      get amLT(){ return amLT; },
      get amT(){ return amT; },
      get amX(){ return amX; },
      get amXL(){ return amXL; },
      get amtF(){ return amtF; },
      get amtS(){ return amtS; },
      get an(){ return an; },
      get angB(){ return angB; },
      get apP(){ return apP; },
      get arT(){ return arT; },
      get arcL(){ return arcL; },
      get arcQ(){ return arcQ; },
      get areaP(){ return areaP; },
      get armA(){ return armA; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askV(){ return askV; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axS(){ return axS; },
      get bA(){ return bA; },
      get barP(){ return barP; },
      get bbP(){ return bbP; },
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
      get cN(){ return cN; },
      get callS(){ return callS; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get candP(){ return candP; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cellN(){ return cellN; },
      get cellR(){ return cellR; },
      get chOK(){ return chOK; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get clamp(){ return clamp; },
      get clearP(){ return clearP; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get coL(){ return coL; },
      get coS(){ return coS; },
      get crs(){ return crs; },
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
      get dnlF(){ return dnlF; },
      get dnlS(){ return dnlS; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dsP(){ return dsP; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get e2(){ return e2; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eq2(){ return eq2; },
      get eqN(){ return eqN; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get exSum(){ return exSum; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fixB(){ return fixB; },
      get fmP(){ return fmP; },
      get fnL(){ return fnL; },
      get frA(){ return frA; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get freeC(){ return freeC; },
      get from(){ return from; },
      get ftP(){ return ftP; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gcd9(){ return gcd9; },
      get gchip(){ return gchip; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get gvL(){ return gvL; },
      get handA(){ return handA; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handNow(){ return handNow; },
      get handOver(){ return handOver; },
      get handT(){ return handT; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hfQ(){ return hfQ; },
      get hiP(){ return hiP; },
      get hitB(){ return hitB; },
      get holdA(){ return holdA; },
      get hsh(){ return hsh; },
      get htch(){ return htch; },
      get hyp(){ return hyp; },
      get idAt(){ return idAt; },
      get inM(){ return inM; },
      get inP(){ return inP; },
      get inS(){ return inS; },
      get inU(){ return inU; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get itv(){ return itv; },
      get jcp(){ return jcp; },
      get jmpS(){ return jmpS; },
      get kiL(){ return kiL; },
      get kiN(){ return kiN; },
      get kiP(){ return kiP; },
      get kiS(){ return kiS; },
      get labS(){ return labS; },
      get labsS(){ return labsS; },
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
      get lineS(){ return lineS; },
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
      get lnU(){ return lnU; },
      get lvl(){ return lvl; },
      get lw(){ return lw; },
      get mT(){ return mT; },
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
      get mvP(){ return mvP; },
      get mxH(){ return mxH; },
      get namL(){ return namL; },
      get nd(){ return nd; },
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
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nrS(){ return nrS; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get okB(){ return okB; },
      get okQ(){ return okQ; },
      get onA(){ return onA; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onE(){ return onE; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get optsL(){ return optsL; },
      get outN(){ return outN; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pE(){ return pE; },
      get pH(){ return pH; },
      get pN(){ return pN; },
      get pT(){ return pT; },
      get pX(){ return pX; },
      get parB(){ return parB; },
      get parS(){ return parS; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get piA(){ return piA; },
      get piEx(){ return piEx; },
      get piEx2(){ return piEx2; },
      get piT(){ return piT; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get planP(){ return planP; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get ptL(){ return ptL; },
      get putL(){ return putL; },
      get pzAt(){ return pzAt; },
      get pzSt(){ return pzSt; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get raS(){ return raS; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcP(){ return rcP; },
      get rcT(){ return rcT; },
      get readAmt(){ return readAmt; },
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
      get rowW(){ return rowW; },
      get rtP(){ return rtP; },
      get rulS(){ return rulS; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get sameU(){ return sameU; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seL(){ return seL; },
      get seP(){ return seP; },
      get seS(){ return seS; },
      get seT(){ return seT; },
      get secA(){ return secA; },
      get secP(){ return secP; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setA(){ return setA; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shS(){ return shS; },
      get shT(){ return shT; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideP(){ return sideP; },
      get sideS(){ return sideS; },
      get signed(){ return signed; },
      get slP(){ return slP; },
      get smP(){ return smP; },
      get snapC(){ return snapC; },
      get splitP(){ return splitP; },
      get spreadX(){ return spreadX; },
      get sqD(){ return sqD; },
      get sqP(){ return sqP; },
      get sqQ(){ return sqQ; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stepsJ1(){ return stepsJ1; },
      get stepsJ2(){ return stepsJ2; },
      get stepsJ3(){ return stepsJ3; },
      get stepsJ4(){ return stepsJ4; },
      get stepsJ5(){ return stepsJ5; },
      get stepsJ6(){ return stepsJ6; },
      get stepsPg(){ return stepsPg; },
      get stepsPz(){ return stepsPz; },
      get stepsRd(){ return stepsRd; },
      get stepsRs(){ return stepsRs; },
      get stepsSa(){ return stepsSa; },
      get stepsSe(){ return stepsSe; },
      get stepsSm(){ return stepsSm; },
      get stepsSw(){ return stepsSw; },
      get stepsU1(){ return stepsU1; },
      get stepsU2(){ return stepsU2; },
      get stepsU3(){ return stepsU3; },
      get stepsU4(){ return stepsU4; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get swS(){ return swS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get thS(){ return thS; },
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
      get uW(){ return uW; },
      get unS(){ return unS; },
      get unT(){ return unT; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get up1(){ return up1; },
      get upr(){ return upr; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wdN(){ return wdN; },
      get whE(){ return whE; },
      get wholeS(){ return wholeS; },
      get wiK(){ return wiK; },
      get wiL(){ return wiL; },
      get wiS(){ return wiS; },
      get wrongs(){ return wrongs; },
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
   SHAPES MADE OF SHAPES, AND PARTS OF CIRCLES, for a card and for paper.
   Lengths are in cm (or m), y up, angles in degrees, anticlockwise from
   the right. The scale is true.
     CMP(o)       the picture. o.it, drawn in order: { P:[corners] or s:[cx, cy, r, a0, a1] (a sector; 0 to 360 is a whole circle), ri (a piece of a ring), f its colour: a green, b purple, c yellow, d blue, x taken away, w white, n none · t words in it, tp where · dash }
                  ln:[{ p, q, w words, c colour, sw how thick (0: not drawn), d dashed, n:[x, y] which way the words go (else the clearer side), dm:[x, y] a line with ends, that way out }] ·
                  ar:[{ c, r, a0, a1, w, col, sw, i the words inside }] a curved edge · an:[{ c, a0, a1, w, col }] an angle · ra:[[corner, d, n]] right angles · cl:[[p, q]] cuts · gr:[x0, y0, x1, y1] squares ·
                  W, H the most room (px) · rot the page turned (a list: one where every length has a clear place) · fs · S pixels for 1 cm · aria · more(M, S) lines on top
     Words find their own place, and the picture is cut to fit round them. data-bad: a length that has no clear place.
     CMP.last = { M, S, W, H }   where things went
   ===================================================================== */
const PIr = Math.PI, SXR_ = Math.PI / 180, onC = (c, r, a) => [c[0] + r * Math.cos(a * SXR_), c[1] + r * Math.sin(a * SXR_)], arcP = (c, r, a0, a1) => { const n = Math.max(1, Math.ceil(absI(a1 - a0) / 4)); return upTo(n + 1).map(i => onC(c, r, a0 + (a1 - a0) * i / n)); };
const secC = (s, ri) => { const [x, y, r, a, b] = s, c = [x, y], O = arcP(c, r, a, b), full = absI(b - a) >= 359.99; return ri ? O.concat(arcP(c, ri, b, a)) : full ? O.slice(0, -1) : [c].concat(O); };
const CMC = { a:["#bbf7d0", "#14532d"], b:["#ddd6fe", "#5b21b6"], c:["#fde68a", "#92400e"], d:["#bae6fd", "#075985"], x:["#fdf2f8", "#be185d"], w:["#fff", "#334155"], n:["none", "#334155"], e:["#fed7aa", "#c2410c"], g:["#dcfce7", "#14532d"] }, CMG = { a:"#fff", b:"#d9d9d9", c:"#f0f0f0", d:"#e6e6e6", x:"hatch", w:"#fff", n:"none", e:"#ececec", g:"#fff" };
let cmN = 0;
function CMP(o){
  o = o || {}; if(SHP.paper) o = Object.assign({ fs:20 }, o, { paper:true });
  if(Array.isArray(o.rot)){ let h = null, m = 1e9, last = null; for(const r of shuffle(o.rot)){ const s = CMP(Object.assign({}, o, { rot:r })); if(CMP.bad < m){ m = CMP.bad; h = s; last = CMP.last; } if(!m) break; } CMP.bad = m; CMP.last = last; return h; }
  const fs = o.fs || 17, rot = o.rot || 0, id = "cm" + (++cmN), W0 = o.W || 390, H0 = o.H || 250, g1 = v => (Math.round(v * 10) / 10).toString(), IT = (o.it || []).map(z => Object.assign({}, z, { Q:z.s ? secC(z.s, z.ri) : z.P })), ink = o.paper ? "#000" : "#334155";
  const mod = IT.flatMap(z => z.Q).concat((o.ln || []).flatMap(z => [z.p, z.q]), (o.cl || []).flat(), o.gr ? [[o.gr[0], o.gr[1]], [o.gr[2], o.gr[3]]] : [], o.inc || []).map(p => roQ(p, rot)), X = mod.map(p => p[0]), Y = mod.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y1 = Math.max(...Y), y0 = Math.min(...Y);
  const hitS = (s, b) => { let t0 = 0, t1 = 1; const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]]; for(const [p, q] of [[-d[0], s[0][0] - b[0]], [d[0], b[2] - s[0][0]], [-d[1], s[0][1] - b[1]], [d[1], b[3] - s[0][1]]]){ if(absI(p) < 1e-9){ if(q < 0) return false; } else { const r = q / p; if(p < 0){ if(r > t1) return false; if(r > t0) t0 = r; } else { if(r < t0) return false; if(r < t1) t1 = r; } } } return t1 > t0; };
  const draw = S => {
    const M = p => { const q = roQ(p, rot); return [(q[0] - x0) * S, (y1 - q[1]) * S]; }, seg = [], put = []; let B = [1e9, 1e9, -1e9, -1e9], g = "", bad = 0; const ext = (a, b) => { B = [Math.min(B[0], a[0]), Math.min(B[1], a[1]), Math.max(B[2], b[0]), Math.max(B[3], b[1])]; }, pt = p => ext(p, p);
    if(o.gr){ let d = ""; const [a, b, c, e] = o.gr; for(let i = a; i <= c; i++){ const p = M([i, b]), q = M([i, e]); d += `M${g1(p[0])} ${g1(p[1])}L${g1(q[0])} ${g1(q[1])}`; } for(let j = b; j <= e; j++){ const p = M([a, j]), q = M([c, j]); d += `M${g1(p[0])} ${g1(p[1])}L${g1(q[0])} ${g1(q[1])}`; } g += `<path d="${d}" stroke="${o.paper ? "#bbb" : "#cbd5e1"}" stroke-width="1.1" fill="none"/>`; pt(M([a, b])); pt(M([c, e])); }
    const pg = (Q, z) => { const c = CMC[z.f || "a"], f = o.paper ? CMG[z.f || "a"] : c[0], fl = z.f === "x" ? `url(#${id}h)` : f; return `<polygon points="${Q.map(M).map(p => p.map(g1).join(",")).join(" ")}" fill="${fl}" stroke="${o.paper ? "#000" : c[1]}" stroke-width="${z.sw || 2.2}" stroke-linejoin="round"${z.dash ? ` stroke-dasharray="7 5"` : ""}${o.gr && !o.paper && z.f !== "n" ? ` fill-opacity=".62"` : o.gr && o.paper ? ` fill-opacity=".001"` : ""}/>`; };
    IT.forEach(z => { g += pg(z.Q, z); const R = z.Q.map(M); R.forEach((p, i) => { pt(p); seg.push([p, R[(i + 1) % R.length]]); }); });
    if(o.slot) g += `<g id="${o.slot}"></g>`;
    const lnS = (a, b, c, w, d) => `<line x1="${g1(a[0])}" y1="${g1(a[1])}" x2="${g1(b[0])}" y2="${g1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="${d ? "butt" : "round"}"${d ? ` stroke-dasharray="${d}"` : ""}/>`;
    (o.cl || []).forEach(z => { const a = M(z[0]), b = M(z[1]); seg.push([a, b]); g += lnS(a, b, "#fff", 6) + lnS(a, b, o.paper ? "#000" : "#db2777", 3.4, "8 5"); });
    (o.ra || []).forEach(z => { const e = 11 / S, [c, d, n] = z, P = [[c[0] + d[0] * e, c[1] + d[1] * e], [c[0] + (d[0] + n[0]) * e, c[1] + (d[1] + n[1]) * e], [c[0] + n[0] * e, c[1] + n[1] * e]].map(M), A = P.concat([M(c)]); g += `<path d="M${P.map(p => p.map(g1).join(" ")).join("L")}" fill="none" stroke="${ink}" stroke-width="1.8"/>`; put.push([Math.min(...A.map(p => p[0])), Math.min(...A.map(p => p[1])), Math.max(...A.map(p => p[0])), Math.max(...A.map(p => p[1]))]); });
    const LB = []; (o.ln || []).forEach(z => { let a = M(z.p), b = M(z.q); const c = o.paper ? "#000" : z.c || "#0f172a", dir = v => { const q = roQ(v, rot); return [q[0], -q[1]]; };
      if(z.dm){ const n = dir(z.dm), k = z.off || 17, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [-(b[1] - a[1]) / l * 5, (b[0] - a[0]) / l * 5]; a = [a[0] + n[0] * k, a[1] + n[1] * k]; b = [b[0] + n[0] * k, b[1] + n[1] * k]; g += lnS(a, b, o.paper ? "#000" : z.c || "#64748b", 1.7) + [a, b].map(p => lnS([p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]], o.paper ? "#000" : z.c || "#64748b", 1.7)).join(""); seg.push([a, b]); pt(a); pt(b); LB.push({ t:z.w, a, b, n, c, one:true }); }
      else { if(z.sw !== 0 && (z.sw || z.d)){ g += lnS(a, b, c, z.sw || 2.6, z.d ? "7 5" : ""); seg.push([a, b]); } LB.push({ t:z.w, a, b, n:z.n ? dir(z.n) : null, c, one:!!z.n, k0:z.k0, pri:z.d ? 1 : 0 }); } });
    (o.ar || []).forEach(z => { const P = arcP(z.c, z.r, z.a0, z.a1).map(M), c = o.paper ? "#000" : z.col || "#c2410c"; if(z.sw !== 0) g += `<path d="M${P.map(p => p.map(g1).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="${z.sw || 4}" stroke-linecap="round"/>`; P.forEach(pt); if(z.w) LB.push({ t:z.w, arc:z, c }); });
    (o.an || []).forEach(z => { const h = absI(z.a1 - z.a0), R = (h < 35 ? 40 : 22) / S, c = o.paper ? "#000" : z.col || "#1d4ed8", rt = near(h, 90) && !z.w; if(rt) return; const P = arcP(z.c, R, z.a0, z.a1).map(M); g += `<path d="M${P.map(p => p.map(g1).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="2.4"/>`; P.forEach((p, i) => i && seg.push([P[i - 1], p])); if(z.w) LB.push({ t:z.w, ang:z, R:R * S, c, pri:-1 }); });
    const word = (t, p, c) => `<text x="${g1(p[0])}" y="${g1(p[1] + fs * .33)}" font-size="${fs}" text-anchor="middle" fill="${c}" class="mtx halo">${t}</text>`;
    const best = (t, C) => { const w = wLab(t, fs), h = fs * .74; let b = null; C.forEach(([p, k]) => { const q = [p[0] - w / 2 - 2, p[1] - h / 2 - 2, p[0] + w / 2 + 2, p[1] + h / 2 + 2]; let c = k; seg.forEach(s => { if(hitS(s, q)) c += 100; }); put.forEach(r => { if(q[0] < r[2] && q[2] > r[0] && q[1] < r[3] && q[3] > r[1]) c += 300; }); if(!b || c < b.c) b = { c, p, q }; }); if(!b) return; if(b.c >= 100) bad++; put.push(b.q); ext([b.q[0], b.q[1]], [b.q[2], b.q[3]]); return b.p; };
    LB.filter(z => z.t).sort((a, b) => (a.pri || 0) - (b.pri || 0)).forEach(z => { const w = wLab(z.t, fs), h = fs * .74, C = [];
      if(z.arc){ const a = z.arc, s = a.i ? -1 : 1; [.5, .4, .6, .3, .7, .2, .8].forEach((k, i) => [0, 6, 13].forEach(f => { const q = a.a0 + (a.a1 - a.a0) * k, p = M(onC(a.c, a.r, q)), e = roQ([Math.cos(q * SXR_) * s, Math.sin(q * SXR_) * s], rot), n = [e[0], -e[1]], d = absI(n[0]) * w / 2 + absI(n[1]) * h / 2 + 8 + f; C.push([[p[0] + n[0] * d, p[1] + n[1] * d], i * 3 + f]); })); }
      else if(z.ang){ const a = z.ang, m = [.5, .4, .6, .3, .7]; m.forEach((k, i) => [0, 8, 16, 26, 38, 52].forEach(f => { const q = a.a0 + (a.a1 - a.a0) * k, e = roQ([Math.cos(q * SXR_), Math.sin(q * SXR_)], rot), n = [e[0], -e[1]], d = z.R + absI(n[0]) * w / 2 + absI(n[1]) * h / 2 + 5 + f, c = M(a.c); C.push([[c[0] + n[0] * d, c[1] + n[1] * d], i * 4 + f]); })); }
      else { const l = Math.hypot(z.b[0] - z.a[0], z.b[1] - z.a[1]) || 1, n0 = z.n || [-(z.b[1] - z.a[1]) / l, (z.b[0] - z.a[0]) / l]; (z.one ? [1] : [1, -1]).forEach(s => [.5, .42, .58, .34, .66, .26, .74, .18, .82].forEach(k => [0, 5, 11, 18].forEach(f => { const n = [n0[0] * s, n0[1] * s], d = absI(n[0]) * w / 2 + absI(n[1]) * h / 2 + 7 + f; C.push([[z.a[0] + (z.b[0] - z.a[0]) * k + n[0] * d, z.a[1] + (z.b[1] - z.a[1]) * k + n[1] * d], absI(k - (z.k0 || .5)) * 20 + f + (s < 0 ? 2 : 0)]); }))); }
      const p = best(z.t, C); if(p) g += word(z.t, p, z.c); });
    IT.forEach(z => { if(!z.t) return; const c = o.paper ? "#000" : CMC[z.f || "a"][1], R = z.Q.map(M), w = wLab(z.t, fs); let p = z.tp ? M(z.tp) : null; if(!p){ const xs = R.map(q => q[0]), ys = R.map(q => q[1]), inR = q => { let r = false; for(let i = 0, j = R.length - 1; i < R.length; j = i++){ const a = R[i], b = R[j]; if((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }, C = []; const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; for(let i = 1; i < 12; i++) for(let j = 1; j < 12; j++){ const q = [Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * i / 12, Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * j / 12]; if(inR(q)) C.push([q, Math.hypot(q[0] - cx, q[1] - cy) * .3]); } p = best(z.t, C); } if(p) g += word(z.t, p, c); });
    if(o.more) g += o.more(M, S); return { g, B, bad, M };
  };
  let S = o.S || Math.min(W0 / Math.max(.01, x1 - x0), H0 / Math.max(.01, y1 - y0)), D = null; for(let k = 0; k < 7; k++){ D = draw(S); if(o.S) break; const w = D.B[2] - D.B[0] + 8, h = D.B[3] - D.B[1] + 8; if(w <= W0 + .5 && h <= H0 + .5) break; const e = [w - (x1 - x0) * S, h - (y1 - y0) * S]; S = Math.min((W0 - e[0]) / Math.max(.01, x1 - x0), (H0 - e[1]) / Math.max(.01, y1 - y0), S * .995); if(!(S > 1)) S = 1; }
  const B = D.B, W = B[2] - B[0] + 8, H = B[3] - B[1] + 8; CMP.bad = D.bad; CMP.last = { M:D.M, S, W, H, x:B[0] - 4, y:B[1] - 4 };
  const hx = IT.some(z => z.f === "x") ? `<defs><pattern id="${id}h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${o.paper ? "#fff" : "#fdf2f8"}"/><path d="M0 0V8" stroke="${o.paper ? "#000" : "#be185d"}" stroke-width="${o.paper ? 1.2 : 2.4}" opacity="${o.paper ? .7 : .4}"/></pattern></defs>` : "";
  return `<svg class="shS cmS${o.cls ? " " + o.cls : ""}" viewBox="${g1(B[0] - 4)} ${g1(B[1] - 4)} ${g1(W)} ${g1(H)}" data-w="${g1(W)}"${D.bad ? ` data-bad="${D.bad}"` : ""} style="--ar:${(W / H).toFixed(3)}" role="img" aria-label="${esc(o.aria || "A shape with its lengths")}">${hx}${D.g}</svg>`;
}
/* rounded to 1 decimal place, as it is written after ≈; the coefficient of π */
const R1_ = v => r6(Math.round((v + 1e-9) * 10) / 10), N1_ = v => R1_(v).toFixed(1).replace(/^(\d{5,})(?=\.)/, m => m.replace(/\B(?=(\d{3})+$)/g, "\u202f")), PIt = k => near(k, 1) ? "π" : `${nLen(k)}π`, U1 = (v, u) => `${nLen(v)}\u00a0${u}`, U2_ = (v, u) => `${nLen(v)}\u00a0${u}²`, AB2 = (v, u) => `about ${N1_(v)}\u00a0${u}²`, NWQ = s => `<span class="nw eqn">${s}</span>`;
/* a sum. A short one stays on one line; a long one may break in front of +, −, = or ≈, never inside a bracket */
const SQE = s => { if(plainT(s).length < 13) return NWQ(s); const L = [""]; let d = 0; s.split(" ").forEach(w => { if(!d && /^[+−=≈]$/.test(w) && L[L.length - 1]) L.push(w); else L[L.length - 1] += (L[L.length - 1] ? " " : "") + w; d += (w.match(/\(/g) || []).length - (w.match(/\)/g) || []).length; }); return L.map(NWQ).join(" <wbr>"); };
/* pieces joined with +: each one stays whole */
const plusQ = L => L.map((t, i) => NWQ((i ? "+ " : "") + t)).join(" <wbr>");
/* what a colour says on a screen, a letter or a shade says on paper */
const PW = (screen, paper) => SHP.paper ? paper : screen;
/* =====================================================================
   SECTORS AND JOINED SHAPES (sc) — what fraction of the circle is it?
   From How Much of the Circle? NESA MA4-ARE-C-01, dot points 6, 7 and 8.
   Sweet and Mild: halves, quarters and three quarters. Any angle from
   Medium. Answers in terms of π at Spicy only (Jeff, 30 Dec 2026).
   The calculator is there from Mild here: there is no other way to use π.
   ===================================================================== */
const HMT = { rs:1, rd:1, pz:1, pg:1, sw:2, sm:2, sa:2, se:2, u1:3, u2:3, u3:3, u4:3, j1:4, j2:4, j3:4, j4:4, j5:4, j6:4 };
const hmM = (k, z, o) => Object.assign({ eng:"hm", view:VIEW.hm, mq:Object.assign({ l:"sweet" }, HME.MKQ[k](z), { tab:HMT[k] }) }, o || {});
const hmA = (level, k, z, o) => hmM(k, z, Object.assign({ view:"How Much of the Circle? Another one", stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const othM = (k, x) => pick(HME.BANK[k].filter(z => JSON.stringify(z) !== JSON.stringify(x)));
const EARLY = it => { it.cal1 = true; return it; };
/* a + bπ, to 1 decimal place. A slip is a number, or [a, b] for a + bπ. 3.14 for π is a nudge when it changes the answer */
const piV = e => Array.isArray(e) ? e[0] + e[1] * PIr : e, RDF = (a, b, L, un, o) => { const x = a + b * PIr, A = R1_(x), z = R1_(a + b * 3.14), t = R1_(a + b * 22 / 7); return F(A, Object.assign({ dp:1, neg:true, unit:(un || "cm") + "²", al:"The area", slips:slipL(A, L.map(q => [R1_(piV(q[0])), q[1]]).filter(q => !near(q[0], A) && q[0] > 0)), nudges:[z, t].filter(v => !near(v, A)).map(v => ({ x:v, msg:"Nearly. Use the π key on the calculator, and round only at the end." })) }, o || {})); };
/* how many πs: typed 9, or 9π */
const PIF = (k, L, un, o) => F(k, Object.assign({ pi:true, neg:true, unit:`π\u00a0${un || "cm"}²`, al:"The area, in terms of π", slips:slipL(k, L.filter(q => q[0] > 0 && !near(q[0], k))), nudges:[{ x:R1_(k * PIr), msg:"Leave π in your answer. How many πs is it?" }, { x:r6(k * PIr), msg:"Leave π in your answer. How many πs is it?" }] }, o || {}));
const FRW = { 90:"a quarter", 180:"half", 270:"three quarters" }, FRS = { 90:"¼", 180:"½", 270:"¾" }, FRK = { 90:"0.25", 180:"0.5", 270:"0.75" }, WHR = "Round to 1 decimal place.", fr36 = a => { const g = gcdQ(a, 360); return `<span class="fr"><span class="fn">${a / g}</span><span class="fd">${360 / g}</span></span>`; }, th36 = a => `<span class="fr"><span class="fn">${a}</span><span class="fd">360</span></span>`;
/* a part of a circle on its own circle, or alone. o: w the words on the radius, an words for the angle, all the whole circle too */
function secPic(r, a, o){
  o = o || {}; const a0 = o.a0 || 0, O = [0, 0], e = onC(O, r, a0), it = (o.all ? [{ s:[0, 0, r, 0, 360], f:"w" }] : []).concat([{ s:[0, 0, r, a0, a0 + a], f:o.f || "a" }], o.it || []);
  return CMP(Object.assign({ it, ln:(o.w ? [{ p:O, q:e, w:o.w, sw:0 }] : []).concat(o.ln || []), an:o.an ? [{ c:O, a0, a1:a0 + a, w:o.an }] : [], ar:o.arc ? [{ c:O, r, a0, a1:a0 + a, w:o.arc }] : [], ra:near(a, 90) && !o.an ? [[O, onC(O, 1, a0), onC(O, 1, a0 + 90)]] : [], W:330, H:225 }, o.o || {}, { aria:o.aria }));
}

/* ---------- what fraction of the circle? ---------- */
function scFrac(level){
  const a = pick([90, 180, 270]), t = pick(level === "sweet" ? ["sp", "ck", "pz"] : ["ck", "ho"]), W = { 90:"A quarter", 180:"Half", 270:"Three quarters" }, q = t === "sp" ? `A sprinkler turns ${a}°, and then it goes back. What fraction of the whole circle does it water?` : t === "ck" ? `The minute hand of a clock moves for ${a / 6} minutes. What fraction of the clock face does it sweep over?` : t === "pz" ? `A pizza was cut into 4 equal slices. ${{ 90:"There is 1 slice", 180:"There are 2 slices", 270:"There are 3 slices" }[a]} left. What fraction of the pizza is that?` : "", a0 = t === "ck" ? 90 - a : pick([0, 90, 180, 270]);
  if(t === "ho") return scPart(level);
  return CH(hmA(level, "sw", othM("sw"), { cat:"sc-frac", key:"frac" + t, row:true, start:"fr", stop:"fr", land:"hf", sig:"fr" + t + a, q, pic:secPic(5, a, { a0, all:true, f:t === "pz" ? "c" : "a", o:{ H:190, W:220 }, aria:`A circle with ${FRW[a]} of it shaded` }), why:() => t === "sp" ? `All the way round is 360°, and ${a}° is ${FRW[a]} of that.` : t === "ck" ? `It takes 60 minutes to go all the way round, and ${a / 6} minutes is ${FRW[a]} of that.` : `Each slice is a quarter of the pizza, so that is ${FRW[a]}.` }), [[W[a]]].concat([90, 180, 270].filter(v => v !== a).map(v => [W[v], t === "sp" ? `That would be ${v}°.` : t === "ck" ? `That would be ${v / 6} minutes.` : `That would be ${v / 90} of the 4 slices.`])));
}
/* ---------- the whole circle is known ---------- */
function scWhole(level){
  const [A, a] = pick(HME.BANK.sw.concat([[40, 90], [64, 270], [72, 90], [52, 180], [24, 270]])), p = A * a / 360, left = a === 90 && half();
  if(left) return NUMQ(hmA(level, "sw", othM("sw"), { cat:"sc-part", key:"left", calc:false, start:"fr", land:"hf", sig:"lf" + A, q:`The top of a round cake is ${A}\u00a0cm². A quarter of the cake has been eaten. What is the area of the top that is left?`, pic:secPic(5, 270, { a0:90, f:"e", o:{ H:180, W:210 }, aria:"Three quarters of a round cake" }), why:() => `A quarter is ${SQE(`${A} ÷ 4 = ${p}`)}, so there is ${SQE(`${A} − ${p} = ${A - p}`)}\u00a0cm² left.` }), [AF2(A - p, [[p, "That is the piece that was eaten."], [A - 4, "A quarter isn’t 4. Share the area into 4 equal parts."], [A / 2, "That is half of it."]])]);
  return NUMQ(hmA(level, "sw", othM("sw", [A, a]), { cat:"sc-part", key:"whole", calc:false, start:"fr", land:"hf", sig:"wh" + A + a, q:`This whole circle has an area of ${A}\u00a0cm². What is the area of the green part?`, pic:secPic(5, a, { a0:pick([0, 90, 180, 270]), all:true, an:a === 90 ? null : `${a}°`, o:{ H:190, W:230 }, aria:`A circle. ${cap(FRW[a])} of it is green, with an angle of ${a}° in the middle` }), why:() => `${a}° is ${FRW[a]} of the way round, so the green part is ${FRW[a]} of ${A}: ${p}\u00a0cm².` }), [AF2(p, [[A - p, "That is the white part."], [A / 2, `${a}° isn’t half of the way round. That would be 180°.`], [A / 3, "All the way round is 360°. How many of these fit?"], [A / 4, "That is only a quarter of it."], [a === 270 ? A * 3 : A * 360 / a, "The green part is smaller than the whole circle."]])]);
}
const AF2 = (ans, L, un, o) => Fr_(ans, L, Object.assign({ unit:(un || "cm") + "²", al:"The area" }, o || {}));
/* ---------- squares on the radius ---------- */
function scRad(level){
  const r = pick([5, 4, 6, 10, 3, 8]), ask = half(.6); void level;
  if(ask) return CH(hmA(level, "rs", othM("rs", [r]), { cat:"sc-rad", key:"rads", sideBy:true, start:"on", stop:"tw", land:"pi", sig:"rs" + r, q:"The purple square is drawn on the radius of the circle. How many squares like it would cover the whole circle, if you could cut them up?", pic:CMP({ it:[{ s:[0, 0, r, 0, 360], f:"a" }, { P:[[0, 0], [r, 0], [r, r], [0, r]], f:"b" }], ln:[{ p:[0, 0], q:[r, 0], w:U1(r, "cm"), n:[0, -1], sw:0 }], W:230, H:190, aria:`A circle with a radius of ${r} cm, and a square drawn on the radius` }), why:() => "Four squares are too many, because their corners stick out. Two are too few. It takes 3 and a bit, and that number is π." }), [["3 and a bit"], ["Exactly 4", "Put one in each quarter. Their corners stick out of the circle."], ["2", "Two of them don’t cover it. Look at how much is left."]]);
  const w = r * 2; return CH(hmA(level, "rd", othM("rd", [w]), { cat:"sc-rad", key:"radq", sideBy:true, start:"wh", stop:"sq", land:"bx", sig:"rq" + r, q:`This circle is ${U1(w, "cm")} across. A circle is π squares, each one drawn on its radius. How big is each square?`, pic:CMP({ it:[{ s:[0, 0, r, 0, 360], f:"a" }], ln:[{ p:[-r, 0], q:[r, 0], w:U1(w, "cm"), sw:2.6, c:"#0f172a" }], W:220, H:180, aria:`A circle that is ${w} cm across` }), why:() => `The radius is half of the way across: ${U1(r, "cm")}. So each square is ${SQE(`${r} × ${r} = ${r * r}`)}\u00a0cm².` }), [[`${r * r}\u00a0cm²`], [`${w * w}\u00a0cm²`, `${U1(w, "cm")} goes all the way across. The square is on the radius.`], [`${w}\u00a0cm²`, r === 2 ? "Multiply the radius by itself." : "Multiply the radius by itself. Don’t double it."]]);
}
/* ---------- a half circle sits on a side ---------- */
const dorP = (W, H, o) => CMP(Object.assign({ it:[{ P:[[0, 0], [W, 0], [W, H], [0, H]], f:"a" }, { s:[W / 2, H, W / 2, 0, 180], f:"b" }], W:300, H:220 }, o || {}));
function scRadius(level){
  const W = pick([8, 6, 10, 12, 14, 4, 5, 9]), H = pick([3, 4, 5, 6].filter(h => h !== W / 2 && h !== W)); void level;
  return NUMQ(hmA(level, "j1", othM("j1"), { cat:"sc-rad", key:"radius", calc:false, start:"se", stop:"ra", land:"ra", sig:"ra" + W + H, q:"A half circle sits on top of this rectangle, and it goes right across. What is the radius of the half circle?", pic:dorP(W, H, { ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "cm"), n:[0, -1], sw:0 }, { p:[W, 0], q:[W, H], w:U1(H, "cm"), n:[1, 0], sw:0 }], aria:`A rectangle ${W} cm by ${H} cm with a half circle on top` }), why:() => `It is ${U1(W, "cm")} right across, and the radius goes from the middle to the edge: ${U1(W / 2, "cm")}.` }), [Fr_(W / 2, [[W, "That is how far it is right across the half circle."], [H, "That is the height of the rectangle."], [2 * W, "The radius is half of the way across, not double."], [W / 4, "Halve it only once: from the middle to the edge."]], { unit:"cm", al:"The radius" })]);
}
/* ---------- which sum? ---------- */
function scSum(level){
  const a = pick([90, 180, 270]), r = pick([4, 5, 6, 8, 3, 10]), f = FRS[a], dia = a === 180 && half(), S = (x, y) => SQE(`${f} × π × ${x} × ${y}`), d = 2 * r;
  const L = [[S(d, d), dia ? `${U1(d, "cm")} goes right across. Use the radius.` : "Use the radius, not how far it is right across."], [SQE(`${f} × 2 × π × ${r}`), "That is a part of the way round the circle. It is a length, not an area."], [SQE(`π × ${r} × ${r}`), `That is the whole circle. How much of it is here?`]].filter(q => !(r === 2)), P = shuffle(L).slice(0, 2);
  return CH(hmA(level, "sm", othM("sm"), { cat:"sc-sum", key:"sum", start:"wh", land:"ar", sig:"sm" + a + r + dia, q:`Which sum gives the area of this ${a === 180 ? "half circle" : a === 90 ? "quarter circle" : "part of a circle"}?`, pic:secPic(r, a, { a0:a === 180 ? 0 : pick([0, 90, 180, 270]), w:dia ? null : U1(r, "cm"), ln:dia ? [{ p:[-r, 0], q:[r, 0], w:U1(d, "cm"), dm:[0, -1], sw:0 }] : [], o:{ H:180, W:290 }, aria:`${cap(FRW[a])} of a circle${dia ? `, ${d} cm across` : ` with a radius of ${r} cm`}` }), why:() => `${dia ? `The radius is ${U1(r, "cm")}. ` : ""}The whole circle is ${SQE(`π × ${r} × ${r}`)}, and this is ${FRW[a]} of it.` }), [[S(r, r)]].concat(P));
}
function scDoorS(level){
  const [W, H] = pick([[6, 5], [8, 5], [10, 6], [4, 7], [12, 9], [6, 8], [10, 4]]), r = W / 2, rc = `${W} × ${H}`, L = shuffle([[SQE(`${rc} + π × ${r} × ${r}`), "The top is only half of a circle."], [SQE(`${rc} + ½ × π × ${W} × ${W}`), `${W} goes right across the half circle. Its radius is half of that.`], [`${NWQ(`(${rc})`)} <wbr>${NWQ(`× (½ × π × ${r} × ${r})`)}`, "The two pieces are joined, so their areas are added."]]).slice(0, 2);
  return CH(hmA(level, "j1", othM("j1", [W, H]), { cat:"sc-sum", key:"doors", start:"se", land:"to", sig:"ds" + W + H, sideBy:true, q:"A window has a round top. Which sum gives its area?", pic:dorP(W, H, { ln:[{ p:[0, 0], q:[W, 0], w:U1(W, "cm"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, H], w:U1(H, "cm"), n:[-1, 0], sw:0 }], W:230, H:215, aria:`A rectangle ${W} cm by ${H} cm with a half circle on top` }), why:() => `It is a rectangle, ${SQE(rc)}, and half of a circle with a radius of ${U1(r, "cm")}.` }), [[SQE(`${rc} + ½ × π × ${r} × ${r}`)]].concat(L));
}
/* ---------- push the parts together ---------- */
function scFour(level){
  const r = pick([5, 3, 4, 6, 10]), q4 = half(), n = q4 ? 4 : 2, P = q4 ? "quarter" : "half", gap = r * .28, it = q4 ? [0, 1, 2, 3].map(i => { const c = [[gap, gap], [-gap, gap], [-gap, -gap], [gap, -gap]][i]; return { s:[c[0], c[1], r, i * 90, i * 90 + 90], f:CUKK[i] }; }) : [{ s:[0, gap, r, 0, 180], f:"a" }, { s:[0, -gap, r, 180, 360], f:"b" }];
  return CH(hmA(level, "j3", othM("j3"), { cat:"sc-join", key:"four" + q4, start:"mv", stop:"mv", land:"to", sig:"f4" + r + q4, q:`${cap(wordN(n))} ${P} circles each have a radius of ${U1(r, "cm")}. You push them together. What do they make?`, pic:CMP({ it, ln:[{ p:q4 ? [gap, gap] : [0, gap], q:q4 ? [gap + r, gap] : [r, gap], w:U1(r, "cm"), sw:0 }], W:230, H:200, aria:`${cap(wordN(n))} ${P} circles with a small gap between them` }), why:() => `${cap(wordN(n))} ${{ quarter:"quarters", half:"halves" }[P]} make one whole circle, and its radius is still ${U1(r, "cm")}. So you only need one sum: ${SQE(`π × ${r} × ${r}`)}.` }), [[`One circle with a radius of ${U1(r, "cm")}`], [`One circle with a radius of ${U1(n * r, "cm")}`, "Pushing them together doesn’t make them any longer."], [`${cap(wordN(n))} circles with a radius of ${U1(r, "cm")}`, `Each piece is only ${q4 ? "a quarter" : "half"} of a circle.`]]);
}
const CUKK = ["a", "b", "c", "d"];
/* ---------- open a slice out ---------- */
const SLB = [[12, 8], [10, 7], [16, 9], [14, 10], [18, 10], [8, 6], [20, 12], [6, 5], [24, 10]];
const slA = (e, r) => e / r * 180 / PIr;
function scRow(level){
  const [e, r] = pick(SLB), A = e * r / 2, an = slA(e, r); return FORMQ(hmA(level, "u1", othM("u1", [e, r]), { cat:"sc-row", key:"row", start:"cu", land:"sy", sideBy:true, sig:"ro" + e + r, q:"This slice is cut into thin pieces, and every second one is turned over. They make a rectangle, near enough. How wide is it, and what is its area?", pic:secPic(r, an, { a0:90 - an / 2, w:U1(r, "cm"), arc:U1(e, "cm"), o:{ H:225, W:270 }, aria:`A slice of a circle. Its curved edge is ${e} cm, and its straight edges are ${r} cm` }), why:() => `Half of the curved edge is along the bottom, and the other half is along the top: ${U1(e / 2, "cm")}. It is ${U1(r, "cm")} high, so ${SQE(`${e / 2} × ${r} = ${nLen(A)}`)}\u00a0cm².` }), [
    rowF("How wide it is", Fr_(e / 2, [[e, "Half of the curved edge is along the bottom. Where is the other half?"], [r, "That is how high it is."], [2 * e, "The curved edge is shared between the top and the bottom."]], { unit:"cm" })), rowF("Its area", AF2(A, [[e * r, "Only half of the curved edge is along the bottom."], [e + r, "Multiply the width and the height. Don’t add them."], [A / 2, "Halve the curved edge only once."]]))]);
}

/* ---------- a wall, a corner, a house ---------- */
function scPart(level){
  const [a, q0, z] = pick([[180, "A sprinkler stands against a long wall", "wall"], [90, "A sprinkler stands in the corner of a yard", "corner"], [270, "A sprinkler stands at the outside corner of a house", "house"]]), r = pick([5, 6, 8, 4, 10, 12, 9, 7]), k = a / 360 * r * r, w = 1.25 * r, it = z === "wall" ? [{ P:[[-w, -.16 * r], [w, -.16 * r], [w, 0], [-w, 0]], f:"w" }] : z === "corner" ? [{ P:[[-.16 * r, -.16 * r], [w, -.16 * r], [w, 0], [0, 0], [0, w], [-.16 * r, w]], f:"w" }] : [{ P:[[0, 0], [0, -.8 * r], [.95 * r, -.8 * r], [.95 * r, 0]], f:"w", t:"house" }], a0 = 0, cl = pick([2, 3]);
  return EARLY(NUMQ(hmA(level, "sm", othM("sm", [r, a]), { cat:"sc-part", key:"part" + z, calc:true, keys:`${FRK[a]}*π*${r}*${r}=`, start:"wh", land:"mv", sig:"pt" + z + r, q:`${q0}. It is ${cl}0\u00a0cm high, and it reaches ${U1(r, "m")}. How much ground can it water? ${WHR}`, pic:secPic(r, a, { a0, w:null, f:"d", it, ln:[{ p:[0, 0], q:onC([0, 0], r, z === "house" ? 135 : 45), w:U1(r, "m"), sw:2.4, d:true, c:"#075985" }], o:{ H:200, W:330 }, aria:`A sprinkler ${z === "wall" ? "against a wall. It waters half of a circle" : z === "corner" ? "in a corner. It waters a quarter of a circle" : "at the corner of a house. It waters three quarters of a circle"}, with a radius of ${r} m` }), why:() => `It waters ${FRW[a]} of a circle: ${SQE(`${FRS[a]} × π × ${r} × ${r} ≈ ${N1_(k * PIr)}`)}\u00a0m². You don’t need how high it is.` }), [RDF(0, k, [[[0, r * r], "That is the whole circle. What is in the way?"], [[0, a / 360 * 2 * r], "That is a part of the way round. It is a length, not an area."], [[0, k * 4], "Use how far it reaches: that is the radius. Don’t double it."], [[0, r * r / 4], "How much of the way round can it turn?"], [[0, r * r / 2], "How much of the way round can it turn?"], [[0, r * r * 3 / 4], "How much of the way round can it turn?"], [r * r * a / 360, "That is a part of the radius square. A circle is π of them."], [[0, 2 * r], "That is how far it is round the circle."]], "m")]));
}
/* ---------- from how far across ---------- */
function scDia(level){
  const [d, u, nm, x, xs] = pick([[90, "cm", "A rug is half of a circle", 2, "cm thick"], [80, "cm", "A window is half of a circle", 4, "mm thick"], [3, "m", "A garden bed is half of a circle", 40, "cm deep"], [5, "m", "A stage is half of a circle", 60, "cm high"], [70, "cm", "A shelf is half of a circle", 3, "cm thick"], [24, "cm", "A paper fan opens out to half of a circle", 1, "mm thick"]]), r = d / 2, k = r * r / 2;
  return EARLY(NUMQ(hmA(level, "sm", othM("sm"), { cat:"sc-part", key:"dia", calc:true, keys:`0.5*π*${r}*${r}=`, start:"wh", land:"ar", sig:"di" + d, q:`${nm}. It is ${U1(d, u)} right across the straight side, and it is ${x}\u00a0${xs}. What is its area? ${WHR}`, pic:secPic(r, 180, { ln:[{ p:[-r, 0], q:[r, 0], w:U1(d, u), dm:[0, -1], sw:0 }], o:{ H:180, W:330 }, aria:`Half of a circle, ${d} ${u} across its straight side` }), why:() => `The radius is half of ${d}, so ${U1(r, u)}. Then ${SQE(`½ × π × ${nLen(r)} × ${nLen(r)} ≈ ${N1_(k * PIr)}`)}\u00a0${u}².` }), [RDF(0, k, [[[0, d * d / 2], `${U1(d, u)} goes right across. The radius is half of that.`], [[0, r * r], "That is the whole circle."], [[0, r], "That is half of the way round a circle. It is a length, not an area."], [[0, d], "That is how far it is round the whole circle."], [[0, k / 2], "Halve the way across once to find the radius, and halve the circle once."]], u)]));
}
/* ---------- back to the angle ---------- */
function scAngW(level){
  const [A, a] = pick([[80, 270], [48, 90], [60, 180], [100, 90], [36, 270], [120, 270], [90, 180], [200, 90], [64, 270]]), p = A * a / 360; void level;
  return NUMQ(hmA(level, "sw", othM("sw"), { cat:"sc-back", key:"angw", calc:false, start:"fr", stop:"ar", land:"hf", sig:"aw" + A + a, q:`A sprinkler waters ${A}\u00a0m² when it goes all the way round. Today it waters only ${p}\u00a0m². How far did it turn, in degrees?`, why:() => `${p} is ${FRW[a]} of ${A}, so it turned ${FRW[a]} of the way round: ${a}°.` }), [Fr_(a, [[A - p, "That is the area that stayed dry, in m²."], [360 - a, "That is the part that it didn’t turn through."], [p, "That is the area, in m². What fraction of the circle is it?"], [360 * p, "What fraction of the whole area is it? Take the same fraction of 360°."]], { unit:"°", al:"How far it turned" })]);
}
/* ---------- a slice of pizza ---------- */
function scSlice(level){
  const [e, r] = pick([[14, 13], [18, 15], [12, 13], [20, 16], [10, 11], [16, 14], [22, 15]]), A = e * r / 2, an = slA(e, r), t = pick([1, 2]); void level;
  return NUMQ(hmA(level, "u2", othM("u2", [e, r]), { cat:"sc-row", key:"slice", calc:false, start:"gs", land:"sy", sig:"sl" + e + r, q:`The crust of this slice of pizza is ${U1(e, "cm")} long, and each cut is ${U1(r, "cm")}. The pizza is ${U1(t, "cm")} thick. What is the area of the slice?`, pic:secPic(r, an, { a0:90 - an / 2, f:"c", w:U1(r, "cm"), arc:U1(e, "cm"), o:{ H:200, W:300 }, aria:`A slice of pizza. Its crust is ${e} cm and its cuts are ${r} cm` }), why:() => `Open it out: it is as wide as half of the crust, and as high as a cut. ${SQE(`½ × ${e} × ${r} = ${nLen(A)}`)}\u00a0cm². You don’t need the angle, or how thick it is.` }), [AF2(A, [[e * r, "Only half of the crust is along the bottom of the row."], [e * r * t, "That would be a block. The area doesn’t need how thick it is."], [e + 2 * r, "That is how far it is round the slice."], [e + r, "Multiply half of the crust by a cut."]])]);
}
function scTri(level){
  const [e, r] = pick(SLB), an = slA(e, r); return CH(hmA(level, "u2", othM("u2"), { cat:"sc-row", key:"tri", start:"wi", land:"sy", sig:"tr" + e + r, q:`A slice of a circle has a curved edge of ${U1(e, "cm")}, and straight edges of ${U1(r, "cm")}. A triangle has a base of ${U1(e, "cm")}, and it is ${U1(r, "cm")} high. Which one has more area?`, pic:`<div class="pairP">${secPic(r, an, { a0:90 - an / 2, w:U1(r, "cm"), arc:U1(e, "cm"), o:{ H:165, W:200 }, aria:"The slice" })}${CMP({ it:[{ P:[[0, 0], [e, 0], [e / 2, r]], f:"b" }], ln:[{ p:[0, 0], q:[e, 0], w:U1(e, "cm"), n:[0, -1], sw:0 }, { p:[e / 2, 0], q:[e / 2, r], w:U1(r, "cm"), sw:2.2, d:true, c:"#c2410c" }], W:200, H:165, aria:"The triangle" })}</div>`, why:() => `Both are ${SQE(`½ × ${e} × ${r} = ${nLen(e * r / 2)}`)}\u00a0cm². A slice is a triangle with a curved base.` }), [["They are the same"], ["The slice, because its edge bulges out", "Open the slice out. How wide is the row, and how high?"], ["The triangle, because it has a straight base", "Pull the curved edge straight. How long is it?"]]);
}
/* ---------- a door with a round top ---------- */
function scDoor(level){
  const [W, H, u, nm] = pick([[80, 160, "cm", "A door"], [6, 5, "m", "The mouth of a tunnel"], [90, 180, "cm", "A door"], [4, 3, "m", "An archway"], [10, 12, "cm", "A photo frame"], [60, 80, "cm", "A window"], [5, 4, "m", "The front of a tent"]]), r = W / 2, k = r * r / 2, rc = W * H;
  return EARLY(NUMQ(hmA(level, "j1", othM("j1"), { cat:"sc-join", key:"door", calc:true, keys:`${W}*${H}+0.5*π*${r}*${r}=`, start:"se", stop:"hc", land:"to", sig:"do" + W + H, q:`${nm} is a rectangle with half of a circle on top. What is its area? ${WHR}`, pic:dorP(W, H, { ln:[{ p:[0, 0], q:[W, 0], w:U1(W, u), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, H], w:U1(H, u), n:[-1, 0], sw:0 }, { p:[W, 0], q:[W, H + r], w:U1(r6(H + r), u), dm:[1, 0], sw:0 }], H:225, aria:`A rectangle ${W} ${u} by ${H} ${u} with a half circle on top. It is ${r6(H + r)} ${u} high altogether` }), why:() => `The rectangle is ${SQE(`${W} × ${H} = ${nLen(rc)}`)}. The radius is ${U1(r, u)}, so the top is ${SQE(`½ × π × ${nLen(r)} × ${nLen(r)}`)}. Together they are about ${N1_(rc + k * PIr)}\u00a0${u}².` }), [RDF(rc, k, [[[rc, 2 * k], "The top is only half of a circle."], [[rc, 4 * k], `${U1(W, u)} goes right across the half circle. Its radius is half of that.`], [[rc, 8 * k], "The top is half of a circle, and its radius is half of the way across."], [[W * (H + r), k], `${U1(r6(H + r), u)} is all the way to the top. How high is the rectangle?`], [[0, k], "That is only the round top."], [rc, "That is only the rectangle."], [[rc, -k], "The half circle is joined on, so add it."], [W * (H + r), "The top is round, so it doesn’t fill a rectangle."]], u)]));
}
/* ---------- a piece cut out of a square ---------- */
function scCut(level){
  const s = pick([10, 8, 6, 12, 20, 14]), t = pick(["q", "c", "h"]), r = t === "q" ? s : s / 2, k = r * r * { q:.25, c:1, h:.5 }[t], sq = s * s, nm = { q:"A quarter of a circle", c:"A circle", h:"Half of a circle" }[t], it = [{ P:[[0, 0], [s, 0], [s, s], [0, s]], f:"a" }, t === "q" ? { s:[0, 0, s, 0, 90], f:"w" } : t === "c" ? { s:[s / 2, s / 2, s / 2, 0, 360], f:"w" } : { s:[s / 2, 0, s / 2, 0, 180], f:"w" }];
  return EARLY(NUMQ(hmA(level, "j2", othM("j2", [s, t]), { cat:"sc-cut", key:"cut" + t, calc:true, keys:`${s}*${s}-${{ q:"0.25*", c:"", h:"0.5*" }[t]}π*${r}*${r}=`, start:"hw", land:"fo", sig:"cu" + s + t, q:`${nm} is cut out of a square with sides of ${U1(s, "cm")}. ${t === "q" ? "It goes from corner to corner." : t === "c" ? "It touches all four sides." : "It goes right across one side."} What is the area of the green part? ${WHR}`, pic:CMP({ it, ln:[{ p:[0, 0], q:[s, 0], w:U1(s, "cm"), n:[0, -1], sw:0 }], W:230, H:190, aria:`A square with sides of ${s} cm. ${nm} has been cut out of it` }), why:() => `The square is ${sq}\u00a0cm². The piece has a radius of ${U1(r, "cm")}: ${SQE(`${{ q:"¼ × ", c:"", h:"½ × " }[t]}π × ${r} × ${r} ≈ ${N1_(k * PIr)}`)}. So about ${N1_(sq - k * PIr)}\u00a0cm² is left.` }), [RDF(sq, -k, [[[0, k], "That is the piece that was cut out."], [[sq, k], "The piece is gone, so take it away."], t === "q" ? [[sq, -r * r / 16], `The curve goes from corner to corner, so its radius is the whole side: ${U1(s, "cm")}.`] : [[sq, -k * 4], `${U1(s, "cm")} goes right across. The radius is half of that.`], t === "h" ? [[sq, -2 * k], "Only half of a circle was cut out."] : [[sq, -k / 2], "How much of a circle was cut out?"], [sq, "That is the whole square."]], "cm")]));
}
function scCorn(level){
  const s = pick([10, 12, 8, 14, 20]), r = pick([2, 3, 4, 5].filter(v => 2 * v <= s && v * 4 !== s)), it = [{ P:[[0, 0], [s, 0], [s, s], [0, s]], f:"a" }].concat([[0, 0, 0], [s, 0, 90], [s, s, 180], [0, s, 270]].map(c => ({ s:[c[0], c[1], r, c[2], c[2] + 90], f:"w" })));
  return CH(hmA(level, "j2", othM("j2"), { cat:"sc-cut", key:"corn", start:"hw", stop:"ra", land:"fo", sig:"cn" + s + r, sideBy:true, q:"A quarter of a circle is cut from each corner of a square. Which sum gives the green part?", pic:CMP({ it, ln:[{ p:[0, 0], q:[s, 0], w:U1(s, "cm"), dm:[0, -1], sw:0 }, { p:[s, s - r], q:[s, s], w:U1(r, "cm"), n:[1, 0], sw:0, c:"#c2410c" }], W:250, H:215, aria:`A square with sides of ${s} cm. A quarter circle with a radius of ${r} cm is cut from each corner` }), why:() => `Push the four quarters together, and they make one whole circle with a radius of ${U1(r, "cm")}. Take it away from the square.` }), [[SQE(`${s} × ${s} − π × ${r} × ${r}`)]].concat(shuffle([[SQE(`${s} × ${s} − 4 × π × ${r} × ${r}`), "That takes away four whole circles. The four quarters make only one."], [SQE(`${s} × ${s} − ¼ × π × ${r} × ${r}`), "That takes away only one of the four corners."], [SQE(`${s} × ${s} − π × ${s} × ${s}`), `The circle doesn’t have a radius of ${U1(s, "cm")}. Look at a corner.`]]).slice(0, 2)));
}
/* ---------- twice as far ---------- */
function scTwice(level){
  if(level === "mild"){ const [r, a] = pick([[3, 180], [4, 90], [5, 180], [2.5, 90], [6, 180]]), n = pick([2, 2, 3]); return CH(hmA(level, "pz", othM("pz"), { cat:"sc-twice", key:"reach", row:true, start:"bg", stop:"sm", land:"db", sig:"re" + r + a + n, q:`Two sprinklers both turn ${a}°. One reaches ${U1(r, "m")}, and the other one reaches ${U1(r * n, "m")}. How many times as much ground does the second one water?`, why:() => `Its radius square is ${n} times as long and ${n} times as wide, so it is ${n * n} times as big. The angle is the same for both.` }), [[`${n * n} times as much`], [`${n} times as much`, `It reaches ${n} times as far up, and ${n} times as far across. Think about the square on the radius.`], [`${2 * n * n} times as much`, "Think about the square on the radius. How many of the small ones fit in the big one?"]]); }
  const [r, a] = pick([[5, 40], [6, 50], [4, 60], [8, 35], [10, 30]]); return FORMQ(hmA(level, "sa", othM("sa"), { cat:"sc-twice", key:"twice", start:"fo", stop:"le", land:"tw", calc:false, sig:"tw" + r + a, q:`A sprinkler reaches ${U1(r, "m")}, and turns ${a}°. How many times as much ground does it water after each change?`, why:() => `Twice the angle is two slices, side by side. But twice the reach makes the radius square twice as long and twice as wide, so it is ${SQE("2 × 2 = 4")} times as big.` }), [rowF(`It turns ${2 * a}°, and still reaches ${U1(r, "m")}`, Fr_(2, [[4, "The slice is only twice as wide. It isn’t any longer."], [1, "It turns twice as far, so there is more."], [2 * a, "How many slices of the first size is that?"]], { al:"How many times as much, when it turns twice as far", unit:"times" })), rowF(`It reaches ${U1(2 * r, "m")}, and still turns ${a}°`, Fr_(4, [[2, "It is twice as long, and twice as wide at every place as well."], [8, "Think about the square on the radius. How many of the small ones fit in it?"]], { al:"How many times as much, when it reaches twice as far", unit:"times" }))]);
}

/* ---------- any angle ---------- */
function scDeg(level){
  const a = pick([40, 60, 72, 30, 45, 120, 20, 36, 24, 100, 150, 80, 210, 135]), g = gcdQ(a, 360), n = a / g, d = 360 / g; void level;
  return NUMQ(hmA(level, "sa", othM("sa"), { cat:"sc-frac", key:"deg", calc:false, start:"on", stop:"fo", land:"ru", sig:"dg" + a, q:"What fraction of the whole circle is this slice?", pic:secPic(5, a, { a0:pick([0, 20, 90]), all:true, an:`${a}°`, o:{ H:195, W:230 }, aria:`A circle with a slice of ${a}°` }), why:() => `There are 360 degrees all the way round, and this is ${a} of them: ${th36(a)}${g > 1 ? ` = <span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>` : ""}.` }), [F(a / 360, { frac:true, al:"The fraction", slips:[{ x:a / 100, msg:"There are 360 degrees all the way round, not 100." }, { x:a / 180, msg:"180° is only half of the way round." }, { x:360 / a, msg:"That is how many of these slices fit in the circle." }, { x:1 - a / 360, msg:"That is the rest of the circle." }, { x:a, msg:"That is the angle. How many degrees are there all the way round?" }].filter((q, i, X) => !near(q.x, a / 360) && !X.slice(0, i).some(z => near(z.x, q.x))) })]);
}
function scAny(level){
  const [r, a, u, q0, x] = pick([[6, 40, "m", "A sprinkler reaches 6\u00a0m, and turns 40°.", ""], [10, 72, "m", "A light shines 10\u00a0m, and spreads out 72°.", " It is a 60\u00a0W light."], [9, 100, "cm", "A slice of a circle has a radius of 9\u00a0cm and an angle of 100°.", ""], [12, 50, "m", "A sprinkler reaches 12\u00a0m, and turns 50°.", " It uses 9\u00a0L of water each minute."], [15, 20, "cm", "A slice of pizza has an angle of 20°, and the cuts are 15\u00a0cm.", " It is 2\u00a0cm thick."], [7, 200, "m", "A camera can see 7\u00a0m, and it turns 200°.", ""], [25, 130, "cm", "A paper fan opens 130°, and it is 25\u00a0cm from the middle to the edge.", ""], [30, 145, "m", "The jet from a fire hose reaches 30\u00a0m. It swings through 145°.", " The hose is 60\u00a0m long."]]), k = a / 360 * r * r;
  return NUMQ(hmA(level, "sa", othM("sa", [r, a]), { cat:"sc-part", key:"any", calc:true, keys:`${a}/360*π*${r}*${r}=`, start:"on", stop:"ru", land:"le", sig:"an" + r + a, q:`${q0}${x} What area is that? ${WHR}`, pic:secPic(r, a, { a0:a > 180 ? 0 : 90 - a / 2, w:U1(r, u), an:`${a}°`, o:{ H:200, W:320 }, aria:`A slice of a circle with a radius of ${r} ${u} and an angle of ${a}°` }), why:() => `It is ${th36(a)} of the whole circle: ${th36(a)} ${SQE(`× π × ${r} × ${r} ≈ ${N1_(k * PIr)}`)}\u00a0${u}².` }), [RDF(0, k, [[[0, r * r], "That is the whole circle. How much of the way round is it?"], [[0, a / 360 * 2 * r], "That is the curved edge. It is a length, not an area."], [[0, a / 180 * r * r], "All the way round is 360°, not 180°."], [[0, a / 100 * r * r], "There are 360 degrees all the way round, not 100."], [[0, (360 - a) / 360 * r * r], "That is the rest of the circle."], [[0, k * 4], "Use the radius. Don’t double it."], [r * r * a / 360, "That is a part of the radius square. A circle is π of them."]], u)]);
}
function scArcA(level){
  const [e, r] = pick([[15, 8], [18, 12], [20, 9], [12, 7], [25, 10], [14, 9], [9, 5], [16, 11]]), A = e * r / 2, an = slA(e, r), ch = R1_(2 * r * Math.sin(an / 2 * SXR_)), P = [onC([0, 0], r, 90 - an / 2), onC([0, 0], r, 90 + an / 2)];
  return NUMQ(hmA(level, "u3", othM("u3"), { cat:"sc-row", key:"arca", calc:true, keys:`0.5*${e}*${r}=`, start:"ln", stop:"ln", land:"wh", sig:"aa" + e + r, q:"A garden bed is a slice of a circle. What is its area?", pic:secPic(r, an, { a0:90 - an / 2, w:U1(r, "m"), arc:U1(e, "m"), ln:[{ p:P[0], q:P[1], w:U1(ch, "m"), sw:2, d:true, c:"#475569" }], o:{ H:225, W:330 }, aria:`A slice of a circle. The curved edge is ${e} m, the radius is ${r} m, and it is ${ch} m straight across from corner to corner` }), why:() => `You don’t know the angle, and you don’t need it. The area is half of the curved edge × the radius: ${SQE(`½ × ${e} × ${r} = ${nLen(A)}`)}\u00a0m².` }), [AF2(A, [[e * r, "Take half of the curved edge."], [r6(ch * r / 2), `${U1(ch, "m")} goes straight across. Use the curved edge.`], [r6(ch * r), `${U1(ch, "m")} goes straight across. Use half of the curved edge.`], [e + 2 * r, "That is how far it is round the bed."]], "m")]);
}
/* ---------- a field with two round ends ---------- */
const fldP = (L, W, o) => CMP(Object.assign({ it:[{ P:[[0, 0], [L, 0], [L, W], [0, W]], f:"a" }, { s:[0, W / 2, W / 2, 90, 270], f:"b" }, { s:[L, W / 2, W / 2, -90, 90], f:"b" }], W:400, H:190 }, o || {}));
function scField(level){
  const [L, W, nm, u] = pick([[80, 60, "A running track goes round a field", "m"], [30, 20, "An ice rink", "m"], [12, 8, "A garden", "m"], [50, 30, "A field", "m"], [90, 40, "A table top", "cm"], [14, 10, "A tray", "cm"], [100, 64, "A running track goes round a field", "m"]]), r = W / 2, k = r * r, rc = L * W, tr = /track/.test(nm);
  return NUMQ(hmA(level, "j3", othM("j3"), { cat:"sc-join", key:"field", calc:true, keys:`${L}*${W}+π*${r}*${r}=`, start:"wh", stop:"mv", land:"to", sig:"fd" + L + W, q:`${tr ? `${nm} with two round ends. What is the area of the field?` : `${nm} has two round ends. What is its area?`} ${WHR}`, pic:fldP(L, W, { ln:[{ p:[0, 0], q:[L, 0], w:U1(L, u), n:[0, -1], sw:0 }, { p:[L * .5, 0], q:[L * .5, W], w:U1(W, u), sw:2.2, d:true, c:"#c2410c" }, { p:[-r, W], q:[L + r, W], w:U1(L + W, u), dm:[0, 1], sw:0 }], aria:`A shape with two round ends. The straight sides are ${L} ${u}, it is ${W} ${u} wide, and ${L + W} ${u} from end to end` }), why:() => `The two ends make one circle, with a radius of ${U1(r, u)}. ${SQE(`${L} × ${W} = ${nLen(rc)}`)} and ${SQE(`π × ${r} × ${r} ≈ ${N1_(k * PIr)}`)}. Together they are about ${N1_(rc + k * PIr)}\u00a0${u}².` }), [RDF(rc, k, [[[rc, 2 * k], "Each end is only half of a circle, so the two make one."], [[rc, 4 * k], `${U1(W, u)} goes right across the circle. The radius is half of that.`], [[rc, k / 2], "There are two ends, and together they make a whole circle."], [(L + W) * W, "The ends are round, so they don’t fill a rectangle."], [[(L + W) * W, k], `${U1(L + W, u)} goes from end to end. How long is the rectangle in the middle?`], [rc, "That is only the rectangle in the middle."], [[0, k], "That is only the two round ends."], [[2 * L, W], "That is how far it is round the edge."]], u)]);
}
function scCost(level){
  const Z = pick([[10, 4, 15], [9, 6, 11], [12, 8, 9], [14, 10, 8], [8, 6, 12]]), q3 = half(.4); let k, a, txt, pic, say, x;
  if(q3){ const [r, an, c] = pick([[6, 120, 14], [8, 90, 12], [5, 150, 20], [9, 60, 11]]); k = an / 360 * r * r; a = 0; x = [r, an, c]; txt = `A garden is a slice of a circle, with a radius of ${U1(r, "m")} and an angle of ${an}°.`; pic = secPic(r, an, { a0:90 - an / 2, w:U1(r, "m"), an:`${an}°`, o:{ H:190, W:310 }, aria:`A slice of a circle with a radius of ${r} m and an angle of ${an}°` }); say = `The area is ${th36(an)} ${SQE(`× π × ${r} × ${r} ≈ ${N1_(k * PIr)}`)}\u00a0m²`; }
  else { const [L, W, c] = Z, r = W / 2; k = r * r; a = L * W; x = Z; txt = "A small park has two round ends."; pic = fldP(L, W, { ln:[{ p:[0, 0], q:[L, 0], w:U1(L, "m"), n:[0, -1], sw:0 }, { p:[L * .5, 0], q:[L * .5, W], w:U1(W, "m"), sw:2.2, d:true, c:"#c2410c" }], H:165, aria:`A shape with two round ends. The straight sides are ${L} m, and it is ${W} m wide` }); say = `The area is ${SQE(`${L} × ${W} + π × ${r} × ${r} ≈ ${N1_(a + k * PIr)}`)}\u00a0m²`; }
  const c = x[2], A = a + k * PIr, n = Math.ceil(A - 1e-9), fr = A - Math.floor(A); if(fr < .06 || fr > .94) return null;
  return NUMQ(hmA(level, q3 ? "sa" : "j3", othM(q3 ? "sa" : "j3"), { cat:"sc-job", key:"cost" + q3, calc:true, start:q3 ? "on" : "wh", stop:q3 ? "ru" : "ci", land:q3 ? "ar" : "co", sig:"cs" + x.join(), q:`${txt} Turf costs $${c} for each square metre, and you can only buy whole square metres. What will enough turf cost?`, pic, why:() => `${say}. So buy ${n} square metres: ${SQE(`${n} × ${c} = ${nLen(n * c)}`)}.` }), [Fr_(n * c, [[(n - 1) * c, `${n - 1}\u00a0m² isn’t quite enough. You have to buy one more.`], [n, "That is how many square metres. What do they cost?"], [r6(Math.round(A * c * 100) / 100), "You can only buy whole square metres."], [Math.round(A * c), "You can only buy whole square metres."], [r6(R1_(A) * c), "You can only buy whole square metres."], [a * c, "Don’t forget the two round ends."]].filter(q => q[0] > 0), { unit:"dollars", al:"The cost" })]);
}
/* ---------- a wiper ---------- */
function scWiper(level){
  const [R, i, a] = pick([[60, 20, 120], [50, 20, 90], [45, 15, 120], [60, 30, 150], [40, 10, 180], [55, 25, 100]]), k = a / 360 * (R * R - i * i), t = 90 - a / 2;
  return NUMQ(hmA(level, "j4", othM("j4", [R, i, a]), { cat:"sc-cut", key:"wiper", calc:true, keys:`${a}/360*π*(${R}*${R}-${i}*${i})=`, start:"wh", stop:"bg", land:"lg", sig:"wp" + [R, i, a].join(), q:`A windscreen wiper swings through ${a}°. Its arm is ${U1(R, "cm")} long, but the rubber starts ${U1(i, "cm")} from the middle. How much glass does it clean? ${WHR}`, pic:CMP({ it:[{ s:[0, 0, i, t, t + a], f:"n", dash:true }, { s:[0, 0, R, t, t + a], ri:i, f:"d" }], ln:[{ p:[0, 0], q:onC([0, 0], i, t), w:U1(i, "cm"), sw:0 }, { p:[0, 0], q:onC([0, 0], R, t + a), w:U1(R, "cm"), sw:2.2, d:true, c:"#c2410c" }], W:380, H:210, aria:`A part of a ring. The outside is ${R} cm from the middle, and the inside is ${i} cm from the middle` }), why:() => `It is the big slice, without the small one: ${th36(a)} ${SQE("× π ×")} ${SQE(`(${R} × ${R} − ${i} × ${i}) ≈ ${N1_(k * PIr)}`)}\u00a0cm².` }), [RDF(0, k, [[[0, a / 360 * R * R], `The rubber doesn’t clean the first ${U1(i, "cm")}.`], [[0, a / 360 * i * i], "That is the part that it doesn’t clean."], [[0, a / 360 * (R - i) ** 2], "Take away the small slice, not the small radius. It is further out, so there is more of it."], [[0, R * R - i * i], `It doesn’t go all the way round. It swings through ${a}°.`], [[0, a / 360 * (R * R + i * i)], "The small slice isn’t cleaned, so take it away."]], "cm")]);
}
/* ---------- which is more pizza? ---------- */
function scPizza(level){
  const [D, d, n] = pick([[30, 20, 2], [40, 30, 2], [36, 18, 4], [32, 18, 3], [28, 16, 3], [30, 24, 2], [40, 20, 3], [32, 24, 2]]), B = D * D / 4, S = n * d * d / 4, w = near(B, S) ? 0 : B > S ? 1 : 2; void level;
  const o = ["They are the same", "The big one", `The ${wordN(n)} small ones`], ws = [`${B} and ${S} aren’t the same. Compare the squares on the radius.`, `Its radius square is ${B}, and the ${wordN(n)} small ones are ${S} together.`, w === 0 ? `${cap(wordN(n))} of them are ${S}, and the big one is ${B}.` : `Their radius squares are ${S} together, and the big one is ${B}.`];
  return CH(hmA(level, "pz", othM("pz", [D, d, n]), { cat:"sc-twice", key:"pizza", start:"bg", stop:"sm", land:"db", sig:"pz" + [D, d, n].join(), q:`One pizza is ${U1(D, "cm")} across. ${cap(wordN(n))} small ones, each ${U1(d, "cm")} across, cost the same. Which is more pizza?`, why:() => `Both are π times their radius squares, so compare those: ${SQE(`${D / 2} × ${D / 2} = ${B}`)} for the big one, and ${SQE(`${n} × ${d / 2} × ${d / 2} = ${S}`)} for the small ones.` }), [[o[w]]].concat([0, 1, 2].filter(i => i !== w).map(i => [o[i], ws[i]])));
}
/* ---------- shaded parts ---------- */
function scShade(level){
  const t = pick(["arch", "two", "band"]); let it, ln, a, b, q, L, say, u = "cm", key, W, aria;
  if(t === "arch"){ const [R, r] = pick([[10, 6], [8, 5], [12, 9], [5, 3], [20, 15]]); a = 0; b = (R * R - r * r) / 2; it = [{ s:[0, 0, R, 0, 180], ri:r, f:"e" }]; ln = [{ p:[-R, 0], q:[R, 0], w:U1(2 * R, u), dm:[0, -1], sw:0, off:50 }, { p:[r, 0], q:[R, 0], w:U1(R - r, u), dm:[0, -1], off:12, sw:0, c:"#c2410c" }]; q = `A rainbow on a poster is a band that is ${U1(R - r, u)} wide. It is ${U1(2 * R, u)} from one end to the other. What is its area?`; say = `The big half circle has a radius of ${U1(R, u)}, and the one inside it has a radius of ${SQE(`${R} − ${R - r} = ${r}`)}\u00a0${u}: ${SQE(`½ × π × (${R} × ${R} − ${r} × ${r}) ≈ ${N1_(b * PIr)}`)}\u00a0${u}².`; L = [[[0, 2 * b], "Both of them are only half circles."], [[0, R * R / 2], "That is the whole half circle. Take away the space under the band."], [[0, (R - r) ** 2 / 2], "Take away the small half circle, not the small radius."], [[0, 4 * b], `${U1(2 * R, u)} goes right across. The radius is half of that.`]]; key = `0.5*π*(${R}*${R}-${r}*${r})=`; aria = `Half of a ring. It is ${2 * R} cm across, and the band is ${R - r} cm wide`; }
  else if(t === "two"){ const [w, h] = pick([[20, 8], [24, 10], [16, 6], [30, 12], [14, 5]].filter(z => z[1] < z[0])), r = h / 2; a = w * h; b = -r * r; it = [{ P:[[0, 0], [w, 0], [w, h], [0, h]], f:"a" }, { s:[0, r, r, -90, 90], f:"w" }, { s:[w, r, r, 90, 270], f:"w" }]; ln = [{ p:[0, 0], q:[w, 0], w:U1(w, u), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, h], w:U1(h, u), n:[-1, 0], sw:0 }]; q = "Half of a circle is cut from each end of a card. What is the area that is left?"; say = `The two pieces make one circle, with a radius of ${U1(r, u)}: ${SQE(`${w} × ${h} − π × ${nLen(r)} × ${nLen(r)} ≈ ${N1_(a + b * PIr)}`)}\u00a0${u}².`; L = [[[a, 2 * b], "Each piece is only half of a circle, so the two make one."], [[a, 4 * b], `${U1(h, u)} goes right across. The radius is half of that.`], [[a, -b], "The pieces are gone, so take them away."], [[0, -b], "That is what was cut out."], [[a, b / 2], "There are two pieces, and together they make a whole circle."]]; key = `${w}*${h}-π*${r}*${r}=`; aria = `A card ${w} cm by ${h} cm, with half of a circle cut from each end`; }
  else { const [R, r] = pick([[12, 9], [10, 8], [6, 2], [15, 12], [7, 3]]); a = 0; b = R * R - r * r; u = "m"; it = [{ s:[0, 0, R, 0, 360], f:"e" }, { s:[0, 0, r, 0, 360], f:"d" }]; ln = [{ p:[0, 0], q:[r, 0], w:U1(r, u), sw:2.2, c:"#075985" }, { p:onC([0, 0], r, 45), q:onC([0, 0], R, 45), sw:2.4, c:"#c2410c" }, { p:onC([0, 0], R, 45), q:onC([0, 0], 2 * R - r, 45), w:U1(R - r, u), n:[.75, -.66], sw:0, c:"#c2410c" }]; q = `A round pond has a radius of ${U1(r, u)}. A path ${U1(R - r, u)} wide goes all the way round it. What is the area of the path?`; say = `From the middle to the outside is ${SQE(`${r} + ${R - r} = ${R}`)}\u00a0m. So the path is ${SQE(`π × (${R} × ${R} − ${r} × ${r}) ≈ ${N1_(b * PIr)}`)}\u00a0m².`; L = [[[0, R * R], "That is the pond and the path together."], [[0, r * r], "That is the pond."], [[0, (R - r) ** 2], "Take away the pond, not the small radius."], [[0, R * R + r * r], "The pond isn’t part of the path, so take it away."]]; key = `π*(${R}*${R}-${r}*${r})=`; aria = `A round pond with a radius of ${r} m, and a path ${R - r} m wide round it`; }
  void W; return NUMQ(hmA(level, t === "two" ? "j2" : "j4", othM(t === "two" ? "j2" : "j4"), { cat:"sc-cut", key:"shade" + t, calc:true, keys:key, start:t === "two" ? "hw" : "wh", stop:t === "two" ? "ra" : "bg", land:t === "two" ? "ar" : "ar", sig:"sh" + key, q:`${q} ${WHR}`, pic:CMP({ it, ln, W:t === "band" ? 230 : 360, H:195, aria }), why:() => say }), [RDF(a, b, L, u)]);
}

/* ---------- in terms of π ---------- */
function scExact(level){
  const [r, a] = pick([[9, 40], [6, 100], [12, 75], [10, 72], [6, 70], [12, 50], [8, 45], [4, 90], [10, 36], [3, 120], [15, 24], [6, 210]]), k = r6(a / 360 * r * r); void level;
  return NUMQ(hmA(level, "se", othM("se"), { cat:"sc-pi", key:"exact", calc:true, keys:`${a}/360*${r}*${r}=`, start:"wh", land:"ar", sig:"ex" + r + a, q:"What is the <b>exact</b> area of this slice? Leave π in your answer.", pic:secPic(r, a, { a0:a > 180 ? 0 : 90 - a / 2, w:U1(r, "cm"), an:`${a}°`, o:{ H:200, W:310 }, aria:`A slice of a circle with a radius of ${r} cm and an angle of ${a}°` }), why:() => `The whole circle is ${SQE(`π × ${r} × ${r} = ${r * r}π`)}, and this is ${th36(a)} of it: ${PIt(k)}\u00a0cm².` }), [PIF(k, [[r * r, "That is the whole circle."], [r6(a / 360 * 2 * r), "That is the curved edge. It is a length, not an area."], [r6(a / 180 * r * r), "All the way round is 360°, not 180°."], [r6(k * 4), "Use the radius. Don’t double it."]])]);
}
function scAngB(level){
  const [r, k, a] = pick([[9, 27, 120], [6, 15, 150], [12, 12, 30], [9, 18, 80], [6, 13, 130], [10, 25, 90], [12, 30, 75], [6, 7, 70], [3, 2, 80], [15, 25, 40]]); void level;
  return NUMQ(hmA(level, "se", othM("se"), { cat:"sc-back", key:"angb", calc:true, keys:`${k}/(${r}*${r})*360=`, start:"wh", land:"dc", sig:"ab" + r + k, q:`A slice of a circle has a radius of ${U1(r, "cm")}, and an area of ${PIt(k)}\u00a0cm². What is its angle, in degrees?`, why:() => `The whole circle is ${r * r}π. So the slice is <span class="fr"><span class="fn">${k}</span><span class="fd">${r * r}</span></span> of it, and that fraction of 360° is ${a}°.` }), [Fr_(a, [[r6(k / (2 * r) * 360), "The whole circle is π × the radius × the radius."], [360 - a, "That is the angle of the rest of the circle."], [a / 2, "All the way round is 360°, not 180°."], [r6(k / r * 360), "Compare it with the area of the whole circle."]], { unit:"°", al:"The angle" })]);
}
function scReach(level){
  const [a, k, r] = pick([[60, 6, 6], [90, 25, 10], [40, 9, 9], [120, 12, 6], [80, 18, 9], [45, 8, 8], [150, 60, 12], [72, 20, 10], [30, 12, 12], [240, 6, 3]]), sq = r * r; void level;
  return NUMQ(hmA(level, "se", othM("se"), { cat:"sc-back", key:"reachb", calc:true, start:"wh", land:"dc", sig:"rb" + a + k, q:`A sprinkler turns ${a}°, and waters exactly ${PIt(k)}\u00a0m². How far does it reach?`, why:() => `It turns ${fr36(a)} of the way round, so the whole circle would be ${SQE(`${sq}π`)}\u00a0m². ${SQE(`${r} × ${r} = ${sq}`)}, so it reaches ${U1(r, "m")}.` }), [Fr_(r, [[sq, "That is the square of the radius. What number times itself makes it?"], [r6(sq / 2), "Find the number that makes it when it is multiplied by itself. Don’t halve it."], [r6(Math.sqrt(k)), "Find the whole circle first."], [2 * r, "That is right across the whole circle."]].filter(q => !near(q[0], r)), { unit:"m", al:"How far it reaches" })]);
}
function scPath(level){
  const [p, q, w] = pick(HME.BANK.u4.map(z => z.slice(0, 3)).concat([[18, 24, 4], [12, 20, 5], [25, 31, 3], [9, 15, 2]])), A = (p + q) / 2 * w, a = (q - p) / w * 180 / PIr, ri = p / (q - p) * w, t = 90 - a / 2; void level;
  return NUMQ(hmA(level, "u4", othM("u4", null), { cat:"sc-row", key:"path", calc:true, keys:`0.5*(${p}+${q})*${w}=`, start:"wi", land:"in", sig:"pa" + [p, q, w].join(), q:`A path bends round a corner. It is ${U1(w, "m")} wide everywhere. Its inside edge is ${U1(p, "m")} long, and its outside edge is ${U1(q, "m")}. What is its area?`, pic:CMP({ it:[{ s:[0, 0, ri + w, t, t + a], ri, f:"e" }], ar:[{ c:[0, 0], r:ri + w, a0:t, a1:t + a, w:U1(q, "m"), sw:3 }, { c:[0, 0], r:ri, a0:t, a1:t + a, w:U1(p, "m"), sw:3, i:true, col:"#1d4ed8" }], ln:[{ p:onC([0, 0], ri, t), q:onC([0, 0], ri + w, t), w:U1(w, "m"), sw:0 }], W:340, H:200, aria:`A curved path ${w} m wide. The inside edge is ${p} m and the outside edge is ${q} m` }), why:() => `Open it out, and it is a strip as long as the middle of the path: ${SQE(`½ × (${p} + ${q}) = ${nLen((p + q) / 2)}`)}\u00a0m. Then ${SQE(`${nLen((p + q) / 2)} × ${w} = ${nLen(A)}`)}\u00a0m². It works like a trapezium.` }), [AF2(A, [[q * w, "It is only that long along the outside."], [p * w, "It is only that long along the inside."], [(p + q) * w, "Take the length in the middle: halfway between the two edges."], [p + q + 2 * w, "That is how far it is round the edge of the path."]], "m")]);
}
function scDog(level){
  const [L, w, h] = pick(HME.BANK.j5.concat([[12, 10, 8], [8, 5, 6]])).slice().map(Number), k = r6(.75 * L * L + .25 * (L - w) ** 2 + .25 * (L - h) ** 2), it = [{ s:[0, 0, L, 0, 270], f:"a" }].concat(L > w ? [{ s:[w, 0, L - w, -90, 0], f:"c" }] : [], L > h ? [{ s:[0, -h, L - h, 270, 360], f:"c" }] : [], [{ P:[[0, 0], [0, -h], [w, -h], [w, 0]], f:"w", t:"shed" }]); void level;
  return NUMQ(hmA(level, "j5", othM("j5", [L, w, h]), { cat:"sc-job", key:"dog", calc:true, keys:`0.75*${L}*${L}+0.25*${L - w}*${L - w}+0.25*${L - h}*${L - h}=`, start:"bg", land:"to", sig:"dg" + [L, w, h].join(), q:`A dog is tied to the outside corner of a shed, on a rope that is ${U1(L, "m")} long. The shed is ${U1(w, "m")} by ${U1(h, "m")}. How much ground can the dog reach? Leave π in your answer.`, pic:CMP({ it, ln:[{ p:[0, 0], q:onC([0, 0], L, 135), w:U1(L, "m"), sw:2.4, c:"#c2410c" }], W:300, H:225, aria:`A shed ${w} m by ${h} m, and the ground that a dog on a ${L} m rope can reach: three quarters of a big circle, and two small quarters round the corners` }), why:() => `It has three quarters of a circle with a radius of ${U1(L, "m")}. Round the corners, ${L > w && L > h ? `there is ${U1(L - w, "m")} of rope left on one side, and ${U1(L - h, "m")} on the other` : "there is a little rope left"}: a quarter circle each. ${SQE(`¾ × ${L * L} + ¼ × ${(L - w) ** 2} + ¼ × ${(L - h) ** 2} = ${nLen(k)}`)}.` }), [PIF(k, [[r6(.75 * L * L), "The rope bends round the corners of the shed. How much of it is left there?"], [L * L, "The shed is in the way for a quarter of the circle."], [r6(.75 * L * L + (L - w) ** 2 + (L - h) ** 2), "Round each corner it is only a quarter of a circle."], [r6(.75 * L * L + .5 * (L - w) ** 2 + .5 * (L - h) ** 2), "Round each corner it is only a quarter of a circle."]], "m")]);
}
function scLeaf(level){
  const s = pick([10, 8, 6, 12, 20, 4]), k = s * s / 2, sq = s * s, ex = half(), pic = CMP({ it:[{ P:[[0, 0], [s, 0], [s, s], [0, s]], f:"w" }, { P:arcP([0, 0], s, 0, 90).concat(arcP([s, s], s, 180, 270)), f:"a" }], ar:[{ c:[0, 0], r:s, a0:0, a1:90, sw:2.4, col:"#14532d" }, { c:[s, s], r:s, a0:180, a1:270, sw:2.4, col:"#14532d" }], ln:[{ p:[0, 0], q:[s, 0], w:U1(s, "cm"), n:[0, -1], sw:0 }], W:230, H:195, aria:`A square with sides of ${s} cm. Two quarter circles overlap in it, and the leaf where they overlap is green` }), why = () => `Each quarter circle is ${SQE(`¼ × π × ${s} × ${s} = ${PIt(sq / 4)}`)}. Together they are ${PIt(k)}. They cover the square once, and the leaf once more, so the leaf is ${SQE(`${PIt(k)} − ${sq}`)}\u00a0cm².`, o = { cat:"sc-cut", start:"on", land:"sz", q:`Two quarter circles are drawn inside a square, from opposite corners. ${ex ? "What is the exact area of the leaf where they overlap?" : `What is the area of the leaf where they overlap? ${WHR}`}`, pic, why }; void level;
  if(ex) return CH(hmA(level, "j6", othM("j6", [s]), Object.assign(o, { key:"leafx", sig:"lx" + s })), [[SQE(`(${PIt(k)} − ${sq})\u00a0cm²`)], [SQE(`(${sq} − ${PIt(k)})\u00a0cm²`), `${PIt(k)} is more than ${sq}, so that would be less than 0.`], [SQE(`(${sq} − ${PIt(sq / 4)})\u00a0cm²`), "That is what is left outside one of the quarter circles."], [SQE(`(${PIt(sq)} − ${sq})\u00a0cm²`), "Each one is only a quarter of a circle."]].slice(0, 4), 3);
  return NUMQ(hmA(level, "j6", othM("j6", [s]), Object.assign(o, { key:"leaf", calc:true, keys:`0.5*π*${s}*${s}-${s}*${s}=`, sig:"le" + s })), [RDF(-sq, k, [[[0, sq / 4], "That is one of the quarter circles."], [[0, k], "That counts the leaf twice, and the rest of the two quarters as well."], [[sq, -sq / 4], "That is what is left outside one of the quarter circles."], [2 * sq - 2 * sq * PIr / 4, "That is what is left outside the leaf."], [[2 * sq, -k], "That is what is left outside the leaf."]], "cm")]);
}
function scPeg(level){
  const rd = half(), s = pick([10, 20, 6, 12]); void level;
  const ans = rd ? 21 : 36; return NUMQ(hmA(level, "pg", othM("pg"), { cat:"sc-rad", key:"peg" + rd, calc:true, keys:rd ? "(4-π)/4*100=" : "(π-2)/π*100=", start:"p1", land:"sz", sig:"pg" + rd + s, q:rd ? `A round peg just fits in a square hole that is ${U1(s, "mm")} across. What percentage of the hole is empty? Round to the nearest whole number.` : `A square peg just fits in a round hole that is ${U1(s, "mm")} across, so its corners touch the edge. What percentage of the hole is empty? Round to the nearest whole number.`, pic:rd ? CMP({ it:[{ P:[[-5, -5], [5, -5], [5, 5], [-5, 5]], f:"w" }, { s:[0, 0, 5, 0, 360], f:"e" }], W:200, H:170, aria:"A circle that touches all four sides of a square" }) : CMP({ it:[{ s:[0, 0, 5, 0, 360], f:"w" }, { P:[[5, 0], [0, 5], [-5, 0], [0, -5]].map(p => roQ(p, 45)), f:"e" }], W:200, H:170, aria:"A square whose corners touch the edge of a circle" }), why:() => rd ? `Count in radius squares. The hole is 4 of them, and the peg is π of them. So it fills ${SQE("π ÷ 4 ≈ 79%")}, and 21% is empty. How big it is doesn’t matter.` : `Count in radius squares. The hole is π of them, and the peg is 2 of them. So it fills ${SQE("2 ÷ π ≈ 64%")}, and 36% is empty. How big it is doesn’t matter.` }), [F(ans, { dp:0, unit:"%", al:"How much is empty", slips:rd ? [{ x:79, msg:"That is how much is full." }, { x:27, msg:"Compare the empty part with the hole, not with the peg." }, { x:25, msg:"The peg is more than 3 of the 4 squares: it is π of them." }] : [{ x:64, msg:"That is how much is full." }, { x:57, msg:"Compare the empty part with the hole, not with the peg." }, { x:21, msg:"That is for a round peg in a square hole." }, { x:50, msg:"The peg is 2 radius squares. The hole is π of them, not 4." }] })]);
}
function scArcB(level){
  const [A, r, e] = pick([[45, 9, 10], [60, 10, 12], [56, 8, 14], [36, 6, 12], [100, 10, 20], [54, 12, 9], [40, 5, 16], [63, 9, 14]]), bk = half(), an = slA(e, r); void level;
  return NUMQ(hmA(level, "u4", othM("u4"), { cat:"sc-back", key:"arcb" + bk, calc:true, keys:bk ? `2*${A}/${e}=` : `2*${A}/${r}=`, start:"bk", land:"bk", sig:"ac" + A + r + bk, q:bk ? `A garden bed is a slice of a circle with an area of ${A}\u00a0m². Its curved edge is ${U1(e, "m")}. How long is each straight edge?` : `A garden bed is a slice of a circle with an area of ${A}\u00a0m². Each straight edge is ${U1(r, "m")}. How long is its curved edge?`, pic:secPic(r, an, { a0:90 - an / 2, w:bk ? "?" : U1(r, "m"), arc:bk ? U1(e, "m") : "?", o:{ H:200, W:310 }, aria:`A slice of a circle with an area of ${A} m². ${bk ? `The curved edge is ${e} m, and the straight edge is missing` : `The straight edge is ${r} m, and the curved edge is missing`}` }), why:() => `Half of the curved edge × the straight edge is ${A}\u00a0m². ${bk ? `Half of ${e} is ${e / 2}, and ${SQE(`${A} ÷ ${e / 2} = ${r}`)}\u00a0m.` : `So half of the curved edge is ${SQE(`${A} ÷ ${r} = ${e / 2}`)}\u00a0m, and the whole curved edge is ${U1(e, "m")}.`}` }), [Fr_(bk ? r : e, bk ? [[A / e, "The area is only half of the curved edge × the straight edge."], [r / 2, "Double the area first."], [r * 2, "That is twice too long. Check it with half of the curved edge."]] : [[A / r, "That is only half of the curved edge."], [e * 2, "That is twice too long. Check it with half of the curved edge."], [A / r / 2, "That is a quarter of the curved edge."]], { unit:"m", al:bk ? "The straight edge" : "The curved edge" })]);
}
function scMake(level){
  const [k, S0] = pick([[12, [120, 6]], [9, [40, 9]], [6, [60, 6]], [25, [90, 10]], [20, [72, 10]], [8, [45, 8]], [30, [75, 12]], [16, [90, 8]]]); void level;
  return MAKEQ2_(hmA(level, "se", othM("se"), { cat:"sc-make", key:"make", start:"wh", land:"rb", calc:true, sig:"mk" + k, q:`A slice of a circle has an area of exactly <b>${PIt(k)}\u00a0cm²</b>, and it is <b>less than half</b> of the circle. Give an angle and a radius that work.`, why:() => `One answer is ${S0[0]}° and ${U1(S0[1], "cm")}: ${th36(S0[0])} ${SQE(`× ${S0[1]} × ${S0[1]} = ${k}`)}. Choose a radius first, and see what fraction of its circle you need.` }), [Fr_(S0[0], [], { al:"The angle", unit:"°" }), Fr_(S0[1], [], { al:"The radius", unit:"cm" })], "Angle @0@|Radius @1@", ([a, r]) => { if(a <= 0 || r <= 0) return "The angle and the radius have to be more than 0."; if(a >= 360) return "The angle has to be less than all the way round: 360°."; const v = a / 360 * r * r; if(Math.abs(v - k) > 2e-3 * k) return near(a / 360 * 2 * r, k) ? "That gives a curved edge of that length. The area uses the radius twice." : `That slice is ${PIt(r6(Math.round(v * 100) / 100))}\u00a0cm².`; if(a >= 180) return { nudge:"The area is right, but it has to be less than half of the circle. Try a bigger radius." }; return true; }, S0);
}
const MAKEQ2_ = (o, f, t, c, s) => { const it = MAKEQ(o, f, t, c, s); it.calc = true; return it; };
/* ---------- always, sometimes or never? ---------- */
const SCASN = [
  ["The square on the radius fits into its circle 3 and a bit times, if you cut it up.", "a", "That number is π, whatever the size of the circle."],
  ["A slice of a circle has the same area as a triangle with the same base as its curved edge, and the same height as its radius.", "a", "Both of them are half of the curved edge × the radius."],
  ["Two slices of the same circle have angles of 50° and 100°. The second one has twice the area.", "a", "It is two of the first slice, side by side."],
  ["A quarter of a circle and a slice of 90° from the same circle have the same area.", "a", "90 out of 360 is a quarter."],
  ["A slice with a bigger angle has a bigger area.", "s", "Only if the circle is the same size. A thin slice of a very big circle can be bigger."],
  ["Two slices have the same area. Their angles are the same.", "s", "A big angle in a small circle can have the same area as a small angle in a big one."],
  ["A quarter circle is cut from a square. More than half of the square is left.", "s", "Not if its radius is the whole side. Then it takes more than three quarters of the square."],
  ["You double the radius of a slice, and keep the angle. Its area doubles.", "n", "It is 4 times as big: twice as long, and twice as wide."],
  ["Four quarter circles, each with a radius of 5\u00a0cm, make a circle with a radius of 20\u00a0cm.", "n", "They make one circle, and its radius is still 5\u00a0cm."],
  ["½ × π × 6 × 6 gives the area of a half circle that is 6\u00a0cm right across.", "n", "Its radius is only 3\u00a0cm."],
  ["A round pizza that is 30\u00a0cm across is less pizza than two that are 20\u00a0cm across.", "n", "Compare the radius squares: 225 for the big one, and 200 for the two small ones."] ];
const scAsn = () => asnQ({ cat:"sc-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, SCASN, 4);
/* ---------- what went wrong? ---------- */
const SCM = {
  rad4:() => { const r = pick([8, 12, 4, 20]); return { pic:secPic(r, 90, { w:U1(r, "cm"), o:{ H:170, W:250 }, aria:`A quarter of a circle with a radius of ${r} cm` }), q:`“It is a quarter of a circle, so its radius is a quarter as long: ${U1(r / 4, "cm")}.”`, w:`The radius is still ${U1(r, "cm")}. It is the area that is a quarter of the whole circle.`, L:[["Only the area is a quarter. The radius stays the same"], [`The radius should be ${U1(r / 2, "cm")}`, "The radius goes from the middle to the edge. That is marked on the picture."], ["A quarter of a circle has no radius", "It has. Its two straight edges are both a radius."]], o:hmA("sweet", "sw", othM("sw"), { start:"fr", land:"ar" }) }; },
  across:() => { const W = pick([6, 8, 10, 12]); return { pic:secPic(W / 2, 180, { ln:[{ p:[-W / 2, 0], q:[W / 2, 0], w:U1(W, "cm"), dm:[0, -1], sw:0 }], o:{ H:160, W:280 }, aria:`Half of a circle, ${W} cm across` }), q:`“The area is ${SQE(`½ × π × ${W} × ${W}`)}.”`, w:`${U1(W, "cm")} goes right across. The radius is ${U1(W / 2, "cm")}, so it is ${SQE(`½ × π × ${W / 2} × ${W / 2}`)}.`, L:[[`${U1(W, "cm")} isn’t the radius`], ["They don’t need the ½", "They do. It is half of a circle."], ["They should have used 2 × π", "That is for how far it is round a circle."]], o:hmA("sweet", "rd", othM("rd"), { start:"wh", land:"ar" }) }; },
  len:() => { const [r, a] = pick([[6, 90], [8, 180], [5, 90], [10, 270]]); return { pic:secPic(r, a, { w:U1(r, "m"), f:"d", o:{ H:170, W:260 }, aria:`${cap(FRW[a])} of a circle with a radius of ${r} m` }), q:`“It waters ${FRW[a]} of a circle, so the area is ${SQE(`${FRS[a]} × 2 × π × ${r}`)}.”`, w:`${SQE(`2 × π × ${r}`)} is how far it is round the circle. The area is ${SQE(`${FRS[a]} × π × ${r} × ${r}`)}.`, L:[["That gives the curved edge, not the area"], [`It isn’t ${FRW[a]} of a circle`, "It is. Look at how much of the way round it goes."], ["They should have halved the radius", `${U1(r, "m")} goes from the middle to the edge. It is the radius.`]], o:hmA("mild", "sm", othM("sm"), { start:"wh", land:"ar" }) }; },
  four:() => { const s = pick([10, 12, 20]), r = pick([2, 3, 4]); return { q:`“A quarter circle with a radius of ${U1(r, "cm")} is cut from each corner of a ${U1(s, "cm")} square. That is four circles, so I take away ${SQE(`4 × π × ${r} × ${r}`)}.”`, w:`Four quarters make one circle, so take away ${SQE(`π × ${r} × ${r}`)}.`, L:[["Four quarters make only one circle"], [`The radius should be ${U1(s / 2, "cm")}`, `Each quarter has a radius of ${U1(r, "cm")}.`], ["Nothing should be taken away", "The corners are gone, so there is less."]], o:hmA("mild", "j2", othM("j2"), { start:"hw", land:"ar" }) }; },
  hund:() => { const a = pick([40, 60, 30, 80]); return { pic:secPic(6, a, { a0:90 - a / 2, all:true, an:`${a}°`, o:{ H:175, W:210 }, aria:`A circle with a slice of ${a}°` }), q:`“The angle is ${a}°, so the slice is ${a}% of the circle.”`, w:`All the way round is 360°, so it is ${th36(a)} of the circle. That is only about ${N1_(a / 3.6).replace(/\.0$/, "")}%.`, L:[["There are 360 degrees all the way round, not 100"], ["They need the radius first", "The fraction is the same for every radius."], [`It should be ${360 - a}%`, `${360 - a} is how many degrees are left.`]], o:hmA("medium", "sa", othM("sa"), { start:"on", land:"fo" }) }; },
  dbl:() => { const [r, a] = pick([[4, 60], [5, 90], [6, 40]]); return { q:`“My sprinkler reaches ${U1(r, "m")}. If I buy one that reaches ${U1(2 * r, "m")}, it will water twice as much.”`, w:"It reaches twice as far up, and twice as far across. So its radius square is 4 times as big, and it waters 4 times as much.", L:[["It waters 4 times as much, not twice as much"], ["It waters the same amount", "It reaches further, so it waters more."], ["You can’t tell without the angle", "If the angle stays the same, it doesn’t matter what it is."]], o:hmA("medium", "sa", othM("sa"), { start:"ru", land:"tw" }) }; },
  ring:() => { const [R, i] = pick([[60, 20], [50, 20], [40, 10]]); return { q:`“A wiper cleans from ${U1(i, "cm")} to ${U1(R, "cm")} from the middle. ${SQE(`${R} − ${i} = ${R - i}`)}, so it is a slice with a radius of ${U1(R - i, "cm")}.”`, w:`Take the areas away, not the lengths: ${SQE(`${R} × ${R} − ${i} × ${i}`)}, and not ${SQE(`${R - i} × ${R - i}`)}. The rubber is further from the middle, so it cleans more.`, L:[["They took the lengths away, and not the areas"], ["They should have added the two lengths", `The rubber stops ${U1(R, "cm")} from the middle.`], ["The small slice isn’t needed at all", `The rubber doesn’t clean the first ${U1(i, "cm")}.`]], o:hmA("medium", "j4", othM("j4"), { start:"wh", land:"ar" }) }; },
};
const scMis = misQ("sc-mis", SCM, { sweet:["rad4", "across"], mild:["len", "four"], medium:["hund", "dbl", "ring"], spicy:["ring", "dbl"] });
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
