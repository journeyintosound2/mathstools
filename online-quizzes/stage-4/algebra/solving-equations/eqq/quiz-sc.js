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
ENG.kl = (function(HOOK){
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
     KEEP IT LEVEL: settings
     ===================================================================== */
  const STORE = "mmt.keepItLevel.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"One step", 2:"Two steps", 3:"x on both sides", 4:"Scales or line?" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false, zp:"lev" };
  const SC_NEG = true;   // −1 tiles, −x bags and parts of a bag can be drawn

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


  /* ================= relate/solve.js: solving an equation a move at a time (Stage 4 Equations, 28 December 2026) =================
     After equ.js. A line is { l, r }; each side is { a, b, k, q, f }: ax + b, k(ax + b) or (ax + b)/q; f: the number is written first. Numbers are exact enough to be fractions (5/3).
     A move is [op, n, side]: "+" "-" "*" "/" on both sides, "x" n more bags, "w" write the brackets out; side "l" or "r" for one side only, which isn’t allowed, and the scales show it.
       mkL("3x + 5 = 20")  reads a line, or { err } · sT(side) a side as it is typed, lT(line) both, lH(line) for the page · vS(side, x), solX(line) the number that works (null when there isn’t one)
       mvL(line, move)     the line it makes (null when it can’t be written) · bestMv(line) the next move of the shortest way, nMv(line) how many are left, solved(line)
       mvT, mvH a move as it is written (− 5) · optM(line, o) the moves a class can choose from, each { m, k:"g" closer | "a" allowed, but no closer | "x" not the same on both sides, t words, w what it does, L2 }
       wrongL(line, move, line2) lines that are often written next, with reasons · nT(v) a number as it is typed: 7, 2.5, 5/3, nH(v) for the page */
  const nrm = v => { if(Math.abs(v) < 1e-9) return 0; for(let d = 1; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-6) return n / d; } return v; };
  const frV = v => { for(let d = 1; d <= 60; d++){ const n = Math.round(v * d); if(Math.abs(v * d - n) < 1e-6) return { n, d }; } return { n:v, d:1 }; }, eq0 = (a, b) => Math.abs(a - b) < 1e-7;
  const simV = v => { if(isInt(r6(v * 100))) return true; const q = frV(v); return q.d > 1 && q.d <= 12 && Math.abs(q.n / q.d - v) < 1e-7; };   // easy to write: 2 decimal places, or a small fraction
  const nT = v => { v = nrm(v); if(isInt(v)) return String(Math.round(v)); if(isInt(r6(v * 100))) return String(r6(v)); const q = frV(v); return q.d === 1 ? String(Math.round(v * 1e4) / 1e4) : `${q.n}/${q.d}`; };
  const nH = v => exH(nT(v)), nB = v => { const s = nT(v); return s.replace("-", MINUS); };
  const cT = a => { if(isInt(a)) return a === 1 ? "x" : a === -1 ? "-x" : `${Math.round(a)}x`; const q = frV(a), n = q.n; return `${n === 1 ? "x" : n === -1 ? "-x" : `${n}x`}/${q.d}`; };
  const sdT = (a, b, f) => a === 0 ? nT(b) : b === 0 ? cT(a) : (a < 0 && b > 0) || f ? `${nT(b)} ${a < 0 ? "-" : "+"} ${cT(Math.abs(a))}` : `${cT(a)} ${b < 0 ? "-" : "+"} ${nT(Math.abs(b))}`;
  const sT = S1 => { const t = sdT(S1.a, S1.b, S1.f); return S1.k > 1 ? `${S1.k}(${t})` : S1.q > 1 ? `(${t})/${S1.q}` : t; }, lT = L => [sT(L.l), sT(L.r)], lE = L => lT(L).join(" = "), lH = (L, o) => eqH(sT(L.l), sT(L.r), o);
  const vS = (S1, x) => nrm((S1.k || 1) * (S1.a * x + S1.b) / (S1.q || 1)), flat = S1 => ({ a:nrm(S1.a * (S1.k || 1) / (S1.q || 1)), b:nrm(S1.b * (S1.k || 1) / (S1.q || 1)) });
  function solX(L){ const p = flat(L.l), q = flat(L.r), a = p.a - q.a; return Math.abs(a) < 1e-9 ? null : nrm((q.b - p.b) / a); }
  function rdS(e){
    const t = E_(e); if(t.err) return { err:t.err }; const p = linE(t); if(!p) return { err:"Use a letter only once in each product, and don’t divide by it." }; const isX = z => z.t === "x", in1 = z => { const s = z.t === "b" ? z.e : z, q = linE(s); return s.t === "+" && q && q[0] && q[1] ? { a:nrm(q[0]), b:nrm(q[1]), f:s.L[0].e.t === "n" } : null; };
    if(t.t === "*" && t.a.t === "n" && isInt(t.a.v) && t.a.v > 1 && t.b.t === "b"){ const g = in1(t.b); if(g) return Object.assign(g, { k:t.a.v }); } if((t.t === "/" || t.t === ":") && t.b.t === "n" && isInt(t.b.v) && t.b.v > 1 && t.a.t === "b"){ const g = in1(t.a); if(g) return Object.assign(g, { q:t.b.v }); }
    return { a:nrm(p[0]), b:nrm(p[1]), f:t.t === "+" && t.L[0].e.t === "n" && t.L[0].s > 0 };
  }
  function mkL(s){ const p = Q_E(s); if(p.err) return p; const l = rdS(p[0]); if(l.err) return l; const r = rdS(p[1]); return r.err ? r : { l, r }; }
  /* one side, after a move. Taking 3 from 2(x + 3) writes the brackets out first: 2x + 3 */
  function opS(S1, m){
    const [o, n] = m, k = S1.k || 1, q = S1.q || 1, nw1 = (a, b, x) => Object.assign({ a:nrm(a), b:nrm(b), f:S1.f }, x || {});
    if(o === "w") return k > 1 || q > 1 ? nw1(S1.a * k / q, S1.b * k / q) : S1;
    if(o === "+" || o === "-" || o === "x"){ const z = k > 1 || q > 1 ? flat(S1) : S1, d = o === "+" ? n : o === "-" ? -n : 0; return nw1(z.a + (o === "x" ? n : 0), z.b + d); }
    if(o === "*") return q > 1 ? (q === n ? nw1(S1.a, S1.b) : nw1(S1.a * n / q, S1.b * n / q)) : k > 1 ? nw1(S1.a, S1.b, { k:k * n }) : nw1(S1.a * n, S1.b * n);
    return k > 1 ? (k % n === 0 ? nw1(S1.a, S1.b, k / n > 1 ? { k:k / n } : {}) : nw1(S1.a * k / n, S1.b * k / n)) : q > 1 ? nw1(S1.a, S1.b, { q:q * n }) : nw1(S1.a / n, S1.b / n);
  }
  const mvL = (L, m) => ({ l:m[2] === "r" ? L.l : opS(L.l, m), r:m[2] === "l" ? L.r : opS(L.r, m) });
  const bare = S1 => !(S1.k > 1) && !(S1.q > 1), isXs = S1 => bare(S1) && S1.a === 1 && S1.b === 0, isNs = S1 => S1.a === 0, solved = L => isXs(L.l) && isNs(L.r) || isXs(L.r) && isNs(L.l);
  function bestMv(L){
    if(solved(L)) return null; const { l, r } = L, g = !bare(l) ? "l" : !bare(r) ? "r" : "";
    if(g){ const S1 = L[g], O1 = L[g === "l" ? "r" : "l"]; if(S1.q > 1) return ["*", S1.q]; return O1.a === 0 && bare(O1) ? ["/", S1.k] : ["w", 0]; }
    if(l.a && r.a){ const c = Math.min(l.a, r.a); return ["x", nrm(-c)]; }
    const X = l.a ? l : r; if(!X.a) return null; if(X.a < 0) return ["x", nrm(-X.a)]; if(X.b) return X.b > 0 ? ["-", X.b] : ["+", -X.b]; const q = frV(X.a); return q.d > 1 ? ["*", q.d] : ["/", q.n];
  }
  function nMv(L){ let n = 0, z = L; for(; n < 9; n++){ const m = bestMv(z); if(!m) return solved(z) ? n : 99; z = mvL(z, m); } return n; }
  const mvT = m => { const [o, n] = m, a = nT(Math.abs(n)); return o === "+" ? `+ ${a}` : o === "-" ? `- ${a}` : o === "*" ? `× ${a}` : o === "/" ? `÷ ${a}` : o === "x" ? `${n > 0 ? "+" : "-"} ${cT(Math.abs(n))}` : "write it out"; };
  const mvH = m => m[0] === "w" ? "write out" : `<span class="nw">${m[0] === "+" || m[0] === "x" && m[1] > 0 ? "+" : m[0] === "*" ? "×" : m[0] === "/" ? "÷" : MINUS} ${exH0(m[0] === "x" ? cT(Math.abs(m[1])) : nT(Math.abs(m[1])))}</span>`, mvB = m => mvT(m).replace("-", MINUS).replace(/x/, "~x~");
  const invV = m => m[0] === "+" ? ["-", m[1]] : m[0] === "-" ? ["+", m[1]] : m[0] === "*" ? ["/", m[1]] : m[0] === "/" ? ["*", m[1]] : ["x", -m[1]];

  /* ---------------- the moves a class can choose from. o = { pic: in words for the scales, n: how many } ---------------- */
  const bagN = n => n === 1 ? "a bag" : `${wN(n)} bags`;
  function mvW(m, pic){
    const [o, n, sd] = m, w = sd ? `the ${sd === "l" ? "left" : "right"} pan only` : "both pans", h = mvH(m); if(o === "w") return pic ? "Take the rings away" : "Write the brackets out";
    if(!pic || !isInt(n)) return `${h} on ${sd ? `the ${sd === "l" ? "left" : "right"} side only` : "both sides"}`;
    if(o === "-") return `Take ${n} off ${w}`; if(o === "+") return `Put ${n} more on ${w}`; if(o === "x") return n < 0 ? `Take ${bagN(-n)} off ${w}` : `Put ${bagN(n)} on ${w}`; if(o === "/") return n === 2 ? `Halve ${w}` : `Share ${w} into ${n} equal groups`; return n === 2 ? `Double ${w}` : `Put ${n} times as much on ${w}`;
  }
  function optM(L, o){
    o = o || {}; const pic = o.pic, d0 = nMv(L), v = solX(L), out = [], seen = new Set(), { l, r } = L, whole = S1 => isInt(S1.a) && isInt(S1.b), nice = whole(l) && whole(r), side = o.pic ? "pan" : "side", sc = o.page ? "Both sides are still the same" : "The scales stay level", big = Math.max(0, d0 - 1);
    const add = (m, w) => { if(!m || m[1] === 0 && m[0] !== "w") return; const L2 = mvL(L, m), key = JSON.stringify(m); if(seen.has(key) || lE(L2) === lE(L) && m[0] !== "w") return; let k; if(m[2]){ if(eq0(vS(L2.l, v), vS(L2.r, v))) return; k = "x"; } else { const d = nMv(L2), mess = nice && !(whole(L2.l) && whole(L2.r)) && !(solved(L2)) && [L2.l, L2.r].some(z => !isInt(z.b) && z.a !== 0); if(d > 8) return; k = d < d0 && !mess ? "g" : "a"; if(typeof w === "function") w = w(k, L2, d, mess); } seen.add(key); out.push({ m, k, t:mvW(m, pic), w, L2 }); };
    const gd = (yes, no) => (k, L2, d, mess) => k === "g" ? `Yes: ${yes}` : mess ? `${sc}, so it is allowed. But ${o.page || !pic ? "the numbers don’t divide equally" : "some blocks are left over and would have to be cut"}. Carry on from here, or choose again.` : `${sc}, so it is allowed. ${no} Carry on from here, or choose again.`;
    const one = `Only one side changed, so ${o.page ? "they aren’t the same any more" : "the scales tip"}.`, m1 = bestMv(L); if(!m1) return [];
    const X = l.a ? "l" : "r", O1 = X === "l" ? "r" : "l", Sx = L[X], both = l.a !== 0 && r.a !== 0, g = !bare(l) ? "l" : !bare(r) ? "r" : "", last = d0 === 1, xb = `${last ? "now x is by itself" : "that is one move closer"}`;
    if(g && L[g].k > 1){ const k = L[g].k, b = L[g].b; const ob = L[g === "l" ? "r" : "l"], xo = ob.a !== 0; if(xo) add(["w", 0], (kk, L2) => `Yes: ${lH(L2)} says the same thing, and now you can see every part.`); add(["/", k], gd(`both sides are shared into ${k} equal groups, and one group is ${exH(sdT(L[g].a, b, L[g].f))}.`, xo ? "But x is on both sides, so that doesn’t get you closer." : "It isn’t any closer.")); if(!xo) add(["w", 0], (kk, L2) => `Yes, you can: ${lH(L2)} says the same thing. It takes one more move this way.`); add(b > 0 ? ["-", b] : ["+", -b], gd("", `But there are ${k} lots of ${exH(nT(b))}, and one lot is still there.`)); add(["/", k, g], one); return fix(out, o); }
    if(g){ const q = L[g].q; add(["*", q], gd(`${q} lots of a ${partW(q)} make a whole one.`, "")); add(["*", q, g], one); add(["/", q], gd("", `But now the left side is divided twice.`)); { const b = L[g].b; add(b > 0 ? ["-", b] : ["+", -b], (kk, L2) => `${sc}, so it is allowed. But the ${nH(Math.abs(b))} is divided by ${q} too, so that gives ${lH(L2)}. Carry on from here, or choose again.`); } return fix(out, o); }
    if(both){
      const c = -m1[1], lo = l.a <= r.a ? "l" : "r", hi = lo === "l" ? "r" : "l", bg = pic ? bagN(Math.abs(c)) : exH(cT(Math.abs(c)));
      add(m1, gd(c > 0 ? `now x is only on the ${hi === "l" ? "left" : "right"}.` : `${exH(cT(c))} and ${exH(cT(-c))} make 0, so x is only on the ${hi === "l" ? "left" : "right"} now.`, ""));
      add([m1[0], m1[1], hi], one); const n1 = [L.l.b, L.r.b].filter(z => z); if(L[hi].b) add(L[hi].b > 0 ? ["-", L[hi].b] : ["+", -L[hi].b], gd(`you can start with the numbers too. ${cap(xb)}.`, "")); add(["x", -m1[1]], gd("", `But now there ${pic ? "are even more bags" : "is even more x"} on both sides.`)); if(n1.length) add(n1[0] > 0 ? ["+", n1[0]] : ["-", -n1[0]], gd("", "But x is still on both sides, and the numbers are bigger.")); add(["x", 1], gd("", "But x is still on both sides.")); return fix(out, o);
    }
    const n = Sx.b, a = Sx.a, q = frV(a), t = L[O1].b, xs = pic ? a === 1 || q.d > 1 && q.n === 1 ? "the bag is" : "the bags are" : `${exH(cT(a))} is`, by = pic && !/^the bags/.test(xs) || !pic ? "itself" : "themselves";
    if(a < 0){ const A = -a; add(m1, gd(`${exH(cT(a))} and ${exH(cT(A))} make 0, so there is nothing to take away any more.`, "")); add(["x", A, X], one); if(n) add(n > 0 ? ["-", n] : ["+", -n], gd(xb + ".", `But that leaves ${exH(cT(a))}, and you want x.`)); if(t) add(t > 0 ? ["-", t] : ["+", -t], gd(`that works too. ${cap(xb)}.`, "But x is still being taken away.")); add(["x", a], gd("", "But now even more x is taken away.")); return fix(out, o); }
    if(n){
      const N = Math.abs(n), p = n > 0; add(m1, gd(p ? (pic && t >= 0 && t < n ? `there ${t === 1 ? "is" : "are"} only ${t} on the ${O1 === "l" ? "left" : "right"}, so put ${wN(n)} −1 tiles on both pans. It is still level.` : `${xs} by ${by} now.`) : pic ? `each 1 makes a zero pair with a −1.` : `${exH(`${nT(n)} + ${nT(N)}`)} is 0, so ${xs} by ${by} now.`, ""));
      add([m1[0], m1[1], X], one); add(p ? ["+", n] : ["-", N], gd("", p ? (pic ? `But now there are ${nT(2 * n)} with the ${a === 1 || q.d > 1 ? "bag" : "bags"}, and you want none.` : `But now ${nH(2 * n)} is added to ${exH(cT(a))}, and you want ${exH(cT(a))} by itself.`) : `But now ${nH(2 * N)} is taken from ${exH(cT(a))}, not just ${nH(N)}.`));
      if(q.d > 1) add(["*", q.d], gd(`you can multiply first, if you multiply every part.`, "")); else if(a > 1) add(["/", a], gd(`everything shares equally here, so you can share first.`, "")); if(N > 1 && isInt(N)) add([m1[0], N - 1], gd("", `But 1 is still ${p ? "there" : "taken away"}.`)); return fix(out, o);
    }
    if(q.d > 1){ add(m1, gd(`${q.d} of them make a whole ${pic ? "bag" : exH(cT(q.n))}.`, "")); add(["*", q.d, X], one); add(["/", q.d], gd("", `But now it is an even smaller part of ${pic ? "a bag" : "x"}.`)); add(["-", q.d], gd("", `But taking ${q.d} away doesn’t undo dividing by ${q.d}.`)); return fix(out, o); }
    add(m1, gd(`one group is x, so now you know what x is.`, "")); add(["/", a, X], one); add(["-", a], gd("", `But ${exH(cT(a))} is ${a} times x, and taking ${a} away doesn’t undo that.${pic ? ` There are no 1s with the bags, so it puts −1 tiles there.` : ""}`)); add(["*", a], gd("", `But now there are ${pic ? `${a * a} bags` : exH(cT(a * a))}, not 1.`)); return fix(out, o);
  }
  /* the best move first, then another that helps, one that is allowed, one that isn’t */
  function fix(out, o){ const G1 = out.filter(z => z.k === "g"), A = out.filter(z => z.k === "a"), X = out.filter(z => z.k === "x"), n = o.n || 3; const P = n > 3 ? [G1[0], X[0], A[0], G1[1] || A[1]] : [G1[0], X[0], o.alt && G1[1] || A[0] || G1[1]]; if(!G1.length){ P[0] = A[0]; P[2] = A[1]; P[3] = A[2]; } const N = { g:0, a:0, x:0 }; return P.filter(Boolean).map(z => Object.assign({ id:z.k + N[z.k]++ }, z)); }

  /* ---------------- what is often written on the next line instead ---------------- */
  function wrongL(L, m, L2){
    const v = solX(L), [o, n] = m, out = [], seen = new Set([lE(L2)]), H = z => exH(nT(z)), both = [["l", "left"], ["r", "right"]], num = L.r.a === 0 && bare(L.r) ? "r" : L.l.a === 0 && bare(L.l) ? "l" : "", oth = num === "l" ? "r" : "l";
    const add = (z, w) => { const k = lE(z); if(seen.has(k) || eq0(vS(z.l, v), vS(z.r, v)) || out.length > 2) return; seen.add(k); out.push({ L:z, w }); }, put = (s, x) => Object.assign({ l:L2.l, r:L2.r }, { [s]:x });
    if(num){
      const t = L[num].b, w = L2[num].b, S1 = x => ({ a:0, b:nrm(x) });
      if((o === "-" || o === "+") && L[num].b !== 0 && w < 0) add(put(num, S1(-w)), `${exH(`${nT(t)} ${o} ${nT(n)}`)} goes past 0. It is ${H(w)}, not ${H(-w)}.`);
      if(o === "/") { if(L2[oth].b && L[oth].b && bare(L[oth])) add(put(oth, { a:L2[oth].a, b:L[oth].b }), `The ${H(L[oth].b)} has to be shared as well.`); add(put(num, S1(t - n)), `That takes ${n} away on the ${num === "l" ? "left" : "right"}. It should be ÷ ${n}.`); add(put(num, S1(t)), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Do the same to both.`); }
      else if(o === "*") { if(L2[oth].b && L[oth].b && bare(L[oth])) add(put(oth, { a:L2[oth].a, b:L[oth].b }), `The ${H(L[oth].b)} has to be multiplied as well.`); add(put(num, S1(t + n)), `That adds ${n}. It should be × ${n}.`); add(put(num, S1(t)), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Do the same to both.`); add(put(num, S1(t / n)), `That divides by ${n}. It should be × ${n}.`); }
      else if(o === "-" || o === "+") { add(put(num, S1(o === "-" ? t + n : t - n)), `That ${o === "-" ? "adds" : "takes"} ${H(n)} on the ${num === "l" ? "left" : "right"}. It should be ${o === "-" ? "taken away" : "added"}, the same as on the other side.`); add(put(num, S1(t)), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Do the same to both.`); add(put(num, S1(w + 1)), `Work out ${exH(`${nT(t)} ${o} ${nT(n)}`)} again.`); }
      else if(o === "x"){ add(put(num, L[num]), `The ${num === "l" ? "left" : "right"} side hasn’t changed. Put ${exH(cT(Math.abs(n)))} on both.`); add(put(num, { a:-n, b:L[num].b }), `It is + on one side, so it is + on the other.`); }
      else if(o === "w"){ add(put(oth, { a:L2[oth].a, b:L[oth].b }), `There are ${L[oth].k} lots of ${H(L[oth].b)} too.`); }
    } else {
      both.forEach(([s, w]) => { if(o === "x"){ add(put(s, Object.assign({}, L[s])), `The ${w} side still has its ${exH(cT(L[s].a))}. Do the same to both.`); } else add(put(s, Object.assign({}, L[s])), `The ${w} side hasn’t changed. Do the same to both.`); });
      if(o === "x") both.forEach(([s, w]) => add(put(s, { a:nrm(L[s].a - n), b:L[s].b }), `On the ${w}, the bags were ${n < 0 ? "added, not taken off" : "taken off, not added"}.`));
      if(o === "-" || o === "+") both.forEach(([s, w]) => add(put(s, { a:L[s].a, b:nrm(L[s].b + (o === "-" ? n : -n)) }), `On the ${w}, that ${o === "-" ? "adds" : "takes"} ${H(n)}. It should be the same on both sides.`));
    }
    return out;
  }


  /* ================= relate/eqline.js: an equation as one place on a double number line (Stage 4 Equations, 28 December 2026) =================
     After solve.js. The same picture as the double number line tools: one line, the left side written above it and the right side below. An equation is one place, because both sides are the same number.
     A picture is a state { L the line it shows, v the number that works, m, L2, ph }: ph 0 one place · ph 1 the move m, above and below, to the place of L2 · ph 2 not an equation any more: the two sides are two places.
       lnX(sp, b, A, B, t, o)  on its way from state A to state B. Places are to scale: − and + from one place to the other, × and ÷ measured from 0 */
  const lnTop = L => exK(sT(L.l)), lnBot = L => exK(sT(L.r));
  const hdA = (x, y, dx, dy, r) => { const L = Math.hypot(dx, dy) || 1, a = dx / L, c = dy / L, p = (s) => `${f1(x - r * (a * .86 - s * c * .5))} ${f1(y - r * (c * .86 + s * a * .5))}`; return `M${p(1)}L${f1(x)} ${f1(y)}L${p(-1)}`; };   // an open arrowhead that points along (dx, dy)
  function lnGeo(b, N){
    const u = G.u, xa = b.x + b.w * .17, xb = b.x + b.w * .83, mid = b.x + b.w / 2; if(!N.ph) return { o:mid };
    const p = vS(N.L.l, N.v), q = vS(N.L2.l, N.v), mul = N.m[0] === "*" || N.m[0] === "/"; let lo, hi; if(mul){ lo = Math.min(0, p, q); hi = Math.max(0, p, q); } else { lo = Math.min(p, q); hi = Math.max(p, q); const g = hi - lo; if(lo > 0 && lo <= g * .3) lo = 0; if(hi < 0 && hi >= -g * .3) hi = 0; }
    if(hi - lo < 1e-9) return { o:mid, n:mid, flat:true }; const X = v => xa + (v - lo) / (hi - lo) * (xb - xa); return { o:X(p), n:X(q), z:lo <= 0 && hi >= 0 ? X(0) : null, p, q, lo, hi, X, mul };
  }
  function lnPt(sp, key, x, y, L, op, o){
    if(op < .01) return; const u = o.u || G.u, K = lnTop(L), J = lnBot(L), fr = z => z.some(p => p[0] === "f"), f0 = Math.min(u * 1.75, ...[K, J].map(k => u * 1.75 * (o.w || 1e4) / Math.max(1, rowW(k, u * 1.75)))); sp.push(rawS(key + "k", `<path d="M${f1(x)} ${f1(y - u * .95)}V${f1(y + u * .95)}" stroke="${COL.line}" stroke-width="4" stroke-linecap="round"/>`, { z:2, o:op }));
    const cx = k => { const w = rowW(k, f0) / 2; return clamp(x, o.x0 + w, o.x1 - w); }; rowE(sp, key + "t", cx(K), y - u * (fr(K) ? 2.15 : 1.6), K, f0, { c:COL.start, o:op }); rowE(sp, key + "b", cx(J), y + u * (fr(J) ? 2.85 : 2.65), J, f0, { c:COL.ans, o:op });
  }
  function lnX(sp, b, A, B, t, o){
    o = o || {}; const u = Math.min(G.u, b.h / 11.7), op = o.o == null ? 1 : o.o; if(op < .01) return; const y = b.y + b.h * .5, E = { x0:b.x + 2, x1:b.x + b.w - 2, w:b.w * .5, u };   // u: a fraction with a jump above and below it still fits
    sp.push(rawS("lnl", `<path d="M${f1(b.x + u * .4)} ${f1(y)}H${f1(b.x + b.w - u * .4)}" stroke="${COL.line}" stroke-width="3.4" stroke-linecap="round"/>`, { z:1, o:op }));
    const nm = op * lerp(A.ph === 1 ? 0 : 1, B.ph === 1 ? 0 : 1, t); if(b.w > G.u * 26 && nm > .01){ capS(sp, "lnA", b.x + u * .5, y - u * 1.1, "left side", { a:"start", fs:G.u * .86, c:COL.start, o:nm }); capS(sp, "lnB", b.x + u * .5, y + u * 1.75, "right side", { a:"start", fs:G.u * .86, c:COL.ans, o:nm }); }
    const same = (p, q) => p === q || p && q && p.ph === q.ph && lE(p.L) === lE(q.L) && (p.ph !== 1 || lE(p.L2) === lE(q.L2) && mvT(p.m) === mvT(q.m)); if(t >= 1 || same(A, B)){ one(B, 1, 1, "a"); return; }
    if(!A.ph && B.ph === 1 && lE(A.L) === lE(B.L)){ one(B, 1, t, "a", lnGeo(b, A).o); return; }
    if(A.ph === 1 && !B.ph && lE(A.L2) === lE(B.L)){ const g = lnGeo(b, A), z = lnGeo(b, B).o; one(A, 1 - seg(t, 0, .4), 1, "a", null, true); lnPt(sp, "lnn", lerp(g.n, z, ease(seg(t, .1, 1))), y, B.L, op, E); return; }
    one(A, 1 - seg(t, 0, .45), 1, "a"); one(B, seg(t, .45, 1), 1, "b");
    function one(N, q, t, k, from, noN){
      if(q < .01) return; if(N.ph === 2){ const p = vS(N.L.l, N.v), r = vS(N.L.r, N.v), d = clamp((r - p) / 12, -1, 1), g = (Math.abs(d) * .3 + .08) * b.w * Math.sign(d), c = b.x + b.w / 2; [[-1, c - g / 2, lnTop(N.L), COL.start], [1, c + g / 2, lnBot(N.L), COL.ans]].forEach(([s, x, K, cl], i) => { const f = Math.min(u * 1.75, u * 1.75 * b.w * .4 / Math.max(1, rowW(K, u * 1.75))); sp.push(rawS("ln2" + i + k, `<path d="M${f1(x)} ${f1(y)}V${f1(y + s * u * 1.1)}" stroke="${COL.unk}" stroke-width="4" stroke-linecap="round"/>`, { z:2, o:q * op })); rowE(sp, "ln3" + i + k, x, y + (s < 0 ? -u * 1.6 : u * 2.65), K, f, { c:cl, o:q * op }); }); return; } const g = lnGeo(b, N); if(g.flat){ lnPt(sp, "lnn", g.n, y, N.L2, q * op, E); return; } const oo = q * op, t1 = from == null ? 1 : ease(seg(t, 0, .35)), xo = from == null ? g.o : lerp(from, g.o, t1), ta = from == null ? 1 : seg(t, .3, .85), tn = from == null ? 1 : seg(t, .7, 1); lnPt(sp, "lno" + k, xo, y, N.L, oo, E); if(!N.ph) return; if(!noN) lnPt(sp, "lnn", g.n, y, N.L2, oo * tn, E);
      const c = COL.times, dn = Math.abs(g.hi - g.lo); let s = "";
      if(!g.mul && isInt(g.p) && isInt(g.q) && dn <= 24) for(let v = Math.ceil(g.lo); v <= g.hi; v++) s += `<path d="M${f1(g.X(v))} ${f1(y - u * .38)}v${f1(u * .76)}" stroke="${COL.soft}" stroke-width="2"/>`;
      if(g.mul){ const n = N.m[1], un = N.m[0] === "/" ? g.q : g.p, w = Math.abs(g.X(un) - g.X(0)), d = un < 0 ? -1 : 1; for(let i = 0; i < n; i++) s += `<ellipse cx="${f1(g.X(0) + d * (i + .5) * w)}" cy="${f1(y)}" rx="${f1(w / 2 - 1.5)}" ry="${f1(u * .72)}" fill="${i ? "#f8fafc" : "#ede9fe"}" stroke="${COL.soft}" stroke-width="1.7" stroke-dasharray="5 4"/><path d="M${f1(g.X(0) + d * (i + 1) * w)} ${f1(y - u * .38)}v${f1(u * .76)}" stroke="${COL.soft}" stroke-width="2"/>`; }
      if(s) sp.push(rawS("lns" + k, s, { z:0, o:oo * ta })); const hw = z => Math.max(rowW(lnTop(z), u * 1.75), rowW(lnBot(z), u * 1.75)) / 2 + u * .9; if(g.z != null && Math.abs(g.z - g.o) > hw(N.L) && Math.abs(g.z - g.n) > hw(N.L2)){ sp.push(rawS("lnz" + k, `<path d="M${f1(g.z)} ${f1(y - u * .7)}v${f1(u * 1.4)}" stroke="${COL.line}" stroke-width="3" stroke-linecap="round"/>`, { z:1, o:oo * ta })); [[-1.6, "t"], [2.65, "b"]].forEach(([d, j]) => sp.push(txS("lnz" + j + k, g.z, y + u * d, "0", { fs:u * 1.5, c:COL.muted, fix:true, own:true, o:oo * ta }))); }
      const lab = mvB(N.m), fs = u * 1.12, w = txW(lab, fs) + u * .95, x0 = g.o, x1 = lerp(g.o, g.n, ta), hh = Math.min(u * 1.1, Math.abs(g.n - g.o) * .3), tall = [N.L, N.L2].some(z => lnTop(z).concat(lnBot(z)).some(p => p[0] === "f")); if(ta > .02) [-1, 1].forEach(d => { const Y = y + d * u * (tall ? 4.2 : 3.6), xm = (g.o + g.n) / 2; sp.push(rawS("lna" + d + k, `<path d="M${f1(x0)} ${f1(Y)}Q${f1((x0 + x1) / 2)} ${f1(Y + d * hh * 1.4)} ${f1(x1)} ${f1(Y)}" fill="none" stroke="${c}" stroke-width="2.8"/>${ta > .9 ? `<path d="${hdA(x1, Y, (x1 - x0) / 2, -d * hh * 1.4, u * .62)}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>` : ""}`, { z:2, o:oo }));
        const py = Y + d * hh * .7; sp.push(rawS("lnp" + d + k, `<rect x="${f1(xm - w / 2)}" y="${f1(py - fs * .75)}" width="${f1(w)}" height="${f1(fs * 1.5)}" rx="${f1(fs * .75)}" fill="#f5f3ff" stroke="${c}" stroke-width="2"/>`, { z:3, o:oo * seg(ta, .5, 1) })); sp.push(txS("lnq" + d + k, xm, py + fs * .34, lab, { fs, c, fix:true, own:true, halo:false, z:4, o:oo * seg(ta, .5, 1) })); });
    }
  }


  /* =====================================================================
     THE QUESTIONS. sty: how it is drawn: "blocks" every 1, "weights" with numbers, "page" the working only
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], near0 = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const nw = t => `<span class="nw">${t}</span>`, plain0 = h => String(h).replace(/<span class="fd">/g, "/").replace(/<[^>]+>/g, ""), low1 = z => z.charAt(0).toLowerCase() + z.slice(1);
  const LX = c => `<span class="nw eqn"><i class="lv xL">${c || "x"}</i></span>`, X1 = LX("x");
  const eqS = (l, r) => `${l} = ${r}`, flip = (l, r, p) => Math.random() < (p == null ? .22 : p) ? eqS(r, l) : eqS(l, r), Sd = (a, b, f) => sdT(nrm(a), nrm(b), f), Q1 = (s, sty) => ({ s, sty });
  /* n: how many moves the shortest way takes. Up to two at Stage 4 */
  const goodQ = (q, n, t) => { const L = mkL(q.s); if(L.err || nMv(L) !== n) return false; const v = solX(L); return v != null && v !== 1 && Math.abs(v) <= 60 && isInt(r6(v * 100)) && (t == null || t(v, L)); };
  const mk = (n, f, alt, t) => until(f, q => goodQ(q, n, t), alt);
  function mk1(l){
    if(l === "sweet") return mk(1, () => { if(Math.random() < .55){ const b = rnd(2, 6), v = rnd(2, 8); return Q1(flip(Sd(1, b), nT(v + b)), "blocks"); } const a = rnd(2, 4), v = rnd(2, 5); return Q1(flip(Sd(a, 0), nT(a * v)), "blocks"); }, Q1("x + 3 = 8", "blocks"), (v, L) => Math.max(L.l.b, L.r.b) <= 15);
    if(l === "mild") return mk(1, () => { if(Math.random() < .6){ const b = rnd(2, 5), r = rnd(1, 7); return Q1(flip(Sd(1, -b), nT(r)), "blocks"); } const k = rnd(2, 4), r = rnd(2, 5); return Q1(flip(Sd(1 / k, 0), nT(r)), "blocks"); }, Q1("x - 3 = 5", "blocks"), (v, L) => v <= 16);
    if(l === "med") return pick([() => mk(1, () => { const b = rnd(11, 38), v = rnd(6, 45); return Q1(flip(Sd(1, Math.random() < .5 ? b : -b), nT(Math.random() < .5 ? v + b : v)), "weights"); }, Q1("x + 17 = 42", "weights"), v => v > 1),
      () => mk(1, () => { const a = pick([2, 2, 4, 5]), v = a === 5 ? rnd(6, 22) / 5 : a === 4 ? rnd(5, 26) / 4 : rnd(3, 15) / 2; return Q1(flip(Sd(a, 0), nT(a * v)), "weights"); }, Q1("2x = 7", "weights"), v => !isInt(v)),
      () => mk(1, () => { const b = rnd(4, 8), r = rnd(1, b - 2); return Q1(Sd(1, b) + " = " + r, "blocks"); }, Q1("x + 6 = 2", "blocks"), v => v < 0), () => mk(1, () => { const b = rnd(4, 8), r = rnd(1, b - 2); return Q1(Sd(1, b) + " = " + r, "blocks"); }, Q1("x + 6 = 2", "blocks"), v => v < 0),
      () => mk(1, () => { const k = rnd(3, 6), r = rnd(4, 12); return Q1(flip(Sd(1 / k, 0), nT(r)), "weights"); }, Q1("x/4 = 6", "weights"), v => v <= 60)])();
    return pick([() => mk(1, () => Q1(`x - ${rnd(2, 9)} = -${rnd(3, 12)}`, "page"), Q1("x - 3 = -7", "page"), v => v !== 0), () => mk(1, () => Q1(`x + ${rnd(4, 14)} = ${pick([-1, 1]) * rnd(1, 9)}`, "page"), Q1("x + 9 = 4", "page"), v => v < 0), () => mk(1, () => Q1(`${pick([2, 4, 5, 6])}x = -${rnd(4, 30)}`, "page"), Q1("4x = -10", "page"), v => isInt(r6(v * 10))), () => mk(1, () => Q1(`x/${rnd(2, 6)} = -${rnd(2, 9)}`, "page"), Q1("x/3 = -2", "page")), () => mk(1, () => Q1(`x ${pick(["+", "-"])} ${rnd(1, 6)}.5 = ${rnd(2, 12)}`, "page"), Q1("x - 2.5 = 4", "page"))])();
  }
  function mk2(l){
    if(l === "sweet") return mk(2, () => { const a = rnd(2, 3), b = rnd(1, 5), v = rnd(2, 5); return Q1(flip(Sd(a, b), nT(a * v + b), .15), "blocks"); }, Q1("3x + 2 = 14", "blocks"), (v, L) => Math.max(L.l.b, L.r.b) <= 18);
    if(l === "mild") return Math.random() < .55 ? mk(2, () => { const a = rnd(2, 6), b = rnd(2, 12), v = rnd(3, 9), f = Math.random() < .25; return Q1(flip(Sd(a, b, f), nT(a * v + b)), "weights"); }, Q1("4x + 9 = 33", "weights"), (v, L) => Math.max(L.l.b, L.r.b) > 18) : mk(2, () => { const a = rnd(2, 3), b = rnd(2, 4), v = rnd(2, 5); return Q1(Sd(a, -b) + " = " + (a * v - b), "blocks"); }, Q1("2x - 3 = 5", "blocks"), (v, L) => L.r.b >= 1 && L.r.b <= 11);
    if(l === "med") return pick([() => mk(2, () => { const k = rnd(2, 5), r = rnd(2, 9), b = pick([-1, 1, 1]) * rnd(2, 9); return Q1(flip(Sd(1 / k, b), nT(r + b)), "weights"); }, Q1("x/3 + 4 = 9", "weights"), (v, L) => (L.l.a ? L.r.b : L.l.b) > 0),
      () => mk(2, () => { const k = rnd(2, 4), b = rnd(2, 6), v = rnd(2, 7); return Q1(`${k}(x + ${b}) = ${k * (v + b)}`, k * (v + b) <= 24 ? "blocks" : "weights"); }, Q1("2(x + 3) = 14", "blocks")), () => mk(2, () => { const k = rnd(2, 4), b = rnd(2, 6), v = rnd(2, 7); return Q1(`${k}(x + ${b}) = ${k * (v + b)}`, k * (v + b) <= 24 ? "blocks" : "weights"); }, Q1("3(x + 2) = 18", "blocks")),
      () => mk(2, () => { const a = pick([2, 2, 4]), v = rnd(1, 7) + .5, b = pick([-1, 1]) * rnd(1, 9); return Q1(flip(Sd(a, b), nT(a * v + b)), "weights"); }, Q1("2x + 3 = 10", "weights"), (v, L) => (L.l.a ? L.r.b : L.l.b) > 0),
      () => mk(2, () => { const a = rnd(2, 5), v = -rnd(2, 5), b = rnd(8, 24); return Q1(Sd(a, b) + " = " + (a * v + b), "weights"); }, Q1("3x + 10 = 4", "weights"), (v, L) => L.r.b >= 0)])();
    return pick([() => mk(2, () => { const q = rnd(2, 5), b = pick([-1, 1]) * rnd(1, 9), r = rnd(2, 9); return Q1(`(${Sd(1, b)})/${q} = ${r}`, "page"); }, Q1("(x + 3)/2 = 5", "page")), () => mk(2, () => { const b = rnd(8, 20), r = rnd(2, 15); return Q1(`${b} - x = ${r}`, "page"); }, Q1("10 - x = 4", "page"), v => v !== 0),
      () => mk(2, () => { const a = rnd(2, 6), v = pick([-1, -1, 1]) * (rnd(1, 9) + pick([0, 0, .5])), b = pick([-1, 1]) * rnd(2, 12); return Q1(Sd(a, b) + " = " + nT(a * v + b), "page"); }, Q1("5x - 3 = -18", "page"), v => v < 0 || !isInt(v)), () => mk(2, () => { const k = pick([2, 4]), b = rnd(2, 7), t = k * rnd(1, 8) + k / 2; return Q1(`${k}(${Sd(1, pick([-1, 1]) * b)}) = ${t}`, "page"); }, Q1("4(x - 2) = 10", "page")),
      () => mk(2, () => { const k = rnd(2, 5), r = -rnd(2, 6), b = rnd(2, 12); return Q1(`${Sd(1 / k, b)} = ${r + b}`, "page"); }, Q1("x/2 + 5 = 1", "page"))])();
  }
  function mk3(l){
    if(l === "sweet") return mk(2, () => { const c = rnd(1, 2), a = c + rnd(2, 3), v = rnd(2, 5); return Q1(flip(Sd(a, 0), Sd(c, (a - c) * v)), "blocks"); }, Q1("3x = x + 8", "blocks"), (v, L) => Math.max(L.l.b, L.r.b) <= 12);
    if(l === "mild") return Math.random() < .5 ? mk(2, () => { const c = rnd(2, 6), v = rnd(3, 9), b = rnd(1, 9), d = v + b; return Q1(flip(Sd(c + 1, b), Sd(c, d)), "weights"); }, Q1("5x + 2 = 4x + 9", "weights")) : mk(2, () => { const c = rnd(1, 3), a = c + rnd(2, 4), v = rnd(3, 9); return Q1(flip(Sd(a, 0), Sd(c, (a - c) * v), .4), "weights"); }, Q1("x + 27 = 4x", "weights"), (v, L) => Math.max(L.l.b, L.r.b) > 12);
    if(l === "med") return pick([() => mk(2, () => { const c = rnd(1, 4), a = c + rnd(2, 4), v = -rnd(2, 6); return Q1(flip(Sd(a, 0), Sd(c, (a - c) * v)), "weights"); }, Q1("5x = 2x - 12", "weights")), () => mk(2, () => { const c = rnd(1, 4), a = c + pick([2, 2, 4]), v = rnd(1, 6) + .5; return Q1(flip(Sd(a, 0), Sd(c, (a - c) * v)), "weights"); }, Q1("6x = 2x + 10", "weights")),
      () => mk(2, () => { const c = rnd(1, 5), b = -rnd(1, 9), v = rnd(2, 12); return Q1(flip(Sd(c + 1, b), Sd(c, v + b)), "weights"); }, Q1("3x - 4 = 2x + 1", "weights"), (v, L) => L.l.b && L.r.b)])();
    return pick([() => mk(2, () => { const a = rnd(2, 5), v = rnd(2, 6); return Q1(`${(a + 1) * v} - x = ${a}x`, "page"); }, Q1("8 - x = 3x", "page")), () => mk(2, () => { const c = rnd(1, 5), b = pick([-1, 1]) * rnd(1, 9), v = -rnd(2, 9); return Q1(eqS(Sd(c, b), Sd(c + 1, b - v)), "page"); }, Q1("2x - 5 = 3x + 1", "page"), (v, L) => L.l.b && L.r.b), () => mk(2, () => { const c = rnd(1, 4), a = c + pick([2, 4, 5]), t = -rnd(3, 24); return Q1(flip(Sd(a, 0), Sd(c, t)), "page"); }, Q1("6x = 2x - 10", "page"), v => isInt(r6(v * 10)))])();
  }
  function mk4(l){
    if(l === "sweet") return Math.random() < .5 ? mk(1, () => { const b = rnd(2, 6), v = rnd(3, 8); return Q1(Sd(1, b) + " = " + (v + b), "blocks"); }, Q1("x + 3 = 8", "blocks")) : mk(1, () => { const a = rnd(2, 4), v = rnd(2, 5); return Q1(Sd(a, 0) + " = " + a * v, "blocks"); }, Q1("3x = 12", "blocks"));
    if(l === "mild") return mk(2, () => { const a = rnd(2, 4), b = rnd(2, 5), v = rnd(2, 5); return Q1(Sd(a, b) + " = " + (a * v + b), "blocks"); }, Q1("2x + 3 = 11", "blocks"), (v, L) => L.r.b <= 20);
    if(l === "med") return pick([() => mk(1, () => { const b = rnd(4, 8), r = rnd(1, b - 2); return Q1(Sd(1, b) + " = " + r, "blocks"); }, Q1("x + 6 = 2", "blocks")), () => mk(1, () => { const k = rnd(2, 4), r = rnd(2, 5); return Q1(Sd(1 / k, 0) + " = " + r, "blocks"); }, Q1("x/3 = 4", "blocks")), () => mk(2, () => { const a = rnd(2, 3), b = rnd(2, 4), v = rnd(2, 5); return Q1(Sd(a, -b) + " = " + (a * v - b), "blocks"); }, Q1("2x - 3 = 5", "blocks"), (v, L) => L.r.b > 0)])();
    return pick([() => mk(2, () => { const c = rnd(1, 2), a = c + rnd(2, 3), v = rnd(2, 5); return Q1(Sd(a, 0) + " = " + Sd(c, (a - c) * v), "blocks"); }, Q1("3x = x + 8", "blocks")), () => mk(1, () => { const a = pick([2, 4]), v = rnd(1, 6) + .5; return Q1(Sd(a, 0) + " = " + nT(a * v), "weights"); }, Q1("2x = 7", "weights")), () => mk(2, () => { const a = rnd(2, 4), v = -rnd(2, 4), b = rnd(6, 16); return Q1(Sd(a, b) + " = " + (a * v + b), "weights"); }, Q1("3x + 10 = 4", "weights"), (v, L) => L.r.b >= 0)])();
  }

  let lastL = "", lastK = "";
  const FIRST = {
    1:{ sweet:Q1("x + 3 = 8", "blocks"), mild:Q1("x - 3 = 5", "blocks"), med:Q1("x + 6 = 2", "blocks"), spicy:Q1("4x = -10", "page") },
    2:{ sweet:Q1("3x + 2 = 14", "blocks"), mild:Q1("4x + 9 = 33", "weights"), med:Q1("2(x + 3) = 14", "blocks"), spicy:Q1("10 - x = 4", "page") },
    3:{ sweet:Q1("3x = x + 8", "blocks"), mild:Q1("5x + 2 = 4x + 9", "weights"), med:Q1("5x = 2x - 12", "weights"), spicy:Q1("8 - x = 3x", "page") },
    4:{ sweet:Q1("x + 3 = 8", "blocks"), mild:Q1("2x + 3 = 11", "blocks"), med:Q1("x + 6 = 2", "blocks"), spicy:Q1("3x = x + 8", "blocks") }
  };
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? Object.assign({}, FIRST[t][l]) : [mk1, mk2, mk3, mk4][t - 1](l); return Object.assign({ tab:t, l }, q); }
  /* the shape of an equation, so that two in a row are different kinds */
  const kSig = q => q.s.replace(/\d+(\.\d+)?/g, m => /\./.test(m) ? "d" : "n");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 6; i++){ q = atLev(t, l); if(kSig(q) !== lastK) break; } lastK = kSig(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 1 || t === 4 ? "mild" : "sweet" : S.set.lev, 0); });
  const qSig = q => [q.tab, q.s, q.sty, q.own || 0].join("|"), okQ = q => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-EQU-C-01", "Solves linear equations of up to 2 steps and quadratic equations of the form ax² = c", false];
  /* ---------------- what follows from the question ---------------- */
  const optN = q => q.tab === 4 || q.l === "sweet" || q.l === "mild" ? 3 : 4, picW = q => q.sty !== "page" && (q.l === "sweet" || q.l === "mild" || q.own && q.sty === "blocks");
  const optO = q => ({ pic:picW(q), page:q.sty === "page", n:optN(q) });
  /* the moves that have been chosen so far, and the best ones after that. A move that isn’t the same on both sides is never kept */
  function pathOf(q, R){
    const P = []; let L = R.L0; for(let i = 1; i <= 9 && !solved(L); i++){ let O = optM(L, optO(q)); if(i > 5) O = O.filter(z => z.k !== "a" || z.id === O[0].id); const v = S.votes["m" + i], z = O.find(o => o.id === v), g = O[0], c = z && z.k !== "x" ? z : g; P.push({ i, L, O, g, c, m:c.m, L2:c.L2 }); L = c.L2; } return P;
  }
  function derive(q){ const R = { L0:mkL(q.s) }; R.v = solX(R.L0); R.n = nMv(R.L0); R.P = pathOf(q, R); return R; }
  const pathSig = P => P.map(p => p.c.id + lE(p.L2)).join("|"), endL = R => R.P.length ? R.P[R.P.length - 1].L2 : R.L0;

  /* ---------------- the scales for a line ---------------- */
  const BL = (l, r, o) => Object.assign({ m:"bal", l, r, x:null, lock:false, sty:S.q.sty === "page" ? "card" : S.q.sty, let:"x" }, o || {});
  const stL = (L, o) => { const d = nrm(vS(L.l, S.R.v) - vS(L.r, S.R.v)); return BL(sT(L.l), sT(L.r), Object.assign({ dif:eq0(d, 0) ? 0 : d, even:eq0(d, 0) }, o || {})); };
  const isBl = L => S.q.sty === "blocks" && styS(stL(L)) === "blocks", ones = S1 => bare(S1) ? S1.b : 0, two = S1 => S1.a !== 0 && S1.b !== 0;
  /* the same things put into n equal groups, with what is left over beside them */
  function shareP(S1, n, hid){
    const F = flat(S1), g = []; if(F.a === 0 && F.b === 0) return []; const xa = F.a / n, q = frV(xa); if(!isInt(xa) && !(q.n === 1 && q.d <= 6)) return null; let each = F.b / n, left = 0; if(!isInt(each) && !hid){ each = Math.trunc(each); left = F.b - each * n; }
    for(let i = 0; i < n; i++) g.push(Object.assign({ x:isInt(xa) ? xa : 1, n:each, grp:true }, isInt(xa) ? {} : { p:q.d }, hid && each && !xa ? { hid:true } : {})); if(left) g.push({ x:0, n:left }); return g;
  }
  const timesP = (S1, n) => { const F = S1, q = frV(F.a), g = []; if(!bare(S1)) return null; if(F.a && !isInt(F.a) && q.n !== 1) return null; for(let i = 0; i < n; i++) g.push(Object.assign({ x:F.a ? isInt(F.a) ? F.a : 1 : 0, n:F.b, grp:true }, F.a && q.d > 1 ? { p:q.d } : {})); return g; };
  /* a move that has been made but not tidied up: 3 more on each pan, with the −1 tiles still there. null when there is nothing to tidy */
  function rawOf(L, m, L2){
    const [o, n] = m, bl = isBl(L), T = {}, P = {}, end = (S1, s) => S1.a === 0 && S1.b === 0 ? "0" + s : sT(S1) + s; let kind = "num";
    if(o === "w") return null;
    if(o === "+" || o === "-"){
      const g = ["l", "r"].map(s => L[s]); if(bl && isInt(n)){ if(o === "-" ? g.every(z => ones(z) >= n) : g.every(z => bare(z) && z.b >= 0)) return null; kind = "pair"; } ["l", "r"].forEach(s => { const S1 = L[s]; T[s] = end(S1, ` ${o} ${nT(n)}`); if(kind === "num"){ const Z = L2[s], F = flat(S1); P[s] = (Z.a ? objE(cT(Z.a)) || [] : []).concat(Z.b ? [{ x:0, n:Z.b, lt:F.b ? `${nB(F.b)} ${o === "-" ? MINUS : "+"} ${nB(n)}` : `${o === "-" ? MINUS : ""}${nB(n)}` }] : []); if(Z.a && !objE(cT(Z.a))) P[s] = null; } });
    } else if(o === "x"){
      const A = [flat(L.l).a, flat(L.r).a], neg = n > 0 ? A.some(a => a < 0) : A.some(a => a < -n), t = `${n < 0 ? "-" : "+"} ${cT(Math.abs(n))}`; if(!neg && bl) return null; ["l", "r"].forEach(s => { T[s] = end(L[s], " " + t); }); if(neg) kind = "pair"; else ["l", "r"].forEach(s => { const Z = objE(sT(L2[s])); P[s] = Z && (n < 0 ? Z.concat([{ x:-n, n:0, grp:true }]) : Z); });   // the bags that come off are in a ring
    } else {
      kind = o === "/" ? "share" : "join"; ["l", "r"].forEach(s => { const S1 = L[s], t = two(S1) && !(S1.k > 1) && !(S1.q > 1) ? `(${sT(S1)})` : sT(S1); T[s] = o === "/" ? (S1.k > 1 || /\//.test(t) || S1.a === 0 || !two(S1) || true ? `${t}/${n}` : t) : `${t} * ${n}`; P[s] = o === "/" ? shareP(S1, n, !bl) : bl ? timesP(S1, n) : S1.a === 0 ? [{ x:0, n:L2[s].b, lt:`${nB(S1.b)} × ${n}` }] : timesP(Object.assign({}, S1, { b:0 }), n); if(o === "*" && !bl && S1.a && S1.b && bare(S1) && P[s]) P[s] = P[s].concat([{ x:0, n:L2[s].b, lt:`${nB(S1.b)} × ${n}` }]); if(o === "*" && !bl && P[s]) P[s].forEach(z => { delete z.grp; }); });
      if(o === "*" && ["l", "r"].every(s => isInt(flat(L[s]).a))) kind = "num"; if(!bl && o === "/" && kind === "share") kind = "share";
    }
    const drop = ["l", "r"].some(s => P[s] === null), z = stL(L2, { l:T.l, r:T.r, how:kind === "share" || kind === "join" ? "copy" : "", tot:kind === "pair" || kind === "num" ? undefined : false }); if(!drop){ if(P.l) z.pl = P.l; if(P.r) z.pr = P.r; } else if(kind !== "pair") z.sty = "card"; if(z.pl && z.pl.some(p => Math.abs(p.x) > 12)) z.sty = "card"; return { st:z, kind };
  }
  const tidyHow = k => k === "pair" ? "pair" : k === "join" ? "join" : "";

  /* ---------------- the working on the board, for the levels without scales ---------------- */
  /* rows of [line, move under it, which sides, bad]. N: how many rows there will be */
  const pgOf = (R, i, o) => { const rows = [[R.L0]]; for(let j = 1; j < i; j++){ rows[j - 1][1] = R.P[j - 1].m; rows.push([R.P[j - 1].L2]); } if(o && o.m){ const L = rows[rows.length - 1]; L[1] = o.m; if(o.bad) L[3] = true; } if(o && o.nx) rows.push([o.nx, null, null, null, o.nb]); return { m:"pg", rows, N:R.P.length + 1 }; };

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice
     ===================================================================== */
  const askT = (q1, L, o) => { const seen = new Set(), P = []; L.forEach(z => { if(!z) return; const k = plain0(z[0]).replace(/\s/g, ""); if(seen.has(k) || P.length >= 3) return; seen.add(k); P.push(z); }); const val = {}, why = {}; P.forEach((z, i) => { val["t" + i] = z[2]; why["t" + i] = z[1]; }); return Object.assign({ q:q1, ms:1300, opts:P.map((z, i) => ["t" + i, z[0]]), ok:"t0", why, val }, o || {}); };
  const valOf = (id, v) => { const a = ST[IDX[id]].ask; return a.val ? a.val[v] : null; }, okd = id => { const s = ST[IDX[id]]; return S.votes[id] != null && s && s.ask && rightA(s.ask, S.votes[id]); };
  const vH = v => nH(v), wkH = (e, x) => { const s = exH0(e, { x }), v = nrm(valE(e, x)); return anyL(e) || !/^\s*-?[\d.]+(\/\d+)?\s*$/.test(e) ? (plain0(s) === plain0(exH0(nT(v))) ? vH(v) : `<span class="nw eqn">${s} = ${exH0(nT(v))}</span>`) : vH(v); };
  const chkH = (L, x) => { const [l, r] = lT(L), a = vS(L.l, x), b = vS(L.r, x), y = eq0(a, b); return `<div class="chkB"><div class="hd">Put in ${eqH("x", nT(x))}</div><div class="rw"><small>Left</small><span>${wkH(l, x)}</span></div><div class="rw"><small>Right</small><span>${wkH(r, x)}</span></div><div class="vd ${y ? "y" : "n"}">${nw(`${exH0(nT(a))} ${y ? "=" : "≠"} ${exH0(nT(b))}`)} ${y ? "✓ true" : "✗ not true"}</div></div>`; };
  /* the lines of the working so far, the = signs under each other */
  function lnRows(L){ return `<div class="lnG">${L.map((z, i) => { const [a, b] = lT(z[0]), n = i === L.length - 1 && !z[1] ? " on" : "", h = z[1] ? mvH(z[1]) : ""; return `<div class="cL${n}"><span>${exH0(a)}</span></div><div class="cE${n}"><span>=</span></div><div class="cR${n}"><span>${exH0(b)}</span></div>${z[1] ? `<div class="cL"><span class="pl">${h}</span></div><div></div><div class="cR"><span class="pl">${h}</span></div>` : ""}`; }).join("")}</div>`; }
  const lineOn = p => { const i = p.i, f = ["n", "z", "l"].map(c => c + i).find(c => IDX[c] != null), k = f || "m" + i; return S.step > IDX[k] || S.step === IDX[k] && (ST[IDX[k]].ask ? okd(k) || !f && S.votes[k] != null && p.O.find(o => o.id === S.votes[k]).k !== "x" : S.pr > .6); }, mvOnR = p => { const v = S.votes["m" + p.i]; return S.step > IDX["m" + p.i] || S.step === IDX["m" + p.i] && v != null && p.O.find(o => o.id === v).k !== "x"; };
  const lnW = R => ({ tab:true, live:true, h:() => { const L = [[R.L0]]; for(const p of R.P){ if(!mvOnR(p)) break; L[L.length - 1][1] = p.m; if(!lineOn(p)) break; L.push([p.L2]); } return lnRows(L); } });

  function stepsFor(add0, q, R, set){
    R.P = pathOf(q, R); const add = mixAdd(add0, q), pg = q.sty === "page", L0 = R.L0, v = R.v, duo = q.tab === 4, [l0, r0] = lT(L0), any = f => [L0.l, L0.r].some(f), xL = L0.l.a !== 0;
    const D = (A, N) => duo ? { m:"duo", A, N } : A, ln = (L, m, L2) => ({ L, v, m, L2, ph:m ? 1 : 0 }), base = (L, i, o) => pg ? pgOf(R, i) : stL(L, o);
    const W0 = lnW(R), start = D(base(L0, 1), ln(L0)), hasM = any(S1 => S1.b < 0) && !pg, hasN = any(S1 => S1.a < 0) && !pg, prt = any(S1 => bare(S1) && !isInt(S1.a)) && !pg, grp = any(S1 => S1.k > 1) && !pg, bw = xL ? "left" : "right", kb = grp ? (L0.l.k || L0.r.k) : 0;
    const what = pg ? "The equation says that both sides are the same number." : duo ? "On the scales, both sides are the same amount. On the line, both sides are the same place." : "The scales are level, because the equation says that both sides are the same.";
    const more = hasN ? `<br>${exH("-x")} takes one x away from its side.` : hasM ? isBl(L0) ? "<br>A −1 tile makes its side 1 less." : `<br>${exH(nT(L0.l.b < 0 ? L0.l.b : L0.r.b))} makes its side ${nB(Math.abs(L0.l.b < 0 ? L0.l.b : L0.r.b))} less.` : prt ? `<br>The bag is only part full: ${exH(cT(xL ? L0.l.a : L0.r.a))}.` : grp ? `<br>There are ${wN(kb)} groups, and each one is ${exH(sdT(L0[xL ? "l" : "r"].a, L0[xL ? "l" : "r"].b, L0[xL ? "l" : "r"].f))}.` : "";
    add("pans", duo ? "Two pictures" : pg ? "The equation" : "On the scales", `Get x by itself, and keep both sides the same.`, { dur:900, say:what + (duo ? "" : more), st0:start, w:[W0] });
    R.P.forEach(p => moveSteps(add, q, R, set, p, D, ln, pg, duo));
    const E1 = endL(R), xLast = p => p.L2, lastSt = D(pg ? pgOf(R, R.P.length + 1) : stL(E1), ln(E1)), sides = L0.l.a && L0.r.a, ans = vS(L0.l, v), Sx = L0[xL ? "l" : "r"], lt = xL ? l0 : r0, sd = xL ? "left" : "right";
    const cw = wrongV(Sx, v, ans);
    add("chk", "Check it", `Put the number back into the first equation.`, { st0:lastSt, ask:askD(`${isXs(E1.l) ? "" : `${lH(E1)} says the same as ${eqH("x", nT(v))}. `}Put ${vH(v)} in place of x. What ${sides ? "are both sides" : `is ${exH(lt)}`} worth?`, [[vH(ans), Yes(`both sides are ${vH(ans)}, so ${eqH("x", nT(v))} is right.`)]].concat(cw)), stV:() => { const B = BL(l0, r0, { x:v, sty:pg ? "weights" : q.sty }); return duo ? { m:"duo", A:B, N:ln(L0) } : B; }, w:[LINE(chkH(L0, v), { gate:"chk", tab:true }), LINE(`Solution: ${eqH("x", nT(v))}`, { gate:"chk", ans:true })] });
    if(duo) whichStep(add, q, R); else extra(add, q, R, set);
    if(set.tem) temptS(add, q, R);
    add("live", "Explore", "Your own moves, on both pans or on one.", liveD());
  }
  /* what an expression is sometimes worth by mistake */
  function wrongV(S1, v, ans){
    const F = S1, a = F.a, b = F.b, k = F.k || 1, q = F.q || 1, L = [], put = (x, w) => { if(!eq0(x, ans) && isFinite(x) && !L.some(z => eq0(z[2], x))) L.push([vH(x), w, x]); }, ax = exH(cT(a));
    if(k > 1) put(k * a * v + b, `That multiplies only x by ${k}. The ${vH(Math.abs(b))} is in the brackets too.`); if(q > 1) put(a * v + b, `That is only ${exH(sdT(a, b))}. It still has to be divided by ${q}.`);
    if(isInt(a) && a > 1){ if(isInt(v) && v >= 0 && v < 10) put(k * (+`${a}${v}` + b) / q, `${ax} means ${a} × x, not the digits ${a} and ${v}.`); put(k * (a + v + b) / q, `That adds ${a}, but ${ax} means ${a} × x.`); } if(!isInt(a)){ const d = frV(a).d; put(v * d + b, `That multiplies by ${d}, but ${ax} means x ÷ ${d}.`); put(v + b, `That leaves out ÷ ${d}.`); }
    if(a < 0) put(b + v, `That adds x. It should be taken away.`); if(b && a > 0) put(k * (a * v - b) / q, `That ${b > 0 ? "takes" : "adds"} ${vH(Math.abs(b))}. It should be ${b > 0 ? "added" : "taken away"}.`); if(b) put(a * v / q, `That leaves out the ${vH(Math.abs(b))}.`); put(ans + 1, `Work out ${exH(sT(S1))} again.`); put(ans - 1, `Work out ${exH(sT(S1))} again.`); return L.slice(0, 2).map(z => [z[0], z[1]]);
  }

  /* one move: choose it, then tidy up, or write the next line, or find it on the line */
  function moveSteps(add, q, R, set, p, D, ln, pg, duo){
    const { i, L, O, c, g, m, L2 } = p, o1 = O.filter(z => z.k !== "x" && z.id !== g.id && z.k === "g"), raw = pg ? null : rawOf(L, m, L2), d0 = nMv(L), first = i === 1, last = solved(L2), bl = !pg && isBl(L);
    const rawFor = z => pg ? pgOf(R, i, { m:z.m, bad:z.k === "x" }) : z.k === "x" ? stL(z.L2) : (r => r ? r.st : stL(z.L2))(rawOf(L, z.m, z.L2)), NL = ln(L);
    const why = {}; O.forEach(z => { why[z.id] = z.w; });
    add("m" + i, first ? "Choose a move" : "And now?", first ? "What gets x by itself, and is fair to both sides?" : solved(L) ? "" : `Now it is ${lH(L)}.`, { ask:{ q:first ? R.n === 1 ? `What could you do to get ${X1} by itself?` : `What could you do first to get ${X1} by itself?` : `Now it is ${lH(L)}. What next?`, ms:raw && raw.kind !== "num" ? 1300 : 1000, opts:O.map(z => [z.id, z.t]), ok:g.id, also:o1.map(z => z.id), why }, mv:true, st0:D(pg ? pgOf(R, i) : stL(L), NL), fin:() => D(rawFor(c), NL), stV:v => { const z = O.find(o => o.id === v) || g; return D(rawFor(z), NL); } });
    const num = L2.r.a === 0 && bare(L2.r) ? "r" : L2.l.a === 0 && bare(L2.l) ? "l" : "", nm = num === "l" ? "left" : "right", tidy = o => D(pg ? pgOf(R, i + 1) : stL(L2, o), ln(L2));
    if(duo){ lineStep(add, q, R, p, raw, ln); return; }
    if(pg || raw && !bl || raw && raw.kind === "pair" && q.l === "med"){ nextLine(add, q, R, p, raw, pg); return; }
    if(!raw) return;
    if(raw.kind === "pair"){
      const n = pairsN(raw.st), drag = set.zp === "all" || set.zp !== "none" && q.l !== "med", bg = m[0] === "x", tx = bg ? `Each ${exH("x")} and ${exH("-x")} make 0.` : "1 and −1 make 0.";
      if(drag) add("z" + i, "Zero pairs", bg ? "x and −x make 0." : "1 and −1 make 0.", { hands:true, zp:raw.st, dur:500, st0:raw.st, ask:{ q:`Drag each ${bg ? `${exH("x")} onto a ${exH("-x")}` : "1 onto a −1"}. Every pair makes 0.`, ms:1300, keep:true, ok:"done", opts:[["done", "Do it for me"]], why:{ done:Yes(`the zero ${n === 1 ? "pair is" : "pairs are"} gone, and the scales are still level. Now it is ${lH(L2)}.`) } }, stV:() => tidy({ how:"pair" }) });
      else add("z" + i, "Zero pairs", tx.replace(/<[^>]+>/g, ""), { dur:1500, st0:tidy({ how:"pair" }), say:`${tx} A zero pair can go, and nothing changes.<br>Now it is ${lH(L2)}.` }); return;
    }
    if(raw.kind === "share"){
      const n = m[1], t = L2[num || "r"].b, T0 = flat(L[num || "r"]).b; if(!num || !isInt(t)){ add("z" + i, "One group", `Each group is the same.`, { dur:1200, st0:tidy(), say:`Keep one group from each pan. Now it is ${lH(L2)}.` }); return; }
      add("z" + i, `${cap(wN(n))} equal groups`, "The same number of groups on both pans.", { ask:askT(`How much is in <b>each</b> group on the ${nm}?`, [[vH(t), Yes(`${exH(`${nT(T0)}/${n}`)} is ${vH(t)}. Keep one group from each pan: ${lH(L2)}.`)], [vH(T0 - n), `That takes ${n} away. Share ${vH(T0)} into ${n} groups.`], [vH(T0), `That is all of them. How much is in one group?`]]), stV:() => tidy() }); return;
    }
    const n = m[1], T0 = flat(L[num || "r"]).b, t = L2[num || "r"].b; if(!num){ add("z" + i, "Put them together", "The same number of times on both pans.", { dur:1200, st0:tidy({ how:"join" }), say:`Now it is ${lH(L2)}.` }); return; }
    add("z" + i, "Put them together", `${n} times as much on both pans.`, { ask:askT(`${raw.kind === "join" ? `${cap(wN(n))} parts make a whole bag. ` : ""}How much is on the ${nm} now?`, [[vH(t), Yes(`${nw(`${n} × ${plain0(vH(T0))} = ${plain0(vH(t))}`)}. Now it is ${lH(L2)}.`)], [vH(T0 + n), `That adds ${n}. There are ${n} lots of ${vH(T0)}.`], [vH(T0), `That is one lot. There are ${n} now.`]]), stV:() => tidy({ how:"join" }) });
  }
  const pairsN = M => { let n = 0; ["l", "r"].forEach(s => { const I = itS(M, s) || [], u = I.reduce((a, z) => a + (z.n > 0 ? z.n : 0), 0), d = I.reduce((a, z) => a + (z.n < 0 ? -z.n : 0), 0), b = I.reduce((a, z) => a + (z.x > 0 && !(z.p > 1) ? z.x : 0), 0), c = I.reduce((a, z) => a + (z.x < 0 ? -z.x : 0), 0); n += Math.min(u, d) + Math.min(b, c); }); return n; };
  function nextLine(add, q, R, p, raw, pg){
    const { i, L, m, L2 } = p, W = wrongL(L, m, L2).slice(0, 2), how = raw ? tidyHow(raw.kind) : "", num = L2.r.a === 0 && bare(L2.r) ? "r" : L2.l.a === 0 && bare(L2.l) ? "l" : "", T0 = num ? L[num] : null, calc = () => { if(m[0] === "x" && bare(L.l) && bare(L.r)){ const one = s => `${exH(`${L[s].a ? cT(L[s].a) : "0"} ${m[1] < 0 ? "-" : "+"} ${cT(Math.abs(m[1]))}`)} is ${exH(L2[s].a ? cT(L2[s].a) : "0")}`; return `${one("l")}, and ${one("r")}.`; } const a = num && T0.a === 0 ? T0.b : null; if(a == null) return "the same has been done to both sides."; const op = m[0] === "x" ? "" : m[0] === "*" ? "×" : m[0] === "/" ? "÷" : m[0] === "-" ? MINUS : "+"; return op ? `${nw(`${plain0(vH(a))} ${op} ${plain0(vH(m[1])).replace(/^−(.*)$/, "(−$1)")} = ${plain0(vH(L2[num].b))}`)}.` : "the same has been done to both sides."; };
    const st0 = pg ? pgOf(R, i, { m }) : raw.st, okS = pg ? pgOf(R, i + 1) : stL(L2, { how });
    if(!W.length){ add("n" + i, "The next line", "The same on both sides.", { dur:1100, st0:okS, say:`Now it is ${lH(L2)}.` }); return; }
    add("n" + i, "The next line", pg ? "Work out both sides." : "Write it before the scales do.", { ask:askT(`${mvH(m)} on both sides. What is the next line?`, [[lH(L2), Yes(calc()), L2]].concat(W.map(z => [lH(z.L), z.w, z.L]))), st0, fin:() => okS, stV:v => { if(v === "t0") return okS; const Z = W[+v.slice(1) - 1] || W[0]; return pg ? pgOf(R, i, { m, nx:Z.L, nb:true }) : stL(Z.L, { cut:true }); } });
  }
  /* tab 4: the same move on the line */
  function lineStep(add, q, R, p, raw, ln){
    const { i, L, m, L2 } = p, [o, n] = m, up = o === "+" || o === "x" && n > 0, a = o === "x" ? exH(cT(Math.abs(n))) : vH(Math.abs(n)), dir = up ? "forward" : "back", opp = up ? "back" : "forward", N1 = ln(L, m, L2), v = R.v, k = o === "/" || o === "*" ? n : 0;
    if(o === "w"){ add("l" + i, "And on the line?", "The same place, written another way.", { dur:900, st0:{ m:"duo", A:stL(L2), N:ln(L2) }, say:`Nothing moves. It is the same place, written another way: ${lH(L2)}.` }); return; }
    if(k && eq0(vS(L.l, v), 0)){ add("l" + i, "And on the line?", "Look where the place is.", { dur:900, st0:{ m:"duo", A:stL(L2, { how:raw ? tidyHow(raw.kind) : "" }), N:ln(L2) }, say:`Both sides are 0 here, and ${mvH(m)} on 0 is still 0. Nothing moves: ${lH(L2)}.` }); return; }
    const O = o === "/" ? [[`Cut it from 0 into ${n} equal parts`, Yes(`one part is ${lH(L2)}.`)], [`Step back ${n}, above and below`, `That takes ${n} away. ${mvH(m)} makes equal parts, measured from 0.`], [`Cut it below the line only`, "The line has to stay true above and below. Do the same to both."]] : o === "*" ? [[`Put ${n} equal lengths end to end, from 0`, Yes(`that reaches ${lH(L2)}.`)], [`Step forward ${n}, above and below`, `That adds ${n}. ${mvH(m)} makes equal lengths, measured from 0.`], [`Put ${n} lengths below the line only`, "The line has to stay true above and below. Do the same to both."]] : [[`Step ${dir} ${a}, above and below`, Yes(`that gets to ${lH(L2)}.`)], [`Step ${opp} ${a}, above and below`, `Both sides got ${up ? "more" : "less"}, so go the other way.`], [`Step ${dir} ${a} below the line only`, "The line has to stay true above and below. Do the same to both."]];
    add("l" + i, "And on the line?", "The same move, in the other picture.", { ask:askD(`${mvH(m)} on both sides. What does that look like on the line?`, O), stV:() => ({ m:"duo", A:stL(L2, { how:raw ? tidyHow(raw.kind) : "" }), N:N1 }), fin:() => ({ m:"duo", A:stL(L2), N:N1 }) });
  }

  /* ---------------- after the check ---------------- */
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  function extra(add, q, R, set){
    if(!set.what) return; const L0 = R.L0, v = R.v, pg = q.sty === "page", h = hsh(q.s), X = L0.l.a ? L0.l : L0.r, m1 = bestMv(L0), sc = pg ? "both sides would still be the same" : "the scales would still be level";
    const both = L0.l.a && L0.r.a, two_ = !both && bare(X) && X.b && Math.abs(X.a) !== 1;
    if(both && m1[0] === "x"){ add("bagq", "You can’t see inside", "Think about what every x has in common.", { ask:askD(`You didn’t know what x was. How could you ${m1[1] < 0 ? "take" : "put"} ${exH(cT(Math.abs(m1[1])))} ${m1[1] < 0 ? "off" : "on"} both sides and keep them the same?`, [["Every x is the same number", Yes(`so the same amount ${m1[1] < 0 ? "comes off" : "goes on"} each side, whatever it is.`)], ["You have to find x first", `You found it afterwards. Nobody knew that x was ${plain0(vH(v))} when that move was made.`], ["x is worth nothing until you find it", `x is ${plain0(vH(v))} all the time. You just didn’t know it yet.`]]) }); return; }
    if(!bare(X) && !both){
      const b = X.b, S1 = z => L0.l.a ? { l:z, r:L0.r } : { l:L0.l, r:z }, t = (L0.l.a ? L0.r : L0.l).b;
      if(X.k > 1 && X.a === 1){ const k = X.k; add("brk", "Without the brackets", `Think about ${k} lots of everything in them.`, { st0:pg ? undefined : stL(L0), stV:pg ? undefined : v => stL(S1({ a:k, b:k * b })), ask:askD(`Which one says the same as ${lH(L0)}?`, [[lH(S1({ a:k, b:k * b })), Yes(`${wN(k)} lots of ${exH(sdT(1, b))} are ${exH(cT(k))} and ${wN(k)} lots of ${vH(b)}.`)], [lH(S1({ a:k, b })), `That has only one lot of ${vH(b)}. There are ${k}.`], [lH(S1({ a:1, b:k * b })), `That has only one x. There are ${k}.`]]) }); }
      else if(X.q > 1 && X.a === 1){ const Lw = S1({ a:1 / X.q, b:0 }), z = L0.l.a ? "r" : "l"; Lw[z] = { a:0, b:nrm(t - b) }; if(!eq0(vS(Lw.l, v), vS(Lw.r, v))) add("qbr", "What went wrong?", `Everything on top is divided by ${X.q}.`, { ask:askD(`Someone starts with ${mvH(b > 0 ? ["-", b] : ["+", -b])} on both sides, and writes ${lH(Lw)}. What went wrong?`, [[`The ${vH(Math.abs(b))} is divided by ${X.q} as well`, Yes(`so on the left there is only ${vH(Math.abs(b) / X.q)} to ${b > 0 ? "take away" : "put back"}. Undo ÷ ${X.q} first.`.replace("on the left", L0.l.a ? "on the left" : "on the right"))], [`${plain0(exH(`${nT(t)} ${b > 0 ? "-" : "+"} ${nT(Math.abs(b))}`))} isn’t ${plain0(vH(t - b))}`, "That part is right."], ["You can’t do that to both sides", `You can. But it doesn’t leave ${exH(cT(1 / X.q))}.`]]) }); } return;
    }
    if(two_ && X.a > 1 && isInt(X.a) && X.b && isInt(X.b) && !(R.P[0] && R.P[0].m[0] === "/")){
      const a = X.a, Lr = mvL(L0, ["/", a]), whole = isInt(X.b / a) && isInt((L0.l.a ? L0.r : L0.l).b / a), pl = !pg && isInt(X.b) && isInt((L0.l.a ? L0.r : L0.l).b) && X.b > 0 && isBl(L0), t = (L0.l.a ? L0.r : L0.l).b;
      add("ord", "What if you share first?", "Try the moves in the other order.", { st0:pg ? undefined : stL(L0), stV:pg ? undefined : () => { const r = rawOf(L0, ["/", a], Lr); return r ? r.st : stL(Lr); }, ask:askD(`What if you start with ${mvH(["/", a])} on both sides of ${lH(L0)}?`, whole ? [[`It works: ${lH(Lr)}`, Yes(`${vH(Math.abs(X.b))} and ${vH(t)} both share into ${a} equal groups, so either order is easy here.`)], ["It isn’t allowed", `It is the same on both sides, so ${sc}.`], [`You get ${lH({ l:L0.l.a ? { a:1, b:X.b } : { a:0, b:t / a }, r:L0.l.a ? { a:0, b:t / a } : { a:1, b:X.b } })}`, `The ${vH(Math.abs(X.b))} has to be shared as well.`]] : [["It is allowed, but it gives fractions", Yes(`${lH(Lr)}. ${pl ? X.b % a === t % a ? `${X.b % a === 1 ? "One block is" : `${cap(wN(X.b % a))} blocks are`} left over on each pan and would have to be cut. ` : `Some blocks are left over and would have to be cut. ` : ""}Taking the ${vH(Math.abs(X.b))} away first is easier.`)], ["It isn’t allowed", `It is the same on both sides, so ${sc}.`], [`You get ${lH({ l:L0.l.a ? { a:1, b:X.b } : { a:0, b:t / a }, r:L0.l.a ? { a:0, b:t / a } : { a:1, b:X.b } })}`, `The ${vH(Math.abs(X.b))} has to be shared as well.`]]) }); return;
    }
    if(two_){ sameA(add, q, R); return; }
    if(h % 2 && !X.b && (m1[0] === "/" || m1[0] === "*")) { const mul = m1[0] === "/", n = m1[1], ax = exH(cT(X.a)); add("whyop", `Why ${plain0(mvH(m1))}?`, "What was done to x?", { st0:undefined, ask:askD(`Why ${mvH(m1)}, and not ${mvH([mul ? "-" : "+", n])}?`, [[`${ax} is x ${mul ? "×" : "÷"} ${n}, and ${mul ? "÷" : "×"} ${n} undoes that`, Yes(`${mul ? "dividing undoes multiplying" : "multiplying undoes dividing"}.`)], [`${mvH([mul ? "-" : "+", n])} isn’t allowed`, `It is allowed on both sides. It just doesn’t get x by itself.`], [mul ? "Dividing always makes a number smaller" : "Multiplying always makes a number bigger", `That isn’t the reason. What matters is what was done to x.`]]) }); return; }
    if((m1[0] === "-" || m1[0] === "+") && h % 2 && isInt(m1[1])){ const n = m1[1], neg = m1[0] === "-"; add("same", "Is that the same?", "Two ways to say one move.", { ask:askD(neg ? `Is ${nw(`${MINUS} ${n}`)} on both sides the same as adding ${nw(`${MINUS}${n}`)} to both sides?` : `Is ${nw(`+ ${n}`)} on both sides the same as taking ${nw(`${MINUS}${n}`)} from both sides?`, [["Yes. Both do the same to a number", Yes(neg ? `taking ${n} away and putting ${wN(n)} −1 tiles on both leave the total ${n} less.` : `taking a −1 away and adding a 1 both leave the total 1 more.`)], [neg ? "No. One makes it more" : "No. One makes it less", neg ? `Adding a negative number makes the total less.` : `Taking a negative number away makes the total more.`], ["Only if x is positive", "It doesn’t matter what x is. It is the change that is the same."]]) }); return; }
    sameA(add, q, R);
  }
  /* the same on both sides, before you start: the answer doesn’t change */
  function sameA(add, q, R){
    const L0 = R.L0, v = R.v, n = 2 + hsh(q.s) % 4, L = mvL(L0, ["+", n]), pg = q.sty === "page"; if(!bare(L0.l) || !bare(L0.r)) return; const w1 = v + n;
    add("eqv", "The same answer?", "Think about what the move does to both sides.", { st0:pg ? undefined : stL(L0), stV:pg ? undefined : () => stL(L, { x:v, dif:undefined }), ask:askD(`Someone puts ${n} more on both sides of ${lH(L0)}. Now it is ${lH(L)}. Which number makes that true?`, [[`Still ${vH(v)}`, Yes("the same was done to both sides, so what was true is still true.")], [vH(w1), `x hasn’t changed. Both sides have ${n} more, not x.`], ["A different number, but you can’t tell which", `Put ${vH(v)} in: both sides are ${vH(vS(L.l, v))}.`]]) });
  }
  /* tab 4: any answer is a good one, if there is a reason for it */
  function whichStep(add, q, R){
    const L0 = R.L0, v = R.v, neg = v < 0, half = !isInt(v), both = L0.l.a && L0.r.a, big = [L0.l, L0.r].some(z => Math.abs(z.b) > 12), prt = [L0.l, L0.r].some(z => z.a && !isInt(z.a));
    const why = { p0:neg ? "The scales can do it, with zero pairs. You see why the same thing goes on both sides." : half ? "The scales show the sharing, but the last block has to be cut." : both ? "The scales are good here: you can see the same bags on both sides." : prt ? "You see the parts of the bag fill it up." : "You see what is there, and why the same thing comes off both pans.", p1:neg ? "The line is good here: you can see the step go past 0 to a negative number." : half ? "The line is good here: there are places between the whole numbers." : both ? `The line can do it: the step back is x long, even before you know how long that is.` : "You see how far each move goes, above and below at once.", p2:"The working says the same thing with the least to draw. The pictures are there when you want to see why." };
    add("which", "Which would you use?", "There is no wrong choice. Say why.", { ask:{ q:"Which one would you use to explain this equation to a friend?", ms:300, keep:true, opts:[["p0", "The scales"], ["p1", "The number line"], ["p2", "Just the working"]], get ok(){ return S.votes.which || "p0"; }, why } });
  }
  function temptS(add, q, R){
    const L0 = R.L0, v = R.v, X = L0.l.a ? "l" : "r", O1 = X === "l" ? "r" : "l", Sx = L0[X], So = L0[O1], pg = q.sty === "page", both = L0.l.a && L0.r.a, who = ["Ben", "Priya", "Noah", "Zara"][hsh(q.s) % 4], nm = O1 === "l" ? "left" : "right", nx = X === "l" ? "left" : "right";
    const st = L => pg || q.tab === 4 ? undefined : () => stL(L), st0 = pg || q.tab === 4 ? undefined : stL(L0);
    if(both){ const lo = L0.l.a <= L0.r.a ? "l" : "r", hi = lo === "l" ? "r" : "l", c = L0[lo].a; if(!bare(L0.l) || !bare(L0.r) || c <= 0) return; const L = { [lo]:{ a:0, b:L0[lo].b }, [hi]:{ a:nrm(L0[hi].a + c), b:L0[hi].b } }; if(eq0(vS(L.l, v), vS(L.r, v))) return; add("bad", "Across the beam", "What changed on each side?", { st0, stV:st(L), ask:askD(`${who} moves ${exH(cT(c))} across to the other side and writes ${lH(L)}. What does that do?`, [[`One side lost ${exH(cT(c))}, and the other got ${exH(cT(c))} more`, Yes("so they aren’t the same any more. Take it off both sides.")], ["Nothing. It is only in a different place", "Where it is matters. Each side has its own total."], ["It is right, because no x was lost", "It doesn’t have to be kept. It has to be the same change on both sides."]]) }); return; }
    if(bare(Sx) && Sx.b && isInt(Sx.b) && Sx.a > 0 && bare(So)){ const b = Sx.b, L = { [X]:{ a:Sx.a, b:0 }, [O1]:{ a:0, b:nrm(So.b + b) } }; if(eq0(vS(L.l, v), vS(L.r, v))) return; const w = b > 0 ? `${b} less on the ${nx}, and ${b} more on the ${nm}` : `${-b} more on the ${nx}, and ${-b} less on the ${nm}`;
      add("bad", "Across the beam", "What changed on each side?", { st0, stV:st(L), ask:askD(b > 0 ? `${who} slides the ${b} across to the other side and writes ${lH(L)}. What does that do?` : `${who} takes the −${-b} across to the other side and writes ${lH(L)}. What does that do?`, [[w, Yes(`so the two sides are ${2 * Math.abs(b)} apart. ${b > 0 ? "Take it off" : "Add " + -b + " to"} both sides instead.`)], ["Nothing. It is only in a different place", "Where it is matters. Each side has its own total."], [`It is right, because ${b > 0 ? "nothing was lost" : "the total is the same"}`, "It isn’t the two sides together that matter. They have to be the same as each other."]]) }); return; }
    if(bare(Sx) && Sx.a > 1 && isInt(Sx.a) && !Sx.b && bare(So)){ const a = Sx.a, L = { [X]:{ a:1, b:0 }, [O1]:{ a:0, b:nrm(So.b - a) } }; if(eq0(vS(L.l, v), vS(L.r, v))) return; add("bad", "What went wrong?", `What does ${a}x mean?`, { st0, stV:st(L), ask:askD(`${who} solves ${lH(L0)} by taking ${a} away, and writes ${lH(L)}. What went wrong?`, [[`${exH(cT(a))} − ${a} isn’t x`, Yes(`${exH(cT(a))} is ${a} lots of x. One lot is ${exH(cT(a))} ÷ ${a}.`)], [`${plain0(vH(So.b))} − ${a} isn’t ${plain0(vH(So.b - a))}`, "That part is right."], ["You can’t take away from both sides", `You can. But then the ${nx} is ${exH(sdT(a, -a))}, not x.`]]) }); }
  }
  /* =====================================================================
     THE PICTURE. Every step says what it looks like when it arrives, and after each choice
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z, noHow = z => z.m === "duo" ? Object.assign({}, z, { A:noHow(z.A) }) : z.cut || z.how || z.om ? Object.assign({}, z, { cut:false, how:"", om:null, ren:false }) : z;
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => noHow(k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k));
  const disS = k => k <= 0 ? cardSt() : ST[k].zp && S.votes[ST[k].id] == null ? zpSt(k) : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { bal:balS, pg:pageS, duo:duoS };
  function drawS(sp, b, A, B, t, o){
    if(A.m !== B.m){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, Object.assign({}, o, { o:t < 1 ? seg(t, .35, .9) : 1 })); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  /* the scales over the line. vw: "both", "sc" the scales only, "ln" the line only */
  function duoS(sp, b, A, B, t, o){
    const u = G.u, op = o && o.o != null ? o.o : 1, sh = v => v === "sc" ? 1 : v === "ln" ? 0 : clamp((b.h - u * 10.6) / b.h, .5, .64), f = lerp(sh(A.vw), sh(B.vw), ease(t)), q = v => [v === "ln" ? 0 : 1, v === "sc" ? 0 : 1], qa = q(A.vw), qb = q(B.vw), o1 = lerp(qa[0], qb[0], seg(t, .1, .9)) * op, o2 = lerp(qa[1], qb[1], seg(t, .1, .9)) * op, h = b.h * clamp(f, .5, 1), y2 = b.h * Math.min(f, .64);
    const lo = z => z.vw !== "sc" && b.h < u * 23.5 && !G.card ? Object.assign({}, z.A, { eq:false }) : z.A;   // on a phone the line says the equation already
    if(o1 > .01) balS(sp, { x:b.x, y:b.y, w:b.w, h }, lo(A), lo(B), t, Object.assign({}, o, { o:o1 })); if(o2 > .01) lnX(sp, { x:b.x, y:b.y + y2, w:b.w, h:b.h - y2 }, A.N, B.N, t, { o:o2 });
  }
  /* the working on the board: every line, with each move in a pill under both sides */
  function pageS(sp, b, A, B, t, o){
    const op = o && o.o != null ? o.o : 1, u = G.u, one = (M, q, key, from) => {
      if(q * op < .01) return; const all = M.rows, P = all.map(z => lT(z[0]).map(e => exK(e))), fr = P.map(p => p.some(k => k.some(z => z[0] === "f"))), hc = i => fr[i] ? 2.75 : 1.5, more = Math.max(0, M.N - all.length), F0 = u * 2.1, PB = 1.42, size = i0 => { let s = more * (1.5 + PB); for(let i = i0; i < all.length; i++) s += hc(i) + (i < all.length - 1 || more ? PB : all[i][1] ? PB : 0); return s; }; let i0 = 0; while(i0 < all.length - 2 && b.h * .95 / size(i0) < Math.min(F0, u * 1.5)) i0++;
      const R = all.slice(i0), U = size(i0), wl = Math.max(...P.map(p => rowW(p[0], F0))), wr = Math.max(...P.map(p => rowW(p[1], F0))), fs = F0 * Math.min(1, b.h * .95 / U / F0, (b.w - u * 2.4) / (wl + wr + F0 * 2.8)), z = fs / F0, x = b.x + b.w / 2 + (wl - wr) * z / 2, hh = U * fs + u * .5, y0 = b.y + Math.max(0, b.h - hh) * .4 + u * .25, W0 = Math.min(b.w - u, Math.max((wl + wr) * z + fs * 5.4, u * 17)), cx = x + (wr - wl) * z / 2, X0 = clamp(cx - W0 / 2, b.x + u * .4, b.x + b.w - W0 - u * .4), tops = []; let yy = y0; R.forEach((r, j) => { tops.push(yy); yy += (hc(i0 + j) + PB) * fs; });
      sp.push(rawS(key + "bg", `<rect x="${f1(X0)}" y="${f1(y0 - u * .25)}" width="${f1(W0)}" height="${f1(hh)}" rx="${f1(u * .9)}" fill="#fff" stroke="${COL.faint}" stroke-width="2"/>`, { z:0, o:op * q }));
      R.forEach((r, j) => {
        const i = i0 + j, y = tops[j] + fs * (fr[i] ? 1.72 : 1.08), nw_ = from && !from[i], oo = op * q * (nw_ ? seg(t, .25, .9) : 1), c = r[4] ? COL.unk : COL.ink, [l, rr] = P[i], v = S.R.v, bad = r[4] || !eq0(vS(r[0].l, v), vS(r[0].r, v)); if(i === all.length - 1) sp.push(rawS(key + "hl" + i, `<rect x="${f1(X0 + u * .5)}" y="${f1(tops[j])}" width="${f1(W0 - u)}" height="${f1(fs * hc(i))}" rx="${f1(fs * .4)}" fill="${r[4] ? "#fdf2f8" : solved(r[0]) ? "#dcfce7" : "#f5f3ff"}"/>`, { z:0, o:oo }));
        rowE(sp, key + "l" + i, x - fs * .75, y, l, fs, { a:"end", o:oo, c }); sp.push(txS(key + "e" + i, x, y, bad ? "≠" : "=", { fs, c:bad ? COL.unk : COL.ink, fix:true, own:true, o:oo })); rowE(sp, key + "r" + i, x + fs * .75, y, rr, fs, { a:"start", o:oo, c });
        if(r[1]){ const m = r[1], was = from && from[i] && from[i][1] && mvT(from[i][1]) === mvT(m) && !!from[i][3] === !!r[3], pq = from && !was ? seg(t, .1, .6) : 1, sd = m[2], lab = mvB(m), f2 = fs * .72, w = txW(lab, f2) + f2 * .95, yp = tops[j] + fs * (hc(i) + PB / 2), cc = r[3] ? COL.unk : COL.times; [["l", x - fs * .75 - Math.max(w / 2, rowW(l, fs) * .5)], ["r", x + fs * .75 + Math.max(w / 2, rowW(rr, fs) * .5)]].forEach(([s, xx]) => { if(sd && sd !== s) return; sp.push(rawS(`${key}p${i}${s}${hashK(mvT(m))}`, `<rect x="${f1(xx - w / 2)}" y="${f1(yp - f2 * .8)}" width="${f1(w)}" height="${f1(f2 * 1.55)}" rx="${f1(f2 * .78)}" fill="${r[3] ? "#fdf2f8" : "#f5f3ff"}" stroke="${cc}" stroke-width="2"/>`, { z:2, o:op * q * pq })); sp.push(txS(`${key}q${i}${s}${hashK(mvT(m))}`, xx, yp + f2 * .32, lab, { fs:f2, c:cc, fix:true, own:true, halo:false, z:3, o:op * q * pq })); }); }
      });
    };
    const sg = M => M.rows.map(r => lE(r[0]) + (r[1] ? mvT(r[1]) + (r[1][2] || "") : "") + (r[4] ? "!" : "")).join("|"); if(t >= 1 || A === B || sg(A) === sg(B) && A.N === B.N){ one(B, 1, "pg"); return; }
    const grows = B.N === A.N && B.rows.length >= A.rows.length && A.rows.every((r, i) => lE(r[0]) === lE(B.rows[i][0])); if(grows) one(B, 1, "pg", A.rows); else { one(A, 1 - seg(t, 0, .45), "pg"); one(B, seg(t, .4, 1), "ph"); }
  }
  const isB = M => M.m === "bal" ? M : M.m === "duo" ? M.A : null;
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); G.hd = null; if(!G.card && k === S.step) G.pcs = null; if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));   // a phone held sideways: the picture fits on the screen
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ liveS(sp, b, L); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(firstLive()) : B, G.e); return sp; }
    const at = k === S.step, v = S.votes[s.id]; if(s.zp && v == null){ zpS(sp, b, k, at); return sp; }
    const C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, t); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- zero pairs, dragged together: S.zd = { key, [step]: how many are gone on each pan } ---------------- */
  const zdOf = id => { if(!S.zd || S.zd.key !== qKey) S.zd = { key:qKey }; return S.zd[id] || (S.zd[id] = { l:0, r:0 }); };
  /* the tiles that are left, after n pairs have gone from a pan */
  function lessP(I, n){
    const bg = I.some(z => z.x < 0), L = I.map(z => Object.assign({}, z)); let p = n, m = n; for(const z of L){ if(bg){ if(z.x > 0 && p > 0 && !(z.p > 1)){ const d = Math.min(p, z.x); z.x -= d; p -= d; } else if(z.x < 0 && m > 0){ const d = Math.min(m, -z.x); z.x += d; m -= d; } } else if(z.n > 0 && p > 0){ const d = Math.min(p, z.n); z.n -= d; p -= d; } else if(z.n < 0 && m > 0){ const d = Math.min(m, -z.n); z.n += d; m -= d; } } return L.filter(z => z.x || z.n);
  }
  const pairSt = M => (s, n) => { const I = itS(M, s) || []; return n ? lessP(I, n) : I; }, pairsOn = (M, s) => pairsN({ l:M[s], r:null, pl:M["p" + s] });
  function zpSt(k){ const s = ST[k], n = zdOf(s.id), f = pairSt(s.zp); return Object.assign({}, s.zp, { pl:f("l", n.l), pr:f("r", n.r), mn:true }); }
  function zpS(sp, b, k, at){
    const B = zpSt(k), D = at && S.drag && S.drag.tile ? S.drag : null, F = at && S.mv && S.run && S.run.mv && S.mv.tile ? S.mv : null;
    if(F){ const f = pairSt(ST[k].zp), n = zdOf(ST[k].id), A = Object.assign({}, B, { ["p" + F.s]:f(F.s, n[F.s] - 1) }), o0 = { [F.s]:[F.a, F.b] }; if(F.t < .42){ drawS(sp, b, Object.assign({}, A, { om:{ [F.s]:[F.a] } }), Object.assign({}, A, { om:{ [F.s]:[F.a] } }), 1, { live:true }); const q = ease(F.t / .42); tileS(sp, F.kind, lerp(F.from[0], F.to[0], q), lerp(F.from[1], F.to[1], q), F.w, 1); } else { const q = (F.t - .42) / .58; drawS(sp, b, Object.assign({}, A, { om:o0, ren:true }), B, ease(q)); const X = F.to[0], Y = F.to[1]; tileS(sp, F.kind, X, Y, F.w, 1 - seg(q, 0, .3)); sp.push(rawS("puff", `<circle cx="${f1(X)}" cy="${f1(Y - F.w * .5)}" r="${f1(F.w * (.6 + .8 * q))}" fill="none" stroke="${COL.tealD}" stroke-width="${f1(3.4 * (1 - q) + .3)}" opacity="${(1 - q).toFixed(2)}"/>`, { z:4 })); if(F.w > 13) sp.push(txS("puff0", X, Y - F.w * .5 + G.u * .5, "0", { fs:G.u * 1.5, c:COL.tealD, fix:true, own:true, z:4, o:q < .5 ? seg(q, 0, .2) : 1 - seg(q, .5, .95) })); } return; }
    if(D){ const C = Object.assign({}, B, { om:{ [D.s]:[D.k] } }); drawS(sp, b, C, C, 1, { live:true }); if(D.over){ const g = D.over; sp.push(rawS("ztg", `<rect x="${f1(g.X - g.w / 2 - 3)}" y="${f1(g.Y - g.h - 3)}" width="${f1(g.w + 6)}" height="${f1(g.h + 6)}" rx="8" fill="none" stroke="${COL.tealD}" stroke-width="3.4"/>`, { z:4 })); } tileS(sp, D.kind, D.at[0], D.at[1], D.w, 1, true); return; }
    drawS(sp, b, B, B, 1, { live:true });
  }
  /* one tile, bag or weight on its own: x its middle, y its foot */
  function tileS(sp, p, x, y, w, op, lift){
    if(op < .01) return; const bag = p.t === "b" || p.t === "c" || p.t === "q", wt = p.t === "w", C = p.t === "c" ? NBAG() : p.t === "b" || p.t === "q" ? BAGC() : p.t === "m" || wt && p.n < 0 ? TC.n : TC.p, h = bag ? w * 3.2 / 2.75 : wt ? p.h : w, lab = p.t === "u" ? "1" : p.t === "m" ? MINUS + "1" : p.t === "c" ? MINUS + "~x~" : wt ? p.tw : "~x~", fs = bag ? h * .36 : wt ? Math.min(h * .5, w * .8 / Math.max(1, txW(p.tw, 1))) : w * (p.t === "m" ? .58 : .64);
    sp.push(rawS("tl", `${lift ? `<ellipse cx="${f1(x + 2)}" cy="${f1(y + 5)}" rx="${f1(w * .5)}" ry="${f1(w * .14)}" fill="#0f172a" opacity=".2"/>` : ""}${bag ? bagSvg(x, y, w, h, 0, 0, C, p.p) : wt ? wtSvg(x, y, w, h, p.n) : unitSvg(x, y, w, C)}`, { z:4, o:op })); if(w >= 13 && p.t !== "q") sp.push(txS("tlt", x, y - (bag ? h * .22 : wt ? h * .2 : w * .27), lab, { fs, c:C.t, fix:true, own:true, halo:false, z:4, o:op }));
  }

  /* ---------------- the question card ---------------- */
  function cardSt(){ const q = S.q, R = S.R; return q.sty === "page" ? { m:"pg", rows:[[R.L0]], N:1 } : q.tab === 4 ? { m:"duo", A:stL(R.L0), N:{ L:R.L0, v:R.v, ph:0 } } : stL(R.L0); }
  function cardParts(){
    const q = S.q, R = S.R, big = h => `<div class="prb" style="font-size:1em;text-align:center">${h}</div>`, pg = q.sty === "page", neg = q.tab === 4;
    return { t:neg ? "Scales or line?" : pg ? "Working only" : q.own ? "Your own equation" : "Solve it", s:TAG[q.tab], slot:big(lH(R.L0)), fig:pg ? "" : cardFig(440, neg ? 250 : 190, neg ? 10.5 : 11), note:neg ? "How would each picture show the first move?" : pg ? `Which moves on both sides get ${X1} by itself?` : `What can you do to both pans to get ${X1} by itself?` };
  }

  /* =====================================================================
     EXPLORE: any move on both pans with a button, or one thing at a time by hand
     ===================================================================== */
  const firstLive = () => ({ L:S.R.L0, v:S.R.v, H:[], n:2, view:"both", N:{ L:S.R.L0, v:S.R.v, ph:0 }, ch:null, s0:lE(S.R.L0) });
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const levL = L => eq0(vS(L.L.l, L.v), vS(L.L.r, L.v)), lvSty = () => S.q.sty === "page" ? "weights" : S.q.sty;
  const stV_ = (L, v, o) => { const d = nrm(vS(L.l, v) - vS(L.r, v)); return BL(sT(L.l), sT(L.r), Object.assign({ sty:lvSty(), dif:eq0(d, 0) ? 0 : d, even:eq0(d, 0) }, o || {})); };
  const liveSt = L => { const A = stV_(L.L, L.v); return S.set.tab === 4 ? { m:"duo", vw:L.view, A, N:levL(L) ? L.N : { L:L.L, v:L.v, ph:2 } } : A; };
  function liveS(sp, b, L){
    const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null, D = S.drag && S.drag.tile ? S.drag : null;
    if(lm){ const q = lm.t * lm.seq.length, i = Math.min(lm.seq.length - 1, Math.floor(q)), A = i ? noHow(lm.seq[i - 1]) : lm.A; drawS(sp, b, A, lm.seq[i], ease(q - i)); return; }
    if(D){ const om = { [D.s]:[D.k] }, C = B.m === "duo" ? Object.assign({}, B, { A:Object.assign({}, B.A, { om }) }) : Object.assign({}, B, { om }); if(D.zone) sp.push(rawS("ztr", `<rect x="${f1(D.zone.x0)}" y="${f1(D.zone.y0)}" width="${f1(D.zone.x1 - D.zone.x0)}" height="${f1(D.zone.y1 - D.zone.y0)}" rx="10" fill="${COL.times}" fill-opacity=".07" stroke="${COL.times}" stroke-width="2.4" stroke-dasharray="7 5"/>`, { z:0 })); drawS(sp, b, C, C, 1, { live:true }); tileS(sp, D.kind, D.at[0], D.at[1], D.w, 1, true); return; }
    drawS(sp, b, B, B, 1, { live:true });
  }
  const okS = S1 => { const F = flat(S1); return simV(F.a) && simV(F.b) && Math.abs(F.a) <= 12 && Math.abs(F.b) <= 200; }, okL = L => okS(L.l) && okS(L.r) && (L.l.a !== 0 || L.r.a !== 0) && sT(L.l).length < 15 && sT(L.r).length < 15;
  const mvOf = (L, k) => k === "+" || k === "-" || k === "*" || k === "/" ? [k, L.n] : ["x", k === "x+" ? 1 : -1], okM = (L, k) => !((k === "*" || k === "/") && L.n === 1) && L.H.length < 40 && okL(mvL(L.L, mvOf(L, k)));
  const hands = L => L.H.filter(h => !h.m).map(h => h.by), isX1 = L => solved(L.L) && levL(L), moves = L => L.H.filter(h => h.m).length;
  /* things to do. Every one can be done with the buttons that are there, or by hand */
  const setQ = s => ({ s }), solveCh = (f, n, alt) => () => { const q = until(f, q => q.sty !== "page" && q.s !== needLive().s0, alt); return { h:`Solve ${lH(mkL(q.s))} in <b>${wN(n)}</b> ${n === 1 ? "move" : "moves"}.`, set:q.s, chk:L => L.s0 === q.s && isX1(L) && L.H.length === n && !hands(L).length }; };
  const handCh = () => ({ h:"By hand: take something off <b>one</b> pan. Then make the scales level again without putting it back.", chk:L => hands(L).length >= 2 && levL(L) && lE(L.L) !== L.s0 && (L.H.length ? new Set(hands(L)).size > 1 || hands(L).includes("lr") : false) });
  const CH = {
    1:[solveCh(() => mk1(pick(["sweet", "mild", "med"])), 1, Q1("x + 4 = 11", "blocks")), handCh, () => ({ h:`Make <b>two</b> moves that are allowed, and finish where you started.`, chk:L => L.H.length >= 2 && !hands(L).length && lE(L.L) === L.s0 })],
    2:[solveCh(() => mk2(pick(["sweet", "mild", "med"])), 2, Q1("3x + 4 = 19", "blocks")), () => { const a = rnd(2, 4), b = a * rnd(1, 3), v = rnd(2, 6), s = `${a}x + ${b} = ${a * v + b}`; return { h:`Solve ${lH(mkL(s))} in two moves, but <b>share first</b>.`, set:s, chk:L => L.s0 === s && isX1(L) && L.H.length === 2 && L.H[0].m && L.H[0].m[0] === "/" }; }, handCh],
    3:[solveCh(() => mk3(pick(["sweet", "mild", "med"])), 2, Q1("4x = x + 9", "blocks")), () => ({ h:`Get ${X1} on the <b>right</b> side only, and keep the scales level.`, chk:L => flat(L.L.l).a === 0 && flat(L.L.r).a !== 0 && levL(L) }), handCh],
    4:[solveCh(() => mk4(pick(["sweet", "mild", "med", "spicy"])), 2, Q1("2x + 3 = 11", "blocks")), () => ({ h:"Look at the <b>line</b> only, and make a move that takes a big step back.", chk:L => L.view === "ln" && L.H.length > 0 && L.H[L.H.length - 1].m && (h => h[0] === "-" && h[1] >= 4 || h[0] === "/")(L.H[L.H.length - 1].m) }), () => ({ h:"By hand: change <b>one</b> pan only, and see what happens to the line.", chk:L => !levL(L) && L.view !== "sc" })]
  };
  CH[4][0] = () => { const c = solveCh(() => mk4(pick(["sweet", "mild", "med"])), 2, Q1("2x + 3 = 11", "blocks"))(), n = nMv(mkL(c.set)); return { h:`Solve ${lH(mkL(c.set))} in <b>${wN(n)}</b> ${n === 1 ? "move" : "moves"}.`, set:c.set, chk:L => L.s0 === c.set && isX1(L) && L.H.length === n && !hands(L).length }; };
  function newChal(L, t){ for(let i = 0; i < 60; i++){ const c = pick(CH[t])(); if(c.h && !(L.ch && L.ch.h === c.h) && !(!c.set && c.chk(L))) return c; } return null; }
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)), lev = levL(L), x1 = isX1(L), d = nrm(vS(L.L.l, L.v) - vS(L.L.r, L.v)), H = L.H.slice(G.wide ? -2 : L.H.length), hidden = L.H.length - H.length;
    const rows = H.map(h => [h.L, h.m, h.by]).concat([[L.L]]), un = chip("undo", 1, "Undo", "", !L.H.length) + chip("start", 1, G.wide ? "Start again" : "Start", "", !L.H.length), bt = (k, h) => chip("mv", k, h, "", !okM(L, k)), N = L.n;
    const no = L.no === L.H.length + lE(L.L); const lines = `<div class="lnG">${hidden && G.wide ? `<div></div><div class="cE hd2">⋮</div><div></div>` : ""}${rows.map((z, i) => { const [a, b] = lT(z[0]), on = i === rows.length - 1 ? " on" : "", y = eq0(vS(z[0].l, L.v), vS(z[0].r, L.v)), bd = y ? "" : " bd", p = z[1] ? mvH(z[1]) : "by hand"; return `<div class="cL${on}${bd}">${exH0(a)}</div><div class="cE${on}${bd}">${y ? "=" : "≠"}</div><div class="cR${on}${bd}">${exH0(b)}</div>${i < rows.length - 1 ? `<div class="cL"><span class="pl">${z[1] || /l/.test(z[2]) ? p : ""}</span></div><div></div><div class="cR"><span class="pl">${z[1] || /r/.test(z[2]) ? p : ""}</span></div>`.replace(/<span class="pl"><\/span>/g, "") : ""}`; }).join("")}</div>`;
    return `${t === 4 ? `<div class="ovBtns" style="margin:0 0 .45em">${[["both", "Both"], ["sc", "Scales"], ["ln", "Line"]].map(([k, w]) => `<button type="button" class="ovChip${L.view === k ? " on" : ""}" data-act="view" data-v="${k}" aria-pressed="${L.view === k}">${w}</button>`).join("")}</div>` : ""}${lines}${vsay(x1 ? `${lH(L.L)}. Solved in ${L.H.length ? `${wN(L.H.length)} ${L.H.length === 1 ? "move" : "moves"}` : "no moves"}.` : no ? L.noX ? `It went back: with no ${X1} on the scales, there is nothing to solve.` : "It went back: that would be too much for these scales." : lev ? "Level. Move things by hand, or use a button." : `Not the same: the left side is ${vH(Math.abs(d))} ${d > 0 ? "more" : "less"}.`, x1 ? "good" : no || lev ? "ask" : "bad")}${stepr("n", "Number", N, N <= 1, N >= 12)}<div class="mvG">${bt("+", nw(`+ ${N}`))}${bt("*", nw(`× ${N}`))}${bt("x+", nw(`+ <i class="lv xL">x</i>`))}${bt("-", nw(`${MINUS} ${N}`))}${bt("/", nw(`÷ ${N}`))}${bt("x-", nw(`${MINUS} <i class="lv xL">x</i>`))}</div>${G.wide ? `<div class="ovBtns">${un}</div>` : ""}${chalB(L, c && c.h, done, G.wide ? "" : un)}`;
  }

  /* ---------------- hands on the board ---------------- */
  const isZp = () => !!(ST[S.step] && ST[S.step].zp) && S.votes[curId()] == null, isLv = () => isS(S.step, "live"), mvOn = () => !!(S.mv && S.run && S.run.mv);
  const pcAt = (p, ok) => { let best = null, bd = 1e9; ["l", "r"].forEach(s => { const Z = G.pcs && G.pcs[s]; if(!Z) return; Z.P.forEach(q => { if(ok && !ok(q, s)) return; const cx = q.X, cy = q.Y - q.h / 2, dx = Math.max(0, Math.abs(p[0] - cx) - q.w / 2), dy = Math.max(0, Math.abs(p[1] - cy) - q.h / 2), d = Math.hypot(dx, dy) + Math.hypot(p[0] - cx, p[1] - cy) * .02; if(d < bd){ bd = d; best = Object.assign({ s }, q); } }); }); return bd < 15 ? best : null; };
  const mate = { u:"m", m:"u", b:"c", c:"b" }, zpOk = q => { const Z = G.pcs && G.pcs[q.s]; return !!(Z && mate[q.t] && Z.P.some(z => z.t === mate[q.t])); };
  function handDown(p){
    if(!liveOn() || mvOn() || S.run && S.run.lm) return false; const zp = isZp(); if(!zp && !isLv()) return false;
    const q = pcAt(p, zp ? (z, s) => zpOk(Object.assign({ s }, z)) : z => z.t !== "q" || true); if(!q) return false; const Z = G.pcs[q.s]; if(!zp && q.t === "q") return false;
    S.drag = { tile:true, s:q.s, k:q.k, kind:q, w:q.w, at:[q.X, q.Y], off:[q.X - p[0], q.Y - p[1]], p0:p, mv:0, home:[q.X, q.Y], zp, mates:zp ? Z.P.filter(z => z.t === mate[q.t]) : null, Z:{ l:Object.assign({}, G.pcs.l), r:Object.assign({}, G.pcs.r) } }; REST.clear(); return true;
  }
  function handMove(p){
    const D = S.drag; if(!D || !D.tile) return; D.mv = Math.max(D.mv, dist(p, D.p0)); D.at = [clamp(p[0] + D.off[0], D.w / 2, G.W - D.w / 2), clamp(p[1] + D.off[1], D.w * .8, G.H - 4)];
    if(D.zp){ let b = null, bd = 1e9; D.mates.forEach(z => { const d = Math.hypot(z.X - D.at[0], z.Y - D.at[1]); if(d < bd){ bd = d; b = z; } }); D.over = bd < Math.max(24, D.w * .95) ? b : null; } else D.zone = zoneOf(D);
    REST.clear();
  }
  /* over which pan? Anywhere above a tray counts as on it; in the middle, below or at the edge is off */
  function zoneOf(D){ for(const s of ["l", "r"]){ const Z = D.Z[s]; if(!Z || Z.cx == null) continue; const B = { s, x0:Z.cx - Z.w / 2, x1:Z.cx + Z.w / 2, y0:Z.y - Z.h, y1:Z.y + G.u * .8 }; if(D.at[0] > B.x0 && D.at[0] < B.x1 && D.at[1] > B.y0 && D.at[1] < B.y1 + G.u) return B; } return null; }
  function fuse(D, z){ const n = zdOf(curId()); n[D.s]++; const a = D.k, b = z.k, id = curId(), end = () => { const f = pairSt(ST[S.step].zp), M = ST[S.step].zp; if(n.l >= pairsOn(M, "l") && n.r >= pairsOn(M, "r")){ S.votes[id] = "done"; hintKey = ""; topSig = ""; workFit = ""; REST.clear(); RV = { id, key:qKey, t:0, from:null, st:Object.assign({}, ST[S.step].zp, { pl:f("l", n.l), pr:f("r", n.r) }) }; if(reduceMotion) RV.t = 1; else S.run = { rv:true }; } }; if(reduceMotion){ end(); return; } S.mv = { tile:true, t:0, s:D.s, a, b, kind:D.kind, w:D.w, from:D.at.slice(), to:[z.X, z.Y], end }; S.run = { mv:true }; wake(); }
  function handUp(){
    const D = S.drag; if(!D || !D.tile) return; S.drag = null; REST.clear();
    if(D.zp){ let z = D.over; if(!z && D.mv < 6) z = D.mates.map(m => [Math.hypot(m.X - D.home[0], m.Y - D.home[1]), m]).sort((a, b) => a[0] - b[0])[0][1]; if(z) fuse(D, z); return; }
    const L = needLive(), Z = D.zone, to = D.mv < 6 ? D.s : Z ? Z.s : ""; if(to === D.s) return; const q = D.kind, d = q.t === "u" ? [0, 1] : q.t === "m" ? [0, -1] : q.t === "b" ? [1, 0] : q.t === "c" ? [-1, 0] : [0, q.n], F = { l:flat(L.L.l), r:flat(L.L.r) }, was = L.L, A = liveSt(L);
    F[D.s] = { a:nrm(F[D.s].a - d[0]), b:nrm(F[D.s].b - d[1]) }; if(to) F[to] = { a:nrm(F[to].a + d[0]), b:nrm(F[to].b + d[1]) }; if(!okL(F)){ L.no = L.H.length + lE(L.L); L.noX = F.l.a === 0 && F.r.a === 0; return; } L.H = L.H.concat([{ L:was, m:null, by:to ? "lr" : D.s }]); L.L = F; L.N = { L:F, v:L.v, ph:0 };
    const om = { [D.s]:[D.k] }, A2 = A.m === "duo" ? Object.assign({}, A, { A:Object.assign({}, A.A, { om, ren:true }) }) : Object.assign({}, A, { om, ren:true }); goSeq(A2, [liveSt(L)], 420);
  }
  function handOver(p){ if(!liveOn() || S.run && (S.run.lm || S.run.mv)) return ""; if(isZp()) return pcAt(p, (z, s) => zpOk(Object.assign({ s }, z))) ? "grab" : ""; if(isLv()){ const q = pcAt(p); return q && q.t !== "q" ? "grab" : ""; } return ""; }
  const goSeq = (A, seq, ms) => { REST.clear(); if(reduceMotion) return; S.lm = { A, seq, t:0, ms:ms * seq.length }; S.run = { lm:true }; wake(); };

  /* ---------------- a choice on a card ---------------- */
  /* the moves that were chosen decide what the later steps are, so those are made again when a choice changes them */
  function repath(id){
    const q = S.q, R = S.R, was = pathSig(R.P), P = pathOf(q, R); if(pathSig(P) === was) return false; const n = +id.slice(1); Object.keys(S.votes).forEach(k => { const m = /^([mznl])(\d+)$/.exec(k); if(m ? +m[2] > n || +m[2] === n && m[1] !== "m" : k !== id) delete S.votes[k]; }); if(S.zd && S.zd.key === qKey) Object.keys(S.zd).forEach(k => { if(/^z\d/.test(k) && +k.slice(1) >= n) delete S.zd[k]; });
    R.P = pathOf(q, R); buildSteps(); buildWork(); storySig = ""; hintKey = ""; topSig = ""; workFit = ""; S.live = null; return true;
  }
  const runStep0 = runStep; let voteWas = {};
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; if(!ST[IDX[id]]) return; if(ST[IDX[id]].mv) repath(id); const s = ST[IDX[id]];
    const st = s.zp && first ? zpSt(IDX[id]) : null; if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){
    if(S.run && S.run.mv){ if(!S.mv) return false; S.mv.t = Math.min(1, S.mv.t + dt / 640); REST.clear(); if(S.mv.t >= 1){ const e = S.mv.end; S.mv = null; S.run = null; e(); return S.run ? true : false; } return true; }
    if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; }
    if(S.run && S.run.tl) return tlRun(dt); return runStep0(dt);
  };
  function onDraw(){ if(tlOff() && !S.run && liveOn()){ S.run = { tl:true }; wake(); } }
  function onAct(act, v){
    if(!liveOn() || !isLv()) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.mv = null; S.lm = null; let seq = null, ms = 760;
    if(act === "chal"){ L.ch = newChal(L, t); if(L.ch && L.ch.set) loadLv(L, L.ch.set); }
    else if(act === "view") L.view = v; else if(act === "n") L.n = clamp(L.n + +v, 1, 12);
    else if(act === "mv" && okM(L, v)){ const m = mvOf(L, v), was = L.L, L2 = mvL(was, m), lev = levL(L), sv = S.R.v, sq = S.q.sty; S.R.v = L.v; let raw = null; if(styS(stV_(was, L.v)) !== "card"){ S.q.sty = lvSty(); raw = rawOf(was, m, L2); S.q.sty = sq; } S.R.v = sv; L.H = L.H.concat([{ L:was, m, by:"lr" }]); L.L = L2; L.N = lev ? { L:was, v:L.v, m, L2, ph:1 } : { L:L2, v:L.v, ph:0 }; const E = liveSt(L); if(raw && raw.st.sty !== "card"){ const B = Object.assign(raw.st, stDif(L2, L.v), { sty:lvSty() }), e2 = Object.assign({}, E.m === "duo" ? E.A : E, { how:tidyHow(raw.kind) }); seq = E.m === "duo" ? [{ m:"duo", vw:L.view, A:B, N:A.N }, Object.assign({}, E, { A:e2 })] : [B, e2]; } else seq = [E]; }
    else if(act === "undo" && L.H.length){ const h = L.H[L.H.length - 1]; L.L = h.L; L.H = L.H.slice(0, -1); L.N = { L:L.L, v:L.v, ph:0 }; } else if(act === "start" && L.H.length){ L.L = L.H[0].L; L.H = []; L.N = { L:L.L, v:L.v, ph:0 }; }
    const B = liveSt(L); if(!seq && JSON.stringify(A) !== JSON.stringify(B)) seq = [act === "chal" || act === "start" ? cutB(B) : B]; if(seq) goSeq(A, seq, ms); draw();
  }
  const cutB = B => B.m === "duo" ? Object.assign({}, B, { A:Object.assign({}, B.A, { cut:true }) }) : Object.assign({}, B, { cut:true }), stDif = (L, v) => { const d = nrm(vS(L.l, v) - vS(L.r, v)); return { dif:eq0(d, 0) ? 0 : d, even:eq0(d, 0) }; };
  function loadLv(L, s){ const Z = mkL(s); Object.assign(L, { L:Z, v:solX(Z), H:[], N:{ L:Z, v:solX(Z), ph:0 }, s0:lE(Z) }); }
  function dynText(){ return null; }
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get BAGC(){ return BAGC; },
      get BL(){ return BL; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get ECACHE(){ return ECACHE; },
      get EQ(){ return EQ; },
      get E_(){ return E_; },
      get F1(){ return F1; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LV(){ return LV; },
      get LX(){ return LX; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NBAG(){ return NBAG; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q1(){ return Q1; },
      get Q_E(){ return Q_E; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SCC(){ return SCC; },
      get SC_NEG(){ return SC_NEG; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get Sd(){ return Sd; },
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
      get X1(){ return X1; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get adjW(){ return adjW; },
      get an(){ return an; },
      get angS(){ return angS; },
      get anyL(){ return anyL; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get askT(){ return askT; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get bagN(){ return bagN; },
      get bagP(){ return bagP; },
      get bagSvg(){ return bagSvg; },
      get balS(){ return balS; },
      get balS0(){ return balS0; },
      get barP(){ return barP; },
      get bare(){ return bare; },
      get bestMv(){ return bestMv; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cT(){ return cT; },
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
      get chkH(){ return chkH; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cutB(){ return cutB; },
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
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get duoS(){ return duoS; },
      get dynText(){ return dynText; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endL(){ return endL; },
      get eq0(){ return eq0; },
      get eqG(){ return eqG; },
      get eqH(){ return eqH; },
      get eqH0(){ return eqH0; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqRow(){ return eqRow; },
      get eqS(){ return eqS; },
      get esc(){ return esc; },
      get exH(){ return exH; },
      get exH0(){ return exH0; },
      get exK(){ return exK; },
      get exact(){ return exact; },
      get extra(){ return extra; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fitU(){ return fitU; },
      get fix(){ return fix; },
      get flat(){ return flat; },
      get flip(){ return flip; },
      get frT(){ return frT; },
      get frV(){ return frV; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fuse(){ return fuse; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get geoS(){ return geoS; },
      get goSeq(){ return goSeq; },
      get goodQ(){ return goodQ; },
      get grows(){ return grows; },
      get handCh(){ return handCh; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hands(){ return hands; },
      get hashK(){ return hashK; },
      get hdA(){ return hdA; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get invV(){ return invV; },
      get isB(){ return isB; },
      get isBl(){ return isBl; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isL(){ return isL; },
      get isLv(){ return isLv; },
      get isNs(){ return isNs; },
      get isNum1(){ return isNum1; },
      get isS(){ return isS; },
      get isX1(){ return isX1; },
      get isXs(){ return isXs; },
      get isZp(){ return isZp; },
      get itS(){ return itS; },
      get joinK(){ return joinK; },
      get kB(){ return kB; },
      get kH(){ return kH; },
      get kSig(){ return kSig; },
      get kT(){ return kT; },
      get lE(){ return lE; },
      get lH(){ return lH; },
      get lT(){ return lT; },
      get lastK(){ return lastK; },
      get lastL(){ return lastL; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lessP(){ return lessP; },
      get letE(){ return letE; },
      get levL(){ return levL; },
      get linE(){ return linE; },
      get linS(){ return linS; },
      get lineOn(){ return lineOn; },
      get lineStep(){ return lineStep; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveS(){ return liveS; },
      get liveSt(){ return liveSt; },
      get lnBot(){ return lnBot; },
      get lnGeo(){ return lnGeo; },
      get lnPt(){ return lnPt; },
      get lnRows(){ return lnRows; },
      get lnS(){ return lnS; },
      get lnTop(){ return lnTop; },
      get lnW(){ return lnW; },
      get lnX(){ return lnX; },
      get loadLv(){ return loadLv; },
      get loadS(){ return loadS; },
      get lockSvg(){ return lockSvg; },
      get low1(){ return low1; },
      get lvSty(){ return lvSty; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get mate(){ return mate; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk(){ return mk; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mkL(){ return mkL; },
      get money(){ return money; },
      get moveSteps(){ return moveSteps; },
      get moves(){ return moves; },
      get mvB(){ return mvB; },
      get mvH(){ return mvH; },
      get mvL(){ return mvL; },
      get mvOf(){ return mvOf; },
      get mvOn(){ return mvOn; },
      get mvOnR(){ return mvOnR; },
      get mvT(){ return mvT; },
      get mvW(){ return mvW; },
      get mxH(){ return mxH; },
      get nB(){ return nB; },
      get nH(){ return nH; },
      get nMv(){ return nMv; },
      get nT(){ return nT; },
      get near0(){ return near0; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get negO(){ return negO; },
      get newChal(){ return newChal; },
      get nextLine(){ return nextLine; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nlX(){ return nlX; },
      get nmH(){ return nmH; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noHow(){ return noHow; },
      get noOrph(){ return noOrph; },
      get nrm(){ return nrm; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get objE(){ return objE; },
      get okL(){ return okL; },
      get okM(){ return okM; },
      get okQ(){ return okQ; },
      get okS(){ return okS; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get ones(){ return ones; },
      get opS(){ return opS; },
      get optM(){ return optM; },
      get optN(){ return optN; },
      get optO(){ return optO; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pN(){ return pN; },
      get pageS(){ return pageS; },
      get pairM(){ return pairM; },
      get pairSt(){ return pairSt; },
      get pairsN(){ return pairsN; },
      get pairsOn(){ return pairsOn; },
      get partB(){ return partB; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pathOf(){ return pathOf; },
      get pathSig(){ return pathSig; },
      get pcAt(){ return pcAt; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgOf(){ return pgOf; },
      get pgS(){ return pgS; },
      get picW(){ return picW; },
      get pick(){ return pick; },
      get pileS(){ return pileS; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plain0(){ return plain0; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get rat1(){ return rat1; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawOf(){ return rawOf; },
      get rawS(){ return rawS; },
      get rawV(){ return rawV; },
      get rdS(){ return rdS; },
      get readE(){ return readE; },
      get readNum(){ return readNum; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get repath(){ return repath; },
      get resFor(){ return resFor; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowE(){ return rowE; },
      get rowW(){ return rowW; },
      get runStep(){ return runStep; },
      get runStep0(){ return runStep0; },
      get rv(){ return rv; },
      get sT(){ return sT; },
      get sameA(){ return sameA; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get scN(){ return scN; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sdT(){ return sdT; },
      get seg(){ return seg; },
      get setChips(){ return setChips; },
      get setQ(){ return setQ; },
      get setTab(){ return setTab; },
      get shareP(){ return shareP; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get simV(){ return simV; },
      get solE(){ return solE; },
      get solX(){ return solX; },
      get solveCh(){ return solveCh; },
      get solved(){ return solved; },
      get stDif(){ return stDif; },
      get stL(){ return stL; },
      get stV_(){ return stV_; },
      get stepr(){ return stepr; },
      get stepsFor(){ return stepsFor; },
      get stopLive(){ return stopLive; },
      get styS(){ return styS; },
      get sumS(){ return sumS; },
      get swing(){ return swing; },
      get tabX(){ return tabX; },
      get tagT(){ return tagT; },
      get tcNow(){ return tcNow; },
      get temptS(){ return temptS; },
      get tidyHow(){ return tidyHow; },
      get tile(){ return tile; },
      get tileOf(){ return tileOf; },
      get tileS(){ return tileS; },
      get tiles(){ return tiles; },
      get timesP(){ return timesP; },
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
      get tsp(){ return tsp; },
      get two(){ return two; },
      get txE(){ return txE; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get unitSvg(){ return unitSvg; },
      get until(){ return until; },
      get vH(){ return vH; },
      get vS(){ return vS; },
      get valE(){ return valE; },
      get valOf(){ return valOf; },
      get verdict(){ return verdict; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get whichStep(){ return whichStep; },
      get wholeS(){ return wholeS; },
      get wkH(){ return wkH; },
      get wrongL(){ return wrongL; },
      get wrongV(){ return wrongV; },
      get wtSvg(){ return wtSvg; },
      get wtT(){ return wtT; },
      get wtW(){ return wtW; },
      get zdOf(){ return zdOf; },
      get zoneOf(){ return zoneOf; },
      get zpOk(){ return zpOk; },
      get zpS(){ return zpS; },
      get zpSt(){ return zpSt; }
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
   SCALES TO WORK WITH. The pans hold bags and tiles that can be dragged:
   off a pan, onto the other one, or a 1 onto a −1 (a zero pair). The
   buttons do the same thing to both pans. The working is written beside
   it, a line for every move that is fair to both sides.
     s.P  { l, r }, each { b bags, q one bag that is 1/q full, u 1s, m −1 tiles }
   Drawn by the tool’s own scales (balS), so it looks and moves the same.
   ===================================================================== */
const { mkL, mvL, bestMv, nMv, optM, wrongL, solX, sT, lT, lE, lH, sdT, nT, nH, vS, flat, cT, mvT, mvH, solved, eq0 } = KL;
/* how big the picture is. On a phone the pans are closer together, so that a tile is big enough for a finger */
const DIMS = { w:[600, 290, 14.4], n:[408, 316, 14.4], p:[500, 256, 14.2] }, dimNow = () => window.innerWidth <= 700 ? "n" : "w"; let [SCW, SCH, SCU] = DIMS.w; const useD = k => { [SCW, SCH, SCU] = DIMS[k]; };
const SDN = { l:"left", r:"right" }, cp = o => JSON.parse(JSON.stringify(o));
const panOf = t => { const p = readX(t), x = p.a, k = x > 0 && x < 1 ? Math.round(1 / x) : 0; return { b:k ? 0 : Math.round(x), q:k, u:Math.max(0, p.b), m:Math.max(0, -p.b) }; };
const wP = (p, v) => (p.b + (p.q ? 1 / p.q : 0)) * v + p.u - p.m, pairP = p => Math.min(p.u, p.m), tidyP = P => !pairP(P.l) && !pairP(P.r);
const tP = p => { const L = []; if(p.b) L.push(p.b === 1 ? "x" : `${p.b}x`); if(p.q) L.push(`x/${p.q}`); let s = L.join(" + "); if(p.m) s += s ? ` - ${p.m}` : `-${p.m}`; if(p.u) s += s ? ` + ${p.u}` : `${p.u}`; return s || "0"; };
const lsP = p => [].concat(p.b ? [{ x:p.b, n:0 }] : [], p.q ? [{ x:1, n:0, p:p.q }] : [], p.u ? [{ x:0, n:p.u }] : [], p.m ? [{ x:0, n:-p.m }] : []);
const stP = (s, P, o) => { const d = r6(wP(P.l, s.v) - wP(P.r, s.v)); return Object.assign({ m:"bal", l:tP(P.l), r:tP(P.r), pl:lsP(P.l), pr:lsP(P.r), x:null, lock:false, sty:"blocks", let:"x", dif:d, even:d === 0, tot:false, mn:true }, o || {}); };
const endP = (s, P) => { const one = (a, c) => a.b === 1 && !a.q && !a.u && !a.m && !c.b && !c.q && !pairP(c); return (one(P.l, P.r) || one(P.r, P.l)) && near(wP(P.l, s.v), wP(P.r, s.v)); };
const SCQ = (o, z) => { const it = BDQ(o, Object.assign({ mode:"scale", vals:[""], fields:[Fr_(z.v, [], { al:"What x is" })] }, z)), s = it.steps[0], [l, r] = QEQ(z.eq); s.P0 = { l:panOf(l), r:panOf(r) }; s.P = cp(s.P0); s.H = []; s.W = [[l, r, ""]]; s.A = null; s.vals = [""]; it.sig = z.eq; it.key = z.key || ""; return it; };

/* ---------- drawn with the tool’s engine: the picture, and where every piece is ---------- */
let scPcs = null;
function scDraw(A, B, t, ghost, puff){
  const G = KL.G, keep = Object.assign({}, G), S = KL.S, sk = { q:S.q, R:S.R }; let h = "", pcs = null;
  Object.assign(G, { W:SCW, H:SCH, u:SCU, wide:false, card:false, e:1, pcs:null, hd:null }); if(!S.q) S.q = { sty:"blocks", s:"x = 1", tab:1, l:"sweet" };
  try{ const sp = []; KL.balS(sp, { x:4, y:2, w:SCW - 8, h:SCH - 6 }, A, B, t, {}); if(ghost) KL.tileS(sp, ghost.k, ghost.x, ghost.y, ghost.w, 1, true); KL.setChips(sp); const L = [[], [], [], [], []]; KL.declutter(sp).forEach(z => { const r = KL.renderSprite(z); if(r) L[clamp(z.z == null ? 1 : z.z, 0, 4)].push(r); }); h = L.map(a => a.join("")).join(""); pcs = G.pcs; }
  catch(e){ if(window.__EQQ_DEBUG__) console.error(e); }
  Object.keys(G).forEach(k => { if(!(k in keep)) delete G[k]; }); Object.assign(G, keep); Object.assign(S, sk); picDirty = true;
  if(puff && puff.t < 1) h += `<circle cx="${f1n(puff.x)}" cy="${f1n(puff.y)}" r="${f1n(10 + 22 * puff.t)}" fill="none" stroke="#0f766e" stroke-width="${f1n(4 * (1 - puff.t) + .3)}" opacity="${(1 - puff.t).toFixed(2)}"/>`; if(pcs) scPcs = pcs; return h;
}

/* ---------- the working: a line for every fair move, and what the scales say now ---------- */
const sameL = (a, b) => plainM(exH0(a[0])) === plainM(exH0(b[0])) && plainM(exH0(a[1])) === plainM(exH0(b[1]));
function wrote(s, mv){      // mv = [op, n] as it was made on both pans, or null for something done by hand
  const P = s.P, W = s.W, last = W[W.length - 1], now = [tP(P.l), tP(P.r), ""]; if(!near(wP(P.l, s.v), wP(P.r, s.v)) || !tidyP(P)) return;
  const F = t => readX(t), a = [F(last[0]), F(last[1])], b = [F(now[0]), F(now[1])], db = r6(b[0].b - a[0].b), da = r6(b[0].a - a[0].a), addy = near(db, r6(b[1].b - a[1].b)) && near(da, r6(b[1].a - a[1].a)); let m = "", k = null;
  if(sameL(last, now)) return;
  if(mv && (mv[0] === "/" || mv[0] === "*")) k = mv; else if(addy && !da) k = [db < 0 ? "-" : "+", absI(db)]; else if(addy && !db) k = ["x", da]; if(!k){ if(mv) return; k = da ? ["x", da, "and", db] : ["?", 0]; }
  const pv = W.length > 1 ? s.K[s.K.length - 1] : null; if(pv && k[0] !== "/" && k[0] !== "*" && (pv[0] === "+" || pv[0] === "-") && (k[0] === "+" || k[0] === "-")){      // − 1 and − 1 are − 2
    const t = (pv[0] === "+" ? pv[1] : -pv[1]) + (k[0] === "+" ? k[1] : -k[1]); W.pop(); s.K.pop(); const base = W[W.length - 1]; if(!t){ base[2] = ""; if(!sameL(base, now)) W.push(now); return; } k = [t < 0 ? "-" : "+", absI(t)]; base[2] = mvH(k); W.push(now); s.K.push(k); return; }
  if(pv && k[0] === "x" && pv[0] === "x" && k.length < 3 && pv.length < 3){ const t = r6(pv[1] + k[1]); W.pop(); s.K.pop(); const base = W[W.length - 1]; if(!t){ base[2] = ""; return; } k = ["x", t]; base[2] = mvH(k); W.push(now); s.K.push(k); return; }
  last[2] = k.length > 2 ? `${mvH(["x", k[1]])} ${mvH([k[3] < 0 ? "-" : "+", absI(k[3])])}` : k[0] === "?" ? "by hand" : mvH(k); W.push(now); s.K.push(k);
}
const lineOfP = s => { const d = r6(wP(s.P.l, s.v) - wP(s.P.r, s.v)), W = s.W, now = [tP(s.P.l), tP(s.P.r)], open = !sameL(W[W.length - 1], now); return { d, now, open }; };
/* once it is over, the finished working stands beside the scales: their own if they got there on the scales, or the shortest way */
const solP = s => doneW(s) || (isDone(s) && !endP(s, s.P));
function scWork(s){
  const sol = solP(s), W = sol ? s.best : s.W, Z = lineOfP(s); let h = W.map((z, i) => `<span class="lL${!sol && i === W.length - 1 && !Z.open ? " on" : ""}">${exH0(z[0])}</span><span class="lE${!sol && i === W.length - 1 && !Z.open ? " on" : ""}">=</span><span class="lR${!sol && i === W.length - 1 && !Z.open ? " on" : ""}">${exH0(z[1])}</span>${z[2] ? `<span class="lL pw">${MV(z[2])}</span><i></i><span class="lR pw">${MV(z[2])}</span>` : ""}`).join("");
  if(!sol && Z.open){ const y = !Z.d; h += `<span class="lG"></span><span class="lL ${y ? "on" : "bd"}">${exH0(Z.now[0])}</span><span class="lE ${y ? "on" : "bd"}">${y ? "=" : "≠"}</span><span class="lR ${y ? "on" : "bd"}">${exH0(Z.now[1])}</span>`; } return `<div class="lnS">${h}</div>`;
}
/* what is said under the scales */
function scMsg(s){
  if(s.say) return s.say; const P = s.P, Z = lineOfP(s), pr = ["l", "r"].filter(k => pairP(P[k])); if(Z.d) return `<b class="tpB">Not level.</b> The ${Z.d > 0 ? "left" : "right"} side is ${nbH(`${vs(absI(Z.d))} more`)}. Now they aren’t the same amount.`;
  if(pr.length) return `Level. Now drag a 1 onto a −1: a zero pair makes 0, so it can go.`; if(endP(s, P)) return `<b class="okB">One bag by itself, and the scales are level.</b> Write what ${LX()} is.`; return s.H.length ? "Level: still the same on both sides." : s.P0.l.m || s.P0.r.m ? "Use a button for both pans. Drag a 1 onto a −1 to make 0." : "Use a button for both pans, or drag something off one pan.";
}
const OPN = { "-1":["-", 1], "+1":["+", 1], "-x":["x", -1], "/2":["/", 2], "/3":["/", 3], "/4":["/", 4], "/5":["/", 5], "*2":["*", 2], "*3":["*", 3], "*4":["*", 4] }, opH = k => k === "-1" ? `${MINUS} 1` : k === "+1" ? "+ 1" : k === "-x" ? `${MINUS} <i class="lv">x</i>` : k[0] === "/" ? `÷ ${k[1]}` : `× ${k[1]}`, opA = k => k === "-1" ? "Take a 1 off both pans" : k === "+1" ? "Put a 1 on both pans" : k === "-x" ? "Take a bag off both pans" : k[0] === "/" ? `Share both pans into ${k[1]} equal groups` : `Put ${k[1]} times as much on both pans`;
function scHTML(it, s){
  useD(s.dim = dimNow()); const done = isDone(s), sol = solP(s), P = sol ? s.end : s.P, st = stP(s, P), row = `<div class="eqLine scAns"><span class="ansW">${LX()} =</span> <input class="cell ans${s.marks ? s.marks[0] ? " right" : " wrong" : ""}" data-v="0" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" value="${s.vals[0] == null ? "" : esc(s.vals[0])}"${done ? " readonly" : ""} aria-label="What x is"></div>`;
  return `<div class="plotQ scQ${done ? " done" : ""}"><div class="scT"><svg class="pcPic fqP scS" id="scS" viewBox="0 0 ${SCW} ${SCH}" role="group" aria-label="A pair of scales. Left: ${esc(plainM(exH0(tP(P.l))))}. Right: ${esc(plainM(exH0(tP(P.r))))}."><g id="scG">${scDraw(st, st, 1)}</g></svg><div class="scR"><div class="scW" id="scW" aria-label="The working">${scWork(s)}</div>${row}</div></div>${done ? "" : `<div class="scO"><div class="scB" role="group" aria-label="The same to both pans"><span class="scL">Both pans</span>${s.ops.map(k => `<button type="button" class="scK" data-op="${k}" title="${opA(k)}" aria-label="${opA(k)}">${opH(k)}</button>`).join("")}<span class="scX"></span><button type="button" class="plotX" id="scU"${s.H.length ? "" : " disabled"}>Undo</button><button type="button" class="plotX" id="scR"${s.H.length ? "" : " disabled"}>Start again</button><button type="button" class="plotX scZ" id="scZ"${tidyP(s.P) ? " hidden" : ""}>Take out a zero pair</button></div><div class="scM" id="scM" aria-live="polite">${scMsg(s)}</div></div>`}</div>`;
}
/* a move on both pans → the new pans and the pictures on the way, or { no: why it can’t be done } */
function scMove(s, k){
  const [op, n] = OPN[k], P = cp(s.P), bad = f => ["l", "r"].find(f); let c;
  if(k === "-1"){ if((c = bad(z => !P[z].u))) return { no:`There is no 1 to take off the ${SDN[c]} pan.` }; P.l.u--; P.r.u--; return { P }; }
  if(k === "+1"){ if((c = bad(z => P[z].u + P[z].m >= 24))) return { no:`There is no more room on the ${SDN[c]} pan.` }; P.l.u++; P.r.u++; return { P }; }
  if(k === "-x"){ if((c = bad(z => !P[z].b))) return { no:P[c].q ? `There is only part of a bag on the ${SDN[c]} pan.` : `There is no bag to take off the ${SDN[c]} pan.` }; if(P.l.b + P.r.b + (P.l.q ? 1 : 0) + (P.r.q ? 1 : 0) <= 2) return { no:`Then there would be no ${LX()} left to find.` }; P.l.b--; P.r.b--; return { P }; }
  if(!tidyP(P)) return { no:"Take out the zero pairs first." };
  if(op === "/"){
    if((c = bad(z => P[z].q))) return { no:`There is only part of a bag on the ${SDN[c]} pan. Try making it a whole one.` }; const one = z => z.b % n === 0 && z.u % n === 0 && z.m % n === 0; c = bad(z => !one(P[z])); if(c){ const p = P[c], what = p.b % n ? `${p.b === 1 ? "one bag" : `${wordN(p.b)} bags`}` : `${p.u ? pl1(p.u) : `${wordN(p.m)} −1 tiles`}`; return { no:`The ${SDN[c]} pan can’t be shared into ${wordN(n)} equal groups: ${what} ${(p.b % n ? p.b : p.u || p.m) === 1 ? "doesn’t" : "don’t"} divide by ${n}.` }; }
    const g = z => Array.from({ length:n }, () => ({ x:P[z].b / n, n:(P[z].u - P[z].m) / n, grp:true })).filter(q => q.x || q.n); const mid = stP(s, s.P, { pl:g("l"), pr:g("r") }), Q = { l:{ b:P.l.b / n, q:0, u:P.l.u / n, m:P.l.m / n }, r:{ b:P.r.b / n, q:0, u:P.r.u / n, m:P.r.m / n } }; return { P:Q, mid };
  }
  if((c = bad(z => (P[z].u + P[z].m) * n > 24 || P[z].b * n > 6))) return { no:"That would be too much for these scales." }; if((c = bad(z => P[z].q && P[z].q !== n))) return { no:`${cap(wordN(n))} of these parts don’t make a whole bag. How many would?` };
  const up = z => Object.assign({}, z, { b:z.b * n + (z.q ? 1 : 0), q:0, u:z.u * n, m:z.m * n }), g = z => { const p = P[z], L = []; for(let i = 0; i < n; i++) L.push(p.q ? { x:1, n:p.u - p.m, p:p.q, grp:true } : { x:p.b, n:p.u - p.m, grp:true }); return L.filter(q => q.x || q.n); }; return { P:{ l:up(P.l), r:up(P.r) }, mid:stP(s, s.P, { pl:g("l"), pr:g("r"), how:"copy" }), how:"join" };
}
const pl1 = n => `${vs(n)} ${n === 1 ? "tile" : "tiles"}`;
function bindSc(it, s){
  const svg = $("scS"), G1 = $("scG"); let D = null, an = null, raf1 = 0; s.K = s.K || [];
  const dim = s.dim;
  const words = () => { const g = $("scW"), m = $("scM"); if(g) g.innerHTML = scWork(s); if(m) m.innerHTML = scMsg(s); ["scU", "scR"].forEach(i => { const b = $(i); if(b) b.disabled = !s.H.length; }); const z = $("scZ"); if(z) z.hidden = tidyP(s.P); };
  const still = () => { useD(dim); G1.innerHTML = scDraw(stP(s, s.P), stP(s, s.P), 1); };
  /* from one picture to the next, one after another */
  const play = (seq, puff) => { cancelAnimationFrame(raf1); if(reduceMotion || document.hidden){ an = null; still(); words(); return; } an = { seq, i:0, t:0, last:performance.now(), puff }; const go = now => { if(!an || !document.contains(G1)) return; an.t += Math.min(60, now - an.last) / (an.seq[an.i][2] || 620); an.last = now; if(an.t >= 1){ if(++an.i >= an.seq.length){ an = null; still(); words(); return; } an.t = 0; an.puff = null; } useD(dim); const [A, B] = an.seq[an.i]; G1.innerHTML = scDraw(A, B, an.t, null, an.puff ? Object.assign({ t:an.t }, an.puff) : null); raf1 = requestAnimationFrame(go); }; raf1 = requestAnimationFrame(go); };
  const settleNow = () => { if(an){ cancelAnimationFrame(raf1); an = null; still(); words(); } };
  const push = () => { s.H.push(cp([s.P, s.W, s.K])); if(s.H.length > 60) s.H.shift(); s.marks = null; s.say = ""; const c = $("qCard").querySelector(".scAns input"); if(c) c.classList.remove("right", "wrong"); };
  const doOp = k => { settleNow(); const r = scMove(s, k); if(r.no){ s.say = `<span class="nSay">${r.no}</span>`; words(); return; } const A = stP(s, s.P); push(); s.P = r.P; wrote(s, OPN[k]); const B = stP(s, s.P); words(); play(r.mid ? [[A, r.mid, 720], [r.mid, Object.assign({}, B, { how:r.how || "" }), 760]] : [[A, B, 520]]); };
  const zero = (sd, at) => { if(!pairP(s.P[sd])) return; const p = s.P[sd], A0 = stP(s, s.P); push(); const om = at ? at.om : [`u${p.u - 1}`, `m${p.m - 1}`]; p.u--; p.m--; wrote(s, null); const B = stP(s, s.P), A = Object.assign({}, A0, { om:{ [sd]:om }, ren:true }); words(); play([[A, B, 460]], at && at.p); };
  const take = (sd, t, to) => { const A0 = stP(s, s.P), key = D0.k; push(); const f = { b:"b", q:"q", u:"u", m:"m" }[t]; s.P[sd][f]--; if(to) s.P[to][f]++; wrote(s, null); words(); play([[Object.assign({}, A0, { om:{ [sd]:[key] }, ren:true }), stP(s, s.P), 560]]); };
  let D0 = null; $("qCard").querySelectorAll("[data-op]").forEach(b => b.addEventListener("click", () => doOp(b.dataset.op)));
  const back = () => { settleNow(); const h = s.H.pop(); if(!h) return; const A = stP(s, s.P); [s.P, s.W, s.K] = h; s.say = ""; words(); play([[A, stP(s, s.P), 420]]); }; if($("scU")) $("scU").addEventListener("click", back);
  if($("scR")) $("scR").addEventListener("click", () => { settleNow(); if(!s.H.length) return; const A = stP(s, s.P); s.H = []; s.P = cp(s.P0); s.W = [QEQ(s.eq).concat("")]; s.K = []; s.say = ""; words(); play([[A, Object.assign(stP(s, s.P), { cut:true }), 520]]); }); if($("scZ")) $("scZ").addEventListener("click", () => { settleNow(); zero(["l", "r"].find(k => pairP(s.P[k]))); });
  /* hands */
  const at = e => { useD(dim); const r = svg.getBoundingClientRect(), z = Math.min(r.width / SCW, r.height / SCH); return [(e.clientX - r.left - (r.width - SCW * z) / 2) / z, (e.clientY - r.top - (r.height - SCH * z) / 2) / z, z]; };
  const pcAt = p => { let b = null, bd = 1e9; ["l", "r"].forEach(sd => { const Z = scPcs && scPcs[sd]; if(!Z) return; Z.P.forEach(q => { const cy = q.Y - q.h / 2, dx = Math.max(0, absI(p[0] - q.X) - q.w / 2), dy = Math.max(0, absI(p[1] - cy) - q.h / 2), d = Math.hypot(dx, dy) + Math.hypot(p[0] - q.X, p[1] - cy) * .02; if(d < bd){ bd = d; b = Object.assign({ sd }, q); } }); }); return bd < 12 / Math.max(.4, p[2] || 1) ? b : null; };
  const panAt = p => { for(const sd of ["l", "r"]){ const Z = D.Z[sd]; if(Z && Z.cx != null && absI(p[0] - Z.cx) < Z.w / 2 && p[1] > Z.y - Z.h && p[1] < Z.y + 34) return sd; } return ""; };
  const mateAt = () => { if(D.q.t !== "u" && D.q.t !== "m") return null; const t = D.q.t === "u" ? "m" : "u"; let b = null, bd = 1e9; D.Z[D.q.sd].P.filter(z => z.t === t).forEach(z => { const d = Math.hypot(z.X - D.at[0], z.Y - D.at[1]); if(d < bd){ bd = d; b = z; } }); return bd < Math.max(26, D.q.w * .95) ? b : null; };
  const held = () => { const o = stP(s, s.P, { om:{ [D.q.sd]:[D.q.k] } }), g = D.over; let h = scDraw(o, o, 1, { k:D.q, x:D.at[0], y:D.at[1], w:D.q.w }); if(g) h += `<rect x="${f1n(g.X - g.w / 2 - 3)}" y="${f1n(g.Y - g.h - 3)}" width="${f1n(g.w + 6)}" height="${f1n(g.h + 6)}" rx="8" fill="none" stroke="#0f766e" stroke-width="3.4"/>`; G1.innerHTML = h; };
  svg.addEventListener("pointerdown", e => { if(e.button || D) return; settleNow(); const p = at(e), q = pcAt(p); if(!q || q.t === "q"){ if(q){ s.say = `<span class="nSay">Part of a bag can’t come off by itself. Use a button.</span>`; words(); } return; } e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); } catch(z){} D = { q, at:[q.X, q.Y], off:[q.X - p[0], q.Y - p[1]], p0:p, mv:0, Z:cp(scPcs), id:e.pointerId }; svg.classList.add("drag"); });
  svg.addEventListener("pointermove", e => { const p = at(e); if(!D){ if(e.pointerType === "mouse"){ const q = an ? null : pcAt(p); svg.style.cursor = q && q.t !== "q" ? "grab" : ""; } return; } if(e.pointerId !== D.id) return; D.mv = Math.max(D.mv, Math.hypot(p[0] - D.p0[0], p[1] - D.p0[1])); if(D.mv < 5) return; D.at = [clamp(p[0] + D.off[0], 14, SCW - 14), clamp(p[1] + D.off[1], 20, SCH - 4)]; D.over = mateAt(); held(); });
  const up = e => { const d = D; if(!d || e && e.pointerId !== d.id) return; D = null; svg.classList.remove("drag"); D0 = d.q; const sd = d.q.sd;
    if(d.mv < 5){ still(); s.say = pairP(s.P[sd]) && (d.q.t === "u" || d.q.t === "m") ? `<span class="nSay">Drag ${d.q.t === "u" ? "the 1 onto a −1" : "the −1 onto a 1"}: together they make 0.</span>` : `<span class="nSay">Drag it off the pan to take it away.</span>`; words(); return; }
    if(d.over){ zero(sd, { om:[d.q.k, d.over.k], p:{ x:d.over.X, y:d.over.Y - d.over.h / 2 } }); return; } D = d; const to = panAt(d.at); D = null; if(to === sd){ still(); return; } if(d.q.t === "b" && !to && s.P.l.b + s.P.r.b + (s.P.l.q || s.P.r.q ? 1 : 0) === 1){ still(); s.say = `<span class="nSay">Then there would be no ${LX()} left to find.</span>`; words(); return; } if(to && s.P[to].u + s.P[to].m >= 24){ still(); return; } take(sd, d.q.t, to); };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", e => { if(D && e.pointerId === D.id){ D = null; svg.classList.remove("drag"); still(); } });
  /* a finger that starts on a piece moves it; anywhere else it scrolls the page */
  svg.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && !an && pcAt(at(e.touches[0]))) e.preventDefault(); }, { passive:false });
}
function markSc(it, s){
  const P = s.P, lev = near(wP(P.l, s.v), wP(P.r, s.v)), end = endP(s, P); if(empty(s.vals[0])) return { invalid:end ? `One bag is by itself. Now write what ${LX()} is.` : `Get one bag by itself, with the scales level. Then write what ${LX()} is.` };
  const r = readNum(s.vals[0]); if(r.err) return { invalid:"Type a number, like 5." }; const ok = near(r.x, s.v);
  if(ok && end) return { ok:true, marks:[true] }; if(ok) return { nudge:`${XV(s.v)} is right. Now show it: get one bag by itself, with the scales level.` };
  if(!lev) return { ok:false, marks:[false], fix:`The scales aren’t level any more, so this isn’t the same equation. Do the same to both pans: press Undo, or put the other pan right too.` };
  const [l, q] = QEQ(s.eq), X = z => letE(z).size > 0, a = valE(l, r.x), b = valE(q, r.x), nice = [a, b, r.x].every(z => isInt(r6(z * 100))), put = !nice ? "" : X(l) && X(q) ? `When ${XV(r.x)}, one side is ${VN(a)} and the other is ${VN(b)}. ` : `When ${XV(r.x)}, ${EX(X(l) ? l : q)} is ${VN(X(l) ? a : b)}, and it should be ${VN(X(l) ? b : a)}. `;
  return { ok:false, marks:[false], fix:put + (end ? "One bag is by itself on the scales, so what it balances with is one bag." : s.H.length ? "Keep going on the scales until one bag is by itself." : `On the scales, start with ${MV(s.best[0][2])} on both pans.`) };
}
/* =====================================================================
   SOLVING ON THE SCALES (sc) — make the moves on the scales at Sweet and
   Mild, write each line of working from Medium. One move, two moves, x on
   both sides: two moves at most. From Keep It Level. NESA dot point 4.
   ===================================================================== */
/* the shortest way, a move at a time: [{ m, l, r }] with each line as text */
const pathK = eq => { let L = mkL(eq), out = []; for(let i = 0; i < 6 && !solved(L); i++){ const m = bestMv(L); L = mvL(L, m); const [l, r] = lT(L); out.push({ m, l, r, L }); } return out; };
const bestS = eq => { const P = pathK(eq), [l, r] = QEQ(eq), R = [[l, r, mvH(P[0].m)]]; P.forEach((p, i) => R.push([p.l, p.r, P[i + 1] ? mvH(P[i + 1].m) : ""])); return R; }, bestW = eq => pathK(eq).map(p => [p.l, p.r, mvH(p.m)]);
const SOLVE = eq => LNS(bestS(eq), { cls:"why" }), vOf = eq => solX(mkL(eq)), TW_ = n => n === 1 ? "one move" : `${wordN(n)} moves`;
/* both sides, with the number put back */
const chkS = (eq, v) => { const [l, r] = QEQ(eq), L = letE(l).size > 0, R = letE(r).size > 0; return L && R ? `Check: ${WK(l, v)}, and ${WK(r, v)}.` : `Check: ${WK(L ? l : r, v)}.`; };
/* Spicy is working only: there the scales come back as the check (the makers pass a Spicy question on as "med", so that −x bags and parts can be drawn) */
let LVNOW = ""; const klQ = (eq, tab, l, sty, o) => Object.assign({ eng:"kl", view:VIEW.kl, mq:{ tab, l, s:eq, sty } }, o || {}, LVNOW === "spicy" ? { after:true } : {});
/* one of the tool’s own equations at this level. ok(v, line, q) */
const eqK = (tab, l, ok) => { const f = KL["mk" + tab]; return tryQ(() => f(l), q => { const L = mkL(q.s); return !L.err && (!ok || ok(solX(L), L, q)); }, 900); };
const simpleS = L => [L.l, L.r].every(z => !(z.k > 1) && !(z.q > 1)), tabOf = L => L.l.a && L.r.a ? 3 : nMv(L) > 1 ? 2 : 1;

/* ---------- read the scales ---------- */
function scRead(level){
  const sw = level === "sweet", a = rnd(2, 3), v = rnd(2, 5), b = rnd(2, 5), c = sw ? 0 : pick([0, 1]), neg = !sw && !c && half(.5); if(c && a === 1) return null;
  let l, r; if(c){ const d = (a - c) * v + b; l = axb(a, b, "x"); r = axb(c, d, "x"); if(d > 14) return null; } else { l = axb(a, neg ? -b : b, "x"); r = String(a * v + (neg ? -b : b)); if(+r < 1 || +r > 16) return null; }
  const eq = `${l} = ${r}`, T = QEQ(eq); if(vOf(eq) == null) return null; const pic = scPicQ(eq, v); if(!pic) return null;
  const no = c ? [[`${axb(a + c, b, "x")} = ${readX(r).b}`, "The bags on the right have been put with the ones on the left. Each side of the = is one pan."], [`${a + b}x = ${r}`, "A bag and a tile aren’t the same thing, so they can’t be added together."]] : [[`${a + b}x = ${r}`, "A bag and a tile aren’t the same thing, so they can’t be counted together."], neg ? [`${a}x + ${b} = ${r}`, `Those are −1 tiles. Each one makes the left side 1 less.`] : [`${b}x + ${a} = ${r}`, `There ${a === 1 ? "is one bag" : `are ${wordN(a)} bags`}, and ${b} ${b === 1 ? "tile" : "tiles"}.`], [`${a}x = ${+r}`, `That leaves out the ${neg ? "−1 " : ""}tiles on the left.`]];
  return CH({ cat:"sc-read", key:"read", q:"The scales are level. Which equation do they show?", pic, sig:eq, why:() => `The left pan has ${a} bags of ${LX()} and ${neg ? `${b} −1 tiles, which is ${EX(T[0])}` : `${b} more, which is ${EX(T[0])}`}. The right pan has ${c ? `${EX(T[1])}` : VN(+r)}. Level means they are the same: ${EQ(eq)}.` }, [[EQ(eq)], ...no.map(z => [EQ(z[0]), z[1]])], 3);
}
/* a picture of the scales with nothing written under them */
const scPicQ = (eq, v) => { const [l, r] = QEQ(eq), s = { v }, P = { l:panOf(l), r:panOf(r) }, st = stP(s, P, { eq:false }); useD("p"); const h = scDraw(st, st, 1); return h ? `<svg class="pcPic fqP scP" viewBox="0 8 ${SCW} ${SCH - 30}" role="img" aria-label="A pair of scales, level">${h}</svg>` : ""; };

/* ---------- make the moves on the scales ---------- */
const PADS = {
  add:{ sweet:() => { const b = rnd(2, 5), v = rnd(2, 6); return b === v ? null : [axb(1, b, "x"), String(v + b)]; }, mild:() => { const b = rnd(2, 5), r = rnd(1, 6); return [axb(1, -b, "x"), String(r)]; } },
  mul:{ sweet:() => { const a = rnd(2, 4), v = rnd(2, a > 3 ? 4 : 5); return a === v ? null : [`${a}x`, String(a * v)]; }, mild:() => { const k = rnd(2, 4), r = rnd(2, 5); return k === r || k * r > 16 ? null : [`x/${k}`, String(r)]; } },
  two:{ sweet:() => { const a = rnd(2, 3), b = rnd(1, 4), v = rnd(2, 5); return a * v + b > 15 || a === v ? null : [axb(a, b, "x"), String(a * v + b)]; }, mild:() => { const a = rnd(2, 3), b = rnd(2, 4), v = rnd(2, 5), r = a * v - b; return r < 1 || r > 10 || a === v ? null : [axb(a, -b, "x"), String(r)]; } },
  both:{ sweet:() => { const c = 1, a = rnd(3, 4), v = rnd(2, 4); return a === v ? null : [`${a}x`, axb(c, (a - c) * v, "x")]; }, mild:() => { const c = rnd(1, 2), a = c + 1, b = rnd(1, 4), v = rnd(2, 6); return b === v ? null : [axb(a, b, "x"), axb(c, b + v, "x")]; } }
};
const PADO = { add:{ sweet:["-1", "+1", "-x", "/2"], mild:["-1", "+1", "/2", "*2"] }, mul:{ sweet:["-1", "+1", "/2", "/3", "/4"], mild:["-1", "+1", "/2", "*2", "*3", "*4"] }, two:{ sweet:["-1", "+1", "-x", "/2", "/3"], mild:["-1", "+1", "-x", "/2", "/3"] }, both:{ sweet:["-1", "+1", "-x", "/2", "/3"], mild:["-1", "+1", "-x", "/2", "/3"] } };
const PADC = { add:"sc-one", mul:"sc-one", two:"sc-two", both:"sc-both" };
const scPad = kind => function scPad(level){
  const z = PADS[kind][level](); if(!z) return null; const [l, r] = half(.24) && kind !== "both" ? [z[1], z[0]] : z, eq = `${l} = ${r}`, v = vOf(eq); if(!(v > 0) || !isInt(v)) return null; const n = nMv(mkL(eq));
  return SCQ({ cat:PADC[kind], q:`Solve ${EQ(eq)} on the scales. Get one bag by itself, and be fair to both sides.`, why:() => chkS(eq, v) }, { eq, v, ops:PADO[kind][level], best:bestS(eq), end:(p => ({ l:panOf(p.l), r:panOf(p.r) }))(pathK(eq).pop()), key:"pad" + kind, n });
};
const scPadA = scPad("add"), scPadM = scPad("mul"), scPadT = scPad("two"), scPadB = scPad("both");

/* ---------- choosing a move ---------- */
function moveOpts(eq, page, n){ const L = mkL(eq), O = optM(L, { page, pic:!page, n:n || 4 }), g = O[0]; /* a move that leaves fewer moves to make is closer, even when the numbers get awkward: never offered as "no closer" */ const far = z => z.k !== "a" || !!z.L2 && nMv(z.L2) >= nMv(L) && ![[z.L2.l, z.L2.r], [z.L2.r, z.L2.l]].some(([p, r]) => p.a === -1 && !p.b && !r.a); return { L, O:O.filter(far), g, no:O.filter(z => z.k !== "g" && far(z)) }; }
/* why a move is fair but no use, without saying again that it is fair */
const noUse = w => cap(noGo(w).replace(/^(Both sides are still the same|The scales stay level), so it is allowed\. (But )?/, "").replace(/^Yes, you can: /, "It says the same thing: "));
const cutYes = w => cap(String(w || "").replace(/^Yes(, you can)?: /, "")), noGo = w => String(w || "").replace(/ Carry on from here, or choose again\./, "");
function scMoveQ(level){ LVNOW = level;
  const lo = lowL(level), l = LVE[level], tab = pick(lo ? [1, 2] : [2, 2, 3]), q = eqK(tab, l, (v, L) => simpleS(L) || level !== "spicy"); if(!q) return null; const eq = q.s, page = q.sty === "page" || !lo, { L, O, g, no } = moveOpts(eq, page, 4), n = nMv(L); if(no.length < 2) return null;
  return CH(Object.assign({ cat:"sc-move", key:"move" + tab, q:`${EQ(eq)}. Which move ${n === 1 ? `gets ${LX()} by itself` : "gets you closer to the answer"}?`, sig:eq, why:() => `${mvH(g.m)} on both sides gives ${lH(g.L2)}. ${cutYes(g.w)}` }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" })), [[g.t], ...shuffle(no).slice(0, 3).map(z => [z.t, noGo(z.w)])], lo ? 3 : 4);
}
/* three moves for one equation: closer, allowed but no closer, not allowed */
function scKinds(level){ LVNOW = level;
  const l = LVE[level], tab = pick(level === "mild" ? [1, 2] : [2, 3]), q = eqK(tab, l, (v, L) => simpleS(L)); if(!q) return null; const eq = q.s, { L, O, g } = moveOpts(eq, true, 9), A = O.filter(z => z.k === "a"), X = O.filter(z => z.k === "x"); if(!A.length || !X.length) return null; const T = [[g, "g"], [pick(A), "a"], [pick(X), "x"]], n = z => cutYes(noGo(z.w));
  return SORTQ(Object.assign({ cat:"sc-move", key:"kinds", q:`${EQ(eq)}. What does each move do?`, sig:eq, nudge:"Is it the same on both sides? Then is it any closer?", why:() => T.map(z => `<span class="kL"><b>${z[0].t}</b> ${z[1] === "g" ? `gets closer. ${n(z[0])}` : z[1] === "a" ? `is fair, but no closer. ${noUse(z[0].w)}` : "isn’t fair. Only one side changes."}</span>`).join("") }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" })), T.map(z => [z[0].t, z[1]]), [["g", "Gets closer"], ["a", "Fair, but no closer"], ["x", "Not fair"]]);
}

/* ---------- the next line of working ---------- */
const slipOf = (eq, q) => { const L = mkL(eq); if(L.err) return ""; const xi = X_IS(q), ng = [[L.l, L.r], [L.r, L.l]].find(([p, r]) => p.a === -1 && !p.b && !r.a); if(xi && ng && near(xi.v, ng[1].b)) return `${EX("-x")} is ${VN(ng[1].b)}, so ${LX()} is ${VN(-ng[1].b)}.`; for(const z of optM(L, { page:true, n:9 })){ if(z.k === "x") continue; const W = wrongL(L, z.m, z.L2) || []; for(const w of W){ const R = readQ(lE(w.L).replace(/ /g, "")); if(!R.err && sameEq(R, q)) return w.w; } } return ""; };
function scLine(level){ LVNOW = level;
  const typed = !lowL(level), l = LVE[level], tab = pick(level === "mild" ? [1, 2, 2] : [2, 2, 3]), q = eqK(tab, l, (v, L) => level === "spicy" || simpleS(L) || half(.6)); if(!q) return null; const eq = q.s, L = mkL(eq), m = bestMv(L), L2 = mvL(L, m); if(m[0] === "w") return null; const W = (wrongL(L, m, L2) || []).slice(0, 3); if(W.length < 2) return null;
  const n1 = QEQ(eq), o = Object.assign({ cat:"sc-line", key:"line" + tab, sig:eq, why:() => `${mvH(m)} on both sides of ${EQ(eq)} gives ${lH(L2)}.` }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" }));
  if(!typed) return CH(Object.assign(o, { q:`${EQ(eq)}. The move is ${mvH(m)} on both sides. What is the next line?` }), [[lH(L2)], ...W.map(z => [lH(z.L), z.w])], 3);
  const R2 = readQ(lE(L2).replace(/ /g, "")), v = solX(L);
  return MBQ(Object.assign(o, { q:`${EQ(eq)}. The move is ${mvH(m)} on both sides. Write the next line.` }), [{ al:"The next line", letters:"x" }], "@0@", ([z]) => {
    if(sameEq(z, R2)) return tidyS(z.l) && tidyS(z.r) ? true : { nudge:"That is right so far. Now work out each side." }; const s = slipOf1(L, m, L2, z); if(s) return s;
    if(sameEq(z, readQ(eq.replace(/ /g, "")))) return { nudge:"That is the line you started with. Now make the move." }; if(typeof z.v === "number" && near(z.v, v)) return X_IS(z) ? { nudge:`That is the answer. Write the line that comes straight after ${mvH(m)}.` } : { nudge:`That is true, but it isn’t what ${mvH(m)} on both sides gives.` }; return ""; }, { sol:lE(L2) });
}
const slipOf1 = (L, m, L2, q) => { for(const w of wrongL(L, m, L2) || []){ const R = readQ(lE(w.L).replace(/ /g, "")); if(!R.err && sameEq(R, q)) return w.w; } return ""; };
/* working with gaps in it */
function scMiss(level){ LVNOW = level;
  const l = LVE[level], tab = level === "sweet" ? pick([1, 2]) : pick([2, 3]), q = eqK(tab, l, (v, L) => simpleS(L) && isInt(v)); if(!q) return null; const eq = q.s, P = pathK(eq), v = vOf(eq); if(P.some(p => p.m[0] === "w") || P.length !== (tab === 1 ? 1 : 2)) return null;
  const num = p => { const L = p.L; return L.r.a === 0 ? "r" : "l"; }, F0 = [], rows = P.map((p, i) => { const sd = num(p), ans = p.L[sd].b, was = i ? P[i - 1].L : mkL(eq); if(was[sd].a !== 0) { const o = p.L[sd]; if(o.a !== 0) return null; } const L0 = was, wr = (wrongL(L0, p.m, p.L) || []).filter(z => z.L[sd].a === 0 && !near(z.L[sd].b, ans)).map(z => [z.L[sd].b, z.w]); F0.push(Fr_(ans, wr, { al:`Line ${i + 2}` })); return sd === "r" ? [exH0(p.l), `@${i}@`] : [`@${i}@`, exH0(p.r)]; }); if(rows.some(z => !z)) return null;
  const [a, b] = QEQ(eq), tpl = `<div class="lnS gap"><span class="lL">${exH0(a)}</span><span class="lE">=</span><span class="lR">${exH0(b)}</span>${rows.map((z, i) => `<span class="lL pw">${MV(mvH(P[i].m))}</span><i></i><span class="lR pw">${MV(mvH(P[i].m))}</span><span class="lL">${z[0]}</span><span class="lE">=</span><span class="lR">${z[1]}</span>`).join("")}</div>`;
  return NUMQ(Object.assign({ cat:"sc-line", key:"miss" + tab, q:`Fill in the ${P.length > 1 ? "gaps" : "gap"} in the working for ${EQ(eq)}.`, sig:eq, calc:false, why:() => `${P.map((p, i) => `${mvH(p.m)} on both sides gives ${EQ(`${p.l} = ${p.r}`)}.`).join(" ")} ${chkS(eq, v)}` }, klQ(eq, tab, l, q.sty, { start:"pans", stop:P.length > 1 ? (level === "sweet" ? "m1" : "m1") : "pans", help:["m1"] })), F0, tpl);
}

/* ---------- solve it, and write the working ---------- */
const WKK = { one:[1, "sc-one", 1], two:[2, "sc-two", 2], both:[3, "sc-both", 2], br:[2, "sc-two", 2] };
const scWrk = kind => function scWrk(level){ LVNOW = level;
  const [tab, cat, min] = WKK[kind], l = LVE[level], q = eqK(tab, l, (v, L) => (kind === "br") === !simpleS(L) && (kind !== "one" || !isInt(v) || v < 0 || absI(v) > 9)); if(!q) return null; const eq = q.s, v = vOf(eq), n = nMv(mkL(eq));
  return WKQ(Object.assign({ cat, key:"wk" + kind, q:`Solve ${EQ(eq)}. Write a line of working for ${min === 1 ? "the" : "each"} move.`, why:() => chkS(eq, v) }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"m1", help:["m1"] })), { eq, v, min, best:bestW(eq), whyW:() => `${SOLVE(eq)}${chkS(eq, v)}`, slip:(b, z) => slipOf(`${b.l} = ${b.r}`, z), n });
};
const scWork1 = scWrk("one"), scWork2 = scWrk("two"), scWorkB = scWrk("both"), scWorkBr = scWrk("br");
/* solve it, any way: only the answer */
function scAns(level){ LVNOW = level;
  const l = LVE[level], tab = pick(level === "sweet" ? [1, 2, 3] : [1, 2, 2, 3]), q = eqK(tab, l, (v, L) => simpleS(L)); if(!q) return null; const eq = q.s, v = vOf(eq), L = mkL(eq), X = L.l.a ? L.l : L.r, t = (L.l.a ? L.r : L.l).b, W = L.l.a && L.r.a ? [] : [[X.b ? (t + X.b) / X.a : null, X.b ? `${X.b > 0 ? "Take" : "Add"} the ${vs(absI(X.b))} ${X.b > 0 ? "away from" : "to"} both sides.` : ""], [X.b ? t - X.b : t - X.a, X.b ? `That is what ${EX(cT(X.a))} is. How much is one ${LX()}?` : `That takes ${vs(X.a)} away. ${EX(cT(X.a))} means ${vs(X.a)} × x.`], [t / X.a - X.b, X.b ? `The ${vs(absI(X.b))} would have to be shared too.` : ""]].filter(z => z[1]);
  return NUMQ(Object.assign({ cat:["", "sc-one", "sc-two", "sc-both"][tab], key:"ans" + tab, q:`Solve ${EQ(eq)}.`, sig:eq, calc:false, why:() => `${SOLVE(eq)}${chkS(eq, v)}` }, klQ(eq, tab, l, q.sty, { start:"pans", stop:"m1", help:["m1"] })), [Fr_(v, W, { al:"What x is" })], `<span class="ansW">${LX()} =</span> @0@`);
}

/* ---------- check it ---------- */
function scChk(level){ LVNOW = level;
  const l = LVE[level], tab = level === "sweet" ? 2 : pick([2, 3]), q = eqK(tab, l, (v, L) => (simpleS(L) || !lowL(level)) && (level !== "sweet" || isInt(v))); if(!q) return null; const eq = q.s, v = vOf(eq), ok = half(.4), t = ok ? v : r6(v + pick([-2, -1, 1, 2])), [a, b] = QEQ(eq), who = pick(PEOPLE); if(t === 0 || (t < 0) !== (v < 0)) return null; const A = valE(a, t), B = valE(b, t), X = z => letE(z).size > 0; if(!isInt(r6(A * 100)) || !isInt(r6(B * 100))) return null;
  const slip = (e, x) => { const p = readX(e), L = []; if(!X(e)) return L; if(isInt(p.a) && absI(p.a) > 1 && isInt(x) && x > 0 && x < 10) L.push([+`${absI(p.a)}${x}` * Math.sign(p.a) + p.b, `${EX(cT(p.a))} means ${vs(p.a)} × x, not the digits side by side.`]); if(isInt(p.a) && absI(p.a) > 1) L.push([p.a + x + p.b, `${EX(cT(p.a))} means ${vs(p.a)} × x, not ${vs(p.a)} + x.`]); L.push([p.a * x, `That leaves out the ${vs(absI(p.b))}.`]); return L; };
  const rows = [[a, A], [b, B]].filter(z => X(z[0]) || X(a) && X(b)).map(z => rowF(`${EX(z[0])} is`, Fr_(z[1], slip(z[0], t), {})));
  return FORMQ(Object.assign({ cat:"sc-chk", key:"chk", q:`${who} solves ${EQ(eq)} and gets ${XV(t)}. Put ${VN(t)} back into the equation. Is ${who} right?`, sig:eq + t, why:() => `${X(a) && X(b) ? `${WK(a, t)}, and ${WK(b, t)}` : WK(X(a) ? a : b, t)}. ${ok ? `Both sides are ${VN(A)}, so ${who} is right.` : `${X(a) && X(b) ? `${VN(A)} and ${VN(B)} aren’t the same` : `It should be ${VN(X(a) ? B : A)}`}, so ${XV(t)} isn’t the answer. It is ${XV(v)}.`}` }, klQ(eq, tab, l === "spicy" ? "med" : l, q.sty === "page" ? "weights" : q.sty, { start:"pans", stop:"pans" })), rows.concat([rowYN(`Is ${who} right?`, ok, "", "Yes", "No")]));
}
/* which equation has the same answer? */
function scSame(level){
  const l = LVE[level], q = eqK(2, level === "medium" ? "mild" : l, (v, L) => simpleS(L) && isInt(v) && v !== 1 && [L.l, L.r].every(z => isInt(z.a) && isInt(z.b))); if(!q) return null; const eq = q.s, L = mkL(eq), v = solX(L), X = L.l.a ? "l" : "r", O1 = X === "l" ? "r" : "l", c = rnd(2, 6), kind = pick(level === "medium" ? ["+", "x"] : ["x", "*"]), G = kind === "+" ? mvL(L, ["+", c]) : kind === "x" ? mvL(L, ["x", rnd(1, 3)]) : (k => ({ l:{ a:L.l.a * k, b:L.l.b * k }, r:{ a:L.r.a * k, b:L.r.b * k } }))(rnd(2, 3)); if(!isInt(G.l.a) || !isInt(G.r.a)) return null;
  const say = kind === "+" ? (() => { const d = r6(G.l.b - L.l.b); return `${vs(d)} has been added to both sides`; })() : kind === "x" ? "the same number of x has been added to both sides" : "both sides have been multiplied by the same number";
  const bad = [[{ [X]:{ a:L[X].a, b:r6(L[X].b + c) }, [O1]:L[O1] }, `Only one side has ${c} more, so the sides aren’t the same any more.`], [{ [X]:{ a:L[X].a, b:r6(L[X].b + c) }, [O1]:{ a:0, b:r6(L[O1].b - c) } }, `One side has ${c} more, and the other has ${c} less.`], [{ [X]:{ a:r6(L[X].a + 1), b:L[X].b }, [O1]:L[O1] }, "One side has another x, and the other side doesn’t."]].filter(z => { const s = solX(z[0]); return s != null && !near(s, v) && isInt(r6(s * 60)); }); if(bad.length < 2) return null;
  return CH({ cat:"sc-same", key:"same", q:`Which equation has the same answer as ${EQ(eq)}?`, sig:eq, why:() => `In ${lH(G)}, ${say}, so what was true is still true. Both are true when ${XV(v)}.` }, [[lH(G)], ...shuffle(bad).map(z => [lH(z[0]), z[1]])], 3);
}
/* make one */
const MAKK = [["two", v => `Make an equation that takes <b>two</b> moves to solve, and has the answer ${XV(v)}.`, (z, v, L) => { const n = nMv(L); return n === 2 ? true : n < 2 ? { nudge:`That is true for ${XV(v)}, but it only takes ${n === 1 ? "one move" : "no moves"}. Make it take two.` } : { nudge:`That is true for ${XV(v)}, but it takes ${wordN(n)} moves. Make one that takes two.` }; }, v => `${2}x + 3 = ${2 * v + 3}`, v => `Start from ${XV(v)}, and do two things to both sides. × 2, then + 3, makes ${EQ(`2x + 3 = ${2 * v + 3}`)}. Solving it undoes them.`],
  ["both", v => `Make an equation with ${LX()} on <b>both</b> sides that has the answer ${XV(v)}.`, (z, v) => z.A.L.length && z.B.L.length ? true : { nudge:`That is true for ${XV(v)}, but ${LX()} is only on one side. Put some on both.` }, v => `3x = ${axb(1, 2 * v, "x")}`, v => `Start from ${XV(v)}. × 2 makes ${EQ(`2x = ${2 * v}`)}. Then put one more ${LX()} on both sides: ${EQ(`3x = ${axb(1, 2 * v, "x")}`)}.`]];
function scMake(level){
  const k = pick(level === "medium" ? [0] : [0, 1, 1]), v = k ? pick([3, 4, 5, 6, -2]) : pick(level === "medium" ? [3, 4, 5, 6] : [-3, -2, 2.5, 4]), [id, q, ok, sol, why] = MAKK[k];
  return MBQ({ cat:"sc-make", key:"mk" + id, q:q(v), sig:id + v, why:() => why(v) }, [{ al:"Your equation", letters:"x" }], "@0@", ([z]) => {
    if(!z.L.length) return { nudge:`Put ${LX()} in it.` }; if(z.v === "all") return { nudge:"That is true for every number. Make one that is true for only one." }; const L = mkL(`${z.l} = ${z.r}`); if(typeof z.v !== "number" || L.err) return "No number makes that one true."; const l = WK(z.l, v), r = WK(z.r, v); return near(z.v, v) ? ok(z, v, L) : `Put ${VN(v)} in: the left side is ${l} and the right side is ${r}, so it isn’t true for ${XV(v)}.`; }, { sol:sol(v) });
}

/* ---------- what went wrong? ---------- */
const MSK = {
  move:l => { const q = eqK(2, LVE[l] === "spicy" ? "med" : LVE[l], (v, L) => simpleS(L) && isInt(v) && L.l.a > 1 && L.l.b > 0 && !L.r.a); if(!q) return null; const L = mkL(q.s), b = L.l.b, t = L.r.b, a = L.l.a; return { lines:LNS([[`${cT(a)} + ${b}`, String(t), ""], [cT(a), String(t + b), ""]], { cls:"mini" }), L:[[`The ${b} went across, instead of coming off both sides`], [`${vs(t)} + ${b} isn’t ${vs(t + b)}`, "That sum is right. It is the wrong thing to do."], [`You can’t start with the ${b}`, `You can: ${MINUS} ${b} on both sides is a good first move.`]], w:`${mvH(["-", b])} on both sides gives ${EQ(`${cT(a)} = ${t - b}`)}. Moving the ${b} across makes one side ${b} less and the other ${b} more.` }; },
  minus:l => { const a = rnd(2, 6), v = rnd(3, 9), t = a * v; if(a === v) return null; return { lines:LNS([[`${a}x`, String(t), ""], ["x", String(t - a), ""]], { cls:"mini" }), L:[[`${EX(`${a}x`)} is ${a} lots of ${LX()}, so share into ${a}`], [`${t} ${MINUS} ${a} isn’t ${t - a}`, "That sum is right. It is the wrong thing to do."], ["You can’t take away from both sides", `You can. It is fair, but it doesn’t leave ${LX()} by itself.`]], w:`${EX(`${a}x`)} means ${a} × x, so ÷ ${a} undoes it: ${XV(v)}. Check: ${a} × ${v} = ${t}.` }; },
  one:l => { const a = rnd(2, 5), b = rnd(2, 8), v = rnd(3, 8), t = a * v + b; if(t % a === 0) return null; const w = r6(t / a); if(!isInt(r6(w * 100))) return null; return { lines:LNS([[`${a}x + ${b}`, String(t), ""], [`x + ${b}`, nT(t / a), ""]], { cls:"mini" }), L:[[`The ${b} wasn’t divided by ${a}`], [`${t} ÷ ${a} isn’t ${plainM(vN0(w))}`, "That sum is right. Look at the left side."], ["You can’t divide first", `You can, if everything on both sides is divided.`]], w:`÷ ${a} has to share everything on the left: ${EQ(`x + ${nT(b / a)} = ${nT(t / a)}`)}. It is easier to take the ${b} off first.` }; },
  half:l => { const k = rnd(2, 5), r = k * rnd(1, 4); return { lines:LNS([[`x/${k}`, String(r), ""], ["x", String(r / k), ""]], { cls:"mini" }), L:[[`${LX()} has been divided by ${k}, so multiply to undo it`], [`${r} ÷ ${k} isn’t ${r / k}`, "That sum is right. It is the wrong thing to do."], ["Nothing", `Check it: ${r / k} ÷ ${k} isn’t ${r}.`]], w:`${EX(`x/${k}`)} is one part of ${LX()}. × ${k} puts ${wordN(k)} parts together: ${XV(r * k)}.` }; },
  side:l => { const c = rnd(1, 3), a = c + rnd(2, 3), v = rnd(3, 7), d = (a - c) * v; return { lines:LNS([[`${a}x`, axb(c, d, "x"), ""], [cT(a + c), String(d), ""]], { cls:"mini" }), L:[[`${EX(cT(c))} came off one side and went onto the other`], [`${EX(`${a}x`)} + ${EX(cT(c))} isn’t ${EX(cT(a + c))}`, "That is right. It is the wrong thing to do."], [`You can’t take ${EX(cT(c))} away until you know ${LX()}`, `You can. Every ${LX()} is the same number, so the same comes off both sides.`]], w:`Take ${EX(cT(c))} off both sides: ${EQ(`${cT(a - c)} = ${d}`)}, so ${XV(v)}.` }; },
  neg:l => { const b = rnd(5, 9), r = rnd(1, 3), v = r - b; if(b - r === r) return null; return { lines:LNS([[`x + ${b}`, String(r), ""], ["x", String(b - r), ""]], { cls:"mini" }), L:[[`${r} ${MINUS} ${b} is less than 0`], [`It should be ${b} + ${r}`, `Adding ${b} doesn’t undo + ${b}.`], ["There is no answer", `There is: ${LX()} can be less than 0.`]], w:`${mvH(["-", b])} on both sides gives ${nbH(`${r} ${MINUS} ${b} = ${vs(v)}`)}, so ${XV(v)}. Check: ${nbH(`${vs(v)} + ${b} = ${r}`)}.` }; },
  br:l => { const k = rnd(2, 4), b = rnd(2, 6), v = rnd(3, 8), t = k * (v + b); return { lines:LNS([[`${k}(x + ${b})`, String(t), ""], [`${k}x + ${b}`, String(t), ""]], { cls:"mini" }), L:[[`There are ${k} lots of the ${b} as well`], [`${t} should be divided by ${k}`, "Not yet. This line only writes the brackets out."], ["Brackets can’t be written out in an equation", "They can, if every part is multiplied."]], w:`${k} lots of ${EX(`x + ${b}`)} is ${EX(`${k}x + ${k * b}`)}. Or ÷ ${k} first: ${EQ(`x + ${b} = ${v + b}`)}.` }; },
  sub:l => { const b = rnd(9, 15), r = rnd(3, 7), v = b - r; if(v === r) return null; return { lines:LNS([[`${b} - x`, String(r), ""], ["x", String(r - b), ""]], { cls:"mini" }), L:[[`Taking ${b} from ${EX(`${b} - x`)} leaves ${EX("-x")}, not ${LX()}`], [`${r} ${MINUS} ${b} isn’t ${vs(r - b)}`, "That sum is right. Look at the left side."], [`You can’t take ${b} away, because ${r} is smaller`, "You can. The answer is just less than 0."]], w:`${mvH(["-", b])} gives ${EQ(`-x = ${r - b}`)}, so ${XV(v)}. Check: ${nbH(`${b} ${MINUS} ${v} = ${r}`)}.` }; }
};
const scMis = misQ("sc-mis", MSK, { sweet:["move", "minus"], mild:["move", "minus", "half", "side"], medium:["one", "neg", "side", "br"], spicy:["sub", "one", "br", "neg"] });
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
