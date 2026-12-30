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
ENG.un = (function(){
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

  /* ================= relate/units.js: units of area as squares that cover something, true to scale (Stage 4 Area, 30 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js.
       units      UL ["mm", "cm", "m", "ha", "km"] · UN what each is called · sdU the side of the square in metres · nAl(U, s) how many along one side, nIn how many in one square · cvA(v, "m", "cm") an area in another unit (powers of ten only, so it is exact) · nV a number of any size as it is written · aT / aH an area for the board and for a sentence · lnT(3, "cm") 3 cm, lnT(3, "ha") 300 m
                  rdA("4500 cm²"), rdR("3 m by 2 m") read what is typed, or null
       things     TH: things with their sides in metres (sq: only the area is known, so it is drawn as a square) · thA the area in m² · inU(id, u) the area in a unit
       picture    unS  { m:"un", W, H, … } and [lines over it] in tx
         W, H     the object in metres · sh "r" a rectangle, "e" an ellipse · art what is drawn in it (an id in ART) · ao how clearly
         u        the small unit: gd:1 its grid (it fades out by itself when the squares are too small to see) · nb:1 the first row numbered · U the big unit: its lines are heavier · one:1 one small square picked out, with its name
         fb       how many big squares are covered, from the bottom row up (0.45, 2.5) · hr the first row, orange, and how far along · cv the whole object covered
         fu       a unit whose square is bigger than the object, drawn round it · rf a unit whose square stands beside it · tc, tr squares laid over the object, along and up, whole ones (they can hang over)
         zc:1     closed in on the corner, zk squares wide · ln:1 a lens on squares that are too small to see
         pk       { th, c, r, n, rot } n things in rows of c
         lb, ls, rr, mid  words along the bottom, up the side (lh: only that many metres up), beside the first row, in the middle · wl, wr the longest words at the sides, kept free, so nothing moves when they change
         gq       [{ s:side in metres, c:"o" | "p", lab, on }] squares made by hand, beside the object · mx the biggest side that can be made · cp [words, words] under the object and under the square beside it
         bl:1     the first big square has its name on it · sqn:1 a real place, drawn as a square with the same area
         hf       a handle on the right edge, that many metres up */
  const UN = { mm:{ e:-3, sq:"mm²", one:"1 mm square", many:"1 mm squares", nm:"a square millimetre" }, cm:{ e:-2, sq:"cm²", one:"1 cm square", many:"1 cm squares", nm:"a square centimetre" }, m:{ e:0, sq:"m²", one:"1 m square", many:"1 m squares", nm:"a square metre" }, ha:{ e:2, sq:"ha", one:"hectare", many:"hectares", nm:"a hectare" }, km:{ e:3, sq:"km²", one:"1 km square", many:"1 km squares", nm:"a square kilometre" } }, UL = ["mm", "cm", "m", "ha", "km"];
  const p10 = (v, k) => +(k >= 0 ? v * Math.pow(10, k) : v / Math.pow(10, -k)).toPrecision(12), sdU = u => p10(1, UN[u].e), nAl = (U, s) => p10(1, UN[U].e - UN[s].e), nIn = (U, s) => p10(1, 2 * (UN[U].e - UN[s].e)), cvA = (v, a, b) => p10(v, 2 * (UN[a].e - UN[b].e));
  /* any size: 801 150 and 0.000 0105 */
  function nV(v){ v = +(+v).toPrecision(12); if(Math.abs(v) >= 1 || !v) return vs(v, 6); return v.toFixed(Math.min(16, 9 - Math.floor(Math.log10(Math.abs(v))))).replace(/0+$/, "").replace("-", MINUS); }
  const aT = (v, u) => `${nV(v)}\u00a0${UN[u].sq}`, aH = aT, lnT = (k, U) => U === "ha" ? `${nV(k * 100)}\u00a0m` : `${nV(k)}\u00a0${U}`, lnH = lnT;
  const UW = "(mm|millimet(?:re|er)s?|cm|centimet(?:re|er)s?|km|kilomet(?:re|er)s?|m|met(?:re|er)s?)", uK = w => /^k/.test(w) ? "km" : /^c/.test(w) ? "cm" : /^(mm|mil)/.test(w) ? "mm" : "m", numR = s => /^\d{1,3}(?:[ ,\u202f]\d{3})+(?:\.\d+)?$|^\d*\.?\d+$|^\d+\.$/.test(s) ? +s.replace(/[ ,\u202f]/g, "") : null, clR = s => String(s).toLowerCase().replace(/[\u00a0\u202f]/g, " ").replace(/\^\{?2\}?/g, "²").replace(/\s+/g, " ").trim();
  function rdA(src){ const s = clR(src), a = /^([\d., ]*\d\.?) ?(ha|hectares?)$/.exec(s), b = new RegExp(`^([\\d., ]*\\d\\.?) ?(?:(?:square|sq\\.?) ${UW}|${UW} ?(?:²|2|squared))$`).exec(s), n = a || b ? numR((a || b)[1].trim()) : null; return n == null ? null : { v:n, u:a ? "ha" : uK(b[2] || b[3]) }; }
  function rdR(src){ const m = new RegExp(`^([\\d., ]*\\d\\.?) ?${UW}? ?(?:by|x|×|\\*) ?([\\d., ]*\\d\\.?) ?${UW}$`).exec(clR(src)); if(!m) return null; const a = numR(m[1].trim()), b = numR(m[3].trim()); return a == null || b == null ? null : { a, b, ua:m[2] ? uK(m[2]) : uK(m[4]), ub:uK(m[4]), same:!m[2] }; }

  /* things to cover. Sizes of made-up things are what you would usually find; the last ones are real places, and only their area is given */
  const TH = {
    sim:{ n:"a tiny phone SIM card", w:.012, h:.009 }, stamp:{ n:"a stamp", w:.04, h:.03 }, card:{ n:"a bank card", w:.085, h:.054 }, phone:{ n:"a phone", w:.07, h:.15 }, a4:{ n:"a sheet of A4 paper", w:.21, h:.297 }, desk:{ n:"a desk top", w:1.2, h:.6 }, door:{ n:"a door", w:.8, h:2 }, wboard:{ n:"a whiteboard", w:2.4, h:1.2 }, rug:{ n:"a rug", w:3, h:2 }, room:{ n:"a classroom floor", w:9, h:7 },
    court:{ n:"a netball court", w:30.5, h:15.25 }, pool:{ n:"an Olympic pool", w:50, h:25 }, block:{ n:"a house block", w:25, h:20 }, oval:{ n:"the MCG’s playing field", w:160, h:141, sh:"e" }, school:{ n:"a school’s grounds", w:250, h:200 }, farm:{ n:"a paddock", w:400, h:250 },
    cpark:{ n:"Centennial Park in Sydney", sq:1.89e6 }, lhi:{ n:"Lord Howe Island", sq:1.455e7 }, rnp:{ n:"the Royal National Park", sq:1.5094e8 }, nsw:{ n:"New South Wales", sq:8.0115e11 } };
  const thA = t => t.sq || (t.sh === "e" ? Math.PI / 4 : 1) * t.w * t.h, thW = t => t.sq ? Math.sqrt(t.sq) : t.w, thH = t => t.sq ? Math.sqrt(t.sq) : t.h, inU = (id, u) => cvA(+thA(TH[id]).toPrecision(12), "m", u), exA = id => TH[id].sh !== "e";
  return { FR, GR, LV, MINUS, NB, NUM, O, PN, PT, PU, RAD, SENT, SQ, TH, UL, UN, UW, VF, aH, aT, absR, asDec, cap, clR, clamp, cvA, decE, decS, dist, ease, eqP, esc, exA, exact, gcd, inU, isInt, lerp, lerp2, listAnd, lnH, lnT, mixV, money, nAl, nIn, nV, neg, numR, p10, pick, r6, rat, ratH, ratT, rdA, rdR, reduceMotion, rnd, sdU, seg, shuffle, signed, tabX, thA, thH, thW, uK, vs };
})();
ENG.hb = (function(HOOK){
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
     HOW BIG IS A HECTARE?: settings
     ===================================================================== */
  const STORE = "mmt.hectare.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Fill it", 2:"Sides first", 3:"Which unit?", 4:"How big is it?" };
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


  /* ================= relate/units.js: units of area as squares that cover something, true to scale (Stage 4 Area, 30 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js.
       units      UL ["mm", "cm", "m", "ha", "km"] · UN what each is called · sdU the side of the square in metres · nAl(U, s) how many along one side, nIn how many in one square · cvA(v, "m", "cm") an area in another unit (powers of ten only, so it is exact) · nV a number of any size as it is written · aT / aH an area for the board and for a sentence · lnT(3, "cm") 3 cm, lnT(3, "ha") 300 m
                  rdA("4500 cm²"), rdR("3 m by 2 m") read what is typed, or null
       things     TH: things with their sides in metres (sq: only the area is known, so it is drawn as a square) · thA the area in m² · inU(id, u) the area in a unit
       picture    unS  { m:"un", W, H, … } and [lines over it] in tx
         W, H     the object in metres · sh "r" a rectangle, "e" an ellipse · art what is drawn in it (an id in ART) · ao how clearly
         u        the small unit: gd:1 its grid (it fades out by itself when the squares are too small to see) · nb:1 the first row numbered · U the big unit: its lines are heavier · one:1 one small square picked out, with its name
         fb       how many big squares are covered, from the bottom row up (0.45, 2.5) · hr the first row, orange, and how far along · cv the whole object covered
         fu       a unit whose square is bigger than the object, drawn round it · rf a unit whose square stands beside it · tc, tr squares laid over the object, along and up, whole ones (they can hang over)
         zc:1     closed in on the corner, zk squares wide · ln:1 a lens on squares that are too small to see
         pk       { th, c, r, n, rot } n things in rows of c
         lb, ls, rr, mid  words along the bottom, up the side (lh: only that many metres up), beside the first row, in the middle · wl, wr the longest words at the sides, kept free, so nothing moves when they change
         gq       [{ s:side in metres, c:"o" | "p", lab, on }] squares made by hand, beside the object · mx the biggest side that can be made · cp [words, words] under the object and under the square beside it
         bl:1     the first big square has its name on it · sqn:1 a real place, drawn as a square with the same area
         hf       a handle on the right edge, that many metres up */
  const UN = { mm:{ e:-3, sq:"mm²", one:"1 mm square", many:"1 mm squares", nm:"a square millimetre" }, cm:{ e:-2, sq:"cm²", one:"1 cm square", many:"1 cm squares", nm:"a square centimetre" }, m:{ e:0, sq:"m²", one:"1 m square", many:"1 m squares", nm:"a square metre" }, ha:{ e:2, sq:"ha", one:"hectare", many:"hectares", nm:"a hectare" }, km:{ e:3, sq:"km²", one:"1 km square", many:"1 km squares", nm:"a square kilometre" } }, UL = ["mm", "cm", "m", "ha", "km"];
  const p10 = (v, k) => +(k >= 0 ? v * Math.pow(10, k) : v / Math.pow(10, -k)).toPrecision(12), sdU = u => p10(1, UN[u].e), nAl = (U, s) => p10(1, UN[U].e - UN[s].e), nIn = (U, s) => p10(1, 2 * (UN[U].e - UN[s].e)), cvA = (v, a, b) => p10(v, 2 * (UN[a].e - UN[b].e));
  /* any size: 801 150 and 0.000 0105 */
  function nV(v){ v = +(+v).toPrecision(12); if(Math.abs(v) >= 1 || !v) return vs(v, 6); return v.toFixed(Math.min(16, 9 - Math.floor(Math.log10(Math.abs(v))))).replace(/0+$/, "").replace("-", MINUS); }
  const aT = (v, u) => `${nV(v)}\u00a0${UN[u].sq}`, aH = aT, lnT = (k, U) => U === "ha" ? `${nV(k * 100)}\u00a0m` : `${nV(k)}\u00a0${U}`, lnH = lnT;
  const UW = "(mm|millimet(?:re|er)s?|cm|centimet(?:re|er)s?|km|kilomet(?:re|er)s?|m|met(?:re|er)s?)", uK = w => /^k/.test(w) ? "km" : /^c/.test(w) ? "cm" : /^(mm|mil)/.test(w) ? "mm" : "m", numR = s => /^\d{1,3}(?:[ ,\u202f]\d{3})+(?:\.\d+)?$|^\d*\.?\d+$|^\d+\.$/.test(s) ? +s.replace(/[ ,\u202f]/g, "") : null, clR = s => String(s).toLowerCase().replace(/[\u00a0\u202f]/g, " ").replace(/\^\{?2\}?/g, "²").replace(/\s+/g, " ").trim();
  function rdA(src){ const s = clR(src), a = /^([\d., ]*\d\.?) ?(ha|hectares?)$/.exec(s), b = new RegExp(`^([\\d., ]*\\d\\.?) ?(?:(?:square|sq\\.?) ${UW}|${UW} ?(?:²|2|squared))$`).exec(s), n = a || b ? numR((a || b)[1].trim()) : null; return n == null ? null : { v:n, u:a ? "ha" : uK(b[2] || b[3]) }; }
  function rdR(src){ const m = new RegExp(`^([\\d., ]*\\d\\.?) ?${UW}? ?(?:by|x|×|\\*) ?([\\d., ]*\\d\\.?) ?${UW}$`).exec(clR(src)); if(!m) return null; const a = numR(m[1].trim()), b = numR(m[3].trim()); return a == null || b == null ? null : { a, b, ua:m[2] ? uK(m[2]) : uK(m[4]), ub:uK(m[4]), same:!m[2] }; }

  /* things to cover. Sizes of made-up things are what you would usually find; the last ones are real places, and only their area is given */
  const TH = {
    sim:{ n:"a tiny phone SIM card", w:.012, h:.009 }, stamp:{ n:"a stamp", w:.04, h:.03 }, card:{ n:"a bank card", w:.085, h:.054 }, phone:{ n:"a phone", w:.07, h:.15 }, a4:{ n:"a sheet of A4 paper", w:.21, h:.297 }, desk:{ n:"a desk top", w:1.2, h:.6 }, door:{ n:"a door", w:.8, h:2 }, wboard:{ n:"a whiteboard", w:2.4, h:1.2 }, rug:{ n:"a rug", w:3, h:2 }, room:{ n:"a classroom floor", w:9, h:7 },
    court:{ n:"a netball court", w:30.5, h:15.25 }, pool:{ n:"an Olympic pool", w:50, h:25 }, block:{ n:"a house block", w:25, h:20 }, oval:{ n:"the MCG’s playing field", w:160, h:141, sh:"e" }, school:{ n:"a school’s grounds", w:250, h:200 }, farm:{ n:"a paddock", w:400, h:250 },
    cpark:{ n:"Centennial Park in Sydney", sq:1.89e6 }, lhi:{ n:"Lord Howe Island", sq:1.455e7 }, rnp:{ n:"the Royal National Park", sq:1.5094e8 }, nsw:{ n:"New South Wales", sq:8.0115e11 } };
  const thA = t => t.sq || (t.sh === "e" ? Math.PI / 4 : 1) * t.w * t.h, thW = t => t.sq ? Math.sqrt(t.sq) : t.w, thH = t => t.sq ? Math.sqrt(t.sq) : t.h, inU = (id, u) => cvA(+thA(TH[id]).toPrecision(12), "m", u), exA = id => TH[id].sh !== "e";
  /* the thing as an object in the picture */
  const thS = (id, o) => { const t = TH[id]; return Object.assign({ m:"un", W:thW(t), H:thH(t), sh:t.sh || "r", art:id, tx:[""] }, t.sq ? { sqn:1 } : {}, o || {}); };

  /* ---------------- what is drawn in the object: (left, top, width, height) in pixels ---------------- */
  const rcA = (x, y, w, h, f, s, o) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(.1, w))}" height="${f1(Math.max(.1, h))}"${o && o.r ? ` rx="${f1(o.r)}"` : ""} fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="${(o && o.sw) || 1.4}"` : ""}/>`, lnA = (x1, y1, x2, y2, s, w) => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${s}" stroke-width="${w || 1.4}"/>`, elA = (x, y, a, b, f, s, w) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${f || "none"}"${s ? ` stroke="${s}" stroke-width="${w || 1.4}"` : ""}/>`, wdA = (x, y, s, fs, o) => fs < 9.8 ? "" : `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(fs)}" text-anchor="${(o && o.a) || "middle"}" fill="${(o && o.c) || COL.muted}" style="font-family:var(--uiFont);font-weight:800">${s}</text>`;
  const ART = {
    sim:(x, y, w, h) => rcA(x, y, w, h, "#f1f5f9") + rcA(x + w * .22, y + h * .2, w * .56, h * .6, "#fcd34d", "#b45309", { r:w * .05 }) + [.4, .6].map(k => lnA(x + w * k, y + h * .2, x + w * k, y + h * .8, "#b45309", 1.2)).join("") + lnA(x + w * .22, y + h * .5, x + w * .78, y + h * .5, "#b45309", 1.2),
    stamp:(x, y, w, h) => rcA(x, y, w, h, "#fff7ed") + rcA(x + w * .08, y + h * .1, w * .84, h * .8, "#bae6fd", "#0369a1") + `<path d="M${f1(x + w * .08)} ${f1(y + h * .9)}L${f1(x + w * .36)} ${f1(y + h * .45)}L${f1(x + w * .55)} ${f1(y + h * .7)}L${f1(x + w * .7)} ${f1(y + h * .5)}L${f1(x + w * .92)} ${f1(y + h * .9)}Z" fill="#4d7c0f" opacity=".6"/>`,
    card:(x, y, w, h) => rcA(x, y, w, h, "#e0e7ff") + rcA(x, y + h * .16, w, h * .17, "#475569") + rcA(x + w * .09, y + h * .48, w * .15, h * .2, "#fcd34d", "#b45309", { r:3 }) + lnA(x + w * .09, y + h * .83, x + w * .62, y + h * .83, "#6366f1", 3),
    phone:(x, y, w, h) => rcA(x, y, w, h, "#1e293b") + rcA(x + w * .05, y + h * .04, w * .9, h * .92, "#dbeafe") + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => rcA(x + w * (.14 + .27 * (i % 3)), y + h * (.12 + .13 * Math.floor(i / 3)), w * .18, w * .18, ["#93c5fd", "#fca5a5", "#86efac", "#fde68a", "#c4b5fd"][i % 5], null, { r:w * .04 })).join(""),
    a4:(x, y, w, h) => rcA(x, y, w, h, "#ffffff") + [...Array(9).keys()].map(i => lnA(x + w * .12, y + h * (.14 + i * .085), x + w * (i % 4 === 3 ? .6 : .88), y + h * (.14 + i * .085), "#cbd5e1", 2)).join(""),
    desk:(x, y, w, h) => rcA(x, y, w, h, "#fde8c8") + rcA(x + w * .1, y + h * .3, w * .22, h * .4, "#fff", "#94a3b8") + rcA(x + w * .5, y + h * .25, w * .28, h * .42, "#64748b", null, { r:3 }),
    door:(x, y, w, h) => rcA(x, y, w, h, "#e7d3bb") + [.08, .54].map(k => rcA(x + w * .16, y + h * k, w * .68, h * .38, "none", "#a16207", { sw:1.8 })).join("") + elA(x + w * .9, y + h * .52, w * .045, w * .045, "#a16207"),
    wboard:(x, y, w, h) => rcA(x, y, w, h, "#ffffff") + `<path d="M${f1(x + w * .1)} ${f1(y + h * .4)}q${f1(w * .06)} ${f1(-h * .25)} ${f1(w * .12)} 0t${f1(w * .12)} 0t${f1(w * .12)} 0" fill="none" stroke="#2563eb" stroke-width="3"/>` + lnA(x + w * .1, y + h * .65, x + w * .4, y + h * .65, "#dc2626", 3),
    rug:(x, y, w, h) => rcA(x, y, w, h, "#fce7f3") + rcA(x + w * .05, y + h * .075, w * .9, h * .85, "none", "#be185d", { sw:2.4 }) + `<path d="M${f1(x + w / 2)} ${f1(y + h * .2)}L${f1(x + w * .8)} ${f1(y + h / 2)}L${f1(x + w / 2)} ${f1(y + h * .8)}L${f1(x + w * .2)} ${f1(y + h / 2)}Z" fill="#fbcfe8" stroke="#be185d" stroke-width="1.6"/>`,
    room:(x, y, w, h) => rcA(x, y, w, h, "#f8fafc") + [...Array(12).keys()].map(i => rcA(x + w * (.1 + .22 * (i % 4)), y + h * (.3 + .23 * Math.floor(i / 4)), w * 1.2 / 9, h * .6 / 7, "#fde8c8", "#c2a878", { r:2 })).join("") + rcA(x + w * .36, y + h * .05, w * 2.4 / 9, h * .025, "#94a3b8"),
    court:(x, y, w, h) => rcA(x, y, w, h, "#bfe3f5") + [1 / 3, 2 / 3].map(k => lnA(x + w * k, y, x + w * k, y + h, "#fff", 2.2)).join("") + elA(x + w / 2, y + h / 2, w * .015, w * .015, "none", "#fff", 2) + `<path d="M${f1(x)} ${f1(y + h / 2 - h * .321)}A${f1(h * .321)} ${f1(h * .321)} 0 0 1 ${f1(x)} ${f1(y + h / 2 + h * .321)}M${f1(x + w)} ${f1(y + h / 2 - h * .321)}A${f1(h * .321)} ${f1(h * .321)} 0 0 0 ${f1(x + w)} ${f1(y + h / 2 + h * .321)}" fill="none" stroke="#fff" stroke-width="2.2"/>`,
    pool:(x, y, w, h) => rcA(x, y, w, h, "#7dd3fc") + [...Array(9).keys()].map(i => lnA(x, y + h * (i + 1) / 10, x + w, y + h * (i + 1) / 10, "#fff", 1.4)).join(""),
    block:(x, y, w, h) => rcA(x, y, w, h, "#dcfce7") + rcA(x + w * .16, y + h * .2, w * .52, h * .5, "#fecaca", "#b91c1c") + lnA(x + w * .16, y + h * .45, x + w * .68, y + h * .45, "#b91c1c", 1.2) + rcA(x + w * .76, y + h * .5, w * .15, h * .5, "#e2e8f0") + elA(x + w * .85, y + h * .22, w * .06, w * .06, "#4ade80"),
    oval:(x, y, w, h) => elA(x + w / 2, y + h / 2, w / 2, h / 2, "#bbf7d0") + rcA(x + w / 2 - w * 25 / 160, y + h / 2 - w * 25 / 160, w * 50 / 160, w * 50 / 160, "none", "#fff", { sw:2 }) + rcA(x + w * .45, y + h * .485, w * .1, h * .03, "#e7d3a8"),
    school:(x, y, w, h) => rcA(x, y, w, h, "#dcfce7") + rcA(x + w * .08, y + h * .1, w * .34, h * .16, "#fed7aa", "#c2410c") + rcA(x + w * .08, y + h * .34, w * .14, h * .24, "#fed7aa", "#c2410c") + rcA(x + w * .28, y + h * .34, w * .14, h * .24, "#fed7aa", "#c2410c") + elA(x + w * .7, y + h * .62, w * .22, h * .28, "#bbf7d0", "#4d7c0f") + rcA(x + w * .1, y + h * .72, w * 30.5 / 250, h * 15.25 / 200, "#7dd3fc", "#fff") + rcA(x + w * .25, y + h * .72, w * 30.5 / 250, h * 15.25 / 200, "#7dd3fc", "#fff"),
    farm:(x, y, w, h) => rcA(x, y, w, h, "#ecfccb") + [...Array(5).keys()].map(i => lnA(x, y + h * (.18 + i * .16), x + w, y + h * (.12 + i * .16), "#bef264", 2)).join("") + elA(x + w * .74, y + h * .7, w * .09, h * .1, "#7dd3fc", "#0284c7") + [[.2, .3], [.26, .36], [.4, .24]].map(p => elA(x + w * p[0], y + h * p[1], w * .02, w * .02, "#4d7c0f")).join(""),
    cpark:(x, y, w, h) => rcA(x, y, w, h, "#dcfce7") + elA(x + w * .5, y + h * .5, w * .38, h * .38, "none", "#a8a29e", 3) + elA(x + w * .36, y + h * .6, w * .11, h * .07, "#7dd3fc") + elA(x + w * .6, y + h * .4, w * .09, h * .1, "#7dd3fc") + elA(x + w * .62, y + h * .68, w * .08, h * .05, "#7dd3fc"),
    lhi:(x, y, w, h) => rcA(x, y, w, h, "#d9f99d") + `<path d="M${f1(x + w * .15)} ${f1(y + h * .85)}L${f1(x + w * .4)} ${f1(y + h * .4)}L${f1(x + w * .55)} ${f1(y + h * .66)}L${f1(x + w * .7)} ${f1(y + h * .46)}L${f1(x + w * .88)} ${f1(y + h * .85)}Z" fill="#4d7c0f" opacity=".5"/>`,
    rnp:(x, y, w, h) => rcA(x, y, w, h, "#bbf7d0") + [[.2, .3], [.4, .5], [.66, .28], [.76, .66], [.3, .76]].map(p => `<path d="M${f1(x + w * p[0])} ${f1(y + h * (p[1] - .1))}l${f1(w * .06)} ${f1(h * .14)}h${f1(-w * .12)}z" fill="#15803d" opacity=".6"/>`).join(""),
    nsw:(x, y, w, h) => rcA(x, y, w, h, "#fef3c7") + `<path d="M${f1(x + w)} ${f1(y)}q${f1(-w * .12)} ${f1(h * .5)} 0 ${f1(h)}" fill="#bae6fd"/>`,
    /* something small inside one square of each unit, at its true size */
    s_mm:(x, y, w, h, z) => elA(x + w * .5, y + h * .5, w * .25, w * .25, "#cbd5e1") + wdA(x + w * .5, y + h * .5 + w * .25 + z * 1.2, "a grain of sand", z),
    s_cm:(x, y, w, h, z) => `<g transform="rotate(-24 ${f1(x + w * .56)} ${f1(y + h * .4)})">${elA(x + w * .56, y + h * .4, w * .3, w * .1, "#f5e6c8", "#c2a878")}</g>` + wdA(x + w * .56, y + h * .66, "a grain of rice", z),
    s_m:(x, y, w, h, z) => rcA(x + w * .46, y + h * .3, w * .21, h * .297, "#fff", "#94a3b8") + [...Array(6).keys()].map(i => lnA(x + w * .485, y + h * (.34 + i * .04), x + w * .645, y + h * (.34 + i * .04), "#cbd5e1", 1.6)).join("") + wdA(x + w * .565, y + h * .6 + z * 1.3, "a sheet of A4", z),
    s_km:(x, y, w, h, z) => [.2, .4, .6, .8].map(k => lnA(x, y + h * k, x + w, y + h * k, "#e2e8f0", 4) + lnA(x + w * k, y, x + w * k, y + h, "#e2e8f0", 4)).join("") + elA(x + w * .5, y + h * .5, w * .08, h * .0705, "#bbf7d0", "#4d7c0f") + wdA(x + w * .5, y + h * .5 + h * .0705 + z * 1.2, "the MCG", z)
  };
  ART.s_ha = (x, y, w, h, z) => ART.court(x + w * .14, y + h * .28, w * .305, h * .1525) + wdA(x + w * .2925, y + h * .4325 + z * 1.2, "a netball court", z) + ART.block(x + w * .6, y + h * .5, w * .25, h * .2) + wdA(x + w * .725, y + h * .7 + z * 1.2, "a house block", z);

  /* ---------------- where everything in one state stands ---------------- */
  const wdU = (s, fs) => txW(s, fs, "ui"), lbF = u => u * 1.2;
  function unL(Z, b, u){
    const s = Z.u ? sdU(Z.u) : 1, big = Z.fu ? sdU(Z.fu) : 0, tw = Z.tc ? Math.ceil(Z.tm ? Z.tm[0] : Z.tc) * s : 0, th = Z.tr ? Math.ceil(Z.tm ? Z.tm[1] : Z.tr) * s : 0; let bw = Math.max(Z.W, big, tw), bh = Math.max(Z.H, big, th), rx = 0; const rs = Z.rf ? sdU(Z.rf) : Z.gq ? Z.mx : 0;
    if(rs){ const g = Math.max(Z.W, rs) * .14; rx = bw + g; bw = rx + rs; bh = Math.max(bh, rs); }
    const wL = Z.wl || Z.ls ? txW(Z.wl || Z.ls, lbF(u)) + u * 1.3 : u * .7, nar = b.w < 440, wR = !nar && (Z.wr || Z.rr) ? txW(Z.wr || Z.rr, lbF(u)) + u * 1.5 : u * .7, bot0 = Z.lb || Z.cp || Z.sqn || nar && Z.rr ? u * 2.1 : u * .6, top = u * .4;
    const aw = Math.max(40, b.w - wL - wR), bot = !Z.zc && Z.gd && Z.u && s * Math.min(aw / bw, (b.h - bot0 - top) / bh) < 1.76 ? Math.max(bot0, u * (Z.sqn ? 3 : 2.2)) : bot0, ah = Math.max(40, b.h - bot - top);   // room to say how far apart the lines are
    if(Z.zc){ const k = Z.zk || 12, q = Math.min(aw, ah), S = q / (k * s * .97); return { S, x:b.x + wL + (aw - q) / 2, y:b.y + top + (ah + q) / 2, vw:q, vh:q, rx, s, wL }; }
    const S = Math.min(aw / bw, ah / bh); return { S, x:b.x + wL + (aw - bw * S) / 2, y:b.y + top + (ah + bh * S) / 2, vw:bw * S, vh:bh * S, rx, s, wL };
  }
  /* the lines over the picture */
  function unTx(sp, b, A, B, t, op){
    const u = Math.min(G.u, b.h / 11), fs = u * 1.42, n = Math.max((A.tx || []).length, (B.tx || []).length), lh = fs * 1.36; if(!n) return b; const z = (L, i) => { const q = (L.tx || [])[i]; return q == null ? ["", ""] : Array.isArray(q) ? q : [q, ""]; };
    for(let i = 0; i < n; i++){ const a = z(A, i), c = z(B, i), y = b.y + fs * .95 + i * lh, sm = a[0] === c[0], put = (q, k, o) => { if(q[0] && o > .02) sp.push(txS(k + i, b.x + b.w / 2, y, q[0], { fs:Math.min(fs, (b.w - u) / Math.max(1, txW(q[0], 1))), c:q[1] === "g" ? COL.ans : q[1] === "r" ? COL.red : COL.ink, fix:true, own:true, z:4, o:op * o })); }; if(sm) put(c, "ut", 1); else { if(t < 1) put(a, "ut", 1 - seg(t, 0, .4)); put(c, t < 1 ? "utn" : "ut", t < 1 ? seg(t, .6, 1) : 1); } }
    const h = n * lh + fs * .15; return { x:b.x, y:b.y + h, w:b.w, h:b.h - h };
  }
  const gridP = (x0, y0, x1, y1, X, Y, s, S) => { const p = s * S; let d = ""; const i0 = Math.max(1, Math.ceil(x0 / s - 1e-9)), i1 = Math.floor(x1 / s + 1e-9), j0 = Math.max(1, Math.ceil(y0 / s - 1e-9)), j1 = Math.floor(y1 / s + 1e-9); if(p < 2 || i1 - i0 > 900 || j1 - j0 > 900) return ""; for(let i = i0; i <= i1; i++) d += `M${f1(X(i * s))} ${f1(Y(y0))}V${f1(Y(y1))}`; for(let j = j0; j <= j1; j++) d += `M${f1(X(x0))} ${f1(Y(j * s))}H${f1(X(x1))}`; return d; };
  const GQC = { o:["#ffedd5", "#ea580c", "#9a3412"], p:["#ede9fe", "#7c3aed", "#5b21b6"] };
  function unS(sp, b0, A, B, t, o){
    const op = o && o.o != null ? o.o : 1; if(op < .02) return; const b1 = unTx(sp, b0, A, B, t, op), u = Math.min(G.u, b1.h / 11), a = unL(A, b1, u), c = A === B ? a : unL(B, b1, u), mx = k => lerp(a[k], c[k], t), n = (k, d) => lerp(A[k] == null ? d || 0 : +A[k], B[k] == null ? d || 0 : +B[k], t), id = `u${G.W | 0}x${G.card ? 1 : 0}${(o && o.k) || ""}`;
    const S = Math.exp(lerp(Math.log(a.S), Math.log(c.S), t)), x0 = mx("x"), y0 = mx("y"), vw = mx("vw"), vh = mx("vh"), X = x => x0 + x * S, Y = y => y0 - y * S, W = n("W"), H = n("H"), wx = Math.min(W, vw / S), wy = Math.min(H, vh / S), sh = B.sh || "r", zc = n("zc"), swp = (k, f) => { const p = A[k], q = B[k]; if(p === q || JSON.stringify(p) === JSON.stringify(q)) { if(q) f(q, 1, "", B); } else { if(p && t < 1) f(p, 1 - seg(t, 0, .4), "", A); if(q) f(q, t < 1 ? seg(t, .55, 1) : 1, t < 1 ? "n" : "", B); } };   // what goes keeps its name, so that the stage doesn’t put the new words in its place
    const shp = sh === "e" ? `<ellipse cx="${f1(X(W / 2))}" cy="${f1(Y(H / 2))}" rx="${f1(W * S / 2)}" ry="${f1(H * S / 2)}"` : `<rect x="${f1(X(0))}" y="${f1(Y(H))}" width="${f1(W * S)}" height="${f1(H * S)}"`, zF = Math.max(9.8, u * .82);
    let g = `<defs><clipPath id="${id}v"><rect x="${f1(x0 - 2)}" y="${f1(y0 - vh - 2)}" width="${f1(vw + 4)}" height="${f1(vh + 4)}"/></clipPath><clipPath id="${id}s">${shp}/></clipPath></defs><g clip-path="url(#${id}v)">`;
    /* the big square round something small */
    swp("fu", (U, on) => { const s = sdU(U); g += `<g opacity="${on.toFixed(2)}">${rcA(X(0), Y(s), s * S, s * S, "#eff6ff", "#2563eb", { sw:2.6 })}</g>`; sp.push(txS("ufu", X(0) + s * S - u * .5, Y(s) + u * 1.4, `1 ${UN[U].sq}`, { fs:u * 1.15, a:"end", cls:"ui", c:"#1e40af", fix:true, own:true, halo:false, z:3, o:op * on })); });
    g += `${shp} fill="#fff"/><g clip-path="url(#${id}s)">`;
    const ao = n("ao", 1); if(ao > .02) swp("art", (k, on) => { if(ART[k]) g += `<g opacity="${(on * ao).toFixed(2)}">${ART[k](X(0), Y(H), W * S, H * S, zF)}</g>`; });
    /* covered: big square by big square, a row at a time */
    const cv = n("cv"); if(cv > .02) g += `<g opacity="${(cv * .42).toFixed(2)}">${shp} fill="#3b82f6"/></g>`;
    const s1 = B.u ? sdU(B.u) : A.u ? sdU(A.u) : 0, sU = B.U ? sdU(B.U) : A.U ? sdU(A.U) : 0, fb = n("fb"); if(fb > 1e-9 && sU && s1){ const nx = Math.max(1, Math.round(W / sU - 1e-9)), N = Math.round(sU / s1); let r = ""; for(let j = 0; j < Math.ceil(fb - 1e-9); j++){ const f = clamp(fb - j, 0, 1) * N, fl = Math.floor(f + 1e-6), pt = f - fl, bx = (j % nx) * sU, by = Math.floor(j / nx) * sU; if(fl) r += rcA(X(bx), Y(by + fl * s1), sU * S, fl * s1 * S, "#bfdbfe"); if(pt > 1e-4) r += rcA(X(bx), Y(by + (fl + 1) * s1), pt * sU * S, s1 * S, "#bfdbfe"); } g += `<g opacity=".92">${r}</g>`; }
    const hr = n("hr"); if(hr > .001 && s1) g += rcA(X(0), Y(s1) - Math.max(0, 3.4 - s1 * S), hr * (sU || W) * S, Math.max(3.4, s1 * S), "#fdba74");
    /* the grid, for as long as the squares can be seen; every tenth line is darker */
    const gd = n("gd"); if(gd > .02 && s1){
      /* like graph paper: every line is there for as long as it can be seen, and every tenth one is only a little darker, so that nobody counts the big ones */
      const p = s1 * S, x9 = Math.min(wx, vw / S), y9 = Math.min(wy, vh / S), ln = (s, c, w, o) => { const d = o > .02 ? gridP(0, 0, x9, y9, X, Y, s, S) : ""; if(d) g += `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${(o * gd).toFixed(2)}"/>`; };
      ln(s1, "#2563eb", p > 14 ? 1.3 : p > 6 ? .9 : .55, p < 1.6 ? 0 : lerp(.42, .62, seg(p, 3, 9))); if(p < 14 && x9 / s1 > 19) ln(s1 * 10, "#1d4ed8", p < 1.6 ? 1 : .9, p < 1.6 ? .34 * seg(p * 10, 4, 12) : .42); if(p < .5) ln(s1 * 100, "#1d4ed8", 1.1, .5);
    }
    /* when the small lines are too close to see, the ones that are left say how far apart they are */
    const apO = s1 ? gd * (1 - seg(s1 * S, 1.45, 1.75)) * (1 - zc) : 0; if(apO > .02 && !G.card){ const s = s1 * S * 10 >= 5 ? s1 * 10 : s1 * 100; const lf = b1.w < 440 && (B.rr || A.rr); sp.push(txS("uap", lf || B.sqn ? X(0) : Math.min(X(W), x0 + vw), y0 + u * (B.sqn ? 2.65 : 2), `Lines are ${s < .01 ? p10(s, 3) + " mm" : s < 1 ? p10(s, 2) + " cm" : s < 1000 ? nV(s) + " m" : nV(s / 1000) + " km"} apart`, { fs:Math.max(9.8, u * .8), a:lf || B.sqn ? "start" : "end", cls:"ui", c:COL.muted, fix:true, own:true, halo:false, z:3, o:op * apO })); }
    if(sU && (W / sU > 1.01 || H / sU > 1.01)){ const d = gridP(0, 0, W, H, X, Y, sU, S); if(d) g += `<path d="${d}" stroke="${COL.line}" stroke-width="2.2" fill="none"/>`; }
    /* the first row counted, when the squares are big enough to hold a number */
    const nb = n("nb"); if(nb > .02 && s1 && s1 * S > 17){ const p = s1 * S, fs = Math.min(p * .5, u * 1.05); for(let i = 0; (i + .97) * s1 < Math.min(wx, vw / S) + 1e-9; i++) g += `<g opacity="${(nb * seg(p, 17, 24)).toFixed(2)}">${wdA(X((i + .5) * s1), Y(s1 * .5) + fs * .35, i + 1, Math.max(9.8, fs), { c:"#7c2d12" })}</g>`; }
    g += "</g>";
    /* things laid in rows inside a big square */
    const PK = B.pk || A.pk; if(PK){ const N = Math.max(0, lerp(A.pk ? A.pk.n : 0, B.pk ? B.pk.n : 0, t)), T = TH[PK.th], w = PK.rot ? T.h : T.w, h = PK.rot ? T.w : T.h; for(let i = 0; i < Math.ceil(N - 1e-6); i++){ const on = clamp(N - i, 0, 1), x = (i % PK.c) * w, y = Math.floor(i / PK.c) * h; g += `<g opacity="${on.toFixed(2)}">${ART[PK.th](X(x), Y(y + h), w * S, h * S, zF)}${rcA(X(x), Y(y + h), w * S, h * S, "none", COL.line, { sw:1.2 })}</g>`; } }
    g += `${shp} fill="none" stroke="${COL.ink}" stroke-width="2.6"/>`;
    /* whole squares laid over it, which can hang over the edge */
    const tc = n("tc"), tr = n("tr"); if(tc > .02 && s1){ const nr = Math.max(1, Math.ceil(tr - 1e-6)), nc = Math.ceil(tc - 1e-6); for(let j = 0; j < nr; j++) for(let i = 0; i < nc; i++){ const on = j ? clamp(tr - j, 0, 1) * clamp(tc - i, 0, 1) : clamp(tc - i, 0, 1); if(on < .02) continue; g += `<g opacity="${on.toFixed(2)}">${rcA(X(i * s1), Y((j + 1) * s1), s1 * S, s1 * S, "rgba(59,130,246,.26)", "#1d4ed8", { sw:2 })}</g>`; } }
    if(zc > .5) g += `<g opacity="${seg(zc, .5, 1).toFixed(2)}">${rcA(x0, y0 - vh, vw, vh, "none", COL.soft, { sw:1.4 })}</g>`;
    g += "</g>";
    /* one small square, picked out */
    const one = n("one"); if(one > .02 && s1){ const p = s1 * S, q = Math.max(p, 5), ex = X(0) + q, ey = Y(0) - q; g += `<g opacity="${one.toFixed(2)}">${rcA(X(0), ey, q, q, p < 9 ? COL.unk : "#fbcfe8", COL.unk, { sw:2.4 })}`; if(p < u * 4.6){ const w = wdU(`1 ${UN[B.u || A.u].sq}`, u * 1.05), tx = Math.min(ex + u * 1.5, x0 + vw - w - 6); g += `<path d="M${f1(tx - u * .15)} ${f1(ey - u * 1.05)}L${f1(ex + 3)} ${f1(ey - 3)}" stroke="${COL.unk}" stroke-width="2.2" fill="none"/>`; sp.push(txS("u1", tx, ey - u * .95, `1 ${UN[B.u || A.u].sq}`, { fs:u * 1.05, a:"start", cls:"ui", c:COL.unk, fix:true, own:true, z:3, bg:"rgba(255,255,255,.9)", o:op * one })); } else sp.push(txS("u1", X(0) + p / 2, Y(0) - p / 2 + u * .4, `1 ${UN[B.u || A.u].sq}`, { fs:u * 1.05, cls:"ui", c:"#9d174d", fix:true, own:true, halo:false, z:3, o:op * one })); g += "</g>"; }
    /* a square of the unit beside it, or squares made by hand */
    swp("rf", (U, on) => { const s = sdU(U), x = X(lerp(a.rx, c.rx, t)); g += `<g opacity="${on.toFixed(2)}">${rcA(x, Y(s), s * S, s * S, "#dbeafe", "#1d4ed8", { sw:2.4 })}</g>`; const w = `1 ${UN[U].sq}`, p = s * S, inn = p > wdU(w, u * 1.15) + 10 && p > u * 2; sp.push(txS("urf", x + p / 2, inn ? Y(s / 2) + u * .4 : Y(s) - u * .5, w, { fs:u * 1.15, cls:"ui", c:"#1e3a8a", fix:true, own:true, halo:!inn, z:3, o:op * on })); });
    G.gk = null; if(B.gq){ const x = X(c.rx); B.gq.forEach((q, i) => { if(!q) return; const p = Math.max(2, q.s * S), C = GQC[q.c]; g += rcA(x, Y(0) - p, p, p, q.on ? C[0] : "none", C[1], { sw:q.on ? 2.8 : 2.4 }); if(q.lab) sp.push(txS("uq" + i, x + p - 5, Y(0) - p + u * 1.15 + (q.dn || 0) * u * 1.3, q.lab, { fs:u * .98, a:"end", cls:"ui", c:C[2], fix:true, own:true, z:3, o:op })); if(q.hand){ G.gk = { x, y:Y(0), S, mx:B.mx }; sp.push(hdlS("gk", [x + p, Y(0) - p], C[1], u * .55)); } }); }
    sp.push(rawS("un", g, { z:1, o:op }));
    /* the lens: squares too small to see */
    const ln = n("ln"); if(ln > .02 && s1){ const r = Math.min(u * 3.1, b1.h * .2), rx = Math.min(X(W) + r + u * 1.1, b1.x + b1.w - r - 4), ry = Y(0) - r - 4, q = 13; let d = ""; for(let i = -r; i <= r; i += q) d += `M${f1(rx + i)} ${f1(ry - r)}V${f1(ry + r)}M${f1(rx - r)} ${f1(ry + i)}H${f1(rx + r)}`; const L = `<defs><clipPath id="${id}l"><circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(r)}"/></clipPath></defs><path d="M${f1(X(W) - 3)} ${f1(Y(0) - 3)}L${f1(rx - r * .7)} ${f1(ry + r * .7)}" stroke="${COL.line}" stroke-width="2"/>${rcA(X(W) - 6, Y(0) - 6, 6, 6, "#1d4ed8")}<circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(r)}" fill="#bfdbfe"/><g clip-path="url(#${id}l)"><path d="${d}" stroke="#1d4ed8" stroke-width="1.2"/></g><circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(r)}" fill="none" stroke="${COL.line}" stroke-width="3"/>`; sp.push(rawS("uln", L, { z:2, o:op * ln })); sp.push(txS("ulw", rx, ry - r - u * .5, "much closer", { fs:Math.max(9.8, u * .86), cls:"ui", c:COL.muted, fix:true, own:true, z:3, o:op * ln })); }
    /* words round the picture */
    const xr = Math.min(X(W), x0 + vw), yt = Math.max(Y(H), y0 - vh), br = (x1, y1, x2, y2) => `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
    swp("lb", (w, on, k) => { const y = y0 + u * .62, x1 = X(0), x2 = xr, l = lbF(u), tw = txW(w, l) + u * .8, xm = (x1 + x2) / 2, sm = x2 - x1 < tw + u * 1.6; sp.push(rawS("ulb" + k, `<path d="${br(x1, y - u * .3, x1, y + u * .3)}${br(x2, y - u * .3, x2, y + u * .3)}${sm ? br(x1, y, x2, y) : br(x1, y, xm - tw / 2, y) + br(xm + tw / 2, y, x2, y)}" stroke="${COL.soft}" stroke-width="2" fill="none"/>`, { z:1, o:op * on })); sp.push(txS("ulx" + k, xm, y + (sm ? u * 1.4 : l * .34), w, { fs:l, fix:true, own:true, z:3, o:op * on })); });
    swp("ls", (w, on, k, Z) => { const lh = Z.lh, x = X(0) - u * .62, y1 = y0, y2 = lh ? Math.max(yt, Y(lh)) : yt, l = lbF(u); sp.push(rawS("uls" + k, `<path d="${br(x - u * .3, y1, x + u * .3, y1)}${br(x - u * .3, y2, x + u * .3, y2)}${br(x, y1, x, y2)}" stroke="${COL.soft}" stroke-width="2" fill="none"/>`, { z:1, o:op * on })); sp.push(txS("uly" + k, x - u * .5, (y1 + y2) / 2 + l * .34, w, { fs:l, a:"end", fix:true, own:true, z:3, o:op * on })); });
    swp("rr", (w, on, k) => { if(b1.w < 440){ sp.push(txS("urx" + k, xr, y0 + u * 2, w, { fs:u * 1.05, a:"end", cls:"ui", c:"#9a3412", fix:true, own:true, z:3, o:op * on })); return; } const x = xr + u * .3, y = Y(0) - Math.max(1.7, s1 * S / 2), l = lbF(u) * .94; sp.push(rawS("urr" + k, `<path d="${br(x, y, x + u * .8, y - u * .2)}" stroke="#ea580c" stroke-width="2.4" fill="none"/>`, { z:1, o:op * on })); sp.push(txS("urx" + k, x + u * 1.05, y + l * .1, w, { fs:l, a:"start", cls:"ui", c:"#9a3412", fix:true, own:true, z:3, o:op * on })); });
    swp("mid", (w, on, k) => { const L = [].concat(w), l = Math.min(u * 1.7, (xr - X(0)) * .86 / Math.max(...L.map(q => txW(q, 1)))), f = Math.max(l, 10.5); L.forEach((q, i) => sp.push(txS("umd" + k + i, (X(0) + xr) / 2, (y0 + yt) / 2 + f * .35 + (i - (L.length - 1) / 2) * f * 1.5, q, { fs:f, c:"#1e3a8a", fix:true, own:true, bg:"rgba(255,255,255,.88)", z:3, o:op * on }))); });
    swp("cp", (C, on, k) => C.forEach((w, i) => { const x = i ? X(lerp(a.rx, c.rx, t)) + (B.gq || A.gq)[0].s * S / 2 : X(W / 2); sp.push(txS("ucp" + i + k, x, y0 + u * 1.7, w, { fs:u * 1.15, c:i ? GQC.p[2] : "#1e3a8a", fix:true, own:true, z:3, o:op * on })); }));
    const bl = n("bl"); if(bl > .02 && sU){ const p = sU * S, w = `1 ${UN[B.U || A.U].sq}`, inn = p > u * 3.4; if(!inn) sp.push(rawS("ubk", `<path d="M${f1(X(sU) + u * 1.1)} ${f1(Y(sU) - u * .9)}L${f1(X(sU) - 2)} ${f1(Y(sU) + 2)}" stroke="#1e3a8a" stroke-width="2.4"/>`, { z:2, o:op * bl })); sp.push(txS("ubl", inn ? X(sU / 2) : X(sU) + u * 1.2, inn ? Y(sU / 2) + u * .4 : Y(sU) - u * .8, w, { fs:u * 1.2, a:inn ? "middle" : "start", c:"#1e3a8a", fix:true, own:true, bg:"rgba(255,255,255,.92)", z:3, o:op * bl })); }
    const sqn = n("sqn"); if(sqn > .02 && !G.card) sp.push(txS("usq", X(0), y0 + u * 1.45, "Drawn as a square with the same area", { fs:Math.max(9.8, u * .84), a:"start", cls:"ui", c:COL.muted, fix:true, own:true, halo:false, z:3, o:op * sqn }));
    if(B.hf != null){ const y = Y(B.hf); G.hf = { y0:Y(0), y1:Y(B.H), x:X(B.W), S }; if(!G.card && t >= 1) sp.push(hdlS("hf", [X(B.W), y], "#1d4ed8", u * .55)); } else G.hf = null;
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a)), up1 = z => z.charAt(0).toUpperCase() + z.slice(1), jcp = z => JSON.parse(JSON.stringify(z));
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=≈] \d[\d\u202F.]*)+/g, m => m.length < 24 ? `<span class="nw0">${m}</span>` : m)).join("");
  /* how far, in the unit people would use · one line of working · how many of a unit */
  const fL = v => v < .01 ? `${nV(p10(v, 3))}\u00a0mm` : v < 1 ? `${nV(p10(v, 2))}\u00a0cm` : v < 1000 ? `${nV(v)}\u00a0m` : `${nV(p10(v, -3))}\u00a0km`, EL = t => `<span class="nw eqn eqE">${String(t).replace(" = ", " = <wbr>")}</span>`, mny = u => UN[u].many, N = nV;
  const PRS = ["cm|mm", "m|cm", "ha|m", "km|ha", "km|m"], prP = p => p.split("|"), sdW = U => U === "ha" ? "a hectare is 100\u00a0m along each side" : `1 ${U} is ${{ cm:"10\u00a0mm", m:"100\u00a0cm", km:"1000\u00a0m" }[U]}`, sdH = (U, u) => U === "km" && u === "ha" ? "1\u00a0km is 1000\u00a0m, and a hectare is 100\u00a0m along each side" : sdW(U);
  const UWD = { mm:"millimetres", cm:"centimetres", m:"metres", km:"kilometres" };
  const sqW = u => u === "ha" ? "hectares" : UN[u].sq;   // in a sentence
  /* the two sides of a thing, in one unit */
  const dimT = th => { const t = TH[th], u = Math.max(t.w, t.h) >= 1 ? "m" : "cm", f = x => nV(+(x / sdU(u)).toPrecision(9)); return `${f(t.w)}\u00a0${u} by ${f(t.h)}\u00a0${u}`; };
  const rwW = k => k === 1 ? "1 row" : `${nV(k)} rows`;
  /* in a sentence: a hectare, not 1\u00a0ha */
  const bgW = U => U === "ha" ? "a hectare" : `1 ${UN[U].sq}`, sqs = u => u === "ha" ? "hectares" : "squares";
  /* the squares of a drawing on a choice: c across, r up */
  const sqT = (c, r, k) => { const z = Math.min(k || 12, 108 / c, 60 / r), w = c * z, h = r * z, x0 = (120 - w) / 2, y0 = (66 - h) / 2; let d = ""; for(let i = 0; i <= c; i++) d += `M${(x0 + i * z).toFixed(1)} ${y0.toFixed(1)}v${h.toFixed(1)}`; for(let j = 0; j <= r; j++) d += `M${x0.toFixed(1)} ${(y0 + j * z).toFixed(1)}h${w.toFixed(1)}`; return `<svg viewBox="0 0 120 66" aria-hidden="true"><rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#bfdbfe"/><path d="${d}" stroke="#1d4ed8" stroke-width="1.3" fill="none" stroke-linecap="square"/></svg>`; };
  const FRW = { .5:"half", .25:"a quarter", .75:"three quarters", .1:"a tenth", .2:"a fifth" }, F2W = { .25:"a quarter", .0625:"a sixteenth", .01:"a hundredth", .04:"a twenty-fifth" };

  /* =====================================================================
     THE QUESTIONS. Every number is worked out from the sides or from the units, never typed in
     1  { k:"fi", U, u } how many small squares fill the big one? · { k:"sr", u, n, c, r } which one is 6\u00a0cm²? · { k:"pt", U, u, f } a part of it is covered · { k:"on", U, u } what did they count?
     2  { k:"dn", o, a, b, U, u } the sides, then the area in a smaller unit · { k:"up", o, a, b, u, U } or { k:"up", A, u, U } into a bigger unit · { k:"cd", v, U, u } an area with no sides · { k:"mx", o, a, U, b, u } two units · { k:"wr", i } what went wrong? · { k:"mk", o, U, u, a } a side is missing
     3  { k:"pu", i } which unit? · { k:"wu", i } the same thing three ways · { k:"rs", i } can it be right? · { k:"cp", A:[v, u], B:[v, u] } which is bigger?
     4  { k:"ho", th, u } about how many squares? · { k:"pk", th, U } how many fit? · { k:"pl", th } a real place
     ===================================================================== */
  const SR = [["cm", 6, 3, 2], ["cm", 8, 4, 2], ["m", 6, 3, 2], ["m", 10, 5, 2], ["cm", 10, 5, 2]];
  const DNL = { sweet:[["a sticker", 3, 2], ["an eraser", 5, 2], ["a name tag", 8, 5], ["a ticket", 6, 3], ["a label", 4, 3]], mild:[["a rug", 3, 2], ["a garden bed", 4, 2], ["a banner", 5, 1], ["a stage", 6, 4], ["a mat", 3, 1]], med:[["a table top", 1.5, .8], ["a window", 1.2, .9], ["a whiteboard", 2.4, 1.2], ["a notice board", 1.8, 1.1]] };
  const UP = { mild:[["a mat", 200, 150], ["a notice board", 200, 100], ["a banner", 400, 50], ["a rug", 300, 200]], med:[["a poster", 90, 50], ["a desk", 120, 60], ["a towel", 150, 80], ["a tray", 50, 40], ["a window", 80, 60]], spicy:[["a paddock", 400, 250], ["a school’s grounds", 250, 200], ["an orchard", 300, 150], ["a park", 150, 80], ["a sports field", 120, 70]] };
  const MX = [["a shelf", 2, "m", 45, "cm"], ["a ribbon", 3, "m", 5, "cm"], ["a hallway", 6, "m", 120, "cm"], ["a bench top", 3, "m", 60, "cm"], ["a bookmark", 15, "cm", 40, "mm"]];
  const MK = [["a paddock", "ha", "m", 50], ["a field", "ha", "m", 80], ["a vineyard", "ha", "m", 40], ["a table top", "m", "cm", 80], ["a garden bed", "m", "cm", 50]];
  /* slips. v and w: what it was and what was written; the right answer is worked out · se: what the wrong answer would look like */
  const WR = [
    { d:1, o:"a rug", a:3, b:2, U:"m", u:"cm", w:600, se:"600\u00a0cm² is a bit less than one sheet of A4 paper" },
    { v:5000, u:"m", U:"ha", w:50, se:"50\u00a0ha would be a square with sides of more than 700\u00a0m" },
    { d:1, v:4, U:"cm", u:"mm", w:40, se:"40\u00a0mm² isn’t even half of 1\u00a0cm²" },
    { d:1, v:2.5, U:"km", u:"ha", w:25, se:"25\u00a0ha is only a quarter of 1\u00a0km²" },
    { v:30000, u:"cm", U:"m", w:300, se:"300\u00a0m² is bigger than four classrooms" },
    { d:1, v:3, U:"ha", u:"m", w:300, se:"300\u00a0m² is smaller than a netball court" } ];
  /* which unit? ok: the ones people would use · bu: one that is far too big or too small */
  const PUh = [{ th:"door", C:["cm", "m", "ha"], ok:["m"], bu:"ha" }, { th:"stamp", C:["mm", "cm", "m"], ok:["cm", "mm"], bu:"m" }, { th:"room", C:["cm", "m", "km"], ok:["m"], bu:"km" }, { th:"card", C:["cm", "m", "ha"], ok:["cm"], bu:"m" }, { th:"rug", C:["mm", "m", "ha"], ok:["m"], bu:"ha" }, { th:"cpark", C:["cm", "ha", "km"], ok:["ha", "km"], bu:"cm" }, { th:"nsw", C:["m", "ha", "km"], ok:["km"], bu:"ha", y:"it is still a big number, but the others are much bigger." }, { th:"court", C:["cm", "m", "km"], ok:["m"], bu:"km" }];
  /* the same thing three ways, and two people who need it. The reason is about the person */
  const WU = [
    { th:"phone", C:["mm", "cm", "m"], A:{ t:"You are telling a friend how big it is", ok:["cm"], w:{ cm:"about 100 small squares, and you can picture that.", mm:"It is right, but 10\u202F500 of anything is hard to picture.", m:"It is right, but such a small part of 1 is hard to picture." } }, B:{ t:"You are ordering glass for 10\u202F000 phones, and the glass is sold in square metres", ok:["m"], w:{ m:"10\u202F000 × 0.0105 = 105, so you need 105\u00a0m².", cm:"You could, but then you would have to change it to square metres to order it.", mm:"You could, but then you would have to change it to square metres to order it." } } },
    { th:"card", C:["mm", "cm", "m"], l:"mild", A:{ t:"You are telling someone how much room it takes up in a wallet", ok:["cm"], w:{ cm:"about 46 small squares, and you can picture that.", mm:"It is right, but 4590 of anything is hard to picture.", m:"It is right, but such a small part of 1 is hard to picture." } }, B:{ t:"You are designing a picture for it, and the printer works in millimetres", ok:["mm"], w:{ mm:"it matches the measurements that the printer uses.", cm:"It would work, but the printer’s measurements are all in millimetres.", m:"It would work, but the printer’s measurements are all in millimetres." } } },
    { th:"desk", C:["mm", "cm", "m"], l:"mild", A:{ t:"You are choosing between two desks in a shop", ok:["cm", "m"], w:{ cm:"as long as both desks are in the same unit, you can compare them.", m:"as long as both desks are in the same unit, you can compare them.", mm:"It is right, but 720\u202F000 is hard to picture, and hard to say." } }, B:{ t:"You are painting 50 desks, and a tin of paint covers 12\u00a0m²", ok:["m"], w:{ m:"50 × 0.72 = 36, so you need 3 tins.", cm:"You could, but then you would have to change it to square metres to see how many tins.", mm:"You could, but then you would have to change it to square metres to see how many tins." } } },
    { th:"block", C:["cm", "m", "ha"], A:{ t:"You are selling the house block", ok:["m"], w:{ m:"500 squares that are 1\u00a0m along each side. People can pace that out.", cm:"It is right, but nobody can picture 5 million of anything.", ha:"It is right, but such a small part of 1 is hard to picture." } }, B:{ t:"You are planning a new suburb, and all of the land is measured in hectares", ok:["ha"], w:{ ha:"each block is 0.05\u00a0ha, so 20 of them make 1 ha.", m:"You could, but then you would have to change it to hectares to compare.", cm:"You could, but then you would have to change it to hectares to compare." } } },
    { th:"farm", C:["m", "ha", "km"], l:"spicy", A:{ t:"You are selling the paddock", ok:["ha"], w:{ ha:"10 is easy to say, and farm land is usually sold in hectares.", m:"It is right, but 100\u202F000 of anything is hard to picture.", km:"It is right, but a hectare gives a whole number that is easier to picture." } }, B:{ t:"You are spreading fertiliser, and the bag says 20 g for each square metre", ok:["m"], w:{ m:"100\u202F000 × 20 g = 2\u202F000\u202F000 g, and that is 2 tonnes.", ha:"You could, but the bag gives an amount for each square metre.", km:"You could, but the bag gives an amount for each square metre." } } },
    { th:"cpark", C:["m", "ha", "km"], l:"spicy", A:{ t:"You are writing a sign for the park gate", ok:["ha", "km"], w:{ ha:"189 is a number that people can read at a glance.", km:"1.89 is short, and people know how far a kilometre is.", m:"It is right, but nearly 2 million of anything is hard to picture." } }, B:{ t:"You are comparing it with a city, and the city’s area is in square kilometres", ok:["km"], w:{ km:"then both of them are in the same unit.", ha:"You could, but then one of them would have to be changed first.", m:"You could, but then one of them would have to be changed first." } } } ];
  /* can it be right? r: the unit it should be · is: what would be that size */
  const RS = [{ th:"door", w:"cm", r:"m", sm:1, is:"a small button" }, { th:"stamp", w:"m", r:"cm", is:"a small bedroom" }, { th:"desk", w:"ha", r:"m", is:"a school’s sports field" }, { th:"court", w:"cm", r:"m", sm:1, is:"a tea tray" }, { th:"a4", w:"m", r:"cm", is:"a big house block" }, { th:"farm", w:"m", r:"ha", sm:1, is:"a small bedroom" }];
  const CP = { med:[[[2, "m"], [15000, "cm"]], [[5, "cm"], [450, "mm"]], [[.3, "m"], [4000, "cm"]], [[1.2, "m"], [9500, "cm"]], [[60, "cm"], [6000, "mm"]]], spicy:[[[3, "ha"], [25000, "m"]], [[.2, "km"], [25, "ha"]], [[120, "ha"], [1.5, "km"]], [[.5, "km"], [50, "ha"]], [[.8, "ha"], [9000, "m"]]] };
  const HO = { sweet:[["rug", "m"], ["room", "m"], ["stamp", "cm"]], mild:[["a4", "cm"], ["door", "m"], ["card", "cm"], ["court", "m"], ["phone", "cm"]] };
  function mk1(l){
    if(l === "sweet") return Math.random() < .4 ? { k:"fi", U:"cm", u:"mm" } : (([u, n, c, r]) => ({ k:"sr", u, n, c, r }))(pick(SR)); if(l === "mild"){ const z = rnd(0, 3); return z === 0 ? { k:"fi", U:"m", u:"cm" } : z === 1 ? { k:"on", U:"m", u:"cm" } : z === 2 ? { k:"on", U:"cm", u:"mm" } : { k:"pt", U:"cm", u:"mm", f:pick([.5, .1, .2]) }; }
    if(l === "med"){ const z = rnd(0, 3); return z === 0 ? { k:"fi", U:"ha", u:"m" } : z === 1 ? { k:"fi", U:"km", u:"ha" } : { k:"pt", U:"m", u:"cm", f:pick([.5, .25, .75, .1, .2]) }; }
    const z = rnd(0, 3); return z === 0 ? { k:"fi", U:"km", u:"m" } : z === 1 ? { k:"on", U:"ha", u:"m" } : z === 2 ? { k:"pt", U:"ha", u:"m", f:pick([.5, .25, .75, .1, .2]) } : { k:"pt", U:"km", u:"ha", f:pick([.5, .1, .2]) };
  }
  const dnQ = (z, U, u) => ({ k:"dn", o:z[0], a:z[1], b:z[2], U, u }), upQ = (z, u, U) => ({ k:"up", o:z[0], a:z[1], b:z[2], u, U }), mxQ = z => ({ k:"mx", o:z[0], a:z[1], U:z[2], b:z[3], u:z[4] }), mkQ = z => ({ k:"mk", o:z[0], U:z[1], u:z[2], a:z[3] });
  function mk2(l){
    if(l === "sweet") return Math.random() < .6 ? dnQ(pick(DNL.sweet), "cm", "mm") : { k:"up", A:pick([200, 400, 700, 900, 1200]), u:"mm", U:"cm" }; if(l === "mild") return Math.random() < .6 ? dnQ(pick(DNL.mild), "m", "cm") : upQ(pick(UP.mild), "cm", "m");
    if(l === "med"){ const z = rnd(0, 4); return z === 0 ? dnQ(pick(DNL.med), "m", "cm") : z === 1 ? mxQ(pick(MX)) : z === 2 ? { k:"wr", i:pick([0, 2, 4]) } : z === 3 ? { k:"up", A:pick([25000, 6000, 4500, 12000, 3500]), u:"cm", U:"m" } : upQ(pick(UP.med), "cm", "m"); }
    const z = rnd(0, 4); return z === 0 ? upQ(pick(UP.spicy), "m", "ha") : z === 1 ? { k:"cd", v:pick([3.2, .8, 1.5, .25]), U:"km", u:"ha" } : z === 2 ? { k:"cd", v:pick([2.5, .4, 3.6, .06]), U:"ha", u:"m" } : z === 3 ? { k:"wr", i:pick([1, 3, 5]) } : mkQ(pick(MK));
  }
  function mk3(l){
    if(l === "sweet") return { k:"pu", i:rnd(0, PUh.length - 1) }; if(l === "mild") return Math.random() < .6 ? { k:"rs", i:rnd(0, RS.length - 1) } : { k:"wu", i:pick([1, 2]) }; const cp = z => ({ k:"cp", A:z[0].slice(), B:z[1].slice() });
    return l === "med" ? Math.random() < .5 ? { k:"wu", i:pick([0, 3]) } : cp(pick(CP.med)) : Math.random() < .45 ? { k:"wu", i:pick([4, 5]) } : cp(pick(CP.spicy));
  }
  function mk4(l){ if(l === "sweet" || l === "mild"){ const z = pick(HO[l]); return { k:"ho", th:z[0], u:z[1] }; } return l === "med" ? pick([{ k:"pk", th:"court", U:"ha" }, { k:"pk", th:"block", U:"ha" }, { k:"pk", th:"pool", U:"ha" }, { k:"pk", th:"a4", U:"m" }]) : { k:"pl", th:pick(["cpark", "lhi", "rnp"]) }; }
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = [mk1, mk2, mk3, mk4][tab - 1](l, set); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:{ k:"sr", u:"cm", n:6, c:3, r:2 }, mild:{ k:"fi", U:"m", u:"cm" }, med:{ k:"fi", U:"ha", u:"m" }, spicy:{ k:"pt", U:"ha", u:"m", f:.25 } },
    2:{ sweet:dnQ(DNL.sweet[0], "cm", "mm"), mild:dnQ(DNL.mild[0], "m", "cm"), med:upQ(UP.med[0], "cm", "m"), spicy:mkQ(MK[0]) },
    3:{ sweet:{ k:"pu", i:0 }, mild:{ k:"rs", i:0 }, med:{ k:"wu", i:0 }, spicy:{ k:"cp", A:[3, "ha"], B:[25000, "m"] } },
    4:{ sweet:{ k:"ho", th:"rug", u:"m" }, mild:{ k:"ho", th:"a4", u:"cm" }, med:{ k:"pk", th:"court", U:"ha" }, spicy:{ k:"pl", th:"cpark" } } };
  const OPEN = { 1:"mild", 2:"mild", 3:"med", 4:"med" }, DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? OPEN[t] : S.set.lev; return Object.assign(jcp(FIRST[t][l]), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const ST3 = false, outcomeOf = () => ST3 ? ["MA3-2DS-02", "Selects and uses the appropriate unit to calculate areas, including areas of rectangles"] : ["MA4-ARE-C-01", "Applies knowledge of area and composite area involving triangles, quadrilaterals and circles to solve problems"];
  /* what a question comes to: every picture, answer and check uses these */
  function derive(q){
    const R = {}, U = q.U, u = q.u; if(U && u){ R.n = nAl(U, u); R.N = nIn(U, u); R.sU = sdU(U); R.su = sdU(u); }
    switch(q.k){
      case "pt": R.rows = r6(q.f * R.n); R.c = r6(q.f * R.N); break;
      case "dn": R.a2 = p10(q.a * R.n, 0); R.b2 = p10(q.b * R.n, 0); R.A = p10(q.a * q.b, 0); R.A2 = p10(R.a2 * R.b2, 0); break;
      case "up": R.A = q.a ? p10(q.a * q.b, 0) : q.A; R.V = cvA(R.A, u, U); if(q.a){ R.a2 = +(q.a / R.n).toPrecision(12); R.b2 = +(q.b / R.n).toPrecision(12); } R.rows = +(R.A / R.n).toPrecision(12); break;
      case "cd": R.V = p10(q.v * R.N, 0); break;
      case "mx": R.a2 = p10(q.a * R.n, 0); R.b2 = +(q.b / R.n).toPrecision(12); R.As = p10(R.a2 * q.b, 0); R.Ab = p10(q.a * R.b2, 0); break;
      case "mk": R.b = +(R.N / q.a).toPrecision(12); break;
      case "wr": { const z = WR[q.i]; R.z = z; R.dn = !!z.d; R.A = z.a ? z.a * z.b : z.v; R.n = nAl(z.U, z.u); R.N = nIn(z.U, z.u); R.from = R.dn ? z.U : z.u; R.to = R.dn ? z.u : z.U; R.V = cvA(R.A, R.from, R.to); break; }
      case "pu": R.z = PUh[q.i]; R.th = R.z.th; break; case "wu": R.z = WU[q.i]; R.th = R.z.th; break; case "rs": R.z = RS[q.i]; R.th = R.z.th; R.v = inU(R.th, R.z.r); break;
      case "cp": { const [a, b] = [q.A, q.B]; R.u = UN[a[1]].e < UN[b[1]].e ? a[1] : b[1]; R.U = R.u === a[1] ? b[1] : a[1]; R.a = cvA(a[0], a[1], R.u); R.b = cvA(b[0], b[1], R.u); R.w = near(R.a, R.b) ? "c" : R.a > R.b ? "a" : "b"; R.ch = R.u === a[1] ? "B" : "A"; break; }
      case "ho": { const t = TH[q.th]; R.su = sdU(u); R.x = +(t.w / R.su).toPrecision(9); R.y = +(t.h / R.su).toPrecision(9); R.c = Math.max(1, Math.round(R.x)); R.r = Math.max(1, Math.round(R.y)); R.v = inU(q.th, u); R.ex = isInt(R.x) && isInt(R.y); break; }
      case "pk": { const t = TH[q.th]; R.sU = sdU(U); R.c = Math.floor(R.sU / t.w + 1e-9); R.r = Math.floor(R.sU / t.h + 1e-9); R.wh = R.c * R.r; R.v = R.sU * R.sU / thA(t); R.ex = near(R.v, R.wh); break; }
      case "pl": R.v = inU(q.th, "ha"); R.km = inU(q.th, "km"); R.mc = 1.8; R.t = R.v / R.mc; break;
    }
    return R;
  }
  const sig1 = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.round(v / p) * p; };

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [], fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({}, z || {})); };
  const Y = (words, why) => [words, Yes(why)];
  const live = (add, tip) => add("live", "Explore", tip, liveD()), ms = (n, o) => Object.assign(o, { ms:n });
  const callS = (add, q0, tip, st0, q, W) => add("gs", "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok:"a", why:{}, opts:shufBy(q0, Object.keys(W).map(k => [k, W[k]]), "gs") } });
  const temS = (add, q, opts, o) => add("tm", "What would you say?", "A student has a reason.", Object.assign({ ask:askD(q, opts) }, o || {}));

  /* ---------------- pictures ---------------- */
  /* one big square, and what fills it */
  const BG = (U, u, o) => Object.assign({ m:"un", W:sdU(U), H:sdU(U), U, u, one:1, art:"s_" + U, lb:lnT(1, U), ls:lnT(1, U), wl:`${nAl(U, u)} rows`, wr:`${nAl(U, u)} in a row`, tx:[""] }, o || {});
  /* v big squares, side by side and then up: whole numbers and parts */
  function TL(v, U, u, o){ const s = sdU(U), c = Math.max(1, Math.ceil(v - 1e-9)); if(c > 24) return Object.assign({ m:"un", W:Math.sqrt(v) * s, H:Math.sqrt(v) * s, u:U, gd:1, cv:1, tx:[""] }, o || {}); const nx = c <= 3 ? c : c <= 8 ? Math.ceil(c / 2) : Math.ceil(Math.sqrt(c * 1.5)); return Object.assign({ m:"un", W:nx * s, H:Math.ceil(c / nx) * s, U, u, gd:1, fb:v, tx:[""] }, o || {}); }
  /* a rectangle with its sides in U; the lines of the big squares are heavier */
  const longer = A => A.reduce((a, b) => txW(b, 1) > txW(a, 1) ? b : a, "");
  const RC = (a, b, U, u, o) => Object.assign({ m:"un", W:a * sdU(U), H:b * sdU(U), U, u, lb:lnT(a, U), ls:lnT(b, U), tx:[""] }, o || {});

  /* ---------------- tab 1: how many small squares fill the big one? ---------------- */
  function stepsFi(add, q, R, set){
    const { U, u } = q, { n, N:T } = R, M = mny(u), F = o => BG(U, u, o), W = { a:N(T), b:N(n === 1000 ? 10000 : n === 100 ? 1000 : 10), c:N(n === 10 ? 1000 : n) }, bg = `1 ${UN[U].sq}`, bw = bgW(U), lo = n / 10, half = `${n} in a row`, Z0 = n < 100 ? F({ gd:1, nb:1, one:0 }) : F({ zc:1, zk:12, gd:1, nb:1, one:0, lb:null, ls:null, art:null });
    if(set.what) callS(add, q, "", F(), `How many ${M} fill ${bw}?`, W);
    add("r1", "Fill one row", n < 100 ? `Start in the corner. Each square is ${lnT(1, u)} along the bottom.` : `This is one corner of it, up close. Each square is ${lnT(1, u)} along the bottom.`, { dur:n < 100 ? 700 : 1500, st0:Z0, ask:ms(2000, askD(`How many ${M} fit along the bottom of ${bw}?`, [Y(N(n), `${sdH(U, u)}.`), [N(lo), `${lo === 1 ? "One" : N(lo)} would only reach ${fL(lo * R.su)}.`], [N(n * 10), `${N(n * 10)} would reach ${fL(n * 10 * R.su)}. That is too far.`]])), stV:z => z === "a" ? F({ hr:1, gd:1, rr:half }) : Z0, fin:() => F({ hr:1, gd:1, rr:half }), w:[LINE(`One row: ${N(n)}`, { gate:"r1" })] });
    add("rw", "Now the rows", "Put another row on top, and another.", { ask:ms(2600, askD(`How many rows like this one will fill it?`, [Y(N(n), "it is a square, so it is as tall as it is wide."), [N(lo), `${lo === 1 ? "One row would" : `${N(lo)} rows would`} only reach ${fL(lo * R.su)} up the side.`], [N(n * 10), `${N(n * 10)} rows would go up ${fL(n * 10 * R.su)}. That is too far.`]])), stV:z => z === "a" ? F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }) : F({ hr:1, gd:1, rr:half }), fin:() => F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }), w:[LINE(`Rows: ${N(n)}`, { gate:"rw" })] });
    const E = `${bg} = ${aT(T, u)}`, AL = F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows`, tx:[[E, "g"]] });
    add("al", "Count them all", `${n} rows of ${n}.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(700, askD(`So how many ${M} fill ${bw}?`, [Y(N(T), `${N(n)} rows of ${N(n)}: ${N(n)} × ${N(n)}.`), [N(2 * n), `That adds ${n} and ${n}. There are ${n} rows with ${n} in each, so multiply.`], [N(n), "That is only the first row."]])), stV:z => z === "a" ? AL : F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }), fin:() => AL, w:[LINE(`${N(n)} × ${N(n)} = ${N(T)}`, { gate:"al" }), LINE(EL(`${bg} = ${aH(T, u)}`), { gate:"al", ans:true })] });
    if(set.what) add("wy", "Why isn’t it the same number?", `Look at one row, and at all of them.`, { dur:900, st0:F({ hr:1, gd:1, rr:half, tx:[""] }), ask:askD(U === "ha" ? `A hectare is 100\u00a0m along each side. So why isn’t it 100\u00a0m²?` : u === "ha" ? "10 hectares fit along 1 km. So why isn’t 1\u00a0km² the same as 10\u00a0ha?" : `1 ${U} = ${N(n)} ${u}. So why isn’t ${bg} = ${aH(n, u)}?`, [Y(`${N(n)} ${sqs(u)} only make the first row`, `there are ${N(n)} rows like it.`), ["Because you have to double it", `Twice ${N(n)} is only two rows.`], ["It is. They are the same", `${N(n)} ${sqs(u)} are only one ${n > 10 ? "thin " : ""}row of the picture.`]]), w:[SENT(U === "ha" || u === "ha" ? `A row is ${N(n)}, and there are ${N(n)} rows.` : `Along a side it is × ${N(n)}. For an area it is × ${N(n)} twice: once along, and once up.`, { gate:"wy" })] });
    if(set.tem){ const D = Object.assign(F({ W:2 * R.sU, H:2 * R.sU, one:0, art:null, lb:lnT(2, U), ls:lnT(2, U), wr:"" })); temS(add, U === "ha" ? "A student says that a square paddock with sides of 200\u00a0m is 2 ha. What would you say?" : `A student says that a square with sides of ${lnT(2, U)} is 2 ${UN[U].sq}. What would you say?`, [Y(`It is 4 ${UN[U].sq}: 2 rows of 2`, "both sides are twice as long."), ["That is right", `2 ${UN[U].sq} is only one of the two rows.`], [`It is 8 ${UN[U].sq}`, "Count the big squares: 2 rows of 2 makes 4."]], { st0:D }); }
    live(add, `Drag the blue dot to fill a big square, row by row.`);
  }
  /* ---------------- tab 1, Sweet: which one is 6\u00a0cm²? ---------------- */
  function stepsSr(add, q, R, set){
    const { u, n, c, r } = q, s = sdU(u), un = UN[u].sq, F = (a, b, o) => Object.assign({ m:"un", W:a * s, H:b * s, u, gd:1, tx:[""], wl:lnT(n, u) }, o || {}), O = { W:s, H:s, u, m:"un", one:1, tx:[""], wl:lnT(n, u) };
    add("wh", `Which one is ${n} ${un}?`, "Count the squares. More than one can be right.", { dur:700, st0:O, ask:Object.assign(ms(900, askD(`Each small square is 1 ${un}. Which one is ${n} ${un}? More than one can be right.`, [[`${n} squares in a row`, `Yes: ${n} squares. It is ${lnT(n, u)} by ${lnT(1, u)}.`, sqT(n, 1)], [`${r} rows of ${c} squares`, `Yes: ${n} squares. It is ${lnT(c, u)} by ${lnT(r, u)}.`, sqT(c, r)], [`${n} rows of ${n} squares`, `Count one row, and then the rows. That is ${n} rows of ${n}, so it is ${n * n} ${un}.`, sqT(n, n)]])), { also:["b"] }), stV:z => z === "a" ? F(n, 1, { cv:1 }) : z === "b" ? F(c, r, { cv:1 }) : F(n, n), fin:() => F(c, r, { cv:1 }), w:[LINE(`${n} squares: ${n} ${un}`, { gate:"wh" })] });
    add("nx", `What does ${n} ${un} tell you?`, "The little 2 says that you are counting squares.", { ask:askD(`What does “${n} ${un}” tell you?`, [Y(`${n} squares would cover it, and each one is ${lnT(1, u)} by ${lnT(1, u)}`, "it says how much is covered, not what shape it is."), [`It is ${lnT(n, u)} along each side`, `That is a length. A square with sides of ${lnT(n, u)} has ${n} rows of ${n}.`], ["It is a rectangle", `It could be any shape. ${n} squares can go anywhere, and they can be cut up.`]]), w:[SENT(`${n} ${un} means as much as ${n} squares cover, in any shape.`, { gate:"nx" })] });
    add("sq", "And the big square?", `Its sides are ${lnT(n, u)}.`, { dur:900, st0:F(n, n, { lb:lnT(n, u), ls:lnT(n, u) }), ask:ms(900, askD(`What is the area of a square with sides of ${lnT(n, u)}?`, [Y(`${n * n} ${un}`, `${n} rows of ${n}.`), [`${n} ${un}`, `That is only the first row.`], [`${4 * n} ${un}`, `${4 * n} ${u} is the distance round the edge. Count the squares that cover it.`]])), stV:z => F(n, n, { lb:lnT(n, u), ls:lnT(n, u), cv:z === "a" ? 1 : 0, tx:[z === "a" ? [`${n} × ${n} = ${n * n} ${un}`, "g"] : ""] }), fin:() => F(n, n, { lb:lnT(n, u), ls:lnT(n, u), cv:1, tx:[[`${n} × ${n} = ${n * n} ${un}`, "g"]] }), w:[LINE(EL(`${n} × ${n} = ${n * n} ${un}`), { gate:"sq", ans:true })] });
    if(set.tem) temS(add, `A student says that a shape with an area of ${n} ${un} has to have straight sides. What would you say?`, [Y("Any shape can have that area", "a puddle has an area. You can cut squares up to cover it."), ["That is right", "Squares can be cut up, so they can cover a shape with curved sides."], ["It has to be a square", `${n} squares can go in a row, or in ${r} rows of ${c}.`]]);
    live(add, "Drag the blue dot to fill a big square, row by row.");
  }
  /* ---------------- tab 1: part of it is covered ---------------- */
  function stepsPt(add, q, R, set){
    const { U, u, f } = q, { n, N:T, rows:k, c } = R, M = mny(u), bg = `1 ${UN[U].sq}`, bw = bgW(U), fw = FRW[f], F = o => BG(U, u, Object.assign({ art:null, one:0, gd:1 }, o || {})), P0 = F({ fb:f }), P1 = F({ fb:f, ls:`${rwW(k)}`, lh:f * R.sU, wl:`${n} rows` });
    add("wh", "All of it first", `Fill the whole of ${bw}.`, { dur:700, st0:P0, ask:ms(900, askD(`How many ${M} would cover all of ${bw}?`, [Y(N(T), `${N(n)} rows of ${N(n)}.`), [N(n), "That is only one row."], [N(2 * n), `That adds. There are ${N(n)} rows with ${N(n)} in each, so multiply.`]])), w:[LINE(EL(`${bg} = ${aH(T, u)}`), { gate:"wh" })] });
    add("rw", "Which rows?", `${up1(fw)} of the rows are covered.`, { ask:ms(900, askD(`How many rows is ${fw} of it?`, [Y(N(k), `${fw} of ${N(n)} rows.`), [N(n), "That is all of the rows."], [N(c), `That is how many squares. There are only ${N(n)} rows.`], [N(2 * k), `${N(2 * k)} rows would be twice as much.`]])), stV:z => z === "a" ? P1 : P0, fin:() => P1, w:[LINE(`${rwW(k)} of ${N(n)}`, { gate:"rw" })] });
    const E = `${N(f)} ${UN[U].sq} = ${aT(c, u)}`, A = Object.assign({}, P1, { tx:[[E, "g"]] }); add("al", "Count the squares", `${rwW(k)}, with ${N(n)} in each.`, { ask:ms(700, askD(`So how many ${M} is ${fw} of ${bw}?`, [Y(N(c), `${rwW(k)} of ${N(n)}.`), [N(k), `That is how many rows. There are ${N(n)} squares in each one.`], [N(k * k), `That is ${rwW(k)} of ${N(k)}. Every row still has ${N(n)}.`], [N(2 * c), `That would be ${N(2 * k)} rows.`]])), stV:z => z === "a" ? A : P1, fin:() => A, w:[LINE(EL(`${N(f)} ${UN[U].sq} = ${aH(c, u)}`), { gate:"al", ans:true })] });
    if(set.what && F2W[r6(f * f)]){ const w = lnT(f, U), d = r6(f * f), Q = F({ W:f * R.sU, H:f * R.sU, U:null, fu:U, lb:w, ls:w, gd:1 }), Q2 = Object.assign({}, Q, { cv:1 }); add("hs", f === .5 ? "What if you halve the sides?" : "What if you do that to the sides?", `Each side is ${fw} as long.`, { dur:1000, st0:Q, ask:ms(900, askD(`Is a square with sides of ${w} ${fw} of ${bw} as well?`, [Y(`No, it is ${F2W[d]}`, `it is ${fw} as wide and ${fw} as tall.`), [`Yes, because ${w} is ${fw} of ${lnT(1, U)}`, `Both sides are shorter, so it is less than ${fw} of the big square.`], ["You can’t tell", `You can. It is ${rwW(k)} of ${N(k)}, and ${bw} is ${N(n)} rows of ${N(n)}.`]])), stV:z => z === "a" ? Q2 : Q, fin:() => Q2, w:[SENT(`Sides of ${w} make ${aH(k * k, u)}. That is ${F2W[d]} of ${bw}.`, { gate:"hs" })] }); }
    if(set.tem) temS(add, `A student says ${fw} of ${bw} has to be a rectangle like the one in the picture. What would you say?`, [Y(`Any ${N(c)} of the squares would do`, "it is how many squares that matters, not where they are."), ["That is right", "Move some of the squares. It still takes the same number."], [`It has to be a square`, `${N(c)} squares can be in any shape.`]], { st0:A });
    live(add, "Drag the blue dot to fill a big square, row by row.");
  }
  /* ---------------- tab 1: someone counted only one row ---------------- */
  function stepsOn(add, q, R, set){
    const { U, u } = q, { n, N:T } = R, M = mny(u), bg = `1 ${UN[U].sq}`, F = o => BG(U, u, o), half = `${n} in a row`, H1 = F({ hr:1, gd:1, rr:half }), E = `${bg} = ${aT(T, u)}`, H2 = F({ hr:1, gd:1, rr:half, fb:1, ls:`${n} rows` }), H3 = Object.assign({}, H2, { tx:[[E, "g"]] });
    add("ct", "What did they count?", `They wrote ${bg} = ${aH(n, u)}.`, { dur:700, st0:F({ gd:1 }), ask:ms(1400, askD(`What did they count to get ${N(n)}?`, [Y("Only the squares along the bottom", `that is one row of ${N(n)}.`), ["All of the squares", `Cover the rest as well. There are many more than ${N(n)}.`], ["The squares round the edge", `There are ${N(4 * n - 4)} of those.`]])), stV:z => z === "a" ? H1 : F({ gd:1 }), fin:() => H1, w:[LINE(`One row: ${N(n)}`, { gate:"ct" })] });
    add("rw", "What did they miss?", "Look above the first row.", { ask:ms(2200, askD("How many rows are there altogether?", [Y(N(n), "it is as tall as it is wide."), [N(n / 10), n === 10 ? "That is the row they counted. Look above it." : `They would only reach ${fL(n / 10 * R.su)} up the side.`], [N(2), "Look how thin one row is. Two rows leave most of it empty."]])), stV:z => z === "a" ? H2 : H1, fin:() => H2, w:[LINE(`Rows: ${N(n)}`, { gate:"rw" })] });
    add("fx", "Put it right", `${N(n)} rows of ${N(n)}.`, { ask:ms(700, askD("What should they have written?", [Y(EL(`${bg} = ${aH(T, u)}`), `${N(n)} × ${N(n)} = ${N(T)}.`), [EL(`${bg} = ${aH(2 * n, u)}`), `That adds ${N(n)} and ${N(n)}. It is ${N(n)} rows of ${N(n)}.`], [EL(`${bg} = ${aH(T * 10, u)}`), `${N(n)} × ${N(n)} is ${N(T)}.`]])), stV:z => z === "a" ? H3 : H2, fin:() => H3, w:[LINE(EL(`${bg} = ${aH(T, u)}`), { gate:"fx", ans:true })] });
    if(set.what) add("wy", `Where is ${N(n)} right?`, "Think about lengths.", { ask:askD(`What is ${N(n)} the right number for?`, [Y(U === "ha" ? "The length of one side, in metres" : `A length: ${lnT(1, U)} = ${N(n)} ${u}`, "that is a line, not a square."), ["Nothing. It is just wrong", "It is right for the length of one side."], ["Half of the square", `Half of it is ${N(T / 2)} squares.`]]), w:[SENT(`Lengths: × ${N(n)}. Areas: × ${N(n)}, and × ${N(n)} again.`, { gate:"wy" })] });
    live(add, "Drag the blue dot to fill a big square, row by row.");
  }

  /* ---------------- tab 2: the sides first, then the area in a smaller unit ---------------- */
  function stepsDn(add, q, R, set){
    const { o, a, b, U, u } = q, { n, N:T, a2, b2, A, A2 } = R, ob = up1(o), th = o.replace(/^an? /, ""), wl = longer([lnT(b, U), lnT(b2, u)]), whl = isInt(a) && isInt(b), F = z => RC(a, b, U, u, Object.assign({ wl }, z || {})), P1 = F({ lb:lnT(a2, u), ls:lnT(b2, u), gd:1 }), P2 = Object.assign({}, P1, { cv:1, tx:[[`${N(a2)} × ${N(b2)} = ${aT(A2, u)}`, "g"]] }), P3 = F({ gd:1, tx:[`${N(a)} × ${N(b)} = ${aT(A, U)}`] }), P4 = Object.assign({}, P3, whl ? { fb:A } : { cv:1 }, { tx:[[`${aT(A, U)} = ${aT(A2, u)}`, "g"]] });
    if(set.what) add("gu", "More, or fewer?", "Think about the size of the squares.", { dur:700, st0:F(), ask:askD(`You are going to cover it with ${mny(u)}, not ${mny(U)}. Will the number be bigger or smaller?`, [Y("Bigger", "the squares are smaller, so it takes more of them."), [`Smaller, because ${UN[u].sq} is smaller`, "The squares are smaller, so you need more of them to cover it."], [`The same, because it is the same ${th}`, `The ${th} is the same size, but you are counting smaller squares.`]]), w:[SENT("Smaller squares, so more of them.", { gate:"gu" })] });
    add("sd", "Change the sides first", `${up1(sdW(U))}.`, { dur:700, st0:F(), ask:ms(1300, askD(`What are the sides in ${UWD[u]}?`, [Y(`${lnH(a2, u)} by ${lnH(b2, u)}`, `${lnH(1, U)} is ${lnH(n, u)}.`), [n === 10 ? `${lnH(a * 100, u)} by ${lnH(b * 100, u)}` : `${lnH(r6(a * 10), u)} by ${lnH(r6(b * 10), u)}`, `${lnH(1, U)} is ${lnH(n, u)}, not ${lnH(n === 10 ? 100 : 10, u)}.`], [`${lnH(a2, u)} by ${lnH(b, u)}`, "Both sides have to change."]])), stV:z => z === "a" ? P1 : F(), fin:() => P1, w:[LINE(EL(`${lnH(a, U)} by ${lnH(b, U)}`)), LINE(EL(`${lnH(a2, u)} by ${lnH(b2, u)}`), { gate:"sd" })] });
    add("ar", "Now the area", `${lnT(a2, u)} along, and ${lnT(b2, u)} up.`, { ask:ms(900, askD(`What is the area in ${UN[u].sq}?`, [Y(aH(A2, u), `${N(a2)} × ${N(b2)}.`), [aH(p10(A * n, 0), u), `That is ${N(A)} × ${N(n)}. Both sides changed, so it is × ${N(n)}, and × ${N(n)} again.`], [aH(p10(a2 + b2, 0), u), "That adds the sides. The area is rows of squares, so multiply."]])), stV:z => z === "a" ? P2 : P1, fin:() => P2, w:[LINE(EL(`${N(a2)} × ${N(b2)} = ${aH(A2, u)}`), { gate:"ar", ans:true })] });
    add("ot", "Check it the other way", `Find the area in ${UN[U].sq}, and change that.`, { dur:900, st0:P3, ask:ms(whl ? 2200 : 900, askD(`It is ${aH(A, U)}. How many ${UN[u].sq} is that?`, [Y(EL(`${N(A)} × ${N(T)} = ${N(A2)}`), `1 ${UN[U].sq} holds ${N(n)} rows of ${N(n)}.`), [EL(`${N(A)} × ${N(n)} = ${N(p10(A * n, 0))}`), `${N(n)} is only one row of 1 ${UN[U].sq}.`], [EL(`${N(A)} ÷ ${N(T)} = ${N(+(A / T).toPrecision(9))}`), "Smaller squares, so there are more of them. Multiply."]])), stV:z => z === "a" ? P4 : P3, fin:() => P4, w:[LINE(EL(`${N(A)} × ${N(T)} = ${N(A2)}`), { gate:"ot" }), LINE(EL(`${aH(A, U)} = ${aH(A2, u)}`), { gate:"ot" })] });
    if(set.tem) temS(add, `A student says you only have to change one side, because ${lnT(a2, u)} by ${lnT(b, U)} is the same ${th}. What would you say?`, [Y(`It is the same ${th}, but you can’t multiply ${N(a2)} by ${N(b)}`, `the pieces would be ${lnH(1, u)} by ${lnH(1, U)}, and they aren’t squares.`), [`That is right, so the area is ${aH(p10(a2 * b, 0), u)}`, `Those pieces are ${lnH(1, u)} by ${lnH(1, U)}. They aren’t ${mny(u)}.`], [`${lnT(a2, u)} by ${lnT(b, U)} is a different ${th}`, `It is the same size: ${lnH(a2, u)} is ${lnH(a, U)}.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2: into a bigger unit ---------------- */
  function stepsUp(add, q, R, set){
    const { a, b, u, U } = q, { n, N:T, A, V, rows:k } = R, sided = !!a, o = q.o || "a shape", ob = sided ? up1(o) : "It", less = V < 1, wl = sided ? longer([lnT(b, u), lnT(R.b2, U === "ha" ? "m" : U), `${n} rows`]) : `${n} rows`, fits = sided && a * R.su <= R.sU + 1e-9 && b * R.su <= R.sU + 1e-9, F = z => sided ? Object.assign({ m:"un", W:a * R.su, H:b * R.su, u, gd:1, lb:lnT(a, u), ls:lnT(b, u), wl, tx:[""] }, z || {}) : BG(U, u, Object.assign({ art:null, gd:1, wl, fb:0 }, z || {})), T1 = o2 => TL(V, U, u, Object.assign({ wl, lb:V <= 1 ? lnT(1, U) : null }, o2 || {})), big = `1 ${UN[U].sq}`, cmpP = sided ? F(fits ? { fu:U } : { rf:U }) : BG(U, u, { art:null, gd:1, wl }), VA = [[`${aT(A, u)} = ${aT(V, U)}`, "g"]], P9 = T1({ tx:VA, ls:less && isInt(k) ? `${rwW(k)}` : null, lh:less ? V * R.sU : 0 });
    if(sided) add("ar", "The area first", `Use the sides that you have.`, { dur:700, st0:F(), ask:ms(700, askD(`What is the area in ${UN[u].sq}?`, [Y(aH(A, u), `${N(a)} × ${N(b)}.`), [aH(a + b, u), "That adds the sides. Multiply to count the squares."], [aH(2 * (a + b), u), `${N(2 * (a + b))} ${u} is the distance round the edge.`]])), stV:z => z === "a" ? F({ cv:1, tx:[`${N(a)} × ${N(b)} = ${aT(A, u)}`] }) : F(), fin:() => F({ cv:1, tx:[`${N(a)} × ${N(b)} = ${aT(A, u)}`] }), w:[LINE(EL(`${N(a)} × ${N(b)} = ${aH(A, u)}`), { gate:"ar" })] });
    if(set.what || !sided) add("gu", `More, or less, than ${big}?`, `${big} is ${aH(T, u)}.`, { dur:900, st0:cmpP, ask:askD(`Is ${aH(A, u)} more or less than ${big}?`, near(V, 1) ? [Y("It is the same", `${big} is ${aH(T, u)}.`), ["More", `${big} is ${aH(T, u)} too.`], ["Less", `${big} is ${aH(T, u)} too.`]] : [Y(less ? "Less" : "More", `${big} is ${aH(T, u)}, and ${N(A)} is ${less ? "less" : "more"} than that.`), [less ? "More" : "Less", `${big} is ${aH(T, u)}. ${N(A)} is ${less ? "less" : "more"} than that.`], [`You can’t tell from ${N(A)}`, `You can, if you know that ${big} is ${aH(T, u)}.`]]), w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"gu" })] });
    if(less && isInt(k) && k >= 1) add("rw", `Put them in rows of ${N(n)}`, `One row of ${big} holds ${N(n)}.`, { ask:ms(1700, askD(`Put the ${N(A)} squares into ${big}, in rows of ${N(n)}. How many rows do they fill?`, [Y(N(k), `${N(A)} ÷ ${N(n)} = ${N(k)}.`), [N(p10(k * 10, 0)), `${N(p10(k * 10, 0))} rows of ${N(n)} would be ${N(p10(A * 10, 0))} squares.`], [N(+(k / 10).toPrecision(9)), `${N(+(k / 10).toPrecision(9))} rows of ${N(n)} would only be ${N(+(A / 10).toPrecision(9))} squares.`]])), stV:z => z === "a" ? T1({ ls:`${rwW(k)}`, lh:V * R.sU }) : cmpP, fin:() => T1({ ls:`${rwW(k)}`, lh:V * R.sU }), w:[LINE(`${rwW(k)} out of ${N(n)}`, { gate:"rw" })] });
    add("de", `So how many ${sqW(U)}?`, less ? `All ${N(n)} rows would be ${big}.` : `${big} takes ${N(T)}.`, { ask:ms(1500, askD(`What is ${aH(A, u)} in ${sqW(U)}?`, [Y(aH(V, U), less && isInt(k) && k >= 1 ? `${N(k)} of the ${N(n)} rows: ${N(A)} ÷ ${N(T)}.` : `${N(A)} ÷ ${N(T)}.`), [aH(+(A / n).toPrecision(9), U), `That is ÷ ${N(n)}, and ${N(n)} is only one row of ${big}. Divide by ${N(T)}.`], [aH(p10(V * 10, 0), U), `${aH(p10(V * 10, 0), U)} would be ${aH(p10(A * 10, 0), u)}.`], [aH(A, U), "The number can’t stay the same. The squares are bigger, so it takes fewer."]])), stV:z => z === "a" ? P9 : less && isInt(k) && k >= 1 ? T1({ ls:`${rwW(k)}`, lh:V * R.sU }) : cmpP, fin:() => P9, w:[LINE(EL(`${N(A)} ÷ ${N(T)} = ${N(V)}`), { gate:"de" }), LINE(EL(`${aH(A, u)} = ${aH(V, U)}`), { gate:"de", ans:true })] });
    if(sided && set.what){ const ha = U === "ha", x = R.a2, y = R.b2, G2 = F({ lb:ha ? `${N(x)} squares` : lnT(x, U), ls:ha ? N(y) : lnT(y, U), U, gd:0, wl:"", tx:[""] }), G3 = Object.assign({}, G2, { cv:1, tx:[[`${N(x)} × ${N(y)} = ${aT(V, U)}`, "g"]] }), bad = +(x * b).toPrecision(9); add("ck", "Check it with the sides", ha ? "A hectare is 100\u00a0m along each side." : `Change the sides to ${UWD[U]} first.`, { dur:900, st0:G2, ask:ms(800, askD(ha ? `${lnH(a, u)} is ${N(x)} hectares along, and ${lnH(b, u)} is ${N(y)} up. What does that make?` : `The sides are ${lnH(x, U)} and ${lnH(y, U)}. What does that make?`, [Y(EL(`${N(x)} × ${N(y)} = ${N(V)}`), `that is ${aH(V, U)} again.`), [EL(`${N(x)} × ${N(b)} = ${N(bad)}`), "Both sides have to be in the same unit."], [EL(`${N(x)} + ${N(y)} = ${N(+(x + y).toPrecision(9))}`), "Multiply the sides. Adding gives half of the distance round the edge."]])), stV:z => z === "a" ? G3 : G2, fin:() => G3, w:[LINE(EL(`${N(x)} × ${N(y)} = ${aH(V, U)}`), { gate:"ck" })] }); }
    if(!sided && set.what) add("ck", "Does it make sense?", "Think about the size of the squares.", { ask:askD("Why is the number smaller now?", [Y("The squares are bigger, so it takes fewer of them", "nothing was taken away. The area is the same."), ["The shape got smaller", "The shape is the same. Only the squares have changed."], ["It isn’t. It should be bigger", "Bigger squares, so fewer of them."]]) });
    if(set.tem) temS(add, `A student says ${aH(A, u)} must be big, because ${N(A)} is a big number. What would you say?`, [Y("It depends on how big the squares are", `it is only ${aH(V, U)}.`), ["That is right", `It is the same as ${aH(V, U)}. The number changes with the unit.`], [`${N(A)} isn’t a big number`, "It can be. But you can’t say how big the shape is until you know the unit."]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2, Spicy: an area with no sides, into a smaller unit ---------------- */
  function stepsCd(add, q, R, set){
    const { v, U, u } = q, { n, N:T, V } = R, big = `1 ${UN[U].sq}`, P0 = TL(v, U, u, { fb:0, gd:0, one:1 }), P1 = TL(v, U, u, {}), P2 = Object.assign({}, P1, { tx:[[`${aT(v, U)} = ${aT(V, u)}`, "g"]] });
    if(set.what) add("gu", "More, or fewer?", "Think about the size of the squares.", { dur:700, st0:P0, ask:askD(`Change ${aH(v, U)} to ${sqW(u)}. Will the number be bigger or smaller?`, [Y("Bigger", `${UN[u].nm} is smaller than ${UN[U].nm}, so it takes more of them.`), ["Smaller", `${up1(UN[u].nm)} is smaller, so you need more of them.`], ["The same", "The land is the same size, but the squares aren’t."]]), w:[SENT("Smaller squares, so more of them.", { gate:"gu" })] });
    add("in", `What is in ${big}?`, `${up1(sdH(U, u))}.`, { dur:500, st0:P0, ask:ms(500, askD(`How many ${sqW(u)} are in ${big}?`, [Y(N(T), `${N(n)} rows of ${N(n)}.`), [N(n), "That is only one row."], [N(T * 10), `${N(n)} × ${N(n)} is ${N(T)}.`]])), w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"in" })] });
    add("al", "Now all of it", `${v < 1 ? "Part of one of them" : `${N(v)} of them`}.`, { ask:ms(1700, askD(`So what is ${aH(v, U)} in ${sqW(u)}?`, [Y(aH(V, u), `${N(v)} × ${N(T)}.`), [aH(p10(v * n, 0), u), `That is × ${N(n)}, for one row. Multiply by ${N(T)}.`], [aH(+(v / T).toPrecision(9), u), "That divides. Smaller squares, so there are more of them."]])), stV:z => z === "a" ? P2 : P0, fin:() => P2, w:[LINE(EL(`${N(v)} × ${N(T)} = ${N(V)}`), { gate:"al" }), LINE(EL(`${aH(v, U)} = ${aH(V, u)}`), { gate:"al", ans:true })] });
    if(set.what) add("ck", "Check it backwards", `Start with ${aH(V, u)}.`, { ask:askD(`How can you check that ${aH(V, u)} is right?`, [Y(`Divide it by ${N(T)}, and see if you get ${N(v)}`, "changing back undoes it."), [`Divide it by ${N(n)}`, `That gives ${N(+(V / n).toPrecision(9))}. There are ${N(T)} in ${big}, not ${N(n)}.`], ["You can’t check it", "You can. Change it back again."]]), w:[LINE(EL(`${N(V)} ÷ ${N(T)} = ${N(v)}`), { gate:"ck" })] });
    if(set.tem) temS(add, `A student says ${big} = ${N(n)} ${UN[u].sq}, because there are ${N(n)} along a side. What would you say?`, [Y(`${N(n)} is only the first row`, `there are ${N(n)} rows, so it is ${N(T)}.`), ["That is right", `Fill the rest of the square: there are ${N(n)} rows.`], [`It should be ${N(2 * n)}`, `Two sides don’t make a square full. ${N(n)} rows of ${N(n)} do.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2, Medium: two different units ---------------- */
  function stepsMx(add, q, R, set){
    const { o, a, U, b, u } = q, { n, N:T, a2, b2, As, Ab } = R, ob = up1(o), wl = longer([lnT(b, u), lnT(b2, U)]), F = z => Object.assign({ m:"un", W:a * R.sU, H:b * R.su, u, lb:lnT(a, U), ls:lnT(b, u), wl, tx:[""] }, z || {}), pu = F({ lb:lnT(a2, u), gd:1 }), pU = F({ ls:lnT(b2, U) }), bw = z => z === "a" ? pu : z === "b" ? pU : F(), un1 = () => S.votes.un === "b" ? pU : pu, AN = () => Object.assign({}, un1(), { cv:1, tx:[[S.votes.un === "b" ? `${N(a)} × ${N(b2)} = ${aT(Ab, U)}` : `${N(a2)} × ${N(b)} = ${aT(As, u)}`, "g"]] });
    add("mu", "Look at the units first", "One side is in one unit, and the other side is in another.", { dur:700, st0:F(), ask:askD(`Can you multiply ${N(a)} by ${N(b)} to get the area?`, [Y("No. The two sides are in different units", `each piece would be ${lnH(1, U)} by ${lnH(1, u)}, and that isn’t a square.`), [`Yes. It is ${aH(p10(a * b, 0), U)}`, `That would be ${lnH(a, U)} by ${lnH(b, U)}.`], [`Yes. It is ${aH(p10(a * b, 0), u)}`, `That would be ${lnH(a, u)} by ${lnH(b, u)}.`]]), w:[SENT("Both sides have to be in the same unit, so that the pieces are squares.", { gate:"mu" })] });
    add("un", "Choose a unit", "Either one will do, if both sides use it.", { ask:Object.assign(ms(900, askD("Which sides could you use? More than one can be right.", [Y(`${lnH(a2, u)} and ${lnH(b, u)}`, `both sides are in ${UWD[u]}.`), Y(`${lnH(a, U)} and ${lnH(b2, U)}`, `both sides are in ${UWD[U]}.`), [`${lnH(n === 100 ? p10(a * 10, 0) : p10(a * 100, 0), u)} and ${lnH(b, u)}`, `${lnH(1, U)} is ${lnH(n, u)}, so ${lnH(a, U)} is ${lnH(a2, u)}.`]])), { also:["b"] }), stV:bw, fin:() => pu, w:[LINE(() => S.votes.un === "b" ? EL(`${lnH(a, U)} by ${lnH(b2, U)}`) : EL(`${lnH(a2, u)} by ${lnH(b, u)}`), { gate:"un" })] });
    add("ar", "Now the area", "Multiply the two sides.", { dur:500, st0:un1, ask:Object.assign(ms(900, askD(`What is the area of the ${o.replace(/^an? /, "")}? More than one can be right.`, [Y(aH(As, u), `${N(a2)} × ${N(b)}, in ${mny(u)}.`), Y(aH(Ab, U), `${N(a)} × ${N(b2)}, in ${mny(U)}.`), [aH(As, U), `${N(As)} is how many ${mny(u)}.`]])), { also:["b"] }), stV:z => z === "a" || z === "b" ? AN() : un1(), fin:AN, w:[LINE(EL(`${N(a2)} × ${N(b)} = ${aH(As, u)}`), { gate:"ar", ans:true }), LINE(EL(`${N(a)} × ${N(b2)} = ${aH(Ab, U)}`), { gate:"ar", ans:true })] });
    add("eq", "Are they the same?", `${aH(As, u)}, and ${aH(Ab, U)}.`, { ask:askD(`Are ${aH(As, u)} and ${aH(Ab, U)} the same area?`, [Y("Yes", `1 ${UN[U].sq} is ${aH(T, u)}, and ${N(As)} ÷ ${N(T)} = ${N(Ab)}.`), [`No. ${N(As)} is much more`, `There are more of them because the squares are smaller.`], [`No. It should be ${aH(+(As / n).toPrecision(9), U)}`, `That is ÷ ${N(n)}. There are ${N(T)} in 1 ${UN[U].sq}.`]]), w:[LINE(EL(`${aH(As, u)} = ${aH(Ab, U)}`), { gate:"eq" })] });
    if(set.tem) temS(add, `A student says the area is ${N(p10(a * b, 0))} “${U}-${u}”. What would you say?`, [Y(`You could count pieces that are ${lnH(1, U)} by ${lnH(1, u)}, but nobody measures area like that`, "squares are used so that everyone means the same thing."), [`That is right, so it is ${aH(p10(a * b, 0), u)}`, `Those pieces aren’t ${mny(u)}. Each one is ${lnH(1, U)} long.`], ["You can’t cover it with pieces like that", `You can. They just aren’t squares.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2: what went wrong? ---------------- */
  function stepsWr(add, q, R, set){
    const { z, n, N:T, A, V, dn, from, to } = R, U = z.U, u = z.u, big = `1 ${UN[U].sq}`, S0 = `${aT(A, from)} = ${aT(z.w, to)}`, E = `${aT(A, from)} = ${aT(V, to)}`, B = dn ? A : V, P = o => z.a ? RC(z.a, z.b, U, u, o) : TL(B, U, u, Object.assign({ lb:null }, o || {})), P0 = P({ gd:0, fb:0, tx:[[S0, "r"]] }), P1 = P({ gd:1, fb:z.a ? 0 : 0, tx:[[S0, "r"]] }), P2 = P({ gd:1, fb:B, tx:[[E, "g"]] }), one = BG(U, u, { art:null, hr:1, gd:1, rr:`${n} in a row` });
    add("se", "Could it be right?", "Think about how big the answer would be.", { dur:700, st0:P0, ask:askD(`They wrote ${EL(`${aH(A, from)} = ${aH(z.w, to)}`)}. Does it make sense?`, [Y("No", `${z.se}.`), ["Yes, it makes sense", `${up1(z.se)}.`], ["You can’t tell without a calculator", `You can. ${up1(z.se)}.`]]) });
    add("wh", "What did they do?", `${big} is ${N(n)} rows of ${N(n)}.`, { dur:800, st0:Object.assign({}, one, { hr:0, rr:null }), ask:ms(1200, askD("What went wrong?", [Y(`They used ${N(n)}, and that is only one row`, dn ? `each ${UN[U].sq} has ${N(n)} rows of ${N(n)}, so it is × ${N(T)}.` : `each ${UN[U].sq} takes ${N(n)} rows of ${N(n)}, so it is ÷ ${N(T)}.`), [dn ? "They should have divided" : "They should have multiplied", dn ? "Smaller squares, so there are more of them. Multiplying was right." : "Bigger squares, so there are fewer of them. Dividing was right."], ["They left out the sides", `You don’t need the sides if you know what is in ${big}.`]])), stV:v => v === "a" ? one : Object.assign({}, one, { hr:0, rr:null }), fin:() => one, w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"wh" })] });
    add("fx", "Put it right", dn ? `Multiply by ${N(T)}.` : `Divide by ${N(T)}.`, { dur:700, st0:P1, ask:ms(1600, askD(`What is ${aH(A, from)} in ${UN[to].sq}?`, [Y(aH(V, to), `${N(A)} ${dn ? "×" : "÷"} ${N(T)}.`), [aH(p10(V * 10, 0), to), `Count the zeros again: it is ${dn ? "×" : "÷"} ${N(T)}.`], [aH(+(V / 10).toPrecision(9), to), `Count the zeros again: it is ${dn ? "×" : "÷"} ${N(T)}.`]])), stV:v => v === "a" ? P2 : P1, fin:() => P2, w:[LINE(EL(`${N(A)} ${dn ? "×" : "÷"} ${N(T)} = ${N(V)}`), { gate:"fx" }), LINE(EL(`${aH(A, from)} = ${aH(V, to)}`), { gate:"fx", ans:true })] });
    if(set.what) add("wy", `Where does ${N(n)} belong?`, "Think about lengths.", { ask:askD(`When would you ${dn ? "multiply" : "divide"} by ${N(n)}?`, [Y(U === "ha" ? "For one row of a hectare, not all of it" : u === "ha" ? "For one row of 1\u00a0km², not all of it" : `For a length: ${lnT(1, U)} = ${lnT(n, u)}`, U === "ha" || u === "ha" ? `there are ${N(n)} rows.` : "a line, not a square."), ["Never", U === "ha" || u === "ha" ? `It is right for one row.` : `It is right for lengths: ${lnT(1, U)} = ${lnT(n, u)}.`], ["For half of the area", `Half of ${big} is ${N(T / 2)} squares.`]]) });
    live(add, "Make a rectangle, and see it in both units.");
  }
  /* ---------------- tab 2, Spicy: one side is missing ---------------- */
  function stepsMk(add, q, R, set){
    const { o, U, u, a } = q, { N:T, n, b } = R, big = `1 ${UN[U].sq}`, bw = bgW(U), th = o.replace(/^an? /, ""), wl = longer([lnT(n, u), lnT(a, u)]), P0 = BG(U, u, { art:null, one:0, gd:1, cv:1, wl, wr:"", lb:lnT(n, u), ls:lnT(n, u) }), F = z => Object.assign({ m:"un", W:b * R.su, H:a * R.su, u, gd:1, cv:1, lb:"?", ls:lnT(a, u), wl, tx:[""] }, z || {}), F2 = F({ lb:lnT(b, u), tx:[[`${N(a)} × ${N(b)} = ${aT(T, u)}`, "g"]] }), oth = (h => [[25, 400], [20, 500], [40, 250], [80, 125], [50, 200]].filter(z => !z.includes(a) && !z.includes(b))[h % 3])(hsh(o + a));
    add("hm", `What is ${bw}?`, `Think of a square with sides of ${lnT(n, u)}.`, { dur:700, st0:P0, ask:askD(`How many ${UN[u].sq} is ${bw}?`, [Y(N(T), `${N(n)} rows of ${N(n)}.`), [N(n), "That is only one row."], [N(4 * n), `${N(4 * n)} ${u} is the distance round a square that size.`]]), w:[LINE(EL(`${big} = ${aH(T, u)}`), { gate:"hm" })] });
    add("ln", "Now the other side", `Keep the same area, and make it ${lnT(a, u)} wide.`, { dur:1300, st0:F(), ask:ms(700, askD(`${N(a)} × what makes ${N(T)}?`, [Y(lnH(b, u), `${N(T)} ÷ ${N(a)} = ${N(b)}.`), [lnH(n, u), `${N(a)} × ${N(n)} is only ${N(a * n)}.`], [lnH(2 * n - a, u), `${N(a)} × ${N(2 * n - a)} is ${N(a * (2 * n - a))}. That isn’t ${N(T)}.`]])), stV:z => z === "a" ? F2 : F(), fin:() => F2, w:[LINE(EL(`${N(T)} ÷ ${N(a)} = ${N(b)}`), { gate:"ln" }), LINE(EL(`${lnH(b, u)} by ${lnH(a, u)}`), { gate:"ln", ans:true })] });
    add("sh", `Is it still ${bw}?`, "It isn’t a square now.", { ask:askD(`It isn’t a square. Is it still ${bw}?`, [Y("Yes", `${big} is ${aH(T, u)}, in any shape.`), [`No. ${up1(U === "ha" ? "a hectare" : big)} is ${lnH(n, u)} by ${lnH(n, u)}`, `That is one way to make it. ${N(b)} × ${N(a)} is ${N(T)} as well.`], ["No. It is longer, so it is bigger", "It is longer, but it is narrower too."]]), w:[SENT(`${up1(bw)} is an amount, not a shape.`, { gate:"sh" })] });
    if(set.what){ const [x, y] = oth; add("an", "Another one", `Which of these is ${bw} too?`, { dur:300, ask:ms(1200, askD(`Which one is ${bw} as well?`, [Y(`${lnH(y, u)} by ${lnH(x, u)}`, `${N(y)} × ${N(x)} = ${N(T)}.`), [`${lnH(n + 10, u)} by ${lnH(n - 10, u)}`, `${N(n + 10)} × ${N(n - 10)} is ${N((n + 10) * (n - 10))}. That is close, but not quite.`], [`${lnH(2 * n, u)} by ${lnH(2 * n, u)}`, `That is ${N(4)} times as much.`]])), stV:z => z === "a" ? Object.assign({}, F2, { W:y * R.su, H:x * R.su, lb:lnT(y, u), ls:lnT(x, u), tx:[[`${N(x)} × ${N(y)} = ${aT(T, u)}`, "g"]] }) : F2, fin:() => Object.assign({}, F2, { W:y * R.su, H:x * R.su, lb:lnT(y, u), ls:lnT(x, u), tx:[[`${N(x)} × ${N(y)} = ${aT(T, u)}`, "g"]] }), w:[LINE(EL(`${lnH(y, u)} by ${lnH(x, u)}`), { gate:"an" })] }); }
    if(set.tem) temS(add, `A student says the ${th} needs the same amount of fence as a square that is ${bw}. What would you say?`, [Y("It has the same area, but it is further round", `round the square is ${N(4 * n)} ${u}. Round this one is ${N(2 * (a + b))} ${u}.`), ["That is right, because the area is the same", `Work it out: ${N(4 * n)} ${u} round the square, and ${N(2 * (a + b))} ${u} round this one.`], ["It needs less, because it is narrower", `It is narrower, but it is longer. It is ${N(2 * (a + b))} ${u} round.`]]);
    live(add, "Make a rectangle, and see it in both units.");
  }

  /* ---------------- tab 3: which unit, and why? ---------------- */
  const rvh = v => v >= 100 ? Math.round(v) : +v.toPrecision(3), VAL = (th, u) => inU(th, u), nmTh = th => TH[th].n, theT = th => { const n = TH[th].n; return /^an? /.test(n) ? "the " + n.replace(/^an? /, "") : n; };
  /* the thing, with a square of the unit beside it, on it, or round it */
  function unP(th, u, o){ const t = TH[th], w = thW(t), h = thH(t), s = sdU(u), r = s / Math.max(w, h); const z = thS(th, { u:null, tx:[""] }); if(r > 40) z.mid = `1 ${UN[u].sq} is far bigger`; else if(r > 1.02) z.fu = u; else { z.u = u; z.ao = .55; const x = w / s, y = h / s, hang = (Math.abs(x - Math.round(x)) > 1e-9 || Math.abs(y - Math.round(y)) > 1e-9) && x < 6 && y < 6 && !t.sq; if(hang){ z.tc = Math.ceil(x - 1e-9); z.tr = Math.ceil(y - 1e-9); z.tm = [z.tc, z.tr]; z.ao = .8; } else z.gd = 1; z.one = r < .5 && !hang ? 1 : 0; if(r < 1 / 2000) z.ln = 1; } return Object.assign(z, o || {}); }
  function stepsPu(add, q, R, set){
    const z = R.z, th = z.th, T = theT(th), ok = z.ok, C = z.C, best = ok[0], v = VAL(th, best), F = thS(th), sm = u => UN[u].e < UN[best].e, A = u => { const x = VAL(th, u); return ok.includes(u) ? z.y || `it is ${aH(rvh(x), u)}, and you can picture that.` : sm(u) ? `It would be ${aH(rvh(x), u)}. That is right, but it is too many to picture.` : `The square is far too big. ${up1(T)} is only ${aH(+x.toPrecision(2), u)}.`; }, L = [...ok, ...C.filter(c => !ok.includes(c))], id = u => "abc"[L.indexOf(u)], U1 = v2 => unP(th, L["abc".indexOf(v2)]), two = ok.length > 1, sides = !TH[th].sq, vv = rvh(v);
    add("wh", "Which unit?", two ? "More than one can be right." : "Which square would you use to cover it?", { dur:700, st0:F, ask:Object.assign(ms(900, askD(`Which unit would you use for ${nmTh(th)}?${two ? " More than one can be right." : ""}`, L.map(u => ok.includes(u) ? Y(UN[u].sq, A(u)) : [UN[u].sq, A(u)]))), two ? { also:[id(ok[1])] } : {}), stV:U1, fin:() => U1("a"), w:[SENT(() => `Use ${UN[L["abc".indexOf(S.votes.wh)]] && ok.includes(L["abc".indexOf(S.votes.wh)]) ? UN[L["abc".indexOf(S.votes.wh)]].sq : UN[best].sq} for ${nmTh(th)}.`, { gate:"wh" })] });
    add("hm", "How many squares?", sides ? `${up1(T)} is ${dimT(th)}.` : "Think about how big one square is.", { dur:500, st0:() => U1("a"), ask:ms(500, askD(`Which is right for ${nmTh(th)}?`, [Y(aH(vv, best), sides ? `${N(+(TH[th].w / sdU(best)).toPrecision(9))} × ${N(+(TH[th].h / sdU(best)).toPrecision(9))}${near(vv, VAL(th, best)) ? ` = ${N(vv)}` : ` is about ${N(vv)}`}.` : `${N(vv)} squares that are ${lnT(1, best)} along each side.`), [aH(p10(vv * 100, 0), best), "That is 100 times too much."], [aH(+(vv / 100).toPrecision(9), best), "That is only a hundredth of it."]])), stV:v2 => unP(th, best, v2 === "a" ? { tx:[[aT(vv, best), "g"]] } : {}), fin:() => unP(th, best, { tx:[[aT(vv, best), "g"]] }), w:[LINE(EL(aH(vv, best)), { gate:"hm", ans:true })] });
    const bu = z.bu, inB = cvA(vv, bu, best), big = UN[bu].e > UN[best].e; add("bu", `What if they write ${UN[bu].sq}?`, "The number is the same. Only the unit is wrong.", { ask:askD(`Someone writes that ${T} is ${aH(vv, bu)}. What would that mean?`, [Y(big ? "It would be far too big" : "It would be far too small", `${aH(vv, bu)} is ${aH(inB, best)}.`), ["The same thing. It is the number that matters", `${aH(vv, bu)} is ${aH(inB, best)}, not ${aH(vv, best)}.`], [big ? "It would be too small" : "It would be too big", `${up1(UN[bu].nm)} is ${big ? "bigger" : "smaller"} than ${UN[best].nm}, so it would be much ${big ? "bigger" : "smaller"}.`]]), w:[SENT(`An area needs its unit: ${N(vv)} on its own could be any size.`, { gate:"bu" })] });
    if(set.tem) temS(add, "A student says the smallest unit is always the best, because it is the most exact. What would you say?", [Y("Use the unit that people can picture, and that fits the job", "a small unit gives a big number, and most of its figures don’t help."), ["That is right", `A door would be ${aH(VAL("door", "mm"), "mm")}. Would that help anyone?`], ["The biggest unit is always the best", "A stamp would be a tiny part of 1\u00a0km²."]]);
    live(add, "Choose a thing, and a unit to measure it with.");
  }
  /* ---------------- tab 3: the same thing three ways ---------------- */
  function stepsWu(add, q, R, set){
    const z = R.z, th = z.th, T = theT(th), C = z.C, vals = C.map(u => aH(VAL(th, u), u)), F = thS(th), mid = C.map(u => aT(VAL(th, u), u)), bigN = vals[0], bigU = vals[2];
    add("sm", "Three ways to say it", `Each one is the area of ${T}.`, { dur:700, st0:F, ask:ms(700, askD(`${vals[0]}, ${vals[1]} and ${vals[2]}. Which is the biggest?`, [Y("None of them. They are the same", `it is the same ${/^the /.test(T) ? T.slice(4) : "place"}, covered with squares of different sizes.`), [bigN, "The number is the biggest, but the squares are the smallest."], [bigU, "The square is the biggest, but there is only a part of one."].map((s, i) => i && VAL(th, C[2]) >= 1 ? "The square is the biggest, but there are fewer of them." : s)])), stV:v => v === "a" ? thS(th, { mid }) : F, fin:() => thS(th, { mid }), w:[LINE(EL(`${vals[0]} = ${vals[1]}`), { gate:"sm" }), LINE(EL(`${vals[1]} = ${vals[2]}`), { gate:"sm" })] });
    const who = (id, t, P, tip) => { const L = [...P.ok, ...C.filter(c => !P.ok.includes(c))], idx = v => L["abc".indexOf(v)]; add(id, t, tip, { dur:500, st0:F, ask:Object.assign(ms(900, askD(`${P.t}. Which would you use?${P.ok.length > 1 ? " More than one can be right." : ""}`, L.map(u => P.ok.includes(u) ? Y(aH(VAL(th, u), u), P.w[u]) : [aH(VAL(th, u), u), P.w[u]]))), P.ok.length > 1 ? { also:["b"] } : {}), stV:v => unP(th, idx(v), { tx:[[aT(VAL(th, idx(v)), idx(v)), P.ok.includes(idx(v)) ? "g" : ""]] }), fin:() => unP(th, L[0], { tx:[[aT(VAL(th, L[0]), L[0]), "g"]] }), w:[SENT(() => { const x = idx(S.votes[id]); const y = P.ok.includes(x) ? x : L[0]; return `${id === "s1" ? "To describe it" : "For the job"}: ${aH(VAL(th, y), y)}`; }, { gate:id, ans:id === "s2" })] }); };
    who("s1", "Who is it for?", z.A, "Say why, not just which one."); who("s2", "Now it is for a job", z.B, "The best unit can change.");
    add("wy", "So how do you choose?", "All three were right.", { ask:askD("How do you choose a unit for an area?", [Y("Think about who it is for, and what they will do with it", "then choose the unit that makes it easy for them."), ["Always use the one with the smallest number", `Then it would be ${vals[2]} every time, whoever it is for.`], ["There is only one right unit for each thing", "All three were right. The reason decides which one is best."]]), w:[SENT("The reason decides the unit.", { gate:"wy" })] });
    if(set.tem) temS(add, `A student says ${vals[0]} is more exact than ${vals[1]}. What would you say?`, [Y("They are exactly the same area", "a bigger number doesn’t make it more exact."), ["That is right", `Change one into the other. You get the same area.`], [`${vals[1]} is more exact`, "Neither one is. They are the same."]]);
    live(add, "Choose a thing, and a unit to measure it with.");
  }
  /* ---------------- tab 3: can it be right? ---------------- */
  function stepsRs(add, q, R, set){
    const z = R.z, th = z.th, T = theT(th), v = rvh(R.v), W = `${N(v)} ${UN[z.w].sq}`, F = thS(th), other = ["mm", "cm", "m", "ha", "km"].find(u => u !== z.w && u !== z.r && UN[u].e < UN[z.r].e) || "km", oth2 = other === "mm" && z.w === "cm" ? "mm" : other, far = z.sm ? "small" : "big", sq2 = VAL(th, z.r);
    add("cn", "Could it be right?", `Picture ${UN[z.w].nm}.`, { dur:700, st0:F, ask:askD(`Can ${T} be ${N(v)}\u00a0${UN[z.w].sq}?`, [Y(`No. That is far too ${far}`, `${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}.`), [`No. That is far too ${z.sm ? "big" : "small"}`, `${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}, and ${T} is much ${z.sm ? "bigger" : "smaller"}.`], ["Yes, that is about right", `${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}, and ${T} is much ${z.sm ? "bigger" : "smaller"}.`]]), w:[SENT(`${N(v)}\u00a0${UN[z.w].sq} is about the size of ${z.is}.`, { gate:"cn" })] });
    add("fx", "Which unit makes it right?", `Keep the ${N(v)}.`, { ask:ms(900, askD(`${N(v)} what? Which unit makes it right?`, [Y(UN[z.r].sq, `cover it with ${mny(z.r)}, and it takes about ${N(v)}.`), [UN[oth2].sq, `That would be far too ${UN[oth2].e < UN[z.r].e ? "small" : "big"}: ${aH(cvA(v, oth2, z.r), z.r)}.`], ["No unit does. The number is wrong", `Try ${UN[z.r].sq}, and picture the squares on it.`]])), stV:x => x === "a" ? unP(th, z.r, { tx:[[aT(v, z.r), "g"]] }) : F, fin:() => unP(th, z.r, { tx:[[aT(v, z.r), "g"]] }), w:[LINE(EL(aH(v, z.r)), { gate:"fx", ans:true })] });
    if(!TH[th].sq){ const x = +(TH[th].w / sdU(z.r)).toPrecision(9), y = +(TH[th].h / sdU(z.r)).toPrecision(9), ha = z.r === "ha"; add("ck", "Check it with the sides", `${up1(T)} is ${dimT(th)}.`, { ask:askD(ha ? `${dimT(th)}. How many hectares is that?` : `What do you multiply to check it in ${UN[z.r].sq}?`, [Y(EL(`${N(x)} × ${N(y)}`), `that is ${near(x * y, v) ? "" : "about "}${N(v)}${ha ? ", because a hectare is 100\u00a0m along each side" : ""}.`), [EL(`${N(p10(x * 100, 0))} × ${N(y)}`), "The two sides have to be in the same unit."], [EL(`${N(x)} + ${N(y)}`), "Adding the sides doesn’t count squares."]]), w:[LINE(EL(`${N(x)} × ${N(y)} ${near(x * y, v) ? "=" : "≈"} ${aH(v, z.r)}`), { gate:"ck" })] }); }
    if(set.what) add("hw", "How can you tell?", "You don’t need to measure.", { ask:askD("How can you check that an area makes sense, without measuring?", [Y("Picture one square of that unit next to the thing", "then ask if that many of them would cover it."), ["Look at how big the number is", `${N(v)} was the right number. It was the unit that was wrong.`], ["You can’t", "You can. You know about how big one square is."]]) });
    if(set.tem) temS(add, `A student says the unit doesn’t matter, because ${N(v)} is right. What would you say?`, [Y(`${aH(v, z.w)} and ${aH(v, z.r)} are very different`, "the unit says how big each square is."), ["That is right", `Then ${T} would be about the size of ${z.is}.`], ["It only matters in maths", "It matters to anyone who has to paint it, buy it or build it."]]);
    live(add, "Choose a thing, and a unit to measure it with.");
  }
  /* ---------------- tab 3: which is bigger? ---------------- */
  function stepsCp(add, q, R, set){
    const [a, b] = [q.A, q.B], { u, U, w } = R, tA = aH(a[0], a[1]), tB = aH(b[0], b[1]), n = nAl(U, u), T = nIn(U, u), chg = a[1] === U ? a : b, oth = chg === a ? b : a, V = cvA(chg[0], U, u), W = { a:tA, b:tB, c:"They are the same" }, sA = Math.sqrt(cvA(a[0], a[1], "m")), sB = Math.sqrt(cvA(b[0], b[1], "m")), mx = Math.max(sA, sB), P0 = BG(U, u, { art:null, gd:1, one:1, wr:"", wl:lnT(1, U) }), inA = aT(R.a, u), inB = aT(R.b, u);
    if(set.what) add("gs", "What do you think?", "There is no need to be sure yet.", { dur:700, st0:P0, ask:{ q:`Which is bigger?`, keep:true, hold:true, ok:w, why:{}, opts:[["a", tA], ["b", tB], ["c", "They are the same"]] } });
    add("un", "Use the same unit", `Change ${aH(chg[0], U)} to ${UN[u].sq}.`, { dur:500, st0:P0, ask:ms(700, askD(`What is ${aH(chg[0], U)} in ${UN[u].sq}?`, [Y(aH(V, u), `1 ${UN[U].sq} is ${aH(T, u)}, and ${N(chg[0])} × ${N(T)} = ${N(V)}.`), [aH(p10(chg[0] * n, 0), u), `That is × ${N(n)}, for one row. 1 ${UN[U].sq} is ${N(n)} rows of ${N(n)}.`], [aH(p10(V * 10, 0), u), `Count the zeros again: ${N(chg[0])} × ${N(T)}.`]])), w:[LINE(EL(`${aH(chg[0], U)} = ${aH(V, u)}`), { gate:"un" })] });
    const PZ = () => ({ m:"un", W:sA, H:sA, cv:1, tx:[""], cp:[inA, inB], gq:[{ s:sB, c:"p", on:1 }], mx }), PF = () => Object.assign(PZ(), { tx:[[w === "c" ? `${aT(a[0], a[1])} = ${aT(b[0], b[1])}` : `${aT((w === "a" ? a : b)[0], (w === "a" ? a : b)[1])} is bigger`, "g"]] });
    add("bi", "Now compare", `${N(R.a)} and ${N(R.b)}, in the same squares.`, { dur:900, st0:PZ(), back:set.what ? long => { const v = S.votes.gs; return long ? ` Your call: ${W.c}.` : v == null ? "" : v === w ? " You called it." : ` Your call: ${W[v]}.`; } : undefined, ask:Object.assign({ q:"So which is bigger?", keep:true, ms:700, opts:[["a", tA], ["b", tB], ["c", "They are the same"]], ok:w, why:Object.fromEntries(["a", "b", "c"].map(k => [k, `${k === w ? "Yes: it" : "It"} is ${aH(R.a, u)} and ${aH(R.b, u)}.`])) }), stV:v => v === w ? PF() : PZ(), fin:PF, w:[LINE(EL(w === "c" ? `${tA} = ${tB}` : w === "a" ? `${tA} > ${tB}` : `${tB} > ${tA}`), { gate:"bi", ans:true })] });
    const a3 = cvA(a[0], a[1], U), b3 = cvA(b[0], b[1], U); if(set.what) add("ot", "Try the other unit", `Put them both in ${UN[U].sq}.`, { ask:askD(`If you had used ${UN[U].sq}, would the answer change?`, [Y("No", `${aH(a3, U)} and ${aH(b3, U)}. ${w === "c" ? "They are still the same." : "The same one is bigger."}`), ["Yes, because the numbers would be smaller", `Both numbers get smaller: ${N(a3)} and ${N(b3)}.`], [`You can’t use ${UN[U].sq}`, `You can: ${aH(a3, U)} and ${aH(b3, U)}.`]]), w:[LINE(EL(`${aH(a3, U)} and ${aH(b3, U)}`), { gate:"ot" })] });
    if(set.tem){ const hi = a[0] > b[0] ? a : b, wins = hi === (w === "a" ? a : w === "b" ? b : null); temS(add, `A student says ${aH(hi[0], hi[1])} has to be bigger, because ${N(hi[0])} is a bigger number. What would you say?`, [Y(wins ? "It is bigger, but not for that reason" : "The number only helps if the units are the same", "look at how big each square is as well."), ["That is right", "Then 100\u00a0mm² would be bigger than 1\u00a0cm², and they are the same."], ["The bigger unit always wins", `Then ${aH(1, U)} would be bigger than ${aH(T * 2, u)}, and that is 2 ${UN[U].sq}.`]]); }
    live(add, "Choose a thing, and a unit to measure it with.");
  }

  /* ---------------- tab 4: about how many squares? ---------------- */
  function stepsHo(add, q, R, set){
    const { th, u } = q, { c, r, x, y, v, ex } = R, T = theT(th), M = mny(u), F = o => thS(th, Object.assign({ u, tm:[c, r], ao:.8, one:1, wr:"" }, o || {})), est = c * r, W = { a:`About ${N(est < 20 ? est : sig1(est))}`, b:`About ${N(est < 20 ? est * 5 : sig1(est) * 5)}`, c:`About ${N(Math.max(1, Math.round((est < 20 ? est : sig1(est)) / 5)))}` }, R1 = F({ tc:c, tr:1, one:0 }), R2 = F({ tc:c, tr:r, one:0 }), e1 = isInt(x), e2 = isInt(y);
    if(set.what) callS(add, q, "A good guess is close, not perfect.", F(), `About how many ${M} would cover ${T}?`, W);
    add("rw", "One row first", `Put ${M} along the bottom.`, { dur:700, st0:F(), ask:ms(1400, askD(`${up1(T)} is ${fL(TH[th].w)} along the bottom. ${e1 ? "How many" : "About how many"} ${M} fit in a row?`, [Y(N(c), e1 ? `${fL(TH[th].w)} is ${N(c)} of them.` : `it is ${N(x)} ${u}, so ${N(c)} is close.`), [N(c * 10), `That row would be ${fL(c * 10 * R.su)} long.`], [N(c > 9 ? Math.round(c / 10) : c + r), c > 9 ? `That row would only be ${fL(Math.round(c / 10) * R.su)} long.` : `That adds the two sides. Look along the bottom only.`]])), stV:z => z === "a" ? R1 : F(), fin:() => R1, w:[LINE(`One row: ${e1 ? "" : "about "}${N(c)}`, { gate:"rw" })] });
    add("up", "How many rows?", `It is ${fL(TH[th].h)} the other way.`, { ask:ms(1700, askD(`${e2 ? "How many" : "About how many"} rows does it take?`, [Y(N(r), e2 ? `${fL(TH[th].h)} is ${N(r)} of them.` : `it is ${N(y)} ${u}, so ${N(r)} is close.`), [N(r * 10), `That would go up ${fL(r * 10 * R.su)}.`], [N(r > 9 ? Math.round(r / 10) : r + 3), `That would go up ${fL((r > 9 ? Math.round(r / 10) : r + 3) * R.su)}.`]])), stV:z => z === "a" ? R2 : R1, fin:() => R2, w:[LINE(`Rows: ${e2 ? "" : "about "}${N(r)}`, { gate:"up" })] });
    const E2 = Object.assign({}, R2, { tx:[[ex ? `${N(c)} × ${N(r)} = ${aT(est, u)}` : `${N(c)} × ${N(r)} = ${N(est)}, so about ${aT(est, u)}`, "g"]] }); add("es", ex ? "How many altogether?" : "Your estimate", `${N(r)} rows of ${N(c)}.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(600, askD(`So ${ex ? "how many" : "about how many"} ${M} cover ${T}?`, [Y(`${ex ? "" : "About "}${N(est)}`, `${N(r)} rows of ${N(c)}.`), [`${ex ? "" : "About "}${N(c + r)}`, c === 1 && r === 1 ? "Look again." : "That adds the sides. Count the squares in the rows."], [`${ex ? "" : "About "}${N(2 * (c + r))}`, "That goes round the edge. Count the squares that cover it."]].filter(z2 => +String(z2[0]).replace(/\D/g, "") !== est || /^Yes/.test(z2[1])))), stV:z => z === "a" ? E2 : R2, fin:() => E2, w:[LINE(EL(`${N(c)} × ${N(r)} = ${N(est)}`), { gate:"es", ans:ex })] });
    if(!ex){ const err = v > est, dif = Math.abs(v - est), pd = dif / v; add("ck", "How close was it?", `Work it out with the real sides: ${N(x)} and ${N(y)}.`, { ask:ms(700, askD(`${EL(`${N(x)} × ${N(y)} = ${N(+(x * y).toPrecision(9))}`)}. Was ${N(est)} a good estimate?`, [Y(pd < .1 ? "Yes, it is very close" : "It is near enough to picture it", `it is only ${N(+dif.toPrecision(3))} ${err ? "less" : "more"}.`), ["No. An estimate should be exact", "An estimate is meant to be quick and close, not exact."], [`No. It should have been ${N(p10(est * 10, 0))}`, `${N(p10(est * 10, 0))} would be ${pd < .1 ? "about 10 of them" : "far too many"}.`]])), stV:() => unP(th, u, { ao:.8, tx:[[`${N(x)} × ${N(y)} = ${aT(+(x * y).toPrecision(9), u)}`, "g"]] }), fin:() => unP(th, u, { ao:.8, tx:[[`${N(x)} × ${N(y)} = ${aT(+(x * y).toPrecision(9), u)}`, "g"]] }), w:[LINE(EL(`${N(x)} × ${N(y)} = ${aH(+(x * y).toPrecision(9), u)}`), { gate:"ck", ans:true })] }); }
    if(set.what) add("un", "Was that a good unit?", `You used ${mny(u)}.`, { ask:askD(`Why is ${UN[u].sq} a good unit for ${nmTh(th)}?`, [Y("The number is easy to picture", `${ex ? "" : "about "}${N(est)} squares, and you know how big each one is.`), [`Because ${u === "m" ? "big" : "small"} units are always better`, "It depends on what you are measuring."], ["Because the answer has to be a whole number", "It doesn’t have to be. Squares can be cut up."]]) });
    if(set.tem) temS(add, "A student says you can’t estimate an area without a ruler. What would you say?", [Y("You can use something that you know", `a finger is about 1\u00a0cm wide, and a big step is about 1 m.`), ["That is right", "You can use your hands or your steps, and count rows."], ["Any guess is as good as another", "Counting a row, and then the rows, gets you much closer."]]);
    live(add, "Play Closest. Two teams each make a square with the same area.");
  }
  /* ---------------- tab 4, Medium: how many fit in it? ---------------- */
  function stepsPk(add, q, R, set){
    const { th, U } = q, { c, r, wh, v, ex } = R, t = TH[th], T = theT(th), nm = t.n.replace(/^an? /, ""), pl = { court:"netball courts", pool:"Olympic pools", block:"house blocks", a4:"sheets of A4" }[th], bg = U === "ha" ? "1 hectare" : `1 ${UN[U].sq}`, G0 = o => ({ m:"un", W:R.sU, H:R.sU, tx:[""], lb:lnT(1, U), ls:lnT(1, U), wl:lnT(1, U), pk:{ th, c, n:0 }, ...(o || {}) }), pk = n => ({ pk:{ th, c, n } }), one = G0(pk(1)), row = G0(pk(c)), all = G0(pk(wh)), near2 = Math.round(v), W = { a:`About ${N(near2 < 15 || ex ? near2 : th === "a4" ? 16 : 20)}`, b:th === "a4" ? "About 4" : "About 5", c:"About 100" }, S1 = dimT(th).split(" by ")[0], S2 = dimT(th).split(" by ")[1], sd = R.sU, inU2 = U === "ha" ? "m" : "cm", w1 = +(t.w / sdU(inU2)).toPrecision(9), h1 = +(t.h / sdU(inU2)).toPrecision(9), sN = sd / sdU(inU2), a1 = +(w1 * h1).toPrecision(9), pc = (sd - c * t.w) / sd;
    if(set.what) callS(add, q, `${up1(nmTh(th))} is ${S1} by ${S2}.`, one, `About how many ${pl} fit in ${bg}?`, W); else add("lk", "Look first", "One of them is in the corner.", { dur:700, st0:one, say:`${bg} is ${lnT(1, U)} along each side. ${up1(T)} is ${S1} by ${S2}.` });
    add("al", "Along the bottom", `${S1} each, and ${lnT(1, U)} to fill.`, { dur:500, st0:one, ask:ms(1200, askD(`How many whole ones fit along the bottom?`, [Y(N(c), `${N(c)} × ${N(w1)} = ${N(+(c * w1).toPrecision(9))} ${inU2}${c * w1 < sN - 1e-9 ? ", and there isn’t room for another" : ""}.`), [N(c + 1), `${N(c + 1)} × ${N(w1)} = ${N(+((c + 1) * w1).toPrecision(9))} ${inU2}. That is too long.`], [N(Math.max(1, c - 1)), `There is room for one more: ${N(c)} × ${N(w1)} = ${N(+(c * w1).toPrecision(9))} ${inU2}.`]])), stV:z => z === "a" ? row : one, fin:() => row, w:[LINE(`In a row: ${N(c)}`, { gate:"al" })] });
    add("up", "How many rows?", `${S2} each, and ${lnT(1, U)} to fill.`, { ask:ms(1800, askD("How many rows fit?", [Y(N(r), `${N(r)} × ${N(h1)} = ${N(+(r * h1).toPrecision(9))} ${inU2}${r * h1 < sN - 1e-9 ? ", and there isn’t room for another" : ""}.`), [N(r + 1), `${N(r + 1)} × ${N(h1)} = ${N(+((r + 1) * h1).toPrecision(9))} ${inU2}. That is too far.`], [N(Math.max(1, r - 1)), `There is room for one more: ${N(r)} × ${N(h1)} = ${N(+(r * h1).toPrecision(9))} ${inU2}.`]])), stV:z => z === "a" ? all : row, fin:() => all, w:[LINE(`Rows: ${N(r)}`, { gate:"up" }), LINE(EL(`${N(c)} × ${N(r)} = ${N(wh)}`), { gate:"up", ans:ex })] });
    const ends = Object.assign({}, all, { tx:[[ex ? `${N(wh)} ${pl} make ${bg}` : `About ${N(near2)} ${pl} make ${bg}`, "g"]] }), vS = N(+v.toFixed(1));
    if(!ex) add("ga", "What about the gaps?", `${N(wh)} whole ones fit. There is some room left.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(500, askD(`${bg} is ${aH(sN * sN, inU2)}, and ${nmTh(th)} is ${a1 === Math.round(a1) ? "" : "about "}${aH(Math.round(a1), inU2)}. If you cut some up to fill the gaps, about how many is that?`, [Y(`About ${N(near2)}`, `${N(sN * sN)} ÷ ${N(Math.round(a1))} is about ${vS}.`), [`Still ${N(wh)}`, `${N(wh)} × ${N(Math.round(a1))} is only ${N(wh * Math.round(a1))}. The gaps have area too.`], [`About ${N(near2 * 5)}`, `${N(near2 * 5)} × ${N(Math.round(a1))} is ${N(near2 * 5 * Math.round(a1))}. That is far too much.`]])), stV:z => z === "a" ? ends : all, fin:() => ends, w:[LINE(EL(`${N(sN * sN)} ÷ ${N(Math.round(a1))} ≈ ${vS}`), { gate:"ga" }), LINE(`About ${N(near2)} ${pl}`, { gate:"ga", ans:true })] });
    else add("ck", "Check it with the areas", `${nmTh(th).charAt(0).toUpperCase() + nmTh(th).slice(1)} is ${aT(a1, inU2)}.`, { back:set.what ? calledBack("gs", W, "a") : undefined, ask:ms(500, askD(`Which one checks that ${N(wh)} is right?`, [Y(EL(`${N(sN * sN)} ÷ ${N(a1)} = ${N(wh)}`), `${bg} is ${aH(sN * sN, inU2)}.`), [EL(`${N(sN)} ÷ ${N(w1)} = ${N(+(sN / w1).toPrecision(4))}`), "That only gives how many in one row."], [EL(`${N(a1)} ÷ ${N(wh)} = ${N(+(a1 / wh).toPrecision(4))}`), "That shares one of them out. Divide the big area by the small one."]])), stV:z => z === "a" ? ends : all, fin:() => ends, w:[LINE(EL(`${N(sN * sN)} ÷ ${N(a1)} = ${N(wh)}`), { gate:"ck" })] });
    if(set.what) add("us", "Use it", `Now you have a way to picture ${bg}.`, { ask:askD(U === "ha" ? `A farm is for sale. It is 3 hectares. About how many ${pl} is that?` : `A big poster has an area of 2\u00a0m². About how many ${pl} would cover it?`, [Y(`About ${N(Math.round((U === "ha" ? 3 : 2) * v / (v > 15 ? 5 : 1)) * (v > 15 ? 5 : 1))}`, `${U === "ha" ? 3 : 2} groups of about ${vS}.`), [`About ${N(near2)}`, `That is only ${bg}.`], [`About ${N(near2 + (U === "ha" ? 3 : 2))}`, `That adds. Every ${U === "ha" ? "hectare" : "square metre"} takes about ${N(near2)}.`]]) });
    if(set.tem) temS(add, `A student says ${bg} is a square, so only square things can fit in it exactly. What would you say?`, [Y(`${bg} can be any shape, and so can the things in it`, "it is the areas that have to match."), ["That is right", "Rectangles can fill a square with no gaps, and pieces can be cut up."], [`${up1(bg)} can’t be a square`, `It can: ${lnT(1, U)} by ${lnT(1, U)}. It can be other shapes as well.`]]);
    live(add, "Play Closest. Two teams each make a square with the same area.");
  }
  /* ---------------- tab 4, Spicy: a real place ---------------- */
  function stepsPl(add, q, R, set){
    const { th } = q, { v, km, t } = R, T = theT(th), r1 = x => sig1(x), ab = r1(t), P0 = thS(th, { tx:[""] }), P1 = thS(th, { u:"ha", U:"km", gd:1, ao:.45, tx:[""], one:0 }), P1b = Object.assign({}, P1, { fb:1, bl:1 }), P2 = Object.assign({}, P1, { tx:[[`${aT(v, "ha")} = ${aT(km, "km")}`, "g"]] });
    add("hm", "Hectares and square kilometres", "Think of 1\u00a0km². It is 10 hectares along, and 10 up.", { dur:700, st0:P0, ask:ms(900, askD("How many hectares are in 1\u00a0km²?", [Y("100", "10 rows of 10."), ["10", "That is only one row."], ["1000", "1\u00a0km is 1000\u00a0m, but a hectare is 100\u00a0m along each side. So 10 rows of 10."]])), stV:z => z === "a" ? P1b : P0, fin:() => P1b, w:[LINE(EL(`1\u00a0km² = 100\u00a0ha`), { gate:"hm" })] });
    add("km", "Change it", `${up1(T)} is ${aT(v, "ha")}.`, { ask:ms(700, askD(`What is ${aH(v, "ha")} in km²?`, [Y(aH(km, "km"), `${N(v)} ÷ 100.`), [aH(p10(km * 10, 0), "km"), `That is ÷ 10, for one row. 1\u00a0km² is 100 ha.`], [aH(p10(v * 100, 0), "km"), "Bigger squares, so there are fewer of them. Divide."]])), stV:z => z === "a" ? P2 : P1, fin:() => P2, w:[LINE(EL(`${N(v)} ÷ 100 = ${N(km)}`), { gate:"km" }), LINE(EL(`${aH(v, "ha")} = ${aH(km, "km")}`), { gate:"km", ans:true })] });
    add("pi", "How big is that?", "The MCG’s playing field is about 1.8 ha.", { dur:900, st0:Object.assign({}, P1, { tx:[""] }), ask:ms(600, askD(`The MCG’s playing field is about 1.8 ha. About how many of them would cover ${T}?`, [Y(`About ${N(ab)}`, `${N(v)} ÷ 1.8 is about ${N(Math.round(t))}.`), [`About ${N(ab / 10)}`, `${N(ab / 10)} × 1.8 is only ${N(p10(ab / 10 * 1.8, 0))} ha.`], [`About ${N(ab * 10)}`, `${N(ab * 10)} × 1.8 is ${N(p10(ab * 10 * 1.8, 0))} ha.`]])), stV:z => Object.assign({}, P1, { tx:[z === "a" ? [`About ${N(ab)} MCGs`, "g"] : ""] }), fin:() => Object.assign({}, P1, { tx:[[`About ${N(ab)} MCGs`, "g"]] }), w:[LINE(EL(`${N(v)} ÷ 1.8 ≈ ${N(Math.round(t))}`), { gate:"pi" })] });
    add("sy", "Which would you say?", "They are all right. Give a reason.", { ask:Object.assign(askD(`You are telling people how big ${T} is. Which would you say? They are all right.`, [Y(aH(v, "ha"), "land is often measured in hectares, so people can compare it with other places."), Y(aH(km, "km"), "it is a short number, and people know how long a kilometre is."), Y(`About ${N(ab)} MCGs`, "people can picture a big sports ground. But it is only about right, and not everyone has seen the MCG.")]), { also:["b", "c"] }), w:[SENT("Choose a unit for the people who will read it.", { gate:"sy" })] });
    if(set.what) add("jb", "Now it is for a job", "Someone has to use the number.", { ask:askD("A ranger is mapping the whole of it, and needs to add other areas in hectares. Which one is the best now?", [Y(aH(v, "ha"), "it is exact, and it is in the same unit as the others."), [`About ${N(ab)} MCGs`, "That is only about right, and you can’t add it to hectares."], [aH(km, "km"), "It is exact, but it would have to be changed to hectares first."]]) });
    if(set.tem) temS(add, `A student says 1\u00a0km² must be 10\u00a0ha, because 1\u00a0km is 10 groups of 100 m. What would you say?`, [Y("10 hectares only make the first row", "there are 10 rows, so it is 100 ha."), ["That is right", "Fill the rest of the square kilometre: there are 10 rows."], ["It is 1000\u00a0ha", "10 rows of 10 is 100."]]);
    live(add, "Play Closest. Two teams each make a square with the same area.");
  }
  const STEPS = { fi:stepsFi, sr:stepsSr, pt:stepsPt, on:stepsOn, dn:stepsDn, up:stepsUp, cd:stepsCd, mx:stepsMx, wr:stepsWr, mk:stepsMk, pu:stepsPu, wu:stepsWu, rs:stepsRs, cp:stepsCp, ho:stepsHo, pk:stepsPk, pl:stepsPl };
  const NU = z => typeof z === "string" ? z.replace(/(\d) (mm|cm|m|ha|km)(?=²|\b)/g, "$1\u00a0$2") : z;      // a number stays on the same line as its unit
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ const nd = z => NU(nwS(z)).replace(/<\/span><\/span>([.,?])/g, "$1</span></span>"); a.q = nd(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nd(a.why[k]); }); } add1(id, NU(t), NU(tip), o); }; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; return s && s.st0 ? f0(s.st0) : BG("m", "cm"); };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  function sceneRaw(k){
    G.hf = null; G.gk = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); unS(sp, b, c, c, 1); return sp; }
    const s = ST[k]; if(G.e < 1){ unS(sp, b, disS(k - 1), isS(k, "live") ? liveSt(needLive()) : preS(k), G.e); return sp; }
    const L = liveAt(k); if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; unS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const B = preS(k);
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ unS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) unS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else unS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands: a handle that fills the square, and squares made by hand ---------------- */
  const moved = () => { REST.clear(); topSig = ""; };
  const nearH = p => { if(!liveOn() || !isS(S.step, "live") || !atRest() || S.run && S.run.lm) return null; const H = G.handles.find(h => dist(p, [h.x, h.y]) < Math.max(26, G.u * 1.5)); if(H) return { w:H.k, dx:H.x - p[0], dy:H.y - p[1] }; if(G.gk && S.set.tab === 4 && p[0] > G.gk.x - 6 && p[1] < G.gk.y + 8) return { w:"gk", dx:0, dy:0 }; return null; };
  function handDown(p){ const h = nearH(p); if(!h) return false; S.lm = null; S.drag = h; if(h.w === "gk" && !h.dx && !h.dy) handMove(p); return true; }
  function handMove(p){
    if(!S.drag) return; const L = needLive(); if(S.drag.w === "hf" && G.hf){ const { n } = lvU(L), v = (G.hf.y0 - (p[1] + S.drag.dy)) / Math.max(1, G.hf.y0 - G.hf.y1); L.r = clamp(Math.round(v * n), 0, n); moved(); }
    if(S.drag.w === "gk" && G.gk && L.ph < 2){ const q = Math.max((p[0] + S.drag.dx - G.gk.x), (G.gk.y - p[1] - S.drag.dy)) / G.gk.S; L[L.ph ? "p" : "o"] = clamp(q, L.mx * .02, L.mx); moved(); }
  }
  function handUp(){} function handOver(p){ return nearH(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`, sides2 = (a, ua, b, ub) => `${lnH(a, ua)} by ${lnH(b, ub)}`;
  function qLine(q, R){
    const U = q.U, u = q.u, big = U ? `1 ${UN[U].sq}` : ""; switch(q.k){
      case "fi": return U === "ha" ? `A hectare is a square with sides of 100 m. ${sQ("How many square metres is that?")}` : `This is ${big}. ${sQ(`How many ${mny(u)} fill it?`)}`; case "sr": return `${aH(q.n, u)}. ${sQ("What does it look like?")}`;
      case "pt": return `${up1(FRW[q.f])} of ${bgW(U)} is covered. ${sQ(`How many ${UN[u].sq} is that?`)}`; case "on": return `Someone wrote ${EL(`${big} = ${aH(R.n, u)}`)}. ${sQ("What did they count?")}`;
      case "dn": return `${up1(q.o)} is ${sides2(q.a, U, q.b, U)}. ${sQ(`What is its area in ${UN[u].sq}?`)}`; case "up": return q.a ? `${up1(q.o)} is ${sides2(q.a, u, q.b, u)}. ${sQ(`What is its area in ${UN[U].sq}?`)}` : `${aH(q.A, u)}. ${sQ(`How many ${sqW(U)} is that?`)}`; case "cd": return `${aH(q.v, U)}. ${sQ(`How many ${sqW(u)} is that?`)}`;
      case "mx": return `${up1(q.o)} is ${sides2(q.a, U, q.b, u)}. ${sQ("What is its area?")}`; case "wr": return `${R.z.a ? `${up1(R.z.o)} is ${sides2(R.z.a, R.z.U, R.z.b, R.z.U)}. ` : ""}Someone wrote ${EL(`${aH(R.A, R.from)} = ${aH(R.z.w, R.to)}`)}. ${sQ("What went wrong?")}`; case "mk": return `${up1(q.o)} is exactly ${U === "ha" ? "1 hectare" : big}. It is ${lnH(q.a, u)} wide. ${sQ("How long is it?")}`;
      case "pu": return `${up1(nmTh(R.th))}. ${sQ("Which unit would you use for its area?")}`; case "wu": return `${up1(nmTh(R.th))}. ${sQ("How would you describe its area?")}`; case "rs": return `Someone says ${nmTh(R.th)} is ${aH(rvh(R.v), R.z.w)}. ${sQ("Can that be right?")}`; case "cp": return `${aH(q.A[0], q.A[1])}, or ${aH(q.B[0], q.B[1])}. ${sQ("Which is bigger?")}`;
      case "ho": return `${up1(nmTh(q.th))}. ${sQ(`About how many ${mny(u)} would cover it?`)}`; case "pk": return `${U === "ha" ? "One hectare" : `One square metre`}. ${sQ(`How many ${{ court:"netball courts", pool:"Olympic pools", block:"house blocks", a4:"sheets of A4 paper" }[q.th]} fit in it?`)}`; case "pl": return `${up1(nmTh(q.th))} is ${aH(R.v, "ha")}. ${sQ("How big is that?")}`;
    } return "";
  }
  const CT = { fi:["One row, then all of them", "Do one row first."], sr:["What does it mean?", "Count the squares."], pt:["Part of it", "Think about the rows."], on:["What did they count?", "Look at the picture, not only the numbers."], dn:["Change the sides first", "Smaller squares. Will you need more, or fewer?"], up:["Into a bigger unit", "Is it more or less than one of them?"], cd:["Change the unit", "How many are in one of them?"], mx:["Two different units", "Look at the units before you multiply."], wr:["Find the slip", "Think about how big the answer would be."], mk:["The same area, another shape", "How many square metres is it?"], pu:["Choose a unit", "Say why."], wu:["Three ways to say it", "The reason decides."], rs:["Can it be right?", "Picture one square of that unit."], cp:["Compare", "They have to be in the same unit."], ho:["Estimate it", "Do one row first, and then the rows."], pk:["Find a way to picture it", "Say what you think, and then find out."], pl:["A real place", "Find a way to picture it."] };
  function cardParts(){ const q = S.q, R = S.R, T = CT[q.k]; return { t:q.k === "mk" && q.U === "m" ? "The same area, another shape" : T[0], s:TAG[q.tab], slot:`<div class="prb">${qLine(q, R)}</div>`, fig:cardFig(440, 200, 10.5), note:q.k === "mk" ? `How many ${q.U === "ha" ? "square metres" : "square centimetres"} is it?` : T[1] }; }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     1 { p:"m|cm", r } rows filled · 2 { p, a, b, v } sides in the big unit, v:1 the small unit · 3 { th, u } · 4 the game: { th, o, p } the sides of two squares, ph 0 orange, 1 purple, 2 shown
     ===================================================================== */
  const lvU = L => { const [U, u] = prP(L.p); return { U, u, n:nAl(U, u), T:nIn(U, u) }; }, LP2 = ["cm|mm", "m|cm", "km|m"], TL3 = ["sim", "stamp", "card", "phone", "a4", "desk", "door", "wboard", "rug", "room", "court", "block", "pool", "oval", "school", "farm", "cpark", "lhi", "rnp", "nsw"], TL4 = ["stamp", "card", "phone", "a4", "desk", "door", "wboard", "rug", "room", "court", "block", "pool", "oval", "school", "farm"];
  const gmU = th => { const a = thA(TH[th]); return a < .5 ? "cm" : a < 2e4 ? "m" : "ha"; };
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab; if(t === 1) return { p:q.U && PRS.includes(`${q.U}|${q.u}`) ? `${q.U}|${q.u}` : "m|cm", r:0, ch:null };
    if(t === 2){ const p = q.U && LP2.includes(`${q.U}|${q.u}`) ? `${q.U}|${q.u}` : q.U === "ha" || q.U === "km" ? "km|m" : "m|cm", ok = x => x >= .5 && x <= 8 && isInt(x * 2), use = q.k === "dn" && ok(q.a) && ok(q.b); return { p, a:use ? q.a : 3, b:use ? q.b : 2, v:0, ch:null }; }
    if(t === 3) return { th:R.th && TL3.includes(R.th) ? R.th : "phone", u:R.z && R.z.C ? R.z.C[1] : "cm", ch:null }; return newGame({ th:q.th && TL4.includes(q.th) ? q.th : "door" });
  }
  /* the longest side that can be drawn doesn’t give the size away */
  function newGame(L){ const s = Math.sqrt(thA(TH[L.th])); L.mx = s * (1.45 + (hsh(L.th + (L.g || 0)) % 60) / 100); L.o = L.p = L.mx * .16; L.ph = 0; L.ch = null; return L; }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const SC = { o:0, p:0 }, gmR = L => { const A = thA(TH[L.th]), d = k => Math.abs(L[k] * L[k] - A), e = Math.abs(d("o") - d("p")) < A * 1e-9; return { A, w:e ? "" : d("o") < d("p") ? "o" : "p" }; }, gv = (m2, u) => N(+cvA(m2, "m", u).toPrecision(3));
  function liveSt(L){
    const t = S.set.tab;
    if(t === 1){ const { U, u, n } = lvU(L), c = p10(L.r * n, 0); return BG(U, u, { gd:1, one:0, art:L.r ? null : "s_" + U, wl:lnT(1, U), wr:"", fb:L.r / n, hf:L.r / n * sdU(U), tx:[[L.r ? `${aT(c, u)} = ${aT(cvA(c, u, U), U)}` : "", L.r === n ? "g" : ""]]}); }
    if(t === 2){ const { U, u, n } = lvU(L), a2 = p10(L.a * n, 0), b2 = p10(L.b * n, 0); return RC(L.a, L.b, U, u, { gd:1, cv:1, wl:lnT(8000, "km"), lb:L.v ? lnT(a2, u) : lnT(L.a, U), ls:L.v ? lnT(b2, u) : lnT(L.b, U), tx:[L.v ? `${N(a2)} × ${N(b2)} = ${aT(p10(a2 * b2, 0), u)}` : `${N(L.a)} × ${N(L.b)} = ${aT(p10(L.a * L.b, 0), U)}`] }); }
    if(t === 3) return unP(L.th, L.u, { tx:[`${shV(L.th, L.u)} ${UN[L.u].sq}`] });
    const un = gmU(L.th), R = gmR(L), sq = k => ({ s:L[k], c:k, on:L.ph < 2 || R.w === k || !R.w, hand:L.ph < 2 && (L.ph ? "p" : "o") === k ? 1 : 0, lab:L.ph === 2 ? `${gv(L[k] * L[k], un)} ${UN[un].sq}` : "" });
    const big = L.o >= L.p ? ["o", "p"] : ["p", "o"], cl = Math.abs(L.o - L.p) < L.mx * .14; return thS(L.th, { mx:L.mx, gq:L.ph === 0 ? [sq("o")] : L.ph === 1 ? [sq("p")] : big.map((k, i) => Object.assign(sq(k), { dn:i && cl ? 1 : 0 })), mid:L.ph === 2 ? [`${gv(R.A, un)} ${UN[un].sq}`] : null, tx:[L.ph === 2 ? [R.w ? `${R.w === "o" ? "Orange" : "Purple"} is closer` : "It’s a tie", "g"] : ""] });
  }
  /* the MCG is worked out as an oval, so it is only about right */
  const shV = (th, u) => th === "oval" ? `about ${nV(+VAL(th, u).toPrecision(3))}` : nV(VAL(th, u));
  function liveStory(){ const L = needLive(), t = S.set.tab; if(t === 1){ const { U, u } = lvU(L); return `${up1(bgW(U))}. ${sQ(`How much of it can you fill with ${mny(u)}?`)}`; } if(t === 2){ const { U, u } = lvU(L); return `${sides2(L.a, U, L.b, U)}. ${sQ(`What is it in ${UN[U].sq}, and in ${UN[u].sq}?`)}`; } if(t === 3) return `${up1(nmTh(L.th))}. ${sQ("Which unit would you use?")}`; return `${up1(nmTh(L.th))}. ${sQ("Make a square with the same area.")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  const gchip = (act, words, on, dis, v) => `<button type="button" class="ovChip${on ? " on" : ""}" data-act="${act}" data-v="${v == null ? 1 : v}" aria-pressed="${!!on}"${dis ? " disabled" : ""}>${words}</button>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const { U, u, n } = lvU(L), v = p10(L.r * n, 0); h = `${seg2("p1", PRS.map(p => [p, prP(p).map(x => UN[x].sq).join(" · ")]), L.p, "prG")}${stepr("r", "Rows", N(L.r), L.r <= 0, L.r >= n)}${seg2("rf", [.25, .5, .75, 1].map(f => [String(f), { .25:"¼", .5:"½", .75:"¾", 1:"All" }[f]]), String(L.r / n), "sgB")}${vsay(L.r ? `${N(L.r)} ${L.r === 1 ? "row" : "rows"} of ${N(n)}: ${aH(v, u)}, or ${aH(cvA(v, u, U), U)}.` : `Drag the blue dot up. Each row holds ${N(n)}.`, L.r === n ? "good" : "")}`; }
    else if(t === 2){ const { U, u, n, T } = lvU(L), A = p10(L.a * L.b, 0); h = `${seg2("p2", LP2.map(p => [p, prP(p).join(" and ")]), L.p, "sgB sm3")}${stepr("a", "Along", lnH(L.a, U), L.a <= .5, L.a >= 8)}${stepr("b", "Up", lnH(L.b, U), L.b <= .5, L.b >= 8)}${seg2("v", [[0, `In ${U}`], [1, `In ${u}`]], L.v)}${vsay(`Each side is × ${N(n)}, so the area is × ${N(n)} and × ${N(n)} again: × ${N(T)}.`)}${vsay(EL(`${aH(A, U)} = ${aH(p10(A * T, 0), u)}`), "good")}`; }
    else if(t === 3){ const i = TL3.indexOf(L.th), v = VAL(L.th, L.u), w = v >= 1 && v <= 1000 ? ["Easy to picture.", "good"] : v > 1000 && v <= 1e5 ? ["That is a lot of squares to picture.", ""] : v > 1e5 ? L.u === "km" ? ["Still a big number, but people don’t use a bigger unit than this for land.", ""] : ["Nobody can picture that many. Try a bigger unit.", ""] : v >= .1 ? ["Part of one square. That can be useful.", ""] : ["Only a tiny part of one square. Try a smaller unit.", ""]; h = `<div class="stepr thS"><button type="button" data-act="th" data-v="-1" aria-label="something smaller"${i <= 0 ? " disabled" : ""}>◀</button><b>${up1(nmTh(L.th))}</b><button type="button" data-act="th" data-v="1" aria-label="something bigger"${i >= TL3.length - 1 ? " disabled" : ""}>▶</button></div>${TH[L.th].sq ? "" : `<div class="lab4 c">${L.th === "oval" ? "160\u00a0m long and 141\u00a0m wide, an oval" : dimT(L.th)}</div>`}${seg2("u", UL.map(u => [u, UN[u].sq]), L.u, "sgB sm3")}<div class="eqBig${shV(L.th, L.u).length > 13 ? " sm" : ""}">${shV(L.th, L.u)}\u00a0${UN[L.u].sq}</div>${vsay(w[0], w[1])}`; }
    else { const un = gmU(L.th), R = gmR(L), nm = { o:"Orange", p:"Purple" }; h = `<div class="scr"><span class="tO">Orange <b>${SC.o}</b></span><span class="tP">Purple <b>${SC.p}</b></span></div>${L.ph < 2 ? `${vsay(`<b class="${L.ph ? "tP" : "tO"}">${nm[L.ph ? "p" : "o"]}’s turn.</b> Drag the corner until your square has the same area as ${theT(L.th)}.`)}<div class="ovBtns">${gchip("sz", "Smaller", 0, 0, -1)}${gchip("sz", "Bigger", 0, 0, 1)}${gchip("lk", L.ph ? "Show both" : "Lock it in", 1)}</div>` : `${vsay(`${up1(theT(L.th))}: <b>${gv(R.A, un)}\u00a0${UN[un].sq}</b>.${L.th === "oval" ? " It is worked out as an oval." : ""}<br><span class="tO">Orange: ${gv(L.o * L.o, un)}\u00a0${UN[un].sq}</span>, with sides of ${fL(+L.o.toPrecision(2))}.<br><span class="tP">Purple: ${gv(L.p * L.p, un)}\u00a0${UN[un].sq}</span>, with sides of ${fL(+L.p.toPrecision(2))}.`)}${vsay(R.w ? `<b class="t${R.w.toUpperCase()}">${nm[R.w]}</b> is closer.` : "It’s a tie.", "good")}<div class="ovBtns">${gchip("ng", "Next one", 1)}${SC.o + SC.p ? gchip("z0", "Start the score again", 0) : ""}</div>`}`; return h; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const CH = {
    1:[() => { const [p, r, w] = pick([["m|cm", 25, "2500\u00a0cm²"], ["m|cm", 40, "0.4\u00a0m²"], ["ha|m", 30, "3000\u00a0m²"], ["ha|m", 65, "0.65\u00a0ha"], ["cm|mm", 7, "70\u00a0mm²"], ["km|ha", 4, "40\u00a0ha"]]), [U] = prP(p); return { h:`Use 1 ${UN[U].sq}, and cover <b>${NB(w)}</b> of it.`, chk:L => L.p === p && L.r === r }; }, () => ({ h:"Find the pair where <b>one row holds 1000</b>, and fill one row.", chk:L => L.p === "km|m" && L.r === 1 }), () => ({ h:"Cover <b>half a hectare</b>.", chk:L => L.p === "ha|m" && L.r === 50 }), () => ({ h:"Cover <b>a tenth</b> of any big square.", chk:L => L.r > 0 && near(L.r / lvU(L).n, .1) })],
    2:[() => { const [p, A] = pick([["m|cm", 20000], ["m|cm", 60000], ["cm|mm", 600], ["cm|mm", 1200], ["m|cm", 45000]]), u = prP(p)[1]; return { h:`Make <b>${aH(A, u)}</b>.`, chk:L => L.p === p && near(L.a * L.b * lvU(L).T, A) }; }, () => ({ h:"Make <b>1\u00a0m²</b> that <b>isn’t a square</b>.", chk:L => L.p === "m|cm" && near(L.a * L.b, 1) && L.a !== L.b }), () => { const [A, s] = pick([[6, 1.5], [12, 2], [9, 1.5], [10, 2.5]]); return { h:`Make <b>${A} cm²</b> with one side of <b>${s} cm</b>.`, chk:L => L.p === "cm|mm" && near(L.a * L.b, A) && (L.a === s || L.b === s) }; }, () => ({ h:"Make a park that is <b>half a square kilometre</b>.", chk:L => L.p === "km|m" && near(L.a * L.b, .5) })],
    3:[() => ({ h:"Find something that is <b>between 10 and 100\u00a0m²</b>.", chk:L => L.u === "m" && VAL(L.th, "m") >= 10 && VAL(L.th, "m") <= 100 }), () => ({ h:"Find something <b>bigger than 1000\u00a0m²</b> but <b>smaller than 1\u00a0ha</b>. Show it in hectares.", chk:L => L.u === "ha" && VAL(L.th, "m") > 1000 && VAL(L.th, "ha") < 1 }), () => ({ h:"Find something that is about <b>half a square metre</b> or a bit more, but less than 1\u00a0m².", chk:L => L.u === "m" && VAL(L.th, "m") >= .5 && VAL(L.th, "m") < 1 }), () => ({ h:"Find a place where <b>km²</b> gives a number that is easy to picture.", chk:L => L.u === "km" && VAL(L.th, "km") >= 1 && VAL(L.th, "km") <= 1000 }), () => ({ h:"Find something <b>smaller than 5\u00a0cm²</b>.", chk:L => (L.u === "cm" || L.u === "mm") && VAL(L.th, "cm") < 5 })], 4:[]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60 && P.length; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 700; const st = (k, d, a, b) => { L[k] = clamp(r6(L[k] + +v * d), a, b); };
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ const { n } = lvU(L); if(act === "p1"){ const f = L.r / n; L.p = v; L.r = Math.round(f * lvU(L).n); ms = 1100; } else if(act === "r"){ st("r", 1, 0, n); ms = 300; } else if(act === "rf"){ L.r = Math.round(+v * n); ms = 1000; } }
    else if(t === 2){ if(act === "p2"){ L.p = v; ms = 500; } else if(act === "v") L.v = +v; else if(act === "a" || act === "b"){ st(act, .5, .5, 8); ms = 450; } }
    else if(t === 3){ if(act === "th") L.th = TL3[clamp(TL3.indexOf(L.th) + +v, 0, TL3.length - 1)]; else if(act === "u") L.u = v; }
    else { const k = L.ph ? "p" : "o"; if(act === "sz"){ L[k] = clamp(L[k] + +v * L.mx * .02, L.mx * .02, L.mx); ms = 150; } else if(act === "lk"){ if(L.ph === 0) L.ph = 1; else { L.ph = 2; const w = gmR(L).w; if(w) SC[w]++; } ms = 800; } else if(act === "ng"){ L.g = (L.g || 0) + 1; const P = TL4.filter(x => x !== L.th && !(L.seen || []).includes(x)); L.seen = (P.length ? L.seen || [] : []).concat([L.th]); L.th = pick(P.length ? P : TL4.filter(x => x !== L.th)); newGame(L); ms = 1; } else if(act === "z0") SC.o = SC.p = 0; }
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
     YOUR OWN: an area to change, or two sides
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ART(){ return ART; },
      get BG(){ return BG; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CP(){ return CP; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DNL(){ return DNL; },
      get DOT(){ return DOT; },
      get EL(){ return EL; },
      get EQ(){ return EQ; },
      get F1(){ return F1; },
      get F2W(){ return F2W; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FRW(){ return FRW; },
      get G(){ return G; },
      get GQC(){ return GQC; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HO(){ return HO; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LP2(){ return LP2; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MN(){ return MN; },
      get MX(){ return MX; },
      get N(){ return N; },
      get NB(){ return NB; },
      get NU(){ return NU; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get OPEN(){ return OPEN; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PRS(){ return PRS; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get PUh(){ return PUh; },
      get RAD(){ return RAD; },
      get RC(){ return RC; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RS(){ return RS; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SC(){ return SC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get SR(){ return SR; },
      get ST(){ return ST; },
      get ST3(){ return ST3; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TH(){ return TH; },
      get TL(){ return TL; },
      get TL3(){ return TL3; },
      get TL4(){ return TL4; },
      get TW(){ return TW; },
      get UL(){ return UL; },
      get UN(){ return UN; },
      get UP(){ return UP; },
      get UW(){ return UW; },
      get UWD(){ return UWD; },
      get VAL(){ return VAL; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WR(){ return WR; },
      get WU(){ return WU; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get aH(){ return aH; },
      get aT(){ return aT; },
      get absR(){ return absR; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get barP(){ return barP; },
      get bgW(){ return bgW; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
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
      get clR(){ return clR; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cvA(){ return cvA; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimT(){ return dimT; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get dnQ(){ return dnQ; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get elA(){ return elA; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get esc(){ return esc; },
      get exA(){ return exA; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get fL(){ return fL; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get gchip(){ return gchip; },
      get glide(){ return glide; },
      get gmR(){ return gmR; },
      get gmU(){ return gmU; },
      get gridP(){ return gridP; },
      get grows(){ return grows; },
      get gv(){ return gv; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inU(){ return inU; },
      get inp(){ return inp; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get jcp(){ return jcp; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lbF(){ return lbF; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnA(){ return lnA; },
      get lnH(){ return lnH; },
      get lnS(){ return lnS; },
      get lnT(){ return lnT; },
      get longer(){ return longer; },
      get lvU(){ return lvU; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkQ(){ return mkQ; },
      get mny(){ return mny; },
      get money(){ return money; },
      get moved(){ return moved; },
      get ms(){ return ms; },
      get mxH(){ return mxH; },
      get mxQ(){ return mxQ; },
      get nAl(){ return nAl; },
      get nIn(){ return nIn; },
      get nV(){ return nV; },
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
      get nmTh(){ return nmTh; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numR(){ return numR; },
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
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p10(){ return p10; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get prP(){ return prP; },
      get preS(){ return preS; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rcA(){ return rcA; },
      get rdA(){ return rdA; },
      get rdR(){ return rdR; },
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
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get rvh(){ return rvh; },
      get rwW(){ return rwW; },
      get sQ(){ return sQ; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sdH(){ return sdH; },
      get sdU(){ return sdU; },
      get sdW(){ return sdW; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shV(){ return shV; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sides2(){ return sides2; },
      get sig1(){ return sig1; },
      get signed(){ return signed; },
      get sqT(){ return sqT; },
      get sqW(){ return sqW; },
      get sqs(){ return sqs; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsCd(){ return stepsCd; },
      get stepsCp(){ return stepsCp; },
      get stepsDn(){ return stepsDn; },
      get stepsFi(){ return stepsFi; },
      get stepsFor(){ return stepsFor; },
      get stepsHo(){ return stepsHo; },
      get stepsMk(){ return stepsMk; },
      get stepsMx(){ return stepsMx; },
      get stepsOn(){ return stepsOn; },
      get stepsPk(){ return stepsPk; },
      get stepsPl(){ return stepsPl; },
      get stepsPt(){ return stepsPt; },
      get stepsPu(){ return stepsPu; },
      get stepsRs(){ return stepsRs; },
      get stepsSr(){ return stepsSr; },
      get stepsUp(){ return stepsUp; },
      get stepsWr(){ return stepsWr; },
      get stepsWu(){ return stepsWu; },
      get stopLive(){ return stopLive; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get temS(){ return temS; },
      get thA(){ return thA; },
      get thH(){ return thH; },
      get thS(){ return thS; },
      get thW(){ return thW; },
      get theT(){ return theT; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uK(){ return uK; },
      get unL(){ return unL; },
      get unP(){ return unP; },
      get unS(){ return unS; },
      get unTx(){ return unTx; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get upQ(){ return upQ; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wdA(){ return wdA; },
      get wdU(){ return wdU; },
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
   UNITS OF AREA: an area is a number of squares. The names, the sizes and
   the changes are the tool's own (relate/units.js), so they are exact.
     UA(4500, "cm")  4500 cm² · nU(v) a number of any size · sqU("ha") ha, sqU("m") m²
     SQS(cells, o)   squares drawn from a list of [across, up]; o.u the unit, o.big a side to label
     a unit and a reason: UWY, a table. U: [unit, how it is written, why not (null: it can be right)] · R: [reason, the units it fits, why it doesn't do]
   ===================================================================== */
const { UN, cvA, nAl, nIn, nV, TH, inU } = UNE, nU = v => nV(v), sqU = u => UN[u].sq, UA = (v, u) => `${nV(v)}\u00a0${UN[u].sq}`, lnU = (v, u) => `${nV(v)}\u00a0${u}`, FU = (ans, u, L, o) => Fr_(ans, L, Object.assign({ unit:sqU(u), al:`The area in ${sqU(u)}`, w:ans >= 1e5 || ans < .01 ? "wd" : "" }, o || {}));
const SUMU = s => `<span class="nw eqn">${s}</span>`, xU = (...L) => L.map(v => nV(v)).join(" × ");
function SQS(C, o){
  o = o || {}; if(SQS.paper) o = Object.assign({}, o, { paper:true }); const z = o.z || 17, X = C.map(p => p[0]), Y = C.map(p => p[1]), w = Math.max(...X) + 1, h = Math.max(...Y) + 1, W = w * z + 4, H = h * z + 4, f = o.paper ? "#fff" : "#bfdbfe", s = o.paper ? "#000" : "#1d4ed8";
  return `<svg class="sqD" viewBox="0 0 ${W} ${H}" style="--sw:${W}" role="img" aria-label="${esc(o.aria || `${C.length} squares`)}">${C.map(p => `<rect x="${2 + p[0] * z}" y="${2 + (h - 1 - p[1]) * z}" width="${z}" height="${z}" fill="${f}" stroke="${s}" stroke-width="1.5"/>`).join("")}</svg>`;
}
const rcC = (c, r) => upTo(c * r).map(i => [i % c, Math.floor(i / c)]);
/* n squares joined edge to edge, not a rectangle */
const blob = n => { for(let k = 0; k < 60; k++){ const L = [[3, 2]]; while(L.length < n){ const b = pick(L), d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [b[0] + d[0], b[1] + d[1]]; if(q[0] < 0 || q[1] < 0 || q[0] > 5 || q[1] > 3 || L.some(p => p[0] === q[0] && p[1] === q[1])) continue; L.push(q); } const x = Math.min(...L.map(p => p[0])), y = Math.min(...L.map(p => p[1])), M_1 = L.map(p => [p[0] - x, p[1] - y]), w = Math.max(...M_1.map(p => p[0])) + 1, h = Math.max(...M_1.map(p => p[1])) + 1; if(w * h > n + 1) return M_1; } return rcC(n, 1); };
const NOP = "That isn’t a reason to choose a unit.", UWY = {
  sweet:[
    { k:"stamp", q:"You want to say how big a <b>stamp</b> is.", U:[["cm", "cm²"], ["mm", "mm²"], ["m", "m²", "More than 800 stamps fit in one square metre, so a stamp is a tiny part of 1."]], R:[["It is about 12 squares, and you can picture that", ["cm"]], ["Its sides were measured in millimetres", ["mm"]], ["Big units are always better", [], "It depends on what you are measuring."], ["A stamp is thin", [], "The unit is for how much it covers, not for how thick it is."]] },
    { k:"door", q:"You want to say how big a <b>door</b> is.", U:[["m", "m²"], ["cm", "cm²"], ["ha", "ha", "A hectare is 100\u00a0m along each side. A door is a tiny part of 1."]], R:[["It is about one and a half squares, and you can picture that", ["m"]], ["Its sides were measured in centimetres", ["cm"]], ["Small squares are always more exact", [], "Any unit can be exact. It depends on how well you measure."], ["A door is tall", [], NOP]] },
    { k:"room", q:"You are buying carpet for a <b>classroom floor</b>.", U:[["m", "m²"], ["cm", "cm²", "It would take 630\u202F000 of them, and nobody sells carpet that way."], ["km", "km²", "One square kilometre would cover the whole suburb."]], R:[["Carpet is sold by the square metre", ["m"]], ["It is about 60 squares, and you can picture that", ["m"]], ["It has the biggest number", [], "A big number doesn’t make it a better unit."], ["It is the biggest unit, so it is the best", [], "Then the floor would be a tiny part of 1."]] },
    { k:"card", q:"You want to say how big a <b>bank card</b> is.", U:[["cm", "cm²"], ["mm", "mm²"], ["m", "m²", "More than 200 bank cards fit in one square metre, so a card is a tiny part of 1."]], R:[["It is about 46 squares, and you can picture that", ["cm"]], ["Its sides were measured in millimetres", ["mm"]], ["Area is always in square metres", [], "It can be in any square unit."], ["A card is small, so any unit will do", [], "In square metres it is less than 0.01, and that is hard to picture."]] },
    { k:"court", q:"You are painting a <b>netball court</b>, and each tin of paint covers 10\u00a0m².", U:[["m", "m²"], ["cm", "cm²", "Then you would have to change it to square metres to see how many tins you need."], ["km", "km²", "A square kilometre is 1000\u00a0m along each side. The court is a tiny part of 1."]], R:[["The tin of paint is in square metres too", ["m"]], ["It is a few hundred squares, not millions", ["m"]], ["It is the unit in the middle", [], NOP], ["Small squares are always more exact", [], "Any unit can be exact. It depends on how well you measure."]] } ],
  mild:[
    { k:"desk", q:"A desk top is 720\u202F000\u00a0mm², or 7200\u00a0cm², or 0.72\u00a0m². You are <b>choosing between two desks</b> in a shop.", U:[["cm", "cm²"], ["m", "m²"], ["mm", "mm²"]], R:[["The other desk is in the same unit, so you can compare them", ["cm", "m", "mm"]], ["The number isn’t too long to say", ["cm", "m"]], ["The biggest number means the biggest desk", [], "All three numbers are the same desk."], ["Area is always in square metres", [], "It can be in any square unit."]] },
    { k:"paint", q:"A desk top is 720\u202F000\u00a0mm², or 7200\u00a0cm², or 0.72\u00a0m². You are <b>painting 50 desks</b>, and one tin covers 12\u00a0m².", U:[["m", "m²"], ["cm", "cm²", "You could, but then you would have to change it to square metres to see how many tins."], ["mm", "mm²", "You could, but then you would have to change it to square metres to see how many tins."]], R:[["The tin of paint is in square metres too", ["m"]], ["7200 is a whole number, so it is more exact", [], "0.72\u00a0m² is just as exact. It is the same area."], ["It has the smallest number", [], "A small number doesn’t make it a better unit. What is it for?"], ["Desks are measured in centimetres", [], "Their sides might be. But the paint is sold by the square metre."]] },
    { k:"print", q:"A bank card is 4590\u00a0mm², or 45.9\u00a0cm², or 0.00459\u00a0m². You are <b>making a picture</b> for it, and the printer works in millimetres.", U:[["mm", "mm²"], ["cm", "cm²", "It would work, but the printer’s measurements are in millimetres."], ["m", "m²", "It would work, but the printer’s measurements are in millimetres."]], R:[["It goes with the measurements that the printer uses", ["mm"]], ["The biggest number is the most exact", [], "All three are exact. They are the same area."], ["You can picture 46 squares", [], "That is true, but the printer needs millimetres."], ["Pictures are always in square centimetres", [], NOP]] },
    { k:"wallet", q:"A bank card is 4590\u00a0mm², or 45.9\u00a0cm², or 0.00459\u00a0m². You are <b>telling a friend</b> how much room it takes up.", U:[["cm", "cm²"], ["mm", "mm²", "It is right, but 4590 of anything is hard to picture."], ["m", "m²", "It is right, but such a small part of 1 is hard to picture."]], R:[["It is about 46 squares, and your friend can picture that", ["cm"]], ["The biggest number sounds the best", [], "Your friend has to picture it."], ["Square metres are the proper unit", [], "Any square unit is a proper unit."], ["The three numbers are different, so only one is right", [], "They are all the same area."]] } ],
  medium:[
    { k:"glass", q:"The front of a phone is 10\u202F500\u00a0mm², or 105\u00a0cm², or 0.0105\u00a0m². You are <b>ordering glass for 10\u202F000 phones</b>, and it is sold by the square metre.", U:[["m", "m²"], ["cm", "cm²", "You could, but then you would have to change it to square metres to order it."], ["mm", "mm²", "You could, but then you would have to change it to square metres to order it."]], R:[["It matches how the glass is sold", ["m"]], ["About 100 squares is easy to picture", [], "That is true, but the order has to be in square metres."], ["0.0105 is too small to be right", [], "It is the same area as 105\u00a0cm²."], ["It has the most digits, so it is the most exact", [], "All three are exact. They are the same area."]] },
    { k:"friend", q:"The front of a phone is 10\u202F500\u00a0mm², or 105\u00a0cm², or 0.0105\u00a0m². You are <b>telling a friend</b> how big it is.", U:[["cm", "cm²"], ["mm", "mm²", "It is right, but 10\u202F500 of anything is hard to picture."], ["m", "m²", "It is right, but such a small part of 1 is hard to picture."]], R:[["It is about 100 squares, and your friend can picture that", ["cm"]], ["Glass is sold by the square metre", [], "Your friend isn’t buying glass."], ["The biggest number is the most exact", [], "All three are exact. They are the same area."], ["Phones are always in square millimetres", [], "Any square unit can be right. Who is it for?"]] },
    { k:"block", q:"A house block is 500\u00a0m², or 0.05\u00a0ha, or 5\u202F000\u202F000\u00a0cm². You are <b>selling it</b>.", U:[["m", "m²"], ["ha", "ha", "It is right, but 0.05 of something is hard to picture."], ["cm", "cm²", "It is right, but nobody can picture 5 million of anything."]], R:[["A buyer can pace out one square, and picture 500 of them", ["m"]], ["Land is always in hectares", [], "Big pieces of land often are. This one is only a small part of a hectare."], ["5\u202F000\u202F000 sounds bigger, and that is more honest", [], "It is the same block, and the number is hard to picture."], ["It has the smallest number", [], "A small number doesn’t make it a better unit."]] },
    { k:"suburb", q:"A house block is 500\u00a0m², or 0.05\u00a0ha, or 5\u202F000\u202F000\u00a0cm². You are <b>planning a suburb</b>, and all of the land is in hectares.", U:[["ha", "ha"], ["m", "m²", "You could, but then you would have to change it to compare it with the rest."], ["cm", "cm²", "You could, but then you would have to change it to compare it with the rest."]], R:[["It is in the same unit as the rest of the land", ["ha"]], ["A buyer can picture 500 squares", [], "That is true, but nobody is buying it yet."], ["Hectares are always best for land", [], "Not always. Here it is because all the other land is in hectares."], ["It has the biggest number", [], NOP]] } ],
  spicy:[
    { k:"farm", q:"A paddock is 100\u202F000\u00a0m², or 10\u00a0ha, or 0.1\u00a0km². You are <b>selling it</b>.", U:[["ha", "ha"], ["m", "m²", "It is right, but 100\u202F000 of anything is hard to picture."], ["km", "km²", "It is right, but a whole number is easier to picture than 0.1."]], R:[["10 is easy to say, and other farms are sold that way", ["ha"]], ["It has the biggest number, so it sounds better", [], "A buyer has to picture it."], ["Land is always in square kilometres", [], "Countries and states are. A paddock is much smaller."], ["Only one of the three is right", [], "They are all the same area."]] },
    { k:"bag", q:"A paddock is 100\u202F000\u00a0m², or 10\u00a0ha, or 0.1\u00a0km². You are <b>spreading fertiliser</b>, and the bag says 20\u00a0g for each square metre.", U:[["m", "m²"], ["ha", "ha", "You could, but the bag gives an amount for each square metre."], ["km", "km²", "You could, but the bag gives an amount for each square metre."]], R:[["The bag gives an amount for each square metre", ["m"]], ["10 is easy to say", [], "That is true. But which number do you multiply by 20\u00a0g?"], ["Farms are always in hectares", [], "They often are, but the bag isn’t."], ["The biggest number is the most exact", [], "All three are exact. They are the same area."]] },
    { k:"sign", q:"A park is 1\u202F890\u202F000\u00a0m², or 189\u00a0ha, or 1.89\u00a0km². You are <b>writing the sign</b> for its gate.", U:[["ha", "ha"], ["km", "km²"], ["m", "m²", "It is right, but nearly 2 million of anything is hard to picture."]], R:[["189 is a whole number that people can read at a glance", ["ha"]], ["People know how far a kilometre is, so they can picture the squares", ["km"]], ["A sign should use the biggest number", [], "People have to picture it."], ["The unit doesn’t matter, because they are the same area", [], "They are the same area. But who is going to read it?"]] },
    { k:"city", q:"A park is 1\u202F890\u202F000\u00a0m², or 189\u00a0ha, or 1.89\u00a0km². You are <b>comparing it with a city</b>, and the city’s area is in square kilometres.", U:[["km", "km²"], ["ha", "ha", "You could, but then one of them would have to be changed first."], ["m", "m²", "You could, but then one of them would have to be changed first."]], R:[["Then both of them are in the same unit", ["km"]], ["189 is a whole number", [], "That is true, but the city isn’t in hectares."], ["Parks are always in hectares", [], "They often are. What are you comparing it with?"], ["1.89 is a small number, so the park looks small", [], NOP]] } ] };
/* =====================================================================
   UNITS OF AREA (un) — an area is a number of squares.
   From How Big Is a Hectare? NESA MA4-ARE-C-01, dot points 12 and 13.
   ===================================================================== */
const HBT = { fi:1, sr:1, pt:1, on:1, dn:2, up:2, cd:2, mx:2, wr:2, mk:2, pu:3, wu:3, rs:3, cp:3, ho:4, pk:4, pl:4 };
const hbM = (q, o) => Object.assign({ eng:"hb", view:VIEW.hb, mq:Object.assign({ l:"sweet" }, q, { tab:HBT[q.k] }) }, o || {}), hbA = (level, q, o) => hbM(q, Object.assign({ view:"How Big? Another one", stop:"last", same:false }, level === "spicy" ? { after:true } : {}, o || {}));
const DNq = (o, a, b, U, u) => ({ k:"dn", o, a, b, U, u }), UPq = (A, u, U) => ({ k:"up", A, u, U }), otherU = (L, f) => pick(L.filter(f));
const sdT = { cm:"10\u00a0mm", m:"100\u00a0cm", ha:"100\u00a0m", km:"1000\u00a0m" }, rowsW = (U, u) => U === "km" && u === "ha" ? "10 rows of 10" : U === "cm" ? "10 rows of 10" : `${nU(nAl(U, u))} rows of ${nU(nAl(U, u))}`, oneB = U => U === "ha" ? "1\u00a0hectare" : `1\u00a0${sqU(U)}`;
const facW = (U, u) => `${oneB(U)} is ${rowsW(U, u)}: ${UA(nIn(U, u), u)}`;

/* ---------- what 6 cm² looks like ---------- */
function unSee(level){
  const n = pick([6, 8, 10, 12]), u = pick(["cm", "m"]), F0 = { 6:[[3, 2]], 8:[[4, 2]], 10:[[5, 2]], 12:[[4, 3], [6, 2]] }[n], ok = [[rcC(...pick(F0)), "r"], [blob(n), "b"]], no = [[rcC(...{ 6:[6, 6], 8:[8, 8], 10:[10, 10], 12:[12, 12] }[n]), `Its sides are ${n}\u00a0${u}, but it has ${n * n} squares.`], [blob(n + pick([-1, 1])), `Count the squares again. It isn’t ${n}.`]], z = 12;
  const L = shuffle(ok.map(q => ({ h:SQS(q[0], { z, aria:`${q[0].length} squares${q[1] === "b" ? " in an odd shape" : ""}` }), ok:true, z:q[0].length })).concat(no.map(q => ({ h:SQS(q[0], { z, aria:`${q[0].length} squares` }), ok:false, why:q[1], z:q[0].length }))));
  return BDQ(hbA(level, { k:"sr", u, n:n === 6 ? 8 : 6, c:n === 6 ? 4 : 3, r:2 }, { cat:"un-see", key:"see", start:"wh", land:"nx", sig:"s" + n + u + L.map(q => q.z).join(), q:`Each small square is 1\u00a0${sqU(u)}. Choose <b>every</b> drawing with an area of <b>${n}\u00a0${sqU(u)}</b>.`, why:() => `${n}\u00a0${sqU(u)} means ${n} of the squares, in any shape at all.` }), { mode:"many", L });
}
/* ---------- how many small squares fill a big one? ---------- */
function unFill(level){
  const [U, u] = level === "sweet" ? ["cm", "mm"] : level === "mild" ? ["m", "cm"] : pick([["ha", "m"], ["km", "ha"]]), a = nAl(U, u), N = nIn(U, u);
  if(level === "medium") return NUMQ(hbA(level, U === "ha" ? { k:"fi", U:"km", u:"ha" } : { k:"fi", U:"ha", u:"m" }, { cat:"un-fill", key:"fill", calc:false, start:"r1", land:"al", sig:"fm" + U, q:U === "ha" ? "A hectare is 100\u00a0m along each side. How many square metres are in 1\u00a0hectare?" : "A hectare is 100\u00a0m along each side. How many hectares are in 1\u00a0km²?", why:() => U === "ha" ? `A row along the bottom is 100 squares, and there are 100 rows: ${SUMU(`100 × 100 = ${nU(1e4)}`)}.` : `1\u00a0km is 1000\u00a0m, so 10 hectares fit along each side: ${SUMU("10 × 10 = 100")}.` }), [FU(N, u, [[a, "That is only one row of them."], [U === "ha" ? 1000 : 1000, "How many fit along the bottom, and how many rows are there?"], [2 * a, "Multiply the two sides. Don’t add them."], [4 * a, "That is how many go round the edge."]])]);
  return FORMQ(hbM({ k:"fi", U, u }, { cat:"un-fill", key:"fill", start:"r1", stop:"r1", land:"wy", scn:{ skip:["bn*", "lb*"] }, sig:"f" + U, q:`Fill 1\u00a0${sqU(U)} with squares that are 1\u00a0${u} along each side. How many are there?`, why:() => `${facW(U, u)}. ${nU(a)} is only the first row.` }), [rowF("Along the bottom", Fr_(a, [[N, "That is how many there are altogether."], [U === "m" ? 10 : 100, `1\u00a0${U} is ${sdT[U]}.`]], { al:"Along the bottom" })), rowF("How many rows", Fr_(a, [[1, "One row doesn’t fill it. How high is it?"], [N, "That is how many there are altogether."]], { al:"How many rows" })), rowF("Altogether", Fr_(N, [[a, "That is only one row."], [2 * a, `There are ${nU(a)} rows of ${nU(a)}: multiply them.`], [4 * a, "That is how many go round the edge."]], { al:"Altogether" }))]);
}
/* ---------- a unit, and a reason. More than one can be right ---------- */
function unWhy(level){
  const Z = pick(UWY[level]), un = k => Z.U.find(z => z[0] === k), fits = r => Z.R[+r][1], good = Z.R.findIndex(r => r[1].length), sU = L => L.slice().sort((a, b) => UNE.UL.indexOf(a) - UNE.UL.indexOf(b)).map(k => un(k)[1]).join(", ").replace(/, ([^,]*)$/, " or $1"), mq = { sweet:{ k:"pu", i:HBE.PUh.findIndex(z => z.th !== Z.k && z.th === pick(["rug", "court", "door"])) }, mild:{ k:"wu", i:3 }, medium:{ k:"wu", i:1 }, spicy:{ k:"wu", i:4 } }[level]; if(mq.i < 0) mq.i = Z.k === "court" ? 0 : 7;
  return FORMC(hbA(level, mq, { cat:"un-why", key:"why", start:level === "sweet" ? "wh" : "sm", land:level === "sweet" ? "hm" : "wy", sig:"w" + Z.k, q:`${Z.q} Choose a unit, and a reason that goes with it.${level === "sweet" ? " <span class=\"tipS\">More than one answer can be right.</span>" : ""}`, why:() => { const G = Z.R.filter(r => r[1].length); return G.map(r => `<b>${sU(r[1])}</b>: ${lc(r[0]).replace(/^(it) /, "it ")}.`).join(" "); } }), [
    { lab:"The unit", opts:(level === "sweet" ? Z.U.slice().sort((a, b) => UNE.UL.indexOf(a[0]) - UNE.UL.indexOf(b[0])) : Z.U.slice().sort((a, b) => UNE.UL.indexOf(a[0]) - UNE.UL.indexOf(b[0]))).map(z => [z[0], z[1]]), ans:Z.R[good][1][0], whys:{} },
    { lab:"The reason", opts:shuffle(Z.R.map((r, i) => [String(i), r[0]])), ans:String(good), whys:{} }], P => { const u = P[0], r = P[1]; if(fits(r).includes(u)) return true; if(!fits(r).length){ const m = Z.R[+r][2]; return { bad:un(u)[2] ? [0, 1] : [1], say:m }; } if(un(u)[2]) return { bad:[0], say:un(u)[2] }; return { bad:[1], say:`That reason goes with ${sU(fits(r))}, and you chose ${un(u)[1]}.` }; });
}
/* ---------- change the sides first ---------- */
function unSides(level){
  if(level === "medium"){ const [o, a, b, d] = pick([["a table top", 1.5, .8, "73\u00a0cm high"], ["a window", 1.2, .9, "2\u00a0m from the ground"], ["a whiteboard", 2.4, 1.2, "3\u00a0cm thick"], ["a notice board", 1.8, 1.1, "2\u00a0cm thick"], ["a rug", 2.5, 1.6, "1\u00a0cm thick"]]), A = r6(a * b), N = r6(A * 1e4); return NUMQ(hbA(level, DNq("a banner", 5, 1, "m", "cm"), { cat:"un-sides", key:"sides" + o, calc:true, keys:`${a * 100}*${r6(b * 100)}=`, start:"sd", land:"ar", sig:"sd" + o, q:`${cap(o)} is ${lnU(a, "m")} by ${lnU(b, "m")}, and it is ${d}. What is its area in cm²?`, why:() => `Its sides are ${lnU(r6(a * 100), "cm")} and ${lnU(r6(b * 100), "cm")}: ${SUMU(`${nU(r6(a * 100))} × ${nU(r6(b * 100))} = ${nU(N)}`)}. That isn’t ${nU(r6(A * 100))}, because 1\u00a0m² is ${UA(1e4, "cm")}.` }), [FU(N, "cm", [[r6(A * 100), "That is × 100. There are 100 rows of 100 in a square metre."], [A, "That is its area in square metres."], [r6((a + b) * 100), "That adds the sides. Multiply them."], [r6(A * 1000), "1\u00a0m² isn’t 1000\u00a0cm². It is 100 rows of 100."]])]); }
  const sw = level === "sweet", [U, u, k] = sw ? ["cm", "mm", 10] : ["m", "cm", 100], [o, a, b, x] = pick(sw ? [["a sticker", 3, 2], ["an eraser", 5, 2], ["a name tag", 8, 5], ["a ticket", 6, 3], ["a label", 4, 3]] : [["a garden bed", 4, 2, "the soil is 30\u00a0cm deep"], ["a stage", 6, 4, "it is 80\u00a0cm high"], ["a mattress", 2, 1, "it is 25\u00a0cm thick"], ["a rug", 3, 2, "it is 2\u00a0cm thick"], ["a pool", 5, 3, "it is 90\u00a0cm deep"]]);
  return FORMQ(hbA(level, sw ? DNq(...otherU([["a sticker", 3, 2], ["a ticket", 6, 3]], z => z[0] !== o), "cm", "mm") : DNq(...otherU([["a rug", 3, 2], ["a mat", 3, 1], ["a stage", 6, 4]], z => z[0] !== o), "m", "cm"), { cat:"un-sides", key:"sides", start:"sd", land:"ot", sig:"sd" + o, q:sw ? `${cap(o)} is ${a}\u00a0cm by ${b}\u00a0cm. What is its area in mm²? Change the sides first.` : `${cap(o)} is ${a}\u00a0m by ${b}\u00a0m, and ${x}. What is the area of its ${o === "a pool" ? "surface" : "top"} in cm²? Change the sides first.`, why:() => `1\u00a0${U} is ${sdT[U]}, so ${SUMU(`${nU(a * k)} × ${nU(b * k)} = ${nU(a * b * k * k)}`)}. There are ${nU(k * k)} small squares in 1\u00a0${sqU(U)}, so it is ${a * b} × ${nU(k * k)}.` }), [
    rowF("One side", Fr_(a * k, [[a, `That is in ${U}. How many ${u} is it?`], [a * k * 10, `1\u00a0${U} is ${sdT[U]}.`], [a * k / 10, `1\u00a0${U} is ${sdT[U]}.`]], { unit:u, al:"One side" })), rowF("The other side", Fr_(b * k, [[b, `That is in ${U}. How many ${u} is it?`], [b * k * 10, `1\u00a0${U} is ${sdT[U]}.`], [b * k / 10, `1\u00a0${U} is ${sdT[U]}.`]], { unit:u, al:"The other side" })), rowF("The area", FU(a * b * k * k, u, [[a * b * k, `Both sides changed, so it is × ${k} twice.`], [a * b, `That is in ${sqU(U)}.`], [(a + b) * k, "That adds the sides. Multiply them."]], { al:"The area" }))]);
}
/* ---------- more squares, or fewer? ---------- */
function unMore(level){
  const [o, U, u] = pick([["a stamp", "cm", "mm"], ["a desk top", "m", "cm"], ["a rug", "m", "cm"], ["a bank card", "cm", "mm"]]), up = half(), [f, t] = up ? [U, u] : [u, U];
  return CH(hbA(level, DNq(...pick([["a ticket", 6, 3], ["a label", 4, 3]]), "cm", "mm"), { cat:"un-more", key:"more", start:"gu", land:"ar", sig:"mo" + o + up, q:`You know the area of ${o} in ${sqU(f)}, and you change it to ${sqU(t)}. What happens to the number?`, why:() => `A ${sqU(t)} is a ${up ? "smaller" : "bigger"} square, so it takes ${up ? "more" : "fewer"} of them to cover the same thing.` }), up ? [["It gets bigger"], ["It gets smaller, because the squares are smaller", "The squares are smaller, so you need more of them."], ["It stays the same, because it is the same thing", "It covers the same amount. But count the squares: is it the same number?"]] : [["It gets smaller"], ["It gets bigger, because the squares are bigger", "The squares are bigger, so you need fewer of them."], ["It stays the same, because it is the same thing", "It covers the same amount. But count the squares: is it the same number?"]]);
}
/* ---------- the same area, or not? ---------- */
function unTrue(level){
  const P = level === "sweet" ? [["cm", "mm", [1, 2, 3, 5, 6]]] : [["cm", "mm", [4, 7]], ["m", "cm", [1, 2, 3, 5, .5]]], T = P.flatMap(([U, u, L]) => L.flatMap(v => [[`${UA(v, U)} and ${UA(cvA(v, U, u), u)}`, "s", v, U], [`${UA(v, U)} and ${UA(r6(v * nAl(U, u)), u)}`, "d", v, U]])), L = until(() => { const a = shuffle(T.filter(z => z[1] === "s")).slice(0, 2), b = shuffle(T.filter(z => z[1] === "d")).slice(0, 2); return a.concat(b); }, Z => new Set(Z.map(z => z[2] + z[3])).size > 2);
  return SORTQ(hbA(level, level === "sweet" ? { k:"on", U:"cm", u:"mm" } : { k:"on", U:"m", u:"cm" }, { cat:"un-true", key:"true", start:"ct", land:"fx", sig:"tr" + L.map(z => z[0]).join(), q:"Are these two areas the same?", nudge:level === "sweet" ? "How many squares of 1\u00a0mm fill 1\u00a0cm²? Fill one row, then all of the rows." : "How many small squares fill one big one? Fill one row, then all of the rows.", why:() => level === "sweet" ? `${facW("cm", "mm")}. So multiply by 100, not by 10.` : `${facW("cm", "mm")}. And ${facW("m", "cm")}.` }), L.map(z => [z[0], z[1]]), [["s", "The same"], ["d", "Different"]]);
}
/* ---------- from smallest to largest ---------- */
function unOrd(level){
  const V = { sweet:() => shuffle([[1, "mm"], [1, "cm"], [1, "m"], [1, "ha"], [1, "km"]]).slice(0, 4), mild:() => pick([[[50, "mm"], [2, "cm"], [300, "mm"], [1, "m"]], [[1, "m"], [5000, "cm"], [90, "cm"], [2, "m"]], [[400, "mm"], [5, "cm"], [1000, "cm"], [.5, "m"]], [[30, "mm"], [1, "cm"], [500, "cm"], [1, "m"]]]), medium:() => pick([[[.3, "m"], [4000, "cm"], [500, "cm"], [2, "m"]], [[1, "ha"], [5000, "m"], [2, "km"], [30, "ha"]], [[60, "cm"], [5000, "mm"], [.01, "m"], [9, "cm"]], [[8000, "m"], [2, "ha"], [.5, "km"], [1, "ha"]]]), spicy:() => [] }[level](), W = V.map(z => ({ h:UA(z[0], z[1]), v:cvA(z[0], z[1], "mm"), z })), us = [...new Set(V.map(z => z[1]))], ck = level === "sweet" ? "" : (() => { const u = V.map(z => z[1]).sort((a, b) => UNE.UL.indexOf(a) - UNE.UL.indexOf(b))[0]; return u; })();
  return BDQ(hbA(level, level === "sweet" ? { k:"pu", i:1 } : level === "mild" ? { k:"cp", A:[5, "cm"], B:[450, "mm"] } : { k:"cp", A:[.8, "ha"], B:[9000, "m"] }, { cat:"un-ord", key:"ord", start:level === "sweet" ? "wh" : "un", land:level === "sweet" ? "bu" : "ot", sig:"or" + V.join(), q:"Put these areas in order, from the smallest to the largest.", why:() => level === "sweet" ? `The longer the side, the bigger the square. ${us.includes("ha") ? "A hectare is 100\u00a0m along each side" : "A square kilometre is 1000\u00a0m along each side"}.` : `Put them all in ${sqU(ck)}: ${W.slice().sort((a, b) => a.v - b.v).map(q => `${q.h}${q.z[1] === ck ? "" : ` is ${UA(cvA(q.z[0], q.z[1], ck), ck)}`}`).join(", ")}.` }), { mode:"ord", L:shuffle(W), ends:["smallest", "largest"], whyO:(a, b) => `${b.h} is smaller than ${a.h}.` });
}
/* ---------- about how big is it? ---------- */
const ABT = { sweet:[["a stamp", 12, "cm", "4\u00a0cm by 3\u00a0cm"], ["a bank card", 46, "cm", "about 8.5\u00a0cm by 5.4\u00a0cm"], ["a rug", 6, "m", "3\u00a0m by 2\u00a0m"], ["a classroom floor", 63, "m", "9\u00a0m by 7\u00a0m"], ["a phone", 105, "cm", "7\u00a0cm by 15\u00a0cm"]], mild:[["a sheet of A4 paper", 620, "cm", "21\u00a0cm by 29.7\u00a0cm"], ["a netball court", 465, "m", "30.5\u00a0m by 15.25\u00a0m"], ["a door", 1.6, "m", "80\u00a0cm by 2\u00a0m"], ["an Olympic pool", 1250, "m", "50\u00a0m by 25\u00a0m"], ["a house block", 500, "m", "25\u00a0m by 20\u00a0m"]] };
function unAbout(level){
  const [o, v, u, d] = pick(ABT[level]), sm = v * u.length > 0, up = u === "cm" ? "m" : "km", dn = u === "cm" ? "mm" : "cm"; void sm;
  const byU = half(), L = byU ? [[UA(v, u)], [UA(v, up), `One square of 1\u00a0${sqU(up)} is ${up === "m" ? "a big step" : "a long walk"} along each side. That is far too big.`], [UA(v, dn), `${UA(v, dn)} is ${dn === "mm" ? "smaller than a fingernail or two" : v < 100 ? "smaller than your hand" : "about as big as a book, or smaller"}. That is far too small.`]] : [[UA(v, u)], [UA(r6(v * 100), u), `That is 100 times too big. It is ${d}.`], [UA(r6(v / 100), u), `That is 100 times too small. It is ${d}.`]];
  return CH(hbA(level, { k:"pu", i:level === "sweet" ? 0 : 2 }, { cat:"un-about", key:"about", row:true, start:"hm", land:"bu", sig:"ab" + o + byU, q:`About how big is ${o}?`, why:() => `It is ${d}, so it is about ${UA(v, u)}.` }), L);
}
/* ---------- into a bigger unit ---------- */
function unUp(level){
  if(level === "spicy"){ const [o, a, b, x] = pick([["A paddock", 400, 250, "It has a gate 4\u00a0m wide."], ["An orchard", 300, 150, "The trees are 5\u00a0m apart."], ["A park", 150, 80, "The path round it is 460\u00a0m long."], ["A sports field", 120, 70, "The lights are 15\u00a0m high."], ["A school", 250, 160, "Its fence is 1.8\u00a0m high."], ["A vineyard", 600, 350, "The rows are 3\u00a0m apart."]]), A = a * b, V = A / 1e4; return NUMQ(hbA(level, { k:"up", o:"a paddock", a:200, b:150, u:"m", U:"ha" }, { cat:"un-up", key:"up", calc:true, keys:`${a}*${b}/10000=`, start:"ar", land:"de", sig:"up" + o, q:`${o} is ${a}\u00a0m by ${b}\u00a0m. ${x} What is its area in hectares?`, why:() => `${SUMU(`${a} × ${b} = ${nU(A)}`)}, and 1\u00a0ha is ${UA(1e4, "m")}. So it is ${SUMU(`${nU(A)} ÷ ${nU(1e4)} = ${nU(V)}`)}\u00a0ha.` }), [FU(V, "ha", [[A, "That is in square metres."], [A / 1000, "1\u00a0ha isn’t 1000\u00a0m². It is 100 rows of 100."], [A / 100, "1\u00a0ha isn’t 100\u00a0m². It is 100 rows of 100."], [(a + b) * 2 / 1e4, "That uses the distance round it."]])]); }
  const [u, U, A] = level === "sweet" ? ["mm", "cm", pick([200, 300, 400, 700, 900, 1200])] : level === "mild" ? ["cm", "m", pick([20000, 30000, 50000, 80000])] : ["cm", "m", pick([4500, 25000, 6000, 12000, 3500, 7200])], V = cvA(A, u, U), n = nIn(U, u), a = nAl(U, u);
  return NUMQ(hbA(level, UPq({ sweet:pick([200, 400, 900].filter(z => z !== A)), mild:pick([20000, 40000].filter(z => z !== A)), medium:pick([25000, 6000].filter(z => z !== A)) }[level], u, U), { cat:"un-up", key:"up", calc:false, start:"rw", land:"de", sig:"up" + A, q:`What is <b>${UA(A, u)}</b> in ${sqU(U)}?`, why:() => `${UA(n, u)} make 1\u00a0${sqU(U)}, so ${SUMU(`${nU(A)} ÷ ${nU(n)} = ${nU(V)}`)}.` }), [FU(V, U, [[r6(A / a), `${nU(a)} squares are only one row of 1\u00a0${sqU(U)}. It takes ${nU(a)} rows.`], [A * n, `The squares are bigger, so you need fewer of them. Divide.`], [A * a, "The squares are bigger, so you need fewer of them. Divide."], [r6(A / 1000), `1\u00a0${sqU(U)} is ${UA(n, u)}.`], [r6(V * 10), `1\u00a0${sqU(U)} is ${UA(n, u)}.`], [r6(V / 10), `1\u00a0${sqU(U)} is ${UA(n, u)}.`]].filter(z => !near(z[0], V)))]);
}
/* ---------- a part of a big square ---------- */
const FRn = { .5:"Half", .25:"A quarter", .75:"Three quarters", .1:"A tenth", .2:"A fifth" };
function unPart(level){
  const [U, u, f] = level === "mild" ? ["cm", "mm", pick([.5, .25, .1, .2, .75])] : pick([["m", "cm", pick([.5, .25, .75, .1, .2])], ["ha", "m", pick([.5, .25, .1, .2])]]), n = nIn(U, u), V = r6(f * n), a = nAl(U, u);
  return NUMQ(hbA(level, { k:"pt", U:level === "mild" ? "m" : U === "m" ? "ha" : "m", u:level === "mild" ? "cm" : U === "m" ? "m" : "cm", f:pick([.5, .1, .2].filter(z => z !== f)) }, { cat:"un-part", key:"part", calc:false, start:"wh", land:"al", sig:"pt" + U + f, q:`${FRn[f]} of ${U === "ha" ? "a hectare" : `1\u00a0${sqU(U)}`} is covered. How many ${sqU(u)} is that?`, why:() => `${facW(U, u)}. ${FRn[f]} of ${nU(n)} is ${nU(V)}.` }), [FU(V, u, [[r6(f * a), `That is ${FRn[f].toLowerCase()} of one row. There are ${nU(a)} rows.`], [n, "That is all of it."], [r6(f * f * n), `That is what you get when both sides are ${FRn[f].toLowerCase()} as long. Here ${FRn[f].toLowerCase()} of the area is covered.`], [r6(n - V), "That is the part that isn’t covered."]].filter(z => !near(z[0], V)))]);
}
/* ---------- can that be right? ---------- */
const CAN = [["a door", 1.6, ["mm", "cm", "ha"], "m", "0.8\u00a0m by 2\u00a0m"], ["a stamp", 12, ["mm", "m", "ha"], "cm", "4\u00a0cm by 3\u00a0cm"], ["a desk top", .72, ["cm", "ha", "km"], "m", "1.2\u00a0m by 0.6\u00a0m"], ["a netball court", 465, ["cm", "ha", "km"], "m", "30.5\u00a0m by 15.25\u00a0m"], ["a sheet of A4 paper", 624, ["mm", "m", "ha"], "cm", "21\u00a0cm by 29.7\u00a0cm"], ["a paddock", 10, ["cm", "m", "km"], "ha", "400\u00a0m by 250\u00a0m"], ["a phone", 105, ["mm", "m", "ha"], "cm", "7\u00a0cm by 15\u00a0cm"]];
function unCan(level){
  const [o, v, W, r, d] = pick(CAN), w = pick(W), big = UNE.UL.indexOf(w) > UNE.UL.indexOf(r), who = pick(PEOPLE), rest = W.filter(z => z !== w), i = pick([0, 2, 3, 4, 5].filter(k => HBE.RS[k].th !== { "a door":"door", "a stamp":"stamp", "a desk top":"desk", "a netball court":"court", "a sheet of A4 paper":"a4", "a paddock":"farm" }[o]));
  return CH(hbA(level, { k:"rs", i }, { cat:"un-can", key:"can", row:true, start:"cn", land:"hw", sig:"cn" + o + w, q:`${who} says that ${o} is ${UA(v, w)}. The number is right, but the unit isn’t. What should it be?`, why:() => `${cap(o)} is ${d}${o === "a sheet of A4 paper" ? ", about" : ":"} ${UA(v, r)}. ${UA(v, w)} would be far too ${big ? "big" : "small"}.` }), [[UA(v, r)]].concat(rest.map(k => [UA(v, k), `That is far too ${UNE.UL.indexOf(k) > UNE.UL.indexOf(r) ? "big" : "small"}. Picture one square of that unit next to it.`])));
}
/* ---------- two different units ---------- */
function unTwo(level){
  const T = level === "medium" ? [["A bookmark", 15, "cm", 40, "mm", ["mm", "cm"]], ["A ribbon", 3, "m", 5, "cm", ["cm", "m"]], ["A shelf", 2, "m", 45, "cm", ["cm", "m"]], ["A hallway", 6, "m", 120, "cm", ["cm", "m"]], ["A bench top", 3, "m", 60, "cm", ["cm", "m"]]].map(z => [z[0], "", z[1], z[2], z[3], z[4], z[5], ""]) : [["A shelf", "the top of ", 1.8, "m", 35, "cm", ["cm", "m"], ", and 25\u00a0mm thick"], ["A road", "", 2.5, "km", 8, "m", ["m", "ha"], ", and its white lines are 10\u00a0cm wide"], ["A bench top", "the top of ", 2.4, "m", 65, "cm", ["cm", "m"], ", and 40\u00a0mm thick"], ["A strip of land", "", .4, "km", 50, "m", ["m", "ha"], ", with a fence 1.5\u00a0m high"], ["A glass shelf", "the top of ", 1.2, "m", 250, "mm", ["mm", "cm", "m"], ", and 6\u00a0mm thick"]];
  const [o, top, a, ua, b, ub, US, x] = pick(T), sd = (v, u) => v * { mm:1e-3, cm:1e-2, m:1, km:1e3 }[u], A = +(sd(a, ua) * sd(b, ub)).toPrecision(9), val = u => cvA(A, "m", u), best = US[US.length - 1], bad = r6(a * b), OPT = UNE.UL.filter(u => US.includes(u) || u === "m" || u === "cm").slice(0, 4);
  return FORMC(hbA(level, { k:"mx", o:"a bench top", a:2, U:"m", b:50, u:"cm" }, { cat:"un-two", key:"two", calc:true, start:"mu", land:"eq", sig:"tw" + o, q:`${o} is ${lnU(a, ua)} long and ${lnU(b, ub)} wide${x}. ${top ? "What is the area of its top" : "What is its area"}? <span class="tipS">Choose any unit that you like.</span>`, why:() => `Put both sides in the same unit first. It is ${US.map(u => UA(val(u), u)).join(", or ").replace(/, or ([^,]*), or /, ", $1, or ")}.` }), [rowF("The area", Fr_(val(best), [], { al:"The area", w:"wd" })), { lab:"The unit", opts:OPT.map(u => [u, sqU(u)]), ans:best, whys:{} }], (P, V) => { const u = P[1], v = V[0]; if(near(v, val(u))) return true; if(near(v, bad)) return { bad:[0], say:`That multiplies ${nU(a)} by ${nU(b)}, but one of them is in ${ua} and the other one is in ${ub}.` }; const k = UNE.UL.find(q => near(v, val(q))); if(k) return { bad:[1], say:`${nU(v)} is right for ${sqU(k)}, but you chose ${sqU(u)}.` }; return { bad:[0], say:"" }; });
}
/* ---------- which is bigger, and why? ---------- */
function unCmp(level){
  const T = level === "medium" ? [[1.2, "m", 9500, "cm"], [2, "m", 15000, "cm"], [5, "cm", 450, "mm"], [60, "cm", 7000, "mm"], [.4, "m", 3500, "cm"]] : [[3, "ha", 25000, "m"], [1.5, "km", 120, "ha"], [.8, "ha", 9000, "m"], [.25, "km", 30, "ha"], [2.4, "km", 200, "ha"]], [a, U, b, u] = pick(T), c = cvA(a, U, u), A = UA(a, U), B = UA(b, u), aW_ = c > b, sl = r6(a * nAl(U, u));
  return CH(hbA(level, level === "medium" ? { k:"cp", A:[.3, "m"], B:[4000, "cm"] } : { k:"cp", A:[.2, "km"], B:[25, "ha"] }, { cat:"un-cmp", key:"cmp", start:"un", land:"ot", sig:"cp" + a + U, q:`Which is bigger, <b>${A}</b> or <b>${B}</b>? Choose the answer with the right reason.`, why:() => `${A} is ${UA(c, u)}, and that is ${aW_ ? "more" : "less"} than ${B}.` }), aW_ ? [[`${A}, because it is ${UA(c, u)}`], [`${B}, because ${nU(b)} is more than ${nU(a)}`, "The numbers count different squares. Put them in the same unit first."], [`${B}, because ${A} is only ${UA(sl, u)}`, `${nU(nAl(U, u))} is only one row of ${oneB(U)}.`], [`${A}, because it is the bigger unit`, "That isn’t enough. A big number of small squares can be more."]] : [[`${B}, because ${A} is only ${UA(c, u)}`], [`${A}, because it is the bigger unit`, "A big number of small squares can be more. Put them in the same unit first."], [`${A}, because it is ${UA(r6(c * 10), u)}`, `Check it: ${facW(U, u)}.`], [`${B}, because ${nU(b)} is more than ${nU(a)}`, "It is bigger, but that isn’t why. The numbers count different squares."]], 4);
}
/* ---------- how many fit? ---------- */
function unFit(level){
  const [q, n, w, L, mq] = pick([
    ["A house block is 25\u00a0m by 20\u00a0m. How many of them make 1\u00a0hectare?", 20, `Each block is 500\u00a0m², and 1\u00a0ha is ${UA(1e4, "m")}: ${SUMU(`${nU(1e4)} ÷ 500 = 20`)}.`, [[500, "That is the area of one block, in square metres."], [2, "1\u00a0hectare isn’t 1000\u00a0m². It is 100 rows of 100."], [.2, "1\u00a0hectare isn’t 100\u00a0m². It is 100 rows of 100."]], "pool"],
    ["An Olympic pool is 50\u00a0m by 25\u00a0m. How many of them fit in 1\u00a0hectare?", 8, `2 fit along the 100\u00a0m side, and there are 4 rows. Or ${SUMU(`${nU(1e4)} ÷ ${nU(1250)} = 8`)}.`, [[1250, "That is the area of one pool, in square metres."], [6, "That adds 2 and 4. There are 4 rows of 2."], [4, "That is only one row."]], "block"],
    ["A paving tile is 50\u00a0cm by 50\u00a0cm. How many of them cover 1\u00a0m²?", 4, "2 fit along the bottom, and there are 2 rows.", [[2, "That is only one row."], [2500, "That is the area of one tile, in cm²."], [.04, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."]], "a4"],
    ["A wall tile is 20\u00a0cm by 10\u00a0cm. How many of them cover 1\u00a0m²?", 50, `5 fit along the bottom, and there are 10 rows. Or ${SUMU(`${nU(1e4)} ÷ 200 = 50`)}.`, [[5, "That is only one row."], [15, "That adds 5 and 10. There are 10 rows of 5."], [.5, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."], [200, "That is the area of one tile, in cm²."]], "a4"],
    ["A car space is 5\u00a0m by 2.5\u00a0m. How many of them would cover 1\u00a0hectare?", 800, `20 fit along one side, and there are 40 rows. Or ${SUMU(`${nU(1e4)} ÷ 12.5 = 800`)}.`, [[12.5, "That is the area of one car space, in square metres."], [60, "That adds 20 and 40. There are 40 rows of 20."], [8, "1\u00a0hectare isn’t 100\u00a0m². It is 100 rows of 100."], [80, "1\u00a0hectare isn’t 1000\u00a0m². It is 100 rows of 100."]], "pool"]]);
  return NUMQ(hbA(level, { k:"pk", th:mq, U:mq === "a4" ? "m" : "ha" }, { cat:"un-fit", key:"fit", calc:true, start:"al", land:"up", sig:"ft" + n, q, why:() => w }), [Fr_(n, L, { al:"How many" })]);
}
/* ---------- into a smaller unit, at Spicy ---------- */
function unDown(level){
  const [v, U, u] = pick([[.06, "ha", "m"], [2.5, "ha", "m"], [.4, "ha", "m"], [3.2, "km", "ha"], [.25, "km", "ha"], [.8, "km", "ha"], [.0105, "m", "cm"], [.35, "m", "cm"], [1.05, "m", "cm"], [.02, "km", "m"]]), V = cvA(v, U, u), a = nAl(U, u);
  return NUMQ(hbA(level, u === "m" ? { k:"cd", v:3.6, U:"ha", u:"m" } : { k:"cd", v:1.5, U:"km", u:"ha" }, { cat:"un-down", key:"down", calc:false, start:"in", land:"ck", sig:"dn" + v + U, q:`What is <b>${UA(v, U)}</b> in ${sqU(u)}?`, why:() => `${facW(U, u)}. So ${SUMU(`${nU(v)} × ${nU(nIn(U, u))} = ${nU(V)}`)}.` }), [FU(V, u, [[r6(v * a), `${nU(a)} is only one row of ${oneB(U)}. There are ${nU(a)} rows.`], [+(v / nIn(U, u)).toPrecision(9), "The squares are smaller, so you need more of them. Multiply."], [r6(V / 10), `Check it: ${facW(U, u)}.`], [r6(V * 10), `Check it: ${facW(U, u)}.`]].filter(z => !near(z[0], V)))]);
}
/* ---------- one side is missing ---------- */
function unSide(level){
  const [o, A, U, a, x] = pick([["A field", 1, "ha", 80, ""], ["A field", 1, "ha", 50, ""], ["A paddock", 3, "ha", 150, ", and its fence has 4 wires"], ["A vineyard", .5, "ha", 40, ", and its rows are 3\u00a0m apart"], ["A car park", .6, "ha", 75, ""], ["A forest", 2, "km", 800, ""], ["A table top", 1, "m", 80, ", and it is 75\u00a0cm high"], ["A garden bed", 2, "m", 40, ", and the soil is 30\u00a0cm deep"]]), u = U === "m" ? "cm" : "m", N = cvA(A, U, u), b = +(N / a).toPrecision(9);
  return NUMQ(hbA(level, U === "m" ? { k:"mk", o:"a garden bed", U:"m", u:"cm", a:50 } : { k:"mk", o:"a field", U:"ha", u:"m", a:a === 80 ? 40 : 80 }, { cat:"un-side", key:"side", calc:true, keys:`${N}/${a}=`, start:"hm", land:"sh", sig:"sd" + o + a, q:`${o} is a rectangle with an area of <b>${UA(A, U)}</b>. It is ${lnU(a, u)} wide${x}. How long is the ${o.replace(/^An? /, "")}, in ${u}?`, why:() => `${UA(A, U)} is ${UA(N, u)}, and ${SUMU(`${nU(N)} ÷ ${nU(a)} = ${nU(b)}`)}.` }), [Fr_(b, [[+(A * nAl(U, u) / a).toPrecision(6), `${UA(A, U)} is ${UA(N, u)}.`], [+(A * 1000 / a).toPrecision(9), `${UA(A, U)} is ${UA(N, u)}.`], [a, "Then it would be a square. Check its area."], [N, `That is its area, in ${sqU(u)}.`]].filter(z => !near(z[0], b)), { unit:u, al:"How long it is" })]);
}
/* ---------- real places ---------- */
function unPlace(level){
  const [o, id] = pick([["Centennial Park in Sydney", "cpark"], ["Lord Howe Island", "lhi"], ["The Royal National Park", "rnp"]]), toKm = half(.6), ha = inU(id, "ha"), km = inU(id, "km"), V = toKm ? km : ha;
  return NUMQ(hbA(level, { k:"pl", th:id === "cpark" ? "lhi" : "cpark" }, { cat:"un-place", key:"place", calc:false, start:"hm", land:"pi", sig:"pl" + id + toKm, q:`${o} has an area of ${toKm ? UA(ha, "ha") : UA(km, "km")}. What is that in ${toKm ? "km²" : "hectares"}?`, why:() => `1\u00a0km² is 10 rows of 10 hectares, so it is ${UA(100, "ha")}. ${SUMU(toKm ? `${nU(ha)} ÷ 100 = ${nU(km)}` : `${nU(km)} × 100 = ${nU(ha)}`)}.` }), [FU(V, toKm ? "km" : "ha", toKm ? [[r6(ha / 10), "10 hectares are only one row of 1\u00a0km²."], [ha * 100, "The squares are bigger, so you need fewer of them. Divide."], [r6(ha / 1000), "1\u00a0km² is 10 hectares along and 10 up. How many is that?"], [r6(ha / 1e4), `${nU(1e4)} is for m² and hectares.`]] : [[r6(km * 10), "10 hectares are only one row of 1\u00a0km²."], [r6(km / 100), "The squares are smaller, so you need more of them. Multiply."], [r6(km * 1000), "1\u00a0km² is 10 hectares along and 10 up. How many is that?"], [r6(km * 1e4), `${nU(1e4)} is for m² and hectares.`]])]);
}
/* ---------- areas in a job ---------- */
function unJob(level){
  const Z = pick([
    { k:"tile", q:"A wall is 3\u00a0m by 2\u00a0m, and 10\u00a0cm thick. You cover it with tiles that are 20\u00a0cm by 25\u00a0cm. How many tiles do you need?", n:120, un:"", w:`In cm², the wall is ${SUMU(`300 × 200 = ${nU(6e4)}`)} and a tile is ${SUMU("20 × 25 = 500")}. ${SUMU(`${nU(6e4)} ÷ 500 = 120`)}.`, L:[[.012, "One of those is in m², and the other one is in cm²."], [1.2, "1\u00a0m² is 100 rows of 100, so it is more than 100\u00a0cm²."], [500, "That is the area of one tile, in cm²."]] },
    { k:"seed", q:"One kilogram of grass seed covers 50\u00a0m². An oval is 0.3\u00a0ha. How many kilograms do you need?", n:60, un:"kg", w:`0.3\u00a0ha is ${UA(3000, "m")}, and ${SUMU(`${nU(3000)} ÷ 50 = 60`)}.`, L:[[150000, "That is what you get by multiplying. Each kilogram covers 50\u00a0m²: how many 50s are there?"], [6, "0.3\u00a0ha isn’t 300\u00a0m². A hectare is 100 rows of 100."], [.6, "0.3\u00a0ha isn’t 30\u00a0m². A hectare is 100 rows of 100."]] },
    { k:"desk", q:"You are painting 50 desk tops. Each one is 120\u00a0cm by 60\u00a0cm, and 3\u00a0cm thick. One tin of paint covers 12\u00a0m². How many tins do you need?", n:3, un:"", w:`One desk top is ${SUMU("1.2 × 0.6 = 0.72")}\u00a0m², so 50 of them are 36\u00a0m². ${SUMU("36 ÷ 12 = 3")}.`, L:[[.06, "That is for one desk. There are 50."], [300, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."], [36, "That is how many square metres there are to paint. How many tins is that?"]] },
    { k:"glass", q:"The glass for one phone is 105\u00a0cm². Glass is sold by the square metre. How many square metres do you need for 2000 phones?", n:21, un:"m²", w:`${SUMU(`2000 × 105 = ${nU(210000)}`)}\u00a0cm², and 1\u00a0m² is ${UA(1e4, "cm")}. ${SUMU(`${nU(210000)} ÷ ${nU(1e4)} = 21`)}.`, L:[[210000, "That is in cm². How many m² is it?"], [2100, "1\u00a0m² isn’t 100\u00a0cm². It is 100 rows of 100."]] },
    { k:"trees", q:"A farmer plants one tree for every 20\u00a0m². How many trees go in a paddock of 1.5\u00a0ha?", n:750, un:"", w:`1.5\u00a0ha is ${UA(15000, "m")}, and ${SUMU(`${nU(15000)} ÷ 20 = 750`)}.`, L:[[300000, "That is what you get by multiplying. How many 20s are there?"], [7.5, "1.5\u00a0ha isn’t 150\u00a0m². A hectare is 100 rows of 100."], [75, "1.5\u00a0ha isn’t 1500\u00a0m². A hectare is 100 rows of 100."]] } ]);
  return NUMQ(hbA(level, { k:"wu", i:4 }, { cat:"un-job", key:"job" + Z.k, calc:true, start:"sm", land:"s2", sig:"jb" + Z.k, q:Z.q, why:() => Z.w }), [Fr_(Z.n, Z.L, { unit:Z.un, al:"Your answer" })]);
}
/* ---------- make a hectare ---------- */
function unMake(level){
  const [A, U, u, S0] = pick([[1, "ha", "m", [200, 50]], [2, "ha", "m", [200, 100]], [.5, "ha", "m", [100, 50]], [1, "m", "cm", [200, 50]], [10, "ha", "m", [500, 200]]]), N = cvA(A, U, u), sq = near(Math.sqrt(N) % 1, 0) || isInt(r6(Math.sqrt(N)));
  return MAKEQ(hbA(level, { k:"mk", o:"a field", U:"ha", u:"m", a:80 }, { cat:"un-make", key:"make", start:"ln", land:"an", sig:"mk" + A + U, q:`Give the two sides of a rectangle with an area of exactly <b>${UA(A, U)}</b>${sq ? ", <b>but not a square</b>" : ""}.`, why:() => `The two sides have to make ${nU(N)}, because ${UA(A, U)} is ${UA(N, u)}. One answer is ${lnU(S0[0], u)} by ${lnU(S0[1], u)}.` }), [Fr_(S0[0], [], { unit:u, al:"One side" }), Fr_(S0[1], [], { unit:u, al:"The other side" })], "@0@ by @1@", ([a, b]) => { if(a <= 0 || b <= 0) return "A length has to be more than 0."; if(near(a * b, N)) return sq && near(a, b) ? { nudge:"That is right for a square. Now find one that isn’t a square." } : true; return near(a * b, A * nAl(U, u)) ? `Those make ${UA(r6(a * b), u)}, and that is only ${A === 1 ? "one row" : "a few rows"} of it.` : `Those make ${UA(+(a * b).toPrecision(9), u)}. You need ${nU(N)}.`; }, S0);
}
/* ---------- always, sometimes or never? ---------- */
const UNASN = [
  ["The same area is a bigger number in mm² than it is in cm².", "a", "The squares are smaller, so it takes more of them."],
  ["Two rectangles that are both 1\u00a0m² cover the same amount.", "a", "1\u00a0m² is an amount, whatever the shape is."],
  ["There are 100 hectares in 1\u00a0km².", "a", "10 rows of 10 hectares fill it."],
  ["A hectare is 100\u00a0m by 100\u00a0m.", "s", "It can be, but 200\u00a0m by 50\u00a0m is a hectare too."],
  ["Something with an area of 1\u00a0m² is 1\u00a0m wide.", "s", "It can be, but 2\u00a0m by 50\u00a0cm is 1\u00a0m² as well."],
  ["m² is the best unit for an area.", "s", "It depends on what you are measuring, and who it is for."],
  ["A rectangle that is 10\u00a0cm longer has 10\u00a0cm² more area.", "s", "Only if it is 1\u00a0cm wide."],
  ["There are 100\u00a0cm² in 1\u00a0m².", "n", `100 is only the first row. There are 100 rows, so it is ${nU(1e4)}.`],
  ["When you change an area from m² to ha, it covers less ground.", "n", "The number is smaller, but the ground is the same."],
  ["6\u00a0cm² is a square that is 6\u00a0cm along each side.", "n", "That would be 36\u00a0cm². 6\u00a0cm² is 6 small squares."] ];
const unAsn = () => asnQ({ cat:"un-asn", key:"asn", q:"Is each one always true, sometimes true or never true?" }, UNASN, 4);
/* ---------- what went wrong? ---------- */
const UNM = {
  row:() => ({ q:"“1\u00a0cm² = 10\u00a0mm².”", w:`10 is only the squares along the bottom. There are 10 rows, so it is ${UA(100, "mm")}.`, L:[["They only counted one row"], ["They counted the squares round the edge", "That would be 36."], ["They should have written 1000", "10 rows of 10 is 100."]], o:hbA("sweet", { k:"on", U:"m", u:"cm" }, { start:"ct", land:"fx" }) }),
  side:() => { const n = pick([4, 5, 6]); return { q:`“${UA(n, "cm")} is a square with sides of ${n}\u00a0cm.”`, w:`A square with sides of ${n}\u00a0cm has ${n} rows of ${n}: ${UA(n * n, "cm")}. ${UA(n, "cm")} is only ${n} small squares.`, L:[[`${UA(n, "cm")} is ${n} small squares`], [`The sides should be ${n * 2}\u00a0cm`, `Then there would be even more squares: ${n * 2} rows of ${n * 2}.`], [`It should say ${n}\u00a0mm`, "The unit isn’t the problem. What does the little 2 tell you?"]], o:hbA("sweet", { k:"sr", u:"m", n:6, c:3, r:2 }, { start:"wh", land:"sq" }) }; },
  row2:() => ({ q:"“1\u00a0m² = 100\u00a0cm².”", w:`100 is only the squares along the bottom. There are 100 rows, so it is ${UA(1e4, "cm")}.`, L:[["They only counted one row"], ["They should have written 1000", "100 rows of 100 is more than that."], ["1\u00a0m is only 10\u00a0cm", "1\u00a0m is 100\u00a0cm. That part was right."]], o:hbA("mild", { k:"on", U:"cm", u:"mm" }, { start:"ct", land:"wy" }) }),
  ten:() => { const [o, a, b] = pick([["A rug", 3, 2], ["A mat", 4, 1], ["A stage", 5, 3]]); return { q:`“${o} is ${a}\u00a0m by ${b}\u00a0m. That is ${UA(a * b, "m")}, or ${UA(a * b * 100, "cm")}.”`, w:`In cm it is ${SUMU(`${a * 100} × ${b * 100} = ${nU(a * b * 1e4)}`)}. ${UA(a * b * 100, "cm")} is less than ${a * b === 4 ? "one sheet" : a * b === 6 ? "one sheet" : "three sheets"} of A4 paper.`, L:[["Both sides have to be changed, not only one"], [`${UA(a * b, "m")} is wrong`, "That part is right."], ["They should have divided by 100", "The squares are smaller, so you need more of them."]], o:hbA("mild", { k:"wr", i:0 }, { start:"wh", land:"fx" }) }; },
  hect:() => { const A = pick([5000, 20000, 8000]); return { q:`“${UA(A, "m")} ÷ 100 = ${UA(A / 100, "ha")}.”`, w:`1\u00a0ha is ${UA(1e4, "m")}, so it is ${SUMU(`${nU(A)} ÷ ${nU(1e4)} = ${nU(A / 1e4)}`)}\u00a0ha.`, L:[["100 squares are only one row of a hectare"], ["They should have multiplied", "The squares are bigger, so you need fewer of them."], ["It should be ÷ 1000", "A hectare is 100 rows of 100."]], o:hbA("medium", { k:"wr", i:1 }, { start:"wh", land:"fx" }) }; },
  mix:() => { const [o, a, b] = pick([["A shelf", 2, 45], ["A ribbon", 3, 5], ["A bench top", 3, 60]]); return { q:`“${o} is ${a}\u00a0m by ${b}\u00a0cm. ${SUMU(`${a} × ${b} = ${a * b}`)}, so it is ${UA(a * b, "cm")}.”`, w:`Put both sides in cm: ${SUMU(`${a * 100} × ${b} = ${nU(a * b * 100)}`)}\u00a0cm².`, L:[["The two sides are in different units"], [`It should be ${UA(a * b, "m")}`, `That is much too big. ${a} × ${b} mixes the units.`], ["They should have added", "Multiply the sides. But put them in the same unit first."]], o:hbA("medium", { k:"mx", o:"a hallway", a:6, U:"m", b:120, u:"cm" }, { start:"mu", land:"eq" }) }; },
  two:() => { const v = pick([2, 3, 2.5]); return { q:`“${UA(v, "km")} = ${UA(v * 10, "ha")}.”`, w:`10 hectares are only the first row of 1\u00a0km². There are 10 rows, so it is ${UA(v * 100, "ha")}.`, L:[["10 hectares are only one row of 1\u00a0km²"], ["They should have divided by 10", "Hectares are smaller, so you need more of them."], ["They should have multiplied by 1000", "1\u00a0km is 1000\u00a0m, but only 10 hectares fit along it."]], o:hbA("medium", { k:"wr", i:3 }, { start:"wh", land:"fx" }) }; },
};
const unMis = misQ("un-mis", UNM, { sweet:["row", "side"], mild:["row2", "ten"], medium:["hect", "mix", "two"], spicy:["hect", "two"] });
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
