/* =====================================================================
   STAGE 4 EQUATIONS — STUDENT QUIZZES (2026-12-28)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/equations-quiz/parts/*.js, the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), the maths box
   (tools/quiz-frame/mathbox) and the engines of the teaching tools Is It
   True? (ENG.it), Keep It Level (ENG.kl), What's the Equation? (ENG.we)
   and Two Ways Back (ENG.tw), cut and wrapped by engines.py. Fix an engine in its tool (or in tools/relate), then re-run
   tools/equations-quiz/build.py.

   Five pages, one engine (window.EQQ.scope): Expressions, Equations and
   Checking (ec), Solving on the Scales (sc), Stories and Formulas (sf),
   Solving x² = c (sq) and Mixed (mix: always three from ec, three from
   sc, two from sf and two from sq). Each runs Sweet to Spicy, ten
   questions. Stage 4: MA4-EQU-C-01.

   Some answers are MADE: the moves are made on a pair of scales, a bar
   model is built, a line of working, an equation or √10 is typed. Any right answer is right: it is
   worked out, never compared with ours.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. Before checking it stops short of the answer; after checking the
   whole story unlocks. Sweet and Mild: beside the question. Medium: the
   figure alone, and the steps on request (recorded). Spicy: the figure
   alone; the steps only after checking. A question that is worked on the
   scales has the working beside it instead, written as the moves are made.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, dragged
   or chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"ec", tool:"expressions-equations-and-checking-student-quiz", title:"Expressions, Equations and Checking", short:"Equations", mastery:"expressions-equations-and-checking" }, window.EQQ || {});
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
const SETQ = { what:false, tem:false, lev:"mix", zp:"none", bar:"choose", cv:false };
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
ENG.it = (function(HOOK){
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
     IS IT TRUE?: settings
     ===================================================================== */
  const STORE = "mmt.isItTrue.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Say it with a letter", 2:"Expression or equation?", 3:"Test it", 4:"Build one" };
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


  /* ================= relate/tilecol.js: the colours of the 1 and −1 tiles, chosen by the teacher (28 December 2026) =================
     After stage.js. One choice for this computer, kept under its own key, so that every tool with tiles agrees. Blue and orange to start with.
       TCOL[name] = { f the tile, c its edge, t its number } · TC.p, TC.n the colours now · BAGC() the bag’s colours: purple, or canvas when a tile is purple
       tileOf(v) the colours of a sign · wireTile(id, "p" or "n", other)  a list in the settings, and onTiles() if the tool has one, when a colour changes. The two are never the same: choosing the other one’s colour swaps them. other: is the other list on this page? */
  const TCOL = { red:{ f:"#fca5a5", c:"#b91c1c", t:"#450a0a" }, yellow:{ f:"#fde047", c:"#a16207", t:"#422006" }, blue:{ f:"#93c5fd", c:"#1d4ed8", t:"#172554" }, green:{ f:"#86efac", c:"#15803d", t:"#052e16" }, orange:{ f:"#fdba74", c:"#c2410c", t:"#431407" }, purple:{ f:"#c4b5fd", c:"#6d28d9", t:"#2e1065" }, black:{ f:"#0f172a", c:"#0f172a", t:"#ffffff" }, white:{ f:"#ffffff", c:"#334155", t:"#0f172a" } };
  const TKEY = "mmt.tileColours.v1", TNAME = { p:"blue", n:"orange" }, TC = {};
  try { const v = HOOK.tiles(); if(v && TCOL[v.p] && TCOL[v.n] && v.p !== v.n) Object.assign(TNAME, { p:v.p, n:v.n }); } catch(e){}
  const tcNow = () => { TC.p = TCOL[TNAME.p]; TC.n = TCOL[TNAME.n]; }; tcNow();
  /* the same colours where a sign has a colour of its own (arrows, tiles and numbers in the Integers tools): c the line and the words, f a tile, t its number, s the pale box behind a number */
  const TSOFT = { red:"#fee2e2", yellow:"#fef08a", blue:"#dbeafe", green:"#dcfce7", orange:"#ffedd5", purple:"#ede9fe", black:"#0f172a", white:"#ffffff" }, tileOf = v => { const n = TNAME[v < 0 ? "n" : "p"]; return { c:TCOL[n].c, f:TSOFT[n], t:n === "black" ? "#ffffff" : TCOL[n].c, s:n === "black" ? "#e2e8f0" : n === "white" ? "#f1f5f9" : TSOFT[n] }; };
  const BAGC = () => TNAME.p === "purple" || TNAME.n === "purple" ? { f:"#f5f5f4", c:"#57534e", d:"#d6d3d1", t:"#6d28d9" } : { f:"#ede9fe", c:"#6d28d9", d:"#c4b5fd", t:"#5b21b6" };

  /* ================= relate/scales.js: scales that compare two amounts (Stage 4 Equations, 28 December 2026) =================
     After stage.js, bits.js, steps.js, parts.js, equ.js and tilecol.js. The scales compare the TOTAL on each side, not kilograms: the greater total goes down.
     A picture is a state: { l, r  what is on each pan, as it is written ("3x + 2") · x  the number in each bag, null while it isn’t known ({ S:12, T:2 } for two letters)
        sty  "blocks" every 1 drawn · "weights" one weight with its number · "card" the expression on a card (anything that can’t be drawn as bags and blocks is a card)
        lock  the beam can’t move, because nobody knows yet · eq false: nothing written under it · tot false: no totals · how "copy": what is new came from what was there
        nl { a, b, st, tr:[numbers tried] } a number line for the letter · wl, wv  words on the left pan, and what they are worth · cut  a new picture: fade, don’t move the pieces
        pl, pr  what is really on each pan, when the words under it say it another way: [{ x bags, n ones, p a bag that is 1/p full, grp in a ring, lt the words on a weight, hid a ? on it }]
        mn  drawn even when the bags are small (tiles that a hand has to move) · dif  how much more is on the left, when the bags are closed but the scales know (even: it is known to be level) · how "pair": zero pairs come together and go · "join": parts of a bag make a whole one · om, ren  pieces that aren’t there (a hand has them) }
     A tool that sets SC_NEG draws less than 0 as well: −1 tiles, −x bags, weights such as −5, and x/3 as a bag that is a third full. Without it those are cards, as in Is It True? */
  /*
       balS(sp, b, A, B, t, o)   the picture on its way from state A to state B. o.live: the beam follows by itself (tlRun)
       diaS(sp, b, A, B, t)      the same for one tray
       totS(M)  [left, right], null when it isn’t known · tipS(M) 1 left goes down, −1 right, 0 level · objE(e) is it bags and blocks? */
  const SCC = { beam:"#475569", dark:"#334155", tray:"#94a3b8", plate:"#cbd5e1" };
  const anyL = e => letE(e).size > 0, isNum1 = e => E_(e).t === "n";
  const totS = M => [M.l, M.r].map((e, i) => { if(e == null) return i === 0 && M.wl && M.wv != null ? M.wv : null; const need = [...letE(e)]; if(!need.length) return valE(e, 0); if(M.x == null) return null; if(typeof M.x === "object" && need.some(c => M.x[c] == null)) return null; return valE(e, M.x); });
  const difS = M => { if(M.dif != null) return M.dif; if(M.lock) return 0; const T = totS(M); return T[0] == null || T[1] == null ? 0 : r6(T[0] - T[1]); }, tipS = M => Math.sign(difS(M));
  /* how far it tips: always enough to see, and no more than the beam can go */
  const angS = d => Math.abs(d) < 1e-9 ? 0 : Math.sign(d) * (.42 + .58 * Math.min(1, Math.abs(d) / 9));
  const swing = (a, b, t) => t >= 1 ? b : b + (a - b) * Math.pow(1 - t, 2) * Math.cos(t * 8.6);
  /* the bags and blocks an expression stands for, in the order they are written, or null */
  const negO = L => L && L.map(q => Object.assign({}, q, { x:-q.x, n:-q.n })), scN = () => typeof SC_NEG !== "undefined";
  function objE(e){
    e = E_(e); const isX = z => z.t === "x" || z.t === "g", NG = scN(); if(e.err) return null;
    const one = z => { if(z.t === "n") return NG || isInt(z.v) && z.v >= 0 ? [{ x:0, n:z.v }] : null; if(NG && z.t === "m") return negO(one(z.e)); if(NG && z.t === "/" && z.b.t === "n"){ if(z.a.t === "n") return [{ x:0, n:z.a.v / z.b.v }]; const c = isX(z.a) ? 1 : z.a.t === "*" && z.a.a.t === "n" && isX(z.a.b) ? z.a.a.v : 0; return c && isInt(c) && c <= 6 && isInt(z.b.v) && z.b.v <= 6 ? [{ x:c, n:0, p:z.b.v }] : null; } if(isX(z)) return [{ x:1, n:0 }]; if(z.t === "b") return one(z.e); if(z.t === "*"){ if(z.a.t !== "n" || !isInt(z.a.v) || z.a.v < 1 || z.a.v > 12) return null; const g = z.b; if(isX(g)) return [{ x:z.a.v, n:0 }]; const i = one(g); if(!i || g.t === "n") return i && isInt(z.a.v * g.v) ? [{ x:0, n:z.a.v * g.v }] : null; const s = i.reduce((a, q) => ({ x:a.x + q.x, n:a.n + q.n }), { x:0, n:0 }); return Array.from({ length:z.a.v }, () => ({ x:s.x, n:s.n, grp:true })); } if(z.t === "+"){ const L = []; for(const q of z.L){ if(q.s < 0 && !NG) return null; const i = one(q.e); if(!i) return null; L.push(...(q.s < 0 ? negO(i) : i)); } return L; } return null; };
    const L = one(e); return L && L.filter(z => z.x || z.n);
  }
  const itS = (M, s) => M["p" + s] || (M[s] == null ? [] : objE(M[s]));
  const styS = M => { if(M.sty === "card") return "card"; const a = itS(M, "l"), b = itS(M, "r"); if(!a || !b || typeof M.x === "number" && M.x < 0 && !scN()) return "card"; return M.sty === "blocks" && [a, b].some(L => L.reduce((s, z) => s + Math.abs(z.n), 0) > 24 || L.some(z => !isInt(z.n))) ? "weights" : M.sty || "blocks"; };

  /* ---------------- what sits on a tray: every piece with its place, the middle of the tray at (0, 0) ---------------- */
  const wtT = z => z.hid ? "?" : z.lt || frT(z.n), frT = v => { if(isInt(r6(v * 1000))) return vs(v, 3); const q = rat1(v); return `${q.n < 0 ? MINUS : ""}${Math.abs(q.n)}/${q.d}`; }, rat1 = v => { for(let d = 1; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-6) return { n, d, v }; } return { n:r6(v), d:1, v }; };   // a number that is close to a fraction, as that fraction
  const wtW = z => 2.3 + Math.max(0, String(wtT(z)).length - 1) * .75;
  function pileS(e, sty, w, h, kx){
    const u = G.u, L = Array.isArray(e) ? e : objE(e) || [], build = tall => L.map(z => {
      const ax = Math.abs(z.x), an = Math.abs(z.n), pr = ax <= 3 ? ax : Math.ceil(ax / 2), rw = ax ? Math.ceil(ax / pr) : 0, bw = z.x ? pr * 2.75 + (pr - 1) * .15 : 0, bh = rw * 3.2 + (rw > 1 ? .1 : 0); let nw_ = 0, nh = 0, nc = 0;
      if(z.n){ if(sty === "weights"){ nw_ = wtW(z); nh = 2.25; } else { nc = tall && an > 2 ? Math.ceil(an / (an > 8 ? 3 : 2)) : an > 15 ? 6 : an > 4 && an < 7 ? 3 : Math.min(5, an); nw_ = nc * 1.25; nh = Math.ceil(an / nc) * 1.25; } }
      return Object.assign({ pr, rw, bw, bh, nw:nw_, nh, nc, w:bw + (z.x && z.n ? .35 : 0) + nw_, h:Math.max(bh, nh), ax, an }, z);
    }), gap = .75, wOf = C => C.reduce((a, z) => a + z.w, 0) + gap * Math.max(0, C.length - 1), kFit = C => Math.min(1.5, w / u / Math.max(1, wOf(C)), h / u / Math.max(1, ...C.map(z => z.h))) * u; let C = build(false);
    if(scN() && sty !== "weights" && kFit(C) * 2.75 < 40){ const D = build(true); if(kFit(D) > kFit(C) * 1.1) C = D; }   // when there is little room, the 1s are stacked higher
    const W = wOf(C), k = kx || kFit(C), P = [], N = { b:0, c:0, q:0, u:0, m:0, w:0 }; let cx = -W / 2;
    C.forEach((z, gi) => {
      if(z.grp) P.push({ k:"g" + gi, t:"g", x:(cx + z.w / 2) * k, y:0, w:(z.w + .4) * k, h:(z.h + .35) * k });
      const T = z.x < 0 ? "c" : z.p > 1 ? "q" : "b", U = z.n < 0 ? "m" : "u"; for(let i = 0; i < z.ax; i++){ const r = Math.floor(i / z.pr), n = Math.min(z.pr, z.ax - r * z.pr), c = i - r * z.pr; P.push({ k:T + N[T]++, t:T, p:z.p, x:(cx + z.bw / 2 + (c - (n - 1) / 2) * 2.9) * k, y:-r * 3.1 * k, w:2.75 * k, h:3.2 * k }); }
      const x0 = cx + (z.x ? z.bw + (z.n ? .35 : 0) : 0); if(z.n){ if(sty === "weights") P.push({ k:"w" + N.w++, t:"w", n:z.n, tw:wtT(z), x:(x0 + z.nw / 2) * k, y:0, w:z.nw * k, h:2.25 * k }); else for(let i = 0; i < z.an; i++){ const r = Math.floor(i / z.nc); P.push({ k:U + N[U]++, t:U, x:(x0 + (i - r * z.nc + .5) * 1.25) * k, y:-r * 1.25 * k, w:1.25 * k, h:1.25 * k }); } }
      cx += z.w + gap;
    }); P.k = k; return P;
  }
  /* what goes away with what: a 1 with a −1, an x with a −x, 5 with −5 (they meet half way), or the parts of a bag into the bag they make. key → where it goes */
  function pairM(pa, pb, ma, mb, how){
    const R = new Map(); if(how !== "pair" && how !== "join") return R; const out = c => pa.filter(p => p.t === c && !mb.has(p.k)), meet = (P, Q) => P.slice(0, Math.min(P.length, Q.length)).forEach((p, i) => { const q = Q[i], z = { x:(p.x + q.x) / 2, y:(p.y + q.y) / 2 }; R.set(p.k, Object.assign({ puff:true }, z)); R.set(q.k, z); });
    if(how === "join"){ const T = pb.filter(p => p.t === "b"); out("q").forEach((p, i, L) => { const g = T[Math.floor(i / Math.max(1, L.length / T.length))]; if(g) R.set(p.k, { x:g.x, y:g.y }); }); return R; }
    meet(out("u"), out("m")); meet(out("b"), out("c")); const w = out("w"); if(w.length === 2) meet([w[0]], [w[1]]); else if(w.length === 1){ const g = pa.find(p => p.t === "w" && mb.has(p.k)); if(g) R.set(w[0].k, { x:g.x, y:g.y, puff:true }); } return R;
  }
  const bagP = (x, y, w, h) => `M${f1(x - w * .17)} ${f1(y - h * .7)}C${f1(x - w * .58)} ${f1(y - h * .56)} ${f1(x - w * .56)} ${f1(y)} ${f1(x - w * .3)} ${f1(y)}H${f1(x + w * .3)}C${f1(x + w * .56)} ${f1(y)} ${f1(x + w * .58)} ${f1(y - h * .56)} ${f1(x + w * .17)} ${f1(y - h * .7)}Z`;
  /* C its colours · p a bag that is 1/p full, with a line at each part */
  function bagSvg(x, y, w, h, n, z, C, p){
    C = C || BAGC(); const sw = Math.max(1.6, w * .055); let s = `<path d="M${f1(x - w * .16)} ${f1(y - h * .72)}L${f1(x - w * .28)} ${f1(y - h * .96)}Q${f1(x)} ${f1(y - h * .87)} ${f1(x + w * .28)} ${f1(y - h * .96)}L${f1(x + w * .16)} ${f1(y - h * .72)}Z" fill="${C.d}" stroke="${C.c}" stroke-width="${f1(sw)}" stroke-linejoin="round"/><path d="${bagP(x, y - sw * .5, w, h)}" fill="${p > 1 ? "#fff" : C.f}" stroke="${C.c}" stroke-width="${f1(sw)}" stroke-linejoin="round"/>${p > 1 ? partB(x, y, w, h, C, p, sw) : ""}<path d="M${f1(x - w * .2)} ${f1(y - h * .71)}H${f1(x + w * .2)}" stroke="${C.c}" stroke-width="${f1(sw * 1.9)}" stroke-linecap="round"/>`;
    if(n > 0 && z > .01){ const c = n > 9 ? 4 : n > 4 ? 3 : n > 1 ? 2 : 1, r = Math.ceil(n / c), q = Math.min(w * .7 / c, h * .3 / r, w * .17); for(let i = 0; i < n; i++){ const a = Math.floor(i / c), m = Math.min(c, n - a * c); s += `<rect x="${f1(x + (i - a * c - m / 2) * q + .5)}" y="${f1(y - h * .07 - (a + 1) * q)}" width="${f1(q - 1)}" height="${f1(q - 1)}" rx="1" fill="${TC.p.f}" stroke="${TC.p.c}" stroke-width="1" opacity="${z.toFixed(2)}"/>`; } }
    return s;
  }
  /* the bag’s own shape, seen only as high as it is filled */
  const partB = (x, y, w, h, C, p, sw) => { const H = h * .7, k = H / p, lv = i => y - i * k; let s = `<svg x="${f1(x - w)}" y="${f1(lv(1))}" width="${f1(w * 2)}" height="${f1(k)}" viewBox="${f1(x - w)} ${f1(lv(1))} ${f1(w * 2)} ${f1(k)}"><path d="${bagP(x, y - sw * .5, w, h)}" fill="${C.d}" stroke="${C.c}" stroke-width="${f1(sw)}"/></svg>`; s += `<path d="M${f1(x - w * .43)} ${f1(lv(1))}H${f1(x + w * .43)}" stroke="${C.c}" stroke-width="2.2"/>`; for(let i = 2; i < p; i++){ const e = w * [.42, .4, .35, .28, .22][Math.min(4, Math.floor(i * k / H * 5))]; s += `<path d="M${f1(x - e)} ${f1(lv(i))}h${f1(w * .1)}M${f1(x + e)} ${f1(lv(i))}h${f1(-w * .1)}" stroke="${C.c}" stroke-width="1.8"/>`; } return s; };
  const NBAG = () => ({ f:TC.n.f, c:TC.n.c, d:mixC(TC.n.f, TC.n.c, .35), t:TC.n.t });
  const unitSvg = (x, y, w, C) => `<rect x="${f1(x - w / 2 + 1)}" y="${f1(y - w + 1)}" width="${f1(w - 2)}" height="${f1(w - 2)}" rx="${f1(w * .16)}" fill="${C.f}" stroke="${C.c}" stroke-width="${f1(Math.max(1.3, w * .07))}"/>`;
  const wtSvg = (x, y, w, h, n) => { const C = n < 0 ? TC.n : TC.p, r = h * .17; return `<circle cx="${f1(x)}" cy="${f1(y - h * .86)}" r="${f1(r * .8)}" fill="none" stroke="${C.c}" stroke-width="${f1(Math.max(2, h * .08))}"/><path d="M${f1(x - w * .4)} ${f1(y - h * .74)}H${f1(x + w * .4)}Q${f1(x + w * .45)} ${f1(y - h * .74)} ${f1(x + w * .46)} ${f1(y - h * .66)}L${f1(x + w * .5)} ${f1(y - 1.5)}H${f1(x - w * .5)}L${f1(x - w * .46)} ${f1(y - h * .66)}Q${f1(x - w * .45)} ${f1(y - h * .74)} ${f1(x - w * .4)} ${f1(y - h * .74)}Z" fill="${C.f}" stroke="${C.c}" stroke-width="${f1(Math.max(1.6, h * .06))}" stroke-linejoin="round"/>`; };
  const hashK = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
  /* one tray’s pieces, on their way from state A to state B */
  function loadS(sp, key, cx, y, w, h, side, A, B, t, op){
    /* bags too small to read become a card */
    const u = G.u, ea = A[side], eb = B[side], wd = M => side === "l" && M.l == null && M.wl, kOf = M => Math.min(...["l", "r"].map(z => !(itS(M, z) || []).length ? 1e9 : pileS(itS(M, z), styS(M), w, h).k)), st = M => wd(M) || styS(M) === "card" || kOf(M) * 2.75 < (scN() ? G.card || M.mn ? 13 : styS(M) === "weights" ? 31 : 21 : 21) ? "card" : styS(M), sa = st(A), sb = st(B), numX = M => typeof M.x === "number" ? M.x : null;
    if(sa === "card" || sb === "card"){
      const one = (M, sty, o) => { const e = M[side], w1 = wd(M); if(e == null && !w1 || o < .01) return; const kk = hashK(w1 ? w1 : e + JSON.stringify(M.x)); if(sty !== "card"){ pieces(M, M, 1, o, kk); return; } const known = !w1 && M.x != null && anyL(e), K = w1 ? null : exK(e, known ? { x:M.x } : {}), rW = f => w1 ? txW(w1, f * .84, "ui") : rowW(K, f), pad = u * .9, fs = Math.min(u * 1.5, u * 1.5 * (w - pad * 2) / Math.max(1, rW(u * 1.5)), h * .5), W = rW(fs) + pad * 2, H = Math.max(fs * 2.1, K && K.some(z => z[0] === "f") ? fs * 2.8 : 0); sp.push(rawS(`${key}c${kk}`, `<rect x="${f1(cx - W / 2)}" y="${f1(y - H - 1)}" width="${f1(W)}" height="${f1(H)}" rx="${f1(u * .5)}" fill="#fff" stroke="${SCC.dark}" stroke-width="2.2"/>`, { z:2, o })); if(w1) sp.push(txS(`${key}k${kk}`, cx, y - H / 2 + fs * .3, w1, { fs:fs * .84, c:COL.ink, cls:"ui", fix:true, own:true, halo:false, o })); else rowE(sp, `${key}k${kk}`, cx, y - H / 2 + fs * .34, K, fs, { o, halo:false }); };
      const same = sa === sb && ea === eb && wd(A) === wd(B) && String(JSON.stringify(A.x)) === String(JSON.stringify(B.x)); if(same || t >= 1) one(B, sb, op); else { one(A, sa, op * (1 - seg(t, 0, .24))); one(B, sb, op * seg(t, .18, .4)); } return;
    }
    if(B.cut && t < 1 && A !== B){ pieces(A, A, 1, op * (1 - seg(t, 0, .4)), "a"); pieces(B, B, 1, op * seg(t, .45, 1), "b"); return; }
    pieces(A, B, t, op, "");
    function pieces(A, B, t, op, kk){
      const lay = M => { let P = pileS(itS(M, side) || [], styS(M), w, h, kOf(M)); const om = M.om && M.om[side]; if(om){ P = P.filter(p => !om.includes(p.k)); if(M.ren){ const N = {}; P = P.map(p => { if(p.t === "g") return p; N[p.t] = N[p.t] || 0; return Object.assign({}, p, { k:p.t + N[p.t]++ }); }); } } return P; },   // a bag is the same size on both trays
         pa = lay(A), pb = lay(B), ma = new Map(pa.map(p => [p.k, p])), mb = new Map(pb.map(p => [p.k, p])), n0 = c => pa.filter(p => p.t === c).length, all = [...new Set([...pa, ...pb].map(p => p.k))], xa = numX(A), xb = numX(B); let S0 = "", S1 = "", S2 = ""; const T = [], pal = pairM(pa, pb, ma, mb, B.how), pr_ = pal.size > 0, tt = pr_ ? ease(seg(t, .5, 1)) : t;
      if(t >= 1 && !G.card){ G.pcs = G.pcs || {}; G.pcs[side] = { cx, y, w, h, P:pb.filter(p => p.t !== "g").map(p => Object.assign({}, p, { X:cx + p.x, Y:y + p.y })) }; }
      all.forEach(k => {
        const a = ma.get(k), b = mb.get(k), P = b || a; let o = 1, q; const src = !a && b && B.how === "copy" && n0(b.t) ? pa.filter(p => p.t === b.t)[+k.slice(1) % n0(b.t)] : null;
        const go = !b && pal.get(k); if(go){ const s = ease(seg(t, 0, .42)); q = { x:lerp(a.x, go.x, s), y:lerp(a.y, go.y, s), w:a.w, h:a.h }; o = 1 - seg(t, .48, .68); if(go.puff && t > .4 && t < .95){ const z = seg(t, .4, .95), X = cx + go.x, Y = y + go.y - a.h / 2; S2 += `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(a.h * (.45 + .5 * z))}" fill="none" stroke="${COL.tealD}" stroke-width="${f1(3.2 * (1 - z) + .4)}" opacity="${(1 - z).toFixed(2)}"/>`; } }
        else if(a && b) q = { x:lerp(a.x, b.x, tt), y:lerp(a.y, b.y, tt), w:lerp(a.w, b.w, tt), h:lerp(a.h, b.h, tt) }; else if(b && B.how === "join"){ q = { x:b.x, y:b.y, w:b.w, h:b.h }; o = seg(t, .4, .7); } else if(src){ q = { x:lerp(src.x, b.x, t), y:lerp(src.y, b.y, t), w:lerp(src.w, b.w, t), h:lerp(src.h, b.h, t) }; o = seg(t, .02, .2); } else if(b){ q = { x:b.x, y:b.y - (1 - ease(t)) * u * 3.2, w:b.w, h:b.h }; o = seg(t, .05, .5); } else { q = { x:a.x, y:a.y - ease(t) * u * 3.2, w:a.w, h:a.h }; o = 1 - seg(t, .3, .9); }
        const X = cx + q.x, Y = y + q.y, oo = o.toFixed(3); if(o < .01) return;
        if(P.t === "g") S0 += `<rect x="${f1(X - q.w / 2)}" y="${f1(Y - q.h)}" width="${f1(q.w)}" height="${f1(q.h)}" rx="${f1(u * .4)}" fill="#f8fafc" stroke="${COL.soft}" stroke-width="1.6" stroke-dasharray="5 4" opacity="${oo}"/>`;
        else if(P.t === "b" || P.t === "c" || P.t === "q"){ const ng = P.t === "c", pt = P.t === "q", C = ng ? NBAG() : BAGC(), v = xb != null && (xa == null || t > .17) ? xb : xa, was = xa != null, now = xb != null, z = was && now ? 1 : now ? seg(t, .08, .32) : was ? 1 - seg(t, .1, .7) : 0, mini = !ng && !pt && styS(B) === "blocks" && v != null && isInt(v) && v > 0 && v <= 12 && q.w > 26; S1 += `<g opacity="${oo}">${bagSvg(X, Y, q.w, q.h, mini ? v : 0, z, C, P.p)}</g>`; const fs = q.h * (mini ? .31 : .38), ly = Y - q.h * (mini ? .44 : .22), lab = (M, x) => { const s = x == null ? (M.lab === "?" ? "?" : `~${M.lab || [...letE(M[side] || "")][0] || M.let || "x"}~`) : frT(x); return ng ? (x == null ? MINUS + s : frT(-x)) : s; }; const fz = (s, f) => Math.min(f, f * q.w * .78 / Math.max(1, txW(s, f)));
          if(pt){ const fr = (x, o2, kk) => { if(o2 < .01) return; const nn = x == null ? "~x~" : vs(x, 3), f = Math.min(q.h * .25, q.w * .72 / Math.max(.6, txW(nn, 1))); if(f < 8.6 && !G.card) return; fracS(sp, `${key}t${kk}${k}`, X, Y - q.h * .33 + f * .1, nn, P.p, { fs:f, c:C.t, o:o2 * op, z:3 }); }; if(xa === xb) fr(xb, o, ""); else { fr(xa, o * (1 - seg(t, 0, .18)), "a"); fr(xb, o * seg(t, .15, .36), "b"); } return; }
          const la = lab(A, xa), lb = lab(B, xb), pc = [C.t]; if(la === lb || !a) T.push([k, X, lb === la || xb == null || mini ? ly : Y - q.h * .22, lb, fz(lb, fs), o, ...pc]); else { T.push([k + "a", X, Y - q.h * .22, la, fz(la, q.h * .38), o * (1 - seg(t, 0, .18)), ...pc]); T.push([k + "b", X, ly, lb, fz(lb, fs), o * seg(t, .15, .36), ...pc]); } }
        else if(P.t === "u" || P.t === "m"){ const mn = P.t === "m", C = mn ? TC.n : TC.p, big = mn ? 17 : 13.6; S1 += `<g opacity="${oo}">${unitSvg(X, Y, q.w, C)}${mn && q.w < big ? `<path d="M${f1(X - q.w * .24)} ${f1(Y - q.w / 2)}h${f1(q.w * .48)}" stroke="${C.t}" stroke-width="${f1(Math.max(1.6, q.w * .13))}" stroke-linecap="round"/>` : ""}</g>`; if(q.w >= big) T.push([k, X, Y - q.w * .27, mn ? MINUS + "1" : "1", q.w * (mn ? .58 : .64), o, C.t]); }
        else { const na = a ? a : b, nb = b ? b : a, C = z => z.n < 0 ? TC.n : TC.p, f = q.h * .5, ly = Y - q.h * .2, fz = s => Math.min(f, f * q.w * .82 / Math.max(1, txW(s, f))), flip = na.n < 0 !== nb.n < 0; S1 += `<g opacity="${oo}">${wtSvg(X, Y, q.w, q.h, flip && t < .55 ? na.n : nb.n)}</g>`; if(na.tw === nb.tw) T.push([k, X, ly, nb.tw, fz(nb.tw), o, C(nb).t]); else { T.push([k + "a", X, ly, na.tw, fz(na.tw), o * (1 - seg(t, .1, .5)), C(na).t]); T.push([k + "b", X, ly, nb.tw, fz(nb.tw), o * seg(t, .5, .9), C(nb).t]); } }
      });
      if(S0) sp.push(rawS(`${key}g${kk}`, S0, { z:1, o:op })); if(S1) sp.push(rawS(`${key}p${kk}`, S1, { z:2, o:op })); if(S2) sp.push(rawS(`${key}z${kk}`, S2, { z:3, o:op }));
      T.forEach(z => { if(z[5] * op > .01) sp.push(txS(`${key}t${kk}${z[0]}`, z[1], z[2], z[3], { fs:z[4], c:z[6] || BAGC().t, fix:true, own:true, halo:false, z:3, o:z[5] * op })); });
    }
  }

  /* ---------------- the frame ---------------- */
  function geoS(b, M){
    const u = G.u, nl = M.nl ? u * 4.7 : 0, eq = M.eq === false ? u * .3 : u * 2.9, half = Math.min(b.w * .255, u * 10.6), tw = Math.min(b.w * .475, 2 * half - u * .7, u * 17.5), dy = Math.min(u * 1.75, half * .24), need = u * 7.3 + dy, hI = clamp(b.h - nl - eq - need, u * 3.2, u * 10.4), free = Math.max(0, b.h - nl - eq - need - hI), y0 = b.y + free * .42, yT = y0 + dy + u * .25 + hI, yP = yT + u * 2.3, yB = yP + u * 3.4;
    return { cx:b.x + b.w / 2, half, tw, dy, hI, yT, yP, yB, eqY:yB + u * 2.35, nlY:b.y + b.h - u * 2.3 - free * .25, x0:b.x + u * 1.6, x1:b.x + b.w - u * 1.6 };
  }
  const lockSvg = (x, y, r, c) => `<path d="M${f1(x - r * .42)} ${f1(y - r * .05)}V${f1(y - r * .42)}a${f1(r * .42)} ${f1(r * .42)} 0 0 1 ${f1(r * .84)} 0V${f1(y - r * .05)}" fill="none" stroke="${c}" stroke-width="${f1(r * .2)}"/><rect x="${f1(x - r * .62)}" y="${f1(y - r * .1)}" width="${f1(r * 1.24)}" height="${f1(r * .86)}" rx="${f1(r * .16)}" fill="${c}"/>`;
  /* a total on its tag */
  function tagT(sp, key, x, y, A, B, t, op, c){
    const u = G.u, S1 = v => v == null ? "" : vs(v, 4), a = S1(A), b = S1(B), fs = u * 1.25, dr = (s, o, k) => { if(!s || o * op < .01) return; const w = Math.max(u * 1.9, txW(s, fs) + u * .9), h = fs * 1.42; sp.push(rawS(key + k, `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .3)}" fill="#fff" stroke="${c || SCC.dark}" stroke-width="2"/>`, { z:3, o:o * op })); sp.push(txS(key + k + "t", x, y + fs * .35, s, { fs, c:c || COL.ink, fix:true, own:true, halo:false, z:4, o:o * op })); };
    if(a === b || t >= 1) dr(b, 1, hashK(b)); else { dr(a, 1 - seg(t, 0, .4), hashK(a)); dr(b, seg(t, .55, .95), hashK(b)); }
  }
  /* the words under the scales, each side under its own tray */
  function eqRow(sp, key, F, A, B, t, op){
    const u = G.u, put = (M, o, k) => { if(o * op < .01 || M.eq === false) return; const KL = M.l == null ? [] : exK(M.l), KR = M.r == null ? [] : exK(M.r), fs = Math.min(u * 1.95, ...[KL, KR].map(K => u * 1.95 * Math.min(F.tw, 2 * F.half - u * 2) / Math.max(1, rowW(K, u * 1.95)))), hasF = [...KL, ...KR].some(z => z[0] === "f"), T = totS(M), kn = !M.lock && (T[0] != null && T[1] != null && (anyL(M.l) || anyL(M.r) || M.jd) || !!M.dif), d = kn ? difS(M) : 0, s = M.sg || (kn && d ? "≠" : "="), c = kn ? d ? COL.unk : COL.ans : COL.ink, y = F.eqY + (hasF ? u * .1 : 0); rowE(sp, key + k + "l", F.cx - F.half, y, KL, fs, { o:o * op }); rowE(sp, key + k + "r", F.cx + F.half, y, KR, fs, { o:o * op }); if(M.r != null) sp.push(txS(key + k + "s", F.cx, y, s, { fs, c, fix:true, own:true, o:o * op })); };
    const sig = M => M.eq === false ? "" : [M.l, M.r, M.sg || "", M.lock ? 1 : 0, JSON.stringify(M.x), Math.sign(M.dif || 0)].join("|"); if(sig(A) === sig(B) || t >= 1) put(B, 1, hashK(sig(B))); else { const same = A.l === B.l && A.r === B.r; put(A, 1 - seg(t, same ? .5 : 0, same ? .8 : .45), hashK(sig(A))); put(B, seg(t, same ? .5 : .4, same ? .8 : .9), hashK(sig(B))); }
  }
  /* the letter’s number line, with what has been tried on it */
  function nlX(sp, key, F, A, B, t, op, hand){
    const u = G.u, N = B.nl || A.nl, n0 = Math.min(u * 26, F.x1 - F.x0), m = F.cx, L = nlF(m - n0 / 2 + u, m + n0 / 2 - u, F.nlY, N.a, N.b), big = [], r = N.b - N.a, st = r > 24 ? 5 : r > 13 ? 2 : 1; for(let v = Math.ceil(N.a / st) * st; v <= N.b; v += st) big.push(v); nlS(sp, key, L, { big, small:N.st < 1 ? N.st : 1, o:op });
    (N.tr || []).forEach((v, i) => { const M = Object.assign({}, B, { x:v }), d = difS(M); sp.push(dotS(`${key}d${i}`, [L.X(v), L.y], d ? COL.unk : COL.ans, u * .34, { o:op * .85 })); });
    const c = N.let || "x", nx = M => typeof M.x === "number" ? M.x : null, a = nx(A), z = nx(B), v = z == null ? a : a == null ? z : lerp(a, z, t), o = z == null ? (a == null ? 0 : 1 - t) : a == null ? seg(t, 0, .4) : 1; if(v == null || o < .01){ if(!G.card) G.nl = L; return L; }
    const s = `~${c}~ = ${vs(N.st < 1 ? Math.round(v / N.st) * N.st : a !== z ? Math.round(v) : v, 3)}`, fs = u * 1.12, w = txW(s, fs) + u * .9, xx = clamp(L.X(v), F.x0 + w / 2 - u, F.x1 - w / 2 + u), y = L.y - u * 1.75; sp.push(rawS(key + "p", `<path d="M${f1(L.X(v))} ${f1(L.y)}L${f1(L.X(v))} ${f1(y)}" stroke="${COL.times}" stroke-width="2.6"/><rect x="${f1(xx - w / 2)}" y="${f1(y - fs * .78)}" width="${f1(w)}" height="${f1(fs * 1.5)}" rx="${f1(fs * .4)}" fill="#f5f3ff" stroke="${COL.times}" stroke-width="2"/>`, { z:3, o:op * o })); sp.push(txS(key + "pt", xx, y + fs * .32, s, { fs, c:COL.times, fix:true, own:true, halo:false, z:4, o:op * o }));
    if(hand){ G.hd = Object.assign(G.hd || {}, { x:[L.X(v), L.y] }); sp.push(hdlS(key + "h", [L.X(v), L.y], COL.times, u * .62)); } else sp.push(dotS(key + "m", [L.X(v), L.y], COL.times, u * .4, { o:op * o, z:4 })); if(!G.card) G.nl = L; return L;
  }
  /* when there is not much height (a phone, with a long card), everything is drawn a little smaller */
  const fitU = (b, M) => clamp(b.h / (G.u * ((M.nl ? 4.7 : 0) + (M.eq === false ? .3 : 2.9) + 7.3 + 1.5 + 3.4)), .74, 1);
  function balS(sp, b, A, B, t, o){ const u0 = G.u; G.u = u0 * (t >= 1 ? fitU(b, B) : lerp(fitU(b, A), fitU(b, B), ease(t))); try { return balS0(sp, b, A, B, t, o); } finally { G.u = u0; } }
  function balS0(sp, b, A, B, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op < .01) return null; const wantN = A.nl || B.nl, wantE = A.eq !== false || B.eq !== false, FB = geoS(b, { nl:B.nl, eq:B.eq }), FA = !A.nl === !B.nl && (A.eq === false) === (B.eq === false) ? FB : geoS(b, { nl:A.nl, eq:A.eq }), F = FA === FB ? FB : Object.fromEntries(Object.keys(FB).map(k => [k, lerp(FA[k], FB[k], ease(t))])), ta = angS(difS(A)), tb = angS(difS(B)); const put = A.x == null && B.x != null && A !== B; let th = swing(ta, tb, put ? seg(t, .34, 1) : t);   // a number goes in first, and then the beam moves
    if(o.live){ G.tt = tb; if(G.td == null || G.tk !== qKey || reduceMotion){ G.td = tb; G.tk = qKey; } th = G.td; } else if(t >= 1 && !G.card){ G.td = tb; G.tk = qKey; G.tt = tb; }
    const dy = F.dy * th, xl = F.cx - F.half, xr = F.cx + F.half, yl = F.yT + dy, yr = F.yT - dy, bl = [xl, F.yP + dy], br = [xr, F.yP - dy], kn = M => { const T = totS(M); return !M.lock && (T[0] != null && T[1] != null || !!M.dif || M.dif === 0 && !!M.even); }, lk = lerp(A.lock ? 1 : 0, B.lock ? 1 : 0, put ? seg(t, .2, .36) : t), gl = lerp(kn(A) && !difS(A) ? 1 : 0, kn(B) && !difS(B) ? 1 : 0, t), pk = lerp(kn(A) && difS(A) ? 1 : 0, kn(B) && difS(B) ? 1 : 0, t);
    const gc = B.x == null && B.even ? SCC.beam : COL.ans;   // level, and the bags are still closed: the = is grey, not green
    const tray = (x, y) => `<path d="M${f1(x)} ${f1(y + u * .5)}V${f1(y + u * 2.3)}" stroke="${SCC.dark}" stroke-width="${f1(u * .38)}"/><path d="M${f1(x - F.tw / 2)} ${f1(y)}H${f1(x + F.tw / 2)}Q${f1(x + F.tw / 2 - u * .2)} ${f1(y + u * .62)} ${f1(x + F.tw / 2 - u * 1)} ${f1(y + u * .62)}H${f1(x - F.tw / 2 + u)}Q${f1(x - F.tw / 2 + u * .2)} ${f1(y + u * .62)} ${f1(x - F.tw / 2)} ${f1(y)}Z" fill="${SCC.plate}" stroke="${SCC.dark}" stroke-width="2" stroke-linejoin="round"/>`;
    sp.push(rawS("scF", `<path d="M${f1(F.cx - u * .5)} ${f1(F.yP)}L${f1(F.cx - u * .95)} ${f1(F.yB - u * .5)}H${f1(F.cx + u * .95)}L${f1(F.cx + u * .5)} ${f1(F.yP)}Z" fill="${SCC.tray}" stroke="${SCC.dark}" stroke-width="2" stroke-linejoin="round"/><rect x="${f1(F.cx - u * 4.2)}" y="${f1(F.yB - u * .62)}" width="${f1(u * 8.4)}" height="${f1(u * .62)}" rx="${f1(u * .3)}" fill="${SCC.beam}"/>${tray(xl, yl)}${tray(xr, yr)}<path d="M${f1(bl[0])} ${f1(bl[1])}L${f1(br[0])} ${f1(br[1])}" stroke="${SCC.beam}" stroke-width="${f1(u * .62)}" stroke-linecap="round"/><circle cx="${f1(xl)}" cy="${f1(bl[1])}" r="${f1(u * .3)}" fill="#fff"/><circle cx="${f1(xr)}" cy="${f1(br[1])}" r="${f1(u * .3)}" fill="#fff"/><circle cx="${f1(F.cx)}" cy="${f1(F.yP)}" r="${f1(u * 1.02)}" fill="#fff" stroke="${mixC(mixC(SCC.beam, "#db2777", pk), gc, gl)}" stroke-width="${f1(u * .26)}"/>`, { z:1, o:op }));
    const ic = [lk > .01 ? `<g opacity="${lk.toFixed(2)}">${lockSvg(F.cx, F.yP + u * .02, u * .78, SCC.dark)}</g>` : "", gl > .01 ? `<path opacity="${gl.toFixed(2)}" d="M${f1(F.cx - u * .42)} ${f1(F.yP - u * .17)}h${f1(u * .84)}M${f1(F.cx - u * .42)} ${f1(F.yP + u * .17)}h${f1(u * .84)}" stroke="${gc}" stroke-width="${f1(u * .17)}" stroke-linecap="round"/>` : "", pk > .01 ? `<path opacity="${pk.toFixed(2)}" d="M${f1(F.cx - u * .42)} ${f1(F.yP - u * .17)}h${f1(u * .84)}M${f1(F.cx - u * .42)} ${f1(F.yP + u * .17)}h${f1(u * .84)}M${f1(F.cx + u * .3)} ${f1(F.yP - u * .52)}L${f1(F.cx - u * .3)} ${f1(F.yP + u * .52)}" stroke="${COL.unk}" stroke-width="${f1(u * .15)}" stroke-linecap="round"/>` : ""].join(""); if(ic) sp.push(rawS("scI", ic, { z:2, o:op }));
    loadS(sp, "L", xl, yl, F.tw - u * .6, F.hI, "l", A, B, t, op); loadS(sp, "R", xr, yr, F.tw - u * .6, F.hI, "r", A, B, t, op);
    const TG = M => { if(M.tot === false) return [null, null]; const T = totS(M), st = styS(M), cs = e => e != null && isNum1(e) && st === "blocks"; return kn(M) && T[0] != null && T[1] != null ? T : [cs(M.l) ? T[0] : null, cs(M.r) ? T[1] : null]; }, TA = TG(A), TB = TG(B); tagT(sp, "tl", xl, yl + u * 1.5, TA[0], TB[0], t, op); tagT(sp, "tr", xr, yr + u * 1.5, TA[1], TB[1], t, op);
    if(wantE) eqRow(sp, "eq", F, A, B, t, op); if(wantN) nlX(sp, "nl", F, A, B, t, op * (A.nl && B.nl ? 1 : B.nl ? seg(t, .4, 1) : 1 - seg(t, 0, .5)), o.hand); return F;
  }
  /* the beam moves to where it belongs by itself while something is dragged or pressed. Call from onDraw and runStep */
  const tlOff = () => G.tt != null && G.td != null && Math.abs(G.td - G.tt) > .004, tlRun = dt => { G.td += (G.tt - G.td) * Math.min(1, dt / 85); if(Math.abs(G.td - G.tt) <= .004) G.td = G.tt; REST.clear(); return tlOff(); };

  /* ---------------- one tray: a kitchen scale says what an amount is worth ---------------- */
  function diaS(sp, b, A, B, t, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op < .01) return; const eq = B.eq === false ? u * .4 : u * 2.8, bh = u * 5.6, w = Math.min(b.w * .7, u * 18), hI = clamp(b.h - eq - bh - u * 1.6, u * 3, u * 9.6), free = Math.max(0, b.h - eq - bh - u * 1.6 - hI), cx = b.x + b.w / 2, yT = b.y + free * .42 + u * .4 + hI, y1 = yT + u * 1.2, y2 = y1 + bh - u * .6;
    sp.push(rawS("diF", `<path d="M${f1(cx - u * 1.4)} ${f1(yT + u * .5)}V${f1(y1 + u * .2)}H${f1(cx + u * 1.4)}V${f1(yT + u * .5)}Z" fill="${SCC.tray}"/><path d="M${f1(cx - u * 4.6)} ${f1(y1)}H${f1(cx + u * 4.6)}Q${f1(cx + u * 5.2)} ${f1(y1)} ${f1(cx + u * 5.4)} ${f1(y1 + u * .7)}L${f1(cx + u * 6.3)} ${f1(y2 - u * .5)}Q${f1(cx + u * 6.4)} ${f1(y2)} ${f1(cx + u * 5.8)} ${f1(y2)}H${f1(cx - u * 5.8)}Q${f1(cx - u * 6.4)} ${f1(y2)} ${f1(cx - u * 6.3)} ${f1(y2 - u * .5)}L${f1(cx - u * 5.4)} ${f1(y1 + u * .7)}Q${f1(cx - u * 5.2)} ${f1(y1)} ${f1(cx - u * 4.6)} ${f1(y1)}Z" fill="${SCC.tray}" stroke="${SCC.dark}" stroke-width="2" stroke-linejoin="round"/><rect x="${f1(cx - u * 3.4)}" y="${f1(y1 + u * .85)}" width="${f1(u * 6.8)}" height="${f1(u * 3.1)}" rx="${f1(u * .5)}" fill="#0f172a"/><path d="M${f1(cx - w / 2)} ${f1(yT)}H${f1(cx + w / 2)}Q${f1(cx + w / 2 - u * .2)} ${f1(yT + u * .68)} ${f1(cx + w / 2 - u)} ${f1(yT + u * .68)}H${f1(cx - w / 2 + u)}Q${f1(cx - w / 2 + u * .2)} ${f1(yT + u * .68)} ${f1(cx - w / 2)} ${f1(yT)}Z" fill="${SCC.plate}" stroke="${SCC.dark}" stroke-width="2" stroke-linejoin="round"/>`, { z:1, o:op }));
    loadS(sp, "D", cx, yT, w - u * .8, hI, "l", Object.assign({}, A, { r:null }), Object.assign({}, B, { r:null }), t, op);
    const V = M => { const v = totS({ l:M.l, r:null, x:M.x, wl:M.wl, wv:M.wv })[0]; return v == null ? "?" : vs(v, 4); }, a = V(A), z = V(B), fs = u * 2.1, y = y1 + u * 2.4 + fs * .36, num = (s, o1, k) => { if(o1 * op > .01) sp.push(txS("diN" + k, cx, y, s, { fs:Math.min(fs, fs * u * 6 / Math.max(1, txW(s, fs))), c:"#ffffff", fix:true, own:true, halo:false, z:3, o:o1 * op })); }; if(a === z || t >= 1) num(z, 1, hashK(z)); else { num(a, 1 - seg(t, 0, .45), hashK(a)); num(z, seg(t, .45, .9), hashK(z)); }
    if(B.eq !== false) eqOne(A, B); return { yT, w, cx };
    function eqOne(A, B){ const put = (M, o1, k) => { const K = exK(M.l), f = Math.min(u * 1.95, u * 1.95 * b.w * .9 / Math.max(1, rowW(K, u * 1.95))); rowE(sp, "diE" + k, cx, y2 + u * 2.15, K, f, { o:o1 * op }); }; if(A.l === B.l || t >= 1) put(B, 1, hashK(B.l)); else { put(A, 1 - seg(t, 0, .45), hashK(A.l)); put(B, seg(t, .4, .9), hashK(B.l)); } }
  }


  /* =====================================================================
     THE QUESTIONS. Every amount in them is made up
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const nw = t => `<span class="nw">${t}</span>`, plain0 = h => String(h).replace(/<span class="gapB"><\/span>/g, "☐").replace(/<[^>]+>/g, ""), low1 = z => z.charAt(0).toLowerCase() + z.slice(1);
  const EH = s => { const p = String(s).split("="); return p.length > 1 ? eqH(p[0].trim(), p[1].trim()) : exH(s); }, LX = c => `<span class="nw eqn"><i class="lv xL">${c}</i></span>`, MM = t => nw(t);
  /* a number put in for the letter, worked out: 3 × 4 + 2 = 14 */
  const wkH = (e, x) => { const v = valE(e, x), s = exH0(e, { x }); return anyL(e) || !isInt(+e) ? (plain0(s) === vs(v, 4) ? nw(vs(v, 4)) : nw(`${s} = ${vs(v, 4)}`)) : nw(vs(v, 4)); };
  const kx = (k, c) => k === 1 ? c : `${k}${c}`, axb = (a, b, c) => a === 0 ? vs(b).replace(MINUS, "-") : b === 0 ? kx(a, c) : `${kx(a, c)} ${b < 0 ? "-" : "+"} ${Math.abs(b)}`;
  const LTR = ["n", "x", "k", "y"];

  /* ---------------- tab 1: stories. l and r are the two sides, with ? for the number nobody knows yet; w what the gap stands for, th the things ---------------- */
  const GAP = [
    { t:"Stickers", op:"+", g:(a, v) => ({ s:`Ava has ${a} stickers. She gets some more. Now she has ${a + v}.`, w:"the number of stickers she gets", th:"stickers", say:`${a} stickers and some more are the same amount as ${a + v} stickers.` }) },
    { t:"Boxes of pens", op:"*", g:(a, v) => ({ s:`There are ${a} boxes. Each one holds the same number of pens. That makes ${a * v} pens.`, w:"the number of pens in each box", th:"pens", say:`${cap(wN(a))} equal boxes hold the same amount as ${a * v} pens.` }) },
    { t:"A rope", op:"+", g:(a, v) => ({ s:`A rope is ${a + v} m long. It is cut into two pieces. One piece is ${a} m long.`, w:"the length of the other piece, in metres", th:"the rope", say:`${a} m and the other piece are the same length as ${a + v} m.` }) },
    { t:"On the bus", op:"+", g:(a, v) => ({ s:`There are ${a} people on a bus. Some more get on. Now there are ${a + v}.`, w:"the number of people who get on", th:"people", say:`${a} people and some more are the same amount as ${a + v} people.` }) },
    { t:"Tables and chairs", op:"*", g:(a, v) => ({ s:`There are ${a} tables with the same number of chairs at each one. That makes ${a * v} chairs.`, w:"the number of chairs at each table", th:"chairs", say:`${cap(wN(a))} equal tables have the same amount as ${a * v} chairs.` }) },
    { t:"Reading", op:"*", g:(a, v) => ({ s:`Kofi reads the same number of pages each day. After ${a} days he has read ${a * v} pages.`, w:"the number of pages he reads each day", th:"pages", say:`${cap(wN(a))} equal days are the same amount as ${a * v} pages.` }) }
  ];
  /* a + ? = c + d */
  const SAME = [
    { t:"The same score", g:(a, v, c, d) => ({ s:`Two teams have the same score. The Reds scored ${a} points, then some more. The Blues scored ${c} points, then ${d} more.`, w:"the number of points the Reds scored next", th:"points" }) },
    { t:"Two shelves", g:(a, v, c, d) => ({ s:`Two shelves hold the same number of books. The top shelf has ${a} novels and some comics. The bottom shelf has ${c} novels and ${d} comics.`, w:"the number of comics on the top shelf", th:"comics" }) },
    { t:"Two bowls", g:(a, v, c, d) => ({ s:`Two bowls hold the same number of pieces of fruit. One has ${a} apples and some plums. The other has ${c} apples and ${d} plums.`, w:"the number of plums in the first bowl", th:"plums" }) },
    { t:"The same distance", g:(a, v, c, d) => ({ s:`Mia and Leo walk the same distance. Mia walks ${a} km, has a rest, then walks some more. Leo walks ${c} km, then ${d} km.`, w:"how many kilometres Mia walks after her rest", th:"kilometres" }) }
  ];
  /* k lots of ? and c more make t */
  const PACK = [
    { t:"Packs of cards", g:(k, v, c) => ({ s:`Zac buys ${k} packs of cards, all the same, and ${c} loose cards. He has ${k * v + c} cards.`, w:"the number of cards in each pack", nt:"the number of packs", th:"cards", ev:(L) => `Every pack has ${L} cards.`, one:"pack", many:"packs", lo:`${c} loose cards` }) },
    { t:"Rows of seats", g:(k, v, c) => ({ s:`A hall has ${k} rows with the same number of seats in each, and ${c} more seats at the back. There are ${k * v + c} seats.`, w:"the number of seats in each row", nt:"the number of rows", th:"seats", ev:(L) => `Every row has ${L} seats.`, one:"row", many:"rows", lo:`${c} seats at the back` }) },
    { t:"Boxes in a van", g:(k, v, c) => ({ s:`A van carries ${k} boxes, all with the same mass, and ${c === 8 ? "an" : "a"} ${c} kg bag. The load is ${k * v + c} kg.`, w:"the mass of each box, in kilograms", nt:"the number of boxes", th:"boxes", ev:(L) => `Every box is ${L} kg.`, one:"box", many:"boxes", lo:`${c === 8 ? "an" : "a"} ${c} kg bag` }) },
    { t:"Strings of beads", g:(k, v, c) => ({ s:`There are ${k} strings with the same number of beads on each, and ${c} loose beads. That makes ${k * v + c} beads.`, w:"the number of beads on each string", nt:"the number of strings", th:"beads", ev:(L) => `Every string has ${L} beads.`, one:"string", many:"strings", lo:`${c} loose beads` }) }
  ];
  /* words, in the order they are said, and the order they are written. o the right expression first, then others with their reasons (N is the letter) */
  const WRD = [
    { p:() => [rnd(2, 9), 1], v:() => rnd(8, 20), w:(n, a) => `${n} − ${a} = ${n - a}`, g:a => ({ s:`${a} less than a number`, o:[`N - ${a}`, [`${a} - N`, `That takes the number away from ${a}.`], [`N + ${a}`, `That is ${a} more than the number.`]] }) },
    { p:() => [rnd(2, 9), 1], v:() => rnd(3, 9), w:(n, a) => `twice ${n} is ${2 * n}, and ${a} more is ${2 * n + a}`, g:a => ({ s:`${a} more than twice a number`, o:[`2N + ${a}`, [`2(N + ${a})`, `That adds ${a} first, and then doubles all of it.`], [`N + 2 + ${a}`, "Twice means 2 times, not 2 more."]] }) },
    { p:() => [rnd(2, 9), 1], v:() => rnd(2, 9), w:(n, a) => `${n} + ${a} = ${n + a}, and double that is ${2 * (n + a)}`, g:a => ({ s:`Add ${a} to a number, then double it`, o:[`2(N + ${a})`, [`2N + ${a}`, `That doubles the number, but not the ${a}.`], [`N + ${2 * a}`, `That doubles the ${a}, but not the number.`]] }) },
    { p:() => [rnd(2, 6), pick([2, 5])], v:k => k * rnd(3, 7), w:(n, a, k) => `${n} ÷ ${k} = ${n / k}, and ${n / k} + ${a} = ${n / k + a}`, g:(a, k) => ({ s:`Divide a number by ${k}, then add ${a}`, o:[`N/${k} + ${a}`, [`(N + ${a})/${k}`, `That adds ${a} first, and then divides all of it.`], [`${k}N + ${a}`, `That multiplies by ${k}.`]] }) },
    { p:() => [rnd(2, 6), rnd(3, 5)], v:k => rnd(8, 14), w:(n, a, k) => `${n} − ${a} = ${n - a}, and ${n - a} × ${k} = ${(n - a) * k}`, g:(a, k) => ({ s:`Take ${a} from a number, then multiply by ${k}`, o:[`${k}(N - ${a})`, [`${k}N - ${a}`, `That multiplies the number first, and then takes ${a}.`], [`${k}(${a} - N)`, `That takes the number away from ${a}.`]] }) }
  ];
  /* two numbers that go together: B = kS, or B = S + k */
  const REV = [
    { t:"Students and teachers", B:"S", S:"T", bn:"students", sn:"teachers", k:[6, 8, 10], g:k => `At a camp there are ${k} students for every teacher.` },
    { t:"Cars and wheels", B:"W", S:"C", bn:"wheels", sn:"cars", k:[4], g:k => `Every car has ${k} wheels.` },
    { t:"Dogs and cats", B:"D", S:"C", bn:"dogs", sn:"cats", k:[3, 4, 5], g:k => `A vet sees ${k} times as many dogs as cats.` },
    { t:"Boxes and pencils", B:"P", S:"B", bn:"pencils", sn:"boxes", k:[5, 8, 12], g:k => `Each box holds ${k} pencils.` },
    { t:"Adults and children", B:"C", S:"A", bn:"children", sn:"adults", k:[3, 5, 7], add:true, g:k => `On a bus there are ${k} more children than adults.` }
  ];
  function mk1(l){
    const L = pick(LTR);
    if(l === "sweet"){ const st = rnd(0, GAP.length - 1), m = GAP[st].op === "*", v = m ? rnd(3, 6) : rnd(2, 8), a = m ? rnd(2, v > 4 ? 3 : 4) : rnd(3, 9); return { kind:"gap", st, a, v, L }; }
    if(l === "mild"){
      if(Math.random() < .45) return until(() => { const a = rnd(5, 19), c = rnd(4, 19), d = rnd(3, 15); return { kind:"same", st:rnd(0, SAME.length - 1), a, c, d, v:c + d - a, L }; }, q => q.v >= 3 && q.v <= 18 && new Set([q.a, q.c, q.d, q.v]).size === 4, { kind:"same", st:0, a:8, c:5, d:7, v:4, L });
      return { kind:"pack", st:rnd(0, PACK.length - 1), a:rnd(2, 6), v:rnd(4, 12), b:rnd(2, 9), L };
    }
    if(l === "med") return until(() => { const st = rnd(0, WRD.length - 1), [a, k] = WRD[st].p(); return { kind:"word", st, a, k, v:WRD[st].v(k), L }; }, okW, { kind:"word", st:2, a:3, k:1, v:5, L });
    const st = rnd(0, REV.length - 1), R = REV[st]; return { kind:"rev", st, k:pick(R.k), n:rnd(2, 5) };
  }
  /* the number the class tries first: every choice has to come out as a whole number, and only the right one as what the words say */
  const wEx = q => { const W = WRD[q.st].g(q.a, q.k), sub = s => s.replace(/N/g, q.L); return { s:W.s, O:W.o.map((o, i) => i ? { e:sub(o[0]), why:o[1] } : { e:sub(o) }) }; };
  const tryN = q => { const E = wEx(q).O, c = q.k === 5 ? [10, 20, 30, 15] : [10, 12, 8, 20, 14, 6]; return c.find(n => n !== q.v && E.every(o => isInt(r6(valE(o.e, n) * 10))) && E.slice(1).every(o => valE(o.e, n) !== valE(E[0].e, n))) || null; };
  const okW = q => { const E = wEx(q).O, r = valE(E[0].e, q.v); return tryN(q) != null && isInt(r) && r > 0; };

  /* ---------------- tab 2: cards. k: is it an expression or an equation? xs the numbers that go through the bags ---------------- */
  const RX = (lo, hi) => rnd(lo, hi);
  const EXS = {
    sweet:[() => axb(rnd(2, 3), rnd(1, 4), "x"), () => `x + ${rnd(2, 8)}`, () => `${rnd(2, 4)}x`, () => `${rnd(2, 6)} + x`],
    mild:[() => axb(rnd(2, 6), rnd(1, 9), "x"), () => `${rnd(4, 9)} + ${rnd(4, 9)}`, () => `${rnd(2, 7)}x`, () => `${rnd(3, 12)} + ${rnd(2, 4)}x`],
    med:[() => `2(x + ${rnd(2, 6)})`, () => `${rnd(2, 4)}x + ${rnd(2, 4)}x`, () => `x/2 + ${rnd(1, 6)}`, () => axb(rnd(2, 6), -rnd(1, 2), "x")]
  };
  const EQS = {
    sweet:[() => { const v = rnd(2, 4), b = rnd(2, 6); return `x + ${b} = ${v + b}`; }, () => { const v = rnd(2, 4), a = rnd(2, 3); return `${a}x = ${a * v}`; }, () => { const v = rnd(2, 4), a = 2, b = rnd(1, 4); return `${a}x + ${b} = ${a * v + b}`; }, () => { const v = rnd(2, 4), b = rnd(2, 6); return `${v + b} = x + ${b}`; }],
    mild:[() => { const a = rnd(4, 9), b = rnd(3, 8); return `${a} + ${b} = ${a + b}`; }, () => { const v = rnd(2, 4), a = rnd(2, 6), b = rnd(1, 9); return `${a}x + ${b} = ${a * v + b}`; }, () => { const a = rnd(3, 8), b = rnd(3, 8); return `${a + b} = ${a} + ${b}`; }, () => `x = ${rnd(2, 4)}`],
    med:[() => { const v = rnd(2, 4), a = rnd(3, 6), c = rnd(1, a - 1); return `${a}x = ${axb(c, (a - c) * v, "x")}`; }, () => { const a = rnd(4, 9), b = rnd(3, 8); return `${a} + ${b} = ${a + b + pick([1, 2, -1])}`; }, () => { const a = rnd(2, 4), b = rnd(2, 4); return `${a}x + ${b}x = ${a + b}x`; }, () => { const v = rnd(2, 4), a = rnd(2, 5); return `2(x + ${a}) = ${2 * (v + a)}`; }]
  };
  function mk2(l){
    if(l === "spicy") return { kind:"twins", a:rnd(2, 5), b:rnd(2, 6) };
    if(l === "med" && Math.random() < .5) { const v = rnd(2, 7), u = pick([2, 3, 4, 5].filter(z => Math.abs(z - v) > 1)); return { kind:"turn", a:rnd(2, 6), b:rnd(1, 9), v, n:u }; }
    return until(() => { const nE = pick([1, 2]), E = shuffle(EXS[l]).slice(0, nE).map(f => f()), Q = shuffle(EQS[l]).slice(0, 3 - nE).map(f => f()); return { kind:"sort", C:shuffle(E.concat(Q)) }; }, q => q.C.some(c => anyL(c.split("=")[0]) && !/=/.test(c)) && q.C.some(c => /=/.test(c) && /[a-z]/.test(c)), { kind:"sort", C:["3x + 2", "2x = 8", "3x + 2 = 14"] });
  }

  /* ---------------- tab 3: equations to test ---------------- */
  function mk3(l){
    if(l === "sweet") return until(() => { const a = rnd(1, 3), b = rnd(0, 6), v = rnd(2, 6); return { kind:"tip", e1:axb(a, b, "x"), e2:String(a * v + b), v, t:v + pick([-2, -1, 1, 2]) }; }, q => +q.e2 <= 20 && q.t >= 1 && q.e1 !== "x" && valE(q.e1, q.t) <= 20 && q.t !== q.v, { kind:"tip", e1:"2x + 3", e2:"11", v:4, t:3 });
    if(l === "mild") return until(() => { const a = rnd(2, 6), b = rnd(1, 12), v = rnd(2, 9), ok = Math.random() < .28; return { kind:"said", e1:axb(a, b, "x"), e2:String(a * v + b), v, t:ok ? v : v + pick([-2, -1, 1, 2]), who:pick(["Ben", "Priya", "Noah", "Lily", "Sam", "Zara"]) }; }, q => q.t >= 1 && q.t <= 10 && q.t !== 1, { kind:"said", e1:"3x + 2", e2:"14", v:4, t:5, who:"Ben" });
    if(l === "med"){
      const u = Math.random();
      if(u < .42) return until(() => { const a = rnd(3, 7), c = rnd(1, a - 1), v = rnd(2, 7), one = a - c === 1 && Math.random() < .6, b = one ? rnd(1, 7) : 0, d = (a - c) * v + b; return { kind:"both", e1:axb(a, b, "x"), e2:axb(c, d, "x"), v, t:v + pick([-2, -1, 1, 2]) }; }, q => q.t >= 1, { kind:"both", e1:"5x", e2:"3x + 8", v:4, t:3 });
      if(u < .74) return until(() => { const a = pick([2, 4, 2, 2]), v = rnd(1, 6) + .5, b = pick([0, rnd(1, 7), rnd(1, 7), -rnd(1, 3)]); return { kind:"half", e1:axb(a, b, "x"), e2:String(a * v + b), v, t:Math.floor(v) }; }, q => +q.e2 > 0 && valE(q.e1, q.t) > 0, { kind:"half", e1:"2x + 1", e2:"6", v:2.5, t:2 });
      return until(() => { const d = Math.random() < .5, k = rnd(2, 5), v = d ? 2 * rnd(1, 4) : rnd(2, 8), b = d ? rnd(1, 7) : -rnd(1, 9), e = d ? `x/2 + ${b}` : axb(k, b, "x"); return { kind:"one", e1:e, e2:String(valE(e, v)).replace(MINUS, "-"), v, t:v + (d ? pick([-2, 2]) : pick([-2, -1, 1, 2])) }; }, q => +q.e2 > 0 && q.t >= 1 && valE(q.e1, q.t) >= 0 && valE(q.e1, q.t) !== +q.e2, { kind:"one", e1:"3x - 4", e2:"11", v:5, t:4 });
    }
    const w = pick(["all", "none", "zero", "neg", "all", "none"]); return mkMany(w);
  }
  function mkMany(w){
    const a = rnd(2, 5), b = rnd(2, 6), c = rnd(1, 4);
    if(w === "all") return Object.assign({ kind:"many", w, v:null }, pick([{ e1:`${a}(x + ${b})`, e2:`${a}x + ${a * b}`, why:0 }, { e1:`${a}x + ${c}x`, e2:`${a + c}x`, why:1 }, { e1:`x + ${b} + x`, e2:`2x + ${b}`, why:2 }]));
    if(w === "none") return Object.assign({ kind:"many", w, v:null }, pick([{ e1:`x + ${b + 3}`, e2:`x + ${b}`, why:0 }, { e1:`${a}(x + ${b})`, e2:`${a}x + ${b}`, why:1 }]));
    if(w === "zero"){ const e = rnd(2, 3) + a; return { kind:"many", w, e1:`${a}x`, e2:`${e}x`, v:0 }; }
    const v = -rnd(2, 5), m = pick([1, 1, 2]); return until(() => { const k = rnd(2, 9); return { kind:"many", w, e1:axb(m, k + 4, "x"), e2:String(m * v + k + 4), v }; }, q => +q.e2 >= 0 && +q.e2 <= 12, { kind:"many", w, e1:"x + 6", e2:"2", v:-4 });
  }

  /* ---------------- tab 4: moves. A line is [a, b, c, d]: ax + b = cx + d ---------------- */
  const doMv = (L, m) => { const [o, n] = m; return o === "+" ? [L[0], L[1] + n, L[2], L[3] + n] : o === "-" ? [L[0], L[1] - n, L[2], L[3] - n] : o === "*" ? L.map(z => z * n) : o === "/" ? L.map(z => r6(z / n)) : [L[0] + n, L[1], L[2] + n, L[3]]; };
  const mvT = m => m[0] === "+" ? `+ ${m[1]}` : m[0] === "-" ? `${MINUS} ${m[1]}` : m[0] === "*" ? `× ${m[1]}` : m[0] === "/" ? `÷ ${m[1]}` : m[1] > 0 ? `+ ${m[1] > 1 ? m[1] : ""}x` : `${MINUS} ${m[1] < -1 ? -m[1] : ""}x`, mvH = m => nw(mvT(m).replace(/x$/, `<i class="lv xL">x</i>`));
  const invM = m => m[0] === "+" ? ["-", m[1]] : m[0] === "-" ? ["+", m[1]] : m[0] === "*" ? ["/", m[1]] : m[0] === "/" ? ["*", m[1]] : ["x", -m[1]];
  const sdL = L => [axb(L[0], L[1], "x"), axb(L[2], L[3], "x")], lnE = L => sdL(L).join(" = "), lnH = L => EH(lnE(L)), linesOf = (s, M) => M.reduce((A, m) => A.concat([doMv(A[A.length - 1], m)]), [[1, 0, 0, s]]);
  function mk4(l){
    if(l === "sweet") return until(() => ({ kind:"grow", s:rnd(2, 6), M:[["+", rnd(1, 5)], ["*", pick([2, 2, 3])]] }), q => (q.s + q.M[0][1]) * q.M[1][1] <= 20, { kind:"grow", s:4, M:[["+", 3], ["*", 2]] });
    if(l === "mild") return { kind:"grow", s:rnd(3, 9), M:[["*", rnd(2, 5)], ["+", rnd(2, 9)]] };
    if(l === "med"){
      const s = rnd(3, 8), k = rnd(2, 4), a = rnd(2, 7), o = Math.random() < .5, M = o ? [["*", k], ["+", a]] : [["+", a], ["*", k]], e = pick(o ? ["side1", "side2", "mult"] : ["side1", "term", "term"]); return { kind:"oops", s, M, e, c:rnd(1, 5), who:pick(["Ben", "Priya", "Noah", "Lily", "Sam", "Zara"]) };
    }
    return pick([() => ({ kind:"plan", s:rnd(3, 8), M:[["*", rnd(2, 5)], ["+", rnd(2, 9)]] }), () => ({ kind:"plan", s:rnd(3, 8), M:[["*", rnd(2, 5)], ["x", 1]] }), () => ({ kind:"plan", s:rnd(3, 8), M:[["+", rnd(2, 6)], ["*", rnd(2, 5)]] })])();
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:{ kind:"gap", st:0, a:8, v:4, L:"n" }, mild:{ kind:"pack", st:0, a:3, v:4, b:2, L:"n" }, med:{ kind:"word", st:2, a:3, k:1, v:5, L:"n" }, spicy:{ kind:"rev", st:0, k:6, n:2 } },
    2:{ sweet:{ kind:"sort", C:["2x + 3", "2x + 3 = 11", "x + 5"] }, mild:{ kind:"sort", C:["3x + 2 = 14", "3x + 2", "5 + 7 = 12"] }, med:{ kind:"turn", a:3, b:2, v:6, n:2 }, spicy:{ kind:"twins", a:3, b:2 } },
    3:{ sweet:{ kind:"tip", e1:"2x + 3", e2:"11", v:4, t:3 }, mild:{ kind:"said", e1:"3x + 2", e2:"14", v:4, t:5, who:"Ben" }, med:{ kind:"both", e1:"5x", e2:"3x + 8", v:4, t:3 }, spicy:{ kind:"many", w:"none", e1:"x + 5", e2:"x + 2", why:0, v:null } },
    4:{ sweet:{ kind:"grow", s:4, M:[["+", 3], ["*", 2]] }, mild:{ kind:"grow", s:4, M:[["*", 3], ["+", 2]] }, med:{ kind:"oops", s:5, M:[["*", 3], ["+", 4]], e:"side2", c:2, who:"Zara" }, spicy:{ kind:"plan", s:3, M:[["*", 2], ["+", 5]] } }
  };
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  const kSig = q => q.kind + (q.st == null ? "" : q.st) + (q.w || "") + (q.e || "");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(kSig(q) !== lastK) break; } lastK = kSig(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? "mild" : S.set.lev, 0); });
  const qSig = q => q.kind + JSON.stringify([q.st, q.a, q.b, q.c, q.d, q.k, q.n, q.v, q.L, q.C, q.e1, q.e2, q.t, q.w, q.s, q.M, q.e, q.own || 0]);
  const okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-EQU-C-01", "Solves linear equations of up to 2 steps and quadratic equations of the form ax² = c", false];

  /* ---------------- what follows from the question ---------------- */
  /* the lines of a student who slips once: which line goes wrong, and how */
  function slipL(q){
    const M = q.M.concat([["+", q.c]]), j = q.e === "side2" || q.e === "term" ? 2 : 1, L = [[1, 0, 0, q.s]];
    M.forEach((m, i) => { const p = L[L.length - 1], g = doMv(p, m); if(i + 1 !== j) L.push(g); else if(q.e === "term") L.push([g[0], p[1], g[2], g[3]]); else if(q.e === "mult") L.push([g[0], g[1], g[2], p[3] + m[1]]); else L.push([g[0], g[1], p[2], p[3]]); }); return { M, j, L };
  }
  function derive(q){
    const R = {}, K = q.kind;
    if(K === "gap"){ const D = GAP[q.st], m = D.op === "*", X = D.g(q.a, q.v); return Object.assign(R, { t:D.t, m, T:String(m ? q.a * q.v : q.a + q.v), l0:m ? `${q.a} × ?` : `${q.a} + ?`, l1:m ? `${q.a} × ${q.L}` : `${q.a} + ${q.L}`, l:m ? kx(q.a, q.L) : `${q.a} + ${q.L}` }, X); }
    if(K === "same"){ const D = SAME[q.st]; return Object.assign(R, { t:D.t, r:`${q.c} + ${q.d}`, l0:`${q.a} + ?`, l:`${q.a} + ${q.L}` }, D.g(q.a, q.v, q.c, q.d)); }
    if(K === "pack"){ const D = PACK[q.st]; return Object.assign(R, { t:D.t, T:String(q.a * q.v + q.b), l:`${q.a}${q.L} + ${q.b}` }, D.g(q.a, q.v, q.b)); }
    if(K === "mine"){ const [l0, r0] = q.C, gap = letE(l0).has("?") || letE(r0).has("?"), sub = z => z.replace(/[?☐]/g, q.L); return Object.assign(R, { t:"Your own sentence", gap, l0, r0, l:sub(l0), r:sub(r0) }); }
    if(K === "word"){ const E = wEx(q); return Object.assign(R, { t:"Words to letters", s:E.s, O:E.O, l:E.O[0].e, T:String(valE(E.O[0].e, q.v)), n:tryN(q) }); }
    if(K === "rev"){ const D = REV[q.st], k = q.k; return Object.assign(R, { t:D.t, D, k, s:D.g(k), big:n => D.add ? n + k : n * k, O:D.add ? [`${D.B} = ${D.S} + ${k}`, `${D.B} + ${k} = ${D.S}`, `${D.B} = ${k}${D.S}`] : [`${D.B} = ${k}${D.S}`, `${k}${D.B} = ${D.S}`, `${D.B} = ${D.S} + ${k}`] }); }
    if(K === "sort"){ R.C = q.C.map(c => { const p = Q_E(c), eq = !p.err, l = eq ? p[0] : c, r = eq ? p[1] : null, L = [...letE(l), ...(eq ? letE(r) : [])][0] || "", v = eq && L ? solE(l, r) : null; let xs = null; if(L){ const n = typeof v === "number" ? v : 4; xs = typeof v === "number" && (!isInt(v) || v < 1 || v > 12) ? [1, v] : n > 5 ? [1, Math.round(n / 2), n] : n === 1 ? [3, 2, 1] : Array.from({ length:n }, (_, i) => i + 1); if(v === "all" || v === "none") xs = [1, 2, 5]; if(typeof v === "number" && !isInt(r6(v * 100))) xs = [Math.floor(v), Math.floor(v) + 1]; } return { c, k:eq ? "eq" : "ex", l, r, L, v, xs, ok:eq && !L ? near0(valE(l, 0), valE(r, 0)) : null }; }); return R; }
    if(K === "turn"){ R.e = axb(q.a, q.b, "x"); R.T = String(q.a * q.v + q.b); return R; }
    if(K === "twins"){ R.e1 = axb(q.a, q.b, "x"); R.e2 = `${q.a + q.b}x`; R.e3 = `${q.a}x + ${q.b}x`; return R; }
    if(q.tab === 3){ R.l = q.e1; R.r = q.e2; R.p = linE(q.e1); R.q = linE(q.e2); R.v = solE(q.e1, q.e2); return R; }
    if(K === "grow" || K === "plan"){ R.L = linesOf(q.s, q.M); R.n = R.L.length - 1; return R; }
    if(K === "oops") return slipL(q);
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the scales when a step arrives (else as they were) · stV(v): the scales after that choice
     ===================================================================== */
  const REVEAL = ["sent", "let", "conv", "ans", "flip", "how", "num", "try", "t1", "t2", "left", "sub", "hand", "m1", "m2", "m3", "still", "one", "which", "fix", "back", "undo", "ask1", "two", "say2", "every"];
  const STEPS = { gap:stepsGap, same:stepsSame, pack:stepsPack, mine:stepsMine, word:stepsWord, rev:stepsRev, sort:stepsSort, turn:stepsTurn, twins:stepsTwins, tip:stepsTip, said:stepsSaid, both:stepsBoth, half:stepsHalf, one:stepsTip, many:stepsMany, grow:stepsGrow, oops:stepsOops, plan:stepsPlan };
  function stepsFor(add0, q, R, set){ STEPS[q.kind](mixAdd(add0, q), q, R, set); }
  const styL = q => q.l === "sweet" ? "blocks" : q.l === "spicy" ? "card" : "weights";
  const BL = (l, r, o) => Object.assign({ m:"bal", l, r, x:null, lock:false, sty:styL(S.q) }, o || {}), DI = (l, o) => Object.assign({ m:"dia", l, r:null, x:null, sty:styL(S.q) }, o || {});
  /* a question that can be tried again: L = [[words, why, value], …], the right one first */
  function askT(q1, L, o){ const seen = new Set(), P = []; L.forEach(z => { if(!z) return; const k = plain0(z[0]).replace(/\s/g, ""); if(seen.has(k) || P.length >= 3) return; seen.add(k); P.push(z); }); const val = {}, why = {}; P.forEach((z, i) => { val["t" + i] = z[2]; why["t" + i] = z[1]; }); return Object.assign({ q:q1, ms:1200, opts:P.map((z, i) => ["t" + i, z[0]]), ok:"t0", why, val }, o || {}); }
  const okd = id => { const s = ST[IDX[id]]; return S.votes[id] != null && s && s.ask && rightA(s.ask, S.votes[id]); };
  /* what a number does to both sides, in words */
  const isNum = e => /^\s*[\d.]+\s*$/.test(e);
  function cmpW(l, r, x){ const a = valE(l, x), b = valE(r, x), w = a > b ? "more" : "less"; if(isNum(r)) return near0(a, b) ? `${wkH(l, x)}. Both sides are the same.` : `${wkH(l, x)}, and that is ${w} than ${vs(b, 4)}.`; if(isNum(l)) return near0(a, b) ? `${wkH(r, x)}. Both sides are the same.` : `${wkH(r, x)}, and that is ${a > b ? "less" : "more"} than ${vs(a, 4)}.`; return `Left: ${wkH(l, x)}.<br>Right: ${wkH(r, x)}.`; }
  const valS = x => String(x).replace(MINUS, "-");
  const chkH = (l, r, x, c) => { const a = valE(l, x), b = valE(r, x), y = near0(a, b), h = typeof x === "object" ? Object.keys(x).map(k => eqH(k, String(vs(x[k], 4)))).join(", ") : eqH(c || [...letE(l), ...letE(r)][0] || "x", valS(x)); return `<div class="chkB"><div class="hd">Put in ${h}</div><div class="rw"><small>Left</small><span>${wkH(l, x)}</span></div><div class="rw"><small>Right</small><span>${wkH(r, x)}</span></div><div class="vd ${y ? "y" : "n"}">${nw(`${vs(a, 4)} ${y ? "=" : "≠"} ${vs(b, 4)}`)} ${y ? "✓ true" : "✗ not true"}</div></div>`; };
  const CHK = (id, l, r, c) => LINE(() => { const s = ST[IDX[id]], v = S.votes[id]; return v == null || !s.ask.val ? "" : chkH(l, r, s.ask.val[v], c); }, { gate:id, tab:true, live:true });

  /* ---------------- tab 1 ---------------- */
  const letQ = (q, R, o) => askD(o.q || `Write ${LX(q.L)} in place of the gap. What does ${LX(q.L)} stand for?`, [[cap(R.w), Yes(`a letter stands for a number. You just don’t know which one yet.`)], [cap(R.th), `A letter stands for a number here, not for a thing. Which number?`], o.w3 && [cap(o.w3[0]), o.w3[1]]]);
  const gapN = v => vs(v);
  function badEq(add, set, a, b, c){ if(set.tem) add("bad", "What went wrong?", "Read each = as “is the same amount as”.", { ask:askD(`${c} more are added. A student writes ${nw(`${a} + ${b} = ${a + b} + ${c} = ${a + b + c}`)}. What went wrong?`, [[`It says that ${a} + ${b} is the same as ${a + b} + ${c}`, Yes(`${a + b} and ${a + b + c} aren’t the same amount. Start a new sentence: ${nw(`${a + b} + ${c} = ${a + b + c}`)}.`)], [`${a + b} + ${c} isn’t ${a + b + c}`, `It is. The adding is right.`], ["You can’t use = twice", `You can, if everything is the same amount: ${nw(`${a} + ${b} = ${a + b} = ${b} + ${a}`)}.`]]) }); }
  const anyLt = (add, set, q, l, r) => { if(set.what){ const k = q.L === "k" ? "m" : "k"; add("any", "Another letter?", "Think about what the letter is for.", { ask:askD(`Could you use a different letter, such as ${LX(k)}?`, [["Yes. It is the same number, whatever you call it", Yes(`${eqH(l.replace(q.L, k), r)} says the same thing.`)], [`No. It has to be ${q.L}`, `${q.L} has no special meaning. It is only a name for the number.`], ["Yes, but then the number changes", `The number in the bag is still ${gapN(q.v)}.`]]) }); } };
  function stepsGap(add, q, R, set){
    const { a, v } = q, m = R.m, T = +R.T, r = R.T, B0 = BL(R.l0, r, { eq:false, lab:"?" });
    add("pans", "On the scales", m ? "Every closed bag holds the same number." : "The closed bag holds the number you don’t know.", { dur:1000, say:`${R.say}<br>So the scales are level.`, st0:B0 });
    add("sent", "Write it down", "Use a gap for the number you don’t know.", { ask:askD("Which number sentence says that?", m ? [[EH(`${a} × ? = ${T}`), Yes(`${wN(a)} equal amounts are the same as ${T}.`)], [EH(`${a} + ? = ${T}`), `That is ${a} and one more amount. There are ${a} equal amounts.`], [EH(`${T} × ${a} = ?`), `${T} is all of them already.`]] : [[EH(`${a} + ? = ${T}`), Yes(`${a} and some more is the same amount as ${T}.`)], [EH(`${a} + ${T} = ?`), `That adds ${a} to ${T}. But ${T} is all of them already.`], [EH(`${T} + ? = ${a}`), `${T} and some more can’t be ${a}.`]]), stV:() => BL(R.l0, r, { lab:"?" }), w:[LINE(eqH(R.l0, r), { gate:"sent" })] });
    add("let", "Give the number a name", "A letter can hold its place.", { ask:letQ(q, R, { w3:[`${T}, the total`, `You know the total already. It is the gap that needs a name.`] }), stV:() => BL(R.l1, r, { lab:q.L }), w:[LINE(eqH(R.l1, r), { gate:"let" })] });
    if(m) add("conv", "A shorter way", `The class needs to agree on how to write ${a} × ${q.L}.`, { ask:askD(`How do you write ${exH(R.l1)} in algebra?`, [[exH(R.l), Yes(`leave out the × sign, with the number first. ${exH(R.l)} means ${exH(R.l1)}.`)], [nw(`<i class="lv">${q.L}</i>${a}`), "The number goes in front of the letter."], [nw(`<i class="lv">${q.L}</i>${"⁰¹²³⁴⁵⁶⁷⁸⁹"[a]}`), `That means ${nw(Array(a).fill(`<i class="lv">${q.L}</i>`).join(" × "))}.`]]), stV:() => BL(R.l, r, { lab:q.L }), w:[LINE(eqH(R.l, r), { gate:"conv" })] });
    add("ans", "Which number makes it true?", "Put a number in and see what the scales do.", { ask:askT(`Which number makes ${eqH(R.l, r)} true?`, [[gapN(v), Yes(cmpW(R.l, r, v)), v], m ? [gapN(T - a), cmpW(R.l, r, T - a), T - a] : [gapN(T), cmpW(R.l, r, T), T], [gapN(v + 1), cmpW(R.l, r, v + 1), v + 1], [gapN(v + 2), cmpW(R.l, r, v + 2), v + 2]]), stV:z => BL(R.l, r, { lab:q.L, x:valOf("ans", z) }), w:[CHK("ans", R.l, r)] });
    anyLt(add, set, q, R.l, r); if(!m) badEq(add, set, a, v, 3);
    add("live", "Explore", "Build your own sentence on the scales.", liveD());
  }
  function stepsSame(add, q, R, set){
    const { a, c, d, v } = q, r = R.r, t = c + d;
    add("pans", "On the scales", "The closed bag holds the number you don’t know.", { dur:1000, say:"The two amounts are the same, so the scales are level.", st0:BL(R.l0, r, { lab:"?" }), w:[LINE(eqH(R.l0, r))] });
    add("eq", "What does = say?", "Look at both pans.", { ask:askD(`What does = say in ${eqH(R.l0, r)}?`, [["Both sides are the same amount", Yes(`all of ${exH(R.l0)} is the same amount as all of ${r}.`)], ["The answer comes next", `${c} comes next, but ${exH(R.l0)} isn’t ${c}. It is the same amount as all of ${r}.`], ["Add everything up", "Nothing tells you to put the two pans together."]]) });
    add("let", "Give the number a name", "A letter can hold its place.", { ask:letQ(q, R, { w3:[`${t}, the total on the right`, `The total on the right is ${t}. It is the gap on the left that needs a name.`] }), stV:() => BL(R.l, r, { lab:q.L }), w:[LINE(eqH(R.l, r), { gate:"let" })] });
    add("ans", "Which number makes it true?", "Put a number in and see what the scales do.", { ask:askT(`Which number makes ${eqH(R.l, r)} true?`, [[gapN(v), Yes("both sides are " + t + "."), v], [gapN(t), `${r} is ${t}. But the left pan has ${a} on it already: ${wkH(R.l, t)}.`, t], [gapN(a + t), `That adds up all three numbers. ${wkH(R.l, a + t)}, which is far too much.`, a + t]]), stV:z => BL(R.l, r, { lab:q.L, x:valOf("ans", z) }), w:[CHK("ans", R.l, r)] });
    add("flip", "Turn it round", "Swap the two pans.", { ask:askD(`Does ${eqH(r, R.l)} say the same thing?`, [["Yes. Level is level from either side", Yes("both sides are still the same amount.")], [`No. The ${q.L} has to be on the left`, "The letter can be on either side, or on both."], ["No. The answer has to come last", "= doesn’t mean “here comes the answer”. It says two amounts are the same."]]), stV:() => BL(r, R.l, { lab:q.L, x:v }), w:[LINE(eqH(r, R.l), { gate:"flip" })] });
    badEq(add, set, c, d, 2);
    add("live", "Explore", "Build your own sentence on the scales.", liveD());
  }
  function stepsPack(add, q, R, set){
    const { a, b, v } = q, L = q.L, r = R.T;
    add("pans", "On the scales", "Every closed bag holds the same number.", { dur:1000, say:"The two amounts are the same, so the scales are level.", st0:BL(`${a} × ? + ${b}`, r, { eq:false, lab:"?" }) });
    add("let", "Give the number a name", "A letter can hold its place.", { ask:letQ(q, R, { q:`Call the number you don’t know ${LX(L)}. What does ${LX(L)} stand for?`, w3:[R.nt, `You know that number already: there are ${a}.`] }), stV:() => BL(R.l, r, { eq:false, lab:L }) });
    add("how", `All the ${R.many}`, plain0(R.ev(L)), { ask:askD(`${R.ev(LX(L))} How do you write the amount in ${wN(a)} ${R.many}?`, [[exH(`${a}${L}`), Yes(`${exH(`${a}${L}`)} means ${nw(`${a} × <i class="lv">${L}</i>`)}.`)], [exH(`${L} + ${a}`), `That is one ${R.one} and ${a} more.`], [nw(`<i class="lv">${L}</i>${"⁰¹²³⁴⁵⁶⁷⁸⁹"[a]}`), `That multiplies ${LX(L)} by itself.`]]), w:[LINE(`All the ${R.many}: ${exH(`${a}${L}`)}`, { gate:"how" })] });
    add("sent", "The whole sentence", "Everything on the left pan, then everything on the right.", { ask:askD("Which one says what is on the scales?", [[EH(`${R.l} = ${r}`), Yes(`${a} ${R.many} and ${R.lo} make ${r}.`)], [EH(`${a}(${L} + ${b}) = ${r}`), `That puts ${b} more in every ${R.one}.`], [EH(`${a + b}${L} = ${r}`), `${cap(R.lo)} ${/^\d/.test(R.lo) ? "aren’t" : "isn’t"} ${b} more ${R.many}.`]]), stV:() => BL(R.l, r, { lab:L }), w:[LINE(eqH(R.l, r), { gate:"sent" })] });
    const w1 = r6((+r + b) / a), w2 = a > 1 ? +r - b : v + 2;
    add("ans", "Which number makes it true?", "Put a number in and see what the scales do.", { ask:askT(`Which number makes ${eqH(R.l, r)} true?`, [[gapN(v), Yes(cmpW(R.l, r, v)), v], [gapN(w2), `That is all ${a} ${R.many} together. ${cmpW(R.l, r, w2)}`, w2], [gapN(v + 1), cmpW(R.l, r, v + 1), v + 1], [gapN(v + 2), cmpW(R.l, r, v + 2), v + 2]]), stV:z => BL(R.l, r, { lab:L, x:valOf("ans", z) }), w:[CHK("ans", R.l, r)] });
    if(set.tem) add("bad", "What went wrong?", "Try it with the number you found.", { ask:askD(`A student writes ${eqH(R.l, `${a + b}${L}`)}. What went wrong?`, [[`The ${b} isn’t ${b} lots of ${L}`, Yes(`with ${eqH(L, String(v))}, ${wkH(R.l, v)} but ${wkH(`${a + b}${L}`, v)}.`)], [`${a} + ${b} isn’t ${a + b}`, "It is. But look at what each number counts."], ["Nothing. It is just shorter", `Try ${eqH(L, String(v))}: ${wkH(R.l, v)}, but ${wkH(`${a + b}${L}`, v)}.`]]) });
    anyLt(add, set, q, R.l, r);
    add("live", "Explore", "Build your own sentence on the scales.", liveD());
  }
  /* a class’s own sentence, with a gap or a letter */
  function stepsMine(add, q, R, set){
    const { l0, r0, l, r } = R, v = q.v, c = q.L;
    add("pans", "On the scales", R.gap ? "The closed bag holds the number you don’t know." : `${c} is the number you don’t know.`, { dur:1000, say:"The sentence says that the two amounts are the same, so the scales are level.", st0:BL(l0, r0, { lab:R.gap ? "?" : c }), w:[LINE(eqH(l0, r0))] });
    if(R.gap) add("let", "Give the number a name", "A letter can hold its place.", { ask:letQ(q, { w:"The number that belongs in the gap", th:"The gap" }, { w3:["Anything you like", "Only one number belongs in the gap. The letter is a name for it."] }), stV:() => BL(l, r, { lab:c }), w:[LINE(eqH(l, r), { gate:"let" })] });
    const W = [v + 1, v - 1, v + 2].filter(z => z >= 0).slice(0, 2);
    add("ans", "Which number makes it true?", "Put a number in and see what the scales do.", { ask:askT(`Which number makes ${eqH(l, r)} true?`, [[vs(v, 4), Yes(cmpW(l, r, v)), v]].concat(W.map(z => [vs(z, 4), cmpW(l, r, z), z]))), stV:z => BL(l, r, { lab:c, x:valOf("ans", z) }), w:[CHK("ans", l, r)] });
    add("flip", "Turn it round", "Swap the two pans.", { ask:askD(`Does ${eqH(r, l)} say the same thing?`, [["Yes. Level is level from either side", Yes("both sides are still the same amount.")], ["No. The letter has to be on the left", "The letter can be on either side, or on both."], ["No. The answer has to come last", "= doesn’t mean “here comes the answer”. It says two amounts are the same."]]), stV:() => BL(r, l, { lab:c, x:v }), w:[LINE(eqH(r, l), { gate:"flip" })] });
    add("live", "Explore", "Build your own sentence on the scales.", liveD());
  }
  function stepsWord(add, q, R, set){
    const L = q.L, n = R.n, O = R.O, w0 = valE(O[0].e, n), wv = O.slice(1).map(o => valE(o.e, n)), wl = "the words";
    add("try", "Try the words first", "Use a number you know, and do what the words say.", { ask:askD(`“${R.s}.” Say that the number is <b>${n}</b>. What do you get?`, [[vs(w0), Yes(`${WRD[q.st].w(n, q.a, q.k)}.`)]].concat(wv.map((z, i) => [vs(z), O[i + 1].why]))), st0:DI(null, { wl, wv:null, eq:false }), stV:() => DI(null, { wl, wv:w0, eq:false }), w:[LINE(whn(`The words give ${vs(w0)}`, L, n), { gate:"try" })] });
    add("sent", "Now with a letter", `The number is ${L}. Test each one with ${n}.`, { ask:askT(`Which one says “${low1(R.s)}”?`, O.map((o, i) => { const z = valE(o.e, n); return [exH(o.e), i ? `${o.why} With ${n} it gives ${vs(z)}, but the words give ${vs(w0)}.` : Yes(`with ${n}, it gives ${vs(w0)}, the same as the words.`), i]; })), st0:BL(null, null, { sty:"card", wl, wv:w0, eq:false, lock:true }), stV:z => BL(null, O[valOf("sent", z)].e, { sty:"card", wl, wv:w0, x:n, eq:false }) });
    add("is", "Finish the sentence", `Now you are told what you get.`, { dur:1100, say:`${R.s}, and you get ${R.T}.<br><b>${eqH(R.l, R.T)}</b>`, st0:BL(R.l, R.T, { sty:"card", cut:true }), w:[LINE(eqH(R.l, R.T))] });
    const alt = O.slice(1).map(o => solE(o.e, R.T)).concat([q.v + 1, q.v + 2, q.v - 1]).filter((z, i, A) => typeof z === "number" && z > 0 && isInt(z) && z !== q.v && A.indexOf(z) === i && isInt(r6(valE(R.l, z) * 100))).slice(0, 2);
    add("ans", "Which number makes it true?", "Put a number in and see what the scales do.", { ask:askT(`Which number makes ${eqH(R.l, R.T)} true?`, [[gapN(q.v), Yes(cmpW(R.l, R.T, q.v)), q.v]].concat(alt.map(z => [gapN(z), cmpW(R.l, R.T, z), z]))), stV:z => BL(R.l, R.T, { sty:"card", x:valOf("ans", z) }), w:[CHK("ans", R.l, R.T)] });
    if(set.tem) add("bad", "What went wrong?", "Try both with a number.", { ask:askD(`A student says, “You can write it in any order: ${exH(`${L} - 5`)} is the same as ${exH(`5 - ${L}`)}.” Is that right?`, [["No. Taking away isn’t the same both ways", Yes(`with ${eqH(L, "8")}, ${nw("8 − 5 = 3")} but ${nw("5 − 8 = −3")}.`)], ["Yes, like adding", `Adding is the same both ways. Try taking away with ${eqH(L, "8")}.`], [`Only when ${L} is bigger than 5`, `Try ${eqH(L, "8")}: ${nw("8 − 5 = 3")} but ${nw("5 − 8 = −3")}. They match only when ${L} is 5.`]]) });
    add("live", "Explore", "Build your own sentence on the scales.", liveD());
  }
  function stepsRev(add, q, R, set){
    const D = R.D, k = R.k, n = q.n, B = D.B, S1 = D.S, bg = R.big(n), X = { [B]:bg, [S1]:n }, n2 = n === 5 ? 3 : 5, X2 = { [B]:R.big(n2), [S1]:n2 }, one = D.sn.replace(/ses$/, "s").replace(/xes$/, "x").replace(/s$/, ""), G1 = o => Object.assign({ m:"grp", n:1 }, o), bone = { students:"student", wheels:"wheel", dogs:"dog", pencils:"pencil", children:"child" }[D.bn];
    add("num", `${cap(wN(n))} ${D.sn}`, "Use the words, not the letters.", { ask:askT(`When there are ${n} ${D.sn}, how many ${D.bn} are there?`, D.add ? [[vs(bg), Yes(nw(`${n} + ${k} = ${bg}`) + "."), bg], [vs(n * k), `That is ${k} times as many. The words say ${k} more.`, n * k], [vs(k), `There are ${k} <b>more</b> ${D.bn} than ${D.sn}.`, k]] : [[vs(bg), Yes(nw(`${n} × ${k} = ${bg}`) + "."), bg], [vs(n + k), `That adds ${k}. Every one of the ${n} ${D.sn} has ${k}.`, n + k], [vs(k), `That is for 1 ${one}.`, k]]), st0:G1(), stV:z => S.votes.num === "t0" || z === "t0" ? G1({ n }) : G1(), w:[LINE(`${n} ${D.sn}, ${bg} ${D.bn}`, { gate:"num" })] });
    add("let", "Two letters", `One for the ${D.bn} and one for the ${D.sn}.`, { ask:askD(`We will use ${LX(B)} and ${LX(S1)}. What should ${LX(B)} stand for?`, [[`The number of ${D.bn}`, Yes(`and ${LX(S1)} is the number of ${D.sn}.`)], [`A ${bone}`, "A letter stands for a number here, not for a person or a thing."], [`${k} ${D.bn}`, `The number of ${D.bn} changes. It isn’t always ${k}.`]]), w:[LINE(`${LX(B)}: the number of ${D.bn}<br>${LX(S1)}: the number of ${D.sn}`, { gate:"let", tab:true })] });
    const pr = o => Q_E(o), wy = i => { const [l, r] = pr(R.O[i]); return `With ${n} ${D.sn} and ${bg} ${D.bn}, the left side is ${vs(valE(l, X))} and the right side is ${vs(valE(r, X))}.`; };
    add("sent", "Which sentence is true?", `Put in ${eqT_(S1, n)} and ${eqT_(B, bg)}.`, { ask:askT(`“${R.s}” Which one says that?`, R.O.map((o, i) => [EH(o), i ? wy(i) : Yes(`with ${eqH(S1, String(n))} and ${eqH(B, String(bg))}, both sides are ${bg}.`), i])), st0:BL(null, null, { sty:"card", eq:false, lock:true, cut:true }), stV:z => { const [l, r] = pr(R.O[valOf("sent", z)]); return BL(l, r, { sty:"card", x:X, jd:true }); }, w:[LINE(() => { const v = S.votes.sent; if(v == null) return ""; const [l, r] = pr(R.O[valOf("sent", v)]); return `${eqH(l, r)}${chkH(l, r, X)}`; }, { gate:"sent", tab:true, live:true })] });
    add("chk", "Every pair", `It has to work for any number of ${D.sn}.`, { dur:1500, say:`${cap(wN(n2))} ${D.sn} and ${vs(R.big(n2))} ${D.bn}: still true.<br>${EH(R.O[0])} works for every pair.`, st0:BL(...pr(R.O[0]), { sty:"card", x:X2, jd:true }) });
    if(set.what || set.tem) add("why", "Why is the other one tempting?", "Read it aloud with the word “number”.", { ask:askD(`Many people write ${EH(R.O[1])}. What does it really say?`, D.add ? [[`${k} more than the number of ${D.bn} is the number of ${D.sn}`, Yes(`that would mean there are more ${D.sn} than ${D.bn}.`)], [`There are ${k} more ${D.bn}`, `The + ${k} is next to ${B}, but it has to make up for the smaller side.`], [`${D.bn} plus ${k} ${D.sn}`.replace(/^./, c => c.toUpperCase()), "The letters are numbers, not people."]] : [[`${k} times the number of ${D.bn} is the number of ${D.sn}`, Yes(`that would mean there are more ${D.sn} than ${D.bn}.`)], [`${k} ${D.bn} go with 1 ${one}`, `It is in the same order as those words, but ${exH(`${k}${B}`)} means ${k} × the number of ${D.bn}.`], [`${k} ${D.bn} are the same as a ${one}`, "The letters are numbers, not people or things."]]) });
    add("live", "Explore", "Build your own sentence on the scales.", liveD());
  }
  const eqT_ = (c, v) => `${c} = ${v}`, valOf = (id, v) => { const a = ST[IDX[id]].ask; return a.val ? a.val[v] : null; };

  /* ---------------- tab 2 ---------------- */
  function stepsSort(add, q, R, set){
    const n = R.C.length, own = q.own, nth = ["First card", "Second card", "Third card"];
    R.C.forEach((c, i) => {
      const e = EH(c.c);
      add("pt" + i, n > 1 ? nth[i] : "Which is it?", "Drag the card to one side.", { put:c.k, si:i, hands:true, dur:800, st0:{ m:"put", si:i }, ask:{ q:`${e}<br>Expression or equation?`, ms:600, keep:true, ok:c.k, opts:[["ex", "Expression"], ["eq", "Equation"]], why:c.k === "eq" ? { eq:Yes(`it has an = sign, so it says that two amounts are the same.${c.L ? "" : " An equation doesn’t need a letter."}`), ex:"Look again. Does it say that two amounts are the same?" } : { ex:Yes(`there is no = sign. It is an amount, and it doesn’t say what that amount is the same as.`), eq:"Look again. What does it say the amount is the same as?" } } });
      add("pc" + i, c.k === "ex" ? "One tray" : "Two pans", c.k === "ex" ? "An expression is an amount." : "An equation compares two amounts.", { dur:c.xs ? 700 + c.xs.length * 750 : 1000, lin:c.xs ? .12 : 0, st0:c.k === "ex" ? DI(c.l, { cut:true, xs:c.xs, x:c.xs ? c.xs[c.xs.length - 1] : null }) : BL(c.l, c.r, { cut:true, xs:c.xs, x:c.xs ? c.xs[c.xs.length - 1] : null, jd:true }), say:pcSay(c), w:[LINE(`${e} <small class="tagW">${c.k === "ex" ? "expression" : "equation"}</small>`)] });
    });
    const ex = R.C.find(c => c.k === "ex" && c.L), eq = R.C.find(c => c.k === "eq");
    if(!own) add("tell", "How can you tell?", "Think about all the cards.", { st0:{ m:"put", si:n }, ask:askD("How can you tell an equation from an expression?", [["An equation says that two amounts are the same", Yes("that is what the = sign says. An expression is just an amount.")], ["An equation has a letter in it", R.C.some(c => c.k === "eq" && !c.L) ? `${EH(R.C.find(c => c.k === "eq" && !c.L).c)} is an equation, and it has no letter.` : ex ? `${exH(ex.c)} has a letter, and it is an expression.` : "Expressions can have letters too."], ["An equation is longer", `${eq ? `${EH("x = 4")} is short, and it is an equation.` : ""}`]]) });
    if(ex && set.what && !own) add("can", "What can you do with it?", `Look at ${plain0(EH(ex.c))} again.`, { st0:DI(ex.c), stV:() => DI(ex.c, { x:5 }), ask:askD(`Which of these can you do with ${exH(ex.c)}?`, [[`Work it out when ${ex.L} is 5`, Yes(`${wkH(ex.c, 5)}.`)], [`Solve it to find ${ex.L}`, `Solving means finding the number that makes an equation true. This doesn’t say that anything is the same.`], ["Check if it is true", "It has no = sign, so there is nothing to be true or not true."]]) });
    if(set.tem && ex && !own) add("bad", "What went wrong?", "What was the question?", { ask:askD(`A student is asked to write ${exH("3x + 2x")} in a shorter way. They write ${eqH("5x", "0")}, so ${eqH("x", "0")}. What went wrong?`, [["They added “= 0” to an expression", Yes(`nobody said it was the same as 0. The answer is just ${exH("5x")}.`)], [`${plain0(exH("3x + 2x"))} isn’t 5x`, "It is. 3 lots and 2 lots make 5 lots."], ["x can’t be 0", "x can be any number here. That is the point."]]) });
    add("live", "Explore", "One tray, or two pans?", liveD());
  }
  function pcSay(c){
    if(c.k === "ex") return c.L ? `It is worth ${listAnd(c.xs.map(x => vs(valE(c.l, x), 4)))} when ${LX(c.L)} is ${listAnd(c.xs.map(x => vs(x, 4)))}.<br>It is an amount. There is nothing here to be true or not true.` : `It is worth ${vs(valE(c.l, 0), 4)}. It is an amount, and it doesn’t say that anything is the same.`;
    if(!c.L) return c.ok ? "It says that two amounts are the same, and they are. It is true." : "It says that two amounts are the same. They aren’t, so it is <b>not true</b>. It is still an equation.";
    if(c.v === "all") return "It says that two amounts are the same. It was true for every number that was tried."; if(c.v === "none") return "It says that two amounts are the same. It wasn’t true for any number that was tried.";
    if(!isInt(r6(c.v * 100))) return `It says that two amounts are the same.<br>That isn’t true for ${vs(c.xs[0])} or for ${vs(c.xs[1])}. The number that makes it true is between them.`;
    return c.xs.length > 1 ? `It says that two amounts are the same.<br>That is true when ${eqH(c.L, String(vs(c.v, 4)))}, and not true for ${listAnd(c.xs.slice(0, -1).map(x => vs(x, 4))).replace(" and ", " or ")}.` : `It says that two amounts are the same. That is true when ${eqH(c.L, String(vs(c.v, 4)))}.`;
  }
  const whn = (h, l, x) => LINE_(h, `when ${eqH(l, valS(x))}`), LINE_ = (h, t) => `${h} <small class="tagW">${t}</small>`;
  function stepsTurn(add, q, R, set){
    const { a, b, v, n } = q, e = R.e, T = R.T, E = exH(e);
    add("one", "One tray", "The bags are closed.", { dur:900, say:`This is ${E}. You can’t say how much it is until you know what is in the bags.`, st0:DI(e), w:[LINE(E)] });
    add("ask1", "Work it out", `Put ${n} in every bag.`, { ask:askD(`What is ${E} worth when ${eqH("x", String(n))}?`, [[vs(valE(e, n)), Yes(`${wkH(e, n)}.`)], [vs(+`${a}${n}` + b), `${exH(a + "x")} means ${a} × x, not the digits ${a} and ${n}.`], [vs(a + n + b), `That adds ${a} and ${n}. ${exH(a + "x")} means ${a} × x.`], [vs(a * (n + b)), `That adds ${b} to every bag.`]]), stV:() => DI(e, { x:n }), w:[LINE(whn(wkH(e, n), "x", n), { gate:"ask1" })] });
    add("slv", "Can you solve it?", "Think about what solving is for.", { ask:askD(`A worksheet says, “Solve ${E}.” Can you?`, [["No. It doesn’t say what it has to be worth", Yes("any number could be in the bags.")], [`Yes, ${eqH("x", String(n))}`, `${n} was only a number to try. The bags could hold anything.`], [`Yes. It is ${exH(`${a + b}x`)}`, `${a} bags and ${b} more aren’t ${a + b} bags.`]]) , st0:DI(e) });
    add("say2", "Now you are told more", `It is worth ${T}.`, { ask:askD(`${E} is worth <b>${T}</b>. How do you write that?`, [[EH(`${e} = ${T}`), Yes("now it says that two amounts are the same. The expression has become an equation.")], [exH(`${e} + ${T}`), `That puts ${T} more on the tray.`], [exH(`${T}x`), `That is ${T} bags.`]]), stV:() => BL(e, T, { cut:true }), w:[LINE(eqH(e, T), { gate:"say2" })] });
    add("ans", "Now you can find x", "Put a number in and see what the scales do.", { ask:askT(`Which number makes ${eqH(e, T)} true?`, [[vs(v), Yes(cmpW(e, T, v)), v], [vs(v + 1), cmpW(e, T, v + 1), v + 1], v > 2 ? [vs(v - 1), cmpW(e, T, v - 1), v - 1] : [vs(v + 2), cmpW(e, T, v + 2), v + 2]]), st0:BL(e, T), stV:z => BL(e, T, { x:valOf("ans", z) }), w:[CHK("ans", e, T)] });
    if(set.what) add("dif", "What did = add?", `Compare ${plain0(E)} with ${plain0(eqH(e, T))}.`, { ask:askD("What is different, now that there is an = sign?", [["It can be true or not true", Yes(`it is true when ${eqH("x", String(v))}, and not true for other numbers.`)], ["It has an answer after it", `${T} isn’t the answer. x is what you want to know, and it is ${v}.`], ["x has become a different thing", "x is still the number in each bag. Now there is a reason for it to be " + v + "."]]) });
    add("live", "Explore", "One tray, or two pans?", liveD());
  }
  function stepsTwins(add, q, R, set){
    const { a, b } = q, { e1, e2, e3 } = R, n = a + b, W = o => Object.assign({ sty:"weights" }, o);
    add("two", "Try x = 1", `Is ${plain0(exH(e1))} the same as ${plain0(exH(e2))}?`, { ask:askD(`Mia puts 1 in every bag. ${wkH(e1, 1)}, and ${wkH(e2, 1)}. What does that show?`, [["They match when x is 1, and that is all", Yes("one number can’t show that they always match. Try another one.")], ["They always match", "You have only tried one number. What if there is a 2 in every bag?"], ["x has to be 1", "Nothing says that the two have to match."]]), st0:BL(e1, e2, W({ lock:true, eq:false })), stV:() => BL(e1, e2, W({ x:1, eq:false })), w:[LINE(whn(`${n} and ${n}`, "x", 1), { gate:"two" })] });
    add("t2", "Try x = 2", "What will the scales do?", { ask:sideAsk(`Now put 2 in every bag. What will the scales do?`, e1, e2, 2), stV:() => BL(e1, e2, W({ x:2, eq:false })), w:[LINE(whn(`${valE(e1, 2)} and ${valE(e2, 2)}`, "x", 2), { gate:"t2" })] });
    add("so", "So are they the same?", "One number that doesn’t match is enough.", { ask:askD(`Is ${exH(e1)} always the same as ${exH(e2)}?`, [[`No. The ${b} doesn’t change when x does`, Yes(`${b} blocks aren’t ${b} bags. They only match when each bag holds 1.`)], ["Yes. They matched the first time", "They didn’t match the second time. Once is enough to say no."], ["You can’t tell without x", "You can. They didn’t match when x was 2, so they aren’t always the same."]]) });
    add("every", "What about this one?", "Drag x to any number you like.", { hands:true, dr:{ a:0, b:10, st:1, v0:2 }, ask:askD(`Is ${exH(e3)} always the same as ${exH(e2)}?`, [["Yes, for every number", Yes(`${a} bags and ${b} bags are ${n} bags, whatever is in them.`)], ["Only for some numbers", "Drag x along the line. Do the scales ever tip?"], ["No, one has a + in it", "It looks different, but look at the pans. How many bags are on each?"]]), st0:() => BL(e3, e2, W({ x:2, cut:true, eq:false, nl:{ a:0, b:10, st:1 } })), w:[LINE(eqH(e3, e2), { gate:"every" })] });
    add("both", "Two equations", "Both of them have an = sign.", { st0:BL(e3, e2, W({ x:2, jd:true })), ask:askD(`${eqH(e1, e2)} and ${eqH(e3, e2)} are both equations. What is different?`, [["One is true for one number, the other for every number", Yes(`${eqH(e1, e2)} is true only when ${eqH("x", "1")}. ${eqH(e3, e2)} is always true.`)], ["Only one of them is really an equation", "Both have an = sign, so both say that two amounts are the same."], ["They say the same thing", "Try 2 in both of them."]]), w:[LINE(`${eqH(e1, e2)} <small class="tagW">when ${eqH("x", "1")}</small>`, { gate:"both" }), LINE(`${eqH(e3, e2)} <small class="tagW">always</small>`, { gate:"both" })] });
    if(set.tem) add("bad", "Is this a test?", "Mia tried 1 first.", { ask:askD("Which numbers are <b>not</b> much good for a test like this?", [["0 and 1", Yes("lots of different expressions match at 0 or at 1. Use a number such as 5 or 10.")], ["5 and 10", "Those are good ones. Different expressions hardly ever match there."], ["Numbers with a decimal point", "They are harder to work out, but they test it well."]]) });
    add("live", "Explore", "One tray, or two pans?", liveD());
  }

  /* ---------------- tab 3 ---------------- */
  /* what will the scales do? The answer comes from the numbers */
  function sideAsk(q1, l, r, x){ const d = Math.sign(r6(valE(l, x) - valE(r, x))), w = cmpW(l, r, x), O = { 1:["The left side goes down", `Work out both sides. ${w}`], "-1":["The right side goes down", `Work out both sides. ${w}`], 0:["They stay level", `Work out both sides. ${w}`] }; return Object.assign(askD(q1, [[O[d][0], Yes(low2(w))]].concat([1, -1, 0].filter(z => z !== d).map(z => O[z]))), { ms:1300 }); }
  const low2 = w => /^Left:/.test(w) ? "<br>" + w : w;
  /* drag x until the scales are level. Every number on the line has its own answer */
  function handAsk(l, r, v, D, c){
    const why = {}, L = c || "x"; for(let i = 0; i <= Math.round((D.b - D.a) / D.st); i++){ const x = r6(D.a + i * D.st), a = valE(l, x), b = valE(r, x), p = linE(l), q = linE(r), up = (p[0] - q[0] > 0) === (a < b); why["v" + x] = near0(x, v) ? Yes(`${isNum(l) || isNum(r) ? cmpW(l, r, x) : `both sides are ${vs(a, 4)}.`} ${eqH(L, vs(v, 4))} makes it true.`) : `${isNum(l) || isNum(r) ? cmpW(l, r, x) : `Left ${vs(a, 4)}, right ${vs(b, 4)}.`} Try a ${up ? "bigger" : "smaller"} number.`; }
    return { q:`Drag ${LX(L)} until the scales are level.`, keep:true, ms:600, ok:"v" + v, opts:[["v" + v, "Do it for me"]], why };
  }
  const triedN = id => S.tried && S.tried.key === qKey && S.tried[id] || [], lineD = (R, v) => Object.assign(v < 0 ? { a:Math.min(-8, Math.floor(v) - 2), b:Math.min(4, Math.floor(v) + 14) } : v > 9 ? { a:Math.floor(v) - 8, b:Math.floor(v) + 4 } : { a:0, b:Math.max(8, Math.ceil(v) + 3) }, { st:isInt(v) ? 1 : .5 });
  function handStep(add, q, R, x0, set){
    const { l, r, v } = R, D = Object.assign(lineD(R, v), { v0:x0 }), B = x => BL(l, r, { x, nl:{ a:D.a, b:D.b, st:D.st, tr:triedN("hand") } });
    add("hand", "Make it level", D.st < 1 ? "The marks go up in halves." : "Drag x along the line.", { hands:true, dr:D, dur:900, ask:handAsk(l, r, v, D), st0:() => B(x0), stV:z => B(+z.slice(1)), w:[LINE(() => { const z = S.votes.hand; return z == null ? "" : chkH(l, r, +z.slice(1)); }, { gate:"hand", tab:true, live:true })] });
    add("chk", "The solution", "The number that makes the equation true.", { dur:800, say:`${eqH("x", vs(v, 4))} makes both sides ${vs(valE(l, v), 4)}. It is the <b>solution</b> of ${eqH(l, r)}.`, st0:() => BL(l, r, { x:v }), w:[LINE(`Solution: ${eqH("x", vs(v, 4))}`, { ans:true })] });
  }
  const lockSay = "The equation says that both sides are the same. The beam is locked until there is a number in the bags.", lock1 = R => linE(R.l)[0] === 1 && linE(R.r)[0] === 0 ? lockSay.replace("bags", "bag") : lockSay, bagT = R => linE(R.l)[0] === 1 && linE(R.r)[0] === 0 ? "The bag holds a number, x." : "Every bag holds the same number, x.", lockCd = "The equation says that both sides are the same. The beam is locked until there is a number to test.";
  const cardy = (q, R) => styS(BL(R.l, R.r)) === "card";
  const nextAsk = (l, r, x, v) => { const p = linE(l), q = linE(r), up = v > x, a = valE(l, x), b = valE(r, x), D = Math.abs(p[0] - q[0]), two = q[0] !== 0 && p[0] !== 0, w = two ? `Every extra 1 for x adds ${vs(p[0], 3)} on the left and ${vs(q[0], 3)} on the right.` : `The left side has to be ${a < b ? "more" : "less"}.`; return askD(`${eqH("x", vs(x, 4))} isn’t the answer. What would you try next?`, [[`A ${up ? "bigger" : "smaller"} number`, Yes(two ? `${low1(w)} ${up ? "So a bigger number closes the gap." : "So a smaller number closes the gap."}` : `${low1(w)}`)], [`A ${up ? "smaller" : "bigger"} number`, two ? `${w} That would make the gap wider.` : `${w} That would make it ${a < b ? "even less" : "even more"}.`], ["It doesn’t matter", "The scales tell you which way to go."]]); };
  function onlyQ(add, set, R){ if(!set.what) return; const { l, r, v } = R, p = linE(l); add("only", "Is that the only one?", "Think about what happens on either side of it.", { ask:askD(`Could another number make ${eqH(l, r)} true as well?`, [["No. Bigger is too much, and smaller is not enough", Yes(`the left side changes every time x changes, so it is ${vs(valE(l, v), 4)} only once.`)], ["Yes, if you try enough numbers", "Every other number makes the left side bigger or smaller than it has to be."], ["Yes, a number with a decimal", `Try ${vs(v + .5, 4)}: ${cmpW(l, r, v + .5)}`]]) }); }
  function badX(add, set, R){ const a = linE(R.l)[0], v = R.v; if(set.tem && a > 1 && isInt(a) && v >= 1 && v < 10 && isInt(v)) add("bad", "What went wrong?", `What does ${a}x mean?`, { ask:askD(`A student puts ${v} in place of x and writes ${exH(`${a}x`)} as ${a}${v}. What went wrong?`, [[`${a}x means ${a} × x`, Yes(`it is ${nw(`${a} × ${v} = ${a * v}`)}, not ${a}${v}.`)], [`${a}x means ${a} + x`, `Then it would be ${a + v}. But the × sign is what is left out, not a +.`], [`x can’t be ${v}`, "x can be any number."]]) }); }
  function stepsTip(add, q, R, set){
    const { l, r, v } = R, t = q.t, bg = !cardy(q, R);
    add("pans", "What it says", bg ? bagT(R) : "x is the same number wherever you see it.", { dur:900, say:bg ? lock1(R) : lockCd, st0:BL(l, r, { lock:true }), w:[LINE(eqH(l, r))] });
    add("t1", `Test x = ${vs(t, 4)}`, "Work out both sides before you look.", { ask:sideAsk(bg ? `Put ${vs(t, 4)} in ${linE(l)[0] === 1 ? "the bag" : "every bag"}. What will the scales do?` : `Put ${vs(t, 4)} in place of x. What will the scales do?`, l, r, t), stV:() => BL(l, r, { x:t }), w:[LINE(chkH(l, r, t), { gate:"t1", tab:true })] });
    if(t === v) add("chk", "The solution", "The number that makes the equation true.", { dur:700, say:`${eqH(R.c || "x", vs(v, 4))} makes both sides ${vs(valE(l, v), 4)}, so it is the <b>solution</b>.`, w:[LINE(`Solution: ${eqH(R.c || "x", vs(v, 4))}`, { ans:true })] }); else { add("nxt", "What next?", "Use what the scales did.", { ask:nextAsk(l, r, t, v) }); handStep(add, q, R, t, set); }
    if(isNum(r)) onlyQ(add, set, R); badX(add, set, R);
    add("live", "Explore", "Test any number.", liveD());
  }
  function stepsSaid(add, q, R, set){
    const { l, r, v } = R, t = q.t, p = linE(l), a = p[0], b = p[1], who = q.who, tot = valE(l, t), ok = t === v;
    add("pans", "What it says", "Every bag holds the same number, x.", { dur:900, say:lockSay, st0:BL(l, r, { lock:true }), w:[LINE(eqH(l, r))] });
    add("sub", `${who} says x = ${t}`, "Start with the bags.", { ask:askD(`${who} says that ${eqH("x", String(t))}. What is ${exH(`${a}x`)} when x is ${t}?`, [[vs(a * t), Yes(`${nw(`${a} × ${t} = ${a * t}`)}.`)], [`${a}${t}`, `That puts the digits side by side. ${exH(`${a}x`)} means ${a} × x.`], [vs(a + t), `That adds them. ${exH(`${a}x`)} means ${a} × x.`]]) });
    add("left", "The whole left side", "Then the rest of it.", { ask:askD(`So what is ${exH(l)} worth?`, [[vs(tot), Yes(`${wkH(l, t)}.`)], [vs(a * (t + b)), `That adds ${b} to every bag. The ${b} is there only once.`], [vs(a * t), `That is only the bags. There is ${b} more.`]]), stV:() => BL(l, r, { x:t }), w:[LINE(chkH(l, r, t), { gate:"left", tab:true })] });
    add("is", `Is ${who} right?`, "Compare the two sides.", { ask:askD(`Is ${eqH("x", String(t))} a solution of ${eqH(l, r)}?`, ok ? [[`Yes. Both sides are ${r}`, Yes("putting the number in is all it takes to check.")], ["You can’t say until you solve it", `You can. Put ${t} in, and both sides are ${r}.`], [`No. x should be ${r}`, `${r} is the total. x is what is in each bag.`]] : [[`No. ${vs(tot)} isn’t ${r}`, Yes(`the equation says that the left side has to be ${r}.`)], [`Yes. ${plain0(wkH(l, t))} is right`, `That sum is right. But the equation says that the left side is ${r}, not ${vs(tot)}.`], [`Yes. ${vs(tot)} is the answer`, `${vs(tot)} is the left side when x is ${t}. It has to match the right side.`]]) });
    if(ok) add("chk", "The solution", "The number that makes the equation true.", { dur:700, say:`${eqH("x", vs(v))} makes both sides ${r}, so it is the <b>solution</b>.`, w:[LINE(`Solution: ${eqH("x", vs(v))}`, { ans:true })] }); else handStep(add, q, R, t, set);
    onlyQ(add, set, R); badX(add, set, R);
    add("live", "Explore", "Test any number.", liveD());
  }
  function stepsBoth(add, q, R, set){
    const { l, r, v } = R, t = q.t;
    add("pans", "What it says", "Every bag holds the same number, x.", { dur:900, say:lockSay, st0:BL(l, r, { lock:true }), w:[LINE(eqH(l, r))] });
    add("put", `Test x = ${t}`, "x is on both sides.", { ask:askD(`You want to test ${eqH("x", String(t))}. Where does the ${t} go?`, [["In place of every x, on both sides", Yes("x is the same number everywhere in one equation.")], ["In place of the x on the left only", "Then the right side still has an x, and you can’t compare the two."], ["On one side, with a different number on the other", "x can’t be two numbers at once."]]) });
    add("t1", "What will they do?", "Work out both sides before you look.", { ask:sideAsk(`Put ${t} in every bag. What will the scales do?`, l, r, t), stV:() => BL(l, r, { x:t }), w:[LINE(chkH(l, r, t), { gate:"t1", tab:true })] });
    add("nxt", "What next?", "Use what the scales did.", { ask:nextAsk(l, r, t, v) });
    handStep(add, q, R, t, set); badX(add, set, R);
    add("live", "Explore", "Test any number.", liveD());
  }
  function stepsHalf(add, q, R, set){
    const { l, r, v } = R, f = Math.floor(v), g = f + 1, bg = !cardy(q, R);
    add("pans", "What it says", bg ? bagT(R) : "x is the same number wherever you see it.", { dur:900, say:bg ? lock1(R) : lockCd, st0:BL(l, r, { lock:true }), w:[LINE(eqH(l, r))] });
    add("t1", `Test x = ${f}`, "Work out both sides before you look.", { ask:sideAsk(`Try ${eqH("x", String(f))}. What will the scales do?`, l, r, f), stV:() => BL(l, r, { x:f }), w:[LINE(whn(wkH(l, f), "x", f), { gate:"t1" })] });
    add("t2", `Test x = ${g}`, "Work out both sides before you look.", { ask:sideAsk(`Now try ${eqH("x", String(g))}. What will the scales do?`, l, r, g), stV:() => BL(l, r, { x:g }), w:[LINE(whn(wkH(l, g), "x", g), { gate:"t2" })] });
    add("bet", "What does that tell you?", `The left side has to be ${r}.`, { ask:askD(`${f} is too small, and ${g} is too big. What does that tell you?`, [[`x is between ${f} and ${g}`, Yes("x can be any number, not only a whole number.")], ["There is no answer", `Only if x has to be a whole number, and nobody said that.`], ["There is a mistake", "Both tests are right. Look between them."]]) });
    handStep(add, q, R, f, set); badX(add, set, R);
    add("live", "Explore", "Test any number.", liveD());
  }
  function manyW(q, R){
    const { l, r, p, q:z } = R, d = Math.abs(p[1] - z[1]);
    if(q.w === "all") return q.why === 1 ? `Both sides are ${vs(p[0])} lots of x` : q.why === 2 ? `Both sides are two x and ${p[1]}` : `${plain0(exH(l))} is ${plain0(exH(r))}, written another way`;
    if(q.w === "none") return q.why === 1 ? `${plain0(exH(l))} is ${p[0]}x + ${p[1]}, which is always ${d} more` : `The left side is always ${d} more than the right`;
    if(q.w === "zero") return `${p[0]} lots and ${z[0]} lots of a number are different, unless it is 0`;
    return p[0] === 1 ? `Adding ${p[1]} gives only ${z[1]}, so x is less than 0` : `${p[0]}x has to be ${vs(z[1] - p[1])}, so x is less than 0`;
  }
  function stepsMany(add, q, R, set){
    const { l, r } = R, w = q.w, D = w === "neg" ? { a:-8, b:4, st:1, v0:4 } : { a:0, b:10, st:1, v0:5 }, x2 = D.v0, cnt = w === "all" ? "e" : w === "none" ? "n" : "o", B = x => BL(l, r, { x, nl:{ a:D.a, b:D.b, st:1, tr:triedN("how") } });
    add("pans", "What it says", "x is the same number wherever you see it.", { dur:900, say:lockCd, st0:BL(l, r, { lock:true }), w:[LINE(eqH(l, r))] });
    add("t1", "Test x = 1", "Work out both sides before you look.", { ask:sideAsk(`Try ${eqH("x", "1")}. What will the scales do?`, l, r, 1), stV:() => BL(l, r, { x:1 }), w:[LINE(whn(`${vs(valE(l, 1))} and ${vs(valE(r, 1))}`, "x", 1), { gate:"t1" })] });
    add("t2", `Test x = ${x2}`, "Work out both sides before you look.", { ask:sideAsk(`Now try ${eqH("x", String(x2))}. What will the scales do?`, l, r, x2), stV:() => BL(l, r, { x:x2 }), w:[LINE(whn(`${vs(valE(l, x2))} and ${vs(valE(r, x2))}`, "x", x2), { gate:"t2" })] });
    const dn = { n:["None of them", "Drag x along the line. Are the scales level anywhere?"], o:["One of them", w === "all" ? "Drag x along the line. The scales are level more than once." : "Drag x along the line. Are the scales level anywhere?"], e:["Every number", "Drag x along the line. Do the scales stay level?"] };
    const yes = w === "all" ? "the scales stay level wherever you drag x." : w === "none" ? "the scales never get level." : `${eqH("x", vs(R.v))} makes both sides ${vs(valE(l, R.v))}. No other number does.`;
    add("how", "How many work?", "Drag x along the line first.", { hands:true, dr:D, dur:900, ask:Object.assign(askD(`How many numbers make ${eqH(l, r)} true?`, [[dn[cnt][0], Yes(yes)]].concat(["n", "o", "e"].filter(k => k !== cnt).map(k => dn[k]))), {}), st0:() => B(x2), stV:() => w === "zero" || w === "neg" ? B(R.v) : B(x2) });
    add("why", "Why?", "Look at what is on each side.", { ask:askD("How could you have known without testing?", [[manyW(q, R), Yes(w === "all" ? "so the two sides always match." : w === "none" ? "so they can never match." : w === "zero" ? "0 lots of anything is 0." : `${wkH(l, R.v)}.`)], ["x can be any number", "x can be any number in every equation. Look at the two sides."], w === "all" || w === "none" ? ["x is on both sides", `${eqH("5x", "3x + 8")} has x on both sides too, and just one number works.`] : ["There is always one answer", `Not always. ${eqH("x + 5", "x + 2")} has none, and ${eqH("x + x", "2x")} is true for every number.`]]), w:[LINE(w === "all" ? "True for every number" : w === "none" ? "Not true for any number" : `Solution: ${eqH("x", vs(R.v))}`, { ans:true, gate:"why" })], st0:() => BL(l, r, { x:w === "zero" || w === "neg" ? R.v : x2 }) });
    if(set.tem && w === "none") add("bad", "What went wrong?", "How many numbers did you test?", { ask:askD(`A student says, “${eqH(l, r)} isn’t an equation, because it has no answer.” Is that right?`, [["No. It says something, but it is never true", Yes("an equation can be true for one number, for every number, or for none.")], ["Yes. Equations have answers", "It has an = sign, so it says that two amounts are the same. It just isn’t true."], ["Yes. It is an expression", "An expression has no = sign."]]) });
    add("live", "Explore", "Test any number.", liveD());
  }

  /* ---------------- tab 4 ---------------- */
  /* the lines so far, the = signs under each other. L = [[line, move that made it, the step it waits for, bad]] */
  const lnG = (L, o) => `<div class="lnG">${L.map((z, i) => { const [a, b] = sdL(z[0]), c = z[3] ? " bd" : "", n = i === L.length - 1 ? " on" : "", h = o && o.cov && i < L.length - 1; return `${z[1] ? `<div class="cL"><span class="pl">${z[1]}</span></div><div></div><div class="cR"><span class="pl">${z[2] || z[1]}</span></div>` : ""}<div class="cL${n}${c}">${h ? "…" : exH0(a)}</div><div class="cE${n}${c}">=</div><div class="cR${n}${c}">${h ? "…" : exH0(b)}</div>`; }).join("")}</div>`;
  const lnW = (R, M, G_) => ({ tab:true, live:true, h:() => lnG(R.L.filter((_, i) => i === 0 || (G_[i - 1] === "" || okd(G_[i - 1]) || S.step > IDX[G_[i - 1]])).map((L, i) => [L, i ? mvH(M[i - 1]) : ""])) });
  const LB = (L, o) => { const [l, r] = sdL(L); return BL(l, r, Object.assign({ sty:S.q.l === "sweet" ? "blocks" : "weights" }, o || {})); };
  const mvS = m => m[0] === "+" ? `Add ${m[1]} to both sides` : `Multiply both sides by ${m[1]}`;
  const doW = m => m[0] === "+" ? `Put ${m[1]} more on both pans` : m[0] === "*" ? (m[1] === 2 ? "Double both pans" : `Make both pans ${m[1]} times as much`) : m[0] === "x" ? "Put one more bag on both pans" : `Take ${m[1]} off both pans`;
  const stillQ = (q, R, w) => { const L = R.L[R.n], [l, r] = sdL(L), T = valE(r, q.s); return askD(`Now open the bags. Is ${eqH("x", String(q.s))} still right in ${lnH(L)}?`, [[`Yes. Both sides are ${T}`, Yes("every move did the same to both sides, so what was true is still true.")], ["No. The equation has changed", "It looks different, but each move did the same to both sides. Put the number in."], [`No. x is ${T} now`, `${T} is what each side is worth. The bags still hold ${q.s}.`]]); };
  const invL = M => M.slice().reverse().map(invM), seqH = M => M.map(mvT).join(", then ").replace(/x(?=,|$)/g, '<i class="lv xL">x</i>');
  function backQ(q, R, q1){ const I = invL(q.M), sw = q.M.map(invM), last = mvT(q.M[q.M.length - 1]), fw = q.M; return askD(q1, [[seqH(I), Yes(`the last move is undone first. That leaves ${eqH("x", String(q.s))}. Solving an equation is this: going back.`)], [seqH(sw), `The scales stay level, but the last move was ${mvH(q.M[q.M.length - 1])}. Undo that one first, or x doesn’t end up by itself.`], [seqH(fw.slice().reverse()), "Those are the same moves again. To go back, do the opposite of each one."]]); }
  function stepsGrow(add, q, R, set){
    const { s, M } = q, L = R.L, [m1, m2] = M, l1 = L[1], l2 = L[2], sw = q.l === "sweet";
    add("st", "Start here", "One bag, and what is in it.", { dur:900, say:`Start with the answer: ${eqH("x", String(s))}. The scales are level.`, st0:LB(L[0]), w:[lnW(R, M, ["m1", "m2"])] });
    const nm = m => m[0] === "+" ? "adding" : "multiplying";
    add("m1", mvS(m1), "The same move on both pans.", { ask:askD(`${doW(m1)}. What will the scales do?`, [["They stay level", Yes(`both sides ${m1[0] === "+" ? `got ${m1[1]} more` : m1[1] === 2 ? "are doubled" : `are ${m1[1]} times as much`}. Now it is ${lnH(l1)}.`)], ["The left side goes down", "The same thing happened to both sides. Why would one of them be more?"], ["The right side goes down", "The same thing happened to both sides. Why would one of them be more?"]]), stV:() => LB(l1, { how:m1[0] === "*" ? "copy" : "" }) });
    const w2 = m2[0] === "*" ? [[[l2[0], l1[1], 0, l2[3]], `That multiplies the bags, but not the ${l1[1]}. Everything on the pan has to be ${m2[1] === 2 ? "doubled" : `${m2[1]} times as much`}.`], [[l2[0], l2[1], 0, l1[3]], "That changes the left side only."]] : [[[l1[0] + m2[1], 0, 0, l2[3]], `The ${m2[1]} isn’t ${m2[1]} more bags.`], [[l2[0], l2[1], 0, l1[3]], "That changes the left side only."]];
    add("m2", mvS(m2), "The same move on both pans.", { ask:askD(`${doW(m2)}. Which equation is that?`, [[lnH(l2), Yes("the scales stay level.")]].concat(w2.map(z => [lnH(z[0]), z[1]]))), stV:() => LB(l2, { how:m2[0] === "*" ? "copy" : "" }) });
    add("still", "Open the bags", "Test the last line.", { ask:stillQ(q, R), stV:() => LB(l2, { x:s }), w:[LINE(chkH(...sdL(l2), s), { gate:"still", tab:true })] });
    if(set.what){ const o1 = [l2[0], l2[1] + 1, 0, l2[3]]; add("one", "One side only", "What if you forget the other side?", { ask:askD(`Put 1 more on the left pan only: ${lnH(o1)}. Is ${eqH("x", String(s))} still the answer?`, [["No. The two sides don’t match now", Yes(`the left side is ${valE(sdL(o1)[0], s)} and the right side is ${o1[3]}. It is a different equation, with a different answer.`)], ["Yes. x hasn’t changed", `The bags still hold ${s}, but now that makes the left side ${valE(sdL(o1)[0], s)}.`], ["Yes. 1 is too small to matter", "Even 1 tips the scales."]]), st0:LB(l2, { x:s }), stV:() => LB(o1, { x:s }) }); }
    add("back", "Go back", "Which move do you undo first?", { ask:backQ(q, R, `Which moves take ${lnH(l2)} back to ${eqH("x", String(s))}?`), st0:LB(l2, { x:s }), stV:v => v === ST[IDX.back].ask.ok ? LB(L[0]) : LB(l2, { x:s }), w:[LINE(`Back again: ${nw(seqH(invL(M)))}`, { gate:"back" })] });
    if(set.tem) add("bad", "What went wrong?", "Read each = as “is the same amount as”.", { ask:askD(`A student writes it all on one line: ${nw(`${exH0(sdL(l1)[0])} = ${l1[3]} ${m2[0] === "*" ? "×" : "+"} ${m2[1]} = ${l2[3]}`)}. What does that say?`, [[`${plain0(exH(sdL(l1)[0]))} is the same as ${l2[3]}`, Yes(`and that isn’t true. It is the same as ${l1[3]}. Start a new line for every move.`)], [`${l1[3]} ${m2[0] === "*" ? "×" : "+"} ${m2[1]} isn’t ${l2[3]}`, "It is. That part is right."], ["Nothing is wrong with it", `Then ${plain0(exH(sdL(l1)[0]))} would be the same as ${l2[3]}. It is the same as ${l1[3]}.`]]) });
    add("live", "Explore", "Make a hard one from an easy one.", liveD());
  }
  function stepsOops(add, q, R, set){
    const { L, M, j } = R, s = q.s, m = M[j - 1], p = L[j - 1], good = doMv(p, m), bad = L[j], who = q.who, tr = x => { const [l, r] = sdL(x); return near0(valE(l, s), valE(r, s)); }, T = x => { const [l, r] = sdL(x); return [valE(l, s), valE(r, s)]; };
    add("see", `${who}’s lines`, "The same to both sides, every time?", { dur:900, say:`${who} starts with ${eqH("x", String(s))} and tries to do the same to both sides. There is a mistake somewhere.`, st0:{ m:"lns", L, upto:L.length }, w:[{ tab:true, live:true, h:() => lnG(L.map((z, i) => [z, "", "", okd("which") && i === j])) }] });
    add("which", "Test every line", `Put ${s} in place of x.`, { ask:askT(`Which is the <b>first</b> line that isn’t true when ${eqH("x", String(s))}?`, [[lnH(bad), Yes(`${T(bad)[0]} on the left, and ${T(bad)[1]} on the right. Every line before it is true.`), j]].concat(L.map((_, i) => i).filter(i => i && i !== j).map(i => [lnH(L[i]), tr(L[i]) ? `That one is true: both sides are ${T(L[i])[0]}.` : `That one isn’t true, but it isn’t the first. It was made from a line that was already wrong.`, i]))), st0:{ m:"lns", L, upto:L.length }, stV:z => { const x = L[valOf("which", z)], [l, r] = sdL(x); return BL(l, r, { sty:"weights", x:s, cut:true }); }, w:[LINE(() => { const v = S.votes.which; return v == null ? "" : chkH(...sdL(L[valOf("which", v)]), s); }, { gate:"which", tab:true, live:true })] });
    const mv = mvT(m), W = q.e === "term" ? [[`The ${p[1]} wasn’t multiplied by ${m[1]}`, Yes(`every part of the left side has to be ${m[1]} times as much.`)], ["The x wasn’t multiplied", `It was: x became ${m[1]}x.`], ["The right side wasn’t multiplied", `It was: ${p[3]} became ${bad[3]}.`]] : q.e === "mult" ? [[`${mv} on the left, but + ${m[1]} on the right`, Yes(`the right side should be ${nw(`${p[3]} × ${m[1]} = ${good[3]}`)}.`)], [`+ ${m[1]} on both sides`, `The left side is ${plain0(exH(sdL(bad)[0]))}. That is × ${m[1]}.`], [`${mv} on both sides`, `Then the right side would be ${good[3]}.`]] : [[`${mv} on the left side only`, Yes(`the right side is still ${bad[3]}.`)], [`${mv} on the right side only`, `It is the left side that has changed.`], [`${mv} on both sides`, `Then the right side would be ${good[3]}.`]];
    add("what", "What went wrong?", `Compare it with the line above: ${plain0(lnH(p))}.`, { ask:askD(`How did ${who} get from ${lnH(p)} to ${lnH(bad)}?`, W) });
    const o3 = q.e === "term" ? [p[0], good[1], 0, good[3]] : [p[0], p[1], 0, good[3]];
    add("fix", "Put it right", "The same to every part of both sides.", { ask:askT(`What should the line be, after ${mvH(m)}?`, [[lnH(good), Yes(`both sides are ${T(good)[0]} when x is ${s}.`), 0], [lnH(o3), q.e === "term" ? "Now it is the x that has been missed." : "Now it is the left side that has been missed.", 1], [lnH(bad), `That is ${who}’s line. ${T(bad)[0]} isn’t ${T(bad)[1]}.`, 2]]), st0:() => LB(bad, { x:s }), stV:z => { const x = [good, o3, bad][valOf("fix", z)]; return LB(x, { x:s }); }, w:[{ tab:true, live:true, gate:"fix", h:() => lnG([[p, ""], [okd("fix") ? good : bad, mvH(m)]]) }] });
    if(set.what) add("so", "Why does testing work?", "Think about what each move does.", { ask:askD("Why does putting the number in find the mistake?", [["The same move on both sides can’t stop a true line being true", Yes("so where a line stops being true, something else happened.")], ["It tells you what the mistake was", "It tells you where. You still have to look at the move to see what."], [`Because x is always ${s}`, `x is ${s} here because that is where ${who} started.`]]) });
    add("live", "Explore", "Make a hard one from an easy one.", liveD());
  }
  function planO(q){ const { s, M } = q, fin = z => linesOf(s, z), T = fin(M)[2], [a, b] = M, alt = [[b, a], [["+", a[1]], ["*", b[1] === 0 ? 2 : Math.max(2, Math.abs(b[1]))]], [["*", a[1] + 1], b], [["*", Math.max(2, a[1])], ["-", b[1]]]].filter(z => z.every(m => m[1] !== 0) && lnE(fin(z)[2]) !== lnE(T)), o = []; alt.forEach(z => { if(o.length < 2 && !o.some(y => lnE(fin(y)[2]) === lnE(fin(z)[2])) && fin(z)[2].every(v => v >= 0)) o.push(z); }); return [M].concat(o); }
  function stepsPlan(add, q, R, set){
    const { s, M } = q, L = R.L, T = L[2], O = planO(q), fin = z => linesOf(s, z);
    add("st", "Start and finish", `From x = ${s} to something harder.`, { dur:900, say:`Start with ${eqH("x", String(s))}. Finish with ${lnH(T)}.`, st0:LB(L[0]), w:[LINE(`Start: ${eqH("x", String(s))}<br>Finish: ${lnH(T)}`, { tab:true })] });
    add("how", "Which moves?", "The order matters.", { ask:askT(`Which moves on both sides make ${lnH(T)}?`, O.map((z, i) => { const f = fin(z); return [seqH(z), i ? `That gives ${lnH(f[1])}, then ${lnH(f[2])}.` : Yes(`${lnH(f[1])}, then ${lnH(f[2])}.`), i]; })), stV:z => LB(fin(O[valOf("how", z)])[2]), w:[{ tab:true, live:true, gate:"how", h:() => { const v = S.votes.how; if(v == null) return ""; const z = O[valOf("how", v)], f = fin(z); return lnG(f.map((x, i) => [x, i ? mvH(z[i - 1]) : ""])); } }] });
    add("still", "Open the bags", "Test the last line.", { ask:stillQ(q, R), st0:() => LB(T), stV:() => LB(T, { x:s }), w:[LINE(chkH(...sdL(T), s), { gate:"still", tab:true })] });
    add("back", "Go back", "Someone else sees only the last line.", { ask:backQ(q, R, `A partner sees only ${lnH(T)}. Which moves get them to x?`), stV:v => v === ST[IDX.back].ask.ok ? LB(L[0]) : LB(T, { x:s }), w:[LINE(`Back again: ${nw(seqH(invL(M)))}`, { gate:"back" })] });
    if(set.what) add("hid", "How can they check?", "They can’t see where you started.", { st0:LB(T), ask:askD(`Your partner finds a number for x. How can they check it, without asking you?`, [[`Put it into ${lnH(T)}`, Yes("if both sides are the same, it is right.")], ["Do the moves again", "That might repeat the same mistake. Putting the number in is a different check."], ["They can’t. Only you know", "The equation tells them. Either the number makes it true, or it doesn’t."]]) });
    if(set.tem) add("bad", "What went wrong?", "Think about where the letter is.", { ask:askD(`A student says, “${lnH(T)} has a different answer from ${eqH("x", String(s))}, because it looks different.” Is that right?`, [["No. The same moves on both sides keep the same answer", Yes("the two equations are true for the same number. They are called equivalent equations.")], ["Yes. It is a new equation", `It is a new equation with the same answer. Put ${s} in.`], ["Yes. The numbers are bigger", `Both sides got bigger together. x is still ${s}.`]]) });
    add("live", "Explore", "Make a hard one from an easy one.", liveD());
  }

  /* =====================================================================
     THE PICTURE. Every step says what the scales look like when it arrives, and after each choice
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), rstS = z => z.cut || z.xs || z.how ? Object.assign({}, z, { cut:false, xs:null, how:"" }) : z, finS = k => rstS(k <= 0 ? cardSt() : ST[k].dr && ST[k].id === "hand" ? Object.assign({}, preS(k), { x:S.R.v }) : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k));   // a picture that has arrived keeps still
  /* the number on the line, on a step where the class drags it */
  const hxOf = k => { const id = ST[k].id, h = S.hx && S.hx.key === qKey ? S.hx[id] : null; return k === S.step && S.drag && S.drag.x != null ? S.drag.x : k === S.step && mvOn() && S.mv.hx ? lerp(S.mv.from, S.mv.to, ease(S.mv.t)) : h != null ? h : ST[k].dr.v0; };
  const disS = k => k <= 0 ? cardSt() : ST[k].put ? { m:"put", si:ST[k].si, v:S.votes[ST[k].id] } : ST[k].dr ? Object.assign({}, preS(k), { x:hxOf(k) }) : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const mvOn = () => !!(S.mv && S.run && S.run.mv);
  const M1 = { bal:balS, dia:diaS, put:putS, lns:lnsS, grp:grpS };
  function drawS(sp, b, A, B, t, o){
    if(A.m !== B.m){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, Object.assign({}, o, { o:t < 1 ? seg(t, .35, .9) : 1 })); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  /* the numbers go through the bags one at a time */
  function runS(sp, b, A, B, t){
    const X = B.xs, a0 = X.length > 1 ? .2 : .6, W = x => Object.assign({}, B, { x, xs:null }); if(t < a0){ drawS(sp, b, A, W(X[0]), t / a0); return; }
    const p = seg(t, a0, .97) * (X.length - 1), i = Math.min(X.length - 2, Math.floor(p)), N = Object.assign(W(X[Math.max(0, i + 1)] == null ? X[0] : X[Math.max(0, i + 1)]), { cut:false }); if(X.length < 2 || t >= 1){ drawS(sp, b, W(X[X.length - 1]), W(X[X.length - 1]), 1); return; }
    drawS(sp, b, W(X[i]), N, seg(p - i, .4, 1));
  }
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); G.hd = null; if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));   // a phone held sideways: the scales and the line fit on the screen together
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ liveS(sp, b, L); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ if(B.xs) runS(sp, b, A, B, G.e); else drawS(sp, b, A, isS(k, "live") ? liveSt(firstLive()) : B, G.e); return sp; }
    const at = k === S.step; if(s.put){ putS(sp, b, null, B, 1, { act:at }); return sp; }
    if(s.dr){ const C = disS(k), dg = at && (S.drag || mvOn() && S.mv.hx); if(C.x != null && dg && !S.drag) C.x = r6(Math.round(C.x / s.dr.st) * s.dr.st); drawS(sp, b, C, C, 1, { hand:at, live:at }); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.from != null ? askOf(s, RV.from) || B : B, C, t); else drawS(sp, b, C, C, 1); return sp;
  }
  const hd = (sp, key, x, y, c) => { G.hd = Object.assign(G.hd || {}, { [key]:[x, y] }); sp.push(hdlS("hd" + key, [x, y], c || COL.times, G.u * .62)); };

  /* ---------------- tab 2: two places, and the cards that have been put there ---------------- */
  const cdK = c => { const p = String(c).split("="); return p.length > 1 ? exK(p[0].trim()).concat([["t", " = "]], exK(p[1].trim())) : exK(c); };
  function cardS(sp, key, x, y, K, o){
    const u = G.u, fs = o.fs || u * 1.35, w = rowW(K, fs) + u * (o.grip ? 1.9 : 1.2), h = fs * (K.some(z => z[0] === "f") ? 2.5 : 1.75), c = o.c || COL.step, op = o.o == null ? 1 : o.o; if(op < .01) return { w, h }; let s = "";
    if(o.lift) s += `<rect x="${f1(x - w / 2 + 2)}" y="${f1(y - h / 2 + 5)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .5)}" fill="#0f172a" opacity=".16"/>`; s += `<rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .5)}" fill="${o.f || "#fff"}" stroke="${c}" stroke-width="${o.lift || o.grip ? 2.8 : 2.2}"/>`;
    if(o.grip) for(let i = 0; i < 6; i++) s += `<circle cx="${f1(x - w / 2 + u * (.5 + .32 * (i % 2)))}" cy="${f1(y + (Math.floor(i / 2) - 1) * u * .34)}" r="${f1(Math.max(1.2, u * .085))}" fill="${c}"/>`;
    sp.push(rawS(key, s, { z:4, o:op })); rowE(sp, key + "t", x + (o.grip ? u * .36 : 0), y + fs * .34, K, fs, { o:op, halo:false, z:4 }); return { w, h };
  }
  function zoneS(sp, key, Z, side, o){
    const u = G.u, c = o.bad ? COL.unk : o.ok ? COL.ans : COL.times, W = Z.x1 - Z.x0, cx = (Z.x0 + Z.x1) / 2, hot = o.hot || o.bad || o.ok, op = o.o == null ? 1 : o.o; if(op < .01) return;
    sp.push(rawS(key, `<rect x="${f1(Z.x0)}" y="${f1(Z.y0)}" width="${f1(W)}" height="${f1(Z.y1 - Z.y0)}" rx="12" fill="${hot ? c : "#fff"}" fill-opacity="${hot ? .1 : 1}" stroke="${c}" stroke-width="${hot ? 3.4 : 2}"${hot ? "" : ` stroke-dasharray="7 5"`}/>`, { z:0, o:op }));
    const t = side ? "Equation" : "Expression", s = side ? "two amounts, the same" : "an amount", fs = Math.min(u * 1.25, (W - u) / txW(t, 1, "ui")), f2 = Math.min(u * .92, (W - u * .5) / txW(s, 1, "ui")); capS(sp, key + "t", cx, Z.y0 + u * 1.6, t, { fs, c:COL.ink, o:op }); capS(sp, key + "s", cx, Z.y0 + u * 2.75, s, { fs:f2, o:op });
    const y = Z.y0 + u * 4.5, tr = x => `M${f1(x - u * 1.5)} ${f1(y)}H${f1(x + u * 1.5)}M${f1(x)} ${f1(y)}V${f1(y + u * .7)}`; sp.push(rawS(key + "i", `<path d="${side ? `${tr(cx - u * 2.1)}${tr(cx + u * 2.1)}M${f1(cx - u * 2.1)} ${f1(y + u * .7)}H${f1(cx + u * 2.1)}M${f1(cx)} ${f1(y + u * .7)}V${f1(y + u * 1.5)}M${f1(cx - u * .9)} ${f1(y + u * 1.5)}H${f1(cx + u * .9)}` : `${tr(cx)}M${f1(cx - u * .9)} ${f1(y + u * 1.5)}V${f1(y + u * .7)}H${f1(cx + u * .9)}V${f1(y + u * 1.5)}Z`}" stroke="${SCC.beam}" stroke-width="${f1(Math.max(2, u * .16))}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`, { z:1, o:op }));
  }
  function putS(sp, b, A0, B, t, o){
    o = o || {}; const act = o.act && S.step === IDX["pt" + B.si], op = o.o == null ? 1 : o.o, C = S.R.C, u = G.u; if(innerHeight < 500 && !G.card) b = Object.assign({}, b, { h:Math.min(b.h, Math.max(230, innerHeight - 30)) });
    const gap = u * .8, tray = u * 3.4, w = Math.min((b.w - gap) / 2, u * 17), h = Math.min(b.h - tray, u * 15), x0 = b.x + (b.w - 2 * w - gap) / 2, y0 = b.y + Math.max(0, (b.h - tray - h) * .3), Z = { ex:{ x0, x1:x0 + w, y0, y1:y0 + h }, eq:{ x0:x0 + w + gap, x1:x0 + 2 * w + gap, y0, y1:y0 + h } }, id = "pt" + B.si, all = B.si >= C.length, right = all ? "" : C[B.si].k, v = B.v !== undefined ? B.v : S.step >= IDX[id] ? S.votes[id] : null;
    const dg = act && S.drag && S.drag.chip, mv = act && mvOn() && S.mv.chip, cnt = { ex:0, eq:0 }, y1 = y0 + u * 6.6, rH = Math.min(u * 2.6, (h - u * 6.8) / 3), slot = s => [(Z[s].x0 + Z[s].x1) / 2, y1 + rH * (cnt[s] + .5)], fit = (K, grip) => Math.min(u * 1.35, rH * .52, u * 1.35 * (w - u * (grip ? 2.4 : 1.7)) / Math.max(1, rowW(K, u * 1.35)));
    ["ex", "eq"].forEach((s, i) => zoneS(sp, "z" + s, Z[s], i, { hot:dg && S.drag.over === s, bad:!dg && !mv && v === s && v !== right, ok:!dg && !mv && v === s && v === right, o:op }));
    for(let i = 0; i < B.si; i++){ const c = C[i], p = slot(c.k), K = cdK(c.c); cnt[c.k]++; cardS(sp, "dk" + i, p[0], p[1], K, { fs:fit(K), c:COL.ans, f:"#f0fdf4", o:op }); }
    if(all) return; const K = cdK(C[B.si].c), tp = [b.x + b.w / 2, y0 + h + u * 1.9], put = a => a === "tray" || a == null ? tp : typeof a === "string" ? slot(a) : a, at = dg ? S.drag.at : mv ? lerp2(put(S.mv.from), put(S.mv.to), ease(S.mv.t)) : put(v), done = v === right && !dg && !mv, bad = v != null && !done && !dg && !mv, c = cardS(sp, "chip", at[0], at[1], K, { fs:fit(K, true), grip:!done, lift:dg, c:bad ? COL.unk : done ? COL.ans : COL.step, f:bad ? "#fdf2f8" : done ? "#f0fdf4" : "#fff7ed", o:op }); if(act) G.W1 = { at, chW:c.w, chH:c.h, Z };
  }
  const placeAt = (W, p) => { const d = ["ex", "eq"].map(k => { const Z = W.Z[k], dx = Math.max(Z.x0 - p[0], 0, p[0] - Z.x1), dy = Math.max(Z.y0 - p[1], 0, p[1] - Z.y1); return [k, Math.hypot(dx, dy)]; }).sort((a, b) => a[1] - b[1])[0]; return d[1] <= Math.max(14, G.u * 1.1) ? d[0] : ""; };

  /* ---------------- tab 4: a student’s lines, one under the other ---------------- */
  function lnsS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, L = B.L, u = G.u, n = L.length, rh = Math.min(u * 3.1, b.h / (n + .4)), fs0 = Math.min(u * 1.9, rh * .62), P = L.map(z => sdL(z).map(e => exK(e))), wl = Math.max(...P.map(p => rowW(p[0], fs0))), wr = Math.max(...P.map(p => rowW(p[1], fs0))), z = Math.min(1, (b.w - u * 2) / (wl + wr + fs0 * 3.4)), fs = fs0 * z, x = b.x + b.w / 2 + (wl - wr) * z / 2, y0 = b.y + (b.h - rh * n) * .42;
    P.forEach((p, i) => { const y = y0 + rh * (i + .5) + fs * .34; sp.push(rawS("lb" + i, `<rect x="${f1(x - wl * z - fs * 1.7)}" y="${f1(y0 + rh * i + rh * .07)}" width="${f1((wl + wr) * z + fs * 3.4)}" height="${f1(rh * .86)}" rx="${f1(u * .5)}" fill="${i ? "#fff" : "#f0fdf4"}" stroke="${i ? COL.faint : COL.ans}" stroke-width="1.8"/>`, { z:0, o:op })); rowE(sp, "ll" + i, x - fs * .8, y, p[0], fs, { a:"end", o:op }); sp.push(txS("le" + i, x, y, "=", { fs, fix:true, own:true, o:op })); rowE(sp, "lr" + i, x + fs * .8, y, p[1], fs, { a:"start", o:op }); });
  }
  /* ---------------- tab 1: so many of one thing for every one of another ---------------- */
  function grpS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, R = S.R, D = R.D, k = R.k, u = G.u, na = A.n || 1, nb = B.n, n = Math.max(na, nb), add = D.add, C1 = COL.start, C2 = COL.step; let s = "", y0;
    if(add){ const r0 = n, r1 = n + k, m = r1, d = Math.min(u * 1.7, (b.w - u * 2) / m), rh = u * 5, x0 = b.x + (b.w - m * d) / 2; y0 = b.y + Math.max(u, (b.h - rh * 2) * .42); [[D.sn, r0, C2, 0], [D.bn, r1, C1, 1]].forEach(([w, c, col, j]) => { const y = y0 + j * rh + u * 2.6; capS(sp, "gt" + j, x0, y - u * 1.25, w, { a:"start", c:col, fs:u * 1.1, o:op }); for(let i = 0; i < c; i++){ const oo = i >= (j ? na + k : na) ? seg(t, .1, .7) : 1; s += `<circle cx="${f1(x0 + (i + .5) * d)}" cy="${f1(y)}" r="${f1(d * .36)}" fill="${col}" opacity="${oo.toFixed(2)}"/>`; } if(j) s += `<rect x="${f1(x0 + r0 * d + 1)}" y="${f1(y - d * .56)}" width="${f1(k * d - 2)}" height="${f1(d * 1.12)}" rx="${f1(d * .3)}" fill="none" stroke="${COL.line}" stroke-width="2" stroke-dasharray="5 4"/>`; }); sp.push(rawS("gr", s, { z:1, o:op })); capS(sp, "gk", x0 + (r0 + k / 2) * d, y0 + rh + u * 2.6 + d * .56 + u * 1.2, `${k} more`, { fs:u, c:COL.line, o:op }); return; }
    const rh = Math.min(u * 3.1, (b.h - u * 2.4) / (G.card ? 1.6 : 5)), d = Math.min(rh * .62, (b.w - u * 4) / (k + 2.4)), W = d * (k + 2.2), x0 = b.x + (b.w - W) / 2; y0 = b.y + Math.max(u * 2, (b.h - rh * n) * .4); capS(sp, "gh0", x0 + d * .5, y0 - u * .5, D.sn, { fs:u * 1.02, c:C2, o:op, a:b.w > u * 24 ? "middle" : "start" }); capS(sp, "gh1", x0 + d * (2.2 + k / 2), y0 - u * .5, D.bn, { fs:u * 1.02, c:C1, o:op });
    for(let j = 0; j < n; j++){ const y = y0 + (j + .5) * rh, oo = j >= na ? seg(t, .1 + .12 * (j - na), .5 + .12 * (j - na)) : 1; s += `<g opacity="${oo.toFixed(2)}"><rect x="${f1(x0 + d * .1)}" y="${f1(y - d * .4)}" width="${f1(d * .8)}" height="${f1(d * .8)}" rx="${f1(d * .18)}" fill="${C2}"/><rect x="${f1(x0 + d * 2.05)}" y="${f1(y - rh * .44)}" width="${f1(d * k + d * .3)}" height="${f1(rh * .88)}" rx="${f1(d * .3)}" fill="#eff6ff" stroke="#bfdbfe" stroke-width="1.6"/>`; for(let i = 0; i < k; i++) s += `<circle cx="${f1(x0 + d * (2.7 + i))}" cy="${f1(y)}" r="${f1(d * .34)}" fill="${C1}"/>`; s += "</g>"; } sp.push(rawS("gr", s, { z:1, o:op }));
  }

  /* ---------------- the question card ---------------- */
  function cardSt(){
    const q = S.q, R = S.R, K = q.kind;
    if(K === "gap") return BL(R.l0, R.T, { eq:false, lab:"?" }); if(K === "same") return BL(R.l0, R.r, { eq:false, lab:"?" }); if(K === "pack") return BL(`${q.a} × ? + ${q.b}`, R.T, { eq:false, lab:"?" }); if(K === "mine") return BL(R.l0, R.r0, { lab:R.gap ? "?" : q.L }); if(K === "word") return DI(null, { wl:"the words", wv:null, eq:false }); if(K === "rev") return { m:"grp", n:1 };
    if(K === "sort") return { m:"put", si:0, v:null }; if(K === "turn") return DI(R.e); if(K === "twins") return BL(R.e1, R.e2, { sty:"weights", lock:true, eq:false });
    if(q.tab === 3) return BL(R.l, R.r, { lock:true }); if(K === "oops") return { m:"lns", L:R.L }; return LB(R.L[0]);
  }
  function cardParts(){
    const q = S.q, R = S.R, K = q.kind, fig = h => cardFig(440, h || 190, 11), prb = h => `<div class="prb">${h}</div>`, big = h => `<div class="prb" style="font-size:1em;text-align:center">${h}</div>`;
    if(K === "gap" || K === "same" || K === "pack") return { t:R.t, s:"Say it with a letter", slot:prb(R.s), fig:fig(), note:"How do you write that, when there is a number you don’t know?" };
    if(K === "mine") return { t:R.t, s:"Say it with a letter", slot:big(eqH(R.l0, R.r0)), fig:fig(), note:"Which number makes it true?" };
    if(K === "word") return { t:R.t, s:"Say it with a letter", slot:prb(`“${R.s}, and you get ${R.T}.”`), note:`How do you write that, if the number is ${LX(q.L)}?` };
    if(K === "rev") return { t:R.t, s:"Two letters", slot:prb(R.s), fig:fig(120), note:`How do you write that, with ${LX(R.D.B)} for the number of ${R.D.bn} and ${LX(R.D.S)} for the number of ${R.D.sn}?` };
    if(K === "sort") return { t:q.own ? "Your own card" : "Three cards", s:"Expression or equation?", slot:big(R.C.map(c => EH(c.c)).join(`<span style="display:inline-block;width:1.4em"></span>`)), note:"Which are expressions, and which are equations?" };
    if(K === "turn") return { t:"Can you solve it?", s:"Expression or equation?", slot:big(exH(R.e)), fig:fig(), note:"What can you do with this, and what can’t you do?" };
    if(K === "twins") return { t:"Are they the same?", s:"Expression or equation?", slot:big(`${exH(R.e1)}<span style="display:inline-block;width:1.4em"></span>${exH(R.e2)}`), fig:fig(), note:"Do these two always match?" };
    if(q.tab === 3) return K === "said" ? { t:`${q.who} says x = ${q.t}`, s:"Test it", slot:big(eqH(R.l, R.r)), fig:fig(), note:`Is ${eqH("x", vs(q.t, 4))} right? How do you know?` } : K === "many" ? { t:"How many numbers work?", s:"Test it", slot:big(eqH(R.l, R.r)), fig:fig(), note:"How many numbers make this true?" } : { t:"Which number works?", s:"Test it", slot:big(eqH(R.l, R.r)), fig:fig(), note:"Which number makes this true?" };
    if(K === "oops") return { t:"Find the mistake", s:"Build one", slot:prb(`${q.who} starts with ${eqH("x", String(q.s))} and tries to do the same to both sides, three times.`), note:"One line isn’t true any more. Which one?" };
    if(K === "plan") return { t:"Start and finish", s:"Build one", slot:big(`${eqH("x", String(q.s))}<span style="display:inline-block;margin:0 .6em;font-family:var(--uiFont)">→</span>${lnH(R.L[2])}`), fig:fig(), note:"Which moves on both sides get you there?" };
    return { t:"Start with the answer", s:"Build one", slot:big(eqH("x", String(q.s))), fig:fig(), note:"Do the same to both sides, again and again. Is it still true?" };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const SD = (a, b, c) => axb(a, b, c), LL = () => S.q.L || "n";
  function firstLive(){
    const q = S.q, R = S.R, t = S.set.tab, K = q.kind;
    if(t === 1){ const z = K === "gap" ? (R.m ? [q.a, 0, 0, +R.T] : [1, q.a, 0, +R.T]) : K === "same" ? [1, q.a, 0, q.c + q.d] : K === "pack" ? [Math.min(q.a, 6), q.b, 0, Math.min(q.a, 6) * q.v + q.b] : [2, 3, 0, 11]; return { a:z[0], b:z[1], c:z[2], d:z[3], n:K === "word" || K === "rev" || K === "mine" ? 4 : q.v, L:LL(), ch:null }; }
    if(t === 2){ const e = K === "sort" ? (R.C.find(c => c.L && linE(c.l)) || {}).l : R.e || R.e1, p = e && linE(e) || [3, 2], ok = p.every(z => isInt(z) && z >= 0) && p[0] >= 1 && p[0] <= 8 && p[1] <= 20, [a, b] = ok ? p : [3, 2]; return { a, b, x:4, t:a * 4 + b, two:false, ch:null }; }
    if(t === 3){ const v = typeof R.v === "number" ? R.v : null, D = q.kind === "many" ? (q.w === "neg" ? { a:-8, b:4, st:1 } : { a:0, b:10, st:1 }) : lineD(R, R.v); return { l:R.l, r:R.r, v, D, x:clamp(D.a < 0 ? 0 : 1, D.a, D.b), tr:[], ch:null }; }
    return { s:q.s, M:[], open:false, cov:false, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const lvLines = L => linesOf(L.s, L.M), lvLast = L => { const A = lvLines(L); return A[A.length - 1]; };
  const lvS = () => S.q.l === "sweet" ? "blocks" : "weights";
  function liveSt(L){
    const t = S.set.tab; if(t === 1) return { m:"bal", l:SD(L.a, L.b, L.L), r:SD(L.c, L.d, L.L), x:L.n, lab:L.L, sty:lvS(), lock:L.n == null && L.a + L.c > 0, jd:true };
    if(t === 2) return L.two ? { m:"bal", l:SD(L.a, L.b, "x"), r:String(L.t), x:L.x, sty:lvS(), jd:true } : { m:"dia", l:SD(L.a, L.b, "x"), r:null, x:L.x, sty:lvS() };
    if(t === 3) return { m:"bal", l:L.l, r:L.r, x:S.drag && S.drag.x != null ? S.drag.x : L.x, sty:lvS(), nl:{ a:L.D.a, b:L.D.b, st:L.D.st, tr:L.tr } };
    const [l, r] = sdL(lvLast(L)); return { m:"bal", l, r, x:L.open ? L.s : null, sty:lvS(), jd:true };
  }
  function liveS(sp, b, L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm; if(lm) drawS(sp, b, S.lm.A, B, ease(S.lm.t), { hand:S.set.tab === 3 }); else drawS(sp, b, B, B, 1, { live:true, hand:S.set.tab === 3 }); }
  /* things to do. Every one can be done with the buttons that are there */
  const true1 = L => near0(L.a * L.n + L.b, L.c * L.n + L.d);
  const CH = {
    1:[() => { const v = rnd(2, 6), a = rnd(1, 4), b = rnd(1, 9), T = a * v + b, c = needLive().L; return { h:`Make ${eqH(SD(a, b, c), String(T))}, then find the number that makes it true.`, chk:L => L.n != null && true1(L) && (L.a === a && L.b === b && L.c === 0 && L.d === T || L.c === a && L.d === b && L.a === 0 && L.b === T) }; },
       () => { const v = rnd(2, 6), c = needLive().L; return { h:`Make a sentence with ${LX(c)} on <b>both</b> sides that is true when ${eqH(c, String(v))}. Use a different number of bags on each side.`, chk:L => L.n === v && L.a > 0 && L.c > 0 && L.a !== L.c && true1(L) }; },
       () => { const p = pick(["packs of cards", "boxes of pens", "bags of apples"]), v = rnd(2, 6), a = rnd(2, 4), b = rnd(1, 6); return { h:`${cap(wN(a))} ${p} and ${b} more make ${a * v + b}. Show it, and make it true.`, chk:L => L.n === v && (L.a === a && L.b === b && L.c === 0 && L.d === a * v + b || L.c === a && L.d === b && L.a === 0 && L.b === a * v + b) }; }],
    2:[() => { const x = rnd(2, 6), a = rnd(2, 5), b = rnd(1, 9); return { h:`Make an <b>expression</b> with at least 2 bags that is worth <b>${a * x + b}</b> when ${eqH("x", String(x))}.`, chk:L => !L.two && L.x === x && L.a >= 2 && L.a * x + L.b === a * x + b }; },
       () => { const x = rnd(2, 6); return { h:`Make an <b>equation</b> with at least 2 bags that is true when ${eqH("x", String(x))}.`, chk:L => L.two && L.x === x && L.a >= 2 && L.a * x + L.b === L.t }; },
       () => { const x = rnd(2, 6); return { h:`Make an <b>equation</b> with at least 2 bags that is <b>not</b> true when ${eqH("x", String(x))}, but is true when ${eqH("x", String(x + 1))}.`, chk:L => L.two && L.a >= 2 && L.a * (x + 1) + L.b === L.t && L.x === x + 1 }; }],
    3:[() => { const q = until(() => mk3(pick(["mild", "med", "med"])), q => Math.abs(q.v) <= 9 && q.v !== 1, { e1:"5x", e2:"3x + 8", v:4 }); return { h:`Find the number that makes ${eqH(q.e1, q.e2)} true.`, set:{ l:q.e1, r:q.e2, v:q.v, D:lineD(null, q.v), x:1, tr:[] }, chk:L => near0(valE(L.l, L.x), valE(L.r, L.x)) && L.l === q.e1 }; },
       () => { const q = mkMany(pick(["neg", "zero"])); return { h:`Find the number that makes ${eqH(q.e1, q.e2)} true.`, set:{ l:q.e1, r:q.e2, v:q.v, D:q.w === "neg" ? { a:-8, b:4, st:1 } : { a:0, b:10, st:1 }, x:1, tr:[] }, chk:L => near0(valE(L.l, L.x), valE(L.r, L.x)) && L.l === q.e1 }; }],
    4:[() => { const s = needLive().s, M = pick([[["*", 2], ["+", 5]], [["*", 3], ["+", 1]], [["*", 3], ["+", 5]], [["+", 5], ["*", 2]], [["+", 1], ["*", 3]], [["*", 2], ["*", 2]], [["*", 2], ["x", 1]], [["*", 3], ["-", 1]].slice(0, 1).concat([["+", 1]])]), T = linesOf(s, M)[2]; return { h:`Start from ${eqH("x", String(s))} and make ${lnH(T)}. It takes ${wN(M.length)} moves.`, chk:L => L.s === s && lnE(lvLast(L)) === lnE(T) }; },
       () => ({ h:"Make a line with bags on <b>both</b> pans.", chk:L => { const z = lvLast(L); return z[0] > 0 && z[2] > 0; } }),
       () => ({ h:`Make at least <b>three</b> moves, then undo it with buttons, not with Undo, until ${LX("x")} is by itself again.`, chk:L => L.M.length >= 6 && lnE(lvLast(L)) === `x = ${L.s}` })]
  };
  function newChal(L, t){ for(let i = 0; i < 60; i++){ const c = pick(CH[t])(); if(c.h && !(L.ch && L.ch.h === c.h) && !(!c.set && c.chk(L))) return c; } return null; }

  /* the moves in tab 4 */
  const MV = [["+", 1], ["+", 5], ["-", 1], ["-", 5], ["*", 2], ["*", 3], ["/", 2], ["/", 3], ["x", 1], ["x", -1]];
  const okM = (L, m) => { const z = doMv(lvLast(L), m), v = z[0] * L.s + z[1]; return z.every(n => n >= 0 && isInt(n)) && v <= 200 && v > 0 && z[0] + z[2] > 0 && z[0] <= 12 && z[2] <= 12 && (z[0] !== z[2]) && L.M.length < 12; };
  const stp = (act, val, lo, hi) => `<div class="c"><button type="button" data-act="${act}" data-v="-1" aria-label="less"${lo ? " disabled" : ""}>−</button><b>${val}</b><button type="button" data-act="${act}" data-v="1" aria-label="more"${hi ? " disabled" : ""}>+</button></div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = c && c.chk(L), chal = chalB(L, c && c.h, done);
    if(t === 1){ const B = liveSt(L), T = L.n != null ? totS(B) : null; return `<div class="g3"><span></span><span class="h">Left</span><span class="h">Right</span><span>Bags</span>${stp("a", L.a, L.a <= 0, L.a >= 6)}${stp("c", L.c, L.c <= 0, L.c >= 6)}<span>Blocks</span>${stp("b", L.b, L.b <= 0, L.b >= 40)}${stp("d", L.d, L.d <= 0, L.d >= 40)}</div>${stepr("n", `In each bag, ${LX(L.L)}`, L.n == null ? "?" : L.n, L.n == null, L.n >= 12)}${vsay(L.n == null ? `${eqH(B.l, B.r)}<br>Is it true? Nobody knows yet.` : near0(...T) ? `${eqH(B.l, B.r)} is true when ${eqH(L.L, String(L.n))}.` : `${eqH(B.l, B.r)} isn’t true when ${eqH(L.L, String(L.n))}.`, T && near0(...T) ? "good" : "ask")}${chal}`; }
    if(t === 2){ const e = SD(L.a, L.b, "x"), w = L.a * L.x + L.b; return `<div class="ovBtns" style="margin-top:0">${tog("one", !L.two, "One tray")}${tog("two", L.two, "Two pans")}</div>${stepr("a", "Bags", L.a, L.a <= 0, L.a >= 8)}${stepr("b", "Blocks", L.b, L.b <= 0, L.b >= 20)}${L.two ? stepr("t", "Right side", L.t, L.t <= 0, L.t >= 60) : ""}${stepr("x", `In each bag, ${LX("x")}`, L.x, L.x <= 0, L.x >= 12)}${vsay(L.two ? `<b>Equation:</b> ${eqH(e, String(L.t))}<br>${w === L.t ? `True when ${eqH("x", String(L.x))}.` : `Not true when ${eqH("x", String(L.x))}.`}` : `<b>Expression:</b> ${exH(e)}<br>Worth ${w} when ${eqH("x", String(L.x))}.`, L.two && w === L.t ? "good" : "ask")}${chal}`; }
    if(t === 3){ const a = valE(L.l, L.x), b = valE(L.r, L.x), T = L.tr.slice(G.wide ? -4 : -2); return `<div class="vHead">${eqH(L.l, L.r)}</div>${stepr("x", LX("x"), vs(L.x, 4), L.x <= L.D.a, L.x >= L.D.b)}${vsay(near0(a, b) ? `Both sides are ${vs(a, 4)}. True!` : `Left ${vs(a, 4)}, right ${vs(b, 4)}. Not true.`, near0(a, b) ? "good" : "ask")}${T.length ? `<table class="tryT"><tr><th>x</th><th>left</th><th>right</th></tr>${T.map(x => { const p = valE(L.l, x), r = valE(L.r, x); return `<tr class="${near0(p, r) ? "y" : "n"}"><td>${vs(x, 4)}</td><td>${vs(p, 4)}</td><td>${vs(r, 4)}</td></tr>`; }).join("")}</table>` : ""}${chal}`; }
    const A = lvLines(L), z = A.slice(-3); return `<div class="lnG">${z.map((x, i) => { const n = A.length - z.length + i, m = n ? L.M[n - 1] : null, h = L.cov && n < A.length - 1, on = i === z.length - 1 ? " on" : "", [l, r] = sdL(x); return `${m && i ? `<div class="cL"><span class="pl">${L.cov ? "?" : mvH(m)}</span></div><div></div><div class="cR"><span class="pl">${L.cov ? "?" : mvH(m)}</span></div>` : ""}<div class="cL${on}">${h ? `<span class="cov">…</span>` : exH0(l)}</div><div class="cE${on}">=</div><div class="cR${on}">${h ? `<span class="cov">…</span>` : exH0(r)}</div>`; }).join("")}</div>${stepr("s", `Start: ${LX("x")} is`, L.cov ? "?" : L.s, L.s <= 1 || L.cov, L.s >= 12 || L.cov)}<div class="ovBtns">${MV.map((m, i) => chip("mv", i, mvH(m), "", !okM(L, m))).join("")}${chip("undo", 1, "Undo", "", !L.M.length)}</div><div class="ovBtns">${tog("open", L.open, L.open ? "Close the bags" : "Open the bags")}${tog("cov", L.cov, L.cov ? "Show the start" : "Hide the start")}</div>${chal}`;
  }

  /* ---------------- hands on the board ---------------- */
  const onCard = p => { const W = G.W1; return !!(W && W.at && Math.abs(p[0] - W.at[0]) < Math.max(26, W.chW / 2 + 6) && Math.abs(p[1] - W.at[1]) < Math.max(24, W.chH * .8)); };
  const isPut = () => !!(ST[S.step] && ST[S.step].put), putOpen = () => isPut() && S.votes[curId()] !== ST[S.step].put, live3 = () => isS(S.step, "live") && S.set.tab === 3, drOpen = () => !!(ST[S.step] && ST[S.step].dr) && !(curId() === "hand" && S.votes.hand === ST[S.step].ask.ok);
  const onNl = p => { const N = G.nl; return !!N && p[0] > N.x0 - 26 && p[0] < N.x1 + 26 && p[1] > N.y - G.u * 3 && p[1] < N.y + Math.max(26, G.u * 2.1); }, snapX = (x, D) => clamp(r6(Math.round(x / D.st) * D.st), D.a, D.b), DR = () => live3() ? needLive().D : ST[S.step].dr;
  function handDown(p){
    if(!liveOn() || mvOn()) return false;
    if(putOpen()){ const W = G.W1; if(!W) return false; if(onCard(p)){ S.drag = { chip:true, at:W.at.slice(), off:[W.at[0] - p[0], W.at[1] - p[1]], over:"", p0:p }; REST.clear(); return true; } const z = placeAt(W, p); if(z){ S.drag = { tap:z, p0:p }; return true; } return false; }
    if((drOpen() || live3()) && onNl(p)){ const N = G.nl, D = DR(), h = G.hd && G.hd.x, dx = h && Math.abs(h[0] - p[0]) < Math.max(26, G.u * 1.8) ? h[0] - p[0] : 0; S.lm = null; S.drag = { x:snapX(N.V(p[0] + dx), D), dx }; REST.clear(); return true; }
    return false;
  }
  function handMove(p){
    const D = S.drag; if(!D) return; if(D.tap){ if(dist(p, D.p0) > 12) D.tap = "no"; return; }
    if(D.chip){ D.at = [clamp(p[0] + D.off[0], 10, G.W - 10), clamp(p[1] + D.off[1], 10, G.H - 10)]; D.over = G.W1 ? placeAt(G.W1, D.at) || placeAt(G.W1, p) : ""; REST.clear(); return; }
    if(D.x != null && G.nl){ D.x = snapX(G.nl.V(p[0] + D.dx), DR()); REST.clear(); }
  }
  const flyTo = (from, to, k) => { REST.clear(); if(reduceMotion) return; S.mv = Object.assign({ from, to, t:0 }, k); S.run = { mv:true }; wake(); };
  function addTry(id, x){ if(!S.tried || S.tried.key !== qKey) S.tried = { key:qKey }; const T = S.tried[id] || (S.tried[id] = []); if(!T.includes(x)) T.push(x); }
  function setHx(id, x){ if(!S.hx || S.hx.key !== qKey) S.hx = { key:qKey }; S.hx[id] = x; }
  function handUp(){
    const D = S.drag; if(!D) return; S.drag = null; REST.clear();
    if(D.x != null){ if(live3()){ const L = needLive(); L.x = D.x; L.tr = L.tr.filter(z => z !== D.x).concat([D.x]).slice(-14); return; } const id = curId(); setHx(id, D.x); addTry(id, D.x); if(id === "hand") vote("v" + D.x); return; }
    if(isPut()){ const pl = D.chip ? D.over : D.tap !== "no" ? D.tap : "", from = D.chip ? D.at : null; if(pl){ S.putFrom = from; vote(pl); S.putFrom = null; } else if(D.chip) flyTo(from, S.votes[curId()] || "tray", { chip:true }); }
  }
  function handOver(p){ if(!liveOn()) return ""; if(putOpen()) return onCard(p) ? "grab" : G.W1 && placeAt(G.W1, p) ? "pointer" : ""; return (drOpen() || live3()) && onNl(p) ? "grab" : ""; }
  /* a choice on a card moves things on the board too, and a second choice starts from the first */
  const runStep0 = runStep; let voteWas = {};
  onVote = function(id, v, first){
    const s = ST[IDX[id]], w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; if(!s) return;
    if(s.put){ if(!first && w === v && !S.putFrom) return; flyTo(S.putFrom || (first || !w ? "tray" : w), v, { chip:true }); return; }
    if(s.dr){ const to = id === "hand" ? +v.slice(1) : v === s.ask.ok && typeof S.R.v === "number" && S.R.v !== hxOf(S.step) ? S.R.v : null; if(to != null){ const from = hxOf(S.step); setHx(id, to); if(from !== to) flyTo(from, to, { hx:true }); } return; }
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w }; S.run = { rv:true }; wake(); }
  };
  runStep = function(dt){
    if(S.run && S.run.mv){ if(!S.mv) return false; S.mv.t = Math.min(1, S.mv.t + dt / (S.mv.hx ? 260 + 130 * Math.min(6, Math.abs(S.mv.to - S.mv.from)) : 480)); REST.clear(); if(S.mv.t >= 1){ S.mv = null; return false; } return true; }
    if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / 620); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; }
    if(S.run && S.run.tl) return tlRun(dt); return runStep0(dt);
  };
  function onDraw(){ if(tlOff() && !S.run && liveOn()){ S.run = { tl:true }; wake(); } }
  function onAct(act, v){
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, d = +v, L = needLive(), A = liveSt(L); let how = ""; REST.clear(); S.mv = null;
    if(act === "chal"){ L.ch = newChal(L, t); if(L.ch && L.ch.set) Object.assign(L, JSON.parse(JSON.stringify(L.ch.set))); }
    else if(t === 1){ if(act === "n") L.n = L.n == null ? 0 : d < 0 && L.n === 0 ? null : clamp(L.n + d, 0, 12); else if("abcd".includes(act)) L[act] = clamp(L[act] + d, 0, act === "a" || act === "c" ? 6 : 40); }
    else if(t === 2){ if(act === "one") L.two = false; else if(act === "two") L.two = true; else L[act] = clamp(L[act] + d, 0, { a:8, b:20, t:60, x:12 }[act]); }
    else if(t === 3){ if(act === "x"){ L.x = clamp(r6(L.x + d * L.D.st), L.D.a, L.D.b); L.tr = L.tr.filter(z => z !== L.x).concat([L.x]).slice(-14); } }
    else if(act === "mv"){ if(okM(L, MV[d])){ L.M = L.M.concat([MV[d]]); if(MV[d][0] === "*") how = "copy"; } } else if(act === "undo") L.M = L.M.slice(0, -1); else if(act === "open") L.open = !L.open; else if(act === "cov"){ L.cov = !L.cov; if(L.cov) L.open = false; } else if(act === "s"){ L.s = clamp(L.s + d, 1, 12); L.M = []; }
    const B = liveSt(L); if(how) B.how = how; if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ if(act === "chal") B.cut = true; S.lm = { A, t:0, how, cut:act === "chal" }; S.run = { lm:true }; wake(); } draw();
  }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAGC(){ return BAGC; },
      get BL(){ return BL; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CHK(){ return CHK; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DI(){ return DI; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get DR(){ return DR; },
      get ECACHE(){ return ECACHE; },
      get EH(){ return EH; },
      get EQ(){ return EQ; },
      get EQS(){ return EQS; },
      get EXS(){ return EXS; },
      get E_(){ return E_; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GAP(){ return GAP; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LB(){ return LB; },
      get LINE(){ return LINE; },
      get LINE_(){ return LINE_; },
      get LL(){ return LL; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LTR(){ return LTR; },
      get LV(){ return LV; },
      get LX(){ return LX; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MM(){ return MM; },
      get MN(){ return MN; },
      get MV(){ return MV; },
      get NB(){ return NB; },
      get NBAG(){ return NBAG; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PACK(){ return PACK; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q_E(){ return Q_E; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REV(){ return REV; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get RX(){ return RX; },
      get S(){ return S; },
      get SAME(){ return SAME; },
      get SCC(){ return SCC; },
      get SD(){ return SD; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TC(){ return TC; },
      get TCOL(){ return TCOL; },
      get TENS(){ return TENS; },
      get TKEY(){ return TKEY; },
      get TNAME(){ return TNAME; },
      get TSOFT(){ return TSOFT; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get WRD(){ return WRD; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get addTry(){ return addTry; },
      get adjW(){ return adjW; },
      get an(){ return an; },
      get angS(){ return angS; },
      get anyL(){ return anyL; },
      get anyLt(){ return anyLt; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askT(){ return askT; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axb(){ return axb; },
      get backQ(){ return backQ; },
      get badEq(){ return badEq; },
      get badX(){ return badX; },
      get bagP(){ return bagP; },
      get bagSvg(){ return bagSvg; },
      get bagT(){ return bagT; },
      get balS(){ return balS; },
      get balS0(){ return balS0; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardS(){ return cardS; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cardy(){ return cardy; },
      get cdK(){ return cdK; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkH(){ return chkH; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get cmpW(){ return cmpW; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get diaS(){ return diaS; },
      get difS(){ return difS; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doMv(){ return doMv; },
      get doW(){ return doW; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get drOpen(){ return drOpen; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eqG(){ return eqG; },
      get eqH(){ return eqH; },
      get eqH0(){ return eqH0; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqRow(){ return eqRow; },
      get eqT_(){ return eqT_; },
      get esc(){ return esc; },
      get exH(){ return exH; },
      get exH0(){ return exH0; },
      get exK(){ return exK; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fitU(){ return fitU; },
      get flyTo(){ return flyTo; },
      get frT(){ return frT; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gapN(){ return gapN; },
      get gcd(){ return gcd; },
      get geoS(){ return geoS; },
      get grows(){ return grows; },
      get grpS(){ return grpS; },
      get handAsk(){ return handAsk; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handStep(){ return handStep; },
      get handUp(){ return handUp; },
      get hashK(){ return hashK; },
      get hd(){ return hd; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hxOf(){ return hxOf; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get invL(){ return invL; },
      get invM(){ return invM; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isL(){ return isL; },
      get isNum(){ return isNum; },
      get isNum1(){ return isNum1; },
      get isPut(){ return isPut; },
      get isS(){ return isS; },
      get itS(){ return itS; },
      get joinK(){ return joinK; },
      get kB(){ return kB; },
      get kH(){ return kH; },
      get kSig(){ return kSig; },
      get kT(){ return kT; },
      get kx(){ return kx; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letE(){ return letE; },
      get letQ(){ return letQ; },
      get linE(){ return linE; },
      get linS(){ return linS; },
      get lineD(){ return lineD; },
      get linesOf(){ return linesOf; },
      get listAnd(){ return listAnd; },
      get live3(){ return live3; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get liveSt(){ return liveSt; },
      get lnE(){ return lnE; },
      get lnG(){ return lnG; },
      get lnH(){ return lnH; },
      get lnS(){ return lnS; },
      get lnW(){ return lnW; },
      get lnsS(){ return lnsS; },
      get loadS(){ return loadS; },
      get lock1(){ return lock1; },
      get lockCd(){ return lockCd; },
      get lockSay(){ return lockSay; },
      get lockSvg(){ return lockSvg; },
      get low1(){ return low1; },
      get low2(){ return low2; },
      get lvLast(){ return lvLast; },
      get lvLines(){ return lvLines; },
      get lvS(){ return lvS; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get manyW(){ return manyW; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkMany(){ return mkMany; },
      get money(){ return money; },
      get mvH(){ return mvH; },
      get mvOn(){ return mvOn; },
      get mvS(){ return mvS; },
      get mvT(){ return mvT; },
      get mxH(){ return mxH; },
      get near0(){ return near0; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negO(){ return negO; },
      get newChal(){ return newChal; },
      get nextAsk(){ return nextAsk; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nlX(){ return nlX; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get objE(){ return objE; },
      get okM(){ return okM; },
      get okQ(){ return okQ; },
      get okW(){ return okW; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onCard(){ return onCard; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onNl(){ return onNl; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get onlyQ(){ return onlyQ; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get pairM(){ return pairM; },
      get partB(){ return partB; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcSay(){ return pcSay; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pileS(){ return pileS; },
      get plS(){ return plS; },
      get placeAt(){ return placeAt; },
      get plain(){ return plain; },
      get plain0(){ return plain0; },
      get planO(){ return planO; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get putOpen(){ return putOpen; },
      get putS(){ return putS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get rat1(){ return rat1; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rawV(){ return rawV; },
      get readE(){ return readE; },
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
      get rstS(){ return rstS; },
      get runS(){ return runS; },
      get runStep(){ return runStep; },
      get runStep0(){ return runStep0; },
      get rv(){ return rv; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scN(){ return scN; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sdL(){ return sdL; },
      get seg(){ return seg; },
      get seqH(){ return seqH; },
      get setChips(){ return setChips; },
      get setHx(){ return setHx; },
      get setTab(){ return setTab; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get sideAsk(){ return sideAsk; },
      get signed(){ return signed; },
      get slipL(){ return slipL; },
      get snapX(){ return snapX; },
      get solE(){ return solE; },
      get stepr(){ return stepr; },
      get stepsBoth(){ return stepsBoth; },
      get stepsFor(){ return stepsFor; },
      get stepsGap(){ return stepsGap; },
      get stepsGrow(){ return stepsGrow; },
      get stepsHalf(){ return stepsHalf; },
      get stepsMany(){ return stepsMany; },
      get stepsMine(){ return stepsMine; },
      get stepsOops(){ return stepsOops; },
      get stepsPack(){ return stepsPack; },
      get stepsPlan(){ return stepsPlan; },
      get stepsRev(){ return stepsRev; },
      get stepsSaid(){ return stepsSaid; },
      get stepsSame(){ return stepsSame; },
      get stepsSort(){ return stepsSort; },
      get stepsTip(){ return stepsTip; },
      get stepsTurn(){ return stepsTurn; },
      get stepsTwins(){ return stepsTwins; },
      get stepsWord(){ return stepsWord; },
      get stillQ(){ return stillQ; },
      get stopLive(){ return stopLive; },
      get stp(){ return stp; },
      get styL(){ return styL; },
      get styS(){ return styS; },
      get sumS(){ return sumS; },
      get swing(){ return swing; },
      get tabX(){ return tabX; },
      get tagT(){ return tagT; },
      get tcNow(){ return tcNow; },
      get tile(){ return tile; },
      get tileOf(){ return tileOf; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tipS(){ return tipS; },
      get tlOff(){ return tlOff; },
      get tlRun(){ return tlRun; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get totS(){ return totS; },
      get triedN(){ return triedN; },
      get true1(){ return true1; },
      get tryN(){ return tryN; },
      get tsp(){ return tsp; },
      get txE(){ return txE; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitSvg(){ return unitSvg; },
      get until(){ return until; },
      get valE(){ return valE; },
      get valOf(){ return valOf; },
      get valS(){ return valS; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wEx(){ return wEx; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get whn(){ return whn; },
      get wholeS(){ return wholeS; },
      get wkH(){ return wkH; },
      get wtSvg(){ return wtSvg; },
      get wtT(){ return wtT; },
      get wtW(){ return wtW; },
      get zoneS(){ return zoneS; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const IT = ENG.it, KL = ENG.kl, WE = ENG.we, TWB = ENG.tw;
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
  } catch(e){ if(window.__EQQ_DEBUG__) console.error(e); out = ""; }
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
const FX = KL || IT || WE || ENG.eq, { E_, Q_E, valE, letE, linE, solE, exH, exH0, eqH, eqH0, txE } = FX;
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
  const c = s.chk(one.map(r => r.x), one); return c === true ? { ok:true, marks:one.map(() => true) } : c && c.nudge ? { nudge:c.nudge } : { ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };
}

/* ---------- the model: one of the tools’ own questions ---------- */
const VIEW = { it:"Is It True?", kl:"Keep It Level", we:"What’s the Equation?", tw:"Two Ways Back" };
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
const bdHTML = (it, s) => { const d = isDone(s) ? " done" : ""; if(s.mode === "scale") return scHTML(it, s); if(s.mode === "bar") return brHTML(it, s); return s.mode === "ord" ? `<div class="plotQ ordQ${d}" id="ordQ">${ordHTML(s)}</div>` : `<div class="plotQ mnQ${d}" id="mnQ">${manyHTML(s)}</div>`; };
function bindBd(it, s){
  if(s.mode === "scale") return bindSc(it, s); if(s.mode === "bar") return bindBr(it, s);
  if(s.mode === "ord"){ const box = $("ordQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-o]"); if(!b) return; const i = +b.dataset.o, k = s.seq.indexOf(i); s.mk = null; if(k >= 0) s.seq.splice(k, 1); else s.seq.push(i); box.innerHTML = ordHTML(s); const f = box.querySelector(k >= 0 ? `.oT button[data-o="${i}"]` : ".oT button"); if(f && e.detail === 0) f.focus({ preventScroll:true }); }); return; }
  const box = $("mnQ"); box.addEventListener("click", e => { const b = e.target.closest("button[data-mn]"); if(!b) return; const i = +b.dataset.mn, k = s.on.indexOf(i); s.mk = null; if(k >= 0) s.on.splice(k, 1); else s.on.push(i); box.innerHTML = manyHTML(s); if(e.detail === 0){ const f = box.querySelector(`[data-mn="${i}"]`); if(f) f.focus({ preventScroll:true }); } });
}
function markBd(it, s){
  const bad = m => ({ ok:false, marks:[false], fix:`${m ? m + " " : ""}${s.why()}` }); if(s.mode === "scale") return markSc(it, s); if(s.mode === "bar") return markBr(it, s);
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
   EXPRESSIONS, EQUATIONS AND CHECKING (ec) — a letter stands for a
   number, an equation says two amounts are the same, and a number is
   tested by putting it in. From Is It True? NESA dot points 1, 2, 3, 6.
   ===================================================================== */
const { GAP:GAPL, SAME, PACK, WRD, REV, wEx } = IT;
const itL = (t, l, ok) => levR(IT, t, l, ok), LTRS = ["n", "x", "k", "y"], cs = (n, a, b) => `${vs(n)} ${n === 1 ? a : b}`;
/* a story with its equation: s the story, w what the letter stands for, v what it is, l and r the sides, N its numbers, no: equations that say something else */
function storyQ(kind, L){
  if(kind === "gap+" || kind === "gap*"){ const m = kind === "gap*", D = pick(GAPL.filter(g => (g.op === "*") === m)), a = m ? rnd(3, 6) : rnd(5, 19), v = m ? rnd(4, 9) : rnd(3, 14); if(a === v) return null; const X = D.g(a, v), T = m ? a * v : a + v; return { t:D.t, s:X.s, w:X.w, th:X.th, v, l:m ? `${a}${L}` : `${a} + ${L}`, r:String(T), N:[a, T], q:{ kind:"gap", st:GAPL.indexOf(D), a, v, L }, no:m ? [[`${a} + ${L} = ${T}`, `That is ${a} and one more amount. There are ${a} equal ones.`], [`${L} = ${a} × ${T}`, `${T} is all of them already.`]] : [[`${L} = ${a} + ${T}`, `${T} is the total, so it already has the ${a} in it.`], [`${T} + ${L} = ${a}`, `The total is ${T}. It goes on its own side.`], [`${a}${L} = ${T}`, `That is ${a} times the number, not ${a} and the number.`]], isn:m ? [["the total", `The total is known: it is ${T}.`]] : [["the total", `The total is known: it is ${T}.`]] }; }
  if(kind === "same"){ const z = until(() => { const a = rnd(5, 19), c = rnd(4, 19), d = rnd(3, 15); return { a, c, d, v:c + d - a }; }, q => q.v >= 3 && q.v <= 18 && new Set([q.a, q.c, q.d, q.v]).size === 4); if(!z) return null; const st = rnd(0, SAME.length - 1), X = SAME[st].g(z.a, z.v, z.c, z.d); return { t:SAME[st].t, s:X.s, w:X.w, th:X.th, v:z.v, l:`${z.a} + ${L}`, r:`${z.c} + ${z.d}`, N:[z.a, z.c, z.d], q:{ kind:"same", st, a:z.a, c:z.c, d:z.d, v:z.v, L }, no:[[`${z.a} + ${z.c} + ${z.d} = ${L}`, "That adds everything. The two amounts are the same as each other."], [`${z.a} + ${L} = ${z.c}`, `The other amount is ${z.c} and ${z.d} more.`]], isn:[["the total", `Both totals are ${z.c + z.d}.`]] }; }
  const a = rnd(2, 6), v = rnd(4, 12), b = rnd(2, 9); if(a === b || a === v || b === v) return null; const st = rnd(0, PACK.length - 1), X = PACK[st].g(a, v, b), T = a * v + b; return { t:PACK[st].t, s:X.s, w:X.w, nt:X.nt, th:X.th, one:X.one, many:X.many, lo:X.lo, v, a, b, l:`${a}${L} + ${b}`, r:String(T), N:[a, b, T], q:{ kind:"pack", st, a, v, b, L }, no:[[`${a}(${L} + ${b}) = ${T}`, `That puts ${b} with every ${X.one}. It is only there once.`], [`${a + b}${L} = ${T}`, `The ${b} isn’t a number of ${X.many}, so it doesn’t join the ${a}.`], [`${a} + ${L} + ${b} = ${T}`, `That is ${a} and one ${X.one}. There are ${a} ${X.many}.`]] };
}
const modelOf = (Z, stop, o) => Object.assign(itQ(Z.q, { start:"pans", stop:stop || "pans" }), o || {});

/* ---------- what does the letter stand for? ---------- */
function ecLet(level){
  const L = pick(LTRS), pk = level !== "sweet" || half(.4), Z = storyQ(pk ? "pack" : pick(["gap+", "gap*"]), L); if(!Z) return null;
  const eq = EQ(`${Z.l} = ${Z.r}`), no = pk ? [[cap(Z.nt), `There are ${Z.a} ${Z.many}. That is the ${Z.a} in ${EX(`${Z.a}${L}`)}.`], [cap(Z.many), `A letter stands for a number, not for a thing.`], [`The ${Z.th} altogether`, `That is ${Z.r}.`]] : [[cap(Z.th === "the rope" ? "rope" : Z.th), "A letter stands for a number, not for a thing."], ["The total", Z.isn[0][1]]];
  return CH(Object.assign({ cat:"ec-let", key:"let", q:`${Z.s} ${eq} says the same thing. What does ${LX(L)} stand for?`, sig:Z.s, why:() => `${LX(L)} stands for ${Z.w}. It is the number that nobody has told you yet.` }, modelOf(Z)), [[cap(Z.w)], ...no], 3);
}
/* ---------- which equation says what the story says? ---------- */
function ecSay(level){
  const L = pick(LTRS), Z = storyQ(level === "sweet" ? pick(["gap+", "gap*", "gap+"]) : pick(["pack", "pack", "same"]), L); if(!Z) return null;
  return CH(Object.assign({ cat:"ec-say", key:"say", q:`${Z.s} Let ${LX(L)} be ${Z.w}. Which equation says the same thing?`, sig:Z.s, why:() => sayWhy(Z, L) }, modelOf(Z, "", { scn:{ skip:["eq*"] } })), [[EQ(`${Z.l} = ${Z.r}`)], ...shuffle(Z.no).map(z => [EQ(z[0]), z[1]])], 3);
}
const sayWhy = (Z, L) => { const k = Z.q.kind; return k === "pack" ? `${cap(wordN(Z.a))} ${Z.many} of ${LX(L)} are ${EX(`${Z.a}${L}`)}. Add the ${Z.b}, and it is the same amount as ${Z.r}: ${EQ(`${Z.l} = ${Z.r}`)}.` : k === "same" ? `One amount is ${EX(Z.l)}. The other is ${EX(Z.r)}. They are the same, so put = between them: ${EQ(`${Z.l} = ${Z.r}`)}.` : `${EX(Z.l)} is one way to say the total, and ${VN(+Z.r)} is another. So ${EQ(`${Z.l} = ${Z.r}`)}.`; };
/* write it yourself */
function ecWrite(level){
  const sp = level === "spicy", L = pick(LTRS), Z = sp ? hardStory(L) : storyQ(pick(["pack", "pack", "same", "gap*"]), L); if(!Z) return null; const R0 = readQ(`${Z.l}=${Z.r}`.replace(/ /g, ""));
  return MBQ(Object.assign({ cat:"ec-say", key:"write", q:`${Z.s} Let ${LX(L)} be ${Z.w}. Write an equation that says the same thing.`, sig:Z.s, why:() => Z.why || sayWhy(Z, L) }, Z.q ? modelOf(Z, "", { after:true }) : {}), [{ al:"Your equation", letters:L }], "@0@", ([z], [t]) => {
    if(!z.L.length) return { nudge:`Use ${LX(L)} for ${Z.w}.` }; if(sameEq(z, R0)) return X_IS(z) ? { nudge:"That is the answer. Write the equation that the story tells." } : true; const bad = Z.no.find(n => { const R = readQ(n[0].replace(/ /g, "")); return !R.err && sameEq(R, z); }); if(bad) return bad[1];
    if(typeof z.v === "number" && near(z.v, Z.v)) return X_IS(z) && !/[+\-×÷*\/]/.test(X_IS(z).t) ? { nudge:"That is the answer. Write the equation that the story tells." } : hasNums(t, Z.N) || Z.N.every(n => numsIn(t).some(m => near(m, n))) ? true : { nudge:`That is true, but it doesn’t have all of the story’s numbers in it: ${listAnd(Z.N.map(n => String(n)))}.` }; return typeof z.v === "number" ? `That makes ${LX(L)} ${VN(z.v)}, which doesn’t fit the story.` : ""; }, { sol:`${Z.l} = ${Z.r}` });
}
/* two amounts that are the same, with the number on both sides */
const HARD = [
  (a, b, c, d) => ({ s:`Two taxis cost the same for one trip. The first charges $${b}, and $${a} for each kilometre. The second charges $${d}, and $${c} for each kilometre.`, w:"the length of the trip, in kilometres", l:[a, b], r:[c, d] }),
  (a, b, c, d) => ({ s:`Two shelves hold the same number of books. One has ${a} full boxes and ${b} loose books. The other has ${c} full boxes and ${d} loose books. Every full box holds the same number of books.`, w:"the number of books in a full box", l:[a, b], r:[c, d] }),
  (a, b, c, d) => ({ s:`Ava saves $${a} a week and starts with $${b}. Kai saves $${c} a week and starts with $${d}. After some weeks they have the same amount.`, w:"the number of weeks", l:[a, b], r:[c, d] })
];
function hardStory(L){
  const z = until(() => { const c = rnd(2, 5), a = c + rnd(1, 3), v = rnd(3, 9), b = rnd(2, 9), d = (a - c) * v + b; return { a, b, c, d, v }; }, q => q.d < 40 && new Set([q.a, q.b, q.c, q.d]).size === 4); if(!z) return null; const X = pick(HARD)(z.a, z.b, z.c, z.d), l = axb(X.l[0], X.l[1], L), r = axb(X.r[0], X.r[1], L);
  return { s:X.s, w:X.w, l, r, v:z.v, N:[z.a, z.b, z.c, z.d], no:[[`${axb(z.b, z.a, L)} = ${axb(z.d, z.c, L)}`, `The number that goes with ${LX(L)} is the one that comes again and again. The other is there once.`], [`${axb(z.a, z.b, L)} + ${axb(z.c, z.d, L)} = 0`, "The two amounts are the same as each other. Put = between them."]], why:`One amount is ${EX(l)}, and the other is ${EX(r)}. They are the same, so put = between them: ${EQ(`${l} = ${r}`)}.` };
}

/* ---------- = says that two amounts are the same ---------- */
function ecGap(level){
  const sw = level === "sweet"; if(!sw && half(.45)){
    const a = rnd(3, 9), b = rnd(3, 9), c = rnd(2, 9), L = shuffle([[`${a} + ${b} = ${a + b}`, "y"], [`${a + b} = ${a} + ${b}`, "y"], [`${a} + ${b} = ${b} + ${a}`, "y"], [`${a} + ${b} = ${a + 1} + ${b - 1}`, "y"], [`${a + b} = ${a + b}`, "y"], [`${a} + ${b} = ${a + b} + ${c}`, "n"], [`${a} + ${b} = ${a + 1} + ${b + 1}`, "n"], [`${a} × 2 = ${a} + 2`, a === 2 ? "y" : "n"]]).filter((z, i, A) => A.findIndex(q => q[0] === z[0]) === i), P = shuffle(L.filter(z => z[1] === "y").slice(0, 2).concat(L.filter(z => z[1] === "n").slice(0, 2)));
    return SORTQ({ cat:"ec-eq", key:"tf", keep:true, q:"Is each one true?", sig:P.map(z => z[0]).join(), nudge:"Work out both sides. = says that they are the same amount.", why:() => `${P.map((z, i) => { const [l, r] = z[0].split(" = "), x = valE(l, 0), y = valE(r, 0); return `<span class="kL"><b>${i + 1}.</b>&nbsp;${z[1] === "y" ? `Both sides are ${vs(x)}.` : `${vs(x)} and ${vs(y)} aren’t the same.`}</span>`; }).join("")} The answer doesn’t have to come last.` }, P.map((z, i) => [`<b class="nR">${i + 1}.</b> ${EQ(z[0])}`, z[1]]), [["y", "True"], ["n", "Not true"]]);
  }
  const z = until(() => { const a = rnd(5, 15), c = rnd(3, 12), d = rnd(3, 12), v = c + d - a; return { a, c, d, v }; }, q => q.v >= 2 && new Set([q.a, q.c, q.d, q.v]).size === 4), turn = half(.4), l = `${z.a} + ?`, r = `${z.c} + ${z.d}`; if(!z) return null; const T = z.c + z.d;
  const s = turn ? `${r} = ${l}` : `${l} = ${r}`, lab = turn ? `${exH0(r)} = ${vs(z.a)} + @0@` : `${vs(z.a)} + @0@ = ${exH0(r)}`;
  return NUMQ({ cat:"ec-eq", key:"gap", q:"What number makes it true?", sig:s, calc:false, why:() => `The side with no gap is ${nbH(`${z.c} + ${z.d} = ${T}`)}. The other side has to be ${T} as well: ${nbH(`${z.a} + ${z.v} = ${T}`)}.` }, [Fr_(z.v, [[T, `${T} is what each whole side is worth. The gap is only a part of it.`], [turn ? z.c - z.a : z.c - z.a, `That makes ${z.c}. The other side is ${z.c} and ${z.d} more.`], [z.a + T, "That adds all of the numbers. = says that the two sides are the same amount."]], { al:"The number in the gap" })], `<span class="nw eqn">${lab}</span>`);
}

/* ---------- words as expressions ---------- */
const WRE = [      // simpler ones, for Sweet
  a => [`${a} more than a number`, `N + ${a}`, [[`${a}N`, `That is ${a} times the number.`], [`N - ${a}`, `That is ${a} less than the number.`]]], a => [`${a} times a number`, `${a}N`, [[`N + ${a}`, `That is ${a} more than the number.`], [`N/${a}`, `That shares the number into ${a}.`]]],
  a => [`${a} less than a number`, `N - ${a}`, [[`${a} - N`, `That takes the number away from ${a}.`], [`N + ${a}`, `That is ${a} more than the number.`]]], a => [`a number shared into ${a} equal parts`, `N/${a}`, [[`N - ${a}`, `That takes ${a} away.`], [`${a}N`, `That is ${a} times the number.`]]]
];
function wordQ(level, L){
  if(level === "sweet"){ const a = rnd(2, 9), [s, e, no] = pick(WRE)(a), f = z => z.replace(/N/g, L), t = [10, 12, 20, 30].map(z => z).find(z => /\//.test(e) ? z % a === 0 : z !== a) || a * 4; return { s, e:f(e), no:no.map(z => [f(z[0]), z[1]]), t, w:`Try 10: ${s.replace("a number", "10")}` }; }
  const st = rnd(0, WRD.length - 1), [a, k] = WRD[st].p(), q = { st, a, k, L }, E = wEx(q); return { s:E.s, e:E.O[0].e, no:E.O.slice(1).map(z => [z.e, z.why]), a, k, st, q };
}
const tryW = Z => { const n = [10, 12, 20, 30, 24, 60].find(n => valE(Z.e, n) > 0 && [Z.e, ...Z.no.map(z => z[0])].every(e => isInt(r6(valE(e, n)))) && Z.no.every(z => !near(valE(z[0], n), valE(Z.e, n)))); return n || null; };
function ecWord(level){
  const L = pick(LTRS), Z = wordQ(level, L), n = tryW(Z); if(!n) return null;
  return CH(Object.assign({ cat:"ec-word", key:"word", q:`Let ${LX(L)} be the number. Which expression says this? <span class="wds">${cap(Z.s)}.</span>`, sig:Z.s, why:() => `Try it with ${n}. The words come to ${VN(valE(Z.e, n))}. ${EX(Z.e)} does too: ${WK(Z.e, n)}. But ${EX(Z.no[0][0])} gives ${WK(Z.no[0][0], n)}.` }, {}), [[EX(Z.e)], ...Z.no.map(z => [EX(z[0]), z[1]])], 3);
}
const WR2 = [      // two things are done, in an order that matters
  (a, b) => ({ s:`multiply a number by ${b}, then subtract ${a}`, e:`${b}N - ${a}`, no:[[`${b}(N - ${a})`, `That subtracts ${a} first, and then multiplies all of it.`], [`${a} - ${b}N`, `That starts from ${a}, and takes the rest away.`]] }), (a, b) => ({ s:`add ${a} to a number, then multiply by ${b}`, e:`${b}(N + ${a})`, no:[[`${b}N + ${a}`, `That multiplies the number, but not the ${a}. Use brackets.`], [`N + ${a * b}`, `That multiplies the ${a}, but not the number.`]] }),
  (a, b) => ({ s:`add ${a} to a number, then divide by ${b}`, e:`(N + ${a})/${b}`, no:[[`N/${b} + ${a}`, `That divides the number, but not the ${a}. Put all of it on top.`], [`N + ${a}/${b}`, `That divides only the ${a}. Put all of it on top.`]] }), (a, b) => ({ s:`divide a number by ${b}, then subtract ${a}`, e:`N/${b} - ${a}`, no:[[`(N - ${a})/${b}`, `That subtracts ${a} first, and then divides all of it.`], [`${b}N - ${a}`, `That multiplies by ${b}.`]] }),
  (a, b) => ({ s:`subtract a number from ${a + 10}`, e:`${a + 10} - N`, no:[[`N - ${a + 10}`, `That takes ${a + 10} away from the number. It is the other way round.`]] }), (a, b) => ({ s:`${a} less than ${b} times a number`, e:`${b}N - ${a}`, no:[[`${a} - ${b}N`, `That starts from ${a}. “${a} less than” means that ${a} is taken away.`], [`${b}(N - ${a})`, `That takes ${a} from the number first.`]] })
];
function ecWordT(level){
  const L = pick(LTRS), a = rnd(2, 9), b = pick([2, 3, 4, 5]); if(a === b) return null; const Z = level === "medium" ? half(.6) ? wordQ("medium", L) : pick(WR2.slice(0, 2).concat(WR2[4]))(a, b) : pick(WR2)(a, b), f = z => z.replace(/N/g, L); Z.e = f(Z.e); Z.no = Z.no.map(z => [f(z[0]), z[1]]); const n = tryW(Z); if(!n) return null; const R0 = readX(Z.e.replace(/ /g, ""));
  return MBQ({ cat:"ec-word", key:"wordT", q:`Let ${LX(L)} be the number. Write this as an expression: <span class="wds">${cap(Z.s)}.</span>`, sig:Z.s, why:() => `It is ${EX(Z.e)}. Try it with ${n}: ${WK(Z.e, n)}.` }, [{ al:"Your expression", letters:L, noEq:true }], "@0@", ([z]) => {
    if(!z.L.length) return { nudge:`Use ${LX(L)} for the number.` }; if(sameSd(z, R0)) return true; const w = Z.no.find(q => sameSd(readX(q[0].replace(/ /g, "")), z)); if(w) return w[1]; return `Try it with ${n}. The words come to ${VN(valE(Z.e, n))}, but yours comes to ${WK(z.e, n)}.`; }, { sol:Z.e });
}
/* two letters */
function ecRev(){
  const D = pick(REV.filter(z => !z.add)), k = pick(D.k), n = rnd(3, 9), B = D.B, Sm = D.S, e = `${B} = ${k}${Sm}`; if(n === k) return null;
  return FORMQ({ cat:"ec-let", key:"rev", q:`${D.g(k)} Let ${LX(B)} be the number of ${D.bn} and ${LX(Sm)} the number of ${D.sn}.`, sig:D.t + k + n, why:() => `There are more ${D.bn}. So it is the number of ${D.sn} that has to be multiplied: ${EQ(e)}. When ${XV(n, Sm)}, ${LX(B)} is ${nbH(`${k} × ${n} = ${k * n}`)}.` }, [rowPick("Which one is true?", [[EQ(e)], [EQ(`${k}${B} = ${Sm}`), `Try it: with 1 of the ${D.sn}, that would make ${LX(B)} a ${partN(k)}. There are more ${D.bn}, not fewer.`], [EQ(`${B} = ${Sm} + ${k}`), `That is ${k} more, not ${k} times as many.`]]), rowF(`When ${XV(n, Sm)}, ${LX(B)} is`, Fr_(k * n, [[n + k, `That adds ${k}. There are ${k} times as many.`], [n / k, `That divides by ${k}. There are more ${D.bn} than ${D.sn}.`]]))]);
}
const partN = k => ({ 3:"third", 4:"quarter", 5:"fifth", 6:"sixth", 8:"eighth", 10:"tenth", 12:"twelfth" }[k] || `part of ${k}`);

/* ---------- an expression, or an equation? ---------- */
function ecSort(level){
  const q = itL(2, level === "medium" ? "med" : level, z => z.kind === "sort"); if(!q) return null; const C = q.C.slice(), more = level === "sweet" ? 0 : 1; if(more){ const e = until(() => { const z = itL(2, level === "medium" ? "med" : level, y => y.kind === "sort"); return z && z.C.find(c => !C.includes(c)); }); if(e) C.push(e); } const eq = c => /=/.test(c), nE = C.filter(eq).length; if(!nE || nE === C.length) return null;
  return SORTQ(Object.assign({ cat:"ec-kind", key:"sort", q:"Is each one an expression or an equation?", sig:C.join(), nudge:"An equation says that two amounts are the same. Look for what says so.", why:() => `An equation has an =, so it makes a claim: two amounts are the same. ${listAnd(C.filter(eq).map(EQ))} ${nE === 1 ? "does" : "do"} that. An expression is only an amount, so it can’t be true or not true.${(z => z ? ` An equation can be not true, and ${EQ(z)} isn’t.` : "")(C.find(c => eq(c) && !/x/.test(c) && valE(QEQ(c)[0], 0) !== valE(QEQ(c)[1], 0)))}` }, itQ({ kind:"sort", C:[C.find(c => !eq(c)), C.find(eq)] }, { after:true })), C.map(c => [EQ(c), eq(c) ? "q" : "x"]), [["x", "Expression"], ["q", "Equation"]]);
}

/* ---------- is it true for this number? ---------- */
function ecTest(level){
  const l = LVE[level]; let e1, e2, v; if(level === "sweet"){ const q = itL(3, "sweet", z => true); [e1, e2, v] = [q.e1, q.e2, q.v]; } else if(level === "mild"){ const q = itL(3, "mild", z => true); [e1, e2, v] = [q.e1, q.e2, q.v]; } else if(level === "medium"){ const q = itL(3, "med", z => z.kind === "both" || z.kind === "one"); [e1, e2, v] = [q.e1, q.e2, q.v]; }
  else { const z = until(() => { const k = pick([0, 1, 2]), v = pick([-4, -3, -2, 5, 6]), a = rnd(2, 5), b = rnd(1, 8); if(k === 0) return [axb(a, b, "x"), axb(a - 1, b + v, "x"), v]; if(k === 1) return [`${a}(x + ${b})`, String(a * (v + b)), v]; return [`${b + 6} - x`, axb(a, b + 6 - v - a * v, "x"), v]; }, z => absI(readX(z[1].replace(/ /g, "")).b) < 40 && readX(z[1].replace(/ /g, "")).b !== 0); if(!z) return null; [e1, e2, v] = z; }
  const ok = half(.42), t = ok ? v : v + pick([-2, -1, 1, 2]); if(!ok && (t === 0 || level !== "spicy" && t < 1)) return null; const A = valE(e1, t), B = valE(e2, t), R = letE(e2).size > 0, sl = (e, x) => { const p = readX(e.replace(/ /g, "")), Z = []; if(isInt(p.a) && p.a > 1 && x > 0 && x < 10) Z.push([+`${p.a}${x}` + p.b, `${EX(cX(p.a))} means ${p.a} × x, not the digits side by side.`]); if(p.a > 1) Z.push([p.a + x + p.b, `${EX(cX(p.a))} means ${p.a} × x, not ${p.a} + x.`]); if(/\(/.test(e)){ const m = /^(\d+)\(x \+ (\d+)\)$/.exec(e); if(m) Z.push([+m[1] * x + +m[2], `Everything in the brackets is multiplied by ${m[1]}.`]); } if(p.b) Z.push([p.a * x, `That leaves out the ${vs(absI(p.b))}.`]); return Z; };
  const tl = { kind:"tip", e1, e2, v, t }; return FORMQ(Object.assign({ cat:"ec-chk", key:"test", q:`Is ${EQ(`${e1} = ${e2}`)} true when ${XV(t)}?`, sig:e1 + e2 + t, why:() => `Put ${VN(t)} in place of ${LX()}: ${WK(e1, t)}${R ? `, and ${WK(e2, t)}` : ""}. ${ok ? `Both sides are ${VN(A)}, so it is true.` : `${VN(A)} and ${VN(B)} aren’t the same, so it isn’t true.`}` }, lowL(level) || level === "medium" ? itQ(tl, { start:"pans", stop:"pans" }) : {}), [rowF("The left side is", Fr_(A, sl(e1, t)))].concat(R ? [rowF("The right side is", Fr_(B, sl(e2, t)))] : [], [rowYN("Is it true?", ok, "", "True", "Not true")]));
}
const cX = a => a === 1 ? "x" : `${a}x`;

/* ---------- find a number that makes it true ---------- */
function ecFind(level){
  if(lowL(level)){ const q = itL(3, level, z => z.v >= 2); if(!q) return null; const v = q.v, T = shuffle([v - 2, v - 1, v + 1, v + 2].filter(z => z > 0)).slice(0, 2), R = valE(q.e2, 0);
    return CH(Object.assign({ cat:"ec-find", key:"find", q:`Which number makes ${EQ(`${q.e1} = ${q.e2}`)} true?`, sig:q.e1 + q.e2, why:() => `Put ${VN(v)} in: ${WK(q.e1, v)}, the same as the right side.` }, itQ({ kind:"tip", e1:q.e1, e2:q.e2, v, t:T[0] }, { start:"pans", stop:"t1", help:["t1"] })), [[XV(v)], ...T.map(t => [XV(t), `Put ${VN(t)} in: ${WK(q.e1, t)}. It should be ${VN(R)}.`])], 3); }
  const q = itL(3, "med", z => z.kind === "half" || z.kind === "both"); if(!q) return null; const v = q.v, R = letE(q.e2).size > 0;
  return MAKEQ(Object.assign({ cat:"ec-find", key:"findN", q:`Find the number that makes ${EQ(`${q.e1} = ${q.e2}`)} true.${isInt(v) ? "" : " It isn’t a whole number."}`, sig:q.e1 + q.e2, why:() => `${XV(v)}: ${WK(q.e1, v)}${R ? `, and ${WK(q.e2, v)}` : ", the same as the right side"}.` }, itQ(q, { start:"pans", stop:"t1", help:["t1"] })), [F(v, { al:"What x is", neg:true })], `<span class="ansW">${LX()} =</span> @0@`, ([x]) => near(x, v) ? true : `Put ${VN(x)} in: the left side is ${WK(q.e1, x)}, and the right side is ${R ? WK(q.e2, x) : VN(valE(q.e2, 0))}.`, [v]);
}
/* true for one number, for every number, or for none? */
function ecMany(level){
  const one = () => { const v = level === "spicy" ? pick([-3, -2, 0, 4]) : rnd(2, 7), a = rnd(3, 6), c = rnd(1, 2); return v === 0 ? { e:[`${a}x`, `${a + 2}x`], a:"1", w:`Only 0: ${nbH(`${a} × 0`)} and ${nbH(`${a + 2} × 0`)} are both 0.` } : { e:[axb(a, 1, "x"), axb(c, (a - c) * v + 1, "x")], a:"1", w:`Only when ${XV(v)}.` }; }, all = () => { const a = rnd(2, 5), b = rnd(2, 6), c = rnd(1, 4); return pick([{ e:[`${a}(x + ${b})`, `${a}x + ${a * b}`], a:"a", w:`${a} lots of ${EX(`x + ${b}`)} is ${EX(`${a}x + ${a * b}`)}, whatever ${LX()} is.` }, { e:[`${a}x + ${c}x`, `${a + c}x`], a:"a", w:`${a} lots and ${c === 1 ? "1 lot" : `${c} lots`} of ${LX()} are always ${a + c} lots.` }, { e:[`x + ${b} + x`, `2x + ${b}`], a:"a", w:`There are two ${LX()} and ${b} on each side.` }]); }, none = () => { const a = rnd(2, 5), b = rnd(2, 6); return pick([{ e:[`x + ${b + 3}`, `x + ${b}`], a:"0", w:`The left side is always 3 more.` }, { e:[`${a}(x + ${b})`, `${a}x + ${b}`], a:"0", w:`The left side is always ${a * b - b} more.` }, { e:[`${a}x + 1`, `${a}x`], a:"0", w:"The left side is always 1 more." }]); };
  const P = shuffle([one(), all(), none()]); return SORTQ({ cat:"ec-many", key:"many", keep:true, q:"How many numbers make each one true?", sig:P.map(z => z.e.join()).join(), nudge:"Try two or three numbers in each one.", why:() => P.map((z, i) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${z.w}</span>`).join("") }, P.map((z, i) => [`<b class="nR">${i + 1}.</b> ${EQ(z.e.join(" = "))}`, z.a]), [["1", "Just one"], ["a", "Every number"], ["0", "None"]]);
}

/* ---------- the same to both sides ---------- */
const mvI = m => m[0] === "+" ? `+ ${m[1]}` : m[0] === "-" ? `${MINUS} ${m[1]}` : `× ${m[1]}`, lineI = L => [axb(L[0], L[1], "x"), axb(L[2], L[3], "x")];
function ecBuild(level){
  const s = rnd(3, 8), k = rnd(2, 4), a = rnd(2, 7), pf = level === "mild" || half(), M = pf ? [["*", k], ["+", a]] : [["+", a], ["*", k]]; if(level === "sweet" && k * (s + a) > 40 || s === k) return null; const L = IT.linesOf(s, M), T = L.map(lineI), fin = T[2], q = { kind:"grow", s, M };
  const no = pf ? [[`${k}x + ${a} = ${s * k}`, `The ${a} was added to the left side only.`], [`${k}x + ${a} = ${s + a}`, `The right side wasn’t multiplied by ${k}.`], [`${k + a}x = ${s * k + a}`, `${EX(`${k}x`)} and ${a} can’t be put together: ${a} isn’t a number of ${LX()}.`]] : [[`${k}x + ${a} = ${(s + a) * k}`, `The ${a} on the left has to be multiplied by ${k} as well.`], [`${k}x + ${a * k} = ${s + a}`, `The right side wasn’t multiplied by ${k}.`], [`${k}x + ${a * k} = ${s * k}`, `On the right, the ${a} was left out.`]];
  return CH(Object.assign({ cat:"ec-build", key:"build", q:`Start with ${XV(s)}. Do ${MV(mvI(M[0]))} to both sides, then ${MV(mvI(M[1]))} to both sides. What does it say now?`, sig:s + M.join(), why:() => `${LNS(T.map((t, i) => [t[0], t[1], M[i] ? mvI(M[i]) : ""]), { cls:"why" })}It is still true when ${XV(s)}: ${WK(fin[0], s)}.` }, itQ(q, { start:"st", stop:"st" })), [[EQ(fin.join(" = "))], ...no.map(z => [EQ(z[0]), z[1]])], 3);
}
function ecBuildT(level){
  const sp = level === "spicy", s = sp ? pick([-3, -2, 4, 5, 6]) : rnd(3, 8), k = rnd(2, 5), a = rnd(2, 9), M = pick(sp ? [[["*", k], ["-", a]], [["*", k], ["x", 1]], [["-", a], ["*", k]]] : [[["*", k], ["+", a]], [["+", a], ["*", k]], [["*", k], ["-", a]]]), L = IT.linesOf(s, M), T = L.map(lineI), fin = readQ(T[2].join("=").replace(/ /g, "")), mt = m => m[0] === "x" ? `+ <i class="lv xL">x</i>` : mvI(m); if(fin.err) return null;
  return MBQ({ cat:"ec-build", key:"buildT", q:`Start with ${XV(s)}. Do ${MV(mt(M[0]))} to both sides, then ${MV(mt(M[1]))} to both sides. Write the equation you have now.`, sig:s + M.join(), why:() => `${LNS(T.map((t, i) => [t[0], t[1], M[i] ? mt(M[i]) : ""]), { cls:"why" })}It is still true when ${XV(s)}.` }, [{ al:"The equation now", letters:"x" }], "@0@", ([z]) => {
    if(sameEq(z, fin)) return tidyS(z.l) && tidyS(z.r) ? true : { nudge:"That is right so far. Now work out each side." }; if(!z.L.length) return { nudge:`Keep ${LX()} in it.` }; const L1 = readQ(T[1].join("=").replace(/ /g, "")); if(sameEq(z, L1)) return { nudge:"That is right after the first move. Now do the second one." }; if(X_IS(z)) return { nudge:"That is where you start. Do both moves to both sides." };
    if(M[0][0] !== "*" && M[1][0] === "*"){ const kk = M[1][1], aa = M[0][0] === "+" ? M[0][1] : -M[0][1]; if(near(z.A.a, kk) && near(z.A.b, aa) || near(z.B.a, kk) && near(z.B.b, aa)) return `The ${absI(aa)} has to be multiplied by ${kk} as well.`; } return typeof z.v === "number" && near(z.v, s) ? { nudge:"That is true, but it isn’t what these two moves make." } : `Put ${VN(s)} in: it should still be true, because both sides had the same done to them.`; }, { sol:T[2].join(" = ") });
}
/* the first line that isn’t true */
function ecOops(level){
  const q = itL(4, "med", z => z.kind === "oops"); if(!q) return null; const R = IT.derive(q), L = R.L.map(lineI), who = q.who, s = q.s, bad = R.j, clean = half(level === "mild" ? .2 : .25), Z = clean ? IT.linesOf(s, R.M).map(lineI) : L, n = Z.length; if(n < 4) return null;
  const T = Z.map(t => { const v = solE(t[0], t[1]); return v !== null && near(+v, s); }), j = T.indexOf(false); if(clean !== (j < 0)) return null; const O = [2, 3, 4].map(i => [`Line ${i}`, i - 1 < j ? `Put ${VN(s)} in: both sides are ${VN(valE(Z[i - 1][0], s))}, so that line is true.` : j >= 0 ? `It isn’t true, but an earlier line isn’t either.` : `Put ${VN(s)} in: both sides are ${VN(valE(Z[i - 1][0], s))}, so that line is true.`]), all = ["They are all true", j >= 0 ? `Put ${VN(s)} in line ${j + 1}: ${WK(Z[j][0], s)}, and the right side is ${VN(valE(Z[j][1], s))}.` : ""];
  const opts = O.concat([all]), ok = j < 0 ? 3 : j - 1; return MC({ cat:"ec-build", key:"oops", keep:true, right:ok, opts:opts.map(z => z[0]), whys:opts.map((z, i) => i === ok ? null : z[1]), q:`${who} starts with ${XV(s)} and does things to both sides. Which is the first line that isn’t true when ${XV(s)}?${LNS(Z, { cls:"mini", num:true })}`, sig:JSON.stringify(Z), why:() => j < 0 ? `Put ${VN(s)} in every line: both sides are the same each time.` : `${j > 2 ? `Lines 1 to ${j} are` : j > 1 ? "Lines 1 and 2 are" : "Line 1 is"} true. Put ${VN(s)} in line ${j + 1}: ${WK(Z[j][0], s)}, but the right side is ${VN(valE(Z[j][1], s))}. The same wasn’t done to both sides.` });
}

/* ---------- make one ---------- */
const MKE = {
  plus:{ q:v => `Make an equation that is true when ${XV(v)}. Use ${LX()}, and use both × and + (or ${MINUS}).`, ok:(z, v, t) => { const two = [z.A, z.B].some(s => absI(s.a) > 1 && absI(s.b) > 1e-9 || s.a && !near(absI(s.a), 1) && s.b); return two ? true : { nudge:`It is true for ${XV(v)}. Now make it a bit harder: multiply ${LX()}, and add or take away something too.` }; }, sol:v => `3x + 2 = ${3 * v + 2}`, why:v => `Start from ${XV(v)} and do the same to both sides. × 3, then + 2, makes ${EQ(`3x + 2 = ${3 * v + 2}`)}.` },
  both:{ q:v => `Make an equation with ${LX()} on both sides that is true when ${XV(v)}, but not for every number.`, ok:(z, v) => z.A.L.length && z.B.L.length ? true : { nudge:`It is true for ${XV(v)}, but ${LX()} is only on one side.` }, sol:v => `3x = x + ${2 * v}`.replace("+ -", "- "), why:v => `Start from ${XV(v)}. × 2 makes ${EQ(`2x = ${2 * v}`)}. Then put one more ${LX()} on both sides: ${EQ(`3x = x ${v < 0 ? "-" : "+"} ${absI(2 * v)}`)}.` }
};
const mkE = id => function ecMk(level){
  const D = MKE[id], v = id === "both" ? pick([3, 4, 5, 6, -2]) : rnd(3, 8);
  return MBQ({ cat:"ec-make", key:"mk" + id, q:D.q(v), sig:id + v, why:() => D.why(v) }, [{ al:"Your equation", letters:"x" }], "@0@", ([z], [t]) => { if(!z.L.length) return { nudge:`Put ${LX()} in it.` }; if(z.v === "all") return id === "both" ? "That is true for every number." : { nudge:"That is true for every number. Make one that is only true sometimes." }; const l = valE(z.l, v), r = valE(z.r, v); return near(l, r) ? D.ok(z, v, t) : `Put ${VN(v)} in: the left side is ${WK(z.l, v)}, and the right side is ${WK(z.r, v)}. They aren’t the same.`; }, { sol:D.sol(v) });
};
const ecMake = level => level === "spicy" ? mkE("both")(level) : mkE("plus")(level);
/* an expression, with a number it has to come to */
function ecMake2(level){
  const w = half(.5); if(w){ const a = rnd(2, 4), b = rnd(2, 6); return MBQ({ cat:"ec-make", key:"mkall", q:`Finish it, so that it is true for <b>every</b> number.`, sig:a + "all" + b, why:() => `${a} lots of ${EX(`x + ${b}`)} is ${EX(`${a}x + ${a * b}`)}, whatever ${LX()} is.` }, [{ al:"The right side", letters:"x", noEq:true }], `<span class="nw eqn">${exH0(`${a}(x + ${b})`)} =</span> @0@`, ([z], [t]) => { if(near(z.a, a) && near(z.b, a * b)) return /\(/.test(t) && /^\d*\(x\+\d+\)$/.test(t.replace(/\s/g, "")) ? { nudge:"That is the same thing again. Write it without brackets." } : true; return near(z.a, a) && near(z.b, b) ? `There are ${a} lots of the ${b} as well.` : `Try ${XV(1)}: the left side is ${WK(`${a}(x + ${b})`, 1)}, and yours is ${WK(z.e, 1)}. Try other numbers too.`; }, { sol:`${a}x + ${a * b}` }); }
  const v = rnd(3, 6), t = pick([20, 24, 30, 18]); return MBQ({ cat:"ec-make", key:"mkexp", q:`Make an expression with ${LX()} in it that is worth ${t} when ${XV(v)}. Use brackets.`, sig:t + "e" + v, why:() => `There are many. One is ${EX(`2(x + ${t / 2 - v})`)}: ${WK(`2(x + ${t / 2 - v})`, v)}.` }, [{ al:"Your expression", letters:"x", noEq:true }], "@0@", ([z], [q]) => { if(!z.L.length || near(z.a, 0)) return { nudge:`Put ${LX()} in it, so that it changes when ${LX()} does.` }; const x = valE(z.e, v); if(!near(x, t)) return `When ${XV(v)}, it is ${WK(z.e, v)}.`; return /\(/.test(q) ? true : { nudge:`It is worth ${t}. Now write one that uses brackets.` }; }, { sol:`2(x + ${t / 2 - v})` });
}

/* ---------- what went wrong? always, sometimes or never? ---------- */
const MEC = {
  dig:() => { const a = rnd(2, 5), v = rnd(3, 8); if(a === v) return null; return { q:`When ${XV(v)}, ${EX(`${a}x`)} is ${a}${v}.`, L:[[`${EX(`${a}x`)} means ${a} times ${LX()}`], [`It should be ${a} + ${v}`, `${EX(`${a}x`)} means ${a} × x.`], [`${LX()} can’t be ${v}`, "A letter can stand for any number."]], w:`${EX(`${a}x`)} means ${a} × x, so it is ${nbH(`${a} × ${v} = ${a * v}`)}.` }; },
  next:() => { const a = rnd(6, 9), b = rnd(3, 5), c = rnd(2, 4); return { q:`${nbH(`${a} + ${b} = ☐ + ${c}`)}. The gap is ${a + b}.`, L:[["The whole right side has to be the same as the left side"], [`${a} + ${b} isn’t ${a + b}`, "That sum is right."], ["There are two answers", "Only one number makes it true."]], w:`The left side is ${a + b}. So the gap and ${c} have to make ${a + b}: the gap is ${a + b - c}. = doesn’t mean “here comes the answer”.` }; },
  thing:() => { const a = rnd(3, 6); return { q:`Each box holds ${LX("p")} pens. So ${EX(`${a}p`)} means ${a} pens.`, L:[[`${LX("p")} is how many pens are in a box, not a pen`], [`${EX(`${a}p`)} means ${a} more pens`, `${EX(`${a}p`)} means ${a} × p.`], ["You can’t use a letter for pens", "You can use a letter for the <b>number</b> of pens."]], w:`${LX("p")} is a number: the number of pens in one box. So ${EX(`${a}p`)} is the number of pens in ${a} boxes.` }; },
  join:() => { const a = rnd(2, 6), b = rnd(2, 6); if(a === b) return null; return { q:`${EX(`${a}x + ${b}`)} is the same as ${EX(`${a + b}x`)}.`, L:[[`The ${b} isn’t ${b} lots of ${LX()}`], [`It should be ${EX(`${a * b}x`)}`, `Try ${XV(2)} in both.`], [`It is only true when ${LX()} is 0`, `Try 0: ${nbH(`${a} × 0 + ${b} = ${b}`)}, but ${nbH(`${a + b} × 0 = 0`)}.`]], w:`Try ${XV(2)}: ${WK(`${a}x + ${b}`, 2)}, but ${WK(`${a + b}x`, 2)}. They are the same only when ${XV(1)}.` }; },
  back:() => { const a = rnd(2, 4), v = rnd(3, 6), b = rnd(1, 5), t = a * v + b; return { q:`${EQ(`${t} = ${a}x + ${b}`)} is written the wrong way round. The answer has to come last.`, L:[["Either side can come first, because they are the same amount"], [`It should be ${EQ(`${a}x = ${t} + ${b}`)}`, "That says something else."], [`${LX()} has to come first`, "It can be on either side."]], w:`= says that both sides are the same amount. ${EQ(`${t} = ${a}x + ${b}`)} and ${EQ(`${a}x + ${b} = ${t}`)} say the same thing.` }; },
  whole:() => { const n = rnd(2, 6), t = 2 * n + 1; return { q:`${EQ(`2x = ${t}`)} has no answer. ${XV(n)} is too small, and ${XV(n + 1)} is too big.`, L:[[`${LX()} can be between ${n} and ${n + 1}`], [`${XV(n)} is right`, `${nbH(`2 × ${n} = ${2 * n}`)}, not ${t}.`], [`${XV(n + 1)} is right`, `${nbH(`2 × ${n + 1} = ${2 * n + 2}`)}, not ${t}.`]], w:`${XV(n + .5)} works: ${nbH(`2 × ${n + .5} = ${t}`)}. A letter doesn’t have to be a whole number.` }; },
  expr:() => { const a = rnd(2, 5), b = rnd(4, 8); return { q:`${EX(`${a}x + ${b}`)} is true when ${XV(3)}.`, L:[["It is an expression. It makes no claim, so it can’t be true"], [`It is true when ${XV(b)}`, `It is only an amount: when ${XV(b)} it is worth ${a * b + b}.`], [`It is never true, because ${LX()} isn’t known`, "It can’t be true or not true. There is no = in it."]], w:`${EX(`${a}x + ${b}`)} is an amount. When ${XV(3)} it is worth ${VN(3 * a + b)}. Only an equation, such as ${EQ(`${a}x + ${b} = ${3 * a + b}`)}, can be true.` }; },
  fix:() => { const a = rnd(2, 4), v = rnd(3, 6), b = rnd(1, 5); return { q:`${LX()} was ${v} in the last question, so ${LX()} is ${v} in ${EQ(`${a}x + ${b} = ${a * (v + 2) + b}`)}.`, L:[[`${LX()} can stand for a different number in each equation`], [`${LX()} can only be ${v} once`, "It could be the same again. It just doesn’t have to be."], [`A different letter has to be used each time`, `The same letter can be used again.`]], w:`Test it: ${WK(`${a}x + ${b}`, v)}, not ${VN(a * (v + 2) + b)}. Here ${XV(v + 2)}.` }; }
};
const ecMis = misQ("ec-mis", MEC, { sweet:["dig", "next", "thing"], mild:["thing", "join", "back", "next"], medium:["join", "whole", "expr", "fix"], spicy:["whole", "expr"] });
const ASB = [["", "a", w => `Adding 3 always makes a number bigger.`, `${EX("x + 3")} is more than ${LX()}`], ["", "s", w => `Try 5: 10 is more. Try ${vs(-5)}: ${vs(-10)} is less. And 2 × 0 is still 0.`, `${EX("2x")} is more than ${LX()}`], ["", "n", w => `Adding 1 always changes a number.`, `${EQ("x = x + 1")}`], ["", "a", w => "Both are 2 lots of the number and 6 more.", `${EQ("2(x + 3) = 2x + 6")}`], ["", "s", w => `Only when ${XV(4)}.`, `${EQ("3x + 2 = 14")}`], ["", "n", w => "2 lots of the number and 6 is always 3 more than 2 lots of it and 3.", `${EQ("2(x + 3) = 2x + 3")}`], ["", "s", w => `Only when ${XV(0)}.`, `${EQ("3x = 5x")}`], ["", "a", w => "The order doesn’t matter when you add.", `${EQ("x + 7 = 7 + x")}`], ["", "n", w => "The left side is always 2 less.", `${EQ("x - 2 = x")}`], ["", "s", w => `Only when ${XV(2)}: 2 + 2 and 2 × 2 are both 4.`, `${EQ("x + 2 = 2x")}`]];
const ecAsn = () => asnQ({ cat:"ec-mis", key:"asn", q:`Is it always true, sometimes true or never true? ${LX()} can be any number.` }, ASB.map(z => [z[3], z[1], z[2]()]), 4);
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, move it. Mild: count
   it, check it. Medium: say why first, and write it. Spicy: make one, or
   explain one.
   ===================================================================== */
const PLANS_Q = {
  ec:typeof ecLet === "undefined" ? null : {
    sweet:[ecLet, ecSort, ecTest, ecSay, ecGap, ecWord, ecFind, ecTest, ecBuild, ecMis],
    mild:[ecSay, ecSort, ecTest, ecWord, ecGap, ecLet, ecFind, ecBuild, ecOops, ecMis],
    medium:[ecWrite, ecSort, ecTest, ecWordT, ecMany, ecFind, ecBuildT, ecOops, ecMake, ecMis],
    spicy:[ecWrite, ecRev, ecTest, ecWordT, ecMany, ecMake, ecOops, ecBuildT, ecMake2, ecAsn] },
  sc:typeof scRead === "undefined" ? null : {
    sweet:[scRead, scPadA, scMoveQ, scPadM, scMiss, scPadT, scChk, scPadB, scAns, scMis],
    mild:[scPadA, scMoveQ, scPadM, scMiss, scLine, scPadT, scKinds, scPadB, scChk, scMis],
    medium:[scMoveQ, scWork1, scLine, scWork2, scSame, scWorkBr, scKinds, scWorkB, scMake, scMis],
    spicy:[scWork2, scLine, scKinds, scWorkBr, scSame, scWorkB, scMake, scWork1, scChk, scMis] },
  sf:typeof sfLet === "undefined" ? null : {
    sweet:[sfLet, sfBar, sfBE, sfEq, sfAns, sfForm, sfIn, sfFind, sfFit, sfMis],
    mild:[sfBar, sfEq, sfMean, sfGap, sfAns, sfAskQ, sfKnow, sfFind, sfFit, sfMis],
    medium:[sfBar, sfWrite, sfWork, sfAskQ, sfGap, sfKnow, sfFoW, sfFit, sfMake, sfMis],
    spicy:[sfBar, sfWrite, sfWork, sfAns, sfInT, sfFoW, sfFit, sfMake, sfAsn, sfMis] },
  sq:typeof sqArea === "undefined" ? null : {
    sweet:[sqArea, sqBoth, sqWhy, sqMany, sqBackN, sqBtw, sqPic, sqShare, sqForm, sqMis],
    mild:[sqBoth, sqMany, sqRoot, sqBtw, sqTen, sqExact, sqFirst, sqShare, sqForm, sqMis],
    medium:[sqBoth, sqAll, sqExact, sqDec, sqCmp, sqOrd, sqShare, sqForm, sqPuz, sqMis],
    spicy:[sqMany, sqAll, sqDec, sqCmp, sqShare, sqForm, sqPuz, sqMake, sqAsn, sqMis] }
};
/* the mixed quiz: which paper each question comes from. Always three on what an equation says, three on solving, two on stories and formulas and two on x² = c */
const MIXPAT = Object.fromEntries(["sweet", "mild", "medium", "spicy"].map((l, i) => [l, [["ec", "sc", "sf", "ec", "sq", "sc", "ec", "sf", "sc", "sq"], ["ec", "sf", "sc", "sq", "ec", "sc", "sf", "ec", "sq", "sc"], ["ec", "sc", "sq", "sf", "sc", "ec", "sq", "sc", "sf", "ec"], ["sc", "ec", "sf", "sq", "sc", "ec", "sf", "sc", "ec", "sq"]][i]]));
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__EQQ_DEBUG__) console.error(e); } } return last; };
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
  "ec-let":"What a letter stands for", "ec-say":"Stories and words as equations", "ec-word":"Words as expressions", "ec-kind":"Expression or equation?", "ec-eq":"What = means", "ec-chk":"Checking by putting the number in", "ec-find":"Finding a number that makes it true", "ec-many":"One number, every number or none", "ec-build":"The same to both sides", "ec-make":"Making your own equation", "ec-mis":"Equations: explaining what is true",
  "sc-read":"Reading the scales", "sc-move":"Choosing a move", "sc-one":"Solving in one move", "sc-two":"Solving in two moves", "sc-both":"x on both sides", "sc-line":"The next line of working", "sc-same":"Equations with the same answer", "sc-chk":"Checking an answer", "sc-make":"Making an equation to solve", "sc-mis":"Solving: explaining what went wrong",
  "sf-let":"What x stands for in a story", "sf-bar":"Bar models for a story", "sf-eq":"Writing a story as an equation", "sf-ans":"Solving a story, and answering it", "sf-for":"Putting numbers into a formula", "sf-fit":"Does the answer fit the story?", "sf-make":"Making a story fit an answer", "sf-mis":"Stories and formulas: explaining what went wrong",
  "sq-area":"x² as the area of a square", "sq-two":"Two answers, one or none", "sq-exact":"Exact with √, or about", "sq-ax":"Solving ax² = c", "sq-for":"Squares in formulas", "sq-make":"Making an equation with x²", "sq-mis":"x² = c: explaining what went wrong"
};
const SUB = {
  ec:"Ten questions about equations: what a letter stands for, how a story is written with one, what = means, and how to check a number by putting it in.",
  sc:"Ten questions about solving equations. Do the same to both sides until x is by itself: on the scales first, then in written working.",
  sf:"Ten questions about stories and formulas. A bar shows one amount said in two ways. Then write the equation, solve it, and answer what the question asks.",
  sq:"Ten questions about x² = c. Think of a square with that area, standing on the number line. Where could x be?",
  mix:"Ten questions from all four quizzes: three on what an equation says, three on solving, two on stories and formulas, and two on x² = c."
};
const DESC = {
  ec:{ sweet:"Stories, bags and scales. The model sits beside you.", mild:"Packs and loose ones, words in the right order, and a mistake to find.", medium:"Write the equations yourself. x on both sides, answers such as 2.5, and one, every or no number.", spicy:"Two letters, numbers less than 0, make your own, and explain what is always true." },
  sc:{ sweet:"Make the moves on the scales by hand, and see the working written beside them.", mild:"−1 tiles and zero pairs, parts of a bag, x on both sides, and which moves are fair.", medium:"Write each line of working yourself. Answers such as 2.5 and −4, and brackets.", spicy:"Working only: x taken away, everything divided, answers less than 0, and make one yourself." },
  sf:{ sweet:"Choose the bar, then the equation. Whole numbers, and a picture for each formula.", mild:"Added once, or to every one? Answer what is asked, and choose the unit.", medium:"Build the bar by hand, write the equation, and set out each line of working.", spicy:"The same amount on both sides, numbers in a row, stories that can’t be right, and make one yourself." },
  sq:{ sweet:"The square stands on the number line. Find both answers.", mild:"Two answers, one or none. √10 and what it is close to.", medium:"Exact answers with √, and rounded ones with the calculator. Divide first, then two answers.", spicy:"No calculator for which is bigger. A minus in front, formulas with squares, and make one yourself." },
  mix:{ sweet:"Scales, bags, bars and squares, with the model beside you.", mild:"One or two moves, stories, and two answers.", medium:"Working by hand: equations, lines, bars and √.", spicy:"A bit of everything, with less help." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg", "√":"sqrt", "π":"pi", "²":"sq" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/=/g, " =");
const CALC_KEY = "mmt.equationsQuiz.calc";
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
window.__EQQ__ = { tidyS, readX, readQ, wkRead, solveFor:e => typeof bestW === "undefined" ? null : ({ v:vOf(e), best:bestW(e), min:pathK(e).length, q:"Solve " + EQ(e) + ".", why:() => chkS(e, vOf(e)), whyW:() => SOLVE(e) + chkS(e, vOf(e)), slip:(b, z) => slipOf(b.l + " = " + b.r, z) }), MMT_MATHBOX, scPcs:() => typeof scPcs === "undefined" ? null : scPcs, dimS:() => [SCW, SCH], Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
