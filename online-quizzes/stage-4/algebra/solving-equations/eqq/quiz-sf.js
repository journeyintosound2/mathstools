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
ENG.we = (function(HOOK){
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
     WHAT'S THE EQUATION?: settings
     ===================================================================== */
  const STORE = "mmt.whatsTheEquation.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Which equation fits?", 2:"Write it and solve it", 3:"Into a formula", 4:"Does it fit?" };
  const SET0 = { tab:1, lev:"mix", what:true, tem:false, bar:"lev" };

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


  /* ================= relate/sbar.js: bar models for a story and its equation (Stage 4 Equations, 28 December 2026) =================
     After solve.js. Two rows of the same length: two ways to say one amount. Boxes of x are purple, numbers blue, the other amount grey. Lengths are to scale, with the number that works in the boxes of x.
       rowsL(L, o)       the two rows for a line of solve.js, { T, B, v }, or null when it can’t be drawn. Something taken away goes to the other row, and a part (x/3) is drawn three times, so every box is a whole one
       BR(L, o)          the state of a picture: { m:"bar", T, B, len, rt, rb, eq }. o.u writes a number ($6), rt and rb the words over and under the rows, len the length that fills the board
       rawR(L, m, L2, o) the same rows with a move made but not tidied up: what goes is faded and dashed, or the rows are cut into equal groups and one group is kept
       barX(sp, b, A, B, t, o)  draws it on its way from one state to another · miniB(state, w, h) a small one to choose from
       a piece: { t:"x" | "n" | "q" | "o", v its length, lab, c:"x" "b" "c" "k", g:group, gone, id } */
  const SBC = { x:["#ede9fe", "#7c3aed", "#5b21b6"], b:["#dbeafe", "#2563eb", "#1e3a8a"], c:["#e2e8f0", "#64748b", "#0f172a"], k:["#dcfce7", "#16a34a", "#14532d"], o:["#f8fafc", "#94a3b8", "#94a3b8"], r:["#fee2e2", "#dc2626", "#991b1b"] };
  function rowsL(L, o){
    o = o || {}; const v = o.v == null ? solX(L) : o.v, u = o.u || nB; if(v == null || v < -1e-9) return null;
    const den = S1 => S1.a && !isInt(S1.a) && !(S1.k > 1) ? frV(S1.a).d : 1, q = Math.max(L.l.q || 1, L.r.q || 1, den(L.l), den(L.r)); if(q > 6) return null;
    const R = { l:[], r:[] }, ot = { l:"r", r:"l" }; let ok = true, bn = 0;
    const X = (s, n, g) => { for(let i = 0; i < n; i++) R[s].push({ t:"x", v, lab:"~x~", c:"x", g:g == null ? i : g }); }, N = (s, n, g, c) => { if(n > 0) R[s].push({ t:"n", n, v:n, lab:u(n), c, g }); };
    ["l", "r"].forEach(s => {
      const S1 = L[s], a = S1.a, b = S1.b, k = S1.k || 1, c = a ? "b" : "c", tot = !a; if(S1.k > 1 && !isInt(a) || a < 0){ ok = false; return; }
      if(S1.q > 1){ if(S1.q !== q || !isInt(a)) { ok = false; return; } X(s, a, a > 1 ? null : 0); if(b > 0) N(s, b, "e", c); else if(b < 0) N(ot[s], -b, "o", "b"); return; }
      const xa = nrm(a * q); if(!isInt(xa)){ ok = false; return; }
      if(k > 1){ for(let i = 0; i < k; i++){ X(s, a, "g" + i); if(b > 0) N(s, b, "g" + i, c); } if(b < 0) for(let i = 0; i < k; i++) N(ot[s], -b, "o" + i, "b"); return; }
      X(s, xa); if(b > 0) for(let i = 0; i < q; i++) N(s, b, "n" + i, c); else if(b < 0) for(let i = 0; i < q; i++) N(ot[s], -b, "o" + i, "b");
    });
    if(!ok || !R.l.length || !R.r.length || R.l.length > 13 || R.r.length > 13) return null; const len = z => z.reduce((a, p) => a + p.v, 0); if(!eq0(len(R.l), len(R.r))) return null;
    /* what is taken away stands after the amount that is left */
    ["l", "r"].forEach(s => { R[s] = R[s].filter(p => !/^o/.test(p.g)).concat(R[s].filter(p => /^o/.test(p.g))); });
    const up = L.l.a ? "l" : "r"; return Object.assign({ T:nmP(R[up], "T"), B:nmP(R[ot[up]], "B"), v }, { len:len(R.l) });
  }
  /* names, so that a piece keeps its place from one picture to the next */
  function nmP(P, r){ const N = {}; return P.map(p => { const k = p.t + (p.gone ? "g" : "") + (p.c === "b" ? "b" : ""); N[k] = (N[k] || 0) + 1; return Object.assign({}, p, { id:p.id || r + k + N[k] }); }); }
  const BR = (L, o) => { o = o || {}; const R = rowsL(L, o); return R ? Object.assign({ m:"bar" }, R, { full:o.len || R.len, rt:o.rt || "", rb:o.rb || "", eq:o.eq || "" }) : null; };
  function rawR(L, m, L2, o){
    const A = rowsL(L, o), Z = rowsL(L2, o), u = (o && o.u) || nB, base = (T, B) => Object.assign({ m:"bar", T:nmP(T, "T"), B:nmP(B, "B"), v:A.v, full:o.len || A.len, rt:o.rt || "", rb:o.rb || "" }), [op, n] = m; if(!A) return null;
    if(op === "-" && A.T.some(p => p.t === "n" && !p.gone)){ const go = (P, n0) => { let d = n0; const q = A.T.filter(p => p.t === "n").length; return P.flatMap(p => { if(p.t !== "n" || d <= 1e-9) return [p]; const w = Math.min(d, p.v); d = nrm(d - w); const l = nrm(p.v - w); return (l > 1e-9 ? [Object.assign({}, p, { n:l, v:l, lab:u(l), id:null })] : []).concat([{ t:"n", n:w, v:w, lab:u(w), c:"b", gone:true, g:"z" + p.g }]); }); }, tot = A.T.filter(p => p.t === "n").reduce((a, p) => a + p.v, 0), T = A.T.map(p => p.t === "n" ? Object.assign({}, p, { gone:true, id:null }) : p); return base(T, A.B.length > 1 ? A.B.flatMap(p => go([p], n)) : go(A.B, tot)); }
    if(op === "x" && n < 0){ const c = -n, cut = P => { const xs = P.filter(p => p.t === "x").length; let i = 0; return P.map(p => p.t === "x" ? (i++, i > xs - c ? Object.assign({}, p, { gone:true, id:null }) : p) : p); }; return base(cut(A.T), cut(A.B)); }
    if(op === "/" && Z){ const cut = (P, S1) => P.length > 1 && P.length % n === 0 ? P.map((p, i) => Object.assign({}, p, { gone:i >= P.length / n, g:"h" + Math.floor(i / (P.length / n)), id:null })) : null, one = (R1, r) => { const G2 = []; for(let i = 0; i < n; i++) R1.forEach((p, j) => G2.push(Object.assign({}, p, { gone:i > 0, g:"h" + i, id:`${r}d${i}_${j}` }))); return G2; }; return base(cut(A.T) || one(Z.T, "T"), one(Z.B, "B")); }
    return null;
  }

  /* ---------------- drawing ---------------- */
  /* where every piece goes: x from 0 to full */
  function sbPos(M){ const O = {}; ["T", "B"].forEach(r => { let x = 0; M[r].forEach((p, i, P) => { O[p.id] = { p, r, x, w:p.v, first:!i || P[i - 1].g !== p.g, last:i === P.length - 1 || P[i + 1].g !== p.g }; x += p.v; }); }); return O; }
  const sbH = b => clamp(b.h * .19, G.u * 2, G.u * 3.5);
  function sbGeo(b, M, o){ const u = G.u, eq = M.eq || o && o.eqR, tg = o && o.tight, tp = M.rt || M.nx ? 1.9 : 1.2, bt = M.rb ? 1.9 : 1.2, eh = eq ? tg ? 2.4 : 3.2 : 0, fx = (tp + bt + .55 + eh) * u, H = clamp((b.h - fx) / 2, u * 1.25, sbH(b)), pad = Math.min(u * .8, b.w * .03), w = Math.min(b.w - 2 * pad, u * 46), x0 = b.x + (b.w - w) / 2, y0 = b.y + Math.max(0, (b.h - fx - 2 * H) * .42) + u * tp; return { x0, w, H, yT:y0, yB:y0 + H + u * .55, yE:y0 + 2 * H + u * .55 + u * (bt + (tg ? 1.9 : 2.7)) }; }
  function sbPc(sp, key, x, y, w, H, p, op, lt, first, last){
    if(op < .01 || w < .5) return; const C = SBC[p.c] || SBC.b, u = G.u, l = first ? 1.5 : .5, r = last ? 1.5 : .5, gone = p.gone; sp.push(rawS(key, `<rect x="${f1(x + l)}" y="${f1(y)}" width="${f1(Math.max(1, w - l - r))}" height="${f1(H)}" rx="${f1(Math.min(6, w * .2))}" fill="${C[0]}" stroke="${C[1]}" stroke-width="${G.u > 13 ? 2.2 : 1.7}"${gone ? ` stroke-dasharray="5 4" fill-opacity=".35"` : ""}/>${gone ? `<path d="M${f1(x + 4)} ${f1(y + H - 4)}L${f1(x + w - 4)} ${f1(y + 4)}" stroke="${C[1]}" stroke-width="1.6" opacity=".55"/>` : ""}`, { z:lt ? 4 : 1, o:op }));
    if(!p.lab) return; const fm = p.t === "x" ? H * .56 : H * .46, k = txW(p.lab, 1), fs = Math.min(fm, (w - 5) / Math.max(.1, k)), mn = Math.max(10, u * .72);
    if(fs >= mn || p.t === "x" && fs >= 9.5) sp.push(txS(key + "t", x + w / 2, y + H / 2 + fs * .35, p.lab, { fs, c:gone ? COL.muted : C[2], fix:true, own:true, halo:false, z:lt ? 4 : 2, o:op }));
    else { const f2 = Math.max(10.2, Math.min(u * .86, (w + 1) / Math.max(.1, k))), up = /^T/.test(p.id || "T"), yy = up ? y - f2 * .3 : y + H + f2 * .95; sp.push(txS(key + "t", x + w / 2, yy, p.lab, { fs:f2, c:C[2], fix:true, own:true, z:lt ? 4 : 3, o:op })); }
  }
  const sbSm = (p, H, w) => { const k = txW(p.lab || "", 1), fs = Math.min(p.t === "x" ? H * .56 : H * .46, (w - 5) / Math.max(.1, k)); return p.lab && !(fs >= Math.max(10, G.u * .72) || p.t === "x" && fs >= 9.5); };
  function barX(sp, b, A, B, t, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, u = G.u, ky = o.key || "sb"; if(op < .01) return; const gA = sbGeo(b, A, o), gB = sbGeo(b, B, o), F = {}; ["x0", "w", "H", "yT", "yB", "yE"].forEach(k => { F[k] = lerp(gA[k], gB[k], t); });
    const full = lerp(A.full, B.full, t), s = F.w / full, PA = sbPos(A), PB = sbPos(B), ids = new Set([...Object.keys(PA), ...Object.keys(PB)]), len = M => M.T.reduce((a, p) => a + p.v, 0), Y = r => r === "T" ? F.yT : F.yB;
    /* the two ends, so that the rows can be seen to be the same length */
    const lA = len(A), lB = len(B), Ln = lerp(lA, lB, t) * s; if(!(B.blank && A.blank)) sp.push(rawS(ky + "e", `<path d="M${f1(F.x0)} ${f1(F.yT - u * .5)}V${f1(F.yB + F.H + u * .5)}M${f1(F.x0 + Ln)} ${f1(F.yT - u * .5)}V${f1(F.yB + F.H + u * .5)}" stroke="${COL.soft}" stroke-width="1.6" stroke-dasharray="3 4"/>`, { z:0, o:op }));
    let sT0 = false, sB0 = false; ids.forEach(id => { const a = PA[id], c = PB[id], z = t < .5 ? a || c : c || a, q = a && c ? 1 : a ? 1 - seg(t, 0, .55) : seg(t, .35, 1), x = a && c ? lerp(a.x, c.x, t) : z.x, w = a && c ? lerp(a.w, c.w, t) : z.w; if(sbSm(z.p, F.H, w * s) && q > .4){ if(z.r === "T") sT0 = true; else sB0 = true; } sbPc(sp, ky + id, F.x0 + x * s, Y(z.r), w * s, F.H, z.p, op * q, 0, z.first, z.last); });
    const cp = (k, w, y, up) => { if(w) capS(sp, ky + k, F.x0 + 1, y, w, { a:"start", fs:Math.min(u * .92, F.w / Math.max(1, txW(w, 1, "ui"))), o:op }); };
    const mv1 = sT0 ? u * 1.05 : 0, mv2 = sB0 ? u * 1.05 : 0; cp("rt", B.rt || A.rt, F.yT - u * .62 - mv1); cp("rb", B.rb || A.rb, F.yB + F.H + u * 1.25 + mv2);
    const e = B.eq || "", e0 = A.eq || ""; if(e || e0){ const one = (E, q, k) => { if(!E || q < .01) return; const K = exK(E.split(" = ")[0]).concat([["t", " = "]], exK(E.split(" = ")[1])), fs = Math.min(u * (o.tight ? 1.7 : 2.1), (F.w - u) / Math.max(1, rowW(K, 1))); rowE(sp, ky + k, F.x0 + F.w / 2, F.yE, K, fs, { o:op * q, c:B.eqC || COL.ink }); }; if(e === e0) one(e, 1, "q"); else { one(e0, 1 - seg(t, 0, .4), "q0"); one(e, seg(t, .4, 1), "q"); } }
    if(B.nx) sp.push(txS(ky + "nx", F.x0 + F.w, F.yT - u * .62 - mv1, B.nx, { a:"end", fs:u * 1.02, c:COL.times, fix:true, own:true, o:op * (A.nx === B.nx ? 1 : seg(t, .5, 1)) }));
  }
  /* a small one, for a choice on a card */
  function miniB(M, W, H){
    const s = (W - 8) / M.T.reduce((a, p) => a + p.v, 0), h = (H - 13) / 2; let out = ""; ["T", "B"].forEach((r, j) => { let x = 4; const y = 4 + j * (h + 5); M[r].forEach(p => { const w = p.v * s, C = SBC[p.c] || SBC.b, lab = String(p.lab).replace(/~/g, ""), fs = Math.min(h * .56, (w - 3) / Math.max(.4, lab.length * .56)); out += `<rect x="${f1(x + .8)}" y="${f1(y)}" width="${f1(Math.max(1, w - 1.6))}" height="${f1(h)}" rx="3" fill="${C[0]}" stroke="${C[1]}" stroke-width="1.5"/>`; if(fs >= 7) out += `<text x="${f1(x + w / 2)}" y="${f1(y + h / 2 + fs * .35)}" text-anchor="middle" font-size="${f1(fs)}" font-weight="700" fill="${C[2]}" font-family="Cambria Math, STIX Two Math, Cambria, serif"${p.t === "x" ? ` font-style="italic"` : ""}>${esc(lab)}</text>`; x += w; }); });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${["T", "B"].map(r => M[r].map(p => String(p.lab).replace(/~/g, "")).join(", ")).join(" over ")}">${out}</svg>`;
  }


  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const nw = t => `<span class="nw">${t}</span>`, plain0 = h => String(h).replace(/<span class="fd">/g, "/").replace(/<[^>]+>/g, ""), low1 = z => z.charAt(0).toLowerCase() + z.slice(1), wN2 = n => isInt(n) && n <= 12 ? wN(n) : vs(n);
  const LX = c => `<span class="nw eqn"><i class="lv xL">${c || "x"}</i></span>`, X1 = LX("x"), hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  /* =====================================================================
     THE STORIES. Every amount is written with u(n), so $6 and 6 cm look the same in the words, on the bars and in the answer.
     A structure says what is done with the numbers. x is always an amount, never a thing:
       add x + b = c · times bx = c · sub x − b = c · div x/b = c
       once ax + b = c · each a(x + b) = c · less ax − b = c · eless a(x − b) = c · shAll (x + b)/a = c · shThen x/a + b = c
       more 2x + b = c (one has b more) · ages (a + 1)x = c · row3 3x + 3 = c · tri 3x + b = c · same ax + b = dx + e
     ===================================================================== */
  const M$ = { u:n => isInt(n) ? "$" + vs(n) : "$" + n.toFixed(2), un:n => isInt(n) ? "$" + vs(n) : "$" + n.toFixed(2) }, MU = w => ({ u:n => vs(n), un:n => `${vs(n)} ${typeof w === "function" ? w(n) : w}` });
  const AN = h => String(h).replace(/\b([Aa]) (\$?(?:8\d*|11|18)(?:\.\d+)?)(?!\d)/g, "$1n $2");   // an $8 box, an 11 cm block
  const Cap = n => cap(wN2(n)), pl = (n, w, ws) => `${wN2(n)} ${n === 1 ? w : ws || w + "s"}`;
  const EQF = {
    add:n => `x + ${nT(n.b)} = ${nT(n.c)}`, times:n => `${nT(n.b)}x = ${nT(n.c)}`, sub:n => `x - ${nT(n.b)} = ${nT(n.c)}`, div:n => `x/${nT(n.b)} = ${nT(n.c)}`,
    once:n => `${n.a}x + ${nT(n.b)} = ${nT(n.c)}`, each:n => `${n.a}(x + ${nT(n.b)}) = ${nT(n.c)}`, less:n => `${n.a}x - ${nT(n.b)} = ${nT(n.c)}`, eless:n => `${n.a}(x - ${nT(n.b)}) = ${nT(n.c)}`,
    shAll:n => `(x + ${nT(n.b)})/${n.a} = ${nT(n.c)}`, shThen:n => `x/${n.a} + ${nT(n.b)} = ${nT(n.c)}`,
    more:n => `2x + ${nT(n.b)} = ${nT(n.c)}`, ages:n => `${n.a + 1}x = ${nT(n.c)}`, row3:n => `3x + 3 = ${nT(n.c)}`, tri:n => `3x + ${nT(n.b)} = ${nT(n.c)}`, same:n => `${n.a}x + ${nT(n.b)} = ${sdT(n.d, n.e || 0)}`
  };
  const ONE4 = ["add", "times", "sub", "div"], TWO4 = ["once", "each", "less", "eless"], xOf = (k, n) => solX(mkL(EQF[k](n)));
  /* the words. Each sentence is [words, which part of the bar it is]: x the boxes of x, b the other number, c the total */
  const st1 = (q, v) => ({ q, v });
  const CTX = {
    saving:{ nm:"Saving up", U:M$, it:"week", its:"weeks", rg:{ x:[3, 14], b:[2, 9], st:.5 }, notx:["Money", "The number of weeks"],
      base:n => `Kai saves the same amount every week for ${pl(n.a, "week")}.`, once:(n, u) => `Then his nan gives him ${u(n.b)}.`, each:(n, u) => `Every week his nan puts in ${u(n.b)} as well.`, less:(n, u) => `Then he spends ${u(n.b)}.`, eless:(n, u) => `He spends ${u(n.b)} of it every week.`, tot:(n, u) => `Now he has ${u(n.c)}.`,
      add:(n, u) => [["Kai has some money.", "x"], [`His nan gives him ${u(n.b)}.`, "b"], [`Now he has ${u(n.c)}.`, "c"]], times:(n, u) => [[`Kai saves the same amount every week for ${pl(n.b, "week")}.`, "x"], [`Now he has ${u(n.c)}.`, "c"]], sub:(n, u) => [["Kai has some money.", "x"], [`He spends ${u(n.b)}.`, "b"], [`Now he has ${u(n.c)}.`, "c"]], div:(n, u) => [[`Kai shares all his money equally into ${pl(n.b, "jar")}.`, "x"], [`Each jar gets ${u(n.c)}.`, "c"]],
      shAll:(n, u) => [["Kai has some money.", "x"], [`His nan gives him ${u(n.b)}.`, "b"], [`He shares it all equally into ${pl(n.a, "jar")}.`, ""], [`Each jar gets ${u(n.c)}.`, "c"]], shThen:(n, u) => [[`Kai shares his money equally into ${pl(n.a, "jar")}.`, "x"], [`Then his nan puts ${u(n.b)} more in every jar.`, "b"], [`Now each jar has ${u(n.c)}.`, "c"]],
      xw:{ m:"the amount Kai saves each week, in dollars", s:"the money Kai has at the start, in dollars" }, ask:{ m:"How much does he save each week?", s:"How much did he have at the start?" }, many:n => `How much does he save in ${pl(n.a, "week")}?`, caps:{ m:["What he saves", "What he has"], s:["What he starts with", "What he has"], each:["What goes in", "What he has"], once:["What goes in", "What he has"], less:["What he saves", "What he has, and what he spends"], eless:["What he saves", "What he has, and what he spends"], sub:["What he starts with", "What he has, and what he spends"], add:["What goes in", "What he has"], div:["All his money", "The jars"], shAll:["All the money", "The jars"], shThen:["All the money", "The jars"] } },
    planks:{ nm:"In a line", U:MU("cm"), it:"plank", its:"planks", rg:{ x:[20, 60], b:[5, 25], s5:true }, notx:["Planks", "The number of planks"], not1:["The ribbon", "The number of ribbons"],
      base:n => `Ravi lays ${n.a} planks end to end, all the same length.`, once:(n, u, un) => `He puts one ${un(n.b)} block at the end.`, each:(n, u, un) => `He puts a ${un(n.b)} block after every plank.`, less:(n, u, un) => `Then he saws ${un(n.b)} off the last one.`, eless:(n, u, un) => `Then he saws ${un(n.b)} off every plank, and pushes them together.`, tot:(n, u, un) => `The line is ${un(n.c)} long.`,
      add:(n, u, un) => [["Mia has a ribbon.", "x"], [`She joins a ${un(n.b)} piece to it.`, "b"], [`Now it is ${un(n.c)} long.`, "c"]], times:(n, u, un) => [[`Mia joins ${n.b} ribbons, all the same length.`, "x"], [`The new one is ${un(n.c)} long.`, "c"]], sub:(n, u, un) => [["Mia has a ribbon.", "x"], [`She cuts ${un(n.b)} off it.`, "b"], [`Now it is ${un(n.c)} long.`, "c"]], div:(n, u, un) => [[`Mia cuts a ribbon into ${n.b} equal pieces.`, "x"], [`Each piece is ${un(n.c)} long.`, "c"]],
      xw:{ m:"the length of one plank at the start, in centimetres", s:"the length of the ribbon at the start, in centimetres", times:"the length of one ribbon, in centimetres" }, ask:{ m:"How long is one plank at the start?", s:"How long was the ribbon at the start?", times:"How long is one ribbon?" }, many:n => `How long are the ${wN2(n.a)} planks together at the start?`, caps:{ m:["What he lays down", "The whole line"], once:["What he lays down", "The whole line"], each:["What he lays down", "The whole line"], less:["The planks at the start", "The line, and what he saws off"], eless:["The planks at the start", "The line, and what he saws off"], add:["The two pieces", "The new ribbon"], times:["The ribbons", "The new ribbon"], sub:["The ribbon at the start", "What is left, and what she cuts off"], div:["The ribbon at the start", "The pieces"] } },
    movies:{ nm:"At the movies", U:M$, it:"ticket", its:"tickets", rg:{ x:[6, 18], b:[3, 9], st:.5 }, notx:["Tickets", "The number of tickets"],
      base:n => `${Cap(n.a)} friends each buy a ticket.`, once:(n, u) => `They also share one ${u(n.b)} box of popcorn.`, each:(n, u) => `Each friend also buys a ${u(n.b)} box of popcorn.`, less:(n, u) => `A voucher takes ${u(n.b)} off the total.`, eless:(n, u) => `A voucher takes ${u(n.b)} off every ticket.`, tot:(n, u) => `They pay ${u(n.c)} altogether.`,
      xw:{ m:"the full price of one ticket, in dollars" }, ask:{ m:"What is the full price of one ticket?" }, many:n => `What do ${wN2(n.a)} tickets cost at full price?`, caps:{ once:["What they buy", "What they pay"], each:["What they buy", "What they pay"], less:["The tickets at full price", "What they pay, and what comes off"], eless:["The tickets at full price", "What they pay, and what comes off"] } },
    lollies:{ nm:"Party bags", U:MU(n => n === 1 ? "lolly" : "lollies"), U1:MU("stickers"), nm1:"Stickers", it:"bag", its:"bags", rg:{ x:[3, 14], b:[2, 9] }, notx:["Lollies", "The number of bags"], not1:["Stickers", "The number of packs"],
      base:n => `Lola puts the same number of lollies in each of ${n.a} bags.`, once:(n, u) => `There are ${u(n.b)} more in a bowl.`, each:(n, u) => `Then she puts ${u(n.b)} more in every bag.`, less:(n, u) => `Then her brother eats ${u(n.b)} of them.`, eless:(n, u) => `Then she takes ${u(n.b)} out of every bag.`, tot:(n, u, un, k) => k === "once" ? `That is ${un(n.c)} altogether.` : `Now there are ${un(n.c)} in the bags.`,
      add:(n, u, un) => [["Sam has some stickers.", "x"], [`He gets ${u(n.b)} more.`, "b"], [`Now he has ${u(n.c)}.`, "c"]], times:(n, u) => [[`Sam buys ${n.b} packs of stickers, all the same size.`, "x"], [`He gets ${u(n.c)} stickers.`, "c"]], sub:(n, u) => [["Sam has some stickers.", "x"], [`He gives ${u(n.b)} of them away.`, "b"], [`Now he has ${u(n.c)}.`, "c"]], div:(n, u) => [[`Sam shares his stickers equally among ${n.b} friends.`, "x"], [`Each friend gets ${u(n.c)}.`, "c"]],
      shAll:(n, u) => [["Lola has some lollies.", "x"], [`She buys ${u(n.b)} more.`, "b"], [`She shares them all equally among ${n.a} friends.`, ""], [`Each friend gets ${u(n.c)}.`, "c"]], shThen:(n, u) => [[`Lola shares her lollies equally among ${n.a} friends.`, "x"], [`Then her dad gives each friend ${u(n.b)} more.`, "b"], [`Now each friend has ${u(n.c)}.`, "c"]],
      xw:{ m:"the number of lollies she puts in each bag at first", s:"the number of stickers Sam has at the start", times:"the number of stickers in one pack", sh:"the number of lollies Lola has at the start" }, ask:{ m:"How many lollies does she put in each bag at first?", s:"How many stickers did he have at the start?", times:"How many stickers are in one pack?", sh:"How many lollies did Lola have at the start?" }, many:n => `How many lollies does she put in the ${wN2(n.a)} bags at first?`, caps:{ once:["The bags and the bowl", "All the lollies"], each:["What she puts in", "All the lollies"], less:["What she puts in", "What is left, and what he eats"], eless:["What she puts in", "What is left, and what she takes out"], add:["What he starts with, and what he gets", "What he has"], times:["The packs", "What he gets"], sub:["What he starts with", "What is left, and what he gives away"], div:["All his stickers", "What his friends get"], shAll:["All her lollies", "What her friends get"], shThen:["All the lollies", "What her friends have"] } },
    garden:{ nm:"Rows of seedlings", U:MU(n => n === 1 ? "seedling" : "seedlings"), it:"row", its:"rows", rg:{ x:[4, 15], b:[2, 9] }, notx:["Seedlings", "The number of rows"],
      base:n => `A garden has ${n.a} rows, with the same number of seedlings in each.`, once:(n, u) => `There are ${u(n.b)} more in a pot.`, each:(n, u) => `Then ${u(n.b)} more are planted in every row.`, less:(n, u) => `Snails eat ${u(n.b)} of them.`, eless:(n, u) => `Snails eat ${u(n.b)} in every row.`, tot:(n, u, un, k) => `${k === "once" ? "There are" : "Now there are"} ${un(n.c)} altogether.`,
      xw:{ m:"the number of seedlings in each row at the start" }, ask:{ m:"How many seedlings were in each row at the start?" }, many:n => `How many seedlings were in the ${wN2(n.a)} rows at the start?`, caps:{ once:["The rows and the pot", "All the seedlings"], each:["What is planted", "All the seedlings"], less:["The rows at the start", "What is left, and what the snails eat"], eless:["The rows at the start", "What is left, and what the snails eat"] } },
    number:{ nm:"I think of a number", U:{ u:n => vs(n), un:n => vs(n) }, it:"lot of the number", its:"lots of the number", rg:{ x:[2, 14], b:[2, 12], st:.5 }, notx:["A letter that can be anything", "The answer, when everything has been done"],
      all:{ once:(n, u) => [["I think of a number.", "x"], [`I multiply it by ${n.a}.`, "x"], [`Then I add ${u(n.b)}.`, "b"], [`I get ${u(n.c)}.`, "c"]], each:(n, u) => [["I think of a number.", "x"], [`I add ${u(n.b)}.`, "b"], [`Then I multiply by ${n.a}.`, ""], [`I get ${u(n.c)}.`, "c"]], less:(n, u) => [["I think of a number.", "x"], [`I multiply it by ${n.a}.`, "x"], [`Then I take away ${u(n.b)}.`, "b"], [`I get ${u(n.c)}.`, "c"]], eless:(n, u) => [["I think of a number.", "x"], [`I take away ${u(n.b)}.`, "b"], [`Then I multiply by ${n.a}.`, ""], [`I get ${u(n.c)}.`, "c"]] },
      add:(n, u) => [["I think of a number.", "x"], [`I add ${u(n.b)}.`, "b"], [`I get ${u(n.c)}.`, "c"]], times:(n, u) => [["I think of a number.", "x"], [`I multiply it by ${u(n.b)}.`, ""], [`I get ${u(n.c)}.`, "c"]], sub:(n, u) => [["I think of a number.", "x"], [`I take away ${u(n.b)}.`, "b"], [`I get ${u(n.c)}.`, "c"]], div:(n, u) => [["I think of a number.", "x"], [`I divide it by ${u(n.b)}.`, ""], [`I get ${u(n.c)}.`, "c"]],
      shAll:(n, u) => [["I think of a number.", "x"], [`I add ${u(n.b)}.`, "b"], [`Then I divide by ${n.a}.`, ""], [`I get ${u(n.c)}.`, "c"]], shThen:(n, u) => [["I think of a number.", "x"], [`I divide it by ${n.a}.`, ""], [`Then I add ${u(n.b)}.`, "b"], [`I get ${u(n.c)}.`, "c"]],
      xw:{ m:"the number I think of", s:"the number I think of" }, ask:{ m:"What is my number?", s:"What is my number?" }, caps:{ m:["What I do", "What I get"], s:["What I do", "What I get"], less:["The multiplying", "What I get, and what I take away"], eless:["The multiplying", "What I get, and what I take away"], sub:["My number", "What I get, and what I take away"], div:["My number", "Equal parts"], shAll:["Before I divide", "Equal parts"], shThen:["All the parts", "Equal parts"] } },
    boxes:{ nm:"On the scales", U:MU("kg"), it:"box", its:"boxes", rg:{ x:[3, 14], b:[2, 8], st:.5 }, notx:["Boxes", "The number of boxes"],
      base:n => `${Cap(n.a)} boxes, all the same, are on some scales.`, once:(n, u, un) => `A ${un(n.b)} bag of rice is beside them.`, each:(n, u, un) => `A ${un(n.b)} bag of rice is put inside every box.`, less:(n, u, un) => `Then ${un(n.b)} is taken out of one box.`, eless:(n, u, un) => `Then ${un(n.b)} is taken out of every box.`, tot:(n, u, un, k) => `${k === "once" ? "The" : "Now the"} scales read ${un(n.c)}.`,
      xw:{ m:"the mass of one box at the start, in kilograms" }, ask:{ m:"What was the mass of one box at the start?" }, many:n => `What was the mass of ${wN2(n.a)} boxes at the start?`, caps:{ once:["What is on the scales", "What they read"], each:["What is on the scales", "What they read"], less:["The boxes at the start", "What they read, and what is taken out"], eless:["The boxes at the start", "What they read, and what is taken out"] } }
  };
  /* stories of their own: more, ages, row3, tri, same */
  const OWN2 = {
    more:[{ nm:"Sharing stickers", U:MU("stickers"), t:(n, u, un) => [["Ava and Ben have", ""], [`${un(n.c)} altogether.`, "c"], [`Ben has ${u(n.b)} more than Ava.`, "b"]], xw:"the number of stickers Ava has", al:["the number of stickers Ben has", n => `That works too. Then Ava has ${exH(`x - ${nT(n.b)}`)}. Here x is Ava’s number.`], notx:["Ava and Ben", "Stickers"], ask:"How many does Ben have?", self:"That is what Ava has", rg:{ x:[4, 18], b:[2, 12] }, caps:["Ava’s, then Ben’s", "All the stickers"], who:["Ava", "Ben"] },
      { nm:"Two prices", U:M$, t:(n, u) => [["A hat and a shirt cost", ""], [`${u(n.c)} together.`, "c"], [`The shirt costs ${u(n.b)} more than the hat.`, "b"]], xw:"the price of the hat, in dollars", al:["the price of the shirt, in dollars", n => `That works too. Then the hat is ${exH(`x - ${nT(n.b)}`)}. Here x is the price of the hat.`], notx:["The hat", "The two prices together"], ask:"How much is the shirt?", self:"That is the price of the hat", rg:{ x:[6, 20], b:[3, 12], st:.5 }, caps:["The hat, then the shirt", "What they cost together"], who:["the hat", "the shirt"] },
      { nm:"Two pieces", U:MU("cm"), t:(n, u, un) => [[`A ${un(n.c)} ribbon is cut into two pieces.`, "c"], [`One piece is ${un(n.b)} longer than the other.`, "b"]], xw:"the length of the shorter piece, in centimetres", al:["the length of the longer piece, in centimetres", n => `That works too. Then the shorter piece is ${exH(`x - ${nT(n.b)}`)}. Here x is the shorter piece.`], notx:["The ribbon", "The length of the whole ribbon"], ask:"How long is the longer piece?", self:"That is the shorter piece", rg:{ x:[15, 50], b:[5, 25], s5:true }, caps:["The shorter piece, then the longer one", "The whole ribbon"], who:["the shorter piece", "the longer piece"] }],
    ages:[{ nm:"Adding ages", U:MU("years"), t:(n, u) => [[`Mum is ${n.a} times as old as Zoe.`, "x"], [`Their ages add to ${u(n.c)}.`, "c"]], xw:"Zoe’s age, in years", al:null, notx:["Zoe", "Both ages added together"], ask:"How old is Mum?", self:"That is how old Zoe is", rg:{ x:[7, 13], a:[3, 5] }, caps:["Zoe, then Mum", "Their ages added"], who:["Zoe", "Mum"] },
      { nm:"Laps of the pool", U:MU("laps"), t:(n, u, un) => [[`Noah swims ${n.a === 2 ? "twice" : `${n.a} times`} as many laps as Eli.`, "x"], [`Together they swim ${un(n.c)}.`, "c"]], xw:"the number of laps Eli swims", al:null, notx:["Eli and Noah", "The laps they swim together"], ask:"How many laps does Noah swim?", self:"That is how many Eli swims", rg:{ x:[4, 15], a:[2, 5] }, caps:["Eli, then Noah", "All the laps"], who:["Eli", "Noah"] }],
    row3:[{ nm:"Numbers in a row", U:{ u:n => vs(n), un:n => vs(n) }, t:(n, u) => [["Three whole numbers come one after another, such as 5, 6, 7.", "x"], [`They add to ${u(n.c)}.`, "c"]], xw:"the smallest of the three numbers", al:null, notx:["All three numbers", "The total of the three numbers"], ask:"What is the largest of the three?", self:"That is the smallest one", rg:{ x:[6, 30] }, caps:["The three numbers", "What they add to"] }],
    tri:[{ nm:"Around a triangle", U:MU("cm"), t:(n, u, un) => [[`The perimeter of a triangle is ${un(n.c)}.`, "c"], ["Two sides are the same length.", "x"], [`The third side is ${un(n.b)} longer.`, "b"]], xw:"the length of one of the two equal sides, in centimetres", al:null, notx:["The triangle", "The perimeter, in centimetres"], ask:"How long is the third side?", self:"That is one of the equal sides", rg:{ x:[6, 25], b:[2, 8] }, caps:["The three sides", "The perimeter"] }],
    same:[{ nm:"The same number", U:MU("cards"), t:(n, u, un) => [[`Zoe has ${n.a} full packs of cards and ${un(n.b)} more.`, "x"], [`Max has ${n.d} full ${n.d === 1 ? "pack" : "packs"}${n.e ? ` and ${un(n.e)} more` : ""}.`, "c"], ["They have the same number of cards.", ""]], xw:"the number of cards in a full pack", notx:["Packs of cards", "The number of packs"], ask:"How many cards are in a full pack?", it:"pack", rg:{ x:[6, 24], b:[3, 30] }, caps:["Zoe’s cards", "Max’s cards"], who:["Zoe", "Max"] },
      { nm:"The same price", U:M$, t:(n, u) => [[`${Cap(n.a)} tickets and a ${u(n.b)} poster cost the same as`, "x"], [`${wN2(n.d)} ${n.d === 1 ? "ticket" : "tickets"}${n.e ? ` and a ${u(n.e)} T-shirt` : ""}.`, "c"]], xw:"the price of one ticket, in dollars", notx:["Tickets", "The number of tickets"], ask:"How much is one ticket?", it:"ticket", rg:{ x:[5, 20], b:[4, 40] }, caps:["The first lot", "The second lot"], who:["The first lot", "The second lot"] },
      { nm:"The same length", U:MU("cm"), t:(n, u, un) => [[`${Cap(n.a)} planks and a ${un(n.b)} block are exactly as long as`, "x"], [`${wN2(n.d)} ${n.d === 1 ? "plank" : "planks"}${n.e ? ` and a ${un(n.e)} block` : ""}.`, "c"]], xw:"the length of one plank, in centimetres", notx:["Planks", "The number of planks"], ask:"How long is one plank?", it:"plank", rg:{ x:[20, 60], b:[10, 90], s5:true }, caps:["The first line", "The second line"], who:["The first line", "The second line"] }]
  };
  const kGrp = k => ONE4.includes(k) ? k === "times" ? "times" : "s" : k === "shAll" || k === "shThen" ? "sh" : "m";
  /* a story, ready to use: its sentences, its equation, what x is, the question it asks */
  function mkS(k, ctx, n, q2){
    const s = EQF[k](n), L = mkL(s), v = solX(L), O = OWN2[k] ? OWN2[k][+ctx || 0] : null, C = O || CTX[ctx], { u, un } = C.U1 && ONE4.includes(k) ? C.U1 : C.U, g = kGrp(k), get = z => z ? z[g] || (g === "times" ? z.m || z.s : g === "sh" ? z.s || z.m : z[g === "m" ? "m" : "s"]) : "";
    const Z = { k, ctx, n, s, L, v, C, O, u, un, nm:C.nm1 && ONE4.includes(k) ? C.nm1 : C.nm }; if(O){ Z.P = O.t(n, u, un).map(z => [AN(z[0]), z[1]]); Z.xw = O.xw; Z.ask = O.ask; Z.caps = O.caps; } else { Z.P = C[k] && !TWO4.includes(k) ? C[k](n, u, un) : C.all ? C.all[k](n, u, un) : [[C.base(n), "x"], [C[k](n, u, un), "b"], [C.tot(n, u, un, k), "c"]]; Z.P = Z.P.map(z => [AN(z[0]), z[1]]); Z.xw = get(C.xw); Z.ask = get(C.ask); Z.caps = C.caps[k] || C.caps[g] || C.caps.m || C.caps.s; }
    Z.f = z => z; if(q2 === "many" && C.many && TWO4.includes(k)){ Z.ask = C.many(n); Z.f = z => n.a * z; Z.fs = "That is only one of them"; } if(O && O.self){ Z.f = k === "more" || k === "tri" ? z => z + n.b : k === "ages" ? z => n.a * z : z => z + 2; Z.fs = O.self; }
    Z.ans = nrm(Z.f(v)); return Z;
  }
  /* wrong equations for a structure, each with the reason */
  const wrongE = Z => wrongE0(Z).filter(z => { const L = mkL(z[0]), v = L.err ? null : solX(L); return v == null || !eq0(v, Z.v); });   // never one that happens to have the same answer
  function wrongE0(Z){
    const { k, n, u, C, O } = Z, a = n.a, b = n.b, c = n.c, B = nT(b), D = nT(c), ub = u(b), it = C.it || "", its = C.its || "", num = Z.ctx === "number", ev = num ? "" : `every ${it}`;
    switch(k){
      case "add": return [[`${B}x = ${D}`, `${exH(B + "x")} is ${B} lots of x. Here ${ub} is added.`], [`x - ${B} = ${D}`, `That takes ${ub} away. Here there is ${ub} more.`], [`x + ${D} = ${B}`, `${u(c)} is what there is at the end, not what is added.`]];
      case "times": return [[`x + ${B} = ${D}`, `That is ${B} more than x. Here there are ${B} lots of x.`], [`x/${B} = ${D}`, `That shares x into ${B} parts. Here there are ${B} lots of it.`], [`${D}x = ${B}`, `The total is ${u(c)}, and there are ${B} lots.`]];
      case "sub": return [[`x + ${B} = ${D}`, `That adds ${ub}. Here it is taken away.`], [`${B} - x = ${D}`, `That starts with ${ub} and takes x away. The story starts with x.`], [`x/${B} = ${D}`, `That shares x into ${B} equal parts. Here ${ub} is taken away.`]];
      case "div": return [[`${B}x = ${D}`, `That is ${B} lots of x. Here x is ${num ? "divided by" : "shared into"} ${B}.`], [`x - ${B} = ${D}`, `That takes ${B} away. Here x is ${num ? "divided by" : "shared into"} ${B}.`], [`x/${D} = ${B}`, `Those numbers are the other way round: there are ${B} parts, and each one is ${u(c)}.`]];
      case "once": return [[`${a}(x + ${B}) = ${D}`, num ? `That adds ${B} first. Here you multiply first, so ${B} is added only once.` : `That puts ${ub} with ${ev}. Here it is there only once.`], [`${nT(a + b)}x = ${D}`, `${exH(a + "x")} is ${a} lots of x, but ${ub} is just ${ub}. They can’t be joined.`], [`x + ${B} = ${D}`, `That has only one x. There are ${a}.`]];
      case "each": return [[`${a}x + ${B} = ${D}`, num ? `That multiplies first. Here you add ${B} first, so it is multiplied too.` : `That has ${ub} only once. It goes with ${ev}.`], [`${nT(a + b)}x = ${D}`, `That joins ${a} and ${ub}, but ${a} is how many there are and ${ub} is an amount.`], [`x + ${nT(a * b)} = ${D}`, `That has only one x. There are ${a}.`]];
      case "less": return [[`${a}(x - ${B}) = ${D}`, num ? `That takes ${B} away first. Here you multiply first.` : `That takes ${ub} off ${ev}. Here it comes off only once.`], [`${a}x + ${B} = ${D}`, `That adds ${ub}. Here it is taken away.`], [`${a}x = ${nT(c - b)}`, `${u(c)} is what there is after ${ub} is taken away. Before that there was more, not less.`]];
      case "eless": return [[`${a}x - ${B} = ${D}`, num ? `That multiplies first. Here you take ${B} away first.` : `That takes ${ub} away only once. It comes off ${ev}.`], [`${a}(x + ${B}) = ${D}`, `That adds ${ub}. Here it is taken away.`], [`x - ${nT(a * b)} = ${D}`, `That has only one x. There are ${a}.`]];
      case "shAll": return [[`x/${a} + ${B} = ${D}`, num ? `That divides first. Here you add ${B} first.` : `That shares first, and then puts ${ub} more in each part. Here ${ub} is added before the sharing.`], [`${a}(x + ${B}) = ${D}`, `That is ${a} times as much. Here it is ${num ? "divided by" : "shared into"} ${a}.`], [`x + ${B} = ${D}`, `That leaves out the ${num ? "dividing" : "sharing"}. ${u(c)} is ${num ? "what is left after that" : "only one share"}.`]];
      case "shThen": return [[`(x + ${B})/${a} = ${D}`, num ? `That adds ${B} first. Here you divide first.` : `That adds ${ub} before the sharing. Here it comes after, and every share gets it.`], [`${a}x + ${B} = ${D}`, `That is ${a} times x. Here x is ${num ? "divided by" : "shared into"} ${a}.`], [`x/${a} - ${B} = ${D}`, `That takes ${ub} away. Here it is added.`]];
      case "more": return [[`x + ${B} = ${D}`, `That is only ${O.who[1]}. The story adds two amounts, x and ${exH(`x + ${B}`)}.`], [`2x = ${D}`, `That makes them the same. ${cap(O.who[1])} ${/^the/.test(O.who[1]) ? "is" : "has"} ${ub} more.`], [`2x - ${B} = ${D}`, `That would be right if x were the bigger one. Here x is the smaller one.`]];
      case "ages": return [[`${a}x = ${D}`, `That is only ${O.who[1]}. ${O.who[0]} has to be added as well: ${exH(`x + ${a}x`)}.`], [`x + ${a} = ${D}`, `That is ${a} more, not ${a} times as much.`], [`2x + ${a} = ${D}`, `That says ${O.who[1]} has ${a} more. Here it is ${a} times as much.`]];
      case "row3": return [[`3x = ${D}`, "That makes all three numbers the same."], [`3x + 2 = ${D}`, `The second number is 1 more and the third is 2 more. That is 3 more altogether.`], [`x + 3 = ${D}`, "That has only one x. There are three numbers, and each one has an x in it."]];
      case "tri": return [[`2x + ${B} = ${D}`, `The third side is ${exH(`x + ${B}`)}, not just ${ub}.`], [`3(x + ${B}) = ${D}`, `That makes all three sides longer. Only one of them is.`], [`x + ${B} = ${D}`, "That is only the third side. A perimeter has all three."]];
      case "same": return [[`${nT(n.a + b)}x = ${sdT(n.d, n.e || 0)}`, `${exH(n.a + "x")} is ${n.a} lots of x, but ${ub} is just ${ub}. They can’t be joined.`], [`${n.a}x - ${B} = ${sdT(n.d, n.e || 0)}`, `That takes ${ub} away. ${O.who[0]} ${/lot|line/.test(O.who[0]) ? "has it as well" : "has those as well"}.`], [`${n.a}x + ${B} = ${sdT(n.d, (n.e || 0) + 1)}`, n.e ? `The second part has ${u(n.e)} more, not ${u(n.e + 1)}.` : "There is nothing extra in the second part."]];
    } return [];
  }

  /* =====================================================================
     THE NUMBERS
     ===================================================================== */
  const LMIX = ["sweet", "mild", "mild", "med", "med", "spicy"], CIDS = Object.keys(CTX), rgx = C => { const [lo, hi] = C.rg.x; return C.rg.s5 ? rnd(lo / 5, hi / 5) * 5 : rnd(lo, hi); }, rgb = C => { const [lo, hi] = C.rg.b; return C.rg.s5 ? rnd(lo / 5, hi / 5) * 5 : rnd(lo, hi); };
  /* the bars can be read: no box too thin, and x isn’t the same length as another box */
  const okB = Z => { const M = rowsL(Z.L, { u:Z.u }); if(!M || !(Z.v > 0)) return false; const P = M.T.concat(M.B); return P.every(p => p.v / M.len > .055) && !eq0(Z.v, Z.n.b) && !eq0(Z.v, Z.n.c) && M.T.length < 11 && M.B.length < 11 && !P.some(p => p.t === "n" && eq0(p.v, Z.v)); };
  const okZ = Z => okB(Z) && Z.n.c <= 400 && Z.n.b > 1 && Z.n.b !== Z.n.a && Z.n.b !== Z.n.c && Z.n.c !== Z.n.a && Z.v >= 1.5 && nMv(Z.L) <= 2;
  const ctxFor = k => TWO4.includes(k) ? CIDS : CIDS.filter(c => CTX[c][k]);
  /* one story of structure k */
  function mkN(k, ci, o){
    o = o || {}; const O = OWN2[k] ? OWN2[k][+ci || 0] : null, C = O || CTX[ci], h = o.half && C.rg.st ? .5 : 0, x = rgx(C) + h; if(k === "ages"){ const a = rnd(C.rg.a[0], C.rg.a[1]); return { a, c:(a + 1) * x }; } if(k === "row3") return { a:3, b:3, c:3 * x + 3 };
    const b = rgb(C), a = rnd(2, 5); switch(k){
      case "add": return { b, c:x + b }; case "times": return { b:rnd(3, 6), get c(){ return this.b * x; } }; case "sub": return x - b > 1 ? { b, c:x - b } : null; case "div": { const d = rnd(3, 5), y = C.rg.s5 ? rnd(2, 6) * 5 : rnd(4, 12); return { b:d, c:y }; }
      case "once": return { a, b, c:a * x + b }; case "each": return { a, b, c:a * (x + b) }; case "less": return a * x - b > b ? { a, b, c:a * x - b } : null; case "eless": return x - b > 1 ? { a, b, c:a * (x - b) } : null;
      case "shAll": { const y = rnd(4, 14); return { a, b, c:y }; } case "shThen": { const y = rnd(b + 2, b + 12); return { a, b, c:y }; } case "more": return { a:2, b, c:2 * x + b }; case "tri": return { a:3, b, c:3 * x + b };
      case "same": { if(o.both){ const d = rnd(1, 3), e = rgb(C); return b < e ? { a:d + 1, b, d, e:0 + x + b } : null; } const s = rnd(2, 3), d = rnd(2, 3) + s; return { a:s, b:(d - s) * x, d, e:0 }; }
    } return null;
  }
  const plainN = n => { const o = {}; Object.keys(n).forEach(k => { o[k] = n[k]; }); return o; };
  function mkSt(k, o){ let r = null; until(() => { const ci = OWN2[k] ? rnd(0, OWN2[k].length - 1) : pick(o && o.ctx ? [o.ctx] : ctxFor(k)), n = mkN(k, ci, o); if(!n) return null; const N = plainN(n); r = { k, ctx:ci, n:N }; return r; }, q => { const Z = mkS(q.k, q.ctx, q.n); return okZ(Z) && (!(o && o.half) || !isInt(Z.v)); }, null); return r; }
  /* two stories with the same numbers */
  const PAIR = { sweet:[["add", "times"], ["sub", "div"], ["add", "times"]], mild:[["once", "each"]], med:[["less", "eless"], ["once", "less"], ["shAll", "shThen"], ["each", "eless"]], spicy:[["once", "each"], ["less", "eless"], ["each", "eless"], ["once", "less"], ["each", "less"]] };
  function mkPair(l){
    const P = pick(PAIR[l] || PAIR.mild), [k1, k2] = Math.random() < .5 ? P : [P[1], P[0]], sh = k1 === "shAll" || k1 === "shThen", one = ONE4.includes(k1), ci = pick(sh || one ? ctxFor(k1) : CIDS), C = CTX[ci];
    return until(() => { let n; if(one){ const b = rnd(3, 6), m = rnd(3, 9); n = P[0] === "add" ? { b, c:b * m } : { b, c:rnd(4, 14) }; if(C.rg.s5){ if(P[0] === "add") n = { b:5, c:5 * rnd(5, 12) }; else n = { b:rnd(3, 5), c:rnd(3, 8) * 5 }; } } else if(sh) n = { a:rnd(2, 5), b:rnd(2, 9), c:rnd(4, 14) }; else { const a = rnd(2, 5), j = C.rg.s5 ? pick([1, 2, 3, 4]) : rnd(1, 3), f = C.rg.s5 && a !== 5 ? 5 : 1, b = a * j * f, m = b + rgx(C) - (Math.random() < .5 ? b : 0); n = { a, b, c:a * m }; } return { k1, k2, ctx:ci, n }; },
      q => [q.k1, q.k2].every(k => okZ(mkS(k, q.ctx, q.n)) && isInt(xOf(k, q.n))) && !eq0(xOf(q.k1, q.n), xOf(q.k2, q.n)) && (q.n.b <= CTX[q.ctx].rg.b[1] + 6), { k1:"once", k2:"each", ctx:"movies", n:{ a:3, b:6, c:48 } });
  }

  /* =====================================================================
     FORMULAS. F is typed with one letter for each amount. dr: how it is drawn. V holds all the numbers; q.unk is the letter that isn’t known
     ===================================================================== */
  const FO = {
    perim:{ nm:"Perimeter of a rectangle", F:"P = 2l + 2w", sj:"P", L:{ P:["perimeter", "m"], l:["length", "m"], w:["width", "m"] }, f:V => 2 * V.l + 2 * V.w, sub:(V, c) => c === "P" ? `P = 2 × ${nT(V.l)} + 2 × ${nT(V.w)}` : c === "w" ? `${nT(V.P)} = 2 × ${nT(V.l)} + 2w` : `${nT(V.P)} = 2l + 2 × ${nT(V.w)}`, ln:(V, c) => c === "w" ? `${nT(V.P)} = ${nT(2 * V.l)} + 2x` : `${nT(V.P)} = 2x + ${nT(2 * V.w)}`,
      say:"Two lengths and two widths go all the way round.", tx:(V, c, u) => c === "P" ? `A rectangle is ${u("l")} long and ${u("w")} wide. What is its perimeter?` : c === "w" ? `A rectangle is ${u("l")} long. Its perimeter is ${u("P")}. How wide is it?` : `A rectangle is ${u("w")} wide. Its perimeter is ${u("P")}. How long is it?` },
    rect:{ nm:"Area of a rectangle", F:"A = lw", sj:"A", L:{ A:["area", "m²"], l:["length", "m"], w:["width", "m"] }, f:V => V.l * V.w, sub:(V, c) => c === "A" ? `A = ${nT(V.l)} × ${nT(V.w)}` : c === "w" ? `${nT(V.A)} = ${nT(V.l)}w` : `${nT(V.A)} = l × ${nT(V.w)}`, ln:(V, c) => `${nT(V.A)} = ${nT(c === "w" ? V.l : V.w)}x`,
      say:"The length times the width counts the square metres inside.", tx:(V, c, u) => c === "A" ? `A rectangle is ${u("l")} long and ${u("w")} wide. What is its area?` : c === "w" ? `A rectangle is ${u("l")} long. Its area is ${u("A")}. How wide is it?` : `A rectangle is ${u("w")} wide. Its area is ${u("A")}. How long is it?` },
    tri:{ nm:"Area of a triangle", F:"A = ½bh", sj:"A", L:{ A:["area", "cm²"], b:["base", "cm"], h:["height", "cm"] }, f:V => V.b * V.h / 2, sub:(V, c) => c === "A" ? `A = ½ × ${nT(V.b)} × ${nT(V.h)}` : c === "h" ? `${nT(V.A)} = ½ × ${nT(V.b)} × h` : `${nT(V.A)} = ½ × b × ${nT(V.h)}`, ln:(V, c) => `${nT(V.A)} = ${nT((c === "h" ? V.b : V.h) / 2)}x`,
      say:"A triangle is half of a rectangle with the same base and height.", tx:(V, c, u) => c === "A" ? `A triangle has a base of ${u("b")} and a height of ${u("h")}. What is its area?` : c === "h" ? `A triangle has an area of ${u("A")}. Its base is ${u("b")}. What is its height?` : `A triangle has an area of ${u("A")}. Its height is ${u("h")}. How long is its base?` },
    para:{ nm:"Area of a parallelogram", F:"A = bh", sj:"A", L:{ A:["area", "cm²"], b:["base", "cm"], h:["height", "cm"] }, f:V => V.b * V.h, sub:(V, c) => c === "A" ? `A = ${nT(V.b)} × ${nT(V.h)}` : c === "h" ? `${nT(V.A)} = ${nT(V.b)}h` : `${nT(V.A)} = b × ${nT(V.h)}`, ln:(V, c) => `${nT(V.A)} = ${nT(c === "h" ? V.b : V.h)}x`,
      say:"Slide the end across and it is a rectangle: base times height.", tx:(V, c, u) => c === "A" ? `A parallelogram has a base of ${u("b")} and a height of ${u("h")}. What is its area?` : c === "h" ? `A parallelogram has an area of ${u("A")}. Its base is ${u("b")}. What is its height?` : `A parallelogram has an area of ${u("A")}. Its height is ${u("h")}. How long is its base?` },
    angs:{ nm:"Angles in a triangle", F:"a + b + c = 180", sj:"", L:{ a:["one of the angles", "°"], b:["one of the angles", "°"], c:["one of the angles", "°"] }, f:null, sub:(V, c) => c === "a" ? `a + ${nT(V.b)} + ${nT(V.c)} = 180` : c === "b" ? `${nT(V.a)} + b + ${nT(V.c)} = 180` : `${nT(V.a)} + ${nT(V.b)} + c = 180`, ln:(V, c) => `x + ${nT(["a", "b", "c"].reduce((s, z) => z === c ? s : s + V[z], 0))} = 180`,
      say:"The three angles of any triangle add to 180°.", tx:(V, c, u) => { const O = ["a", "b", "c"].filter(z => z !== c); return `Two angles of a triangle are ${u(O[0])} and ${u(O[1])}. What is the third angle?`; } },
    iso:{ nm:"Angles in an isosceles triangle", F:"2a + b = 180", sj:"", L:{ a:["one of the two equal angles", "°"], b:["the other angle", "°"] }, f:null, sub:(V, c) => c === "a" ? `2a + ${nT(V.b)} = 180` : `2 × ${nT(V.a)} + b = 180`, ln:(V, c) => c === "a" ? `2x + ${nT(V.b)} = 180` : `x + ${nT(2 * V.a)} = 180`,
      say:"Two of the angles are equal, and all three add to 180°.", tx:(V, c, u) => c === "a" ? `An isosceles triangle has two equal angles. The other angle is ${u("b")}. How big is each equal angle?` : `An isosceles triangle has two equal angles of ${u("a")}. How big is the other angle?` },
    dist:{ nm:"Distance, speed and time", F:"d = st", sj:"d", L:{ d:["distance", "km"], s:["speed", "km/h"], t:["time", "h"] }, f:V => V.s * V.t, sub:(V, c) => c === "d" ? `d = ${nT(V.s)} × ${nT(V.t)}` : c === "t" ? `${nT(V.d)} = ${nT(V.s)}t` : `${nT(V.d)} = s × ${nT(V.t)}`, ln:(V, c) => `${nT(V.d)} = ${nT(c === "t" ? V.s : V.t)}x`,
      say:"At 60 km/h you go 60 km in every hour. So the distance is the speed times the time.", tx:(V, c, u) => c === "d" ? `A car goes ${u("s")} for ${u("t")}. How far does it go?` : c === "t" ? `A car goes ${u("d")} at ${u("s")}. How long does it take?` : `A car goes ${u("d")} in ${u("t")}, at a steady speed. How fast is it going?` },
    taxi:{ nm:"The cost of a taxi", F:"C = kd + f", sj:"C", L:{ C:["cost", "$"], d:["distance", "km"] }, cost:true, f:V => V.k * V.d + V.f, sub:(V, c) => c === "C" ? `C = ${nT(V.k)} × ${nT(V.d)} + ${nT(V.f)}` : `${nT(V.C)} = ${nT(V.k)}d + ${nT(V.f)}`, ln:V => `${nT(V.C)} = ${nT(V.k)}x + ${nT(V.f)}`, cap:V => [`${money(V.f)} to start`, `${money(V.k)} for every km`],
      say:V => `It costs ${money(V.f)} to start, then ${money(V.k)} for every kilometre.`, tx:(V, c, u) => c === "C" ? `A taxi ride of d km costs C dollars. You go ${u("d")}. How much does it cost?` : `A taxi ride of d km costs C dollars. You pay ${u("C")}. How far do you go?` },
    party:{ nm:"The cost of a party", F:"C = kn + f", sj:"C", L:{ C:["cost", "$"], n:["number of people", "people"] }, cost:true, f:V => V.k * V.n + V.f, sub:(V, c) => c === "C" ? `C = ${nT(V.k)} × ${nT(V.n)} + ${nT(V.f)}` : `${nT(V.C)} = ${nT(V.k)}n + ${nT(V.f)}`, ln:V => `${nT(V.C)} = ${nT(V.k)}x + ${nT(V.f)}`, cap:V => [`${money(V.f)} for the hall`, `${money(V.k)} for every person`],
      say:V => `The hall costs ${money(V.f)}, then it is ${money(V.k)} for every person.`, tx:(V, c, u) => c === "C" ? `A party for n people costs C dollars. ${cap(wN2(V.n))} people come. How much does it cost?` : `A party for n people costs C dollars. It costs ${u("C")}. How many people come?` },
    hire:{ nm:"Hiring a boat", F:"C = kh + f", sj:"C", L:{ C:["cost", "$"], h:["number of hours", "h"] }, cost:true, f:V => V.k * V.h + V.f, sub:(V, c) => c === "C" ? `C = ${nT(V.k)} × ${nT(V.h)} + ${nT(V.f)}` : `${nT(V.C)} = ${nT(V.k)}h + ${nT(V.f)}`, ln:V => `${nT(V.C)} = ${nT(V.k)}x + ${nT(V.f)}`, cap:V => [`${money(V.f)} to start`, `${money(V.k)} for every hour`],
      say:V => `It costs ${money(V.f)} to start, then ${money(V.k)} for every hour.`, tx:(V, c, u) => c === "C" ? `Hiring a boat for h hours costs C dollars. You take it for ${u("h")}. How much does it cost?` : `Hiring a boat for h hours costs C dollars. You pay ${u("C")}. How long do you have it?` }
  };
  const FIDS = Object.keys(FO), fxt = (F, V) => F.F.replace("k", nT(V.k || 0)).replace(/f$/, nT(V.f || 0));
  const uV = (F, c, v) => { const un = F.L[c][1]; return un === "$" ? isInt(v) ? "$" + vs(v) : "$" + v.toFixed(2) : un === "°" ? `${nT(v)}°` : `${vs(v)} ${un}`; };
  /* numbers for a formula: dec, a decimal answer */
  function mkV(f, dec){
    const h = dec ? .5 : 0; switch(f){
      case "perim": { const w = rnd(3, 9) + h, l = Math.ceil(w) + rnd(1, 8); return { l, w }; } case "rect": { const w = rnd(3, 8) + h, l = 2 * rnd(3, 7); return { l, w }; } case "para": { const h1 = rnd(3, 8) + h, b = 2 * rnd(3, 8); return { b, h:h1 }; } case "tri": { const h1 = rnd(3, 9) + h, b = 2 * rnd(2, 7); return { b, h:h1 }; }
      case "angs": { const a = rnd(35, 95), b = rnd(28, 145 - a > 28 ? 145 - a : 28); return { a, b, c:180 - a - b }; } case "iso": { const a = rnd(25, 80); return { a, b:180 - 2 * a }; }
      case "dist": { const s = 10 * rnd(3, 11), t = rnd(2, 5) + h; return { s, t }; } case "taxi": { const k = pick([2, 3, 4]), f1 = rnd(4, 9), d = rnd(3, 14) + h; return { k, f:f1, d }; } case "party": { const k = rnd(8, 20), f1 = 10 * rnd(5, 15), n = rnd(8, 30); return { k, f:f1, n }; } case "hire": { const k = 2 * rnd(6, 15), f1 = 5 * rnd(3, 8), h1 = rnd(2, 6) + h; return { k, f:f1, h:h1 }; }
    }
  }
  const fullV = (f, V) => { const F = FO[f]; return F.f ? Object.assign({}, V, { [F.sj]:nrm(F.f(V)) }) : V; };
  const FLV = { sweet:["rect", "dist", "angs", "para"], mild:["taxi", "party", "hire", "tri", "angs", "dist"], med:["perim", "tri", "iso", "hire", "taxi", "perim"], spicy:["perim", "iso", "tri", "taxi", "dist", "rect"] };
  const okV = (f, V, c) => { const F = FO[f], v = V[c]; if(!(v > 0)) return false; const K = Object.keys(F.L).map(z => V[z]); if(new Set(K).size !== K.length || K.some(z => !simV(z))) return false; if((f === "taxi" || f === "party" || f === "hire") && (V.k === V[c] || V.f === V[c] || V.k === V.f)) return false; return f !== "perim" || V.P !== V.l * 2; };
  function mkF(l){
    return until(() => { const f = pick(FLV[l] || FLV.mild), F = FO[f], dec = (l === "med" || l === "spicy") && Math.random() < .55 && f !== "party" && f !== "angs" && f !== "iso", V = fullV(f, mkV(f, dec)), L = Object.keys(F.L), sj = F.sj && Math.random() < (l === "sweet" ? .35 : l === "mild" ? .2 : .08), c = sj ? F.sj : pick(L.filter(z => z !== F.sj && (f !== "tri" || z === "h" || V.h % 2 === 0))); return c ? { f, V, unk:c } : null; }, q => okV(q.f, q.V, q.unk) && (q.f !== "tri" || isInt((q.unk === "h" ? q.V.b : q.V.h) / 2) || q.unk === "A") && (!["rect", "para", "dist"].includes(q.f) || Object.keys(FO[q.f].L).every(z => z === FO[q.f].sj || z === q.unk || q.unk === FO[q.f].sj || isInt(q.V[z]))), { f:"perim", V:{ l:9, w:6, P:30 }, unk:"w" });
  }

  /* =====================================================================
     DOES IT FIT? The equation is right, and solved, but the story has something to say about the answer
       up: enough buses · down: as many as you can buy · part: 2.5 hours is fine · below: a negative answer that fits · short: a negative answer that can’t happen · odd: the story can’t be right · wrong: a different story’s equation
     ===================================================================== */
  const near = v => vs(v);
  const FT4 = {
    up:[{ nm:"Buses for the trip", x:"the number of buses", w:"bus", ws:"buses", k:[40, 50, 20], u:"seats", t:n => [[`${n.n} students are going on a trip.`, "c"], [`Each bus has ${n.k} seats.`, "x"]], q:"How many buses do they need?", few:(n, m) => `${pl(m, "bus", "buses")} ${m === 1 ? "has" : "have"} ${m * n.k} seats, so ${n.n - m * n.k} students are left behind.`, many:(n, m) => `${pl(m, "bus", "buses")} have ${m * n.k} seats. That is enough, with ${m * n.k - n.n} empty.`, caps:["The seats", "The students"], thing:"seats" },
      { nm:"Boxes for the muffins", x:"the number of boxes", w:"box", ws:"boxes", k:[8, 12, 4], u:"muffins", t:n => [[`A baker has ${n.n} muffins.`, "c"], [`A box holds ${n.k}.`, "x"]], q:"How many boxes will hold them all?", few:(n, m) => `${pl(m, "box", "boxes")} ${m === 1 ? "holds" : "hold"} ${m * n.k}, so ${n.n - m * n.k} ${n.n - m * n.k === 1 ? "muffin has" : "muffins have"} no box.`, many:(n, m) => `${pl(m, "box", "boxes")} hold ${m * n.k}. That is enough, with room for ${m * n.k - n.n} more.`, caps:["The boxes", "The muffins"], thing:"places" },
      { nm:"Tables for the dinner", x:"the number of tables", w:"table", ws:"tables", k:[8, 10, 4], u:"guests", t:n => [[`${n.n} guests are coming to dinner.`, "c"], [`${n.k} can sit at each table.`, "x"]], q:"How many tables are needed?", few:(n, m) => `${pl(m, "table")} ${m === 1 ? "seats" : "seat"} ${m * n.k}, so ${n.n - m * n.k} guests have to stand.`, many:(n, m) => `${pl(m, "table")} seat ${m * n.k}. That is enough, with ${m * n.k - n.n} ${m * n.k - n.n === 1 ? "chair" : "chairs"} empty.`, caps:["The chairs", "The guests"], thing:"chairs" }],
    down:[{ nm:"Notebooks", x:"the number of notebooks", w:"notebook", ws:"notebooks", k:[4, 5, 8], p:[2, 3, 6], t:n => [[`Mia has ${money(n.n)}.`, "c"], [`She buys one ${money(n.p)} pen.`, "b"], [`Notebooks are ${money(n.k)} each.`, "x"]], q:"How many notebooks can she buy as well?", few:(n, m) => `${pl(m, "notebook")} and the pen cost ${money(m * n.k + n.p)}, so she has ${money(n.n - m * n.k - n.p)} left.`, many:(n, m) => `${pl(m, "notebook")} and the pen cost ${money(m * n.k + n.p)}. She has only ${money(n.n)}.` },
      { nm:"Rides at the fair", x:"the number of rides", w:"ride", ws:"rides", k:[4, 5, 8], p:[6, 9, 10], t:n => [[`Omar has ${money(n.n)}.`, "c"], [`It is ${money(n.p)} to go in.`, "b"], [`Every ride is ${money(n.k)}.`, "x"]], q:"How many rides can he have?", few:(n, m) => `Going in and ${pl(m, "ride")} cost ${money(m * n.k + n.p)}, so he has ${money(n.n - m * n.k - n.p)} left.`, many:(n, m) => `Going in and ${pl(m, "ride")} cost ${money(m * n.k + n.p)}. He has only ${money(n.n)}.` }],
    part:[{ nm:"A long walk", x:"the number of hours", k:[4, 5, 6], un:"hours", t:n => [[`Mei walks ${n.k} km every hour.`, "x"], [`She walks ${n.n} km.`, "c"]], q:"How long does it take her?", good:v => `Time can be a part of an hour. ${vs(v)} hours is ${pl(Math.floor(v), "hour")} and ${vs((v - Math.floor(v)) * 60)} minutes.`, r:"There is no need to round. She doesn’t have to stop on the hour.", caps:["Every hour", "How far she walks"] },
      { nm:"Equal pieces", x:"the length of one piece, in metres", k:[4, 5, 8], un:"metres", t:n => [[`A ${n.n} m rope is cut into ${n.k} equal pieces.`, "c"]], q:"How long is each piece?", good:() => "A length can be a part of a metre.", r:"The pieces are equal, and they use up all the rope. A rounded length wouldn’t.", caps:["The pieces", "The rope"] },
      { nm:"Sharing the cost", x:"what each person pays, in dollars", k:[4, 5, 8], un:"$", t:n => [[`${Cap(n.k)} friends share a ${money(n.n)} meal equally.`, "c"]], q:"What does each one pay?", good:v => `${money(v)} is a real amount of money: it has dollars and cents.`, r:"If everyone rounded, they wouldn’t pay the right amount.", caps:["What they each pay", "The meal"] }],
    below:[{ nm:"A cold morning", x:"the temperature at first, in °C", un:"°C", b:[6, 14], c:[1, 5], t:n => [["It is very cold at first.", "x"], [`Then it gets ${n.b} °C warmer.`, "b"], [`Now it is ${n.c} °C.`, "c"]], q:"What was the temperature at first?", good:v => `It was ${nB(-v)} °C below zero.` },
      { nm:"In a lift", x:"the floor it starts from", un:"floor", b:[4, 9], c:[1, 3], t:n => [["A lift starts at one of the floors.", "x"], [`It goes up ${n.b} floors.`, "b"], [`Now it is at floor ${n.c}. The ground is floor 0.`, "c"]], q:"Where did it start?", good:v => `It started ${pl(-v, "floor")} below the ground, in the car park.` },
      { nm:"Owing money", x:"what is in Kai’s account at first, in dollars", un:"$", b:[15, 40], c:[3, 12], t:n => [["Kai has an account at the canteen.", "x"], [`He puts in ${money(n.b)}.`, "b"], [`Now it has ${money(n.c)} in it.`, "c"]], q:"What was in the account at first?", good:v => `He owed the canteen ${money(-v)}.` }],
    short:[{ nm:"A garden bed", x:"the width, in metres", un:"m", t:n => [[`A rectangle has a perimeter of ${n.c} m.`, "c"], [`Its length is ${n.b / 2} m.`, "b"]], q:"How wide is it?", why:n => `Two lengths are already ${n.b} m, and that is more than ${n.c} m. There is no rectangle like that.`, a:2, b:[14, 30], c:[8, 20] },
      { nm:"On the bus", x:"the number of people at first", un:"people", t:n => [["Some people are on a bus.", "x"], [`${n.b} more get on.`, "b"], [`Now there are ${n.c}.`, "c"]], q:"How many were on the bus at first?", why:n => `${n.b} people got on, so there have to be at least ${n.b}. The story has a number wrong.`, a:1, b:[9, 18], c:[3, 8] }],
    odd:[{ nm:"Four classes", x:"the number of students in one class", k:4, t:n => [[`Four classes, all the same size, go to a play with ${n.b} teachers.`, "x"], [`There are ${n.n} people altogether.`, "c"]], q:"How many students are in each class?", one:"student", b:[3, 7], m:[22, 29], why:(n, m) => `${m} in each class makes ${4 * m + n.b} people, and ${m + 1} makes ${4 * m + 4 + n.b}. Neither is ${n.n}. Someone has counted wrong.` },
      { nm:"Bags of marbles", x:"the number of marbles in one bag", k:4, t:n => [[`Four bags have the same number of marbles, and ${n.b} more are on the table.`, "x"], [`There are ${n.n} marbles altogether.`, "c"]], q:"How many marbles are in each bag?", one:"marble", b:[3, 9], m:[6, 14], why:(n, m) => `${m} in each bag makes ${4 * m + n.b}, and ${m + 1} makes ${4 * m + 4 + n.b}. Neither is ${n.n}. Someone has counted wrong.` }]
  };
  const e4 = q => { const n = q.n; return q.kind === "up" || q.kind === "part" ? `${n.k}x = ${n.n}` : q.kind === "down" ? `${n.k}x + ${n.p} = ${n.n}` : q.kind === "below" ? `x + ${n.b} = ${n.c}` : q.kind === "short" ? `${FT4.short[q.i].a === 1 ? "" : FT4.short[q.i].a}x + ${n.b} = ${n.c}` : `${n.k}x + ${n.b} = ${n.n}`; };
  function mk4K(kind){
    if(kind === "wrong"){ const P = mkPair(pick(["mild", "mild", "med"])); return Object.assign({ kind }, P); }
    const i = rnd(0, FT4[kind].length - 1), D = FT4[kind][i]; return until(() => {
      if(kind === "up"){ const k = pick(D.k), m = rnd(k > 15 ? 2 : 3, k > 15 ? 5 : 8), r = pick([.25, .5, .75, .5]) * k; return isInt(r) ? { kind, i, n:{ k, n:m * k + r } } : null; } if(kind === "down"){ const k = pick(D.k), p = pick(D.p), m = rnd(3, 8), r = k === 5 ? rnd(1, 4) : pick([1, 2, 3]) * k / 4; return { kind, i, n:{ k, p, n:m * k + p + r } }; }
      if(kind === "part"){ const k = pick(D.k), v = rnd(2, D.un === "$" ? 18 : 6) + (k === 5 ? pick([.2, .4, .6, .8]) : k === 6 ? .5 : pick([.25, .5, .5, .75])); return isInt(k * v) ? { kind, i, n:{ k, n:nrm(k * v) } } : null; } if(kind === "below") return { kind, i, n:{ b:rnd(D.b[0], D.b[1]), c:rnd(D.c[0], D.c[1]) } }; if(kind === "short"){ const b = D.a === 2 ? 2 * rnd(D.b[0] / 2, D.b[1] / 2) : rnd(D.b[0], D.b[1]), c = D.a === 2 ? 2 * rnd(D.c[0] / 2, D.c[1] / 2) : rnd(D.c[0], D.c[1]); return c < b - 1 ? { kind, i, n:{ b, c } } : null; }
      const b = rnd(D.b[0], D.b[1]), m = rnd(D.m[0], D.m[1]), r = pick([1, 2, 3]); return { kind, i, n:{ k:D.k, b, n:D.k * m + b + r } };
    }, q => { const v = solX(mkL(e4(q))); return v != null && simV(v) && v !== 1 && !eq0(v, 0); }, { kind:"up", i:0, n:{ k:40, n:180 } });
  }
  const K4 = { sweet:["up", "up", "part"], mild:["up", "down", "part", "wrong"], med:["wrong", "below", "short", "down"], spicy:["odd", "short", "wrong", "below", "down"] };

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const K2 = { sweet:["add", "times", "sub", "div", "once", "once", "once"], mild:["once", "each", "less", "eless", "each"], med:["more", "shAll", "shThen", "same", "once", "less", "more"], spicy:["ages", "row3", "tri", "same", "eless", "more"] };
  function mk2(l){ const k = pick(K2[l]), half = (l === "med" && (k === "once" || k === "less") || l === "spicy" && (k === "eless" || k === "more")) && Math.random() < .75, q = mkSt(k, { half, both:l === "spicy" }); if(!q) return mk2("mild"); if(l === "mild" && Math.random() < .5 || l === "med" && TWO4.includes(k) && !half) q.q2 = "many"; return q; }
  const FIRST = {
    1:{ sweet:{ k1:"add", k2:"times", ctx:"saving", n:{ b:5, c:20 } }, mild:{ k1:"once", k2:"each", ctx:"movies", n:{ a:3, b:6, c:48 } }, med:{ k1:"less", k2:"eless", ctx:"movies", n:{ a:4, b:4, c:52 } }, spicy:{ k1:"each", k2:"once", ctx:"planks", n:{ a:3, b:15, c:135 } } },
    2:{ sweet:{ k:"once", ctx:"movies", n:{ a:3, b:6, c:39 } }, mild:{ k:"each", ctx:"lollies", n:{ a:4, b:3, c:44 }, q2:"many" }, med:{ k:"more", ctx:0, n:{ a:2, b:6, c:34 } }, spicy:{ k:"ages", ctx:0, n:{ a:4, c:45 } } },
    3:{ sweet:{ f:"rect", V:{ l:8, w:5, A:40 }, unk:"w" }, mild:{ f:"taxi", V:{ k:3, f:5, d:7, C:26 }, unk:"d" }, med:{ f:"perim", V:{ l:9, w:6, P:30 }, unk:"w" }, spicy:{ f:"iso", V:{ a:70, b:40 }, unk:"a" } },
    4:{ sweet:{ kind:"up", i:0, n:{ k:40, n:180 } }, mild:{ kind:"down", i:0, n:{ k:4, p:2, n:28 } }, med:{ kind:"wrong", k1:"once", k2:"each", ctx:"movies", n:{ a:3, b:6, c:48 } }, spicy:{ kind:"odd", i:0, n:{ k:4, b:4, n:107 } } }
  };
  let lastL = "", lastK = "";
  function atLev(t, l, i){ if(!["sweet", "mild", "med", "spicy"].includes(l)) l = "sweet"; const q = i === 0 ? JSON.parse(JSON.stringify(FIRST[t][l])) : t === 1 ? mkPair(l) : t === 2 ? mk2(l) : t === 3 ? mkF(l) : mk4K(pick(K4[l])); return Object.assign({ tab:t, l }, q); }
  const kSig = q => [q.tab, q.k1 || "", q.k2 || "", q.k || "", q.f || "", q.kind || "", q.ctx == null ? "" : q.ctx].join(",");
  function makeQ(t, set){ let l = set.lev; if(l === "mix"){ do l = pick(LMIX); while(l === lastL && Math.random() < .8); } lastL = l; let q; for(let i = 0; i < 8; i++){ q = atLev(t, l); if(kSig(q) !== lastK) break; } lastK = kSig(q); return q; }
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => atLev(t, S.set.lev === "mix" ? t === 4 ? "sweet" : t === 3 ? "med" : "mild" : S.set.lev, 0); });
  const qSig = q => JSON.stringify([q.tab, q.k1, q.k2, q.k, q.ctx, q.n, q.f, q.V, q.unk, q.kind, q.i, q.own, q.q2]), okQ = () => ({ ok:true, msg:"" });
  const outcomeOf = () => ["MA4-EQU-C-01", "Solves linear equations of up to 2 steps and quadratic equations of the form ax² = c", false];

  /* ---------------- what follows from the question ---------------- */
  const SH = {};
  const getS = (k, ctx, n, q2) => { const id = JSON.stringify([k, ctx, n, q2]); return SH[id] || (SH[id] = mkS(k, ctx, n, q2)); };
  function pathB(L0){ const P = []; let L = L0; for(let i = 1; i <= 6 && !solved(L); i++){ const m = bestMv(L), L2 = mvL(L, m); P.push({ i, L, m, L2 }); L = L2; } return P; }
  function ownS(q){ const L = mkL(q.s), v = solX(L); return { k:"own", n:{}, s:q.s, L, v, u:n => vs(n), un:n => vs(n), nm:"Your own story", P:[[esc(q.text), ""]], xw:q.xw ? esc(q.xw) : "the number you don’t know", ask:"What is x?", caps:["One way to say it", "The other way"], C:{}, f:z => z, ans:v }; }
  function derive(q){
    const R = {}; if(q.tab === 1){ R.A = getS(q.k1, q.ctx, q.n); R.B = getS(q.k2, q.ctx, q.n); } else if(q.tab === 2){ R.Z = q.s ? ownS(q) : getS(q.k, q.ctx, q.n, q.q2); R.L0 = R.Z.L; }
    else if(q.tab === 3){ R.F = FO[q.f]; R.V = q.V; R.c = q.unk; R.v = q.V[q.unk]; R.sj = q.unk === R.F.sj; R.L0 = R.sj ? null : mkL(R.F.ln(q.V, q.unk)); } else { if(q.kind === "wrong"){ R.A = getS(q.k1, q.ctx, q.n); R.B = getS(q.k2, q.ctx, q.n); R.L0 = R.A.L; } else { R.D = FT4[q.kind][q.i]; R.L0 = mkL(e4(q)); } R.v = solX(R.L0); }
    R.P = R.L0 ? pathB(R.L0) : []; paintStory(q, R); return R;
  }
  const modeB = (q, set) => set.bar !== "lev" ? set.bar : q.l === "med" ? "build" : q.l === "spicy" ? "after" : "choose";

  /* =====================================================================
     THE STORY, over the board. Each part is lit in the colour of its boxes once the bar has been made
     ===================================================================== */
  const parts = (Z, lit) => Z.P.map(([t, c]) => c ? `<span class="ph p${c}${lit ? " lit" : ""}">${t}</span>` : `<span>${t}</span>`).join(" ");
  /* the versions of the story this question needs. They lie on top of each other, so the board never moves when one takes the place of another */
  function stories(q, R){
    if(q.tab === 1){ const nmA = `<b class="stN a">Story A</b>`, nmB = `<b class="stN b">Story B</b>`, gap = Z => `<span class="ph px">${Z.P[0][0]}</span> <span class="gapS">?</span> <span class="ph pc">${Z.P[2][0]}</span>`, d = Z => TWO4.includes(Z.k) && !Z.C.all ? `<span class="ph pb lit">${Z.P[1][0]}</span>` : parts(Z, true); const O = [[`A`, nmA + parts(R.A)], [`Al`, nmA + parts(R.A, true)], [`B`, nmB + parts(R.B)], [`Bl`, nmB + parts(R.B, true)], ["AB", `<span class="two"><span>${nmA}${d(R.A)}</span><span>${nmB}${d(R.B)}</span></span>`]]; if(revQ(q)) O.push(["Ag", nmA + gap(R.A)], ["Bg", nmB + gap(R.B)]); return O; }
    if(q.tab === 2){ const a = ` <b class="stQ">${R.Z.ask}</b>`; return [["Z", parts(R.Z) + a], ["Zl", parts(R.Z, true) + a]]; }
    if(q.tab === 3) return [["F", `<span>${lettH(R.F.tx(R.V, R.c, c => uV(R.F, c, R.V[c])), R.F)}</span>`]];
    if(q.kind === "wrong") return [["B", parts(R.B) + ` <b class="stQ">${R.B.ask}</b>`], ["Bl", parts(R.B, true) + ` <b class="stQ">${R.B.ask}</b>`]];
    return [["D", R.D.t(q.n).map(z => `<span>${AN(z[0])}</span>`).join(" ") + ` <b class="stQ">${R.D.q}</b>`]];
  }
  const revQ = q => q.tab === 1 && q.l === "spicy" && ["movies", "saving", "planks"].includes(q.ctx) && TWO4.includes(q.k1);
  const lettH = (t, F) => t.replace(/\b([A-Za-z])\b(?= km| people| hours| dollars|\.| costs)/g, (m, c) => F.L[c] ? `<i class="lv">${c}</i>` : m);
  function paintStory(q, R){ const el = $("storyBar"); if(!el) return; el.innerHTML = stories(q, R).map(([id, h]) => `<div class="stV" data-st="${id}">${NB(h)}</div>`).join(""); stNow = ""; }
  let stNow = "", stH = -1, stR = false;
  function showStory(){ const el = $("storyBar"); if(!el || !S.q) return; const s = ST[S.step], L = isS(S.step, "live"), id = L ? "live" : s && s.st ? (typeof s.st === "function" ? s.st() : s.st) : (stories(S.q, S.R)[0] || [""])[0]; let v = el.querySelector(`[data-st="live"]`); if(L){ const h = liveStory(); if(h){ if(!v){ v = document.createElement("div"); v.className = "stV"; v.dataset.st = "live"; el.appendChild(v); } if(v.dataset.h !== h){ v.dataset.h = h; v.innerHTML = NB(h); } } } const w = L && !liveStory() ? (stories(S.q, S.R)[0] || [""])[0] : id; el.querySelectorAll(".stV").forEach(d => d.classList.toggle("on", d.dataset.st === w)); stNow = w; const hh = el.offsetHeight; if(hh !== stH){ stH = hh; if(!stR){ stR = true; try { REST.clear(); topSig = ""; draw(); } finally { stR = false; } } } }   // the board gets the room that is left

  /* =====================================================================
     WORDS
     ===================================================================== */
  /* letters of a formula: a line of solve.js is written in x, and shown in its own letter */
  function LT(h, c){ if(!c || c === "x") return h; let it = false; return String(h).split(/(<[^>]+>)/).map(p => { if(/^<i class="lv/.test(p)){ it = true; return p; } if(p === "</i>"){ it = false; return p; } if(/^</.test(p)) return p; return p.replace(/\bx\b/g, it ? c : `<i class="lv xL">${c}</i>`); }).join(""); }
  const mH = (s, unk) => `<span class="nw eqn">${s.replace(/[A-Za-z]/g, c => `<i class="lv${c === unk ? " xL" : ""}">${c}</i>`).replace(/ - /g, ` ${MINUS} `).replace(/([\dA-Za-z>]) (?=[=+×])/g, "$1 ")}</span>`, mB = (s, unk) => s.replace(/[A-Za-z]/g, c => c === unk ? `[p]~${c}~[/]` : `~${c}~`).replace(/ - /g, ` ${MINUS} `);
  const vH = v => nH(v), cln = h => String(h).replace(/ Carry on from here, or choose again\./, " Choose again.").replace(/Yes: Yes/, "Yes");
  const short = w => w.replace(/, in [a-z°C ]+$/i, ""), num2 = n => vs(n);
  /* what the bar shows, in words */
  function barWhy(Z){
    const { k, n, u } = Z, a = n.a, B = u(n.b || 0), C = u(n.c || 0), X = (m, w) => `${pl(m, "box", "boxes")} of ${X1}`;
    switch(k){
      case "add": return `${X1} and ${B} together are ${C}.`; case "times": return `${X(n.b)} make ${C}.`; case "sub": return `${X1} is the ${C} that is left and the ${B} that went.`; case "div": return `${X1} is cut into ${wN2(n.b)} parts of ${C}.`;
      case "once": return `${X(a)}, and ${B} once, make ${C}.`; case "each": return `${B} goes with every ${X1}, ${wN2(a)} times.`; case "less": return `${X(a)} are the ${C} that is left, and the ${B} that went.`; case "eless": return `${X(a)} are the ${C} that is left, and ${B} taken from every one.`;
      case "shAll": return `${X1} and ${B} together are ${pl(a, "share")} of ${C}.`; case "shThen": return `${X1} and ${pl(a, "lot")} of ${B} are ${pl(a, "share")} of ${C}.`;
      case "more": return `${Z.O.who[0] === "Ava" ? "Ava has" : Z.O.who[0] + " is"} ${X1}, and ${Z.O.who[1] === "Ben" ? "Ben has" : Z.O.who[1] + " is"} ${X1} and ${B} more.`; case "ages": return `${Z.O.who[0]} is one ${X1}, and ${Z.O.who[1]} is ${wN2(a)}. That makes ${wN2(a + 1)}.`;
      case "row3": return `The next two are ${exH("x + 1")} and ${exH("x + 2")}, so there is 3 more than three lots of ${X1}.`; case "tri": return `Every side has an ${X1}, and one has ${B} more.`; case "same": return `the two rows are the same length, because the two amounts are the same.`;
    } return "the two rows are the same amount, said two ways.";
  }
  const eqWhy = Z => `the two rows are the same amount, so there is = between them.`;
  const bO = (Z, o) => Object.assign({ u:Z.u, rt:Z.caps[0], rb:Z.caps[1] }, o || {}), barSt = (Z, o) => BR(Z.L, bO(Z, o)) || { m:"tx", eq:o && o.eq || Z.s };
  const blank = Z => { const M = barSt(Z); return M.m !== "bar" ? { m:"tx", eq:"" } : { m:"bar", T:[{ t:"o", v:M.len, lab:"", c:"o", id:"To1", g:0 }], B:[{ t:"o", v:M.len, lab:"", c:"o", id:"Bo1", g:0 }], v:0, full:M.full, len:M.len, rt:M.rt, rb:M.rb, blank:true }; };
  const sgB = M => M ? ["T", "B"].map(r => M[r].map(p => p.t + r6(p.n || 0)).sort().join(" ")).join("|") : "";
  /* bars that don't fit, from the wrong equations */
  function wrongBars(Z){ const O = [], seen = new Set([sgB(rowsL(Z.L, { u:Z.u }))]); wrongE(Z).forEach(([e, w]) => { const L = mkL(e); if(L.err) return; const M = rowsL(L, { u:Z.u }); if(!M || !(M.v > 0) || M.T.concat(M.B).some(p => p.v / M.len < .03) || seen.has(sgB(M))) return; seen.add(sgB(M)); O.push({ L, M, w }); }); return O; }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · st: which version of the story
     ===================================================================== */
  function barStep(add, id, Z, q, set, sa, ttl){
    const md = modeB(q, set), st0 = blank(Z), W = wrongBars(Z), full = barSt(Z), t = ttl || "Draw the bar"; if(full.m !== "bar") return; const lit = () => S.votes[id] != null && rightA(ST[IDX[id]].ask, S.votes[id]) || S.step > IDX[id] ? sa + "l" : sa;
    if(md === "build"){ add(id, "Build the bar", "Two rows, for two ways to say the same amount.", { bld:Z, hands:true, dur:700, st:lit, st0:{ m:"bld", id }, fin:() => full, ask:bldAsk(id, Z), stV:() => full }); return; }
    if(md === "after" || W.length < 1){ add(id, "The bar", "Two rows, for two ways to say the same amount.", { dur:1300, st:sa + "l", st0:full, say:`${cap(barWhy(Z))}` }); return; }
    const O = [[["This one"], Yes(barWhy(Z)), miniB(full, 250, 64)]].concat(W.slice(0, 2).map((z, i) => [["Another"], z.w, miniB(z.M, 250, 64)]));
    const A = askD(`Which bar fits ${q.tab === 1 ? "this story" : "the story"}?`, O.map(z => [z[0][0], z[1], z[2]])); A.opts.forEach((o, i) => { o[1] = ""; });
    add(id, t, "Two rows, for two ways to say the same amount.", { st:lit, st0, ask:A, stV:v => { const i = "abc".indexOf(v); return i > 0 ? Object.assign({ m:"bar" }, W[i - 1].M, { full:W[i - 1].M.len, rt:Z.caps[0], rb:Z.caps[1] }) : full; } });
  }
  function eqStep(add, id, Z, q, sa, w, tag){
    const n = q.l === "med" || q.l === "spicy" ? 4 : 3, full = barSt(Z), wE = Object.assign({}, full, { eq:Z.s }), W = wrongE(Z);
    add(id, "Write the equation", "Say the two rows with maths, and put = between them.", { st:sa + "l", ask:askD(`Which equation says this?`, [[lH(Z.L), Yes(eqWhy(Z))]].concat(W.map(([e, r]) => [lH(mkL(e)), r])), { n }), stV:v => v === "a" ? wE : full, fin:() => wE, w });
  }
  /* the lines of the working so far, the = signs under each other */
  function lnRows(L, c){ return `<div class="lnG">${L.map((z, i) => { const [a, b] = z[2] || lT(z[0]), n = i === L.length - 1 && !z[1] ? " on" : "", h = z[1] ? LT(mvH(z[1]), c) : ""; return `<div class="cL${n}"><span>${LT(exH0(a), c)}</span></div><div class="cE${n}"><span>=</span></div><div class="cR${n}"><span>${LT(exH0(b), c)}</span></div>${z[1] ? `<div class="cL"><span class="pl">${h}</span></div><div></div><div class="cR"><span class="pl">${h}</span></div>` : ""}`; }).join("")}</div>`; }
  const okd = id => { const s = ST[IDX[id]]; return IDX[id] != null && (S.step > IDX[id] || S.step === IDX[id] && (s.ask ? S.votes[id] != null && rightA(s.ask, S.votes[id]) : S.pr > .6)); };
  const lnW = (R, from, c) => ({ tab:true, live:true, h:() => { const L = [[R.L0]]; if(IDX[from] == null || !okd(from)) return ""; for(const p of R.P){ if(!okd("m" + p.i)) break; L[L.length - 1][1] = p.m; L.push([p.L2]); } return lnRows(L, c); } });
  /* the same equation in Keep It Level */
  const okK = L => { const F = [flat(L.l), flat(L.r)]; return !F.some(z => Math.abs(z.a) > 12 || Math.abs(z.b) > 500 || !simV(z.a) || !simV(z.b)) && solX(L) != null && nMv(L) >= 1; };
  const klH = L => okK(L) ? `<a class="klA" href="../keep-it-level/?tab=${L.l.a && L.r.a ? 3 : nMv(L) > 1 ? 2 : 1}&amp;eq=${encodeURIComponent(lE(L))}" target="_blank" rel="noopener">See ${lH(L)} on the scales</a>` : "";
  const klLine = (L, gate) => { const h = klH(L); return h ? [LINE(h, { gate })] : []; };
  /* one move of the solving: choose it, and see what it does to the bar */
  function solveSteps(add, q, R, o){
    const c = o.c || "x", X = `<span class="nw eqn"><i class="lv xL">${c}</i></span>`;
    R.P.forEach(p => {
      const { i, L, m, L2 } = p, O = optM(L, { pic:false, page:true, n:3 }), g = O.find(z => mvT(z.m) === mvT(m) && !z.m[2]) || O[0], first = i === 1, W = O.filter(z => z !== g).slice(0, 2), last = solved(L2), Lh = LT(lH(L), c), why = { a:LT(cln(O[0].w), c) }; if(!/^Yes/.test(cln(g.w))) why.a = LT(Yes(`now it is ${lH(L2)}.`), c); else why.a = LT(cln(g.w), c);
      const A = { q:first ? `What is the first move, to get ${X} by itself?` : `Now it is ${Lh}. What next?`, ms:1200, ok:"a", opts:[["a", LT(g.t, c)]], why, also:[] }; W.forEach((z, j) => { const id = (z.k === "a" ? "n" : "x") + j; A.opts.push([z.k === "g" ? "g" + j : id, LT(z.t, c)]); A.why[z.k === "g" ? "g" + j : id] = LT(z.k === "g" ? `Yes, that works too. This time, ${low1(plain0(mvH(m)))} on both sides comes first.` : cln(z.w), c); if(z.k === "g") A.also.push("g" + j); });
      const base = o.st(L), raw = o.raw ? o.raw(L, m, L2) : null; add("m" + i, first ? "Solve it" : "And now?", first ? "The same on both sides, every time." : "", { st:o.sa, st0:base, ask:A, stV:v => v === "a" || A.also.includes(v) ? raw || o.st(L2) : base, fin:() => o.st(L2) });
    });
  }

  function stepsFor(add0, q, R, set){ const add = mixAdd(add0, q); [steps1, steps2, steps3, steps4][q.tab - 1](add, q, R, set); add("live", "Explore", ["Change the story, and watch the equation.", "Change the story, and watch the equation.", "Change the numbers, or which letter you don’t know.", "Change the numbers, and see what the answer means."][q.tab - 1], liveD()); }

  /* ---------------- 1: which equation fits? ---------------- */
  function steps1(add, q, R, set){
    const { A, B } = R, rev = revQ(q), one = ONE4.includes(A.k), sh = /^sh/.test(A.k), num = q.ctx === "number", wl = (Z, t, id) => ({ tab:true, live:true, h:() => okd(id) ? `<div class="lnT"><b class="stN ${t === "A" ? "a" : "b"}">${t}</b>${lH(Z.L)}</div>` : "" });
    if(rev){
      [["A", A, B], ["B", B, A]].forEach(([t, Z, Y], j) => {
        const O = [Z.k, Y.k].concat(TWO4.filter(k => k !== Z.k && k !== Y.k)), st = k => getS(k, q.ctx, q.n), why = k => { const Wk = st(k); return `That story is ${lH(Wk.L)}.`; }, full = barSt(Z);
        add("g" + t, j ? "Another gap" : "Fill the gap", "The equation is there. Which sentence is missing?", { st:() => okd("g" + t) ? t + "l" : t + "g", st0:{ m:"tx", eq:Z.s }, ask:askD(`Which sentence makes story ${t} fit ${lH(Z.L)}?`, O.slice(0, 3).map((k, i) => [st(k).P[1][0], i ? why(k) : Yes(barWhy(Z))]), { n:3 }), stV:v => { const k = O["abc".indexOf(v)], Y2 = st(k); return v === "a" ? Object.assign({}, full, { eq:Z.s }) : barSt(Y2, { eq:Y2.s }); }, w:[wl(Z, t, "g" + t)] });
      });
    } else {
      add("rA", "Two ways to say it", "An equation says one amount in two ways.", { st:"A", dur:600, st0:blank(A), say:`Story A says one amount in two ways:<br>• ${A.caps[0]}<br>• ${A.caps[1]}` });
      barStep(add, "bA", A, q, set, "A"); eqStep(add, "eA", A, q, "A", [wl(A, "A", "eA")]);
      const TW = TWO4.includes(A.k) || sh; if(TW){ const I = { once:0, each:1, less:2, eless:3, shAll:4, shThen:5 }, n = q.n, ub = A.u(n.b), W = { once:`${ub} is added once`, each:`${ub} is added ${wN2(n.a)} times`, less:`${ub} is taken away once`, eless:`${ub} is taken away ${wN2(n.a)} times`, shAll:`${ub} is added before the ${num ? "dividing" : "sharing"}`, shThen:`${ub} is added after the ${num ? "dividing" : "sharing"}` };
        if(num && !sh) Object.assign(W, { once:`${ub} is added after the multiplying`, each:`${ub} is added before the multiplying`, less:`${ub} is taken away after the multiplying`, eless:`${ub} is taken away before the multiplying` });
        add("rB", "One thing changes", "The numbers are the same. What is different?", { st:"B", st0:blank(B), ask:askD("What is different in story B?", [[W[B.k], Yes(`in story A, ${W[A.k]}.`)], [W[A.k], `That is story A. Read story B again.`], ["The total", `The total is ${A.u(n.c)} in both.`]]) }); }
      else add("rB", "A new story", "The numbers are the same.", { st:"B", dur:600, st0:blank(B), say:"Story B has the same two numbers. Read what happens to them." });
      barStep(add, "bB", B, q, set, "B"); eqStep(add, "eB", B, q, "B", [wl(B, "B", "eB")]);
    }
    const vA = A.v, vB = B.v, big = vA > vB ? "A" : "B", two = { m:"two", A:barSt(A, { rt:"", rb:"", eq:A.s }), B:barSt(B, { rt:"", rb:"", eq:B.s }) }, ks = [A.k, B.k], has = (a, b) => ks.includes(a) && ks.includes(b), n = q.n, ub = A.u(n.b), uc = A.u(n.c);
    const why = has("add", "times") ? (big === (A.k === "add" ? "A" : "B") ? `adding ${ub} leaves the rest of ${uc} for one ${X1}. ${cap(pl(n.b, "lot"))} have to share it.` : `${pl(n.b, "lot")} of ${X1} share ${uc} there.`) : has("sub", "div") ? `it is ${n.b} times ${uc} there, not just ${ub} more than ${uc}.` : has("once", "each") ? `${ub} is there only once, so more of the ${uc} is left for ${X1}.` : has("less", "eless") ? `${ub} came off every one, so each ${X1} was bigger to start with.` : has("shAll", "shThen") ? `${ub} is only added once there, so more of it was there at the start.` : `${ub} is taken away there, so there was more to start with.`;
    add("cmp", "Same numbers, two answers", "Look at the boxes of x.", { st:"AB", dur:1200, st0:two, ask:askD(`${rev ? "" : "The numbers are the same. "}In which story is ${X1} bigger?`, [[`Story ${big}`, Yes(why)], [`Story ${big === "A" ? "B" : "A"}`, "Look at one purple box in each picture."], ["It is the same", "The numbers are the same, but different things are done with them."]]), stV:() => Object.assign({}, two, { sol:true }), fin:() => Object.assign({}, two, { sol:true }), w:[LINE(`<div class="lnT"><b class="stN a">A</b>${eqH("x", nT(vA))}</div>`, { gate:"cmp", tab:true }), LINE(`<div class="lnT"><b class="stN b">B</b>${eqH("x", nT(vB))}</div>`, { gate:"cmp", tab:true })].concat(klLine(A.L, "cmp"), klLine(B.L, "cmp")) });
    if(set.what) meanS(add, q, TWO4.includes(B.k) && B.k !== "each" && B.k !== "eless" ? B : TWO4.includes(A.k) && A.k !== "each" && A.k !== "eless" ? A : B.k === "times" ? B : A.k === "times" ? A : null, "AB");
    if(set.tem) temptS(add, q, B.k === "add" || B.k === "once" || B.k === "less" || B.k === "sub" ? B : A, "AB");
  }
  /* what 3x means: an amount, not three things */
  function meanS(add, q, Z, sa){
    if(!Z) return; const a = Z.k === "times" ? Z.n.b : Z.k === "ages" ? Z.n.a : Z.k === "more" ? 2 : Z.k === "row3" || Z.k === "tri" ? 3 : Z.n.a, C = Z.C, its = C && C.its && Z.k !== "times" && Z.ctx !== "number" ? C.its : null, w = short(Z.xw), ex = Z.u(+(`${a}${Math.max(1, Math.round(Z.v) % 10)}`)); if(!["once", "less", "times", "same", "ages", "more", "row3", "tri"].includes(Z.k)) return;
    add("mean", `What is ${a}x?`, "A letter stands for a number.", { st:sa, ask:askD(`What does ${exH(a + "x")} mean ${q.tab === 1 ? `in ${lH(Z.L)}` : "in this story"}?`, [[`${a} times ${w}`, Yes(`${X1} is a number, so ${exH(a + "x")} is ${a} times that number.`)], [its || Z.it2 ? `${a} ${its}` : `${a} more than ${w}`, its ? `${cap(its)} are things. ${exH(a + "x")} is an amount: ${a} times ${w}.` : `That is ${exH(`x + ${a}`)}. A number next to a letter means times.`], [`A number that starts with ${a}, such as ${ex}`, `The digits don’t go side by side. ${exH(a + "x")} is ${a} × x.`]]) });
  }
  /* a word in the story that points the wrong way */
  function temptS(add, q, Z, sa){
    const { k, n, u } = Z, who = ["Ben", "Priya", "Noah", "Zara"][hsh(Z.s) % 4], up = ["add", "once", "more", "tri"].includes(k), dn = ["sub", "less"].includes(k); if(!up && !dn) return; const s = nrm(up ? n.c + n.b : n.c - n.b), a = k === "more" ? 2 : k === "tri" ? 3 : n.a || 1; if(s <= 0) return; const sum = `${nw(`${vs(n.c)} ${up ? "+" : MINUS} ${vs(n.b)} = ${vs(s)}`)}${a > 1 ? `, then ${nw(`${vs(s)} ÷ ${a} = ${plain0(vH(nrm(s / a)))}`)}` : ""}`;
    add("bad", "A tempting sum", "Look at the bar.", { st:sa, ask:askD(`${who} doesn’t write an equation. ${up ? `Something is added in the story` : `Something is taken away in the story`}, so ${who} works out ${sum}. What went wrong?`, [[up ? `The ${vs(n.b)} is already in the ${vs(n.c)}` : `The ${vs(n.b)} has already come out of the ${vs(n.c)}`, Yes(up ? `so take it away to find what ${a > 1 ? exH(a + "x") : X1} is.` : `so put it back to find what ${a > 1 ? exH(a + "x") : X1} is.`)], [`The sum is worked out wrongly`, "The sum is right. It is the wrong sum."], ["You can only do it with an equation", `You can do it without one. But an equation, or a bar, shows which sum to do.`]]) });
  }

  /* ---------------- 2: write it and solve it ---------------- */
  function steps2(add, q, R, set){
    const Z = R.Z, own = !!q.s, n = Z.n, C = Z.C, nx = Z.O ? Z.O.notx : C && (ONE4.includes(Z.k) && C.not1 || C.notx) || null, known = nx ? nx[1] : "", md = modeB(q, set), len = (rowsL(Z.L, { u:Z.u }) || {}).len, bs = (L, o) => { const M = BR(L, Object.assign({ u:Z.u, len, eq:lE(L) }, o || {})); return M || { m:"tx", eq:lE(L) }; };
    const letW = SENT(`Let ${X1} be ${Z.xw}.`, { gate:own ? undefined : "let" });
    if(!own){
      const thing = nx[0], al = Z.O && Z.O.al, kn = known, no = ctx => /^The number of/.test(kn) ? `You know that already. It is in the story.` : /total|together|whole|all three|perimeter|answer/i.test(kn) ? `You know that already: it is ${Z.un(n.c)}.` : "x has to be one number, the same all the way through.";
      const Kn = Z.ctx === "number" ? [`The number I get at the end`, `You know that already: it is ${vs(n.c)}.`] : ONE4.includes(Z.k) ? [Z.k === "times" ? kn : "The number at the end of the story", Z.k === "times" ? no() : `You know that already: it is ${Z.un(n.c)}.`] : [kn, no()];
      add("let", "Give it a letter", "What is the number you don’t know?", { st:"Z", st0:blank(Z), ask:Object.assign(askD(`Let ${X1} be… what?`, [[cap(Z.xw), Yes(Z.O && Z.O.self ? "find that first, and then you can answer the question." : "it is a number, and it is the one you need.")], al ? [cap(al[0]), al[1](n)] : null, Z.ctx === "number" ? ["Any number you like", "x is one number. You just don’t know it yet."] : [thing, `x stands for a number. ${/^(Ava|Ben|Zoe|Eli)|^The (hat|ribbon|triangle)/.test(thing) ? "That isn’t one." : `“${thing}” isn’t one, but how many or how much is.`}`], Kn], { n:al ? 4 : 3 }), al ? { also:["b"] } : {}), w:[letW] });
    } else add("let", "Your story", "Two ways to say one amount.", { st:"Z", st0:blank(Z), dur:600, say:`Let ${X1} be ${Z.xw}.`, w:[SENT(`Let ${X1} be ${Z.xw}.`)] });
    const W1 = [lnW(R, "eq")].concat(klLine(Z.L, "eq"));
    if(own){ const M = barSt(Z, { eq:Z.s }); add("eq", "The equation", "The two rows are the same amount.", { st:"Z", dur:1300, st0:M, say:M.m === "bar" ? `${lH(Z.L)}. The two rows are the same amount, said two ways.` : `${lH(Z.L)}. A bar can’t show this one, because something in it is negative or too long.`, w:W1 }); }
    else if(md === "after"){ eqStep(add, "eq", Z, q, "Z", W1); barStep(add, "bar", Z, q, set, "Z", "The bar"); } else { barStep(add, "bar", Z, q, set, "Z"); eqStep(add, "eq", Z, q, "Z", W1); }
    if(set.what && !own) meanS(add, q, Z, "Zl");
    solveSteps(add, q, R, { sa:own ? "Z" : "Zl", st:L => bs(L), raw:(L, m, L2) => { const M = rowsL(L, { u:Z.u }) ? rawR(L, m, L2, { u:Z.u, len }) : null; return M ? Object.assign(M, { eq:lE(L2) }) : null; } });
    const v = Z.v, a = Z.ans, E = R.P.length ? R.P[R.P.length - 1].L2 : Z.L, chk = LINE(`<span class="chkB">${lH(Z.L, { x:v })} <span class="tk">✓</span></span>`, { gate:own ? undefined : "ans" }), last = bs(E);
    if(own){ add("ans", "Check it", "Read your story again, with the number in it.", { st:"Z", dur:700, st0:last, say:`${eqH("x", nT(v))}. Does it fit your story? Read it again, with ${vH(v)} in it.`, w:[chk] }); return; }
    const L = [[Z.un(a), Yes(Z.fs ? `${eqH("x", nT(v))}, and that is ${short(Z.xw)}. The question asks for something else.` : `${eqH("x", nT(v))}, and ${X1} is ${short(Z.xw)}.`)]], put = (x, w) => { if(x > 0 && !eq0(x, a) && !L.some(z => z[0] === Z.un(nrm(x)))) L.push([Z.un(nrm(x)), w]); };
    if(Z.fs) put(v, `${Z.fs}. Read the question again.`); put(n.c, Z.k === "div" || /^sh/.test(Z.k) || Z.k === "same" ? "That number is in the story already." : "That is the whole amount."); if(TWO4.includes(Z.k)) put(n.a * v, `That is for ${wN2(n.a)}. The question asks about one.`); if(R.P.length > 1){ const Lp = R.P[R.P.length - 2].L2; put(Lp.r.a ? Lp.l.b : Lp.r.b, "That is a number on the way, not the answer."); } put(v + (n.b || 1), "Put it back in the story and see."); put(v + 1, "Put it back in the story and see.");
    add("ans", "Answer the question", "Finding x isn’t always the end.", { st:"Zl", st0:last, ask:askD(Z.ask, L), w:[LINE(`Answer: ${Z.un(a)}`, { gate:"ans", ans:true }), chk] });
    add("chk", "Check it in the story", "Not only in the equation.", { st:"Zl", dur:900, st0:Object.assign(barSt(Z), { eq:Z.s, nx:`~x~ = ${Z.u(v)}` }), say:chkW(Z) });
    if(set.tem) temptS(add, q, Z, "Zl");
  }
  function chkW(Z){
    const { k, n, u, un, v } = Z, a = n.a, e = s => nw(s.replace(/ /g, " ")), m = x => plain0(vH(nrm(x))); let t = "";
    switch(k){ case "add": t = `${m(v)} + ${m(n.b)} = ${m(n.c)}`; break; case "times": t = `${m(n.b)} × ${m(v)} = ${m(n.c)}`; break; case "sub": t = `${m(v)} ${MINUS} ${m(n.b)} = ${m(n.c)}`; break; case "div": t = `${m(v)} ÷ ${m(n.b)} = ${m(n.c)}`; break; case "once": t = `${a} × ${m(v)} = ${m(a * v)}, and ${m(a * v)} + ${m(n.b)} = ${m(n.c)}`; break; case "less": t = `${a} × ${m(v)} = ${m(a * v)}, and ${m(a * v)} ${MINUS} ${m(n.b)} = ${m(n.c)}`; break; case "each": t = `${m(v)} + ${m(n.b)} = ${m(v + n.b)}, and ${a} × ${m(v + n.b)} = ${m(n.c)}`; break; case "eless": t = `${m(v)} ${MINUS} ${m(n.b)} = ${m(v - n.b)}, and ${a} × ${m(v - n.b)} = ${m(n.c)}`; break;
      case "shAll": t = `${m(v)} + ${m(n.b)} = ${m(v + n.b)}, and ${m(v + n.b)} ÷ ${a} = ${m(n.c)}`; break; case "shThen": t = `${m(v)} ÷ ${a} = ${m(v / a)}, and ${m(v / a)} + ${m(n.b)} = ${m(n.c)}`; break; case "more": t = `${m(v)} + ${m(v + n.b)} = ${m(n.c)}`; break; case "ages": t = `${m(v)} + ${m(a * v)} = ${m(n.c)}`; break; case "row3": t = `${m(v)} + ${m(v + 1)} + ${m(v + 2)} = ${m(n.c)}`; break; case "tri": t = `${m(v)} + ${m(v)} + ${m(v + n.b)} = ${m(n.c)}`; break; case "same": t = `${a} × ${m(v)} + ${m(n.b)} = ${m(a * v + n.b)}, and ${n.d} × ${m(v)}${n.e ? ` + ${m(n.e)}` : ""} = ${m(n.d * v + (n.e || 0))}`; break; }
    return `Read the story again, with the numbers in it: ${t.split(", and ").map((z, i, A) => nw(z + (i === A.length - 1 ? "\u00a0✓" : ""))).join(", and ")}`;
  }

  /* ---------------- 3: into a formula ---------------- */
  function steps3(add, q, R, set){
    const { F, V, c, sj } = R, K = Object.keys(F.L).filter(z => z !== c), X = mH(c, c), fs = (o) => Object.assign({ m:"fig", f:q.f, V, c, sh:"let", ln:F.F === fxt(F, V) ? F.F : fxt(F, V) }, o || {}), ff = fxt(F, V), say = typeof F.say === "function" ? F.say(V) : F.say, sub = F.sub(V, c), the = z => /^(the|one) /.test(F.L[z][0]) ? F.L[z][0] : "the " + F.L[z][0], name = z => `${mH(z)} is ${the(z)}`;
    const lets = F.f === null ? "" : `<br>${Object.keys(F.L).map(name).join(", ").replace(/, ([^,]*)$/, ", and $1")}.`;
    if(q.l === "spicy" && !q.own){ const G = { perim:["A = lw", "The area is the space inside. The perimeter goes round the outside."], rect:["P = 2l + 2w", "That is the perimeter, the way round the outside. This is about the space inside."], tri:["A = bh", "That is a parallelogram, or a rectangle. A triangle is half of it."], para:["A = ½bh", "That is a triangle. A parallelogram is two of those."], iso:["a + b = 180", "There are two equal angles, so a is there twice."], angs:["a + b + c = 360", "That is the four angles of a quadrilateral. A triangle’s three add to 180°."], dist:["d = s + t", "At 60 km/h for 2 hours you go 120 km. That is times, not plus."], taxi:[`C = ${nT(V.f)}d + ${nT(V.k)}`, `That pays ${money(V.f)} for every kilometre. ${money(V.f)} is paid only once.`], hire:[`C = ${nT(V.f)}h + ${nT(V.k)}`, `That pays ${money(V.f)} for every hour. ${money(V.f)} is paid only once.`] }[q.f], G2 = { perim:["P = l + w", "That is only half of the way round."], rect:["A = l + w", "Adding gives a length, not an area."], tri:["A = b + h", "Adding gives a length, not an area."], para:["A = b + h", "Adding gives a length, not an area."], iso:["2a + 2b = 180", "Only one angle is b."], angs:["a + b = c", "That isn’t true of every triangle."], dist:["d = s", "The time matters too."], taxi:[`C = ${nT(V.f + V.k)}d`, `${money(V.f)} is paid only once, not for every kilometre.`], hire:[`C = ${nT(V.f + V.k)}h`, `${money(V.f)} is paid only once, not for every hour.`] }[q.f];
      add("fo", "Which formula?", F.cost ? say : "What is it about?", { st:"F", st0:fs({ ln:"", sh:"none" }), ask:askD(F.cost ? `${say} Which formula says that?` : "Which formula do you need?", [[mH(ff), Yes(low1(say))], G ? [mH(G[0]), G[1]] : null, G2 ? [mH(G2[0]), G2[1]] : null]), stV:v => v === "a" ? fs() : fs({ ln:"", sh:"none" }), fin:() => fs(), w:[LINE(mH(ff, ""), { gate:"fo", tab:true })] }); }
    else add("fo", "The formula", "What does each letter stand for?", { st:"F", dur:900, st0:fs(), say:`${say}${lets}`, w:[LINE(mH(ff, ""), { tab:true })] });
    const eqs = (z, v) => mH(`${z} = `) .replace("</span>", "") + `${uV(F, z, v)}</span>`;
    if(K.length > 1 && q.f !== "angs"){ const sw = Object.assign({}, V, { [K[0]]:V[K[1]], [K[1]]:V[K[0]] }), w1 = K.map(z => eqs(z, sw[z])).join(" and "); add("kn", "What do you know?", "Find each number’s letter.", { st:"F", st0:fs(), ask:askD(`Which letters do you know?`, [[K.map(z => eqs(z, V[z])).join(" and "), Yes(`and ${X} is the one you don’t know.`)], F.L[K[0]][1] === F.L[K[1]][1] && F.f === null ? null : [w1, `Those two are the other way round. Read what each number is.`], [[c].concat(K.slice(1)).map((z, i) => eqs(z, V[K[i]])).join(" and "), `${mH(c)} is what the question asks for: ${the(c)}.`]]), stV:v => v === "a" ? fs({ sh:"val" }) : fs(), fin:() => fs({ sh:"val" }) }); }
    /* put the numbers in */
    const W = [], put = (s, w) => { if(s && s !== sub && !W.some(z => z[0] === s)) W.push([s, w]); };
    if(K.length > 1 && F.f && !(sj && eq0(F.f(Object.assign({}, V, { [K[0]]:V[K[1]], [K[1]]:V[K[0]] })), V[c]))) put(F.sub(Object.assign({}, V, { [K[0]]:V[K[1]], [K[1]]:V[K[0]] }), c), "Two numbers are in each other’s places."); if(q.f === "perim"){ const o = K.find(z => z !== "P"); put(sub.replace(`2 × ${nT(V[o])}`, `2${nT(V[o])}`), `${mH("2" + o)} means 2 times ${mH(o)}, not the digits side by side.`); put(sub.replace(`2 × ${nT(V[o])}`, nT(V[o])), `There are two of them: ${mH("2" + o)}.`); } if(F.cost && !sj) put(`${nT(V.C)} = ${nT(V.k + V.f)}${c}`, `${mH(`${nT(V.k)}${c}`)} and ${nT(V.f)} can’t be joined. Only one of them has ${X} in it.`); if(q.f === "tri" && !sj) put(sub.replace("½ × ", ""), "The ½ is missing. A triangle is half of the rectangle around it."); if(q.f === "iso") put(c === "a" ? `a + ${nT(V.b)} = 180` : `${nT(V.a)} + b = 180`, `There are two equal angles, so ${mH("a")} is there twice.`); if(F.f && !W.length && !sj) put(sub.replace(" × ", " + "), "Side by side means times."); if(F.f === null) put(sub.replace("180", "360"), "The angles of a triangle add to 180°."); if(!sj && F.f) put(F.sub(V, F.sj), `You don’t know ${X} yet, and you do know ${mH(F.sj)}.`); if(sj && F.f) put(sub.replace(/ × /g, " + "), "Side by side means times."); if(sj) put(sub.replace(/ \+ /g, " × "), `Look at the signs in ${mH(ff)}.`);
    const L0 = R.L0, tidy = L0 ? lE(L0).replace(/x/g, c) : "", same = tidy === sub.replace(/ × /g, "×").replace(/×/g, " × ");
    add("in", "Put the numbers in", "Each number goes in place of its letter.", { st:"F", ask:askD(`Put the numbers in ${mH(ff)}. Which is right?`, [[mH(sub, c), Yes(sj ? `${X} is by itself.` : `every number is in place of its own letter.`)]].concat(W.slice(0, 2).map(z => [mH(z[0], c), z[1]]))), stV:v => v === "a" ? fs({ sh:"val", ln:sub }) : fs({ sh:"val" }), fin:() => fs({ sh:"val", ln:sub }), w:[LINE(mH(sub, c), { gate:"in", tab:true })] });
    add("al", "Work it out, or solve it?", `Look for ${c}.`, { st:"F", ask:askD(`Is ${X} by itself?`, sj ? [["Yes, so just work it out", Yes(`everything on the other side is a number.`)], ["No, so solve an equation", `${X} is alone on the left already.`]] : [["No, so solve an equation", Yes(`${X} is in with other numbers. You have to undo what is done to it.`)], ["Yes, so just work it out", `Look at ${mH(sub, c)}. ${F.sj ? `${mH(F.sj)} would be by itself, but you know ${mH(F.sj)}.` : `${X} has other numbers with it.`}`]], { n:2 }), w:L0 && same ? [lnW(R, "al", c)].concat(klLine(L0, "al").map(z => { z.h = LT(z.h, c); return z; })) : [] });
    const ans = uV(F, c, V[c]), fin = fs({ sh:"ans", ln:`${c} = ${nT(V[c])}` });
    if(sj){ const rs = sub.split(" = ")[1], w = V[c]; const L = [[nw(plain0(vH(w))), Yes(`${nw(`${rs} = ${plain0(vH(w))}`)}.`)]], p2 = (x, z) => { if(x > 0 && !eq0(x, w) && simV(x)) L.push([nw(plain0(vH(nrm(x)))), z]); }; if(q.f === "perim"){ p2(V.l + V.w, "That is one length and one width. There are two of each."); p2(V.l * V.w, "That is the area."); } else if(F.cost){ const o = K[0]; p2((V.k + V.f) * V[o], `Multiply first: ${nw(`${nT(V.k)} × ${nT(V[o])}`)}.`); p2(V.k + V[o] + V.f, "That adds them all. The first two are multiplied."); } else if(q.f === "tri"){ p2(V.b * V.h, "That is the whole rectangle. A triangle is half of it."); p2(V.b + V.h, "That adds. They are multiplied."); } else { p2(nrm(V[K[0]] + V[K[1]]), "That adds. They are multiplied."); p2(w + 10, "Work it out again."); }
      add("wk", "Work it out", "Multiply before you add.", { st:"F", st0:fs({ sh:"val", ln:sub }), ask:askD(`What is ${nw(rs)}?`, L), stV:v => v === "a" ? fin : fs({ sh:"val", ln:sub }), fin:() => fin, w:[LINE(mH(`${c} = ${nT(w)}`, c), { gate:"wk", tab:true })] }); }
    else {
      const LL = L => fs({ sh:solved(L) ? "ans" : "val", ln:lE(L).replace(/x/g, c) });
      if(!same) add("ti", "Tidy it up", "Work out what you can.", { st:"F", dur:900, st0:LL(L0), say:`${["rect", "para", "dist"].includes(q.f) ? "Write the number first" : "Work out the numbers you know"}: ${LT(lH(L0), c)}.`, w:[lnW(R, "ti", c)].concat(klLine(L0, "ti").map(z => { z.h = LT(z.h, c); return z; })) }); 
      solveSteps(add, q, R, { sa:"F", c, st:LL });
    }
    const un = F.L[c][1], bads = { m:["m²", "That is a unit of area. This is a length."], cm:["cm²", "That is a unit of area. This is a length."], "m²":["m", "That is a unit of length. This is an area."], "cm²":["cm", "That is a unit of length. This is an area."], km:["km/h", "That is a speed. This is a distance."], "km/h":["km", "That is a distance. This is a speed."], h:["km", "That is a distance. This is a time."], "$":["people", "That is how many come. This is a cost."], people:["$", "That is a cost. This is how many come."], "°":["cm", "That is a length. This is an angle."] }[un], b2 = K.find(z => z !== c), wr = bads[0] === "$" ? money(V[c]) : `${vs(V[c])} ${bads[0]}`;
    add("ans", "Answer the question", "With its unit.", { st:"F", st0:fin, ask:askD(`${mH(`${c} = ${nT(V[c])}`, c)}. What is the answer?`, [[ans, Yes(`${X} is ${the(c)}.`)], [wr, bads[1]], [uV(F, b2, V[b2]), `That is ${the(b2)}. It was in the question.`]]), w:[LINE(`Answer: ${ans}`, { gate:"ans", ans:true })] });
    if(set.what && F.sj){ const o = sj ? K[0] : F.sj; add("oth", "The other way", "Which letter don’t you know?", { st:"F", st0:fs({ sh:"let" }), ask:askD(sj ? `What if you knew ${[F.sj].concat(K.slice(1)).map(z => mH(z)).join(" and ")}, and not ${mH(o)}?` : `What if you knew ${Object.keys(F.L).filter(z => z !== F.sj).map(z => mH(z)).join(" and ")}, and not ${mH(F.sj)}?`, sj ? [[`${cap(mH(o))} isn’t by itself, so solve an equation`, Yes("the formula is the same. It only depends on which letter you don’t know.")], [`Just work out the other side`, `The other side has ${mH(o)} in it, and you wouldn’t know it.`], ["You need another formula", "The same one works. You would solve it."]] : [[`${mH(F.sj)} is by itself, so just work it out`, Yes("the formula is the same. It only depends on which letter you don’t know.")], ["Solve an equation again", `${mH(F.sj)} is alone on the left. There is nothing to undo.`], ["You need another formula", "The same one works, and it is easier this way round."]]) }); }
    if(set.tem){ const who = ["Ben", "Priya", "Noah", "Zara"][hsh(sub) % 4]; if(!sj && F.cost){ const w = nrm((V.C + V.f) / V.k); add("bad", "A tempting move", "Which way does it undo?", { st:"F", ask:askD(`${who} adds ${nT(V.f)} to ${nT(V.C)}, and then divides by ${nT(V.k)}: ${nw(`${nT(V.C + V.f)} ÷ ${nT(V.k)}`)}. What went wrong?`, [[`The ${nT(V.f)} is already in the ${nT(V.C)}`, Yes("so it has to be taken away, not added again.")], [`You divide by ${nT(V.k)} first`, `Then everything has to be divided, the ${nT(V.f)} as well. The mistake is somewhere else.`], [`You should multiply by ${nT(V.k)}`, `${mH(`${nT(V.k)}${c}`)} is times ${nT(V.k)}, so dividing does undo it.`]]) }); } }
  }

  /* ---------------- 4: does it fit? ---------------- */
  /* boxes of k along the top, the amount along the bottom */
  function capP(q, m, o){
    o = o || {}; const n = q.n, dn = q.kind === "down", k = n.k, D = FT4[q.kind][q.i], u = dn ? money : z => vs(z), tot = n.n, T = [], B = [], mx = Math.floor((tot - (n.p || 0)) / k) + 1, full = Math.max(tot, (n.p || 0) + k * mx); if(dn) T.push({ t:"n", n:n.p, v:n.p, lab:u(n.p), c:"b", g:"p" }); for(let i = 0; i < m; i++) T.push({ t:"n", n:k, v:k, lab:u(k), c:"x", g:"k" + i });
    const L1 = (n.p || 0) + k * m, r = nrm(tot - L1); if(o.part && r > 0) T.push({ t:"q", n:r, v:r, lab:u(r), c:o.part === "ok" ? "x" : "r", g:"r" }); else if(dn && r > 0) T.push({ t:"o", v:r, lab:u(r), c:"o", g:"r" }); B.push({ t:"n", n:tot, v:tot, lab:u(tot), c:"c", g:"c" }); if(!dn && !o.part && r < 0) B.push({ t:"o", v:-r, lab:u(-r), c:"o", g:"e" });
    return { m:"bar", T:nmP(T, "T"), B:nmP(B, "B"), v:k, full, len:full, rt:o.rt || (dn ? `${dn && q.i === 0 ? "The pen and the notebooks" : "Going in, and the rides"}` : (D.caps || ["", ""])[0]), rb:o.rb || (dn ? "The money" : D.caps[1]) };
  }
  const rowP = (T, B, u, rt, rb) => { const f = (R, c) => R.map((v, i) => ({ t:"n", n:v[0], v:v[0], lab:u(v[0]), c:v[1] || c, g:i })), s = R => R.reduce((a, z) => a + z[0], 0); return { m:"bar", T:nmP(f(T, "x"), "T"), B:nmP(f(B, "c"), "B"), v:1, full:Math.max(s(T), s(B)), len:s(T), rt, rb }; };
  const COULD = { half:[["The number of hours a walk takes", 1], ["The length of a ribbon, in metres", 1], ["The mass of a dog, in kilograms", 1], ["The number of people in a family", 0], ["The number of goals in a match", 0], ["The number of buses in a car park", 0], ["The number of eggs in a nest", 0]], neg:[["The temperature at night, in °C", 1], ["The number of metres above sea level", 1], ["The length of a table, in metres", 0], ["The number of people on a bus", 0], ["The age of a tree, in years", 0]] };
  const reasC = { "The number of hours a walk takes":"time can be a part of an hour.", "The length of a ribbon, in metres":"a length can be a part of a metre.", "The mass of a dog, in kilograms":"a mass can be a part of a kilogram.", "The number of people in a family":"People are counted in whole numbers.", "The number of goals in a match":"Goals are counted in whole numbers.", "The number of buses in a car park":"Buses are counted in whole numbers.", "The number of eggs in a nest":"Eggs are counted in whole numbers.", "The temperature at night, in °C":"it can be colder than 0 °C.", "The number of metres above sea level":"a place can be below sea level.", "The length of a table, in metres":"A length is never less than 0.", "The number of people on a bus":"You can’t have fewer than 0 people.", "The age of a tree, in years":"An age is never less than 0." };
  const pd = (n, w, ws) => `${vs(n)} ${n === 1 ? w : ws || w + "s"}`;
  function steps4(add, q, R, set){
    if(q.kind === "wrong"){ stepsW(add, q, R, set); return; }
    const { D, v, L0 } = R, n = q.n, kd = q.kind, V = plain0(vH(v)), who = ["Zara", "Leo", "Isla", "Sam"][hsh(JSON.stringify(n)) % 4], tx = { m:"tx", eq:lE(L0), eq2:`x = ${nT(v)}` }, m = Math.floor(v), un = x => D.un === "$" ? money(x) : D.un === "°C" ? `${nB(x)} °C` : D.un === "floor" ? `floor ${nB(x)}` : `${nB(x)} ${D.un}`, sv = [[L0]]; R.P.forEach(p => { sv[sv.length - 1][1] = p.m; sv.push([p.L2]); });
    add("w", "Solved already", "Every step of the working is right.", { st:"D", dur:800, st0:tx, say:`${who} lets ${X1} be ${D.x}, writes ${lH(L0)}, and solves it: ${eqH("x", nT(v))}.`, w:[SENT(`Let ${X1} be ${D.x}.`), LINE(lnRows(sv), { tab:true })] });
    const [l0, r0] = lT(L0), sum = exH0(l0.includes("x") ? l0 : r0, { x:v });
    add("t", "Check it in the equation", "Put the number in place of x.", { st:"D", ask:askD(`Is ${eqH("x", nT(v))} right for the equation?`, [["Yes", Yes(`${nw(`${sum} = ${plain0(vH(vS(L0.l.a ? L0.l : L0.r, v)))}`)}.`)], [v < 0 ? "No, x can’t be negative" : "No, x has to be a whole number", `Put it in: ${nw(`${sum} = ${plain0(vH(vS(L0.l.a ? L0.l : L0.r, v)))}`)}. The equation is happy with it.`], ["You can’t tell", `You can: put ${V} in place of x.`]]), w:[LINE(`<span class="chkB">${lH(L0, { x:v })} <span class="tk">✓</span></span>`, { gate:"t" })] });
    let O, pic = null, st0 = tx;
    if(kd === "up"){ O = [[pd(m + 1, D.w, D.ws), Yes(D.many(n, m + 1))], [`${V} ${D.ws}`, `There is no such thing as ${nT(nrm(v - m))} of a ${D.w}. It is there or it isn’t.`], [pd(m, D.w, D.ws), cap(D.few(n, m))]]; pic = z => z === "a" ? capP(q, m + 1) : z === "b" ? capP(q, m, { part:"no" }) : capP(q, m); }
    else if(kd === "down"){ O = [[pd(m, D.w), Yes(low1(D.few(n, m)))], [`${V} ${D.ws}`, `There is no such thing as ${nT(nrm(v - m))} of a ${D.w}.`], [pd(m + 1, D.w), cap(D.many(n, m + 1))]]; pic = z => z === "a" ? capP(q, m) : z === "b" ? capP(q, m, { part:"no" }) : capP(q, m + 1); }
    else if(kd === "part"){ const hi = m + 1; O = [[un(v), Yes(low1(D.good(v)).replace(/^\$/, "$"))], [un(hi), D.r], [un(m), D.r]]; pic = () => q.i === 0 ? capP(q, m, { part:"ok" }) : BR(L0, { u:D.un === "$" ? money : z => vs(z), rt:D.caps[0], rb:D.caps[1] }) || tx; }
    else if(kd === "below"){ O = [[D.un === "floor" ? `Floor ${nB(v)}` : un(v), Yes(low1(D.good(v)).replace(/^he /, "he "))], [D.un === "floor" ? `Floor ${nT(-v)}` : un(-v), `Put ${nT(-v)} in: ${nw(`${nT(-v)} + ${n.b} = ${nT(n.b - v)}`)}, not ${n.c}.`], ["That can’t happen", D.i === 0 ? "" : `It can. ${D.good(v)}`]]; pic = z => ({ m:"nl", a:z === "b" ? -v : v, b:n.b, c:n.c, u:D.un }); }
    else if(kd === "short"){ O = [["That can’t happen", Yes(low1(D.why(n)))], [un(-v), `Put ${nT(-v)} in: ${nw(`${exH0(l0, { x:-v })} = ${nT(vS(L0.l, -v))}`)}, not ${n.c}.`], [un(v), `${q.i === 0 ? "A width is never less than 0." : "There are never fewer than 0 people."}`]]; pic = () => D.a === 2 ? rowP([[n.b / 2], [n.b / 2]], [[n.c]], z => vs(z), "Two lengths", "The whole perimeter") : rowP([[n.b]], [[n.c]], z => vs(z), "The people who got on", "Everyone on the bus"); }
    else { O = [["The numbers in the story can’t all be right", Yes(low1(D.why(n, m)))], [pd(m + 1, D.one), `Then there would be ${n.k * (m + 1) + n.b} altogether, not ${n.n}.`], [pd(m, D.one), `Then there would be ${n.k * m + n.b} altogether, not ${n.n}.`]]; pic = z => { const w = z === "c" ? m : m + 1; return rowP(Array.from({ length:n.k }, () => [w]).concat([[n.b, "b"]]), [[n.n]], y => vs(y), `If x is ${w}`, "What the story says"); }; }
    add("f", "Does it fit the story?", "The equation can’t see the story. You can.", { st:"D", st0, ask:askD(D.q, O), stV:pic, fin:() => pic("a"), w:[kd === "odd" || kd === "short" ? SENT(`Answer: ${low1(O[0][0])}.`, { gate:"f" }) : LINE(`Answer: ${plain0(O[0][0])}`, { gate:"f", ans:true })] });
    if(kd === "up" || kd === "down"){ const up = kd === "up", dg = nrm(v - m) >= .5; add("r", "Up or down?", "It isn’t the digits that decide.", { st:"D", ask:askD(`Why is ${V} rounded ${up ? "up" : "down"} here?`, [[up ? "Everyone and everything has to fit" : "You can’t spend more than you have", Yes(up ? `even a little bit more needs one more ${D.w}.` : `even a little bit short is too short for one more ${D.w}.`)], [up ? dg ? `Because ${V} is ${nT(nrm(v - m)) === "0.5" ? "halfway" : "more than halfway"}, and that rounds up` : `Because ${V} is nearly ${m + 1}` : dg ? `Because ${V} is nearly ${m}` : `Because ${V} is less than halfway, and that rounds down`, up ? `${nT(m + .1)} would be rounded up as well. It is the story that decides.` : `${nT(m + .9)} would be rounded down as well. It is the story that decides.`], [up ? "You always round up" : "You always round down", `It depends on the story. ${up ? "With money to spend, you round down." : "With seats for everyone, you round up."}`]]) }); }
    if(kd === "odd") add("r", "Why not round it?", "What does the story say exactly?", { st:"D", ask:askD(`A bus can have empty seats, so ${nw("4.5 buses")} becomes 5. Why can’t you do that here?`, [[`The total has to be exactly ${n.n}`, Yes("no whole number makes that total, so the story has a mistake in it.")], (z => [`You can: ${V} rounds to ${z}`, `Then there would be ${n.k * z + n.b} altogether, not ${n.n}.`])(nrm(v - m) >= .5 ? m + 1 : m), ["Rounding is never allowed", "It is fine when the story leaves some room, as empty seats do."]]) });
    if(kd === "short") add("r", "What is it telling you?", "The working is right.", { st:"D", ask:askD(`The equation was solved properly. What does ${eqH("x", nT(v))} tell you?`, [["A number in the story is wrong", Yes("the working is right, so look at what went into it.")], ["The working is wrong", "It was checked: both sides are the same."], [`Leave out the minus: it is ${nT(-v)}`, `Put ${nT(-v)} back and it doesn’t work.`]]) });
    if(set.what && kd !== "odd"){ const neg = v < 0, P = shufBy(q, COULD[neg ? "neg" : "half"], "cd"), y = P.filter(z => z[1])[0], N = P.filter(z => !z[1]).slice(0, 2); add("cd", neg ? "When can it be negative?" : "When can it be a part?", "Think about what is counted, and what is measured.", { st:"D", ask:askD(`Which of these could really be ${V}?`.replace(V, neg ? V : v < 1 ? "0.5" : V), [[y[0], Yes(reasC[y[0]])]].concat(N.map(z => [z[0], reasC[z[0]]]))) }); }
    if(set.tem) add("bad", "Checked twice?", "What does each check find?", { st:"D", ask:askD(`${who} says: “I put ${V} back in the equation, and it works. So the answer is ${V}.” What is missing?`, [["Look at the story as well", Yes("the equation only checks the working. The story checks what the answer means.")], ["Solve it again", "The working is right. That isn’t the problem."], ["Nothing. It works", `It works in the equation. ${kd === "part" || kd === "below" ? "Here it fits the story too, but you have to look." : "It doesn’t fit the story."}`]]) });
  }
  /* the working is right, the check is right, and the equation is from another story */
  function stepsW(add, q, R, set){
    const { A, B } = R, who = ["Zara", "Leo", "Isla", "Sam"][hsh(A.s) % 4], v = A.v, V = plain0(vH(v)), b = nrm(B.v), t0 = { m:"tx", eq:A.s, eq2:`x = ${nT(v)}` }, sv = [[A.L]]; pathB(A.L).forEach(p => { sv[sv.length - 1][1] = p.m; sv.push([p.L2]); });
    const e = EQF[B.k](q.n).split(" = ")[0], got = nrm(vS(B.L.l, v)), vs2 = nw(`${exH0(e, { x:v })} = ${plain0(vH(got))}`), full = barSt(B, { eq:B.s });
    add("w", "Solved already", "Every step of the working is right.", { st:"B", dur:800, st0:t0, say:`${who} lets ${X1} be ${B.xw}, and writes ${lH(A.L)}. The answer is ${eqH("x", nT(v))}, and it works when you put it back: ${lH(A.L, { x:v })}.`, w:[SENT(`Let ${X1} be ${B.xw}.`), LINE(lnRows(sv), { tab:true }), LINE(`<span class="chkB">${lH(A.L, { x:v })} <span class="tk">✓</span></span>`)] });
    add("t", "Is it right?", "Read the story again.", { st:"B", ask:askD(`${who} checked it, and both sides are the same. Is ${who} right?`, [[`No. The check only shows that the solving is right`, Yes("the equation could still be the wrong one. Check it in the story.")], ["Yes. It works when you put it back", `It works in ${lH(A.L)}. But is that what the story says?`], ["No. The solving is wrong", "Every line of the working is right. The mistake was made before it."]]) });
    add("s", "Check it in the story", "Do what the story does.", { st:"B", st0:t0, ask:askD(`Do what the story says, with ${V}. What do you get?`, [[plain0(vH(got)), Yes(`${vs2}. The story says ${vs(B.n.c)}.`)], [vs(B.n.c), `That is what ${lH(A.L)} gives. Follow the story, one sentence at a time.`], [plain0(vH(nrm(got + (B.n.b || 1)))), "Follow the story, one sentence at a time."]]) });
    eqStep(add, "eq", B, q, "B", [LINE(`<div class="lnT"><b class="stN b">✓</b>${lH(B.L)}</div>`, { gate:"eq", tab:true })].concat(klLine(B.L, "eq")));
    add("ans", "The right answer", "Checked in the story, not only in the equation.", { st:"Bl", dur:1000, st0:Object.assign({}, full, { nx:`~x~ = ${B.u(b)}` }), say:`${lH(B.L)} gives ${eqH("x", nT(b))}. ${chkW(B)}`, w:[LINE(`Answer: ${B.un(b)}`, { ans:true })] });
    if(set.what) add("two", "Two checks", "Each one finds a different mistake.", { st:"B", ask:askD("What does each check find?", [["The equation checks the solving. The story checks the equation", Yes("so do both, and do the story one last.")], ["They are the same check", `${who}’s answer passed one and failed the other.`], ["The equation check is enough", `It was enough to miss this mistake.`]]) });
    if(set.tem) temptS(add, q, B, "B");
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z, cardSt = () => { const q = S.q, R = S.R; return q.tab === 1 ? revQ(q) ? { m:"tx", eq:R.A.s } : blank(R.A) : q.tab === 2 ? blank(R.Z) : q.tab === 3 ? { m:"fig", f:q.f, V:q.V, c:q.unk, sh:"let", ln:"" } : q.kind === "wrong" ? { m:"tx", eq:R.A.s, eq2:`x = ${nT(R.A.v)}` } : { m:"tx", eq:lE(R.L0), eq2:`x = ${nT(R.v)}` }; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { bar:barX, two:twoS, tx:textS, fig:figS, bld:bldS, nl:nlineS };
  function drawS(sp, b, A, B, t, o){
    if(A.m !== B.m){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, Object.assign({}, o, { o:t < 1 ? seg(t, .35, .9) : 1 })); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function twoS(sp, b, A, B, t, o){ const h = b.h / 2, op = (o && o.o) == null ? 1 : o.o, u = G.u; [["A", 0], ["B", 1]].forEach(([k, j]) => { const c = { x:b.x + u * 2.2, y:b.y + j * h, w:b.w - u * 2.4, h:h - u * .2 }; sp.push(txS("tw" + k, b.x + u * 1.1, c.y + h * .42, k, { fs:u * 1.5, c:j ? "#0f766e" : "#b45309", fix:true, own:true, o:op })); if(A[k].m === "bar"){ const M = Object.assign({}, B[k], B.sol ? { nx:`~x~ = ${j ? S.R.B.u(S.R.B.v) : S.R.A.u(S.R.A.v)}` } : {}); barX(sp, c, A.sol ? M : A[k], M, t, { o:op, key:"tw" + k, tight:true }); } else textS(sp, c, A[k], B[k], t, { o:op, key:"tw" + k }); }); }
  function eqW(E, unk){ const s = E.split(" = "); return exK(s[0]).concat([["t", " = "]], exK(s[1])); }
  function textS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, ky = (o && o.key || "") + "tx", one = (M, q, k) => { const L = [M.eq, M.eq2].filter(Boolean); if(!L.length || q < .01) return; const Ks = L.map(e => eqW(e)), fs = Math.min(u * 3, b.h * .2, ...Ks.map(K => (b.w - u * 2) / Math.max(1, rowW(K, 1)))), H = fs * 2.3, y0 = b.y + b.h * .46 - (L.length - 1) * H / 2; Ks.forEach((K, i) => rowE(sp, ky + k + i, b.x + b.w / 2, y0 + i * H, K, fs, { o:op * q, c:i ? COL.times : COL.ink })); }, sg = M => (M.eq || "") + "/" + (M.eq2 || "");
    if(t >= 1 || sg(A) === sg(B)) one(B, 1, ""); else { one(A, 1 - seg(t, 0, .4), "a"); one(B, seg(t, .4, 1), "b"); }
  }
  /* below zero: a step up from where it started */
  function nlineS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, M = B, lo = Math.min(M.a, 0, M.c) - 1, hi = Math.max(M.a + M.b, M.c, 0) + 1, F = nlF(b.x + u * 1.4, b.x + b.w - u * 1.4, b.y + b.h * .56, lo, hi), px = F.X(1) - F.X(0), st = [1, 2, 5, 10, 20].find(s => s * px > u * 1.9) || 50, big = []; for(let i = Math.ceil(lo / st) * st; i <= hi; i += st) big.push(i); const sg = z => [z.a, z.b, z.c].join(), q = sg(A) === sg(B) ? 1 : t;
    nlS(sp, "nz", F, { big, small:st > 1 ? st > 9 ? st / 5 : 1 : 0, o:op }); const xa = F.X(M.a), xb = F.X(M.a + M.b), xe = lerp(xa, xb, q), h = Math.min(u * 3.2, b.h * .26), y = F.y - u * .8, lab = M.u === "$" ? `+ ${money(M.b)}` : `+ ${M.b}`, ok = M.a + M.b === M.c;
    sp.push(rawS("nzz", `<path d="M${f1(F.X(0))} ${f1(F.y - u * .7)}v${f1(u * 1.4)}" stroke="${COL.line}" stroke-width="4"/>`, { z:1, o:op })); sp.push(rawS("nza", `<path d="M${f1(xa)} ${f1(y)}C${f1(xa)} ${f1(y - h)} ${f1(xe)} ${f1(y - h)} ${f1(xe)} ${f1(y)}" fill="none" stroke="${COL.start}" stroke-width="3.2"/>${q > .9 ? `<path d="M${f1(xb - u * .5)} ${f1(y - u * .75)}L${f1(xb)} ${f1(y)}L${f1(xb + u * .5)} ${f1(y - u * .75)}" fill="none" stroke="${COL.start}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>` : ""}<circle cx="${f1(xa)}" cy="${f1(F.y)}" r="${f1(u * .5)}" fill="#7c3aed" stroke="#fff" stroke-width="2"/><circle cx="${f1(F.X(M.c))}" cy="${f1(F.y)}" r="${f1(u * .5)}" fill="#64748b" stroke="#fff" stroke-width="2"/>`, { z:3, o:op }));
    sp.push(txS("nzb", (xa + xb) / 2, y - h * .75 - u * .55, lab, { fs:u * 1.25, c:COL.start, fix:true, own:true, o:op * seg(q, .4, 1) })); const w = M.u === "$" ? money : M.u === "°C" ? z => `${nB(z)} °C` : z => nB(z); sp.push(txS("nzx", clamp(xa, b.x + u * 4, b.x + b.w - u * 4), F.y + u * 3.2, `~x~ = ${w(M.a)}`, { fs:u * 1.2, c:COL.times, fix:true, own:true, o:op })); sp.push(txS("nzc", F.X(M.c), F.y + u * (Math.abs(F.X(M.c) - xa) < u * 8 ? 4.7 : 3.2), `now ${w(M.c)}`, { cls:"ui", fs:u * .95, c:ok ? COL.muted : COL.red, fix:true, own:true, o:op }));
  }
  /* a formula's picture, with its letters, then its numbers. Under it, the line of the working */
  function figS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, u = G.u, lnH = Math.min(u * 4.2, b.h * .3), M = B, F = FO[M.f], V = M.V, bx = { x:b.x, y:b.y, w:b.w, h:b.h - lnH }, one = (e, q, k) => { if(!e || q < .01) return; const f = e.replace(/ - /g, ` ${MINUS} `), s = mB(f, M.sh === "let" || M.sh === "none" ? "" : M.c), fs = Math.min(u * 2.3, (b.w - u) / Math.max(1, txW(s, 1))); if(/\//.test(f)) rowE(sp, "fl" + k, b.x + b.w / 2, b.y + b.h - lnH * .32, eqW(e), fs, { o:op * q }); else sp.push(txS("fl" + k, b.x + b.w / 2, b.y + b.h - lnH * .32, s, { fs, c:M.sh === "ans" ? COL.ans : COL.ink, fix:true, own:true, o:op * q })); };
    if((A.ln || "") === (B.ln || "")) one(B.ln, 1, ""); else { one(A.ln, 1 - seg(t, 0, .4), "a"); one(B.ln, seg(t, .4, 1), "b"); }
    const T = (z, sh) => { const un = z === M.c; return sh === "none" ? "" : sh === "let" ? `~${z}~` : un && sh === "val" ? `~${z}~` : uV(F, z, V[z]); }, cl = (z, sh) => sh === "ans" && z === M.c ? COL.ans : z === M.c && sh !== "let" ? COL.times : COL.ink;
    const lab = (k, z, x, y, a, f) => { const ta = T(z, A.sh), tb = T(z, B.sh), put = (s, q, kk, sh) => { if(s && q > .01) sp.push(txS("fg" + k + kk, x, y, s, { fs:u * (f || 1.25), c:cl(z, sh), a:a || "middle", fix:true, own:true, o:op * q, z:3 })); }; if(ta === tb) put(tb, 1, "", B.sh); else { put(ta, 1 - seg(t, 0, .4), "a", A.sh); put(tb, seg(t, .4, 1), "b", B.sh); } };
    const P = (k, pts, st) => sp.push(rawS("fs" + k, `<path d="M${pts.map(p => p.map(f1).join(" ")).join("L")}${st.open ? "" : "Z"}" fill="${st.f || "none"}" stroke="${st.c || COL.line}" stroke-width="${st.w || 2.6}" stroke-linejoin="round"${st.d ? ` stroke-dasharray="${st.d}"` : ""}/>`, { z:st.z || 1, o:op })), pd = u * 2.6;
    const fit = (w, h) => { const W = bx.w - pd * 3.6, H = bx.h - pd * 2.1; let r = w / h; r = clamp(r, .45, 3.4); let ww = Math.min(W, H * r, u * 25), hh = ww / r; return [ww, hh, bx.x + (bx.w - ww) / 2, bx.y + (bx.h - hh) / 2 - u * .1]; };
    if(M.f === "perim" || M.f === "rect"){ const [w, h, x, y] = fit(V.l, V.w), pr = M.f === "perim"; P("r", [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { f:pr ? "#fff" : "#e0f2fe", c:pr ? "#0d9488" : COL.line, w:pr ? 5 : 2.6 }); lab("l", "l", x + w / 2, y + h + u * 1.6); lab("w", "w", x + w + u * .8, y + h / 2 + u * .4, "start"); lab("P", pr ? "P" : "A", x + w / 2, pr ? y - u * .75 : y + h / 2 + u * .45); if(pr && B.sh !== "none") capS(sp, "fgp", x + w / 2, y + h / 2 + u * .3, "all the way round", { fs:Math.min(u * .9, w / 9), c:"#0f766e", o:w > u * 9.5 ? op : 0 }); return; }
    if(M.f === "tri" || M.f === "para"){ const tr = M.f === "tri", [w, h, x, y] = fit(V.b * (tr ? 1 : 1.25), V.h), bw = tr ? w : w * .8, sk = w - bw, ax = tr ? x + w * .36 : x + sk; if(tr){ P("r", [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { c:COL.faint, d:"5 5", w:1.8 }); P("t", [[x, y + h], [x + w, y + h], [ax, y]], { f:"#e0f2fe" }); } else P("t", [[x, y + h], [x + bw, y + h], [x + w, y], [x + sk, y]], { f:"#e0f2fe" }); P("h", [[ax, y], [ax, y + h]], { open:true, d:"5 4", c:COL.times, w:2 }); P("q", [[ax, y + h - u * .8], [ax + u * .8, y + h - u * .8], [ax + u * .8, y + h]], { open:true, c:COL.times, w:1.8 }); lab("b", "b", x + bw / 2, y + h + u * 1.6); const nar = tr && w * .36 < u * 4.6; lab("h", "h", nar ? x - u * .6 : ax + (tr ? -u * .5 : u * .5), y + h * (nar ? .5 : tr ? .62 : .3) + u * .4, tr ? "end" : "start"); if(nar) lab("A", "A", x + w + u * .6, y + h * .5 + u * .4, "start"); else lab("A", "A", tr ? ax + w * .19 : x + w * .55, y + h * .74); return; }
    if(M.f === "angs" || M.f === "iso"){ const is = M.f === "iso", a = V.a * Math.PI / 180, bb = (is ? V.a : V.b) * Math.PI / 180, W0 = 1, xc = W0 * Math.tan(bb) / (Math.tan(a) + Math.tan(bb)), H0 = Math.abs(xc * Math.tan(a)) , xcc = H0 / Math.tan(a), x0 = Math.min(0, xcc), x1 = Math.max(1, xcc), sc = Math.min((bx.w - pd * 2.4) / (x1 - x0), (bx.h - pd * 1.5) / H0, u * 26), ox = bx.x + (bx.w - (x1 - x0) * sc) / 2 - x0 * sc, oy = bx.y + (bx.h + H0 * sc) / 2 - u * .3, A1 = [ox, oy], B1 = [ox + sc, oy], C1 = [ox + xcc * sc, oy - H0 * sc]; P("t", [A1, B1, C1], { f:"#fefce8" });
      const cen = [(A1[0] + B1[0] + C1[0]) / 3, (A1[1] + B1[1] + C1[1]) / 3], put = (k, z, p, o1, o2) => { const d1 = Math.atan2(o1[1] - p[1], o1[0] - p[0]), d2 = Math.atan2(o2[1] - p[1], o2[0] - p[0]); let df = d2 - d1; while(df > Math.PI) df -= 2 * Math.PI; while(df < -Math.PI) df += 2 * Math.PI; const m = d1 + df / 2, r = u * 1.5; sp.push(rawS("fa" + k, `<path d="M${f1(p[0] + r * Math.cos(d1))} ${f1(p[1] + r * Math.sin(d1))}A${f1(r)} ${f1(r)} 0 0 ${df > 0 ? 1 : 0} ${f1(p[0] + r * Math.cos(d2))} ${f1(p[1] + r * Math.sin(d2))}" fill="none" stroke="${COL.step}" stroke-width="2.4"/>`, { z:2, o:op })); const out = Math.abs(df) < .75 || p !== C1 && sc < u * 7, R1 = out ? -u * 1.5 : u * 2.9; lab(k, z, p[0] + R1 * Math.cos(m), p[1] + R1 * Math.sin(m) + u * .42, "middle", 1.15); };
      put("a", "a", A1, B1, C1); put(is ? "a2" : "b", is ? "a" : "b", B1, A1, C1); put(is ? "b" : "c", is ? "b" : "c", C1, A1, B1); if(is) [[A1, C1], [B1, C1]].forEach(([p, r], i) => { const mx = (p[0] + r[0]) / 2, my = (p[1] + r[1]) / 2, dx = r[0] - p[0], dy = r[1] - p[1], L = Math.hypot(dx, dy) || 1; P("k" + i, [[mx - dy / L * u * .5, my + dx / L * u * .5], [mx + dy / L * u * .5, my - dx / L * u * .5]], { open:true, w:2.4 }); }); return; }
    if(M.f === "dist"){ const x0 = bx.x + pd, x1 = bx.x + bx.w - pd, y = bx.y + bx.h * .52, cx = x0 + u * 1.6; sp.push(rawS("fr", `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(x1 - x0)}" height="${f1(u * .9)}" rx="4" fill="#475569"/><path d="M${f1(x0 + 8)} ${f1(y + u * .45)}H${f1(x1 - 8)}" stroke="#fde68a" stroke-width="2" stroke-dasharray="10 9"/><g transform="translate(${f1(cx)},${f1(y)}) scale(${f1(u / 10)})"><path d="M-16 -2v-7c0-2 1-3 3-3h4l5-6h10l6 6h3c2 0 3 1 3 3v7z" fill="#2563eb"/><circle cx="-8" cy="-2" r="4" fill="#0f172a"/><circle cx="10" cy="-2" r="4" fill="#0f172a"/></g>`, { z:1, o:op })); lab("s", "s", cx + u * 2.4, y - u * 1.6, "start"); lab("t", "t", (x0 + x1) / 2 + u * 4, y - u * 1.6, "middle"); P("d", [[x0, y + u * 1.8], [x0, y + u * 2.6], [x1, y + u * 2.6], [x1, y + u * 1.8]], { open:true, c:COL.soft, w:2 }); lab("d", "d", (x0 + x1) / 2, y + u * 4.2); if(B.sh !== "none"){ capS(sp, "f1", cx + u * 2.4, y - u * 3.3, "speed", { a:"start", fs:u * .82, o:op }); capS(sp, "f2", (x0 + x1) / 2 + u * 4, y - u * 3.3, "time", { fs:u * .82, o:op }); } return; }
    const n0 = Object.keys(F.L).find(z => z !== "C"), kk = M.f === "party" ? "person" : M.f === "taxi" ? "km" : "hour", bar = sh => { const kv = V.k * V[n0], un = sh === "let" || sh === "none" || sh === "val" && M.c === n0; return { m:"bar", T:[{ t:"n", v:V.f, n:V.f, lab:money(V.f), c:"b", id:"Tf", g:0 }, { t:"q", v:kv, lab:un ? `${nT(V.k)}~${n0}~` : `${nT(V.k)} × ${nT(V[n0])}`, c:"x", id:"Tk", g:1 }], B:[{ t:"n", v:V.C, n:V.C, lab:sh === "let" || sh === "none" || sh === "val" && M.c === "C" ? "~C~" : money(V.C), c:"c", id:"Bc", g:0 }], full:V.C, len:V.C, v:1, rt:`${money(V.f)} ${M.f === "party" ? "for the hall" : "to start"}, then ${money(V.k)} for every ${kk}`, rb:"The cost, in dollars" }; };
    barX(sp, bx, bar(A.sh), bar(B.sh), t, { o:op });
  }

  /* ---------------- building the bar by hand: S.bd = { key, [step]: { id, T, B, at, msg } } ---------------- */
  const bdOf = id => { if(!S.bd || S.bd.key !== qKey) S.bd = { key:qKey }; return S.bd[id] || (S.bd[id] = { id, T:[], B:[], at:"T", msg:"" }); };   // one for each bar of the question
  const trayOf = Z => { const L = [{ t:"x", lab:"~x~", c:"x" }], nums = [...new Set(rowsL(Z.L, { u:Z.u }).T.concat(rowsL(Z.L, { u:Z.u }).B).filter(p => p.t === "n").map(p => p.n))].sort((a, b) => a - b); nums.forEach(n => L.push({ t:"n", n, lab:Z.u(n), c:n === Z.n.c && Z.k !== "same" ? "c" : "b" })); return L; };
  function bldGeo(b, Z, bd){
    const u = G.u, M = rowsL(Z.L, { u:Z.u }), len = M.len, x0v = len * (Z.v / len > .16 ? .11 : .2), wv = p => p.t === "x" ? x0v : p.n, sum = R => R.reduce((a, p) => a + wv(p), 0), full = Math.max(len * 1.16, sum(bd.T) * 1.02, sum(bd.B) * 1.02), H = Math.min(sbH(b), b.h * .17), pad = Math.min(u * .8, b.w * .03), w = Math.min(b.w - 2 * pad, u * 46), X0 = b.x + (b.w - w) / 2, s = w / full, yT = b.y + Math.max(u * 2.9, b.h * .1), yB = yT + H + u * .6, yQ = Math.min(b.y + b.h - H - u * 1.4, yB + H + u * 4.4), P = [];
    ["T", "B"].forEach(r => { let x = X0; bd[r].forEach((p, i) => { const ww = wv(p) * s; P.push(Object.assign({}, p, { r, i, X:x, Y:r === "T" ? yT : yB, w:ww, h:H })); x += ww; }); });
    const tr = trayOf(Z), tw = p => Math.max(wv(p) * s, H * .9, 38, txW(p.lab, H * .46) + u * .8), tot = tr.reduce((a, p) => a + Math.min(tw(p), w * .5) + u * .8, -u * .8), z = Math.min(1, w / tot); let x = X0 + Math.max(0, (w - tot * z) / 2); const Q = tr.map((p, i) => { const ww = Math.min(tw(p), w * .5) * z, o = Object.assign({}, p, { r:"Q", i, X:x, Y:yQ, w:ww, h:H, rw:wv(p) * s }); x += ww + u * .8 * z; return o; });
    return { X0, w, s, H, yT, yB, yQ, P, Q, wv };
  }
  const bldZ = id => ST[IDX[id]].bld;
  function bldS(sp, b, A, B, t, o){
    const op = (o && o.o) == null ? 1 : o.o, id = B.id, Z = bldZ(id), bd = bdOf(id), g = bldGeo(b, Z, bd), u = G.u, D = S.drag && S.drag.bl ? S.drag : null, live = isS(S.step, id) && S.votes[id] == null; if(live) G.bl = g;
    ["T", "B"].forEach(r => { const y = r === "T" ? g.yT : g.yB, on = live && (D ? D.zone === r : bd.at === r); sp.push(rawS("br" + r, `<rect x="${f1(g.X0 - 2)}" y="${f1(y - 2)}" width="${f1(g.w + 4)}" height="${f1(g.H + 4)}" rx="7" fill="${on ? "#f5f3ff" : "#f8fafc"}" stroke="${on ? "#7c3aed" : COL.soft}" stroke-width="${on ? 2.4 : 1.6}" stroke-dasharray="6 5"/>`, { z:0, o:op })); const sm = g.P.some(p => p.r === r && sbSm(p, g.H, p.w)) ? u * 1.05 : 0; capS(sp, "brc" + r, g.X0 + 1, r === "T" ? y - u * .7 - sm : y + g.H + u * 1.25 + sm, r === "T" ? "One way to say it" : "The other way to say it", { a:"start", fs:u * .92, o:op }); });
    g.P.forEach(p => { if(D && D.r === p.r && D.i === p.i) return; sbPc(sp, "bp" + p.r + p.i, p.X, p.Y, p.w, p.h, Object.assign({ id:p.r }, p), op, 0, true, true); });
    capS(sp, "bqc", g.X0 + 1, g.yQ - u * .6, "The boxes", { a:"start", fs:u * .92, o:op }); g.Q.forEach(p => sbPc(sp, "bq" + p.i, p.X, p.Y, p.w, p.h, Object.assign({ id:"Q" }, p), op, 0, true, true));
    if(D) sbPc(sp, "bd", D.at[0] - D.w / 2, D.at[1] - g.H / 2, D.w, g.H, Object.assign({ id:"Q" }, D.p), 1, 1, true, true);
  }
  const bdBar = (Z, bd) => { const M = rowsL(Z.L, { u:Z.u }), len = M.len, xv = len * (Z.v / len > .16 ? .11 : .2), mk = (R, r) => nmP(R.map((p, i) => ({ t:p.t, n:p.n, v:p.t === "x" ? xv : p.n, lab:p.lab, c:p.t === "x" ? "x" : p.c, g:i })), r); return { m:"bar", T:mk(bd.T, "T"), B:mk(bd.B, "B"), v:Z.v, full:len * 1.16, len, rt:Z.caps[0], rb:Z.caps[1] }; };
  /* is it the bar of the story? If not, one thing to look at again */
  function judge(Z, bd){
    const M = rowsL(Z.L, { u:Z.u }), sg = R => R.map(p => p.t === "x" ? "x" : nT(p.n)).sort().join(" "), t = sg(M.T), b = sg(M.B), T = sg(bd.T), B = sg(bd.B); if(T === t && B === b || T === b && B === t) return { ok:true };
    if(!bd.T.length || !bd.B.length) return { msg:"Both rows need something in them. Each one is a way to say the same amount." }; const cnt = R => R.filter(p => p.t === "x").length, nx = cnt(bd.T) + cnt(bd.B), need = cnt(M.T) + cnt(M.B), same = Z.k === "same";
    if(!nx) return { msg:`Where is ${X1}? You don’t know how long it is, but it needs a box.` }; if(!same && cnt(bd.T) && cnt(bd.B)) return { msg:`${X1} is in both rows. In this story, it belongs in one of them.` }; if(nx !== need || same && ![cnt(M.T) + "" + cnt(M.B), cnt(M.B) + "" + cnt(M.T)].includes(cnt(bd.T) + "" + cnt(bd.B))) return { msg:`Count the boxes of ${X1}. How many lots of it are in the story?` };
    const xr = cnt(bd.T) >= cnt(bd.B) ? "T" : "B", or = xr === "T" ? "B" : "T", mx = cnt(M.T) >= cnt(M.B) ? "T" : "B", ox = mx === "T" ? "B" : "T", c = (R, n) => R.filter(p => p.t === "n" && eq0(p.n, n)).length; for(const p of trayOf(Z).filter(z => z.t === "n").reverse()){ const w1 = c(M[mx], p.n), w2 = c(M[ox], p.n), h1 = c(bd[xr], p.n), h2 = c(bd[or], p.n); if(w1 === h1 && w2 === h2) continue; const lb = Z.u(p.n); if(h1 + h2 === 0) return { msg:`${lb} isn’t in the bar yet.` }; if(w1 + w2 !== h1 + h2) return { msg:`How many times is ${lb} there in the story?` }; return { msg:["sub", "less", "eless"].includes(Z.k) ? `${X1} is from before anything was taken away. The other row has what is left, and what was taken.` : `Look at ${lb}. Which row does it go with?` }; } return { msg:"Read the story again, one sentence at a time." };
  }
  function bldAsk(id, Z){
    const A = { ms:1500, keep:true, ok:"done", opts:[["done", "Do it for me"]], why:{ done:`${Yes(barWhy(Z))} The boxes of ${X1} are as long as they have to be, so that the rows match.` } };
    Object.defineProperty(A, "q", { get(){ const bd = S.votes[id] == null ? bdOf(id) : { msg:"", T:[], B:[] }; return S.votes[id] != null ? "The bar for this story" : `Drag the boxes to make the two rows.${bd.msg ? `<div class="bMsg">${bd.msg}</div>` : `<div class="bTip">Or tap a row, then tap the boxes. Tap a box in a row to take it out.</div>`}<div class="ovBtns bBtn">${chip("bchk", 1, "Check it", " go", !bd.T.length && !bd.B.length)}${chip("bclr", 1, "Clear", "", !bd.T.length && !bd.B.length)}</div>`; }, set(){}, enumerable:true }); return A;
  }
  const bdLive = () => { const s = ST[S.step]; return s && s.bld && S.votes[s.id] == null && atRest() ? s : null; };
  const inR = (p, r, z) => p[0] > r.X - (z || 3) && p[0] < r.X + r.w + (z || 3) && p[1] > r.Y - (z || 3) && p[1] < r.Y + r.h + (z || 3), pcB = p => { const g = G.bl; if(!g) return null; return g.P.find(z => inR(p, z)) || g.Q.find(z => inR(p, z, 6)) || null; }, rowAt = p => { const g = G.bl; if(!g) return ""; return p[0] > g.X0 - 30 && p[0] < g.X0 + g.w + 30 ? p[1] > g.yT - G.u * 1.6 && p[1] < g.yT + g.H + G.u * .3 ? "T" : p[1] >= g.yT + g.H + G.u * .3 && p[1] < g.yB + g.H + G.u * 1.6 ? "B" : "" : ""; };
  function touchB(){ const s = ST[S.step]; if(s && s.bld){ bdOf(s.id).msg = ""; topSig = ""; } REST.clear(); }
  function handDown(p){
    if(isS(S.step, "live") && S.set.tab === 9) return false; const s = bdLive(); if(!s || S.run) return false; const bd = bdOf(s.id), z = pcB(p); if(!z){ const r = rowAt(p); if(!r) return false; bd.at = r; REST.clear(); draw(); return false; }
    S.drag = { bl:true, r:z.r, i:z.i, p:{ t:z.t, n:z.n, lab:z.lab, c:z.c }, w:z.r === "Q" ? Math.max(z.rw, 14) : z.w, off:[z.X + z.w / 2 - p[0], z.Y + z.h / 2 - p[1]], at:[z.X + z.w / 2, z.Y + z.h / 2], p0:p, mv:0, zone:"" }; REST.clear(); return true;
  }
  function handMove(p){ const D = S.drag; if(!D || !D.bl) return; D.mv = Math.max(D.mv, dist(p, D.p0)); D.at = [clamp(p[0] + D.off[0], 8, G.W - 8), clamp(p[1] + D.off[1], 8, G.H - 8)]; D.zone = rowAt(D.at); REST.clear(); }
  function handUp(){
    const D = S.drag; if(!D || !D.bl) return; S.drag = null; const s = ST[S.step]; if(!s || !s.bld) return; const bd = bdOf(s.id), tap = D.mv < 7, to = tap ? D.r === "Q" ? bd.at : "" : D.zone; touchB(); if(D.r !== "Q" && (to !== D.r || tap)) bd[D.r].splice(D.i, 1); else if(D.r !== "Q"){ const q = bd[D.r].splice(D.i, 1)[0], g = G.bl; let x = g.X0, j = 0; for(; j < bd[D.r].length; j++){ const w = g.wv(bd[D.r][j]) * g.s; if(D.at[0] < x + w / 2) break; x += w; } bd[D.r].splice(j, 0, q); }
    if(to && (D.r === "Q" || to !== D.r)){ if(bd[to].length < 9){ bd[to].push(D.p); bd.at = to; } else bd.msg = "That row is full."; } draw();
  }
  function handOver(p){ const s = bdLive(); return s && !S.run ? pcB(p) ? "grab" : rowAt(p) ? "pointer" : "" : ""; }

  /* ---------------- each step's picture ---------------- */
  function sceneRaw(k){
    const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(210, innerHeight - 40));   // a phone held sideways: the picture fits on the screen
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- the question card ---------------- */
  const SVW = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  function cardParts(){
    const q = S.q, R = S.R, big = h => `<div class="prb">${h}</div>`, vers = stories(q, R), h0 = vers[0][1]; let slot, note, t;
    if(q.tab === 1){ const Bq = vers.find(z => z[0] === "B")[1]; t = R.A.nm; slot = revQ(q) ? big(vers.find(z => z[0] === "Ag")[1]) + big(`<b class="stN a">Story A</b>${lH(R.A.L)}`) : big(h0) + big(Bq); note = revQ(q) ? "Which sentence is missing?" : "The numbers are the same. Is the equation?"; }
    else if(q.tab === 2){ t = q.s ? "Your own story" : R.Z.nm; slot = big(h0); note = q.s ? lH(R.Z.L) : "What is the number you don’t know?"; } else if(q.tab === 3){ t = R.F.nm; slot = big(h0); note = q.l === "spicy" && !q.own ? "Which formula? Then, do you work it out, or solve it?" : `${mH(fxt(R.F, R.V))}<br>Do you work it out, or solve it?`; }
    else { t = q.kind === "wrong" ? R.B.nm : R.D.nm; slot = big(h0); const L = q.kind === "wrong" ? R.A.L : R.L0, v = q.kind === "wrong" ? R.A.v : R.v; note = `Someone writes ${lH(L)}, and finds ${eqH("x", nT(v))}. Is that the answer?`; }
    return { t, s:TAG[q.tab], slot, fig:q.tab === 3 && q.l !== "spicy" ? cardFig(440, 180, 10.5) : "", note };
  }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const goodN = (k, n) => { const L = mkL(EQF[k](n)); return !L.err && solX(L) != null; };
  function firstLive(){
    const q = S.q, R = S.R; if(q.tab < 3){ const Z = R.Z || R.B, two = TWO4.includes(Z.k); return two ? { ctx:Z.ctx, k:Z.k, n:Object.assign({}, Z.n), ch:null } : { ctx:"movies", k:"once", n:{ a:3, b:6, c:48 }, ch:null }; }
    if(q.tab === 3) return { f:q.f, V:Object.assign({}, q.V), c:q.unk, ch:null }; if(["up", "down", "part", "below"].includes(q.kind) && !(q.kind === "part" && q.i)) return { kind:q.kind, i:q.i, n:Object.assign({}, q.n), ch:null }; return { kind:"up", i:0, n:{ k:40, n:180 }, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const lz = L => { const Z = mkS(L.k, L.ctx, L.n); return Z; }, v3 = L => { const F = FO[L.f]; return L.c === F.sj ? nrm(F.f(L.V)) : solX(mkL(F.ln(L.V, L.c))); };
  /* for a formula: the numbers that are known stay, and the one that isn't is worked out again */
  const fix3 = L => { const v = v3(L); L.v = v == null ? 0 : v; const V = Object.assign({}, L.V, { [L.c]:L.v }); L.bad = !(L.v > 0) || L.f === "party" && !isInt(L.v) && L.c === "n" || (L.f === "angs" || L.f === "iso") && Object.keys(FO[L.f].L).some(z => !(V[z] > 0)); L.V = V; return L; };
  function liveSt(L){
    if(S.set.tab < 3){ const Z = lz(L); return Z.v > 0 ? barSt(Z, { eq:G.wide ? Z.s : "" }) : { m:"tx", eq:Z.s, eq2:`x = ${nT(Z.v)}` }; }
    if(S.set.tab === 3){ fix3(L); const F = FO[L.f], sub = F.sub(L.V, L.c); return L.v > 0 && !(L.bad && (L.f === "angs" || L.f === "iso")) ? { m:"fig", f:L.f, V:L.V, c:L.c, sh:"val", ln:sub } : { m:"tx", eq:L.c === F.sj ? `x = ${nT(L.v)}` : F.ln(L.V, L.c) }; }
    const q = L, v = solX(mkL(e4(L))), m = Math.floor(v + 1e-9); if(L.kind === "below") return { m:"nl", a:v, b:L.n.b, c:L.n.c, u:FT4.below[L.i].un }; if(v <= 0) return { m:"tx", eq:e4(L), eq2:`x = ${nT(v)}` }; return L.kind === "up" ? capP(q, isInt(v) ? m : m + 1) : L.kind === "down" ? capP(q, m) : capP(q, m, { part:"ok" });
  }
  function liveStory(){ if(!isS(S.step, "live")) return ""; const L = needLive(), t = S.set.tab; if(t < 3){ const Z = lz(L); return `${parts(Z, true)} <b class="stQ">${Z.ask}</b>`; } if(t === 3){ fix3(L); const F = FO[L.f]; return `<span>${lettH(F.tx(L.V, L.c, z => uV(F, z, L.V[z])), F)}</span>`; } const D = FT4[L.kind][L.i]; return `${D.t(L.n).map(z => `<span>${AN(z[0])}</span>`).join(" ")} <b class="stQ">${D.q}</b>`; }
  const once_ = k => k === "once" || k === "less", take = k => k === "less" || k === "eless", kOf = (o, t) => o ? t ? "less" : "once" : t ? "eless" : "each";
  /* things to do */
  const sameN = (a, b) => ["a", "b", "c"].every(z => a[z] === b[z]);
  const CH12 = [
    L => { const k = pick(TWO4), Q = until(() => mkSt(k, { ctx:L.ctx }), z => z && z.n.a > 1, null); if(!Q) return null; const s = EQF[k](Q.n), Lx = mkL(s); return { h:`Make a story for ${lH(Lx)}.`, chk:Z => lE(mkL(EQF[Z.k](Z.n))) === lE(Lx) }; },
    L => { const v = rnd(3, 12); return { h:`Change the numbers until ${eqH("x", nT(v))}.`, chk:Z => eq0(lz(Z).v, v) }; },
    L => { const Z0 = { k:L.k, n:Object.assign({}, L.n) }, v0 = xOf(L.k, L.n); return { h:`Keep the numbers. Change the story so that ${X1} is <b>${take(L.k) && !once_(L.k) ? "smaller" : "bigger"}</b>.`, chk:Z => sameN(Z.n, Z0.n) && (take(Z0.k) && !once_(Z0.k) ? xOf(Z.k, Z.n) < v0 - 1e-9 : xOf(Z.k, Z.n) > v0 + 1e-9) }; },
    L => ({ h:`Make a story whose equation ${/\(/.test(EQF[L.k](L.n)) ? "has <b>no brackets</b>" : "needs <b>brackets</b>"}.`, br:/\(/.test(EQF[L.k](L.n)), get chk(){ return Z => /\(/.test(EQF[Z.k](Z.n)) !== this.br; } }),
    L => ({ h:`Find numbers that make the story impossible.`, chk:Z => lz(Z).v <= 0 || !CTX[Z.ctx].rg.st && !isInt(lz(Z).v) })
  ];
  const CH3 = [
    L => { const F = FO[L.f], zs = Object.keys(F.L); return F.sj ? { h:"Choose a letter that is <b>by itself</b>, so there is nothing to solve.", chk:Z => Z.c === FO[Z.f].sj } : null; },
    L => { const F = FO[L.f]; return F.sj ? { h:"Choose a letter so that you have to <b>solve</b> an equation.", chk:Z => Z.c !== FO[Z.f].sj } : null; },
    L => { const F = FO[L.f], c = pick(Object.keys(F.L).filter(z => z !== F.sj)), v = c === "n" ? 10 : F.f === null ? 50 : rnd(3, 9); return { h:`Make ${mH(`${c} = ${v}`)} the answer.`, chk:Z => Z.f === L.f && Z.c === c && eq0(Z.v, v), f:L.f }; },
    L => { const F = FO[L.f]; if(["rect", "tri", "para", "dist"].includes(L.f)) return null; return { h:`Find numbers that ${F.f === null ? "no triangle has" : F.cost ? "can’t happen" : "can’t be real"}.`, chk:Z => Z.v <= 0 || Z.bad }; }
  ];
  const v4 = L => solX(mkL(e4(L)));
  const CH4 = {
    up:[() => ({ h:`Fill every ${"bus, box or table"} exactly.`, chk:L => L.kind === "up" && isInt(v4(L)) }), () => { const e = rnd(2, 5); return { h:`Leave exactly <b>${e}</b> places empty.`, chk:L => L.kind === "up" && !isInt(v4(L)) && eq0(Math.ceil(v4(L)) * L.n.k - L.n.n, e) }; }],
    down:[() => ({ h:"Spend every dollar, with nothing left.", chk:L => L.kind === "down" && v4(L) > 0 && isInt(v4(L)) }), () => ({ h:"Make a story where nothing more can be bought.", chk:L => L.kind === "down" && v4(L) < 1 })],
    part:[() => ({ h:`Make the answer <b>half an hour</b> more than a whole number.`, chk:L => L.kind === "part" && eq0(v4(L) % 1, .5) })],
    below:[() => ({ h:`Make ${X1} <b>less than 0</b>.`, chk:L => L.kind === "below" && v4(L) < 0 }), () => ({ h:`Make ${eqH("x", "0")}.`, chk:L => L.kind === "below" && eq0(v4(L), 0) })]
  };
  function newChal(L){ const t = S.set.tab, P = t < 3 ? CH12 : t === 3 ? CH3 : CH4[L.kind]; for(let i = 0; i < 40; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  const seg2 = (act, opts, cur) => `<div class="sgB">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  function verdict4(L){
    const v = v4(L), D = FT4[L.kind][L.i], m = Math.floor(v + 1e-9), n = L.n, V = eqH("x", nT(v)); if(L.kind === "below") return [`${V}. ${v < 0 ? D.good(v) : v === 0 ? D.un === "floor" ? "It started on the ground floor." : D.un === "$" ? "The account was empty." : "It was exactly 0 °C." : D.un === "floor" ? `It started at floor ${nT(v)}.` : D.un === "$" ? `It had ${money(v)} in it.` : `It was ${nT(v)} °C.`}`, "good"];
    if(v < 0) return [`${V}. There isn’t enough money even for ${L.i ? "going in" : "the pen"}.`, "bad"]; if(v === 0) return [`${V}. There is just enough for ${L.i ? "going in" : "the pen"}, and nothing more.`, "good"]; if(isInt(v)) return [`${V}. It fits exactly.`, "good"]; if(L.kind === "part") return [`${V}. Time can be a part of an hour, so it fits.`, "good"]; return [`${V}, so ${L.kind === "up" ? `<b>${pl(m + 1, D.w, D.ws)}</b>. ${cap(D.many(n, m + 1))}` : `<b>${m ? pl(m, D.w, D.ws) : `no ${D.ws}`}</b>. ${m ? cap(D.few(n, m)) : ""}`}`, "ask"];
  }
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, done = !!(c && c.chk(L)), sx = (id, w, v, lo, hi) => stepr(id, w, v, lo, hi); let h = "", go = "";
    if(t < 3){
      const Z = lz(L), n = L.n, C = Z.C, num = L.ctx === "number", s5 = C.rg.s5 ? 5 : 1, v = Z.v, imp = v <= 0 || !C.rg.st && !isInt(v), its = num ? "Times" : cap(L.ctx === "saving" ? "weeks" : C.its);
      h = `<div class="eqBig">${lH(Z.L)}</div>${vsay(imp ? `${eqH("x", nT(v))}, so ${v <= 0 ? "this story can’t happen" : "the numbers don’t fit this story"}.` : `${eqH("x", nT(v))}: ${short(Z.xw)} is ${isInt(r6(v * 100)) ? "" : "about "}${Z.un(v)}.`, imp ? "bad" : "good")}${seg2("wh", [["1", num ? (take(L.k) ? "Take away last" : "Add last") : "Once"], ["0", num ? (take(L.k) ? "Take away first" : "Add first") : "Every time"]], once_(L.k) ? "1" : "0")}${seg2("ud", [["0", "Add"], ["1", "Take away"]], take(L.k) ? "1" : "0")}${sx("na", its, n.a, n.a <= 2, n.a >= 6)}${sx("nb", "The other number", Z.u(n.b), n.b <= s5, n.b >= (s5 > 1 ? 60 : 30))}${sx("nc", "The total", Z.u(n.c), n.c <= s5, n.c >= 400)}`; go = chip("ctx", 1, "Another story");
    } else if(t === 3){
      fix3(L); const F = FO[L.f], K = Object.keys(F.L).filter(z => z !== L.c), alone = L.c === F.sj, ea = simV(L.v) ? mH(`${L.c} = ${nT(L.v)}`, L.c) : mH(`${L.c} ≈ ${vs(L.v)}`, L.c); h = `<div class="eqBig">${mH(fxt(F, L.V))}</div><div class="kn"><span>I don’t know</span>${seg2("unk", Object.keys(F.L).map(z => [z, `<i class="lv">${z}</i>`]), L.c)}</div>${K.map(z => sx("v_" + z, `<i class="lv">${z}</i>`, uV(F, z, L.V[z]), L.V[z] <= stp3(F, z), L.V[z] >= mx3(F, z))).join("")}${vsay(L.bad ? `${ea}. ${F.f === null ? "There is no triangle like that." : L.v <= 0 ? "That can’t be real." : "That isn’t a whole number of people."}` : alone ? `${mH(L.c, L.c)} is by itself: just work it out. ${ea}` : `${mH(L.c, L.c)} isn’t by itself: solve it. ${ea}`, L.bad ? "bad" : alone ? "ask" : "good")}`; go = chip("fnx", 1, "Another formula");
    } else {
      const D = FT4[L.kind][L.i], n = L.n, [w, cl] = verdict4(L), rows = L.kind === "up" ? sx("p_n", cap(D.u === "seats" ? "students" : D.u === "muffins" ? "muffins" : "guests"), n.n, n.n <= 1, n.n >= n.k * 8) + sx("p_k", `In each ${D.w}`, n.k, n.k <= 2, n.k >= 60) : L.kind === "down" ? sx("p_n", "The money", money(n.n), n.n <= n.p, n.n >= 80) + sx("p_k", `Each ${D.w}`, money(n.k), n.k <= 2, n.k >= 20) : L.kind === "part" ? sx("p_n", "How far", `${vs(n.n)} km`, n.n <= 1, n.n >= n.k * 8) + sx("p_k", "Every hour", `${n.k} km`, n.k <= 2, n.k >= 8) : sx("p_b", L.i === 1 ? "Floors up" : L.i === 2 ? "Put in" : "Warmer by", L.i === 2 ? money(n.b) : n.b, n.b <= 1, n.b >= 40) + sx("p_c", "Now", L.i === 2 ? money(n.c) : n.c, n.c <= (L.i === 2 ? 0 : -5), n.c >= 40);
      h = `${seg2("kd", [["up", "Seats"], ["down", "Money"], ["part", "Time"], ["below", "Below 0"]], L.kind)}<div class="eqBig">${lH(mkL(e4(L)))}</div>${vsay(w, cl)}${rows}`; go = chip("st4", 1, "Another story");
    }
    return `${h}${chalB(L, c && c.h, done, go)}`;
  }
  const stp3 = (F, z) => F.L[z][1] === "°" ? 5 : z === "s" ? 10 : z === "C" && F === FO.party ? 10 : 1, mx3 = (F, z) => F.L[z][1] === "°" ? 175 : z === "P" ? 80 : z === "A" ? 150 : z === "d" && F === FO.dist ? 600 : z === "C" ? 800 : z === "s" ? 120 : z === "d" ? 40 : z === "n" ? 60 : 24;
  function onAct(act, v){
    if(act === "bchk" || act === "bclr"){ const s = bdLive(); if(!s) return; const bd = bdOf(s.id); if(act === "bclr"){ bd.T = []; bd.B = []; bd.at = "T"; bd.msg = ""; } else { const J = judge(s.bld, bd); if(J.ok){ vote("done"); return; } bd.msg = J.msg; } topSig = ""; REST.clear(); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; const n = L.n;
    if(act === "chal"){ L.ch = newChal(L); if(L.ch && L.ch.f) L.f = L.ch.f; }
    else if(t < 3){ const s5 = CTX[L.ctx].rg.s5 ? 5 : 1; if(act === "wh") L.k = kOf(v === "1", take(L.k)); else if(act === "ud") L.k = kOf(once_(L.k), v === "1"); else if(act === "na") n.a = clamp(n.a + +v, 2, 6); else if(act === "nb") n.b = clamp(n.b + +v * s5, s5, s5 > 1 ? 60 : 30); else if(act === "nc") n.c = clamp(n.c + +v * s5, s5, 400); else if(act === "ctx"){ const i = CIDS.indexOf(L.ctx); L.ctx = CIDS[(i + 1) % CIDS.length]; const Q = mkSt(L.k, { ctx:L.ctx }); if(Q) L.n = Q.n; } }
    else if(t === 3){ const F = FO[L.f]; if(act === "unk" && F.L[v]){ if(!(L.V[L.c] > 0) || !simV(L.V[L.c])) L.V = fullV(L.f, mkV(L.f, false)); else L.V[L.c] = L.f === "party" && L.c === "n" ? Math.max(1, Math.round(L.V.n)) : Math.round(L.V[L.c] * 2) / 2; L.c = v; } else if(act.startsWith("v_")){ const z = act.slice(2), s = stp3(F, z); L.V[z] = clamp(nrm(L.V[z] + +v * s), s, mx3(F, z)); } else if(act === "fnx"){ L.ch = null; L.f = FIDS[(FIDS.indexOf(L.f) + 1) % FIDS.length]; const V = fullV(L.f, mkV(L.f, false)), F2 = FO[L.f]; L.V = V; L.c = Object.keys(F2.L).find(z => z !== F2.sj); } fix3(L); }
    else { if(act === "kd"){ L.kind = v; L.i = 0; L.n = mk4K(v).n; if(v === "part") L.n = { k:4, n:10 }; L.ch = null; } else if(act === "st4"){ if(L.kind !== "part"){ L.i = (L.i + 1) % FT4[L.kind].length; let q = null; until(() => { q = mk4K(L.kind); return q; }, z => z.i === L.i, null); if(q && q.i === L.i) L.n = q.n; else L.i = 0; } else L.n = until(() => mk4K("part"), z => z.i === 0, { n:{ k:4, n:10 } }).n; } else if(act.startsWith("p_")){ const z = act.slice(2), big = z === "k" && n.k >= 20 ? 5 : 1; n[z] = nrm(n[z] + +v * big); if(L.kind === "up" || L.kind === "part") n.n = clamp(n.n, 1, n.k * 8); if(L.kind === "down") n.n = clamp(n.n, n.p, 80); if(L.kind !== "below") n.k = clamp(n.k, 2, 60); if(L.kind === "down" && (n.n - n.p) / n.k > 9) n.n = n.p + n.k * 9; } }
    const B = liveSt(L); topSig = ""; if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms:620 }; S.run = { lm:true }; wake(); } draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; const st = s.bld && first ? bdBar(s.bld, bdOf(id)) : null; if(s.bld) topSig = "";
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  function onDraw(){ showStory(); }
  function dynText(){ return null; }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AN(){ return AN; },
      get BR(){ return BR; },
      get CC(){ return CC; },
      get CH12(){ return CH12; },
      get CH3(){ return CH3; },
      get CH4(){ return CH4; },
      get CIDS(){ return CIDS; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get COULD(){ return COULD; },
      get CTX(){ return CTX; },
      get Cap(){ return Cap; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get ECACHE(){ return ECACHE; },
      get EQ(){ return EQ; },
      get EQF(){ return EQF; },
      get E_(){ return E_; },
      get F1(){ return F1; },
      get FIDS(){ return FIDS; },
      get FIRST(){ return FIRST; },
      get FLV(){ return FLV; },
      get FN(){ return FN; },
      get FO(){ return FO; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FT4(){ return FT4; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get K2(){ return K2; },
      get K4(){ return K4; },
      get LASTR(){ return LASTR; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LMIX(){ return LMIX; },
      get LT(){ return LT; },
      get LV(){ return LV; },
      get LX(){ return LX; },
      get M$(){ return M$; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MU(){ return MU; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ONE4(){ return ONE4; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get OWN2(){ return OWN2; },
      get PAIR(){ return PAIR; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get Q_E(){ return Q_E; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SBC(){ return SBC; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SH(){ return SH; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get SVW(){ return SVW; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TW(){ return TW; },
      get TWO4(){ return TWO4; },
      get VF(){ return VF; },
      get WL(){ return WL; },
      get X1(){ return X1; },
      get Yes(){ return Yes; },
      get absR(){ return absR; },
      get adjW(){ return adjW; },
      get an(){ return an; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atLev(){ return atLev; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get bO(){ return bO; },
      get bagN(){ return bagN; },
      get barP(){ return barP; },
      get barSt(){ return barSt; },
      get barStep(){ return barStep; },
      get barWhy(){ return barWhy; },
      get barX(){ return barX; },
      get bare(){ return bare; },
      get bdBar(){ return bdBar; },
      get bdLive(){ return bdLive; },
      get bdOf(){ return bdOf; },
      get bestMv(){ return bestMv; },
      get blank(){ return blank; },
      get bldAsk(){ return bldAsk; },
      get bldGeo(){ return bldGeo; },
      get bldS(){ return bldS; },
      get bldZ(){ return bldZ; },
      get blend(){ return blend; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cT(){ return cT; },
      get calledBack(){ return calledBack; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capP(){ return capP; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkW(){ return chkW; },
      get clamp(){ return clamp; },
      get cln(){ return cln; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get ctxFor(){ return ctxFor; },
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
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get e4(){ return e4; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get eq0(){ return eq0; },
      get eqG(){ return eqG; },
      get eqH(){ return eqH; },
      get eqH0(){ return eqH0; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqStep(){ return eqStep; },
      get eqW(){ return eqW; },
      get eqWhy(){ return eqWhy; },
      get esc(){ return esc; },
      get exH(){ return exH; },
      get exH0(){ return exH0; },
      get exK(){ return exK; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get figS(){ return figS; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fix(){ return fix; },
      get fix3(){ return fix3; },
      get flat(){ return flat; },
      get frV(){ return frV; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fullV(){ return fullV; },
      get fxt(){ return fxt; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get getS(){ return getS; },
      get goodN(){ return goodN; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handOver(){ return handOver; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inR(){ return inR; },
      get inp(){ return inp; },
      get invV(){ return invV; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isL(){ return isL; },
      get isNs(){ return isNs; },
      get isS(){ return isS; },
      get isXs(){ return isXs; },
      get joinK(){ return joinK; },
      get judge(){ return judge; },
      get kB(){ return kB; },
      get kGrp(){ return kGrp; },
      get kH(){ return kH; },
      get kOf(){ return kOf; },
      get kSig(){ return kSig; },
      get kT(){ return kT; },
      get klH(){ return klH; },
      get klLine(){ return klLine; },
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
      get letE(){ return letE; },
      get lettH(){ return lettH; },
      get linE(){ return linE; },
      get linS(){ return linS; },
      get listAnd(){ return listAnd; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get lnRows(){ return lnRows; },
      get lnS(){ return lnS; },
      get lnW(){ return lnW; },
      get low1(){ return low1; },
      get lw(){ return lw; },
      get lz(){ return lz; },
      get mB(){ return mB; },
      get mH(){ return mH; },
      get makeQ(){ return makeQ; },
      get meanS(){ return meanS; },
      get met(){ return met; },
      get miniB(){ return miniB; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk2(){ return mk2; },
      get mk4K(){ return mk4K; },
      get mkF(){ return mkF; },
      get mkL(){ return mkL; },
      get mkN(){ return mkN; },
      get mkPair(){ return mkPair; },
      get mkS(){ return mkS; },
      get mkSt(){ return mkSt; },
      get mkV(){ return mkV; },
      get modeB(){ return modeB; },
      get money(){ return money; },
      get mvB(){ return mvB; },
      get mvH(){ return mvH; },
      get mvL(){ return mvL; },
      get mvT(){ return mvT; },
      get mvW(){ return mvW; },
      get mx3(){ return mx3; },
      get mxH(){ return mxH; },
      get nB(){ return nB; },
      get nH(){ return nH; },
      get nMv(){ return nMv; },
      get nT(){ return nT; },
      get near(){ return near; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nlineS(){ return nlineS; },
      get nmH(){ return nmH; },
      get nmP(){ return nmP; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nrm(){ return nrm; },
      get num2(){ return num2; },
      get numV(){ return numV; },
      get nw(){ return nw; },
      get okB(){ return okB; },
      get okK(){ return okK; },
      get okQ(){ return okQ; },
      get okV(){ return okV; },
      get okZ(){ return okZ; },
      get okd(){ return okd; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get once_(){ return once_; },
      get oneText(){ return oneText; },
      get opS(){ return opS; },
      get optM(){ return optM; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get ownS(){ return ownS; },
      get pN(){ return pN; },
      get paintStory(){ return paintStory; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get parts(){ return parts; },
      get pathB(){ return pathB; },
      get pcB(){ return pcB; },
      get pctT(){ return pctT; },
      get pd(){ return pd; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pl(){ return pl; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plain0(){ return plain0; },
      get plainN(){ return plainN; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawR(){ return rawR; },
      get rawS(){ return rawS; },
      get rawV(){ return rawV; },
      get rdS(){ return rdS; },
      get readE(){ return readE; },
      get readNum(){ return readNum; },
      get reasC(){ return reasC; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get revQ(){ return revQ; },
      get rgb(){ return rgb; },
      get rgx(){ return rgx; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get rowAt(){ return rowAt; },
      get rowE(){ return rowE; },
      get rowP(){ return rowP; },
      get rowW(){ return rowW; },
      get rowsL(){ return rowsL; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sT(){ return sT; },
      get sameN(){ return sameN; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sbGeo(){ return sbGeo; },
      get sbH(){ return sbH; },
      get sbPc(){ return sbPc; },
      get sbPos(){ return sbPos; },
      get sbSm(){ return sbSm; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sdT(){ return sdT; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get sgB(){ return sgB; },
      get short(){ return short; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get simV(){ return simV; },
      get solE(){ return solE; },
      get solX(){ return solX; },
      get solveSteps(){ return solveSteps; },
      get solved(){ return solved; },
      get st1(){ return st1; },
      get stH(){ return stH; },
      get stNow(){ return stNow; },
      get stR(){ return stR; },
      get stepr(){ return stepr; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stepsFor(){ return stepsFor; },
      get stepsW(){ return stepsW; },
      get stopLive(){ return stopLive; },
      get stories(){ return stories; },
      get stp3(){ return stp3; },
      get sumS(){ return sumS; },
      get tabX(){ return tabX; },
      get take(){ return take; },
      get temptS(){ return temptS; },
      get textS(){ return textS; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tog(){ return tog; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get touchB(){ return touchB; },
      get trayOf(){ return trayOf; },
      get tsp(){ return tsp; },
      get twoS(){ return twoS; },
      get txE(){ return txE; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uV(){ return uV; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get v3(){ return v3; },
      get v4(){ return v4; },
      get vH(){ return vH; },
      get vS(){ return vS; },
      get valE(){ return valE; },
      get verdict(){ return verdict; },
      get verdict4(){ return verdict4; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wN2(){ return wN2; },
      get wake(){ return wake; },
      get wholeS(){ return wholeS; },
      get wrongBars(){ return wrongBars; },
      get wrongE(){ return wrongE; },
      get wrongE0(){ return wrongE0; },
      get wrongL(){ return wrongL; },
      get xOf(){ return xOf; }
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
   BAR MODELS on a card. Two rows of the same length: one amount, said in
   two ways. From What's the Equation? (its own rows, stories and reasons).
     barP(M, o)   a picture of two rows, to scale. o.cap [over, under]
     BARQ(o, Z)   build it: drag the boxes into the two rows, or click a
                  row and then the boxes. Any order in a row is right.
   ===================================================================== */
const BRC = { x:["#ede9fe", "#7c3aed", "#5b21b6"], b:["#dbeafe", "#2563eb", "#1e3a8a"], c:["#e2e8f0", "#64748b", "#0f172a"], o:["#fff", "#94a3b8", "#64748b"], r:["#fee2e2", "#dc2626", "#991b1b"] };
const brT = t => { const s = plainT(String(t).replace(/\[\/?\w*\]/g, "")), it = /~/.test(s); return { s:s.replace(/~/g, ""), it }; };
/* the words on a piece: inside it when they fit, else over or under it */
function barP(M, o){
  o = o || {}; const W = o.w || 460, H = o.h || 42, cp = o.cap || ["", ""], len = r => M[r].reduce((a, p) => a + p.v, 0), L = Math.max(len("T"), len("B")), s = (W - 8) / L, fs = o.fs || 19, tw = (t, z) => chW(t, z || fs) + 5, fit = r => M[r].map(p => tw(brT(p.lab).s) <= p.v * s - 3), fT = fit("T"), fB = fit("B"), up = fT.some(z => !z) ? 21 : 0, dn = fB.some(z => !z) ? 21 : 0, c1 = cp[0] ? 20 : 0, c2 = cp[1] ? 21 : 0, yT = c1 + up + 3, yB = yT + H + 7, HH = yB + H + dn + c2 + 4; let h = "";
  const cap1 = (t, y) => t ? `<text x="4" y="${y}" font-size="14.5" font-weight="700" fill="#475569" style="font-family:Inter,system-ui,sans-serif">${esc(plainT(t))}</text>` : ""; h += cap1(cp[0], 14) + cap1(cp[1], HH - 6);
  [["T", yT, fT], ["B", yB, fB]].forEach(([r, y, F1]) => { let x = 4; M[r].forEach((p, i) => { const w = p.v * s, C = BRC[p.c] || BRC.b, l = brT(p.lab), z = l.it ? fs * 1.12 : fs; h += `<rect x="${f1n(x + 1)}" y="${y}" width="${f1n(Math.max(1, w - 2))}" height="${H}" rx="${Math.min(6, w * .2).toFixed(1)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="2"${p.c === "o" ? ' stroke-dasharray="6 4"' : ""}/>`; if(l.s) h += `<text x="${f1n(x + w / 2)}" y="${f1n(F1[i] ? y + H / 2 + z * .35 : r === "T" ? y - 6 : y + H + 17)}" font-size="${F1[i] ? z : Math.min(z, 17)}" font-weight="700" text-anchor="middle" fill="${C[2]}" font-family="Cambria Math, Cambria, serif"${l.it ? ' font-style="italic"' : ""}>${esc(l.s)}</text>`; x += w; }); });
  const say = r => M[r].map(p => brT(p.lab).s).filter(Boolean).join(", "); return `<svg class="pcPic fqP brP" viewBox="0 0 ${W} ${f1n(HH)}" role="img" aria-label="${esc(o.al || `A bar model. The top row: ${say("T")}. The bottom row: ${say("B")}. The rows are the same length.`)}">${h}</svg>`;
}
/* the rows of a story, as big as their numbers. seen: its captions as well */
const rowsZ = (Z, L) => WE.rowsL(L || Z.L, { u:Z.u }), barZ = (Z, o) => { const M = rowsZ(Z); return M ? barP(M, Object.assign({ cap:Z.caps }, o || {})) : ""; };
/* a small one to choose */
const barC = (M, Z) => ({ svg:barP(M, { w:430, h:34, fs:18, cap:null }).replace('class="pcPic fqP brP"', 'class="brP"'), name:plainT(["T", "B"].map(r => M[r].map(p => brT(p.lab).s).join(", ")).join(" over ")) });

/* ---------- build it ---------- */
function BARQ(o, Z, z){ const M = rowsZ(Z), len = M.len, tray = WE.trayOf(Z), x0 = len * (Z.v / len > .16 ? .11 : .2), it = BDQ(Object.assign({ sig:JSON.stringify([Z.k, Z.ctx, Z.n]) }, o), Object.assign({ mode:"bar", Z, M, tray, x0, len, T:[], B:[], at:"T", mk:null }, z || {})); return it; }
const brW = (s, p) => (p.t === "x" ? s.x0 : p.n) / (s.len * 1.02), brN = p => brT(p.lab).s;
/* a box: how long it is, and its words */
function brBox(s, p, r, i, lock){ const w = Math.max(.1, brW(s, p) * 100), t = brT(p.lab); return `<button type="button" class="brX c-${p.c}" data-br="${r}${i}" style="width:${w.toFixed(2)}%"${lock ? " disabled" : ""} aria-label="${esc(t.s)}${r === "Q" ? `. Put it in the ${s.at === "T" ? "top" : "bottom"} row` : `. Take it out of the ${r === "T" ? "top" : "bottom"} row`}"><span>${t.it ? `<i class="lv">${esc(t.s)}</i>` : esc(t.s)}</span></button>`; }
function brHTML(it, s){
  const done = isDone(s); if(done) return `<div class="plotQ brQ done">${barP(s.M, { cap:s.Z.caps, h:44 })}</div>`;
  const row = (r, c) => `<div class="brR${s.at === r ? " on" : ""}${s.mk === false ? " bad" : ""}" data-row="${r}"><button type="button" class="brC" data-at="${r}" aria-pressed="${s.at === r}">${c}</button><div class="brB">${s[r].map((p, i) => brBox(s, p, r, i)).join("") || `<span class="brE">Put the boxes here</span>`}</div></div>`;
  return `<div class="plotQ brQ" id="brQ">${row("T", "One way to say it")}${row("B", "The other way to say it")}<div class="brF"><span class="brL">The boxes</span><button type="button" class="plotX" id="brClr"${s.T.length || s.B.length ? "" : " disabled"}>Clear</button></div><div class="brY">${s.tray.map((p, i) => brBox(s, p, "Q", i)).join("")}</div><div class="typeHint">Drag a box into a row, or click a row and then the boxes. Click a box to take it out.</div></div>`;
}
function bindBr(it, s){
  const box = $("brQ"); if(!box) return; let D = null;
  const draw = f => { box.outerHTML = brHTML(it, s); bindBr(it, s); if(f){ const e = document.querySelector(f); if(e) e.focus({ preventScroll:true }); } };
  const put = (p, r) => { if(s[r].length >= 9) return false; s[r].push({ t:p.t, n:p.n, lab:p.lab, c:p.c }); s.at = r; s.mk = null; return true; };
  box.addEventListener("click", e => { if(D && D.gone) return; const a = e.target.closest("[data-at]"); if(a){ s.at = a.dataset.at; draw(`#brQ [data-at="${s.at}"]`); return; } if(e.target.closest("#brClr")){ s.T = []; s.B = []; s.at = "T"; s.mk = null; draw("#brQ .brY button"); return; } const b = e.target.closest("[data-br]"); if(!b){ const r = e.target.closest("[data-row]"); if(r && s.at !== r.dataset.row){ s.at = r.dataset.row; draw(); } return; } const r = b.dataset.br[0], i = +b.dataset.br.slice(1), kb = e.detail === 0; if(r === "Q") put(s.tray[i], s.at); else { s[r].splice(i, 1); s.mk = null; } draw(kb ? r === "Q" ? `#brQ .brY [data-br="Q${i}"]` : `#brQ [data-at="${r}"]` : null); });
  const rowAt = (x, y) => { for(const e of box.querySelectorAll("[data-row]")){ const q = e.getBoundingClientRect(); if(x > q.left - 20 && x < q.right + 20 && y > q.top - 4 && y < q.bottom + 4) return e.dataset.row; } return ""; };
  box.addEventListener("pointerdown", e => { const b = e.target.closest("[data-br]"); if(!b || e.button || D) return; const q = b.getBoundingClientRect(); D = { b, id:e.pointerId, x:e.clientX, y:e.clientY, q, mv:0, r:b.dataset.br[0], i:+b.dataset.br.slice(1) }; });
  const move = e => { if(!D || e.pointerId !== D.id) return; D.mv = Math.max(D.mv, Math.hypot(e.clientX - D.x, e.clientY - D.y)); if(D.mv < 7) return; if(!D.g){ try{ D.b.setPointerCapture(D.id); } catch(z){} const g = D.b.cloneNode(true); g.className += " brG"; g.removeAttribute("data-br"); g.style.width = D.q.width + "px"; g.style.height = D.q.height + "px"; document.body.appendChild(g); D.g = g; D.b.classList.add("gone"); } D.g.style.left = e.clientX - (D.x - D.q.left) + "px"; D.g.style.top = e.clientY - (D.y - D.q.top) + "px"; const r = rowAt(e.clientX, e.clientY); box.querySelectorAll("[data-row]").forEach(z => z.classList.toggle("over", z.dataset.row === r)); };
  const up = e => { const d = D; if(!d || e.pointerId !== d.id) return; if(!d.g){ D = null; return; } d.g.remove(); D = { gone:true }; setTimeout(() => { D = null; }, 0); const r = e.type === "pointercancel" ? d.r : rowAt(e.clientX, e.clientY); if(d.r === "Q"){ if(r && r !== "Q") put(s.tray[d.i], r); } else if(r !== d.r){ const p = s[d.r].splice(d.i, 1)[0]; s.mk = null; if(r) put(p, r); } draw(); };
  box.addEventListener("pointermove", move); box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
  /* a finger on a box moves the box; anywhere else it scrolls the page */
  box.addEventListener("touchstart", e => { if(e.touches.length === 1 && e.cancelable && e.target.closest("[data-br]")) D && (D.touch = true); }, { passive:true }); box.addEventListener("touchmove", e => { if(D && !D.gone && e.cancelable) e.preventDefault(); }, { passive:false });
}
function markBr(it, s){
  if(!s.T.length && !s.B.length) return { invalid:"Put some boxes in the two rows first." }; const J = WE.judge(s.Z, { T:s.T, B:s.B }); if(J.ok) return { ok:true, marks:[true] }; if(!s.T.length || !s.B.length) return { invalid:J.msg };
  s.mk = false; return { ok:false, marks:[false], fix:`${J.msg} ${s.why()}` };
}
/* =====================================================================
   STORIES AND FORMULAS (sf) — a story is one amount said in two ways: a
   bar, then an equation, then the answer to what was asked. Numbers go
   into a formula, and only sometimes is there anything to solve. From
   What's the Equation? NESA dot points 5, 6 and 7.
   ===================================================================== */
const { FO:FOR, FT4:FIT4 } = WE;
const nX = a => a === 1 ? "x" : `${a}x`;
const stT = Z => Z.P.map(z => z[0]).join(" "), wq = (tab, level, ok) => levR(WE, tab, level, ok), ZQ = q => WE.getS(q.k, q.ctx, q.n, q.q2), weM = (q, o) => Object.assign({ eng:"we", view:VIEW.we, mq:q }, o || {}), letS = Z => `Let ${LX()} be ${Z.xw}.`;
/* the pieces of an answer with its unit: $@0@, @0@ cm */
const unitT = un => { const s = un(7).replace(/\u00a0|\u202f/g, " "), i = s.indexOf("7"); return [s.slice(0, i), s.slice(i + 1)]; }, tplU = un => { const [a, b] = unitT(un); return `${a ? `<span class="ansW">${a}</span>` : ""}@0@${b ? `<span class="ansW">${b}</span>` : ""}`; };
const askW = (id, tab, q, set) => { const s = toolSteps("we", q, set).get(id); return s && s.ask ? s : null; };
/* one of the tool's own questions as a choice, without the ones that are right as well */
const wAsk = (o, s, n) => { const a = s.ask, R = a.opts.filter(x => !(a.also || []).includes(x[0])), ok = R.find(x => x[0] === a.ok); return CH(Object.assign({ why:() => cap(noYes(a.why[a.ok])) }, o), [[ok[1]]].concat(R.filter(x => x !== ok).map(x => [x[1], a.why[x[0]]])), n || 3); };
const barW = Z => `${cap(WE.barWhy(Z))} So ${EQ(Z.s)}.`;

/* ---------- a letter for the number nobody knows ---------- */
function sfLet(level){ const q = wq(2, level); if(!q) return null; const Z = ZQ(q), s = askW("let", 2, q); if(!s) return null; return wAsk(weM(q, { cat:"sf-let", key:"let", land:"let", q:`${stT(Z)} <b>${Z.ask}</b> Let ${LX()} be… what?`, sig:stT(Z), start:"let", stop:"let" }), s, 3); }
/* what does 3x mean in the story? */
function sfMean(level){ const q = wq(2, level, z => { const Z = ZQ(z); return ["once", "less", "times", "ages", "more", "tri"].includes(Z.k) && !(z.k === "times" && Z.n.b > 9); }); if(!q) return null; const Z = ZQ(q), s = askW("mean", 2, q, { what:true }); if(!s) return null; return wAsk(weM(q, { cat:"sf-let", key:"mean", land:"mean", set:{ what:true }, q:`${stT(Z)} ${letS(Z)} ${s.ask.q}`, sig:stT(Z), start:"bar", stop:"bar", help:["bar"] }), s, 3); }

/* ---------- bars ---------- */
function sfBar(level){
  const lo = lowL(level), q = wq(2, level, z => { const Z = ZQ(z), M = rowsZ(Z); return M && M.T.length < 9 && (lo ? WE.wrongBars(Z).length > 1 : M.T.length + M.B.length > 3); }); if(!q) return null; const Z = ZQ(q), o = weM(q, { cat:"sf-bar", key:"bar", land:"bar", sig:stT(Z), why:() => barW(Z) }); if(!lo) return BARQ(Object.assign(o, { after:true, q:`${stT(Z)} ${letS(Z)} Build the bar: two rows, for two ways to say the same amount.` }), Z);
  return CH(Object.assign(o, { gph:true, start:"let", stop:"let", stepT:{ let:["Two ways to say it", `The two rows are the same length, because they are the same amount.`] }, q:`${stT(Z)} ${letS(Z)} Which bar fits the story?` }), [[barC(rowsZ(Z), Z)]].concat(WE.wrongBars(Z).slice(0, 2).map(z => [barC(z.M, Z), z.w])), 3);
}
/* from a bar to its equation */
const BE = {
  add:n => [[`${n.b}x = ${n.c}`, `There is only one box of x, and ${n.b} beside it.`], [`x + ${n.c} = ${n.b}`, `${n.c} is the whole of the other row.`]], times:n => [[`x + ${n.b} = ${n.c}`, `There are ${n.b} boxes of x, and nothing else, in the top row.`], [`${n.c}x = ${n.b}`, `Count the boxes of x: there are ${n.b}.`]],
  once:n => [[`${n.a}(x + ${n.b}) = ${n.c}`, `There is only one box of ${n.b}, not one for every x.`], [`${n.a + n.b}x = ${n.c}`, `${n.b} is a number. It isn’t ${n.b} boxes of x.`], [`x + ${n.b} = ${n.c}`, `Count the boxes of x: there are ${n.a}.`]], each:n => [[`${n.a}x + ${n.b} = ${n.c}`, `There is a box of ${n.b} beside every x: ${n.a} of them.`], [`${n.a + n.b}x = ${n.c}`, `The boxes of ${n.b} are numbers, not boxes of x.`], [`x + ${n.a * n.b} = ${n.c}`, `Count the boxes of x: there are ${n.a}.`]],
  same:n => [[`${n.a}x - ${n.b} = ${WE.cT(n.d)} + ${n.e}`, `The ${n.b} is in the row with the ${n.a} boxes of x, so it is added.`], [`${n.a + n.d}x = ${n.b + n.e}`, "That puts both rows together. They are the same as each other."]]
};
function sfBE(level){
  const K = { sweet:["add", "times", "once", "once"], mild:["once", "each"], medium:["each", "same"], spicy:["same"] }[level], k = pick(K), q = tryQ(() => WE.mkSt(k, { both:k === "same" }), z => { const Z = ZQ(z), M = rowsZ(Z); return M && M.T.length < 10 && isInt(Z.v) && (k !== "same" || z.n.e); }, 60); if(!q) return null; const Z = ZQ(q), n = Z.n, M = WE.rowsL(Z.L, { u:v => vs(v) }), rd = r => { const x = M[r].filter(p => p.t === "x").length, N = M[r].filter(p => p.t === "n"); return listAnd([x ? `${wordN(x)} ${x === 1 ? "box" : "boxes"} of ${LX()}` : ""].concat(N.length > 1 && k === "each" ? [`${wordN(N.length)} of ${vs(N[0].n)}`] : N.map(p => vs(p.n))).filter(Boolean)); };
  return CH({ cat:"sf-bar", key:"be", q:"Which equation does this bar show?", pic:barP(M, { cap:null, h:46 }), sig:Z.s, why:() => `The top row is ${rd("T")}. The bottom row is ${rd("B")}. The rows are the same length, so they are the same amount: ${EQ(Z.s)}.` }, [[EQ(Z.s)]].concat(shuffle(BE[k](n)).map(z => [EQ(z[0].replace(/ \+ 0$/, "")), z[1]])), 3);
}

/* ---------- the equation ---------- */
function sfEq(level){ const q = wq(2, level); if(!q) return null; const Z = ZQ(q), W = WE.wrongE(Z); if(W.length < 2) return null; return CH(weM(q, { cat:"sf-eq", key:"eq", land:"eq", q:`${stT(Z)} ${letS(Z)} Which equation says the same thing?`, sig:stT(Z), start:"let", stop:"bar", help:["let", "bar"], why:() => barW(Z) }), [[EQ(Z.s)]].concat(W.slice(0, 3).map(z => [EQ(z[0]), z[1]])), 3); }
/* what is wrong with an equation for a story: true, a nudge or a reason */
const numsZ = Z => ({ row3:[Z.n.c], times:[Z.n.b, Z.n.c], add:[Z.n.b, Z.n.c], sub:[Z.n.b, Z.n.c], div:[Z.n.b, Z.n.c], ages:[Z.n.a, Z.n.c], more:[Z.n.b, Z.n.c], tri:[Z.n.b, Z.n.c], same:[Z.n.a, Z.n.b].concat(Z.n.d > 1 ? [Z.n.d] : [], Z.n.e ? [Z.n.e] : []) }[Z.k] || [Z.n.a, Z.n.b, Z.n.c]);
function storyChk(Z, z, t){
  const R0 = readQ(Z.s.replace(/ /g, "")), N = numsZ(Z), xs = "That is the answer. Write the equation that the story tells."; if(!z.L.length) return { nudge:`Use ${LX()} for ${short1(Z.xw)}.` }; if(sameEq(z, R0)) return X_IS(z) ? { nudge:xs } : true;
  const bad = WE.wrongE(Z).find(e => { const R = readQ(e[0].replace(/ /g, "")); return !R.err && sameEq(R, z); }); if(bad) return bad[1]; if(z.v === "all") return { nudge:"That is true for every number, so it doesn’t say anything about the story." };
  if(typeof z.v === "number" && near(z.v, Z.v)) return X_IS(z) && !/[+\-×÷*\/]/.test(X_IS(z).t) ? { nudge:xs } : N.every(n => numsIn(t).some(m => near(m, n))) || Z.k === "each" || Z.k === "ages" || Z.k === "more" || Z.k === "tri" || Z.k === "row3" ? true : { nudge:`That is true, but some of the story’s numbers aren’t in it: ${listAnd(N.map(n => vs(n)))}. Write what the story says, before any solving.` };
  return typeof z.v === "number" ? `That makes ${XV(z.v)}, which doesn’t fit the story.` : "";
}
const short1 = w => w.replace(/, in [a-z°C ]+$/i, "");
function sfWrite(level){ const q = wq(2, level); if(!q) return null; const Z = ZQ(q); return MBQ(weM(q, { cat:"sf-eq", key:"write", land:"eq", q:`${stT(Z)} ${letS(Z)} Write an equation that says the same thing.`, sig:stT(Z), start:"let", stop:"bar", help:["let", "bar"], why:() => barW(Z) }), [{ al:"Your equation", letters:"x" }], "@0@", ([z], [t]) => storyChk(Z, z, t), { sol:Z.s }); }
/* from the equation to the story: one sentence is missing */
function sfGap(level){
  const TW4 = ["once", "each", "less", "eless"], pr = level === "mild" ? [["once", "each"], ["each", "once"]] : [["less", "eless"], ["eless", "less"], ["once", "each"], ["each", "once"]], q = tryQ(() => { const [a, b] = pick(pr), z = WE.mkPair(level === "mild" ? "mild" : "med"); return z && z.k1 === a && z.k2 === b ? z : null; }, z => ["movies", "saving", "planks", "garden", "lollies"].includes(z.ctx) && WE.getS(z.k1, z.ctx, z.n).P.length === 3, 2500); if(!q) return null;
  const A = WE.getS(q.k1, q.ctx, q.n), O = [q.k1, q.k2].concat(TW4.filter(k => k !== q.k1 && k !== q.k2)).slice(0, 3).map(k => [k, WE.getS(k, q.ctx, q.n)]); if(new Set(O.map(z => z[1].P[2][0])).size > 1) return null;
  return CH(weM(Object.assign({ tab:2, l:"mild", k:q.k1, ctx:q.ctx, n:q.n }), { cat:"sf-eq", key:"gap", land:"eq", after:true, q:`One sentence of this story is missing. <span class="gapT">${A.P[0][0]} <span class="gapS2">?</span> ${A.P[2][0]}</span> Which one makes the story fit ${EQ(A.s)}?`, sig:A.s + q.ctx, why:() => barW(A) }), O.map(([k, Z], i) => [Z.P[1][0], i ? `That story is ${EQ(Z.s)}.` : null]), 3);
}

/* ---------- the answer ---------- */
/* wrong answers, each from what went wrong: the wrong equation, or stopping too soon */
function slipZ(Z){ const L = [], n = Z.n, P = WE.pathB(Z.L), put = (v, w) => { if(v != null && isFinite(v) && v > 0) L.push([r6(v), w]); }; if(Z.fs) put(Z.v, `${Z.fs}. Read the question again.`); WE.wrongE(Z).forEach(([e, w]) => { const l = WE.mkL(e), v = l.err ? null : WE.solX(l); put(v == null ? null : Z.f(v), `That comes from ${EQ(e)}. ${w}`); }); if(P.length > 1){ const p = P[P.length - 2].L2; put(p.l.a ? p.r.b : p.l.b, "That is a number on the way. Keep going."); } if(n.c) put(n.c, "That number is in the story already."); if(["add", "once", "more", "tri"].includes(Z.k)) put(n.c + n.b, `The ${vs(n.b)} is already in the ${vs(n.c)}, so it isn’t added again.`); if(["sub", "less"].includes(Z.k)) put(n.c - n.b, `The ${vs(n.b)} has already come out of the ${vs(n.c)}.`); return L; }
/* the working for the page: the equation, then each move */
const solveS = s => { const P = [], L0 = WE.mkL(s); let L = L0; const R = []; for(let i = 0; i < 6 && !WE.solved(L); i++){ const m = WE.bestMv(L), [l, r] = WE.lT(L); R.push([l, r, WE.mvH(m)]); L = WE.mvL(L, m); } const [l, r] = WE.lT(L); R.push([l, r, ""]); void P; return R; }, SOLW = (s, c) => LNS(solveS(s).map(z => c ? [z[0].replace(/x/g, c), z[1].replace(/x/g, c), z[2].replace(/<i class="lv">x<\/i>/g, `<i class="lv">${c}</i>`)] : z), { cls:"why" });
const chkZ = Z => WE.chkW(Z).replace(/^Read the story again, with the numbers in it: /, "In the story: ").replace(/\u00a0✓/g, "") + ".";
const whyZ = Z => `${EQ(Z.s)} gives ${XV(Z.v)}.${Z.fs || !near(Z.ans, Z.v) ? ` That is ${short1(Z.xw)}, and the question asks for something else: ${Z.un(Z.ans)}.` : ""} ${chkZ(Z)}`;
function sfAns(level){
  const sp = level === "spicy", q = wq(2, level, z => { const Z = ZQ(z); return sp ? !!Z.fs : level === "sweet" || !Z.fs; }); if(!q) return null; const Z = ZQ(q), sw = level === "sweet";
  return NUMQ(weM(q, { cat:"sf-ans", key:"ans", land:"ans", q:`${stT(Z)} ${sw ? `${letS(Z)} The equation is ${EQ(Z.s)}. ` : ""}<b>${Z.ask}</b>`, sig:stT(Z), calc:false, start:sw ? "bar" : "let", stop:sw ? "eq" : "bar", help:sw ? ["let", "bar", "eq"] : ["let", "bar"], why:() => whyZ(Z) }), [Fr_(Z.ans, slipZ(Z), { al:plainT(Z.ask), neg:false })], tplU(Z.un));
}
/* x is found. Is that what was asked? */
function sfAskQ(level){
  const K = level === "mild" ? ["more", "ages"] : ["more", "ages", "tri", "row3"], q = tryQ(() => { const z = WE.mkSt(pick(K), { both:true }); return z && Object.assign({ tab:2, l:"med" }, z); }, z => { const Z = ZQ(z); return Z.fs && isInt(Z.v); }); if(!q) return null; const Z = ZQ(q);
  return NUMQ(weM(q, { cat:"sf-ans", key:"askd", land:"ans", q:`${stT(Z)} ${letS(Z)} The equation is ${EQ(Z.s)}, and it gives ${XV(Z.v)}. <b>${Z.ask}</b>`, sig:stT(Z), calc:false, start:"bar", stop:"bar", help:["bar"], why:() => `${LX()} is ${short1(Z.xw)}, so ${Z.un(Z.v)} isn’t what the question asks for. ${Z.k === "more" || Z.k === "tri" ? nbH(`${vs(Z.v)} + ${vs(Z.n.b)} = ${vs(Z.ans)}`) : Z.k === "ages" ? nbH(`${Z.n.a} × ${vs(Z.v)} = ${vs(Z.ans)}`) : `The three numbers are ${vs(Z.v)}, ${vs(Z.v + 1)} and ${vs(Z.v + 2)}`}. ${chkZ(Z)}` }), [Fr_(Z.ans, [[Z.v, `${Z.fs}. Read the question again.`], [Z.n.c, "That number is in the story already."]].concat(Z.k === "row3" ? [[Z.v + 1, "That is the middle one."], [Z.v + 3, `The next two are ${vs(Z.v + 1)} and ${vs(Z.v + 2)}.`]] : [], Z.k === "ages" ? [[Z.v + Z.n.a, `That is ${Z.n.a} more. It says ${Z.n.a} times as many.`]] : []), { al:plainT(Z.ask), neg:false })], tplU(Z.un));
}
/* the whole of it: an equation of their own, then a line for each move */
function sfWork(level){
  const q = wq(2, level, z => { const Z = ZQ(z), P = WE.pathB(Z.L); return P.length <= 3 && !P.some(p => p.m[0] === "w") && (level === "medium" || !["shAll", "shThen"].includes(Z.k)); }); if(!q) return null; const Z = ZQ(q), B = solveS(Z.s), n = B.length - 1;
  return WKQ(weM(q, { cat:"sf-ans", key:"work", land:"chk", q:`${stT(Z)} ${letS(Z)} Write an equation for the story, then solve it.`, start:"let", stop:"bar", help:["let", "bar"], why:() => chkZ(Z) }), { eq:Z.s, v:Z.v, min:Math.min(n, WE.nMv(Z.L)), n:n + 1, own1:(z, t) => storyChk(Z, z, t), best:B.slice(1).map((z, i) => [z[0], z[1], B[i][2]]), whyW:() => `${SOLW(Z.s)}${chkZ(Z)}`, slip:() => "" });
}

/* ---------- into a formula ---------- */
const fV = (F, V) => WE.fxt(F, V), mF = (s, c) => WE.mH(s, c), fTx = (F, V, c) => WE.lettH(F.tx(V, c, z => WE.uV(F, z, V[z])), F), fSay = (F, V) => typeof F.say === "function" ? F.say(V) : F.say, theL = (F, z) => /^(the|one) /.test(F.L[z][0]) ? F.L[z][0] : "the " + F.L[z][0];
const fq = (level, ok) => wq(3, level, q => ok(q, FOR[q.f], q.V, q.unk));
/* which formula is it about? */
function sfForm(level){ const q = tryQ(() => { const z = WE.mkF(level === "sweet" ? "sweet" : "spicy"); return z && Object.assign({ tab:3 }, z, { l:"spicy" }); }, z => !!askW("fo", 3, z)); if(!q) return null; const F = FOR[q.f], s = askW("fo", 3, q); return wAsk(weM(q, { cat:"sf-for", key:"form", land:"fo", after:true, q:`${F.cost ? `${fSay(F, q.V)} ` : ""}${fTx(F, q.V, q.unk)} Which formula do you need?`, sig:q.f + JSON.stringify(q.V) }), s, 3); }
/* the numbers in their places */
function sfIn(level){ const q = fq(level, (z, F, V, c) => !(F.sj === c && level !== "sweet")); if(!q) return null; const F = FOR[q.f], s = askW("in", 3, q); if(!s || s.ask.opts.length < 3) return null; return wAsk(weM(q, { cat:"sf-for", key:"in", land:"in", start:"fo", stop:"fo", q:`${mF(fV(F, q.V), "")}. ${fTx(F, q.V, q.unk)} Which one has the numbers in the right places?`, sig:q.f + JSON.stringify(q.V) + q.unk, why:() => `${Object.keys(F.L).filter(z => z !== q.unk).map(z => `${mF(`${z} = `).replace("</span>", "")}${WE.uV(F, z, q.V[z])}</span>`).join(" and ")}, and ${mF(q.unk, q.unk)} is the one you don’t know. Put each number in place of its own letter: ${mF(F.sub(q.V, q.unk), q.unk)}.` }), s, 3); }
/* and typed */
function sfInT(level){
  const q = fq(level, (z, F, V, c) => F.sj !== c); if(!q) return null; const F = FOR[q.f], V = q.V, c = q.unk, eq = F.ln(V, c).replace(/x/g, c), R0 = readQ(eq.replace(/ /g, "")), sol = F.sub(V, c).replace("½", "(1/2)"), ks = Object.keys(F.L).filter(z => z !== c); if(R0.err) return null;
  return MBQ(weM(q, { cat:"sf-for", key:"inT", land:"in", after:level === "spicy", start:"fo", stop:"fo", q:`${mF(fV(F, V), "")}. ${fTx(F, V, c)} Put the numbers in the formula. Don’t solve it yet.`, sig:q.f + JSON.stringify(V) + c, why:() => `Put each number in place of its own letter: ${mF(F.sub(V, c), c)}.` }), [{ al:"The formula with its numbers in", letters:c, keys:[c, "(", ")", "/", "×", "+", "−", "="] }], "@0@", ([z], [t]) => {
    if(!z.L.length) return `${mF(c, c)} is what you don’t know, so it stays as a letter.`; if(sameEq(z, R0) || typeof z.v === "number" && near(z.v, V[c]) && !X_IS(z)) return true; if(typeof z.v === "number" && near(z.v, V[c])) return { nudge:"That is the answer. Write the formula with its numbers in, before any solving." }; void t;
    if(ks.length > 1 && F.f){ const sw = F.ln(Object.assign({}, V, { [ks[0]]:V[ks[1]], [ks[1]]:V[ks[0]] }), c), S = readQ(sw.replace(/x/g, c).replace(/ /g, "")); if(!S.err && sameEq(S, z)) return "Two numbers are in each other’s places."; } if(q.f === "tri"){ const S = readQ(`${V.A}=${c === "h" ? V.b : V.h}${c}`); if(sameEq(S, z)) return "The ½ is missing. A triangle is half of the rectangle around it."; } return ""; }, { sol });
}
/* find it: the number, and its unit */
const UNT = { m:["m", "m²"], "m²":["m²", "m"], cm:["cm", "cm²"], "cm²":["cm²", "cm"], km:["km", "km/h", "h"], "km/h":["km/h", "km", "h"], h:["h", "km", "km/h"], "°":["°", "cm"] };
function sfFind(level){
  const q = fq(level, (z, F, V, c) => level === "sweet" ? !F.cost : c !== F.sj); if(!q) return null; const F = FOR[q.f], V = q.V, c = q.unk, un = F.L[c][1], ln = F.sj === c ? null : F.ln(V, c), ks = Object.keys(F.L).filter(z => z !== c), W = [], a = V[c], put = (v, w) => { if(v > 0 && isFinite(v)) W.push([r6(v), w]); };
  if(ln){ if(F.cost){ put((V.C + V.f) / V.k, `The ${WE.uV(F, "C", V.f)} is already in the ${WE.uV(F, "C", V.C)}, so it comes off. It isn’t added again.`); put(V.C / V.k - V.f, `Take the ${vs(V.f)} off first. Only the rest is shared.`); put(V.C - V.f, `That is ${mF(`${vs(V.k)}${c}`, c)}. Keep going.`); } if(q.f === "tri"){ put(V.A / (c === "h" ? V.b : V.h), "The ½ is missing. A triangle is half of the rectangle around it."); } if(["rect", "para", "dist"].includes(q.f)){ put(V[F.sj] * V[ks.find(z => z !== F.sj)], "That multiplies. Put it back in the formula and see."); put(V[F.sj] - V[ks.find(z => z !== F.sj)], "They are multiplied in the formula, so divide to undo it."); } if(q.f === "angs"){ const s2 = ks.reduce((s, z) => s + V[z], 0); put(s2, "That is the two you know. How many degrees are left?"); put(360 - s2, "The angles of a triangle add to 180°."); } if(q.f === "iso" && c === "a"){ put(180 - V.b, "That is both of the equal angles together."); put(180 - 2 * V.b, `${mF("b")} is the other angle. There is only one of it.`); } if(q.f === "iso" && c === "b") put(180 - V.a, "There are two equal angles to take away."); if(q.f === "perim"){ const o = ks.find(z => z !== "P"); put(V.P - V[o], `There are two of ${mF(o)}, so ${vs(2 * V[o])} comes off.`); put(V.P - 2 * V[o], `That is ${mF(`2${c}`, c)}. Halve it.`); put(V.P / V[o], "That would be an area formula."); } }
  else { const [p, r] = ks; put(V[p] + V[r], "That adds. They are multiplied."); if(q.f === "perim") put(V.l * V.w, "That is the area."); if(q.f === "tri") put(V.b * V.h, "That is the whole rectangle. A triangle is half of it."); }
  const unit = UNT[un], num = Fr_(a, W, { al:plainT(`${c}`), neg:false }), dec = !isInt(a), lo = lowL(level), o = weM(q, { cat:"sf-for", key:"find", land:"ans", start:"fo", stop:"in", help:["fo", "kn", "in"], calc:!lo, q:`${mF(fV(F, V), "")}. ${fTx(F, V, c)}`, sig:q.f + JSON.stringify(V) + c, why:() => ln ? `${mF(F.sub(V, c), c)}.${SOLW(ln, c)}The answer is ${WE.uV(F, c, a)}.` : `${mF(F.sub(V, c), c)}, so the answer is ${WE.uV(F, c, a)}.` }); void dec;
  if(!unit || !lo && half()) return NUMQ(o, [num], `<span class="ansW">${mF(c, c)} =</span> ${un === "$" ? `<span class="ansW">$</span>@0@` : `@0@<span class="ansW">${un}</span>`}`);
  return FORMQ(o, [rowF(`${mF(c, c)} =`, num), Object.assign(rowPick("Its unit is", unit.map((u, i) => [u, i ? `${cap(theL(F, c))} is ${/²/.test(un) ? "an area, so it is counted in squares" : un === "°" ? "an angle" : un === "h" ? "a time" : un === "km/h" ? "a speed: how far in each hour" : "a length"}.` : null])), {})]);
}
/* is there anything to solve? */
function sfKnow(level){
  const P = shuffle(level === "mild" ? ["rect", "dist", "taxi", "perim"] : ["tri", "perim", "hire", "dist", "party"]).slice(0, 3), R = P.map((f, i) => { const F = FOR[f], q = tryQ(() => { const z = WE.mkF(pick(["sweet", "mild", "med", "spicy"])); return z && z.f === f ? z : null; }, z => true, 3000), V = q ? q.V : null; if(!V) return null; const sj = i === 0 || i === 2 && half(.4), c = sj ? F.sj : pick(Object.keys(F.L).filter(z => z !== F.sj)), K = Object.keys(F.L).filter(z => z !== c); return { f, F, V, c, sj, K, h:`${mF(fV(F, V), "")}. You know ${listAnd(K.map(z => mF(z)))}.` }; }); if(R.some(z => !z)) return null; const Q2 = shuffle(R);
  return SORTQ({ cat:"sf-for", key:"know", keep:true, sig:Q2.map(z => z.f + z.c).join(), q:"You know every letter but one. Do you just work it out, or is there an equation to solve?", nudge:"Is the letter that you don’t know by itself on one side?", why:() => Q2.map(z => `<span class="kL">${mF(fV(z.F, z.V), z.c)}: you don’t know ${mF(z.c, z.c)}. ${z.sj ? "It is by itself, so just work out the other side." : "It is in with other numbers, so there is an equation to solve."}</span>`).join("") }, Q2.map(z => [z.h, z.sj ? "w" : "s"]), [["w", "Just work it out"], ["s", "Solve an equation"]]);
}
/* the formula, the numbers, and each line */
function sfFoW(level){
  const q = fq(level, (z, F, V, c) => F.sj !== c && ["perim", "iso", "tri", "taxi", "party", "hire"].includes(z.f)); if(!q) return null; const F = FOR[q.f], V = q.V, c = q.unk, ln = F.ln(V, c), L = WE.mkL(ln), n = WE.nMv(L), v = V[c], sub1 = z => z.replace(/x/g, c), B = solveS(ln).map(z => [sub1(z[0]), sub1(z[1]), z[2].replace(/<i class="lv">x<\/i>/g, `<i class="lv">${c}</i>`)]), eq = sub1(ln), R0 = readQ(eq.replace(/ /g, "")); if(R0.err || n < 1) return null;
  const own1 = z => { if(!z.L.length) return `${mF(c, c)} is what you don’t know, so it stays as a letter.`; if(sameEq(z, R0) || typeof z.v === "number" && near(z.v, v) && !X_IS(z)) return true; if(typeof z.v === "number" && near(z.v, v)) return { nudge:"That is the answer. Start with the formula, with its numbers in." }; if(q.f === "tri" && sameEq(z, readQ(`${V.A}=${c === "h" ? V.b : V.h}${c}`))) return "The ½ is missing. A triangle is half of the rectangle around it."; if(q.f === "iso" && c === "a" && sameEq(z, readQ(`a+${V.b}=180`))) return "There are two equal angles, so a is there twice."; return ""; };
  return WKQ(weM(q, { cat:"sf-for", key:"fow", land:"ans", start:"fo", stop:"in", help:["fo", "kn", "in"], q:`${mF(fV(F, V), "")}. ${fTx(F, V, c)} Put the numbers in, then solve it for ${mF(c, c)}.`, sig:q.f + JSON.stringify(V) + c, why:() => `${mF(F.sub(V, c), c)}, and that gives ${XV(v, c)}. The answer is ${WE.uV(F, c, v)}.` }), { eq, v, lt:c, min:n, n:n + 1, own1, best:B.slice(1).map((z, i) => [z[0], z[1], B[i][2]]), whyW:() => `${mF(F.sub(V, c), c)}.${LNS(B, { cls:"why" })}So the answer is ${WE.uV(F, c, v)}.`, slip:() => "" });
}

/* ---------- does it fit the story? ---------- */
const stF = q => { const D = FIT4[q.kind][q.i]; return D.t(q.n).map(z => WE.AN(z[0])).join(" "); };
function sfFit(level){
  const kd = pick({ sweet:["up", "up", "part"], mild:["up", "down", "down", "part"], medium:["down", "below", "short", "part"], spicy:["odd", "short", "below", "odd"] }[level]), q = tryQ(() => { const z = WE.mk4K(kd); return z && Object.assign({ tab:4, l:"mild" }, z); }, () => true); if(!q) return null; const D = FIT4[kd][q.i], v = WE.solX(WE.mkL(WE.e4(q))), m = Math.floor(v), who = pick(PEOPLE.filter(z => !stF(q).includes(z))), pre = `${stF(q)} <b>${D.q}</b> ${who} lets ${LX()} be ${D.x}, writes ${EQ(WE.e4(q))} and gets ${XV(v)}. The working is right.`;
  if(kd === "up" || kd === "down"){ const up = kd === "up", a = up ? m + 1 : m, r = askW("r", 4, q), R = r.ask, ok = R.opts.find(z => z[0] === R.ok), no = R.opts.filter(z => z !== ok), f = Fr_(a, [[up ? m : m + 1, cap(up ? D.few(q.n, m) : D.many(q.n, m + 1))], [v, `There is no such thing as a part of a ${D.w} here.`]], { al:D.q, neg:false, unit:a === 1 ? D.w : D.ws });
    return FORMQ(weM(q, { cat:"sf-fit", key:"fit", land:"f", after:true, q:pre, sig:JSON.stringify(q.n) + kd, why:() => `${cap(up ? D.many(q.n, m + 1) : D.few(q.n, m))} ${cap(up ? D.few(q.n, m) : D.many(q.n, m + 1))}` }), [rowF("The answer is", f), rowPick("Why?", [[ok[1]]].concat(no.map(z => [z[1], R.why[z[0]]])))]); }
  const s = askW("f", 4, q); return s ? wAsk(weM(q, { cat:"sf-fit", key:"fit", land:"f", after:true, q:`${pre} What is the answer to the question?`, sig:JSON.stringify(q.n) + kd }), s, 3) : null;
}
/* what can be a part of one, or less than 0? */
const CANB = { h:[["The number of hours a walk takes", 1], ["The length of a ribbon, in metres", 1], ["The mass of a dog, in kilograms", 1], ["The number of people in a family", 0], ["The number of goals in a match", 0], ["The number of eggs in a nest", 0]], n:[["The temperature at night, in °C", 1], ["Metres above sea level", 1], ["The length of a table, in metres", 0], ["The number of people on a bus", 0], ["The age of a tree, in years", 0]] };
function sfCan(level){ const ng = level !== "sweet" && half(.6), v = ng ? pick([-3, -4, -6]) : pick([2.5, 4.5, 3.5]), L = CANB[ng ? "n" : "h"], P = shuffle(shuffle(L.filter(z => z[1])).slice(0, 2).concat(shuffle(L.filter(z => !z[1])).slice(0, 2))); return SORTQ({ cat:"sf-fit", key:"can", q:`An equation gives ${XV(v)}. Could ${LX()} be this?`, sig:P.map(z => z[0]).join() + v, nudge:ng ? "Can there be less than none of it?" : "Is it counted, or is it measured?", why:() => ng ? "A temperature or a height can be below 0. A length, an age or a number of people can’t." : "Something that is measured, such as a time, a length or a mass, can be a part of one. Things that are counted can’t." }, P.map(z => [z[0], z[1] ? "y" : "n"]), [["y", "Yes"], ["n", "No"]]); }

/* ---------- make a story fit ---------- */
const MKST = [
  { t:v => `Tickets cost $${v} each. Some friends buy @0@ tickets and one $@1@ drink. They pay $@T@ altogether.`, w:"the price of a ticket, in dollars", s:1, u:"dollars", n0:"tickets" }, { t:v => `Kai saves $${v} a week for @0@ weeks. Then he spends $@1@. Now he has $@T@.`, w:"what Kai saves each week, in dollars", s:-1, n0:"weeks" },
  { t:v => `Ravi lays @0@ planks end to end. Each one is ${v} cm long. He adds a @1@ cm block. The line is @T@ cm long.`, w:"the length of a plank, in centimetres", s:1, n0:"planks", g:1 }, { t:v => `A garden has @0@ rows of ${v} seedlings. Snails eat @1@ of them. Now there are @T@.`, w:"the number of seedlings in a row", s:-1, n0:"rows" }
];
function sfMake(level){
  const D = pick(level === "medium" ? MKST.filter(z => z.s > 0) : MKST), v = D.g ? 5 * rnd(4, 9) : rnd(6, 15), a0 = rnd(3, 4), b0 = D.g ? 5 * rnd(1, 4) - 1 : rnd(3, 9), T = v * a0 + D.s * b0; if(T < 10 || T % v === 0) return null; const e = (a, b) => `${nX(a)} ${D.s > 0 ? "+" : "-"} ${vs(b)} = ${T}`, ok = a => D.s > 0 ? T - a * v : a * v - T;
  return MAKEQ({ cat:"sf-make", key:"make", q:`Finish the story, so that ${XV(v)} is right. ${cap(D.w.replace(/, in .*/, ""))} is ${LX()}.`, sig:T + "|" + v, why:() => `One way: ${EQ(e(a0, b0))}, because ${nbH(`${a0} × ${v} = ${a0 * v}`)}, and ${nbH(`${a0 * v} ${D.s > 0 ? "+" : MINUS} ${b0} = ${T}`)}.` }, [F(a0, { al:`How many ${D.n0}`, w:"sm" }), F(b0, { al:"The other number", w:"sm" })], `<span class="stG">${D.t(v).replace("@T@", String(T))}</span>`, ([a, b]) => {
    if(!isInt(a) || a < 1) return `The number of ${D.n0} has to be a whole number.`; if(b <= 0) return b === 0 ? { nudge:"Make both numbers more than 0." } : "An amount like that can’t be less than 0."; if(a === 1) return { nudge:`The story says ${D.n0}, so there is more than one.` }; const g = a * v + D.s * b; if(near(g, T)) return true; const r = ok(a); return `${nbH(`${vs(a)} × ${v} = ${vs(a * v)}`)}, and ${nbH(`${vs(a * v)} ${D.s > 0 ? "+" : MINUS} ${vs(b)} = ${vs(g)}`)}, not ${T}.${r > 0 ? ` With ${vs(a)} ${D.n0}, the other number has to be ${vs(r)}.` : D.s > 0 ? ` ${cap(wordN(a))} ${D.n0} are already too much.` : ` ${cap(wordN(a))} ${D.n0} aren’t enough.`}`; }, [a0, b0]);
}

/* ---------- always, sometimes or never ---------- */
const SFA = [
  ["The two rows of a story’s bar are the same length.", "a", "Always: they are the same amount, said in two ways."], ["In an equation for a story, the letter stands for a number.", "a", "Always: a letter stands for a number, such as a price, not for a thing."], ["If you know the length and the width, you can work out the perimeter without solving an equation.", "a", `Always: ${mF("P")} is by itself in ${mF("P = 2l + 2w")}.`],
  ["What the letter comes to is the answer to the question.", "s", "Sometimes: if x is Ava’s number and the question asks for Ben’s, there is one more thing to do."], ["If the answer isn’t a whole number, the story can’t be right.", "s", "Sometimes: 4.5 hours is fine, but 4.5 students isn’t."], ["An answer less than 0 fits the story.", "s", "Sometimes: a temperature can be below 0, but a length can’t."], ["4.2 is rounded to 4.", "s", "Sometimes: with $4.20 for $1 pens you can buy 4. But 4.2 buses means 5."],
  ["Putting the number back into your equation shows that the equation fits the story.", "n", "Never: it only shows that the solving is right. Check the story too."], [`${mF("3x")} means 3 more than ${mF("x")}.`, "s", `Sometimes true as amounts: only when ${mF("x")} is 1.5. It means 3 times ${mF("x")}.`], ["You can solve a story’s equation by doing something to one side only.", "n", "Never: then the sides wouldn’t be the same any more."]
].filter(z => !/means 3 more/.test(z[0]));
function sfAsn(){ return asnQ({ cat:"sf-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, SFA, 3); }

/* ---------- what went wrong? ---------- */
const ctxS = (k, l) => { const q = tryQ(() => WE.mkSt(k), z => { const Z = ZQ(z); return isInt(Z.v) && z.ctx !== "number"; }); return q ? ZQ(q) : null; };
const SFM = {
  thing:() => { const D = pick([["Tickets are all the same price.", "tickets", "the price of one ticket"], ["Every box has the same number of eggs in it.", "eggs", "the number of eggs in a box"], ["All the planks are the same length.", "planks", "the length of one plank"]]); return { q:`Let ${LX()} be the ${D[1]}.`, pre:`${D[0]}`, ask:"What is wrong with that?", L:[[`It doesn’t say which number ${LX()} is`], [`It should be ${LX(D[1][0])} for ${D[1]}`, "Any letter will do. What it stands for is what matters."], [`You can’t use a letter in a story`, "You can. It is a name for a number you don’t know yet."]], w:`${LX()} has to stand for a number, such as ${D[2]}.` }; },
  sum:() => { const Z = ctxS(pick(["once", "add"])); if(!Z) return null; const n = Z.n, a = n.a || 1; return { q:`Something is added, so I add: ${nbH(`${vs(n.c)} + ${vs(n.b)} = ${vs(n.c + n.b)}`)}.`, pre:stT(Z), L:[[`The ${vs(n.b)} is already in the ${vs(n.c)}`], [`${vs(n.c)} + ${vs(n.b)} isn’t ${vs(n.c + n.b)}`, "The sum is right. It is the wrong sum."], ["There is no way to know without a bar", "A bar or an equation helps, but it can be worked out without one."]], w:`${vs(n.c)} is the whole amount, with the ${vs(n.b)} in it. Take ${vs(n.b)} away to find ${a > 1 ? `what ${EX(nX(a))} is` : `what ${LX()} is`}.` }; },
  each:() => { const k = pick(["once", "each"]), Z = ctxS(k); if(!Z) return null; const W = WE.wrongE(Z)[0]; return { q:EQ(W[0]), pre:`${stT(Z)} ${letS(Z)}`, ask:"What is wrong with the equation?", L:[[W[1].replace(/\.$/, "")], [`${vs(Z.n.c)} should be on the left`, "An equation can be written either way round."], ["It should be solved first", "The equation comes first. Then it is solved."]], w:barW(Z) }; },
  stop:() => { const Z = ctxS(pick(["more", "ages"])); if(!Z) return null; return { q:`${XV(Z.v)}, so the answer is ${Z.un(Z.v)}.`, pre:`${stT(Z)} ${Z.ask} ${letS(Z)}`, L:[[`${LX()} is ${short1(Z.xw)}, not what the question asks`], [`${XV(Z.v)} is the wrong number`, `It is right: put it back in ${EQ(Z.s)}.`], ["The answer has to be more than one number", "The question asks for one number."]], w:`${LX()} is ${short1(Z.xw)}. The question asks for something else: ${Z.un(Z.ans)}.` }; },
  side:() => { const l = rnd(6, 9), w = rnd(2, 5), P = 2 * (l + w); return { q:mF(`${P} = 2${l} + 2w`, "w"), pre:`${mF("P = 2l + 2w")}. A rectangle is ${l} m long, and its perimeter is ${P} m.`, L:[[`${mF("2l")} means ${nbH(`2 × ${l}`)}, not the digits side by side`], [`${P} should go in place of ${mF("w")}`, `${P} m is the perimeter, and that is ${mF("P")}.`], [`There should only be one ${mF("w")}`, "A rectangle has two widths."]], w:`${mF("l")} is ${l}, so ${mF("2l")} is ${nbH(`2 × ${l} = ${2 * l}`)}. The line should be ${mF(`${P} = ${2 * l} + 2w`, "w")}.` }; },
  halfT:() => { const b = 2 * rnd(3, 6), h = rnd(3, 9), A = b * h / 2; if(b === h) return null; return { q:`${mF(`${A} = ${b}h`, "h")}, so ${mF("h", "h")} is ${VN(A / b)} cm.`, pre:`A triangle has an area of ${A} cm² and a base of ${b} cm.`, L:[["The ½ is missing"], [`${A} is the height`, `${A} cm² is an area, so it goes in place of ${mF("A")}.`], [`It should be ${b} + h`, "The base and the height are multiplied."]], w:`${mF("A = ½bh")}, so ${mF(`${A} = ${b / 2}h`, "h")}, and ${mF("h", "h")} is ${h} cm.` }; },
  round:() => { const k = pick([40, 60]), m = rnd(2, 4), r = k / 4, n = m * k + r; return { q:`${nbH(`${n} ÷ ${k} = ${vs(n / k)}`)}, so they need ${m} buses.`, pre:`${n} students are going on a trip, and each bus has ${k} seats.`, L:[[`${m} buses leave ${r} students behind`], [`They need ${m + 2} buses`, `${m + 1} buses have ${k * (m + 1)} seats, and that is enough.`], [`They need ${vs(n / k)} buses`, "A bus can’t come in parts."]], w:`${m} buses have ${m * k} seats. ${cap(wordN(m + 1))} buses have ${(m + 1) * k}, so they need ${m + 1}. The story decides which way to round.` }; },
  odd:() => { const b = rnd(3, 6), m = rnd(22, 28), n = 4 * m + b + pick([1, 2]), v = (n - b) / 4; return { q:`${XV(v)}, so there are ${m} students in each class.`, pre:`Four classes, all the same size, and ${b} teachers go to a play. There are ${n} people. ${EQ(`4x + ${b} = ${n}`)}.`, L:[[`${m} in each class makes ${4 * m + b} people, not ${n}`], [`It should be rounded up to ${m + 1}`, `${m + 1} in each class makes ${4 * m + 4 + b} people, not ${n}.`], ["The equation was solved wrongly", `${XV(v)} is right for the equation.`]], w:`The total has to be exactly ${n}. No whole number fits, so a number in the story is wrong.` }; },
  chk:() => { const Z = ctxS("each"); if(!Z) return null; const A = WE.wrongE(Z)[0], v = WE.solX(WE.mkL(A[0])); if(v == null || !isInt(r6(v * 100)) || v <= 0) return null; return { q:`I put ${VN(v)} back into ${EQ(A[0])}, and both sides are the same. So it is right.`, pre:`${stT(Z)} ${letS(Z)}`, ask:"What did the check miss?", L:[["The equation doesn’t fit the story"], ["The equation wasn’t solved properly", `It was: ${XV(v)} makes both sides the same.`], ["Nothing. The answer is right", `Do what the story says with ${VN(v)}: it doesn’t come to ${Z.un(Z.n.c)}.`]], w:`${A[1]} The story says ${EQ(Z.s)}, and ${XV(Z.v)}. Check in the story, not only in the equation.` }; }
};
const sfMis = misQ("sf-mis", SFM, { sweet:["thing", "sum", "side"], mild:["each", "sum", "halfT", "round"], medium:["each", "stop", "halfT", "round", "side"], spicy:["stop", "odd", "chk", "chk"] });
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
