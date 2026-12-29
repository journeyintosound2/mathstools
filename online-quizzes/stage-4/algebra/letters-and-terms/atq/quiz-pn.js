/* =====================================================================
   STAGE 4 ALGEBRAIC TECHNIQUES — STUDENT QUIZZES (2026-12-29)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/algebra-quiz/parts/*.js, what the papers of the equations
   family share (tools/equations-quiz/parts), the card, the marking and the
   page of the linear family (tools/linear-quiz/parts), the maths box
   (tools/quiz-frame/mathbox) and the engines of the teaching tools What
   Can n Be? (ENG.wn), How Would You Say It? (ENG.hw) and Does the Order
   Matter? (ENG.om), cut and wrapped by engines.py. Fix an engine in its
   tool (or in tools/relate), then re-run tools/algebra-quiz/build.py.

   One engine (window.ATQ.scope): Pronumerals, Words and Patterns (pn) and
   Multiplying, Dividing and Mixed Operations (md). Each runs Sweet to
   Spicy, ten questions. Stage 4: MA4-ALG-C-01.

   Answers are chosen at Sweet and Mild, and typed in the maths box from
   Medium. Any right expression is right: it is tested with numbers, never
   compared with ours. One that is right but could be shorter gets a nudge.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, or for one like
   it, with Show me ▸ / ◀. Before checking it stops short of the answer;
   after checking the whole story unlocks. Sweet and Mild: beside the
   question. Medium: the figure alone, and the steps on request (recorded).
   Spicy: the figure alone; the steps only after checking.

   Only the FIRST check scores; an unfinished check, or a nudge, is free;
   Next on an unanswered question counts as wrong. Nothing typed, built
   or chosen is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"pn", tool:"pronumerals-words-and-patterns-student-quiz", title:"Pronumerals, Words and Patterns", short:"Letters and Words", mastery:"pronumerals-words-and-patterns" }, window.ATQ || {});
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
ENG.al = (function(){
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

  const up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* ================= relate/letters.js: a letter stands for a number (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js. An expression is a string, as a class writes it: "3n + 2", "2n^2", "n/4", "{n + 3}/{2}", "4(n + 1)", "3 × n".
     Unlike equ.js it knows powers, two letters side by side (ab) and an expression written in full (3 × a × b).
       writing    AX(s) for the page, AX(s, { L:{ n:5 } }) with numbers put in: 3 × 5 + 2 · axT(s) plain words · axB(s) for a board label, axS(sp, key, x, y, s, fs, o) on the board (with fractions), axW its width
                  the first letter of a question is purple; the letters in LET2 are teal
       values     vA(s, { n:5 }) what it is worth · letA(s) its letters · chkA(s) null, or what is wrong with something typed
       pictures   a state is a plain object, drawn on its way from A to B:
         stS   strips on a number line, to scale: { m:"st", L:{ n:5 }, lo, hi, M, rows:["n + 3", "8"], tr:[tried numbers], cmp, vals, scan:[from, to] }. A knob with the letter in it slides along the line; ✓ and ✗ stay under every number tried
         arS   rows of a letter: { m:"ar", S:[{ r:3, c:"n", cp:1, cut:0, t:"3n" }], L, W, H }: 3 rows of n, n rows of n, a bar of n cut into 4, with a line to slide n along when sl:{ lo, hi } is there
         shS   an expression that is written shorter: { m:"sh", T:"3:c ×:o n:a", ar }. Each sign has a name after the colon, so it knows where to go: "3:c n:a". A power is ^2:b, a fraction [n:a|4:d]:bar
         caS   the terms of an expression on cards: { m:"ca", T:["5x", "−3", "+2y"], cut, hi:"t" | "c" | "k", L }
       hands      G.sl = the line and its knobs, set by the picture that has one · slAt(p) the letter and its place under a finger */
  const LET2 = new Set(), ATC = new Map(), HALF = { "½":.5, "¼":.25, "¾":.75, "⅓":1 / 3, "⅕":.2 };
  function AT(src){
    if(Array.isArray(src)) return src; let r = ATC.get(src); if(r) return r;
    const s = String(src).replace(/[\u2013\u2014-]/g, "\u2212").replace(/\*/g, "×"); let i = 0;
    const one = () => { const c = s[i]; if(HALF[c]){ i++; return { k:"n", s:c }; } if(/[\d.]/.test(c)){ const m = /^\d*\.?\d+/.exec(s.slice(i)); i += m ? m[0].length : 1; return { k:"n", s:m ? m[0] : "0" }; } if(/[a-zA-Z]/.test(c)){ i++; return { k:"x", s:c }; } if(c === "^"){ i += 2; return { k:"^", s:s[i - 1] }; } return null; };
    const den = () => { if(s[i] === "{"){ i++; const b = seq("}"); i++; return b; } const b = []; while(i < s.length && /[\d.a-zA-Z^]/.test(s[i])) b.push(one()); return b; };
    function seq(stop){ const O = []; while(i < s.length && s[i] !== stop){ const c = s[i]; if(c === " "){ i++; continue; } const t = one(); if(t){ O.push(t); continue; } i++;
      if(c === "{"){ const a = seq("}"); i++; if(s[i] === "/"){ i++; O.push({ k:"f", a, b:den() }); } else O.push(...a); }
      else if(c === "/"){ const a = []; while(O.length && /[nx^]/.test(O[O.length - 1].k)) a.unshift(O.pop()); O.push({ k:"f", a, b:den() }); }
      else if(c === "(" || c === ")") O.push({ k:c }); else if(c === "?") O.push({ k:"?" }); else O.push({ k:"o", s:c }); } return O; }
    r = seq(""); ATC.set(src, r); return r;
  }
  const isBin = (T, i) => { const p = T[i - 1]; return !!p && p.k !== "o" && p.k !== "("; }, endsF = z => z && /[nxvf^)]/.test(z.k), startsF = z => z && /[xvf(]/.test(z.k);
  /* numbers in place of the letters: the × that wasn’t written comes back */
  function putA(src, L){
    const T = AT(src).map(z => z.k === "x" && L[z.s] != null ? { k:"v", s:vs(L[z.s], 4), n:L[z.s], of:z.s } : z.k === "f" ? { k:"f", a:putA(z.a, L), b:putA(z.b, L) } : z), O = [];
    /* what is written side by side after a ÷ is one number: 6x ÷ 2x is 6 × 5 ÷ (2 × 5) */
    const op1 = {}, cl1 = {}; T.forEach((z, i) => { if(z.k !== "o" || z.s !== "÷") return; let j = i + 1, d = 0, n = 0; for(; j < T.length; j++){ const y = T[j]; if(y.k === ")" && !d || y.k === "o" && !d) break; if(!d && y.k !== "^" && y.k !== ")") n++; if(y.k === "(") d++; if(y.k === ")") d--; } if(n > 1){ op1[i + 1] = 1; cl1[j - 1] = 1; } });
    T.forEach((z, i) => { const p = T[i - 1]; if(op1[i]) O.push({ k:"(" }); if(p && endsF(p) && (startsF(z) || z.k === "n" && p.k !== "n")) O.push({ k:"o", s:"×" }); O.push(z.k === "v" && z.n < 0 && (i || T[1] && T[1].k === "^") ? { k:"v", s:`(${z.s})`, of:z.of } : z); if(cl1[i]) O.push({ k:")" }); }); return O;
  }
  const lc = l => LET2.has(l) ? "yL" : "xL", lcB = l => LET2.has(l) ? "t" : "p";
  const axH0 = T => T.map((z, i) => z.k === "x" ? `<i class="lv ${lc(z.s)}">${z.s}</i>` : z.k === "v" ? `<b class="xV ${lc(z.of)}">${z.s}</b>` : z.k === "^" ? `<sup>\u200b${z.s}</sup>` : z.k === "f" ? FR((z.a.length > 1 ? "\u200b" : "") + axH0(z.a), (z.b.length > 1 ? "\u200b" : "") + axH0(z.b)) : z.k === "?" ? `<span class="gapB"></span>` : z.k === "o" ? isBin(T, i) ? ` ${esc(z.s)} ` : esc(z.s) : z.k === "n" ? z.s : z.k).join("");
  const AXc = new Map(), AX = (s, o) => { if(o && o.L) return `<span class="nw eqn">${axH0(putA(s, o.L))}</span>`; const k = s + "|" + [...LET2].join(""); let h = AXc.get(k); if(!h){ h = `<span class="nw eqn">${axH0(AT(s))}</span>`; AXc.set(k, h); } return h; };
  const axT0 = T => T.map((z, i) => z.k === "^" ? { 2:"²", 3:"³" }[z.s] || "^" + z.s : z.k === "f" ? `${z.a.length > 1 && z.a.some(y => y.k === "o") ? `(${axT0(z.a)})` : axT0(z.a)}/${axT0(z.b)}` : z.k === "?" ? "☐" : z.k === "o" ? isBin(T, i) ? ` ${z.s} ` : z.s : z.s || z.k).join(""), axT = s => axT0(AT(s));
  /* what it is worth */
  function vA(src, L){
    const T = AT(src); let i = 0; L = L || {};
    const atom = () => { const z = T[i++]; if(!z) return NaN; if(z.k === "n") return HALF[z.s] || +z.s; if(z.k === "x") return L[z.s] == null ? NaN : L[z.s]; if(z.k === "f") return vA(z.a, L) / vA(z.b, L); if(z.k === "("){ const v = sum(); i++; return v; } return NaN; };
    const pow = () => { let v = atom(); while(T[i] && T[i].k === "^") v = Math.pow(v, +T[i++].s); return v; };
    const prod = () => { let v = pow(); for(;;){ const z = T[i]; if(!z) break; if(z.k === "o" && z.s === "×"){ i++; v *= pow(); } else if(z.k === "o" && z.s === "÷"){ i++; let d = pow(); while(T[i] && /[xf(n]/.test(T[i].k)) d *= pow(); v /= d; } else if(/[xf(n]/.test(z.k)) v *= pow(); else break; } return v; };
    const sum = () => { let s = 1, v; if(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)) s = T[i++].s === "+" ? 1 : -1; v = s * prod(); while(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)){ const g = T[i++].s === "+" ? 1 : -1; v += g * prod(); } return v; };
    return r6(sum());
  }
  function letA(src, S1){ S1 = S1 || []; AT(src).forEach(z => { if(z.k === "x" && !S1.includes(z.s)) S1.push(z.s); if(z.k === "f"){ letA(z.a, S1); letA(z.b, S1); } }); return S1; }
  /* something a class typed: null when it can be read */
  function chkA(src){
    const s = String(src).trim(), D = "Something is missing. Check the signs and the brackets."; if(!s) return "Type something first."; const bad = /[^\da-zA-Z\s+\-\u2212\u2013×*÷/().^²³]/.exec(s); if(bad) return `“${bad[0]}” can’t be used here. Use letters, numbers, + − × ÷ and brackets.`; if(/[a-zA-Z]{3,}/.test(s)) return "Use a letter for each number, not a word."; if(/\^(?![2-9])/.test(s) || /\^\d\d/.test(s)) return "Use a power from 2 to 9.";
    let d = 0; for(const c of s){ if(c === "(") d++; if(c === ")" && --d < 0) return "There is a bracket too many."; } if(d) return "A bracket isn’t closed."; if(/\(\s*\)/.test(s)) return D; const T = AT(tidyA(s)), Z = {}; letA(T).forEach(l => { Z[l] = 1.37; });
    for(let i = 0; i < T.length; i++){ const z = T[i], p = T[i - 1], n = T[i + 1]; if(z.k === "o" && (!n || n.k === "o" || n.k === ")")) return D; if(z.k === "o" && !isBin(T, i) && !/[\u2212+]/.test(z.s)) return D; if(z.k === "^" && !endsF(p)) return D; if(z.k === "f" && (!z.a.length || !z.b.length)) return D; if(z.k === "n" && p && p.k === "n") return "Put a sign between the numbers, such as × or +."; } if(!isFinite(vA(T, Z))) return D; return null;
  }
  /* ² and ³ as ^2 and ^3, and / in a sum as a fraction bar */
  const tidyA = s => String(s).trim().replace(/²/g, "^2").replace(/³/g, "^3").replace(/\*/g, "×").replace(/[-\u2013]/g, "\u2212").replace(/\)\s*\/\s*\(/g, ")÷(").replace(/\(([^()]*)\)\s*\/\s*(\d+|[a-zA-Z])/g, "{$1}/{$2}").replace(/\s*\/\s*/g, "/");


  /* ================= relate/words.js: words that say what happens to a number, and the expression for them (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js. A sentence is read into a tree; the tree is written as an expression, worked out, or drawn.
       trees      a leaf { v:5 | "n", w:[words] } · a node { o:"+" | "−" | "×" | "÷", a, b, w:[words] }, in the order the maths is written: “5 less than n” is − with a = n and b = 5. w is where it was said
       reading    readW("5 less than n") → { T:[trees that mean different things], K:[words] } or { err }. Two trees: the sentence can be read in two ways
       writing    exW(tree) the short way, for AX: "3(n + 5)" · fuW(tree) in full: "3 × (n + 5)" · tkW2(tree, { full, L }) for the board: each part keeps the name of its word · evW(tree, L) what it is worth
       saying     PH: the ways to say one step · sayW(kind, c, b, l) every clear way to say an + b, a(n + b), n/a + b …, for a letter l
       pictures   a state is a plain object, drawn on its way from A to B:
         wdS   a sentence, the expression under it with a thread from each word to its part, and strips under that: { m:"wd", s:"5 less than n", i:0 (which reading), L:{ n:20 }, nm:1 numbers in place of the letter, x:0 | 1 the expression is there, full:1, rows:[{ e:"n" }, { e:"n − 5", v:1, cut }], M, sl:{ lo, hi } }
         odS   the same two steps in two orders: { m:"od", c:3, b:2, s:"+" | "−", dv, L, nm, up:[0..2, 0..2] how far each chain has come, rw, ex, df, sl }
         scS   sentences on cards: { m:"sc", S:[…], V:[expressions] or null, L, out:[…], hi }
         ptS   an expression as a pattern, a column for each n: { m:"pt", E:["3n + 2"], N:4, up:4, df, far:10, T:1 } */
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], PARTN = { half:2, third:3, quarter:4, fifth:5, sixth:6, eighth:8, tenth:10 }, MULN = { double:2, twice:2, triple:3 };
  const leafW = (v, i) => ({ v, w:[i] }), nodeW = (o, a, b, ...w) => ({ o, a, b, w }), isLf = e => e.v != null;
  const evW = (e, L) => isLf(e) ? typeof e.v === "number" ? e.v : L[e.v] : ((a, b) => e.o === "+" ? a + b : e.o === "−" ? a - b : e.o === "×" ? a * b : a / b)(evW(e.a, L), evW(e.b, L));
  const numW = e => isLf(e) && typeof e.v === "number", sumW = e => !isLf(e) && /[+−]/.test(e.o), letsW = (e, S1) => { S1 = S1 || []; if(isLf(e)){ if(typeof e.v !== "number" && !S1.includes(e.v)) S1.push(e.v); } else { letsW(e.a, S1); letsW(e.b, S1); } return S1; };
  const opsW = e => isLf(e) ? 0 : 1 + opsW(e.a) + opsW(e.b), hasD = e => !isLf(e) && (e.o === "÷" || hasD(e.a) || hasD(e.b));

  /* ---------------- reading a sentence ---------------- */
  function readW(src){
    const K = String(src).trim().replace(/[.!?]+$/, "").replace(/’/g, "'").split(/\s+|(?=,)/).filter(Boolean), W = K.map(k => k.toLowerCase()), N = W.length, wd = i => W[i];
    if(!N) return { err:"Type a sentence first." };
    const bad = K.find(k => /[^\w.,'%$-]/.test(k)); if(bad) return { err:`Use words here, not “${esc(bad)}”. For example, 5 less than n.` };
    const val = i => { const w = wd(i); if(/^\d+(\.\d+)?$/.test(w)) return +w; const n = NUMW.indexOf(w); return n > 0 ? n : /^[a-z]$/.test(w) && !(w === "a" && /^(half|third|quarter|fifth|sixth|eighth|tenth|number)$/.test(wd(i + 1) || "")) ? w : null; };
    const at = (i, ...w) => w.every((z, j) => wd(i + j) === z), memo = new Map();
    /* the ways to read words i to j as a number. weak: it has a “more than” or a “less than” that isn’t inside anything */
    function ex(i, j){
      if(i >= j) return []; const key = i + "/" + j; if(memo.has(key)) return memo.get(key); const O = []; memo.set(key, O); const put = (t, weak) => O.push({ t, weak:!!weak });
      if(j - i === 1){ const v = val(i); if(v != null) put(leafW(v, i)); return O; }
      if(at(i, "the") || at(i, "a") && !/^(sum|product)$/.test(wd(i + 1)) && PARTN[wd(i + 1)]) ex(i + 1, j).forEach(z => put(z.t, z.weak));
      if(MULN[wd(i)]) ex(at(i + 1, "of") ? i + 2 : i + 1, j).forEach(z => put(nodeW("×", { v:MULN[wd(i)], w:[i] }, z.t, i), 0));
      { const k = at(i, "one") && PARTN[wd(i + 1)] ? i + 1 : i, p = PARTN[wd(k)]; if(p && (at(k + 1, "of") || p === 2 && k === i)) ex(at(k + 1, "of") ? k + 2 : k + 1, j).forEach(z => put(nodeW("÷", z.t, { v:p, w:[k] }, k), 0)); }
      if((at(i, "sum") || at(i, "product")) && at(i + 1, "of")) for(let k = i + 3; k < j - 1; k++) if(wd(k) === "and") ex(i + 2, k).forEach(a => ex(k + 1, j).forEach(b => put(nodeW(at(i, "sum") ? "+" : "×", a.t, b.t, i), 0)));
      const inf = (k, n, f, lw, rw) => { const A = ex(i, k), B = A.length ? ex(k + n, j) : []; A.forEach(a => { if(a.weak && !lw) return; B.forEach(b => put(f(a.t, b.t, k), rw || b.weak)); }); };
      for(let k = i + 1; k < j - 1; k++){
        const w = wd(k), w2 = wd(k + 1);
        if(w === "plus") inf(k, 1, (a, b, q) => nodeW("+", a, b, q)); if(w === "minus") inf(k, 1, (a, b, q) => nodeW("−", a, b, q)); if(w === "times") inf(k, 1, (a, b, q) => nodeW("×", a, b, q));
        if(w === "take" && w2 === "away") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if((w === "lots" || w === "groups") && w2 === "of") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1));
        if(w === "multiplied" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1)); if(w === "divided" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("÷", a, b, q, q + 1));
        if(w === "increased" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("+", a, b, q, q + 1)); if((w === "decreased" || w === "reduced") && w2 === "by") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if(w === "more" && w2 === "than") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1), 0, 1); if((w === "less" || w === "fewer") && w2 === "than") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1), 0, 1);
        if(w === "added" && w2 === "to") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1)); if(w === "subtracted" && w2 === "from") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1));
      }
      return O;
    }
    const T = z => z.map(y => y.t), pairs = (i, j, sep, f) => { const O = []; for(let k = i + 1; k < j - 1; k++) if(wd(k) === sep) T(ex(i, k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(f(a, b)))); return O; };
    /* an instruction: add 5 to n */
    function imp(i, j){
      if(at(i, "add")) return pairs(i + 1, j, "to", (a, b) => nodeW("+", b, a, i)); if(at(i, "subtract")) return pairs(i + 1, j, "from", (a, b) => nodeW("−", b, a, i));
      if(at(i, "take", "away")) return pairs(i + 2, j, "from", (a, b) => nodeW("−", b, a, i, i + 1));
      if(at(i, "take")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(wd(k) === "from"){ const aw = wd(k - 1) === "away"; T(ex(i + 1, aw ? k - 1 : k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(nodeW("−", b, a, i, ...(aw ? [k - 1] : []))))); } return O; }
      if(at(i, "multiply")) return pairs(i + 1, j, "by", (a, b) => nodeW("×", a, b, i)); if(at(i, "divide")) return pairs(i + 1, j, "by", (a, b) => nodeW("÷", a, b, i));
      if(at(i, "increase")) return pairs(i + 1, j, "by", (a, b) => nodeW("+", a, b, i)); if(at(i, "decrease") || at(i, "reduce")) return pairs(i + 1, j, "by", (a, b) => nodeW("−", a, b, i));
      if(at(i, "share")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(/^(between|among)$/.test(wd(k))){ const e = /^(people|friends|students)$/.test(wd(j - 1)) ? j - 1 : j, q = wd(k - 1) === "equally" ? k - 1 : k; T(ex(i + 1, q)).forEach(a => T(ex(k + 1, e)).forEach(b => O.push(nodeW("÷", a, b, i)))); } return O; }
      if(at(i, "halve")) return T(ex(i + 1, j)).map(a => nodeW("÷", a, { v:2, w:[i] }, i)); return [];
    }
    /* what happens next: then add 2 */
    function nxt(i, j, P){
      const X = (a, f) => T(ex(a, j)).flatMap(b => P.map(p => f(p, b))), it = wd(i + 1) === "it" ? 1 : 0;
      if(at(i, "add") || at(i, "plus")) return X(i + 1, (p, b) => nodeW("+", p, b, i)); if(at(i, "subtract") || at(i, "minus")) return X(i + 1, (p, b) => nodeW("−", p, b, i));
      if(at(i, "take", "away")) return X(i + 2, (p, b) => nodeW("−", p, b, i, i + 1)); if(at(i, "take") && wd(j - 1) === "away"){ return T(ex(i + 1, j - 1)).flatMap(b => P.map(p => nodeW("−", p, b, i, j - 1))); }
      if(at(i, "multiply") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("×", p, b, i)); if(at(i, "times")) return X(i + 1, (p, b) => nodeW("×", p, b, i));
      if(at(i, "divide") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("÷", p, b, i)); if(at(i, "divided", "by")) return X(i + 2, (p, b) => nodeW("÷", p, b, i, i + 1));
      if((at(i, "double") || at(i, "triple") || at(i, "halve")) && (j === i + 1 || j === i + 2 && it)) return P.map(p => nodeW(at(i, "halve") ? "÷" : "×", p, { v:at(i, "triple") ? 3 : 2, w:[i] }, i)); return [];
    }
    /* cut at commas and at “then” */
    const S1 = []; let s0 = 0, i = 0; while(i <= N){ if(i === N || wd(i) === "," || wd(i) === "then" || wd(i) === "and" && wd(i + 1) === "then"){ if(i > s0) S1.push([s0, i]); while(i < N && (wd(i) === "," || wd(i) === "then" || wd(i) === "and")) i++; s0 = i; if(i >= N) break; continue; } i++; }
    if(!S1.length) return { err:"Type a sentence first." };
    let P = T(ex(...S1[0])).concat(imp(...S1[0])); for(const [a, b] of S1.slice(1)){ if(!P.length) break; P = nxt(a, b, P); }
    if(!P.length) return { err:null };
    const L1 = {}, L2 = {}, U = []; P.forEach(t => letsW(t).forEach((l, q) => { L1[l] = 7.31 + q * 3.17; L2[l] = 2.93 + q * 1.71; })); const sg = t => [evW(t, L1), evW(t, L2)].map(v => isFinite(v) ? v.toFixed(6) : "x").join(); const seen = new Set(); P.sort((a, b) => opsW(a) - opsW(b)).forEach(t => { const k = sg(t); if(!seen.has(k)){ seen.add(k); U.push(t); } });
    return { T:U, K };
  }

  /* ---------------- writing it ---------------- */
  const lfW = (e, L) => typeof e.v === "number" ? vs(e.v) : L ? vs(L[e.v]) : e.v;
  /* the number in front, then the letter */
  const cxW = e => numW(e.b) && !numW(e.a) ? [e.b, e.a] : [e.a, e.b];
  function exW(e){
    if(isLf(e)) return lfW(e); if(e.o === "+") return `${exW(e.a)} + ${exW(e.b)}`; if(e.o === "−") return `${exW(e.a)} − ${sumW(e.b) ? `(${exW(e.b)})` : exW(e.b)}`;
    if(e.o === "÷"){ const a = exW(e.a), b = exW(e.b); return sumW(e.a) || !isLf(e.b) || a.length > 1 && !/^\d+$/.test(a) ? `{${a}}/{${b}}` : `${a}/${b}`; }
    const [c, x] = cxW(e); if(numW(c) && numW(x)) return `${exW(c)} × ${exW(x)}`; if(sumW(x)) return `${sumW(c) ? `(${exW(c)})` : exW(c)}(${exW(x)})`; if(sumW(c)) return `${exW(x)}(${exW(c)})`; if(isLf(c) && isLf(x)) return c.v === x.v ? `${c.v}^2` : exW(c) + exW(x); return `${exW(c)} × ${exW(x)}`;
  }
  const brW = (e, p) => !isLf(e) && (p === "×" ? sumW(e) || e.o === "÷" : p === "÷1" ? sumW(e) : p === "÷2" ? !isLf(e) : p === "−2" ? sumW(e) : false);
  function fuW(e, L){ if(isLf(e)) return lfW(e, L); const f = (z, p) => brW(z, p) ? `(${fuW(z, L)})` : fuW(z, L); return e.o === "+" || e.o === "−" ? `${fuW(e.a, L)} ${e.o} ${f(e.b, e.o === "−" ? "−2" : "")}` : e.o === "×" ? `${f(e.a, "×")} × ${f(e.b, "×")}` : `${f(e.a, "÷1")} ÷ ${f(e.b, "÷2")}`; }
  /* for the board: every part has the place of its word in its name. full: every sign is written, in the order it was said */
  function tkW2(e, o){
    o = o || {}; const lf = z => `${lfW(z, o.L)}:v${z.w[0]}`, op = z => `o${z.w[0]}`, br = (z, go) => go ? `(:l${op(z)} ${f(z)} ):r${op(z)}` : f(z);
    function f(z){
      if(isLf(z)) return lf(z); if(z.o === "+" || z.o === "−") return `${f(z.a)} ${z.o}:${op(z)} ${br(z.b, z.o === "−" && sumW(z.b))}`;
      if(z.o === "÷") return o.full ? `${br(z.a, brW(z.a, "÷1"))} ÷:${op(z)} ${br(z.b, brW(z.b, "÷2"))}` : `[${f(z.a)}|${f(z.b)}]:${op(z)}`;
      if(o.full) return `${br(z.a, brW(z.a, "×"))} ×:${op(z)} ${br(z.b, brW(z.b, "×"))}`; const [c, x] = cxW(z), s = isLf(c) && isLf(x) && !(numW(c) && numW(x)) || sumW(x) || sumW(c); return sumW(c) ? `${f(x)} ${br(c, 1)}` : s ? `${f(c)} ${br(x, sumW(x))}` : `${f(c)} ×:${op(z)} ${f(x)}`;
    }
    return f(e);
  }

  /* ---------------- the ways to say one step. {c} a number, {n} the letter ---------------- */
  const PH = {
    "+":["{c} more than {n}", "add {c} to {n}", "{n} plus {c}", "the sum of {n} and {c}", "{n} increased by {c}"],
    "−":["{c} less than {n}", "{n} take away {c}", "take {c} away from {n}", "subtract {c} from {n}", "{n} minus {c}", "{n} decreased by {c}"],
    "r−":["{n} less than {c}", "{c} take away {n}", "take {n} away from {c}", "subtract {n} from {c}", "{c} minus {n}"],
    "×":["{c} times {n}", "multiply {n} by {c}", "{c} groups of {n}", "the product of {c} and {n}"],
    "÷":["{n} divided by {c}", "divide {n} by {c}"],
    "r÷":["{c} divided by {n}", "divide {c} by {n}"] }, PARTW2 = { 2:"half", 3:"third", 4:"quarter", 5:"fifth", 10:"tenth" };
  const fillW = (s, c, l) => s.replace(/\{c\}/g, vs(c)).replace(/\{n\}/g, l), ptW = c => PARTW2[c] ? c === 2 ? "half of {n}" : `a ${PARTW2[c]} of {n}` : null;
  const phW = (o, c) => [...(o === "×" && c === 2 ? ["double {n}", "twice {n}"] : o === "×" && c === 3 ? ["triple {n}"] : o === "÷" && PARTW2[c] ? [ptW(c)] : []), ...PH[o]];
  /* every clear way to say it. kind: "ab" an + b · "a(b" a(n + b) · "d+b" n/a + b · "(d" (n + b)/a · "r" b − an. b < 0 takes away */
  function sayW(kind, a, b, l){
    const B = Math.abs(b), pl = b > 0, x = s => fillW(s, a, l), t1 = x(`multiply {n} by {c}`), dv = x("divide {n} by {c}"), an = a === 2 ? `double ${l}` : `${a} times ${l}`, pn = PARTW2[a] ? x(ptW(a)) : null, ad = pl ? `add ${B}` : `take away ${B}`, st = pl ? `add ${B} to ${l}` : `take ${B} away from ${l}`;
    if(kind === "ab") return !b ? phW("×", a).map(x) : a === 1 ? phW(pl ? "+" : "−", B).map(s => fillW(s, B, l)) : [`${t1}, then ${ad}`, `${B} ${pl ? "more" : "less"} than ${an}`, `${an}, ${pl ? "plus" : "minus"} ${B}`, ...(a === 2 ? [`double ${l}, then ${ad}`] : [])];
    if(kind === "a(b") return [`${st}, then multiply by ${a}`, ...(a === 2 ? [`${st}, then double it`] : []), ...(pl ? [`${a === 2 ? "double" : `${a} times`} the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, times ${a}`];
    if(kind === "d+b") return [`${dv}, then ${ad}`, ...(pn ? [`${B} ${pl ? "more" : "less"} than ${pn}`, `${pn}, ${pl ? "plus" : "minus"} ${B}`] : [])];
    if(kind === "(d") return [`${st}, then divide by ${a}`, ...(a === 2 ? [`${st}, then halve it`] : []), ...(pl && pn ? [`${PARTW2[a] === "half" ? "half" : "a " + PARTW2[a]} of the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, divided by ${a}`];
    return [`take ${an} away from ${B}`, `subtract ${an} from ${B}`, `${B} minus ${an}`].slice(0, 2);   /* "r": b − an */
  }
  /* a sentence at the start of a line, and in a sentence with its letter as a letter */
  const upW = s => /^[a-z] /.test(s) && !/^a (half|third|quarter|fifth|sixth|eighth|tenth)/.test(s) ? s : up1(s), htW = s => String(s).split(/(\b[a-z]\b)/).map((z, i, A) => i % 2 && !(z === "a" && /^ (half|third|quarter|fifth|sixth|eighth|tenth|number|sentence|letter)/.test(A[i + 1] || "")) ? AX(z) : z).join("");

  /* ================= relate/terms.js: terms that are swapped, grouped, multiplied and divided (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js. A term is { p, q, v }: the fraction p/q in lowest terms, times the letters in v with their powers ({ a:1, b:2 } is ab²).
       working    tmN makes one · tmM, tmD multiply and divide two · tmS writes it short ("12ab", "{3y}/{2}") · readT("3a × 2 + 4a") its terms, each with its factors, or null · trV what one of those is worth as a term · colT like terms joined · poS a list of terms written out
       pictures   every state may have tx:[lines under the picture; [line, "g"] is an answer, [line, "r"] is a slip]
         rcS   a rectangle of squares that turns, or a bar of two parts that turns round: { m:"rc", op:"×" | "+", a, b, th:0 | 1, lt:["a", "b"] letters in place of numbers }
         prS   the same two things in both orders, side by side: { m:"pr", E:["a − b", "b − a"], L:{ a, b }, n:0 letters | 1 with numbers | 2 with values, sl:{ lo, hi }, tr:[pairs tried] }
         bxS   a box of cubes cut into slices: { m:"bx", d:[p, q, r], cut:0 | 1 | 2, gp:0 | 1 }
         blS   blocks that move: { m:"bl", l:"x", at:[[row, column] …], k:"xxg…" (x a block, g taken away, o ringed, . gone), rows, cols, num, L, lb:[[row, column, words]], bc:[[row, from, to, words]], sl }
         tiS   a rectangle cut into tiles: { m:"ti", p:3, q:2, la:"a", lb:"b", L, cut, nm:1 small squares, pl:1 the strips of 3a + 2a under it }
         faS   factors on tiles, in a row or over each other: { m:"fa", T:["4", "3", "x", "y"], B:["4", "2", "x"], pT, pB the places, mg:["12", "8"] before the numbers are split, dn:[pairs that are 1], rm, gr:[[from, to, words]] } */
  const gcdT = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const c = a % b; a = b; b = c; } return a || 1; };
  const tmN = (p, q, v) => { if(q < 0){ p = -p; q = -q; } const g = gcdT(p, q), V = {}; Object.keys(v || {}).sort().forEach(k => { if(v[k] && p) V[k] = v[k]; }); return { p:p / g, q:q / g, v:V }; };
  const tmX = (a, b, s) => { const v = Object.assign({}, a.v); Object.keys(b.v).forEach(k => { v[k] = (v[k] || 0) + s * b.v[k]; }); return s > 0 ? tmN(a.p * b.p, a.q * b.q, v) : tmN(a.p * b.q, a.q * b.p, v); }, tmM = (a, b) => tmX(a, b, 1), tmD = (a, b) => tmX(a, b, -1);
  const tmK = t => Object.keys(t.v).map(k => k + t.v[k]).join(""), ltS = v => Object.keys(v).map(k => v[k] === 1 ? k : `${k}^${v[k]}`).join("");
  function tmS(t, ns){ const P = {}, Q = {}; Object.keys(t.v).forEach(k => { if(t.v[k] > 0) P[k] = t.v[k]; else Q[k] = -t.v[k]; }); const n = Math.abs(t.p), a = ltS(P), b = ltS(Q), top = (n === 1 && a ? "" : n) + a, bot = (t.q === 1 ? "" : t.q) + b, s = t.p < 0 && !ns ? MINUS : ""; return bot ? `${s}{${top}}/{${bot}}` : s + top; }
  const stA = T => T.map(z => z.k === "f" ? `{${stA(z.a)}}/{${stA(z.b)}}` : z.k === "^" ? "^" + z.s : z.k === "o" ? ` ${z.s} ` : z.s || z.k).join("");
  function readT(src){
    const T = Array.isArray(src) ? src : AT(tidyA(src)), O = []; let sg = 1, F = null, op = "×", cur = null, ok = true;
    const endF = () => { if(cur){ F.push({ op, t:cur.t, s:cur.s }); cur = null; } };
    T.forEach((z, i) => { if(!ok) return;
      if(z.k === "o" && /[+\u2212]/.test(z.s)){ if(!isBin(T, i)){ if(cur || F && F.length) ok = false; if(z.s !== "+") sg = -sg; return; } endF(); if(!F || !F.length){ ok = false; return; } O.push({ sg, F }); F = null; op = "×"; sg = z.s === "+" ? 1 : -1; return; }
      if(z.k === "o"){ endF(); if(!/[×÷]/.test(z.s) || !F){ ok = false; return; } op = z.s; return; }
      if(!F) F = []; let m = null;
      if(z.k === "n" && /^\d+$/.test(z.s)) m = tmN(+z.s, 1); else if(z.k === "x") m = tmN(1, 1, { [z.s]:1 }); else if(z.k === "^" && cur){ let r = cur.l; for(let k = 1; k < +z.s; k++) cur.t = tmM(cur.t, r); cur.s += "^" + z.s; return; } else if(z.k === "f"){ const a = readT(z.a), b = readT(z.b); if(a && b && a.length === 1 && b.length === 1 && trV(b[0]).p) m = tmD(trV(a[0]), trV(b[0])); }
      if(!m){ ok = false; return; } const s = stA([z]); cur = cur ? { t:tmM(cur.t, m), s:cur.s + s, l:m } : { t:m, s, l:m }; });
    if(!ok) return null; endF(); if(!F || !F.length) return null; O.push({ sg, F }); return O;
  }
  const trV = z => { const t = z.F.reduce((a, f) => a ? f.op === "÷" ? tmD(a, f.t) : tmM(a, f.t) : f.t, null); return tmN(z.sg * t.p, t.q, t.v); };
  const colT = L => { const O = []; L.forEach(t => { const o = O.find(z => tmK(z) === tmK(t)); if(o){ const s = tmN(o.p * t.q + t.p * o.q, o.q * t.q, o.v); o.p = s.p; o.q = s.q; } else O.push(Object.assign({}, t)); }); return O.filter(t => t.p); };
  const poS = L => L.length ? L.map((t, i) => i ? `${t.p < 0 ? MINUS : "+"} ${tmS(t, 1)}` : tmS(t)).join(" ") : "0";


  /* ================= relate/rows.js: groups of a sum, as rows of bars that can be counted across or down (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js and terms.js.
       working    readB("2(x + 3) + 4x") the parts of an expression with brackets: [{ sg, o:term outside or null, P:[terms inside], t:term with no bracket }], or null when it can’t be read (one bracket in each part, none inside another) · exB its terms, expanded and not joined yet · vB what it is worth
       picture    rwS  { m:"rw", P:[pieces], k:"xxg…", L:{ x:10 }, … } and [lines under it] in tx
         a piece   { r:row, c:column, l:"x" } a bar as long as the letter · { r, c, n:4 } a bar of 4 · { r, c, n:2, neg:1 } a bar that is taken off the end of its row
         k         one character a piece: x there · g taken away · m missing (a dashed gap) · o ringed · . gone
         num       numbers in place of the letters · ga:1 the columns pulled apart (what was taken comes out on its own) · cl:1 the rows closed up into a rectangle, true to scale
         H         "x" or "3": one rectangle that high, in place of rows (x groups can’t be counted, so they are drawn closed)
         fl:1      turned round to the other side of 0: every bar is its opposite (zr:1 draws the 0 from the start)
         lb, rb    braces: [[first row, last row, words]] on the left and on the right · cb [[column, words, "g" | "r"]] under a column · ct [[column, words]] over it, hl the height · ar ["3x", "12"] what each column is, written across it when the rows are closed · gr:[rows with a ring]
         M         the longest the letter can be, so that nothing changes size when it slides · wl, wr the longest words beside it, kept free · W lengths that aren’t to scale · sl, hand a line to slide the letter on */
  function readB(src){
    const T = AT(tidyA(src)), C = [[]], G = [1]; let d = 0, bad = false; T.forEach((z, i) => { if(z.k === "(") d++; if(z.k === ")") d--; if(d < 0 || d > 1) bad = true; if(!d && z.k === "o" && /[+\u2212]/.test(z.s)){ if(isBin(T, i)){ C.push([]); G.push(z.s === "+" ? 1 : -1); } else if(z.s !== "+") G[G.length - 1] *= -1; } else C[C.length - 1].push(z); }); if(bad || d) return null; const O = [];
    for(let i = 0; i < C.length; i++){ const g = C[i]; if(!g.length) return null; const a = g.findIndex(z => z.k === "("); if(a < 0){ const t = readT(g); if(!t || t.length !== 1) return null; O.push({ sg:G[i], o:null, P:null, t:trV(t[0]) }); continue; }
      const e = g.findIndex(z => z.k === ")"), P = readT(g.slice(a + 1, e)), pre = g.slice(0, a), post = g.slice(e + 1); if(!P || g.slice(e + 1).some(z => z.k === "(")) return null; if(pre.length && pre[pre.length - 1].k === "o") { if(pre.pop().s !== "×") return null; } if(post.length && post[0].k === "^") return null; if(post.length && post[0].k === "o"){ if(post.shift().s !== "×") return null; }
      const oT = pre.concat(pre.length && post.length ? [{ k:"o", s:"×" }] : [], post); let o = tmN(1, 1); if(oT.length){ const t = readT(oT); if(!t || t.length !== 1 || t[0].F.some((f, j) => j && f.op === "÷")) return null; o = trV(t[0]); } O.push({ sg:G[i], o, P:P.map(trV), t:null }); }
    return O;
  }
  const tmC = (t, c) => tmN(t.p * c, t.q, t.v), exB = B => B.flatMap(z => z.P ? z.P.map(p => tmC(tmM(z.o, p), z.sg)) : [tmC(z.t, z.sg)]), vT1 = (t, L) => Object.keys(t.v).reduce((a, k) => a * Math.pow(L[k], t.v[k]), t.p / t.q), vB = (B, L) => r6(exB(B).reduce((a, t) => a + vT1(t, L), 0));

  /* where everything in one state stands. L is given, because it may be part-way */

  /* ================= relate/takeout.js: what every term is made of, and what can be taken out (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js, terms.js and rows.js.
       working    pfN(12) its prime factors · tlT("12x" as a term) its tiles · hcT(terms) the highest common factor · dvE(a, b) what is left when b is taken out of a, or null · shT(tiles, tiles of the factor) which tiles they are, and which are missing · fcL(term) every factor · fzE("12x + 18") { T, h, L, s:"6(2x + 3)" } · doneF("2(6x + 9)") is there nothing but 1 left in every term?
       pictures   every state may have tx:[lines under the picture; [line, "g"] is an answer, [line, "r"] is a slip]
         tlS   terms as rows of tiles: { m:"tl", Q:[["2", "2", "3", "x"], …] the tiles, lab:["12x", …] what they make, sg:["", "+"], f:[[0, 1], …] which tiles are the factor, st:0 laid out | 1 the factor ringed | 2 the factor lined up at the front | 3 written once, in front of the brackets, ms:[["2"], …] tiles that aren’t there, fl what is under the factor, rr:["6 × 2x", …] at the right, wr the longest of those }
         pkS   a pile that is dealt into equal rows: { m:"pk", K:[[12, "x"], [18, ""]], X:{ x:3 } how long a letter is, r:0 a pile (pr: how many deep) | rows, Wm the widest row and Rm the most rows in the question (so that nothing changes size), num, L, lb:"3 rows of `4x + 6`" }
         lsS   factor pairs, one under the other: { m:"ls", P:[["2", "3x"], …], on:how many are showing, hi:[ringed], q:1 the next one is a gap } */
  const pfN = n => { const O = []; for(let d = 2; d * d <= n; d++) while(n % d === 0){ O.push(d); n /= d; } if(n > 1) O.push(n); return O; };
  const tlT = t => { const O = pfN(Math.abs(t.p)).map(String); Object.keys(t.v).forEach(k => { for(let i = 0; i < t.v[k]; i++) O.push(k); }); return O.length ? O : ["1"]; };
  const hcT = T => { const g = T.reduce((a, t) => gcdT(a, t.p), 0), v = {}; Object.keys(T[0].v).forEach(k => { const m = Math.min(...T.map(t => t.v[k] || 0)); if(m > 0) v[k] = m; }); return tmN(g, 1, v); };
  const dvE = (a, b) => { const q = tmD(a, b); return q.q === 1 && Object.values(q.v).every(n => n > 0) ? q : null; };
  const shT = (Q, F) => { const U = Q.map(() => 0), I = [], M = []; F.forEach(s => { if(s === "1") return; const j = Q.findIndex((z, i) => !U[i] && z === s); if(j < 0) M.push(s); else { U[j] = 1; I.push(j); } }); return { f:I, ms:M }; };
  const fcL = t => { let L = [tmN(1, 1)]; const n = Math.abs(t.p), D = []; for(let d = 1; d <= n; d++) if(n % d === 0) D.push(d); L = D.map(d => tmN(d, 1)); Object.keys(t.v).forEach(k => { const O = []; for(let i = 0; i <= t.v[k]; i++) L.forEach(z => O.push(tmM(z, tmN(1, 1, { [k]:i })))); L = O; }); return L; };
  const pcE = (h, L) => `${tmS(h)}(${poS(L)})`;
  function fzE(e){ const R = readT(e); if(!R) return null; const T = R.map(trV), h = hcT(T), L = T.map(t => dvE(t, h)); return { T, h, L, one:h.p === 1 && !Object.keys(h.v).length, s:pcE(h, L) }; }
  const doneF = f => { const B = readB(f); if(!B || B.length !== 1 || !B[0].P) return false; const h = hcT(B[0].P); return h.p === 1 && !Object.keys(h.v).length; };
  return {
    get AT(){ return AT; },
    get ATC(){ return ATC; },
    get AX(){ return AX; },
    get AXc(){ return AXc; },
    get FR(){ return FR; },
    get GR(){ return GR; },
    get HALF(){ return HALF; },
    get LET2(){ return LET2; },
    get LV(){ return LV; },
    get MINUS(){ return MINUS; },
    get MULN(){ return MULN; },
    get NB(){ return NB; },
    get NUM(){ return NUM; },
    get NUMW(){ return NUMW; },
    get O(){ return O; },
    get PARTN(){ return PARTN; },
    get PH(){ return PH; },
    get PN(){ return PN; },
    get PT(){ return PT; },
    get PU(){ return PU; },
    get RAD(){ return RAD; },
    get SENT(){ return SENT; },
    get SQ(){ return SQ; },
    get VF(){ return VF; },
    get absR(){ return absR; },
    get asDec(){ return asDec; },
    get axH0(){ return axH0; },
    get axT(){ return axT; },
    get axT0(){ return axT0; },
    get brW(){ return brW; },
    get cap(){ return cap; },
    get chkA(){ return chkA; },
    get clamp(){ return clamp; },
    get colT(){ return colT; },
    get cxW(){ return cxW; },
    get decE(){ return decE; },
    get decS(){ return decS; },
    get dist(){ return dist; },
    get doneF(){ return doneF; },
    get dvE(){ return dvE; },
    get ease(){ return ease; },
    get endsF(){ return endsF; },
    get eqP(){ return eqP; },
    get esc(){ return esc; },
    get evW(){ return evW; },
    get exB(){ return exB; },
    get exW(){ return exW; },
    get exact(){ return exact; },
    get fcL(){ return fcL; },
    get fillW(){ return fillW; },
    get fuW(){ return fuW; },
    get fzE(){ return fzE; },
    get gcd(){ return gcd; },
    get gcdT(){ return gcdT; },
    get hasD(){ return hasD; },
    get hcT(){ return hcT; },
    get htW(){ return htW; },
    get isBin(){ return isBin; },
    get isInt(){ return isInt; },
    get isLf(){ return isLf; },
    get lc(){ return lc; },
    get lcB(){ return lcB; },
    get leafW(){ return leafW; },
    get lerp(){ return lerp; },
    get lerp2(){ return lerp2; },
    get letA(){ return letA; },
    get letsW(){ return letsW; },
    get lfW(){ return lfW; },
    get listAnd(){ return listAnd; },
    get ltS(){ return ltS; },
    get mixV(){ return mixV; },
    get money(){ return money; },
    get neg(){ return neg; },
    get nodeW(){ return nodeW; },
    get numW(){ return numW; },
    get opsW(){ return opsW; },
    get pcE(){ return pcE; },
    get pfN(){ return pfN; },
    get phW(){ return phW; },
    get pick(){ return pick; },
    get poS(){ return poS; },
    get ptW(){ return ptW; },
    get putA(){ return putA; },
    get r6(){ return r6; },
    get rat(){ return rat; },
    get ratH(){ return ratH; },
    get ratT(){ return ratT; },
    get readB(){ return readB; },
    get readT(){ return readT; },
    get readW(){ return readW; },
    get reduceMotion(){ return reduceMotion; },
    get rnd(){ return rnd; },
    get sayW(){ return sayW; },
    get seg(){ return seg; },
    get shT(){ return shT; },
    get shuffle(){ return shuffle; },
    get signed(){ return signed; },
    get stA(){ return stA; },
    get sumW(){ return sumW; },
    get tabX(){ return tabX; },
    get tidyA(){ return tidyA; },
    get tkW2(){ return tkW2; },
    get tlT(){ return tlT; },
    get tmC(){ return tmC; },
    get tmD(){ return tmD; },
    get tmK(){ return tmK; },
    get tmM(){ return tmM; },
    get tmN(){ return tmN; },
    get tmS(){ return tmS; },
    get tmX(){ return tmX; },
    get trV(){ return trV; },
    get up1(){ return up1; },
    get upW(){ return upW; },
    get vA(){ return vA; },
    get vB(){ return vB; },
    get vT1(){ return vT1; },
    get vs(){ return vs; } };
})();
ENG.wn = (function(HOOK){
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
     WHAT CAN n BE?: settings
     ===================================================================== */
  const STORE = "mmt.whatCanNBe.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"One, some or any?", 2:"A number, not a thing", 3:"Write it short", 4:"Name the parts" };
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


  /* ================= relate/letters.js: a letter stands for a number (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js. An expression is a string, as a class writes it: "3n + 2", "2n^2", "n/4", "{n + 3}/{2}", "4(n + 1)", "3 × n".
     Unlike equ.js it knows powers, two letters side by side (ab) and an expression written in full (3 × a × b).
       writing    AX(s) for the page, AX(s, { L:{ n:5 } }) with numbers put in: 3 × 5 + 2 · axT(s) plain words · axB(s) for a board label, axS(sp, key, x, y, s, fs, o) on the board (with fractions), axW its width
                  the first letter of a question is purple; the letters in LET2 are teal
       values     vA(s, { n:5 }) what it is worth · letA(s) its letters · chkA(s) null, or what is wrong with something typed
       pictures   a state is a plain object, drawn on its way from A to B:
         stS   strips on a number line, to scale: { m:"st", L:{ n:5 }, lo, hi, M, rows:["n + 3", "8"], tr:[tried numbers], cmp, vals, scan:[from, to] }. A knob with the letter in it slides along the line; ✓ and ✗ stay under every number tried
         arS   rows of a letter: { m:"ar", S:[{ r:3, c:"n", cp:1, cut:0, t:"3n" }], L, W, H }: 3 rows of n, n rows of n, a bar of n cut into 4, with a line to slide n along when sl:{ lo, hi } is there
         shS   an expression that is written shorter: { m:"sh", T:"3:c ×:o n:a", ar }. Each sign has a name after the colon, so it knows where to go: "3:c n:a". A power is ^2:b, a fraction [n:a|4:d]:bar
         caS   the terms of an expression on cards: { m:"ca", T:["5x", "−3", "+2y"], cut, hi:"t" | "c" | "k", L }
       hands      G.sl = the line and its knobs, set by the picture that has one · slAt(p) the letter and its place under a finger */
  const LET2 = new Set(), ATC = new Map(), HALF = { "½":.5, "¼":.25, "¾":.75, "⅓":1 / 3, "⅕":.2 };
  function AT(src){
    if(Array.isArray(src)) return src; let r = ATC.get(src); if(r) return r;
    const s = String(src).replace(/[\u2013\u2014-]/g, "\u2212").replace(/\*/g, "×"); let i = 0;
    const one = () => { const c = s[i]; if(HALF[c]){ i++; return { k:"n", s:c }; } if(/[\d.]/.test(c)){ const m = /^\d*\.?\d+/.exec(s.slice(i)); i += m ? m[0].length : 1; return { k:"n", s:m ? m[0] : "0" }; } if(/[a-zA-Z]/.test(c)){ i++; return { k:"x", s:c }; } if(c === "^"){ i += 2; return { k:"^", s:s[i - 1] }; } return null; };
    const den = () => { if(s[i] === "{"){ i++; const b = seq("}"); i++; return b; } const b = []; while(i < s.length && /[\d.a-zA-Z^]/.test(s[i])) b.push(one()); return b; };
    function seq(stop){ const O = []; while(i < s.length && s[i] !== stop){ const c = s[i]; if(c === " "){ i++; continue; } const t = one(); if(t){ O.push(t); continue; } i++;
      if(c === "{"){ const a = seq("}"); i++; if(s[i] === "/"){ i++; O.push({ k:"f", a, b:den() }); } else O.push(...a); }
      else if(c === "/"){ const a = []; while(O.length && /[nx^]/.test(O[O.length - 1].k)) a.unshift(O.pop()); O.push({ k:"f", a, b:den() }); }
      else if(c === "(" || c === ")") O.push({ k:c }); else if(c === "?") O.push({ k:"?" }); else O.push({ k:"o", s:c }); } return O; }
    r = seq(""); ATC.set(src, r); return r;
  }
  const isBin = (T, i) => { const p = T[i - 1]; return !!p && p.k !== "o" && p.k !== "("; }, endsF = z => z && /[nxvf^)]/.test(z.k), startsF = z => z && /[xvf(]/.test(z.k);
  /* numbers in place of the letters: the × that wasn’t written comes back */
  function putA(src, L){
    const T = AT(src).map(z => z.k === "x" && L[z.s] != null ? { k:"v", s:vs(L[z.s], 4), n:L[z.s], of:z.s } : z.k === "f" ? { k:"f", a:putA(z.a, L), b:putA(z.b, L) } : z), O = [];
    /* what is written side by side after a ÷ is one number: 6x ÷ 2x is 6 × 5 ÷ (2 × 5) */
    const op1 = {}, cl1 = {}; T.forEach((z, i) => { if(z.k !== "o" || z.s !== "÷") return; let j = i + 1, d = 0, n = 0; for(; j < T.length; j++){ const y = T[j]; if(y.k === ")" && !d || y.k === "o" && !d) break; if(!d && y.k !== "^" && y.k !== ")") n++; if(y.k === "(") d++; if(y.k === ")") d--; } if(n > 1){ op1[i + 1] = 1; cl1[j - 1] = 1; } });
    T.forEach((z, i) => { const p = T[i - 1]; if(op1[i]) O.push({ k:"(" }); if(p && endsF(p) && (startsF(z) || z.k === "n" && p.k !== "n")) O.push({ k:"o", s:"×" }); O.push(z.k === "v" && z.n < 0 && (i || T[1] && T[1].k === "^") ? { k:"v", s:`(${z.s})`, of:z.of } : z); if(cl1[i]) O.push({ k:")" }); }); return O;
  }
  const lc = l => LET2.has(l) ? "yL" : "xL", lcB = l => LET2.has(l) ? "t" : "p";
  const axH0 = T => T.map((z, i) => z.k === "x" ? `<i class="lv ${lc(z.s)}">${z.s}</i>` : z.k === "v" ? `<b class="xV ${lc(z.of)}">${z.s}</b>` : z.k === "^" ? `<sup>\u200b${z.s}</sup>` : z.k === "f" ? FR((z.a.length > 1 ? "\u200b" : "") + axH0(z.a), (z.b.length > 1 ? "\u200b" : "") + axH0(z.b)) : z.k === "?" ? `<span class="gapB"></span>` : z.k === "o" ? isBin(T, i) ? ` ${esc(z.s)} ` : esc(z.s) : z.k === "n" ? z.s : z.k).join("");
  const AXc = new Map(), AX = (s, o) => { if(o && o.L) return `<span class="nw eqn">${axH0(putA(s, o.L))}</span>`; const k = s + "|" + [...LET2].join(""); let h = AXc.get(k); if(!h){ h = `<span class="nw eqn">${axH0(AT(s))}</span>`; AXc.set(k, h); } return h; };
  const axT0 = T => T.map((z, i) => z.k === "^" ? { 2:"²", 3:"³" }[z.s] || "^" + z.s : z.k === "f" ? `${z.a.length > 1 && z.a.some(y => y.k === "o") ? `(${axT0(z.a)})` : axT0(z.a)}/${axT0(z.b)}` : z.k === "?" ? "☐" : z.k === "o" ? isBin(T, i) ? ` ${z.s} ` : z.s : z.s || z.k).join(""), axT = s => axT0(AT(s));
  /* what it is worth */
  function vA(src, L){
    const T = AT(src); let i = 0; L = L || {};
    const atom = () => { const z = T[i++]; if(!z) return NaN; if(z.k === "n") return HALF[z.s] || +z.s; if(z.k === "x") return L[z.s] == null ? NaN : L[z.s]; if(z.k === "f") return vA(z.a, L) / vA(z.b, L); if(z.k === "("){ const v = sum(); i++; return v; } return NaN; };
    const pow = () => { let v = atom(); while(T[i] && T[i].k === "^") v = Math.pow(v, +T[i++].s); return v; };
    const prod = () => { let v = pow(); for(;;){ const z = T[i]; if(!z) break; if(z.k === "o" && z.s === "×"){ i++; v *= pow(); } else if(z.k === "o" && z.s === "÷"){ i++; let d = pow(); while(T[i] && /[xf(n]/.test(T[i].k)) d *= pow(); v /= d; } else if(/[xf(n]/.test(z.k)) v *= pow(); else break; } return v; };
    const sum = () => { let s = 1, v; if(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)) s = T[i++].s === "+" ? 1 : -1; v = s * prod(); while(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)){ const g = T[i++].s === "+" ? 1 : -1; v += g * prod(); } return v; };
    return r6(sum());
  }
  function letA(src, S1){ S1 = S1 || []; AT(src).forEach(z => { if(z.k === "x" && !S1.includes(z.s)) S1.push(z.s); if(z.k === "f"){ letA(z.a, S1); letA(z.b, S1); } }); return S1; }
  /* something a class typed: null when it can be read */
  function chkA(src){
    const s = String(src).trim(), D = "Something is missing. Check the signs and the brackets."; if(!s) return "Type something first."; const bad = /[^\da-zA-Z\s+\-\u2212\u2013×*÷/().^²³]/.exec(s); if(bad) return `“${bad[0]}” can’t be used here. Use letters, numbers, + − × ÷ and brackets.`; if(/[a-zA-Z]{3,}/.test(s)) return "Use a letter for each number, not a word."; if(/\^(?![2-9])/.test(s) || /\^\d\d/.test(s)) return "Use a power from 2 to 9.";
    let d = 0; for(const c of s){ if(c === "(") d++; if(c === ")" && --d < 0) return "There is a bracket too many."; } if(d) return "A bracket isn’t closed."; if(/\(\s*\)/.test(s)) return D; const T = AT(tidyA(s)), Z = {}; letA(T).forEach(l => { Z[l] = 1.37; });
    for(let i = 0; i < T.length; i++){ const z = T[i], p = T[i - 1], n = T[i + 1]; if(z.k === "o" && (!n || n.k === "o" || n.k === ")")) return D; if(z.k === "o" && !isBin(T, i) && !/[\u2212+]/.test(z.s)) return D; if(z.k === "^" && !endsF(p)) return D; if(z.k === "f" && (!z.a.length || !z.b.length)) return D; if(z.k === "n" && p && p.k === "n") return "Put a sign between the numbers, such as × or +."; } if(!isFinite(vA(T, Z))) return D; return null;
  }
  /* ² and ³ as ^2 and ^3, and / in a sum as a fraction bar */
  const tidyA = s => String(s).trim().replace(/²/g, "^2").replace(/³/g, "^3").replace(/\*/g, "×").replace(/[-\u2013]/g, "\u2212").replace(/\)\s*\/\s*\(/g, ")÷(").replace(/\(([^()]*)\)\s*\/\s*(\d+|[a-zA-Z])/g, "{$1}/{$2}").replace(/\s*\/\s*/g, "/");

  /* ---------------- on the board ---------------- */
  const axB0 = T => T.map((z, i) => z.k === "x" ? `[${lcB(z.s)}]~${z.s}~[/]` : z.k === "v" ? `[${lcB(z.of)}]${z.s}[/]` : z.k === "^" ? `^{${z.s}}` : z.k === "o" ? isBin(T, i) ? ` ${z.s} ` : z.s : z.s || z.k).join(""), axB = s => axB0(AT(s));
  /* runs of words, with the fractions between them */
  const axR = src => { const O = []; let run = []; const T = AT(src), put = () => { if(run.length){ let t = axB0(run); O.push({ t }); run = []; } }; T.forEach((z, i) => { if(z.k === "f"){ put(); O.push({ f:[axB0(z.a), axB0(z.b)] }); } else if(z.k === "o" && isBin(T, i)){ if(T[i - 1].k === "f"){ O.push({ t:` ${z.s} ` }); } else { run.push(z); if(T[i + 1] && T[i + 1].k === "f"){ let t = axB0(run) + (run.length > 1 ? "" : " "); if(run.length === 1) t = ` ${z.s} `; O.push({ t:run.length > 1 ? axB0(run) : t }); run = []; } } } else run.push(z); }); put(); return O; };
  const spW = fs => fs * .25, axPw = (z, fs) => z.f ? fracW(z.f[0], z.f[1], fs * .8) + fs * .1 : txW(z.t.trim(), fs) + (z.t.match(/^ | $/g) || []).length * spW(fs), axW = (s, fs) => axR(s).reduce((w, z) => w + axPw(z, fs), 0);
  /* o = { a:"start" | "middle" | "end", c, o, L (numbers put in), halo } → { x0, x1 } */
  function axS(sp, key, x, y, src, fs, o){
    o = o || {}; const s = o.L ? putA(src, o.L) : src, R = axR(s), W = R.reduce((w, z) => w + axPw(z, fs), 0); let cx = o.a === "start" ? x : o.a === "end" ? x - W : x - W / 2; const x0 = cx, T = { fs, c:o.c || COL.ink, a:"start", fix:true, own:true, halo:o.halo, o:o.o == null ? 1 : o.o, z:o.z == null ? 3 : o.z }; if(T.o < .01) return { x0, x1:x0 + W };
    R.forEach((z, i) => { const w = axPw(z, fs); if(z.f) fracS(sp, key + i, cx + w / 2, y - fs * .32, z.f[0], z.f[1], { fs:fs * .8, c:T.c, o:T.o, halo:o.halo, z:T.z }); else sp.push(txS(key + i, cx + (/^ /.test(z.t) ? spW(fs) : 0), y, z.t.trim(), T)); cx += w; }); return { x0, x1:x0 + W };
  }

  /* colours: the first letter purple, the second teal, numbers blue, the other amount grey, what is taken away red */
  const LTC = { x:["#ede9fe", "#7c3aed", "#5b21b6"], y:["#ccfbf1", "#0d9488", "#115e59"], n:["#dbeafe", "#2563eb", "#1e3a8a"], k:["#e2e8f0", "#64748b", "#0f172a"], g:["#fff5f5", "#dc2626", "#b91c1c"] }, ltc = l => LET2.has(l) ? "y" : "x";
  /* the pieces of a strip: one for each lot of the letter, one for each number. What is taken away lies over the end */
  function pcsA(src, L){
    const T = AT(src), G2 = [[]]; let sg = [1]; T.forEach((z, i) => { if(z.k === "o" && /[\u2212+]/.test(z.s) && !depthA(T, i)){ if(isBin(T, i)){ G2.push([]); sg.push(z.s === "+" ? 1 : -1); } else sg[sg.length - 1] = z.s === "+" ? 1 : -1; } else G2[G2.length - 1].push(z); });
    const P = [], X = []; G2.forEach((g, gi) => { const lots = lotsA(g, L); (sg[gi] > 0 ? P : X).push(...lots); }); const sum = A => A.reduce((a, p) => a + p.v, 0); return { P, X, v:r6(sum(P) - sum(X)), full:sum(P) };
  }
  const depthA = (T, i) => { let d = 0; for(let j = 0; j < i; j++){ if(T[j].k === "(") d++; if(T[j].k === ")") d--; } return d; };
  function lotsA(g, L){
    const g1 = g.filter(z => !(z.k === "o" && z.s === "×")), X = z => ({ t:ltc(z.s), v:L[z.s], lab:`~${z.s}~`, let:z.s }), N = z => ({ t:"n", v:HALF[z.s] || +z.s, lab:z.s }), num = g1.find(z => z.k === "n"), c = num && isInt(+num.s) ? +num.s : 1;
    if(g1.length === 1) return g1[0].k === "x" ? [X(g1[0])] : g1[0].k === "n" ? [N(g1[0])] : [{ t:"x", v:vA(g, L), lab:"" }];
    if(g1.length === 2 && num){ const x = g1.find(z => z.k === "x"); if(x && isInt(c)) return Array.from({ length:c }, (_, i) => Object.assign(X(x), { g:i })); if(!x) return Array.from({ length:c }, () => N(g1.find(z => z !== num))); }
    if(num && g1[1] && g1[1].k === "("){ const inn = pcsA(g1.slice(2, -1), L); if(!inn.X.length) return Array.from({ length:c }, (_, i) => inn.P.map(p => Object.assign({}, p, { g:i }))).flat(); }
    return [{ t:g1.some(z => z.k === "x" && LET2.has(z.s)) ? "y" : "x", v:vA(g, L), lab:g1.length < 3 && g.every(z => z.k !== "f") ? axB0(g) : "" }];
  }
  const isNumA = s => /^\s*[\d.]+\s*$/.test(s), mixL = (A, B, t) => { const L = {}; Object.keys(B).forEach(k => { const v = lerp(A && A[k] != null ? A[k] : B[k], B[k], t); L[k] = t < 1 ? Math.round(v * 10) / 10 : B[k]; }); return L; };

  /* the line a letter slides along: ticks and numbers, a knob for each letter with the letter in it, and a mark under each number tried */
  function lineS(sp, key, F, o){
    const u = G.u, px = (F.x1 - F.x0) / (F.b - F.a), fs = F.b - F.a > 24 ? u * .86 : clamp(px * .62, Math.max(u * .62, 9.6), Math.max(u * .92, 9.6)), step = F.b - F.a > 24 ? 5 : px >= txW("20", fs) + 5 ? 1 : px * 2 >= txW("20", fs) + 5 ? 2 : 5, big = []; for(let v = Math.ceil(F.a); v <= F.b + 1e-9; v++) if(v % step === 0) big.push(v);
    let s = `<line x1="${f1(F.x0 - u * .4)}" y1="${f1(F.y)}" x2="${f1(F.x1 + u * .4)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="2.6" stroke-linecap="round"/>`; for(let v = Math.ceil(F.a); v <= F.b + 1e-9; v++) s += `<line x1="${f1(F.X(v))}" y1="${f1(F.y - u * .22)}" x2="${f1(F.X(v))}" y2="${f1(F.y + u * .26)}" stroke="${v % step ? COL.soft : COL.line}" stroke-width="${v % step ? 1.4 : 2}"/>`;
    const op = o.o == null ? 1 : o.o; sp.push(rawS(key, s, { z:0, o:op })); big.forEach(v => sp.push(txS(key + "b" + v, F.X(v), F.y + u * 1.25, vs(v), { fs, c:COL.muted, fix:true, own:true, halo:false, z:1, o:op })));
    const kn = [], r = Math.max(u * .72, 9.5); Object.keys(o.L).forEach((l, i) => { const x = F.X(o.L[l]), y = F.y - r * (1.55 + i * 2.35), c = LTC[ltc(l)]; kn.push({ k:l, x, y });
      sp.push(rawS(key + "k" + l, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(F.y)}" stroke="${c[1]}" stroke-width="3"/><ellipse cx="${f1(x)}" cy="${f1(F.y)}" rx="4.6" ry="4.5" fill="${c[1]}"/>${o.hand ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 1.45)}" ry="${f1(r * 1.44)}" fill="${c[1]}" opacity=".16"/>` : ""}<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * .999)}" fill="#fff" stroke="${c[1]}" stroke-width="3"/>`, { z:i ? 3 : 4, o:op }), txS(key + "l" + l, x, y + r * .42, `[${lcB(l)}]~${l}~[/]`, { fs:r * 1.35, fix:true, own:true, halo:false, z:4, o:op }));
      if(!o.hide){ const w = txW("= 10.5", u), e = x + r * 1.7 + w > F.x1 + u * 2.6; sp.push(txS(key + "v" + l, e ? x - r * 1.55 : x + r * 1.55, y + u * .35, e ? `${vs(o.L[l], 2)} =` : `= ${vs(o.L[l], 2)}`, { fs:u * .98, a:e ? "end" : "start", c:c[2], fix:true, own:true, z:4, o:op })); } });
    /* marks: ✓ true, ✗ not true, or the value */
    if(o.tr && o.tr.length){ const mf = clamp(px * .8, 8, u * 1.05), yM = F.y + u * 2.5; o.tr.forEach(v => { const m = o.mark(v); if(m == null) return; const X = F.X(v); if(m === true) sp.push(rawS(key + "m" + v, `<ellipse cx="${f1(X)}" cy="${f1(yM - mf * .1)}" rx="${f1(mf * .62)}" ry="${f1(mf * .619)}" fill="#dcfce7" stroke="${COL.ans}" stroke-width="1.6"/><path d="M${f1(X - mf * .3)} ${f1(yM - mf * .08)}l${f1(mf * .22)} ${f1(mf * .24)}l${f1(mf * .38)} ${f1(-mf * .46)}" fill="none" stroke="${COL.ans}" stroke-width="${f1(Math.max(1.8, mf * .16))}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2, o:op })); else if(m === false) sp.push(rawS(key + "m" + v, `<path d="M${f1(X - mf * .26)} ${f1(yM - mf * .36)}l${f1(mf * .52)} ${f1(mf * .52)}m0 ${f1(-mf * .52)}l${f1(-mf * .52)} ${f1(mf * .52)}" fill="none" stroke="${COL.red}" stroke-width="${f1(Math.max(1.6, mf * .14))}" stroke-linecap="round"/>`, { z:2, o:op })); else sp.push(txS(key + "m" + v, X, yM + mf * .25, String(m), { fs:clamp(Math.min(mf, px / (String(m).length * .56 + .25)), 7.5, u), c:COL.times, fix:true, own:true, halo:false, z:2, o:op })); }); }
    return kn;
  }
  /* the letter whose knob is under p, or the place on the line that was pressed */
  function slAt(p){ const Z = G.sl; if(!Z) return null; const r = Math.max(30, G.u * 1.9), n = Z.kn.map(k => ({ k, d:dist(p, [k.x, k.y]) })).sort((a, b) => a.d - b.d)[0]; if(n && n.d < r) return { l:n.k.k, off:n.k.x - p[0] }; if(Z.kn.length === 1 && Math.abs(p[1] - Z.F.y) < G.u * 2.4 && p[0] > Z.F.x0 - 14 && p[0] < Z.F.x1 + 14) return { l:Z.kn[0].k, off:0, jump:1 }; return null; }

  /* ---------------- strips on a line ---------------- */
  function stripS(sp, key, F, y, h, src, L, o){
    const Z = pcsA(src, L), op = o.o == null ? 1 : o.o, u = G.u; let x = 0; const kk = o.k; let s = "";
    Z.P.forEach((p, i) => { const c = LTC[o.grey ? "k" : p.t], X = F.X(x), w = p.v * F.s; s += `<rect x="${f1(X + .8)}" y="${f1(y)}" width="${f1(Math.max(.4, w - 1.6))}" height="${f1(h)}" rx="${f1(Math.min(5, h * .16, w * .2))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>`; const fs = Math.min(h * .62, u * 1.2), t = p.t !== "n" && o.num ? `[${p.t === "y" ? "t" : "p"}]${vs(p.v)}[/]` : p.lab; if(Z.X.length && Z.P.length === 1){ const y1 = y - u * .22, fx = u * .98; s += `<path d="M${f1(X + 2)} ${f1(y1 + u * .1)}V${f1(y1 - u * .14)}H${f1(X + w - 2)}V${f1(y1 + u * .1)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`${kk}t${i}`, X + w / 2, y1 - u * .4, t, { fs:fx, c:c[2], fix:true, own:true, z:2, o:op })); } else if(t && w > txW(t, fs) * .9 + 3 && !(Z.X.length && x + p.v / 2 > Z.v - 1e-9)) sp.push(txS(`${kk}t${i}`, X + w / 2, y + h / 2 + fs * .34, t, { fs, c:c[2], fix:true, own:true, halo:false, z:2, o:op })); x += p.v; });
    let gx = x; Z.X.forEach((p, i) => { const X1 = F.X(gx), w = p.v * F.s, X = X1 - w, id = `h${kk}${i}${qKey}${G.card ? "c" : ""}`; s += `<clipPath id="${id}"><rect x="${f1(X)}" y="${f1(y - 1)}" width="${f1(Math.max(.4, w))}" height="${f1(h + 2)}"/></clipPath><g clip-path="url(#${id})"><rect x="${f1(X)}" y="${f1(y - 1)}" width="${f1(w)}" height="${f1(h + 2)}" fill="#fff" opacity=".86"/>`; for(let q = X - h; q < X + w; q += 9) s += `<line x1="${f1(q)}" y1="${f1(y + h)}" x2="${f1(q + h)}" y2="${f1(y)}" stroke="#fca5a5" stroke-width="1.3"/>`; s += `</g><rect x="${f1(X + .8)}" y="${f1(y)}" width="${f1(Math.max(.4, w - 1.6))}" height="${f1(h)}" rx="4" fill="none" stroke="${COL.red}" stroke-width="1.8" stroke-dasharray="5 3"/>`; const fs = Math.min(h * .58, u * 1.1), t = `${MINUS}${p.t !== "n" && o.num ? vs(p.v) : p.lab}`; if(w > txW(t, fs) + 4) sp.push(txS(`${kk}g${i}`, X + w / 2, y + h / 2 + fs * .34, t, { fs, c:COL.red, fix:true, own:true, z:2, o:op })); gx -= p.v; });
    sp.push(rawS(kk, s, { z:1, o:op })); return Z;
  }
  function stS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o; let L = mixL(A.L, B.L, t), tr = B.tr || []; const l0 = Object.keys(B.L)[0];
    /* a sweep along the whole line leaves its marks behind it */
    if(B.scan && t < 1){ const [f, g] = B.scan, s = seg(t, .08, .8), n = t < .08 ? lerp(A.L[l0], f, t / .08) : t < .8 ? lerp(f, g, s) : lerp(g, B.L[l0], ease(seg(t, .8, 1))); L[l0] = Math.round(n * 10) / 10; tr = tr.filter(v => (A.tr || []).includes(v) || t >= .8 || t >= .08 && v <= L[l0] + 1e-9); }
    const M = lerp(A.M || B.M, B.M, t), nR = B.rows.length, w = b.w, cmp = nR > 1 && B.cmp !== 0, vR = u * 1.2 + txW("= 10.5", u * 1.05), x0 = b.x + u * .8, x1 = b.x + w - vR, s = (x1 - x0) / M, F = Object.assign(nlF(x0, x0 + M * s, 0, 0, M), { s });
    const kns = Object.keys(L).length, kr = Math.max(u * .72, 9.5), below = u * lerp(A.marks === 0 ? 1.7 : 3.2, B.marks === 0 ? 1.7 : 3.2, t), above = kr * (2.75 + (kns - 1) * 2.35), capH = lerp(A.cap === 0 ? 0 : u * 2, B.cap === 0 ? 0 : u * 2, t), room = b.h - below - above - capH, num = B.rows.map(isNumA), cutR = B.rows.map(q => /[^(]\u2212/.test(String(q).replace(/\s/g, ""))), lbH = num.map((z, i) => z ? u * .55 : cutR[i] ? u * 3.2 : u * 1.75), hB = clamp((room - lbH.reduce((a, c) => a + c, 0)) / nR, u * 1.15, u * 2.8), H = capH + hB * nR + lbH.reduce((a, c) => a + c, 0) + above + below; let y = b.y + Math.max(0, (b.h - H) / 2) + capH; const y0 = y;
    const V = [];
    B.rows.forEach((r, i) => { const ys = y + (num[i] ? u * .25 : lbH[i] - u * .3), ro = op * (i && B.hide2 ? lerp(A.hide2 ? 0 : 1, 0, t) : i && A.hide2 ? t : 1); if(ro > .01){ if(!num[i]) axS(sp, "rl" + i, x0, y + u * 1.05, r, u * 1.2, { a:"start", o:ro }); const Z = stripS(sp, "s", F, ys, hB, r, L, { k:"st" + i, o:ro, grey:isNumA(r), num:B.num }); V.push({ v:Z.v, y:ys }); if(B.nv !== 1 && !isNumA(r)) sp.push(txS("rv" + i, F.X(Math.max(Z.full, 0)) + u * .5, ys + hB / 2 + u * .38, `= ${vs(Z.v, 2)}`, { fs:u * 1.08, a:"start", c:COL.ink, fix:true, own:true, o:ro })); } y += hB + lbH[i]; });
    /* the two strips beside each other: how much longer, or the same */
    if(cmp && !B.hide2 && V.length === 2){ const [p, q] = V, d = r6(p.v - q.v); if(Math.abs(d) < 1e-9){ const X = F.X(p.v); sp.push(rawS("eqL", `<line x1="${f1(X)}" y1="${f1(p.y - u * .25)}" x2="${f1(X)}" y2="${f1(q.y + hB + u * .25)}" stroke="${COL.ans}" stroke-width="3" stroke-dasharray="6 4"/>`, { z:2, o:op })); } else { const X = F.X(Math.min(p.v, q.v)); sp.push(rawS("eqL", `<line x1="${f1(X)}" y1="${f1(p.y - u * .1)}" x2="${f1(X)}" y2="${f1(q.y + hB + u * .1)}" stroke="${COL.red}" stroke-width="2" stroke-dasharray="4 4" opacity=".85"/>`, { z:1, o:op })); } }
    if(capH && B.cap !== 0 && nR > 1 && !B.hide2){ const [l, r] = B.rows, a = vA(l, L), c = vA(r, L), ok = Math.abs(a - c) < 1e-9, fs = u * 1.18, T1 = putA(l, L), T2 = putA(r, L), W1 = axW(T1, fs), sg = ok ? " = " : " ≠ ", ws = txW("=", fs) + fs * .6, W2 = axW(T2, fs), vd = ok ? "✓ true" : "✗ not true", wv = txW(vd, u * .92, "ui") + u, tot = W1 + ws + W2 + wv; let cx = b.x + Math.max(u * .8, (w - tot) / 2); const yc = y0 - capH + u * 1.15; axS(sp, "cL", cx, yc, T1, fs, { a:"start", o:op }); cx += W1; sp.push(txS("cE", cx + ws / 2, yc, sg.trim(), { fs, c:ok ? COL.ans : COL.red, fix:true, own:true, o:op })); cx += ws; axS(sp, "cR", cx, yc, T2, fs, { a:"start", o:op }); cx += W2; sp.push(txS("cV", cx + u, yc, vd, { fs:u * .92, a:"start", cls:"ui", c:ok ? COL.ans : COL.red, fix:true, own:true, o:op })); }
    F.y = y + above; const mk = B.vals ? v => vs(vA(B.rows[0], Object.assign({}, L, { [l0]:v })), 2) : v => { const Q = Object.assign({}, L, { [l0]:v }); return Math.abs(vA(B.rows[0], Q) - vA(B.rows[1], Q)) < 1e-9; }, kn = lineS(sp, "ln", F, { L, tr:kns > 1 || B.marks === 0 ? [] : tr, mark:mk, o:op, hand:!G.card && B.hand });
    if(B.vals && tr.length && !G.card){ } if(!G.card && t >= 1) G.sl = { F, kn, lo:B.lo, hi:B.hi, st:B.st || .5 };
  }

  /* ---------------- rows of a letter ---------------- */
  const nOf = (z, L) => typeof z === "number" ? z : vA(z, L);
  function arS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o; let L = mixL(A.L, B.L, t), tr = (B.sl && B.sl.tr) || []; const l0 = B.sl && B.sl.l || Object.keys(B.L)[0];
    if(B.sl && B.sl.scan && t < 1){ const [f, g] = B.sl.scan, n = t < .08 ? lerp(A.L[l0], f, t / .08) : t < .8 ? lerp(f, g, seg(t, .08, .8)) : lerp(g, B.L[l0], ease(seg(t, .8, 1))); L[l0] = Math.round(n * 10) / 10; const was = A.sl && A.sl.tr || []; tr = tr.filter(v => was.includes(v) || t >= .8 || t >= .08 && v <= L[l0] + 1e-9); }
    const N = B.S.length, gap = u * 2.2, cw = (b.w - gap * (N - 1)) / N, top = u * 1.75, lf = u * 1.7;
    /* the sizes of one state; they glide to the sizes of the next */
    const lay = Z => { const bot = Z.sl ? u * 3.2 + Math.max(u * .72, 9.5) * 2.75 : 0, H0 = b.h - bot, tl = Z.S.some(z => z.t) ? u * 2.1 : u * .3, cap2 = Math.max(...Z.S.map(z => z.cp || 1).map(c => typeof c === "number" ? c : 1)), W = Z.W || Math.max(...Z.S.map(z => nOf(z.c, Z.L))), H = Z.H || Math.max(...Z.S.map(z => nOf(z.r, Z.L))); return { H0, tl, H, s:Math.min((cw - lf * cap2 - u * .8 * (cap2 - 1) - u * .4) / (W * cap2), (H0 - top - tl - u * .3) / H, u * (Z.big || 2.7)) }; };
    const q0 = lay(A), q1 = lay(B), [H0, tl, H, s] = ["H0", "tl", "H", "s"].map(k => lerp(q0[k], q1[k], t));
    B.S.forEach((z, k) => { const zA = A.S[k] || z, r = lerp(nOf(zA.r, L), nOf(z.r, L), t), P = pcsA(String(z.c), L).P, cl = P.reduce((a, p) => a + p.v, 0), cp = typeof z.cp === "number" ? z.cp : z.cp ? nOf(z.cp, L) : 1, tw = cp * (cl * s + lf) + (cp - 1) * u * .8, x0 = b.x + k * (cw + gap) + Math.max(0, (cw - tw) / 2) + lf, y0 = b.y + top + Math.max(0, (H0 - top - tl - H * s) / 2); let g = "";
      for(let c = 0; c < cp; c++){ const X0 = x0 + c * (cl * s + lf + u * .8); let x = 0;
        P.forEach((p, i) => { const col = LTC[p.t], w = p.v * s; for(let j = 0; j < Math.ceil(r - 1e-6); j++){ const f = Math.min(1, r - j), y = y0 + j * s, g1 = Math.min(s * .07, 2.4); g += `<rect x="${f1(X0 + x * s + .8)}" y="${f1(y + g1)}" width="${f1(Math.max(.3, w - 1.6))}" height="${f1(Math.max(.3, s * f - 2 * g1))}" rx="${f1(Math.min(4, s * .14))}" fill="${z.cut && z.on ? "#fff" : col[0]}" stroke="${col[1]}" stroke-width="1.8" opacity="${f.toFixed(2)}"/>`; if(s > 9 && !z.cut) for(let q = 1; q < p.v - 1e-6; q++) g += `<line x1="${f1(X0 + (x + q) * s)}" y1="${f1(y + g1)}" x2="${f1(X0 + (x + q) * s)}" y2="${f1(y + s * f - g1)}" stroke="${col[1]}" stroke-width=".9" opacity="${(.38 * f).toFixed(2)}"/>`; } x += p.v; });
        if(z.cut){ const ct = lerp(zA.cut ? 1 : 0, 1, t), on = lerp(zA.on ? 1 : 0, z.on ? 1 : 0, t), pw = cl * s / z.cut; if(on > .01) g += `<rect x="${f1(X0 + 1)}" y="${f1(y0 + s * .07)}" width="${f1(Math.max(0, pw - 2))}" height="${f1(s * .86)}" fill="#bbf7d0" opacity="${on.toFixed(2)}"/>`; for(let q = 1; q < z.cut; q++) g += `<line x1="${f1(X0 + q * pw)}" y1="${f1(y0 - u * .35)}" x2="${f1(X0 + q * pw)}" y2="${f1(y0 - u * .35 + (s * r + u * .7) * ct)}" stroke="${COL.step}" stroke-width="2.4" stroke-dasharray="6 4"/>`; if(on > .3 && z.pt) axS(sp, `ap${k}`, X0 + pw / 2, y0 + s / 2 + u * .4, z.pt, Math.min(u * 1.25, pw * .5), { o:op * on }); }
        let xx = 0; P.forEach((p, i) => { const w = p.v * s, fs = u * 1.15, lab = p.t === "n" ? `[b]${p.lab}[/]` : B.num ? `[${p.t === "y" ? "t" : "p"}]${vs(p.v)}[/]` : `[${p.t === "y" ? "t" : "p"}]${p.lab}[/]`; const y = y0 - u * .5; if(w > 3){ g += `<path d="M${f1(X0 + xx * s + 2)} ${f1(y + u * .12)}V${f1(y - u * .12)}H${f1(X0 + (xx + p.v) * s - 2)}V${f1(y + u * .12)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`at${k}_${c}_${i}`, X0 + (xx + p.v / 2) * s, y - u * .3, lab, { fs, fix:true, own:true, z:3, o:op })); } xx += p.v; });
        if(!z.cut || r > 1){ const rl = typeof z.r === "number" ? vs(z.r) : B.num ? `[${lcB(z.r)}]${vs(nOf(z.r, L))}[/]` : axB(z.r), hh = r * s; if(hh > 4) g += `<path d="M${f1(X0 - u * .35)} ${f1(y0 + 2)}h${f1(-u * .22)}v${f1(hh - 4)}h${f1(u * .22)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`ar${k}_${c}`, X0 - u * .8, y0 + hh / 2 + u * .4, rl, { fs:u * 1.15, a:"end", fix:true, own:true, z:3, o:op })); }
      }
      sp.push(rawS("ag" + k, g, { z:1, o:op })); if(z.t) axS(sp, "ac" + k, x0 + (tw - lf) / 2, y0 + H * s + u * 1.65, z.t, u * 1.35, { o:op, c:COL.ink }); });
    if(B.sl){ const F = nlF(b.x + b.w * .12, b.x + b.w * .88, b.y + b.h - u * 3, B.sl.lo, B.sl.hi), Z = B.sl.eq, kn = lineS(sp, "sl", F, { L:{ [l0]:L[l0] }, tr, o:op, hand:!G.card && B.hand, mark:v => Z ? Math.abs(vA(Z[0], { [l0]:v }) - vA(Z[1], { [l0]:v })) < 1e-9 : vs(vA(B.sl.f, Object.assign({}, L, { [l0]:v }))) }); if(!G.card && t >= 1) G.sl = { F, kn, lo:B.sl.lo, hi:B.sl.hi, st:1 }; }
  }

  /* ---------------- an expression that gets shorter: every sign knows where to go ---------------- */
  const TKc = new Map();
  function TK(s){ let r = TKc.get(s); if(r) return r; const one = z => { const m = /^(.+):(\w+)$/.exec(z); return { s:m[1], id:m[2] }; }, lst = w => w.trim().split(/\s+/).filter(Boolean).map(one); r = []; let i = 0; while(i < s.length){ if(s[i] === " "){ i++; continue; } if(s[i] === "["){ const j = s.indexOf("]", i), [a, d] = s.slice(i + 1, j).split("|"), m = /^\]:(\w+)/.exec(s.slice(j)); r.push({ f:[lst(a), lst(d)], id:m[1] }); i = j + m[0].length; } else { let j = s.indexOf(" ", i); if(j < 0) j = s.length; r.push(one(s.slice(i, j))); i = j; } } TKc.set(s, r); return r; }
  const isOp = z => /^[+\u2212×÷=]$/.test(z.s || ""), tkM = z => /^[a-zA-Z]$/.test(z.s) ? `[${lcB(z.s)}]~${z.s}~[/]` : z.s.replace("^", "");
  function layT(str, fs){ const O = {}, row = (T, x, y, f) => { T.forEach((z, i) => { if(z.f){ const w = L2 => { let q = 0; L2.forEach((y1, j) => { q += tkW(y1, f * .84, j && isOp(y1) && L2[j - 1] && !isOp(L2[j - 1])); }); return q; }, wa = w(z.f[0]), wb = w(z.f[1]), W = Math.max(wa, wb) + f * .3; row(z.f[0], x + (W - wa) / 2, y - f * .52, f * .84); row(z.f[1], x + (W - wb) / 2, y + f * .62, f * .84); O[z.id] = { bar:1, x:x + W / 2, y:y - f * .3, w:W, fs:f }; x += W; return; } const pw = z.s[0] === "^", bin = isOp(z) && i && !isOp(T[i - 1]) && (T[i - 1].s || "") !== "(", w = tkW(z, f, bin); O[z.id] = { s:z.s, x:x + w / 2, y:pw ? y - f * .46 : y, fs:pw ? f * .66 : f }; x += w; }); return x; }; const W = row(TK(str), 0, 0, fs); return { O, W }; }
  const tkW = (z, f, bin) => z.s[0] === "^" ? txW(z.s.slice(1), f * .66) + f * .12 : txW(tkM(z), f) + (bin ? f * .56 : f * .05);
  function tokS(sp, key, x, y, A, B, t, fs, op){
    const a = layT(A, fs), z = layT(B, fs), ids = new Set([...Object.keys(a.O), ...Object.keys(z.O)]), ax = x - a.W / 2, zx = x - z.W / 2, e = ease(seg(t, .12, .92));
    ids.forEach(id => { const p = a.O[id], q = z.O[id]; let c, o = op; if(p && q){ c = { x:lerp(ax + p.x, zx + q.x, e), y:lerp(p.y, q.y, e) - (A !== B && Math.abs(p.x + ax - q.x - zx) > fs * .9 && p.s === q.s && !p.bar ? Math.sin(Math.PI * e) * fs * .75 * (q.x < p.x ? 1 : -.8) : 0), fs:lerp(p.fs, q.fs, e) }; } else if(p){ c = { x:ax + p.x, y:p.y, fs:p.fs }; o = op * (1 - seg(t, 0, .35)); } else { c = { x:zx + q.x, y:q.y, fs:q.fs }; o = op * seg(t, .7, 1); }
      if(o < .01) return; const w = q || p; if(q && q.bar || !q && p.bar){ const W = p && p.bar && q ? lerp(p.w, q.w, e) : w.w * (p && q ? lerp(.35, 1, e) : 1); if(p && !p.bar) sp.push(txS(key + id + "s", c.x, y + p.y + (c.y - p.y) * 0, p.s, { fs:p.fs, fix:true, own:true, o:o * (1 - seg(t, .1, .5)) })); sp.push(lnS(key + id, [c.x - W / 2, y + (q ? q.y : p.y)], [c.x + W / 2, y + (q ? q.y : p.y)], COL.ink, { sw:Math.max(2, fs * .075), o:p && !p.bar ? o * seg(t, .3, .8) : o, z:3 })); return; }
      const sA = p ? tkM(p) : null, sB = q ? tkM(q) : null; if(sA && sB && sA !== sB){ const m = seg(t, .4, .7); sp.push(txS(key + id + "a", c.x, y + c.y, sA, { fs:c.fs, fix:true, own:true, o:o * (1 - m) }), txS(key + id, c.x, y + c.y, sB, { fs:c.fs, fix:true, own:true, o:o * m })); } else sp.push(txS(key + id, c.x, y + c.y, sB || sA, { fs:c.fs, fix:true, own:true, o })); });
  }
  function shS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, lay = Z => { const F = /\[/.test(Z.T), big = Math.min(u * 2.9, b.w / layT(Z.T, 1).W * .92), tall = Z.ar ? Math.min(big * (F ? 1.25 : 1) * 1.55, b.h * .34) : b.h * .55, fs = Math.min(big, tall / (F ? 2.2 : 1.35)), y = b.y + (F ? fs * 1.5 : fs * 1.12) + (Z.ar ? 0 : b.h * .2), yb = y + (F ? fs * 1.25 : fs * .45); return { fs, y, yb, yc:yb + (Z.rs || Z.sb ? u * (Z.rs || 2.1) : 0) }; }, q0 = lay(A), q1 = lay(B), [fs, y, yb, yc] = ["fs", "y", "yb", "yc"].map(k => lerp(q0[k], q1[k], t));
    tokS(sp, "tk", b.x + b.w / 2, y, A.T, B.T, t, fs, op);
    const vA2 = A.sb && B.sb && A.sb === B.sb && A.sv === B.sv ? 1 : t; if(B.sb || A.sb || B.rs){ const Z = B.sb ? B : A, vo = B.sb ? (A.sb ? 1 : t) : 1 - t; if(Z.sb){ const f2 = u * 1.35, T = putA(Z.sb, Z.sL), W = axW(T, f2), vv = vA(Z.sb, Z.sL), v = isInt(r6(vv * 1000)) ? ` = ${vs(vv, 3)}` : ` ≈ ${vs(vv, 2)}`, tot = W + txW(v.trim(), f2) + f2 * .3, x0 = b.x + (b.w - tot) / 2, ys = yb + f2 * (/f/.test(T.map(q => q.k).join("")) ? 1.4 : 1.05); axS(sp, "sb", x0, ys, T, f2, { a:"start", o:op * vo }); sp.push(txS("sbv", x0 + W + f2 * .3, ys, v.trim(), { fs:f2, a:"start", c:COL.ans, fix:true, own:true, o:op * vo * (Z.sv === 0 ? 0 : 1) })); } }
    if(B.ar){ const bb = { x:b.x, y:yc + u * .2, w:b.w, h:Math.max(u * 5, b.y + b.h - yc - u * .3) }; if(A.ar && A.ar.S.length === B.ar.S.length) arS(sp, bb, A.ar, B.ar, t, { o:op }); else arS(sp, bb, B.ar, B.ar, 1, { o:op * (A.ar ? 1 : seg(t, .4, 1)) }); }
  }

  /* ---------------- the terms of an expression, on cards ---------------- */
  /* a term is a string with its own sign: "5x", "−3", "+2y" */
  const tmA = s => { const g = /^[\u2212-]/.test(s) ? -1 : 1, bd = String(s).replace(/^[+\u2212-]/, ""), T = AT(bd), k = T.every(z => z.k === "n"), c = k ? null : T[0].k === "n" ? T[0].s : T[0].k === "f" ? null : ""; return { g, bd, k, c }; };
  const coefA = s => { const z = tmA(s); if(z.k) return null; const L = {}; letA(z.bd).forEach(l => { L[l] = 1; }); return r6(z.g * vA(z.bd, L)); };
  function caLay(M, u, wMax){
    const id = M.id || M.T.map((_, i) => i); let fs = u * 3.1, r; for(let i = 0; i < 14; i++){ const pad0 = fs * .42 * M.cut, gp = fs * .3 * M.cut; let x = 0; r = M.T.map((s, j) => { const z = tmA(s), lead = j === 0 && z.g > 0 ? 0 : txW(z.g < 0 ? "\u2212" : "+", fs) + fs * (j ? .26 : .05), nw = M.cut && M.nm && M.nm[id[j]] ? txW(M.nm[id[j]], u * .98, "ui") + u * .5 : 0, bw = lead + axW(z.bd, fs), pad = Math.max(pad0, (nw - bw) / 2), w = bw + 2 * pad, a = { x, w, lead, pad, z }; x += w + gp + (j < M.T.length - 1 ? fs * .2 * (1 - M.cut) : 0); return a; }); const W = x - gp; r.W = W; r.fs = fs; if(W <= wMax) break; fs *= Math.max(.8, wMax / W * .985); } return r;
  }
  function caS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, a = caLay(A, u, b.w * .96), z = caLay(B, u, b.w * .96), fs = lerp(a.fs, z.fs, t), cut = lerp(A.cut, B.cut, t), ids = B.id || B.T.map((_, i) => i), idA = A.id || A.T.map((_, i) => i), L = B.L ? mixL(A.L || B.L, B.L, t) : null, vo = B.L ? (A.L ? 1 : seg(t, .3, 1)) : 0, y = b.y + b.h * (B.L ? .4 : .48), hC = fs * 1.62;
    B.T.forEach((s, j) => { const i0 = idA.indexOf(ids[j]), p = i0 < 0 ? z[j] : a[i0], q = z[j], xa = b.x + (b.w - a.W) / 2, xz = b.x + (b.w - z.W) / 2, x = lerp(xa + p.x, xz + q.x, t), w = lerp(p.w, q.w, t), pad = lerp(p.pad, q.pad, t), lead = lerp(p.lead, q.lead, t), up = i0 !== j && i0 >= 0 && t < 1 ? Math.sin(Math.PI * t) * fs * 1.1 * (i0 > j ? -1 : 1) : 0, yy = y + up, m = q.z, hot = B.hi === "k" ? m.k : B.hi === "c" ? !m.k : B.hi === "t", c = m.k ? LTC.n : LET2.has(letA(m.bd)[0]) ? LTC.y : LTC.x;
      if(cut > .01) sp.push(rawS("cb" + ids[j], `<rect x="${f1(x)}" y="${f1(yy - hC * .68)}" width="${f1(w)}" height="${f1(hC)}" rx="${f1(fs * .22)}" fill="${hot || !B.hi ? c[0] : "#f8fafc"}" stroke="${hot || !B.hi ? c[1] : COL.faint}" stroke-width="2.2"/>`, { z:1, o:op * cut }));
      const sg = m.g < 0 ? "\u2212" : "+", so = j === 0 && m.g > 0 ? (i0 > 0 ? 1 - t : 0) : i0 === 0 && m.g > 0 ? t : 1; if(so > .01) sp.push(txS("cs" + ids[j], x + pad + txW(sg, fs) / 2 + fs * .02, yy, sg, { fs, c:B.hi === "c" && !m.k && m.g < 0 && (!B.nm || B.nm[ids[j]]) ? COL.step : COL.ink, fix:true, own:true, halo:false, z:3, o:op * so }));
      const xb = x + pad + lead, ul = B.hi === "c" && !m.k && (!B.nm || B.nm[ids[j]]); if(ul && m.c){ axS(sp, "ct" + ids[j], xb, yy, m.bd, fs, { a:"start", o:op, halo:false }); const cw = txW(m.c, fs); sp.push(rawS("cu" + ids[j], `<rect x="${f1(xb - (m.g < 0 ? txW("\u2212", fs) + fs * .2 : fs * .06))}" y="${f1(yy + fs * .16)}" width="${f1(cw + (m.g < 0 ? txW("\u2212", fs) + fs * .2 : fs * .1))}" height="${f1(Math.max(3, fs * .1))}" rx="1.5" fill="${COL.step}"/>`, { z:3, o:op })); } else { axS(sp, "ct" + ids[j], xb, yy, m.bd, fs, { a:"start", o:op, halo:false }); if(ul && m.c === "") sp.push(rawS("cu" + ids[j], `<rect x="${f1(xb - fs * .06 - (m.g < 0 ? txW("\u2212", fs) + fs * .1 : 0))}" y="${f1(yy + fs * .16)}" width="${f1(fs * .16 + (m.g < 0 ? txW("\u2212", fs) + fs * .1 : 0))}" height="${f1(Math.max(3, fs * .1))}" rx="1.5" fill="${COL.step}"/>`, { z:3, o:op })); }
      const nm = B.nm && B.nm[ids[j]]; if(nm) sp.push(txS("cn" + ids[j], x + w / 2, yy - hC * .68 - u * .5, nm, { fs:u * .98, cls:"ui", c:m.k ? LTC.n[2] : COL.step, fix:true, own:true, o:op * (A.nm && A.nm[ids[j]] === nm ? 1 : seg(t, .4, 1)) }));
      if(L && vo > .01){ const v = r6(m.g * vA(m.bd, L)), yv = y + hC * .55 + u * 1.5; sp.push(lnS("cl" + ids[j], [x + w / 2, y + hC * .36], [x + w / 2, yv - u * 1.05], COL.faint, { sw:2, o:op * vo * cut })); sp.push(txS("cv" + ids[j], x + w / 2, yv, vs(v, 2), { fs:u * 1.35, c:c[2], fix:true, own:true, o:op * vo })); } });
    if(L && vo > .01){ const yv = y + hC * .55 + u * 3.6, tot = r6(B.T.reduce((s, q) => { const m = tmA(q); return s + m.g * vA(m.bd, L); }, 0)); sp.push(txS("cT", b.x + b.w / 2, yv, `${Object.keys(L).map(l => `[${lcB(l)}]~${l}~[/] = ${vs(L[l], 2)}`).join(",  ")}:  altogether ${vs(tot, 2)}`, { fs:u * 1.1, c:COL.ink, fix:true, own:true, o:op * vo })); }
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, near = (a, b) => Math.abs(a - b) < 1e-9, up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  /* a prediction that is only judged later: the first choice is the right one */
  const callQ = (q, L, o) => ({ q, opts:L.map((z, i) => ["abc"[i], z]), ok:"a", hold:true, why:{}, ...(o || {}) });
  /* an equation, or two sides that aren’t the same; with numbers put in when L is there */
  /* money: whole dollars, or two decimal places */
  const mny = v => isInt(r6(v)) ? vs(v) : (v < 0 ? "\u2212" : "") + Math.abs(v).toFixed(2), usd = v => "$" + mny(v);
  const EQA = (l, r, L) => { const ok = L ? near(vA(l, L), vA(r, L)) : true; return `<span class="nw eqn eqE"><span class="nw0">${axH0(L ? putA(l, L) : AT(l))} ${ok ? "=" : "≠"}</span> <span class="nw0">${axH0(L ? putA(r, L) : AT(r))}</span></span>`; };
  /* worked out: 3n with 5 in it is 3 × 5 = 15 */
  /* a value that has to be rounded is written with ≈ on its own, and with “about” in a sentence */
  const exV = (v, dp) => isInt(r6(v * Math.pow(10, dp == null ? 2 : dp))), eqV = (v, dp) => exV(v, dp) ? `= ${vs(v, dp)}` : `≈ ${vs(v, dp)}`, abV = (v, dp) => exV(v, dp) ? vs(v, dp) : `about ${vs(v, dp)}`;
  const wkA = (e, L, dp) => `<span class="nw eqn eqE"><span class="nw0">${axH0(putA(e, L))}</span> <span class="nw0">${eqV(vA(e, L), dp == null ? 2 : dp)}</span></span>`, isV = (l, v) => `${AX(l)} is ${vs(v, 2)}`, when = L => Object.keys(L).map(l => isV(l, L[l])).join(" and ");
  const NW = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], wd = n => NW[n] || String(n), LETS = ["n", "x", "k", "t", "y", "w", "m", "h"], alph = l => "abcdefghijklmnopqrstuvwxyz".indexOf(l) + 1, nth = n => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : { 1:"st", 2:"nd", 3:"rd" }[n % 10] || "th"}`;
  const xx = (s, l) => s.replace(/n/g, l);
  /* a sentence with its maths between backticks; l is the letter that stands in for n */
  const mt = (s, l) => String(s).replace(/`([^`]+)`/g, (m, e) => AX(l ? xx(e, l) : e)), LX = l => AX(l), /* the numbers put in, in front of a line of working, and one side of an equation worked out */
    WN = L => `<span class="wnC">${Object.keys(L).map(k => EQA(k, vs(L[k], 2))).join(", ")}</span>`, sdW = (e, L) => /^[a-zA-Z]$/.test(e) ? `${AX(e)} is ${vs(L[e], 2)}` : wkA(e, L), lowS = s => /^[A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

  /* =====================================================================
     THE QUESTIONS
     1  { k:"var", L, e } an expression with nothing to make true · { k:"one", L, l, r, v } true for one number · { k:"sam", L, T } the same letter twice, then two letters · { k:"asn", L, i } always, sometimes or never · { k:"two", i } the same with two letters · { k:"mk", L, i } finish it so that it is always, never or once true
     2  { k:"cost", w, n, v, L } a price · { k:"two2", A, B } two prices · { k:"cnt", c, v, L } how many boxes · { k:"np", w, n, v } how many, and the price · { k:"unit", u, c } a unit or a number · { k:"chg", w, n, T, L } change from T dollars · { k:"said", A, B } "2a + 3b is 2 apples and 3 bananas" · { k:"fit", i } which story?
     3  { k:"mul", c, L, v, sw } 3 × n · { k:"un", L, v } 3n, 2n, n, 0 · { k:"sq", L, v } n × n · { k:"div", d, L, v } n ÷ 4 · { k:"lng", i } longer ones · { k:"odd", i } which one isn’t the same? · { k:"bk", i } put the signs back
     4  { k:"cut", L, a, b, f, v } two terms · { k:"sgn", T, L } the sign goes with its term · { k:"hid", T, L } coefficients that aren’t written · { k:"clu", i } clues
     ===================================================================== */
  /* always (A), sometimes (S, true when n is at) or never (N). why: the reason, after “Always.” */
  const ASN = [
    { lv:"mild", l:"n + n", r:"2n", an:"A", why:"Each side is two groups of `n`" },
    { lv:"mild", l:"n + 2", r:"2 + n", an:"A", why:"The same two pieces are in a different order" },
    { lv:"mild", l:"n + 5", r:"n + 2 + 3", an:"A", why:"Each side is `n` and 5 more" },
    { lv:"mild", l:"2n", r:"n + 4", an:"S", at:4, why:"The other `n` has to be the same as the 4" },
    { lv:"mild", l:"3n", r:"n + 6", an:"S", at:3, why:"The other two `n`’s have to make 6" },
    { lv:"mild", l:"n + 1", r:"n", an:"N", why:"One side is always 1 more" },
    { lv:"mild", l:"n + 5", r:"n + 2", an:"N", why:"One side is always 3 more" },
    { lv:"mild", l:"n − 1", r:"n", an:"N", why:"One side is always 1 less" },
    { lv:"med", l:"2n + n", r:"3n", an:"A", why:"Two groups of `n` and one more make three groups of `n`" },
    { lv:"med", l:"2(n + 1)", r:"2n + 2", an:"A", why:"Two groups of `(n + 1)` are two `n`’s and two 1s" },
    { lv:"med", l:"n + 4 + n", r:"2n + 4", an:"A", why:"Each side is two groups of `n`, and 4" },
    { lv:"med", l:"10 − n", r:"n", an:"S", at:5, why:"`n` has to be half of 10" },
    { lv:"med", l:"2n + 1", r:"n + 5", an:"S", at:4, why:"The other `n` has to be the same as the other 4" },
    { lv:"med", l:"12 − n", r:"2n", an:"S", at:4, why:"Three groups of `n` have to make 12" },
    { lv:"med", l:"2n + 1", r:"2n", an:"N", why:"One side is always 1 more" },
    { lv:"med", l:"2(n + 3)", r:"2n + 3", an:"N", why:"One side has two 3s, and the other has one" },
    { lv:"med", l:"n + 3", r:"n − 3", an:"N", why:"One side is always 6 more" },
    { lv:"spicy", l:"3n", r:"n + 3", an:"S", at:1.5, why:"The other two `n`’s have to make 3" },
    { lv:"spicy", l:"2n", r:"n", an:"S", at:0, why:"The other `n` has to be nothing" },
    { lv:"spicy", l:"4n", r:"2n + 5", an:"S", at:2.5, why:"The other two `n`’s have to make 5" },
    { lv:"spicy", l:"2(n + 2)", r:"3n", an:"S", at:4, why:"The third `n` has to be the same as two 2s" },
    { lv:"spicy", l:"3(n + 1)", r:"3n + 1", an:"N", why:"One side has three 1s, and the other has one" },
    { lv:"spicy", l:"2(n + 2) + n", r:"3n + 4", an:"A", why:"Each side is three groups of `n`, and 4" }
  ];
  /* two letters: from is where the knobs start, ev a pair that makes it true, no a pair that doesn’t */
  const TWO = [
    { lv:"med", l:"a", r:"b", an:"S", from:{ a:3, b:7 }, ev:{ a:5, b:5 }, right:"When `a` and `b` are the same number", why:"Nothing says that two letters must be two different numbers." },
    { lv:"med", l:"a + b", r:"b + a", an:"A", from:{ a:3, b:6 }, ev:{ a:5, b:5 }, right:"Every time, whatever `a` and `b` are", why:"The same two pieces are in a different order." },
    { lv:"med", l:"a + 2", r:"b", an:"S", from:{ a:6, b:4 }, ev:{ a:4, b:6 }, right:"When `b` is 2 more than `a`", why:"A pair such as `a = 1` and `b = 3` works too." },
    { lv:"spicy", l:"a + b", r:"2a", an:"S", from:{ a:3, b:7 }, ev:{ a:5, b:5 }, right:"When `a` and `b` are the same number", why:"Each side has one `a`. So `b` has to be the same as the other `a`." },
    { lv:"spicy", l:"a + b", r:"a", an:"S", from:{ a:4, b:5 }, ev:{ a:4, b:0 }, right:"When `b` is 0", why:"Each side has one `a`, so `b` has to be nothing." },
    { lv:"spicy", l:"a + b + 1", r:"b + a", an:"N", from:{ a:3, b:5 }, right:"Never", why:"One side is always 1 more, whatever `a` and `b` are." }
  ];
  /* finish 3n = ☐: A always, N never, S once (v) */
  const MK = [{ l:"3n", A:"n + n + n", N:"3n + 1", S:"n + 8", v:4, d:1, x:[2, "n + 4", "n + 2", "n + 6"] }, { l:"2n", A:"n + n", N:"2n + 3", S:"n + 5", v:5, d:3, x:[2, "n + 2", "n + 3", "n + 4"] }, { l:"2n + 2", A:"2(n + 1)", N:"2n + 5", S:"n + 6", v:4, d:3, x:[2, "n + 4", "n + 3", "n + 5"] }, { l:"n + 6", A:"4 + n + 2", N:"n + 4", S:"3n", v:3, d:2, x:[2, "4n", "3n", "2n"] }];
  const THG = { pie:["pie", "pies", "p"], ticket:["ticket", "tickets", "t"], apple:["apple", "apples", "a"], banana:["banana", "bananas", "b"], muffin:["muffin", "muffins", "m"], juice:["juice", "juices", "j"], book:["book", "books", "b"] }, an2 = w => /^[aeiou]/.test(w) ? "an" : "a";
  const PAIR2 = [["apple", "banana"], ["pie", "juice"], ["muffin", "juice"], ["ticket", "pie"], ["apple", "muffin"]];
  const BOX = { box:["box", "boxes", "egg", "eggs", 6, "in", "b", "loose"], pack:["pack", "packs", "pencil", "pencils", 10, "in", "p", "loose"], bag:["bag", "bags", "orange", "oranges", 8, "in", "b", "loose"], car:["car", "cars", "wheel", "wheels", 4, "on", "c", "spare"] };
  const UNIT = { m:["m", "metres", "rope", "long", "cm", "centimetres", 100, "length"], h:["h", "hours", "film", "long", "min", "minutes", 60, "length"], L:["L", "litres", "tank", "", "mL", "millilitres", 1000, "volume"] };
  const FIT = [{ e:"4t + 3", g:"ticket", n:4, bad:[48, 32], x:["4(t + 3)", "4 people each buy a ticket and a $3 drink", "4 people buy tickets, and one of them buys a $3 drink", "4 tickets and 4 drinks, for 3 people"], a:"4 tickets at `t` dollars each, and a drink that costs $3", w:[["4 tickets and 3 drinks", "That tells you how many things. 3 on its own is 3 dollars here, not 3 × a price."], ["7 tickets at `t` dollars each", "That would be `7t`."]], L:"t", v:5 }, { e:"3p + 2", g:"pie", n:3, bad:[36, 18], x:["3(p + 2)", "3 people each buy a pie and a $2 juice", "3 people buy pies, and one of them buys a $2 juice", "3 pies and 3 juices, for 2 people"], a:"3 pies at `p` dollars each, and $2 for the bag", w:[["3 pies and 2 bags", "That tells you how many things. 2 on its own is 2 dollars here, not 2 × a price."], ["3 pies, with $2 off", "$2 off would be `3p − 2`."]], L:"p", v:4 }, { e:"5m − 4", g:"muffin", n:5, bad:[49, -5], x:["5(m − 1)", "5 muffins, with $1 off each one", "5 muffins, with $1 off altogether", "4 muffins, and one for free"], a:"5 muffins at `m` dollars each, with $4 off", w:[["5 muffins, and 4 get eaten", "`m` is a price, so `5m` is a number of dollars. The 4 is dollars too."], ["1 muffin at `m` dollars", "That would be `m`. 4 is taken from the cost, not from the number of muffins."]], L:"m", v:3 }];
  /* 3: written in full (F), short (S), how it moves (A to B), the picture, what it is easy to write instead, and a number to test it with */
  const LNG = [
    { F:"a × 5 × b", S:"5ab", A:"a:a ×:o 5:c ×:q b:b", B:"5:c a:a b:b", say:"5 groups of `a × b`", ar:[{ r:"a", c:"b", t:"ab" }], L:{ a:2, b:3 }, w:[["a5b", "The same number, but the number goes first."], ["5(a + b)", "That adds `a` and `b`. Here they are multiplied."]], q1:["What is multiplied here?", "5, `a` and `b`, all together", ["Only `a` and `b`", "The 5 is multiplied too."], ["Nothing. `a` and `b` are added", "The signs are ×."]], bad:"5a + b", x:["Why does the 5 go first?", "Everyone agreed to write the number first", "it is only a rule for writing. `ab × 5` and `5ab` are the same number.", ["It is the largest", "Nobody knows how large `a` and `b` are."], ["You have to multiply by it first", "You can multiply in any order and get the same number."]] },
    { F:"2 × n × n", S:"2n^2", A:"2:c ×:o n:a ×:q n:b", B:"2:c n:a ^2:b", say:"2 groups of `n × n`", ar:[{ r:"n", c:"n", cp:2, t:"2n^2" }], L:{ n:3 }, w:[["4n", "`4n` is `4 × n`. Here two `n`’s are multiplied together."], ["(2n)^2", "That squares the 2 as well: `2 × n × 2 × n`."]], q1:["How many `n`’s are multiplied together?", "Two", ["Three", "The 2 is a number, not another `n`."], ["Four", "Count the `n`’s, not the numbers."]], bad:"(2n)^2", x:["What does the small 2 in `2n^2` belong to?", "Only the `n`", "`2n^2` is `2 × n × n`.", ["The 2 and the `n`", "Then it would need brackets: `(2n)^2`."], ["The 2 in front", "It is written after the `n`, so it belongs to the `n`."]] },
    { F:"(n + 3) ÷ 2", S:"{n + 3}/{2}", A:"(:l n:a +:p 3:k ):r ÷:bar 2:d", B:"[n:a +:p 3:k|2:d]:bar", say:"half of all of `n + 3`", ar:[{ r:1, c:"n + 3", cut:2, on:1 }], L:{ n:5 }, w:[["n + 3/2", "Only the 3 is over the 2. The bar has to go under all of `n + 3`."], ["2/{n + 3}", "That is `2 ÷ (n + 3)`."]], q1:["What is divided by 2?", "All of `n + 3`", ["Only the 3", "The brackets keep `n` and 3 together."], ["Only `n`", "The brackets keep `n` and 3 together."]], bad:"n + 3/2", x:["Where did the brackets go?", "The bar does their job", "everything above it is kept together.", ["They weren’t needed in the first place", "Without them, `n + 3 ÷ 2` divides only the 3."], ["Dividing takes them away", "Something still has to keep `n` and 3 together. It is the bar."]] },
    { F:"4 × (n + 1)", S:"4(n + 1)", A:"4:c ×:o (:l n:a +:p 1:k ):r", B:"4:c (:l n:a +:p 1:k ):r", say:"4 groups of `n + 1`", ar:[{ r:4, c:"n + 1" }], L:{ n:3 }, w:[["4n + 1", "Then only `n` is multiplied by 4. There are 4 groups of `n + 1`."], ["4 + n + 1", "The sign between 4 and the brackets is ×."]], q1:["What is multiplied by 4?", "All of `n + 1`", ["Only `n`", "The brackets keep `n` and 1 together."], ["Only the 1", "The brackets keep `n` and 1 together."]], bad:"4n + 1", x:["Why does `4(n + 1)` keep its brackets?", "They show that 4 multiplies all of `n + 1`", "without them only the `n` is multiplied.", ["Brackets always stay", "They go when they aren’t needed: `4 × (n)` is `4n`."], ["To show that you add first, then stop", "The 4 still multiplies what is inside."]] },
    { F:"n ÷ 3 + 2", S:"n/3 + 2", A:"n:a ÷:bar 3:d +:p 2:k", B:"[n:a|3:d]:bar +:p 2:k", say:"a third of `n`, then 2 more", ar:[{ r:1, c:"n", cut:3, on:1 }], L:{ n:6 }, w:[["{n + 2}/3", "Then the 2 is divided by 3 as well."], ["n/{3 + 2}", "The bar works like brackets, so that would be `n ÷ 5`."]], q1:["What is divided by 3?", "Only `n`", ["All of `n + 2`", "There are no brackets round `n` and 2, so ÷ comes before +."], ["Only the 2", "The 2 is added after `n ÷ 3`."]], bad:"{n + 2}/3", x:["Why is the 2 not over the 3?", "It is added after the dividing", "only `n` is divided by 3.", ["Only letters can go on top of the bar", "Numbers can go there too: `{n + 2}/3` is all of `n + 2`, divided by 3."], ["It is smaller than 3", "Its size has nothing to do with it."]] },
    { F:"n × n + n", S:"n^2 + n", A:"n:a ×:o n:b +:p n:c", B:"n:a ^2:b +:p n:c", say:"`n × n`, and one more `n`", ar:[{ r:"n", c:"n", t:"n^2" }, { r:1, c:"n", t:"n" }], L:{ n:4 }, w:[["n^3", "That is `n × n × n`. The last `n` is added."], ["2n + n", "`n × n` is `n^2`, not `2n`."]], q1:["What happens to the last `n`?", "It is added", ["It is multiplied by the others", "The sign in front of it is +."], ["It is squared", "Only the first two are multiplied together."]], bad:"n^3", x:["Can `n^2 + n` be written as one term?", "No. A square of `n`’s and a row of `n` aren’t the same thing", "`n^2` is `n` rows of `n`, and `n` is one row.", ["Yes: `n^3`", "`n^3` is `n × n × n`. When `n` is 4 that is 64, not 20."], ["Yes: `2n^2`", "That is two squares. Here there is one square and one row."]] },
    { F:"3 × n ÷ 4", S:"3n/4", A:"3:c ×:o n:a ÷:bar 4:d", B:"[3:c n:a|4:d]:bar", say:"3 groups of `n`, shared into 4 equal parts", ar:[{ r:1, c:"3n", cut:4, on:1 }], L:{ n:4 }, w:[["3n − 4", "The sign is ÷, not −."], ["4/{3n}", "That is `4 ÷ (3 × n)`."]], q1:["What is divided by 4?", "All of `3 × n`", ["Only the 3", "`3 × n` comes first, and all of it is divided."], ["Nothing. The 4 is taken away", "The sign is ÷."]], bad:"4/{3n}", x:["Which is the same as `3n/4`?", "`3 × n/4`", "3 groups of a quarter of `n`. When `n` is 4 they are both 3.", ["`3/{4n}`", "That is `3 ÷ (4 × n)`. When `n` is 4 it isn’t even 1."], ["`n/4 + 3`", "That adds 3. When `n` is 4 it is 4, not 3."]] }
  ];
  /* four ways to write it, and one is different. t0: a number that makes them all the same */
  const ODD = [
    { G:["n/2", "½n", "n ÷ 2"], X:"2/n", L:"n", t0:2, t1:6, m:["`2 ÷ n`", ["`n ÷ 2`", "`n` is underneath, so it is what you divide by."], ["Half of `n`", "Half of `n` is `n ÷ 2`."]], why:"`2/n` is `2 ÷ n`. The others are all half of `n`.", w:"½n" },
    { G:["n^2", "n × n", "n × n × 1"], X:"2n", L:"n", t0:2, t1:5, m:["`2 × n`", ["`n × n`", "That is `n^2`. In `2n` the 2 is a number that `n` is multiplied by."], ["`n + 2`", "Nothing is written between 2 and `n`, so they are multiplied."]], why:"`2n` is `2 × n`. The others are all `n × n`.", w:"n × n × 1" },
    { G:["2n^2", "2 × n × n", "n^2 + n^2"], X:"(2n)^2", L:"n", t0:0, t1:3, m:["`2 × n × 2 × n`", ["`2 × n × n`", "The brackets are squared, so the 2 is in there twice."], ["`2 × n × 2`", "The small 2 says how many times to write `2n`."]], why:"`(2n)^2` is `2 × n × 2 × n`, so it is multiplied by 2 twice. The others are multiplied by 2 once.", w:"n^2 + n^2" },
    { G:["{n + 6}/2", "(n + 6) ÷ 2", "½(n + 6)"], X:"n + 6/2", L:"n", t0:0, t1:4, m:["`n + 3`", ["`n/2 + 3`", "Only the 6 is over the 2, so `n` isn’t halved."], ["`(n + 6) ÷ 2`", "The bar is only under the 6."]], why:"In `n + 6/2` only the 6 is halved. In the others all of `n + 6` is.", w:"½(n + 6)" },
    { G:["3n", "n × 3", "n + n + n"], X:"n^3", L:"n", t0:0, t1:2, m:["`n × n × n`", ["`3 × n`", "The small 3 says how many `n`’s are multiplied."], ["`n + 3`", "The small 3 says how many `n`’s are multiplied."]], why:"`n^3` is `n × n × n`. The others are all 3 groups of `n`.", w:"n + n + n" }
  ];
  const BK = [
    { S:"3ab^2", F:"3 × a × b × b", A:"3:c a:a b:b ^2:d", B:"3:c ×:o a:a ×:p b:b ×:q b:d", w:[["3 × a × b × 2", "The small 2 counts the `b`’s. It isn’t a number to multiply by."], ["3 × a × b × a × b", "The 2 is only on the `b`, so only `b` is there twice."]], L:{ a:2, b:5 }, n:4, bad:[[60, "That multiplies by 2. The small 2 says `b × b`."], [900, "That squares all of it. The 2 is only on the `b`."]] },
    { S:"5n^2", F:"5 × n × n", A:"5:c n:a ^2:d", B:"5:c ×:o n:a ×:q n:d", w:[["5 × n × 5 × n", "The 2 is only on the `n`, so only `n` is there twice."], ["5 × n × 2", "The small 2 counts the `n`’s. It isn’t a number to multiply by."]], L:{ n:4 }, n:3, bad:[[400, "That squares the 5 as well. The 2 is only on the `n`."], [40, "That multiplies by 2. The small 2 says `n × n`."]] },
    { S:"ab/3", F:"a × b ÷ 3", A:"[a:a b:b|3:d]:bar", B:"a:a ×:o b:b ÷:bar 3:d", w:[["a + b ÷ 3", "Nothing is written between `a` and `b`, so they are multiplied."], ["3 ÷ (a × b)", "The 3 is underneath, so it is what you divide by."]], L:{ a:6, b:3 }, n:3, bad:[[21, "6 and 3 side by side aren’t 63. They are multiplied: 6 × 3."], [3, "That adds 6 and 3. Side by side means multiply."]] },
    { S:"2(a + b)", F:"2 × (a + b)", A:"2:c (:l a:a +:p b:b ):r", B:"2:c ×:o (:l a:a +:p b:b ):r", w:[["2 × a + b", "The brackets keep `a` and `b` together, so both are doubled."], ["2 + (a + b)", "Nothing is written between 2 and the brackets, so it is ×."]], L:{ a:3, b:4 }, n:3, bad:[[10, "That doubles only `a`. Both are in the brackets."], [68, "There is a × between the 2 and the brackets, and a + inside them."]] }
  ];
  /* 4: each clue rules one out, and the last card is the answer */
  const CLU = [
    { L:["n", "m"], C:[["5n − 4 + m", "a"], ["5n + 4 + m", "b"], ["n − 4 + 5m", "c"], ["5n − 4m", "d"]], K:[["It has three terms.", "d", "`5n − 4m` has two terms: `5n` and `−4m`."], ["The constant is −4.", "b", "The constant in `5n + 4 + m` is 4, not −4."], ["The coefficient of `n` is 5.", "c", "In `n − 4 + 5m` the coefficient of `n` is 1. The 5 goes with `m`."]], x:["m − 4 + 5n", ["4 + m + 5n", "The constant is 4, not −4."], ["5m − 4 + n", "Here the 5 goes with `m`."]] },
    { L:["x", "y"], C:[["7 − x + 2y", "a"], ["7 + x + 2y", "b"], ["2y − x", "c"], ["7 − 2x + y", "d"]], K:[["It has a constant.", "c", "Both terms of `2y − x` have a letter in them."], ["The coefficient of `y` is 2.", "d", "In `7 − 2x + y` the coefficient of `y` is 1."], ["The coefficient of `x` is −1.", "b", "In `7 + x + 2y` the coefficient of `x` is 1."]], x:["2y + 7 − x", ["2y − 7 + x", "Here the coefficient of `x` is 1."], ["7 − y + 2x", "Here the coefficient of `y` is −1."]] },
    { L:["a", "b"], C:[["a − 6b", "a"], ["6a − b", "b"], ["a + b − 6", "c"], ["6b − a", "d"]], K:[["There is no constant.", "c", "The constant in `a + b − 6` is −6."], ["The coefficient of `a` is positive.", "d", "In `6b − a` the coefficient of `a` is −1. It is the coefficient of `b` that is positive."], ["The coefficient of `b` is −6.", "b", "In `6a − b` the coefficient of `b` is −1. The 6 goes with `a`."]], x:["−6b + a", ["−a + 6b", "Here the coefficient of `a` is −1, and the coefficient of `b` is 6."], ["a + 6b", "Here the coefficient of `b` is 6, not −6."]] }
  ];
  /* where a letter can slide so that every strip fits on the line */
  function rgA(rows, l, o){ const mx = o && o.max || 16;
    const ok = n => rows.every(r => { const z = pcsA(r, { [l]:n }); return z.v >= -1e-9 && z.full <= mx && z.P.every(p => p.v >= 0); }), top = (o && o.hi) || 12; let lo = 0; while(lo < 12 && !ok(lo)) lo++; let hi = lo; while(hi < top && ok(hi + 1)) hi++; let M = hi; for(let n = lo; n <= hi; n++) rows.forEach(r => { M = Math.max(M, pcsA(r, { [l]:n }).full); }); return { lo, hi, M:Math.max(M, 6) };
  }
  const wh2 = (a, b) => { const L = []; for(let v = a; v <= b; v++) L.push(v); return L; };

  const pkL = () => Math.random() < .55 ? "n" : pick(LETS), byL = (A, l) => A.map((z, i) => [z, i]).filter(z => z[0].lv === l).map(z => z[1]);
  function mk1(l){
    const L = pkL(), r = Math.random();
    if(l === "sweet") return r < .5 ? { k:"var", L, e:Math.random() < .7 ? `${L} + ${rnd(2, 6)}` : `${L} − ${rnd(2, 4)}` } : (c => { const v = rnd(3, 8); return Math.random() < .7 ? { k:"one", L, lf:`${L} + ${c}`, rt:String(v + c), v } : { k:"one", L, lf:`${L} − ${c}`, rt:String(v), v:v + c }; })(rnd(2, 4));
    if(l === "mild") return r < .32 ? (v => pick([{ k:"one", L, lf:`2${L}`, rt:String(2 * v), v }, { k:"one", L, lf:`3${L}`, rt:String(3 * Math.min(v, 5)), v:Math.min(v, 5) }, { k:"one", L, lf:`10 − ${L}`, rt:String(10 - v), v }, { k:"one", L, lf:`2${L} + 1`, rt:String(2 * v + 1), v }]))(pick([2, 3, 4, 6])) : r < .56 ? { k:"sam", L, T:pick([6, 8, 10, 12]) } : { k:"asn", L, i:pick(byL(ASN, "mild")) };
    if(l === "med") return r < .62 ? { k:"asn", L, i:pick(byL(ASN, "med")) } : { k:"two", i:pick(byL(TWO, "med")) };
    return r < .4 ? { k:"asn", L, i:pick(byL(ASN, "spicy")) } : r < .65 ? { k:"two", i:pick(byL(TWO, "spicy")) } : { k:"mk", L, i:rnd(0, MK.length - 1) };
  }
  function mk2(l){
    const r = Math.random(), one = () => pick(["pie", "ticket", "muffin", "book", "apple"]);
    if(l === "sweet"){ const w = one(); return { k:"cost", w, n:rnd(2, 5), v:pick([3, 4, 5, 6, 7, 8]), L:Math.random() < .75 ? THG[w][2] : "d" }; }
    if(l === "mild") return r < .5 ? (P => { const v = rnd(2, 4), u = until(() => rnd(1, 5), x => x !== v, 1); return { k:"two2", A:[P[0], rnd(2, 4), v], B:[P[1], rnd(2, 3), u] }; })(pick(PAIR2)) : (c => ({ k:"cnt", c, v:rnd(3, 5), L:Math.random() < .6 ? BOX[c][6] : "n" }))(pick(Object.keys(BOX)));
    if(l === "med") return r < .5 ? (z => ({ k:"np", w:z, n:rnd(2, 5), v:until(() => rnd(3, 9), x => x !== 2, 4) }))(pick(["pie", "ticket", "muffin"])) : { k:"unit", u:pick(Object.keys(UNIT)), c:rnd(2, 6) };
    if(r < .36) return { k:"chg", w:one(), n:rnd(2, 4), T:pick([20, 40, 50]), L:"" }; if(r < .7) return { k:"said", A:["apple", rnd(2, 4), 1], B:["banana", rnd(2, 4), 2] }; return { k:"fit", i:rnd(0, FIT.length - 1) };
  }
  function mk3(l){
    const L = pkL(), r = Math.random();
    if(l === "sweet") return r < .68 ? { k:"mul", c:rnd(2, 6), L, v:rnd(3, 7), sw:Math.random() < .4 } : { k:"un", L, v:rnd(4, 8) };
    if(l === "mild") return r < .5 ? { k:"sq", L, v:rnd(3, 6) } : (d => ({ k:"div", d, L, v:d * (d === 2 ? rnd(3, 6) : rnd(2, 3)) }))(pick([2, 3, 4, 5]));
    if(l === "med") return { k:"lng", i:rnd(0, LNG.length - 1) }; return r < .55 ? { k:"odd", i:rnd(0, ODD.length - 1) } : { k:"bk", i:rnd(0, BK.length - 1) };
  }
  const SGN = [{ T:["5x", "−3", "+2y"], L:{ x:2, y:4 } }, { T:["8", "−3x", "+y"], L:{ x:2, y:5 } }, { T:["2a", "−5b", "+9"], L:{ a:6, b:2 } }, { T:["4n", "−m", "−6"], L:{ n:5, m:3 } }, { T:["7", "−2k", "+4h"], L:{ k:3, h:2 } }], HID = [{ T:["x", "−y", "+6"], L:{ x:5, y:2 } }, { T:["n/4", "−n^2", "+2"], L:{ n:4 } }, { T:["3ab", "−a", "+1"], L:{ a:2, b:4 } }, { T:["9", "−x^2", "+x/2"], L:{ x:2 } }, { T:["m", "−4n^2", "−1"], L:{ m:7, n:1 } }];
  function mk4(l){
    if(l === "sweet"){ const a = rnd(2, 5); return { k:"cut", L:pkL(), a, b:until(() => rnd(2, 9), b => b !== a, 7), f:Math.random() < .35 ? 1 : 0, v:2 }; } if(l === "mild") return Object.assign({ k:"sgn" }, JSON.parse(JSON.stringify(pick(SGN)))); if(l === "med") return Object.assign({ k:"hid" }, JSON.parse(JSON.stringify(pick(HID)))); return { k:"clu", i:rnd(0, CLU.length - 1) };
  }
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = [mk1, mk2, mk3, mk4][tab - 1](l); q.tab = tab; q.l = l; if(q.k === "chg") q.L = THG[q.w][2]; return q; }
  const FIRST = { 1:{ sweet:{ k:"one", L:"n", lf:"n + 3", rt:"8", v:5 }, mild:{ k:"asn", L:"n", i:0 }, med:{ k:"two", i:0 }, spicy:{ k:"mk", L:"n", i:0 } }, 2:{ sweet:{ k:"cost", w:"pie", n:3, v:4, L:"p" }, mild:{ k:"two2", A:["apple", 3, 2], B:["banana", 2, 1] }, med:{ k:"np", w:"pie", n:3, v:4 }, spicy:{ k:"said", A:["apple", 2, 1], B:["banana", 3, 2] } }, 3:{ sweet:{ k:"mul", c:3, L:"n", v:5, sw:false }, mild:{ k:"sq", L:"n", v:5 }, med:{ k:"lng", i:2 }, spicy:{ k:"odd", i:0 } }, 4:{ sweet:{ k:"cut", L:"n", a:4, b:7, f:0, v:2 }, mild:Object.assign({ k:"sgn" }, SGN[0]), med:Object.assign({ k:"hid" }, HID[0]), spicy:{ k:"clu", i:0 } } };
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? "sweet" : S.set.lev; return Object.assign(JSON.parse(JSON.stringify(FIRST[t][l])), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ALG-C-01", "Generalises number properties to operate with algebraic expressions including expansion and factorisation"];
  function derive(q){
    LET2.clear(); const R = {}, k = q.k, two = (a, b) => { R.L1 = a; R.L2 = b; LET2.add(b); };
    if(k === "sam" || k === "two") two("a", "b"); if(k === "two2" || k === "said") two(THG[q.A[0]][2], THG[q.B[0]][2]); if(k === "np") two("n", THG[q.w][2]); if(k === "clu") two(...CLU[q.i].L); if(k === "lng" && LNG[q.i].L.b || k === "bk" && BK[q.i].L.b) two("a", "b"); if(k === "sgn" || k === "hid"){ const Z = Object.keys(q.L); if(Z[1]) two(Z[0], Z[1]); }
    if(k === "asn"){ const z = ASN[q.i]; Object.assign(R, { l:xx(z.l, q.L), r:xx(z.r, q.L), an:z.an, at:z.at, why:mt(z.why, q.L) }); }
    if(k === "own1"){ Object.assign(R, { l:q.e1, r:q.e2 }); }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [], fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({}, z || {})); };
  const Y = (words, why) => [words, Yes(why)], both = f => z => { z.stV = f; return z; };
  /* strips on a line, for one letter */
  const stO = (g, l, rows) => (n, o) => Object.assign({ m:"st", L:{ [l]:n }, rows, lo:g.lo, hi:g.hi, M:g.M }, o || {});
  /* a step where the knob is slid: f keeps where it is and the numbers tried. all: every number on the line; end: where it stops */
  function slideD(id, F, z){
    const f = () => fdOf(id, { L:Object.assign({}, z.L), tr:[] }), S0 = () => F(f().L, { tr:f().tr, hand:1 }), all = z.all || [], sc = z.scan;
    return { st0:S0, hands:true, sl:z.sl || null, stV:v => v !== "a" || f().mv ? F(f().L, { tr:v === "a" ? [...new Set(all.concat(f().tr))] : f().tr, hand:1 }) : F(z.end || z.L, Object.assign({ tr:all, hand:1 }, sc ? { scan:sc } : {})), fin:() => F(z.end || z.L, { tr:all, hand:1 }), onV:v => { f().mv = 0; if(v === "a" && z.end) f().L = Object.assign({}, z.end); } };
  }
  const ALPH = (add, set, L) => { if(set.tem) add("al", "Its place in the alphabet?", "A student has a theory.", { ask:askD(`A student says ${LX(L)} must be ${alph(L)}, because it is the ${nth(alph(L))} letter of the alphabet. What would you say?`, [Y("Its place in the alphabet doesn’t matter", `the letter is only a name for a number. It could be any letter.`), ["That is right", `Then a different letter would always be a different number. But ${AX("a + 3 = 8")} and ${AX("z + 3 = 8")} are both true for 5.`], ["It is right only when there is an = sign", "It is the equation that tells you the number, not the alphabet."]]) }); };
  const live = (add, tip) => add("live", "Explore", tip, liveD());

  /* ---------------- tab 1 ---------------- */
  const minusE = e => /−/.test(e);
  function stepsVar(add, q, R, set){
    const L = q.L, e = q.e, c = +e.split(" ")[2], mi = minusE(e), g = rgA([e], L, { hi:mi ? 12 : 9 }), n0 = mi ? c + 4 : 4, v = vA(e, { [L]:n0 }), E = AX(e), l = LX(L), P = stO(g, L, [e]), F = (Lt, o) => P(Lt[L], Object.assign({ vals:1, cap:0 }, o)), K = wh2(g.lo, g.hi), hf = mi ? c + 2.5 : 2.5;
    add("in", "Put a number in", `${l} stands for a number.`, { dur:900, st0:F({ [L]:n0 }, { nv:1 }), ask:askD(`${l} is ${n0} here. What is ${E}?`, mi ? [Y(vs(v), `${n0} − ${c} = ${v}.`), [vs(n0 + c), `That adds ${c}. The sign is −.`], [`${n0}${c}`, "That puts the digits side by side."]] : [Y(vs(v), `${n0} + ${c} = ${v}.`), [`${n0}${c}`, `That puts the digits side by side. + ${c} means ${c} more.`], [vs(n0 * c), `That is ${n0} × ${c}. The sign is +.`]]), stV:z => F({ [L]:n0 }, z === "a" ? { tr:[n0] } : { nv:1 }), fin:() => F({ [L]:n0 }, { tr:[n0] }), w:[LINE(`${WN({ [L]:n0 })} ${wkA(e, { [L]:n0 })}`, { gate:"in" })] });
    add("sl", "Slide it along", `The purple numbers are what ${E} is worth.`, Object.assign({ dur:300, ask:Object.assign(askD(`Slide ${l}. What happens to ${E}?`, [Y(`It is always ${c} ${mi ? "less" : "more"} than ${l}`, `each time ${l} changes, ${E} changes with it.`), [`It stays ${v}`, `Only while ${l} is ${n0}. Slide ${l} and watch.`], [`It goes up by ${c} each time`, `When ${l} goes up by 1, ${E} goes up by 1 too.`]]), { ms:2600 }) }, slideD("sl", F, { L:{ [L]:n0 }, all:K, scan:[g.lo, g.hi], end:{ [L]:n0 } })));
    add("so", "So what is it worth?", "Think about the numbers under the line.", { ask:askD(`So what number is ${E}?`, [Y(`It depends on ${l}`, `${l} can be a different number each time, so ${E} can too.`), [vs(v), `That was only when ${l} was ${n0}.`], [`${c}, because ${l} has no number`, `${l} isn’t nothing. It is a number, whichever one you choose.`]]), w:[SENT(`${l} is a pronumeral: a letter that stands for a number. Here it can stand for different numbers, so it is also called a variable.`, { gate:"so" })] });
    if(set.what) add("wh", "In between?", `Does ${l} have to be a whole number?`, { ask:Object.assign(askD(`Does ${l} have to be a whole number?`, [Y("No. It can be any number", `when ${l} is ${hf}, ${E} is ${vs(vA(e, { [L]:hf }))}.`), ["Yes", "Look at the line. There are numbers between the whole numbers too."], ["No, but it can’t be less than 0", `It can. If ${l} is −1, then ${wkA(e, { [L]:-1 })}.`]]), { ms:700 }), stV:z => F({ [L]:z === "a" ? hf : n0 }, { tr:K }) });
    ALPH(add, set, L); live(add, "Choose two expressions, then slide the letter.");
  }
  function stepsOne(add, q, R, set){
    const L = q.L, l = LX(L), E = AX(q.lf), Q = EQA(q.lf, q.rt), r = +q.rt, g = rgA([q.lf, q.rt], L), n0 = q.v - 2 >= g.lo ? q.v - 2 : q.v + 2, F = (Lt, o) => stO(g, L, [q.lf, q.rt])(Lt[L], o), A = { [L]:n0 }, B = { [L]:q.v }, up = vA(q.lf, { [L]:g.hi }) > vA(q.lf, { [L]:g.lo }), nx = q.v + 1 <= g.hi ? q.v + 1 : q.v - 1, K = wh2(g.lo, g.hi), a0 = vA(q.lf, A), L3 = L === "x" ? "k" : "x", oth = q.lf.split(L).join(L3);
    add("in", "Try a number", `${l} stands for a number. Is this the right one?`, { dur:900, st0:F(A, { cap:0, nv:1 }), ask:askD(`${l} is ${n0} here. Is ${Q} true?`, [Y(`No. ${E} is ${vs(a0)}`, `${wkA(q.lf, A)}, and that isn’t ${r}.`), [`Yes. ${E} is ${r}`, `${wkA(q.lf, A)}.`], [`Yes, because ${l} can be any number`, `It can be, but this equation isn’t true for every number. ${wkA(q.lf, A)}.`]]), stV:() => F(A, { tr:[n0] }), fin:() => F(A, { tr:[n0] }), w:[LINE(`${WN({ [L]:n0 })} ${EQA(q.lf, q.rt, A)}`, { gate:"in" })] });
    add("sl", "Slide it until it is true", "✓ means true, and ✗ means not true.", Object.assign({ dur:300, ask:Object.assign(askD(`Slide ${l}. Which numbers make ${Q} true?`, [Y(`Only ${q.v}`, `${wkA(q.lf, B)}. Every other number makes it more or less than ${r}.`), [`${q.v} and every number after it`, `Try ${nx}: ${EQA(q.lf, q.rt, { [L]:nx })}.`], ["Every number", `Look at ${n0}: ${EQA(q.lf, q.rt, A)}.`]]), { ms:2800 }), w:[LINE(`${WN({ [L]:q.v })} ${EQA(q.lf, q.rt, B)}`, { gate:"sl", ans:true })] }, slideD("sl", F, { L:A, all:K, scan:[g.lo, g.hi], end:B })));
    add("wy", "Why is there only one?", "Watch the top strip as the letter moves.", { ask:askD(`Why is there only one number that works?`, [Y(`As ${l} goes up, ${E} goes ${up ? "up" : "down"}, so it is ${r} only once`, "after that it has gone past."), [`${r} is the ${up ? "largest" : "smallest"} number that ${E} can be`, `It can go past ${r}. Look at the ends of the line.`], [`${l} is always ${q.v}`, `Only in this equation. In another one it can be a different number.`]]) });
    add("rb", `Rub out = ${r}`, "Now there is nothing to make true.", { dur:900, st0:F(B, { hide2:1, vals:1, tr:[] }), ask:Object.assign(askD(`Only ${E} is left. What can ${l} be now?`, [Y("Any number", `for every ${l} it has a value, and none of them is wrong.`), [`Still only ${q.v}`, `${q.v} was the number that made it ${r}. The ${r} has gone.`], ["Nothing. There is no answer", `It has a value for every ${l}. When ${l} is ${nx}, it is ${vs(vA(q.lf, { [L]:nx }))}.`]]), { ms:2400 }), stV:z => F(B, z === "a" ? { hide2:1, vals:1, tr:K, scan:[g.lo, g.hi] } : { hide2:1, vals:1, tr:[] }), fin:() => F(B, { hide2:1, vals:1, tr:K }), w:[SENT(`${l} is a pronumeral: a letter that stands for a number. In ${Q} it is one number. In ${E} it can be any number, so it is called a variable.`, { gate:"rb" })] });
    if(set.what) add("ot", "Another letter?", "Only the letter has changed.", { st0:stO(g, L3, [oth, q.rt])(q.v, { cap:0, tr:[] }), ask:askD(`${EQA(oth, q.rt)}. What is ${LX(L3)}?`, [Y(`${q.v} as well`, "the letter is only a name for the number. Nothing else has changed."), ["A different number, because it is a different letter", `Put ${q.v} in: ${EQA(oth, q.rt, { [L3]:q.v })}.`], [`You can’t tell`, `You can. It is the number that makes it true: ${EQA(oth, q.rt, { [L3]:q.v })}.`]]) });
    ALPH(add, set, L); live(add, "Choose two expressions, then slide the letter.");
  }
  function stepsSam(add, q, R, set){
    const T = q.T, L = q.L, l = LX(L), h = T / 2, x = h - 1, y = h + 1, e = `${L} + ${L}`, N = (n, o) => Object.assign({ m:"st", L:{ [L]:n }, rows:[e, String(T)], lo:0, hi:Math.min(8, T), M:16 }, o || {}), AB = (z, o) => Object.assign({ m:"st", L:z, rows:["a + b", String(T)], lo:0, hi:T, M:Math.max(T, 10) }, o || {}), Q1 = EQA(e, String(T)), Q2 = EQA("a + b", String(T)), a = LX("a"), b = LX("b"), P = { a:x, b:y }, F = { a:h, b:h }, sh = { L:P, all:[], end:F };
    add("sm", "The same letter twice", "Look at the two purple pieces.", Object.assign({ dur:900, ask:askD(`${Q1}. Can the first ${l} be ${x}, and the second ${l} be ${y}?`, [Y(`No. The same letter is the same number every time`, `slide ${l}, and both pieces change together.`), [`Yes, because ${x} + ${y} = ${T}`, `${x} + ${y} is ${T}, but ${l} can’t be ${x} and ${y} at once.`], ["Yes, if you say which one is which", "Then you would need two different letters."]]) }, slideD("sm", (Lt, o) => N(Lt[L], Object.assign({ marks:0 }, o)), { L:{ [L]:x }, all:[], end:{ [L]:x } })));
    add("wn", `So what is it?`, "Both pieces have to be the same length.", { st0:N(x), ask:Object.assign(askD(`So which number makes ${Q1} true?`, [Y(vs(h), `${h} + ${h} = ${T}.`), [vs(T), `${EQA(e, String(T), { [L]:T })}.`], [vs(x), `${EQA(e, String(T), { [L]:x })}.`]]), { ms:900 }), stV:z => N(z === "a" ? h : z === "b" ? Math.min(8, T) : x), fin:() => N(h), w:[LINE(`${WN({ [L]:h })} ${EQA(e, String(T), { [L]:h })}`, { gate:"wn", ans:true })] });
    add("ab", "Now two letters", `${a} and ${b} each stand for a number.`, { dur:900, st0:AB(P), ask:askD(`${Q2}. Can ${a} be ${x}, and ${b} be ${y}?`, [Y("Yes. Two letters can be two different numbers", `${x} + ${y} = ${T}.`), ["No. They have to be the same number", "Only the same letter has to be the same number."], [`No. ${a} is 1 and ${b} is 2`, `A letter’s place in the alphabet doesn’t matter.`]]), w:[LINE(`${WN(P)} ${EQA("a + b", String(T), P)}`, { gate:"ab" })] });
    add("eq", "Can they be the same?", `Slide ${a}. Then ${b} changes too, to keep it true.`, Object.assign({ dur:300, ask:Object.assign(askD(`Slide ${a} or ${b}. Can they both be ${h}?`, [Y("Yes. Different letters can be the same number", `${h} + ${h} = ${T} is true.`), ["No. Different letters are always different numbers", `Nothing says so. ${h} + ${h} = ${T} is true.`], [`No, because then you would write ${AX(e)}`, `You could write that too. But ${EQA("a", String(h))} and ${EQA("b", String(h))} does make ${Q2} true.`]]), { ms:900 }), w:[SENT("The same letter is the same number every time. Different letters can be different numbers, or the same number.", { gate:"eq" })] }, slideD("eq", AB, Object.assign({ sl:{ sum:T } }, sh))));
    if(set.what) add("hm", "How many pairs?", "Think about the numbers in between, too.", { ask:Object.assign(askD(`How many pairs of numbers make ${Q2} true?`, [Y("More than you could ever list", `2.5 and ${T - 2.5} is one, and there are always more numbers in between.`), [`${T + 1}`, `That is only the whole numbers from 0 to ${T}. What about 2.5 and ${T - 2.5}?`], ["Only one", `${x} and ${y} is one, and ${h} and ${h} is another.`]]), { ms:800 }), stV:z => AB(z === "a" ? { a:2.5, b:T - 2.5 } : F) });
    ALPH(add, set, L); live(add, "Choose two expressions, then slide the letter.");
  }
  const VD = { A:["Always", "It is true for every number"], S:["Sometimes", "It is true for some numbers"], N:["Never", "It isn’t true for any number"] }, VO = ["A", "S", "N"];
  /* a verdict: the three words stay in the same order. why = { A, S, N } */
  const verdQ = (q, an, why, o) => { const id = z => z === an ? "a" : z === VO.filter(y => y !== an)[0] ? "b" : "c"; return Object.assign({ q, ms:1200, keep:true, opts:VO.map(z => [id(z), VD[z][0]]), ok:"a", why:Object.fromEntries(VO.map(z => [id(z), z === an ? Yes(why[z]) : why[z]])) }, o || {}); };
  function stepsAsn(add, q, R, set){
    const L = q.L, l = LX(L), an = R.an, Q = EQA(R.l, R.r), g = rgA([R.l, R.r], L), at = R.at, F = (Lt, o) => stO(g, L, [R.l, R.r])(Lt[L], o), v = n => [vA(R.l, { [L]:n }), vA(R.r, { [L]:n })], K = wh2(g.lo, g.hi), okN = K.filter(n => near(...v(n))), noN = K.filter(n => !near(...v(n)));
    const n0 = an === "S" ? noN.filter(n => n > 0 && n !== 1).sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3))[0] : clamp(3, g.lo, g.hi), A = { [L]:n0 }, [a, b] = v(n0), TT = n => EQA(R.l, R.r, { [L]:n }), end = { [L]:an === "S" ? at : n0 }, d = Math.abs(a - b), S1 = AX(R.l), S2 = AX(R.r), med = q.l === "med", big = 1000000, bigW = R.l.length < 2 ? "" : "";
    const lots = [...R.l.matchAll(/(\d)[a-z]/g)].map(m => +m[1])[0] || [...R.r.matchAll(/(\d)[a-z]/g)].map(m => +m[1])[0], c1 = /\d[a-z(]/.test(R.l), jx = lots && String(lots) + n0;
    const call = () => add("call", "What do you think?", "There is no need to be sure yet.", { dur:700, st0:F(A, { cap:0, nv:1, marks:0 }), ask:{ q:`${Q}. Is it always true, sometimes true or never true?`, keep:true, hold:true, ok:an, why:{}, opts:VO.map(z => [z, VD[z][0]]) } });
    const inn = () => { const W = [Y(a === b ? `${a} and ${b}, the same` : `${a} and ${b}`, `${sdW(R.l, A)}, and ${sdW(R.r, A)}.`)]; if(jx && +jx !== a && +jx !== b) W.push(c1 ? [`${jx} and ${b}`, `${AX(lots + L)} is ${lots} × ${l}, so put ${lots} × ${n0}.`] : [`${a} and ${jx}`, `${AX(lots + L)} is ${lots} × ${l}, so put ${lots} × ${n0}.`]); if(a !== b) W.push([`${b} and ${a}`, `On the left, ${sdW(R.l, A)}.`], [`${a} and ${a}, the same`, `On the right, ${sdW(R.r, A)}.`]); else W.push([`${a} and ${a + 1}`, `On the right, ${sdW(R.r, A)}.`], [`${a + 1} and ${b}`, `On the left, ${sdW(R.l, A)}.`]);
      add("in", "Try one number", `The left side, and then the right side.`, { dur:500, st0:F(A, { cap:0, nv:1, marks:0 }), ask:askD(`${l} is ${n0} here. What are the two sides worth?`, W), stV:z => F(A, z === "a" ? { tr:[n0] } : { cap:0, nv:1, marks:0 }), fin:() => F(A, { tr:[n0] }), w:[LINE(`${WN({ [L]:n0 })} ${TT(n0)} ${near(a, b) ? "✓" : "✗"}`, { gate:"in" })] }); };
    const no = noN[0] == null ? n0 : noN.includes(n0) ? n0 : noN[0], WH = { A:an === "A" ? "every number tried works. But that isn’t every number, so it needs a reason." : `Not when ${l} is ${vs(no)}: ${TT(no)}.`, S:an === "S" ? `only ${vs(at)} works: ${TT(at)}.` : an === "A" ? "Every number you try works. Can you find one that doesn’t?" : "Not one number works. Can you find one that does?", N:an === "N" ? "not one number tried works. But that isn’t every number, so it needs a reason." : `It is true when ${l} is ${vs(an === "S" ? at : n0)}: ${TT(an === "S" ? at : n0)}.` };
    const sl = () => add("sl", "Try the others", at != null && !isInt(at) ? "Try the numbers in between, too." : "✓ means true, and ✗ means not true.", Object.assign({ dur:300, back:med ? null : (lg => { const p = S.votes.call; return lg ? " You said sometimes." : p == null ? "" : ` You said ${VD[p][0].toLowerCase()}.`; }), ask:verdQ(`Slide ${l}. When is ${Q} true?`, an, WH, { ms:2800 }) }, slideD("sl", F, { L:A, all:at != null && !isInt(at) ? K.concat(at) : K, scan:[g.lo, g.hi], end })));
    const WY = { A:[["It worked for every number tried", "There are more numbers than that. You can’t try them all, so you need a reason."], [`It worked when ${l} was ${n0}`, "One number that works doesn’t show that every number will."]], S:[[`${l} can’t be more than ${vs(at)}`, at + 1 <= g.hi ? `It can. Then the two sides aren’t the same: ${TT(at + 1)}.` : `It can, but then the two sides aren’t the same.`], [`${S1} is always more than ${S2}`, (z => `Not when ${l} is ${vs(z)}: ${TT(z)}.`)([...K.filter(n => n > 0), at].find(n => v(n)[0] < v(n)[1] || n === at))]], N:[[`It didn’t work when ${l} was ${n0}`, "One number that doesn’t work only shows that it isn’t always true. It takes a reason to show that it never is."], [`${l} isn’t large enough yet`, `Slide ${l} as far as you like. The two sides stay as far apart as they were.`]] }[an];
    const wy = () => add("wy", { A:"Why is it always true?", S:"Why only then?", N:"Why is it never true?" }[an], "Look at the pieces, not only at the ✓ and ✗.", { ask:askD({ A:"What makes you sure that it works for every number?", S:`Why does it work only when ${l} is ${vs(at)}?`, N:"What makes you sure that no number works?" }[an], [Y(R.why, { A:"so it doesn’t matter which number it is.", S:TT(at) + ".", N:"so it doesn’t matter which number it is." }[an]), ...WY]), w:[LINE(`${VD[an][0]} true: ${Q}`, { gate:"wy", ans:true }), SENT(R.why + ".", { gate:"wy" })] });
    const vf = vs(a, 2), say = () => add("sy", "Say why first", "Look at the pieces before you slide.", { dur:700, st0:F(A, { cap:0, nv:1, marks:0 }), ask:askD(`${Q}. Is it always, sometimes or never true?`, [Y(`${VD[an][0]}. ${R.why}`, "now slide it to check."), ...{ A:[["Sometimes. It depends on the number", "Look for how many groups of the letter each side has, and what else it has."], ["Never. The two sides are written differently", "They look different, but they can still be the same amount."]], S:[["Always. There is a letter on both sides", `Try ${vs(no)}: ${TT(no)}.`], ["Never. The two sides are written differently", `Try ${vs(at)}: ${TT(at)}.`]], N:[["Sometimes. There may be a number you haven’t tried", "Compare the pieces. What does one side have that the other doesn’t?"], ["Always. There is a letter on both sides", `Try ${n0}: ${TT(n0)}.`]] }[an]]), w:[SENT(R.why + ".", { gate:"sy" })] });
    if(med){ say(); inn(); sl(); } else { call(); inn(); sl(); wy(); }
    if(set.what) add("wh", { A:"What about a million?", S:"One that works", N:"What about a million?" }[an], { A:"The line isn’t long enough to show it.", S:"Is one enough?", N:"The line isn’t long enough to show it." }[an], { ask:askD({ A:`${l} is a million. Are the two sides still the same?`, S:`${vs(at)} works. Does that show that ${Q} is always true?`, N:`${l} is a million. Are the two sides the same then?` }[an], { A:[Y("Yes, for the same reason", R.why.charAt(0).toLowerCase() + R.why.slice(1) + "."), ["You can’t know until you work it out", "The reason works for every number, so you don’t have to."], ["No. The number is too large", "The size of the number doesn’t change the reason."]], S:[Y("No. One number that doesn’t work is enough to show that it isn’t", `${TT(no)}, for example.`), ["Yes. If it works once, it always works", `Try ${vs(no)}: ${TT(no)}.`], ["Yes, if the number is large", `Try ${vs(noN[noN.length - 1])}: ${TT(noN[noN.length - 1])}.`]], N:[Y("No, for the same reason", R.why.charAt(0).toLowerCase() + R.why.slice(1) + "."), ["Nearly, so you can say that they are", "Nearly the same isn’t the same."], ["You can’t know until you work it out", "The reason works for every number, so you don’t have to."]] }[an]) });
    ALPH(add, set, L); live(add, "Choose two expressions, then slide the letter.");
  }
  function stepsTwo(add, q, R, set){
    const z = TWO[q.i], a = LX("a"), b = LX("b"), Q = EQA(z.l, z.r), F = (L, o) => Object.assign({ m:"st", L, rows:[z.l, z.r], lo:0, hi:8, M:Math.max(8, vA(z.l, { a:8, b:8 }), vA(z.r, { a:8, b:8 })) > 16 ? 17 : z.l === "a" || z.l === "a + 2" ? 10 : 16 }, o || {}), A = z.from, x = vA(z.l, A), y = vA(z.r, A), TT = L => EQA(z.l, z.r, L), same = near(x, y), ev = z.ev || A, vE = L => `${EQA("a", String(L.a))} and ${EQA("b", String(L.b))}`, an = z.an, why = mt(z.why);
    add("call", "What do you think?", "There is no need to be sure yet.", { dur:800, st0:F(A, { cap:0, nv:1 }), ask:{ q:`${Q}. Is it always true, sometimes true or never true?`, keep:true, hold:true, ok:an, why:{}, opts:VO.map(k => [k, VD[k][0]]) } });
    add("in", "Try one pair", "The left side, and then the right side.", { dur:300, ask:askD(`${a} is ${A.a} and ${b} is ${A.b} here. What are the two sides worth?`, same ? [Y(`${x} and ${y}, the same`, `${wkA(z.l, A)}, and ${wkA(z.r, A)}.`), [`${x} and ${y + 1}`, `On the right, ${sdW(z.r, A)}.`], [`${x + 1} and ${y}`, `On the left, ${sdW(z.l, A)}.`]] : [Y(`${x} and ${y}`, `${sdW(z.l, A)}, and ${sdW(z.r, A)}.`), [`${y} and ${x}`, `On the left, ${sdW(z.l, A)}.`], [`${x} and ${x}, the same`, `On the right, ${sdW(z.r, A)}.`]]), stV:k => F(A, k === "a" ? {} : { cap:0, nv:1 }), fin:() => F(A), w:[LINE(`${WN(A)} ${TT(A)} ${same ? "✓" : "✗"}`, { gate:"in" })] });
    const near2 = { a:5, b:5 }, wS = [["Never. Two letters are always two different numbers", near(vA(z.l, near2), vA(z.r, near2)) ? `Nothing says so. Slide both to 5: ${TT(near2)}.` : `They don’t have to be. And ${vE(ev)} works: ${TT(ev)}.`], [`Every time, whatever ${a} and ${b} are`, `Not for ${vE(A)}: ${TT(A)}.`]], wA = [[`Only when ${a} and ${b} are the same number`, `It was true for ${vE(A)}, and they aren’t the same.`], ["Never", `It was true for ${vE(A)}: ${TT(A)}.`]], wN = [[`When ${a} and ${b} are the same number`, `Slide both to 5: ${TT(near2)}.`], [`When ${b} is 1 more than ${a}`, `Try 4 and 5: ${TT({ a:4, b:5 })}.`]];
    add("sl", "Slide both of them", "Each letter has its own knob.", Object.assign({ dur:300, back:lg => { const p = S.votes.call; return lg ? " You said sometimes." : p == null ? "" : ` You said ${VD[p][0].toLowerCase()}.`; }, ask:Object.assign(askD(`Slide ${a} and ${b}. When is ${Q} true?`, [Y(mt(z.right), why.charAt(0).toLowerCase() + why.slice(1).replace(/^<span/, "<span")), ...(an === "S" ? wS : an === "A" ? wA : wN)]), { ms:900 }), w:[LINE(an === "N" ? `Never true: ${Q}` : `${WN(ev)} ${TT(ev)} ✓`, { gate:"sl", ans:true }), SENT(an === "S" ? `${VD.S[0]} true. ${why}` : `${VD[an][0]} true. ${why}`, { gate:"sl" })] }, slideD("sl", F, { L:A, all:[], end:ev })));
    if(set.what){ const N = (n, o) => Object.assign({ m:"st", L:{ n }, rows:["n + n", "10"], lo:0, hi:8, M:16 }, o || {}), n = LX("n"); add("sm", "And the same letter?", "Compare the two purple pieces.", { dur:800, st0:N(4), ask:Object.assign(askD(`Now look at ${EQA("n + n", "10")}. Can one ${n} be 4 and the other 6?`, [Y("No. The same letter is the same number every time", "so both are 5."), ["Yes, because 4 + 6 = 10", `4 + 6 is 10, but ${n} can’t be 4 and 6 at once.`], [`Yes, just like ${a} and ${b}`, `${a} and ${b} are two letters. Here there is only one.`]]), { ms:800 }), stV:k => N(k === "a" ? 5 : 4), fin:() => N(5), w:[SENT("The same letter is the same number every time. Different letters can be different numbers, or the same number.", { gate:"sm" })] }); }
    if(set.tem) add("al", "One letter each?", "A student has a theory.", { ask:askD(`A student says ${a} is 1 and ${b} is 2, because of the alphabet. What would you say?`, [Y("Its place in the alphabet doesn’t matter", "a letter is only a name for a number."), ["That is right", `Then ${EQA("a + b", "10")} could never be true.`], [`It is right for ${a} and ${b} only`, "It isn’t right for any letter."]]) });
    live(add, "Choose two expressions, then slide the letter.");
  }
  function stepsMk(add, q, R, set){
    const z = MK[q.i], L = q.L, l = LX(L), X = e => xx(e, L), lf = X(z.l), Q = AX(lf), C = { A:X(z.A), N:X(z.N), S:X(z.S) }, g = rgA([lf, C.A, C.N, C.S], L), K = wh2(g.lo, g.hi), n1 = z.v === 1 ? 2 : 1, F = (e, n, o) => Object.assign({ m:"st", L:{ [L]:n }, rows:[lf, e], lo:g.lo, hi:g.hi, M:g.M }, o || {}), G2 = n => F(lf, n, { hide2:1, cap:0, marks:0 }), full = (k, scan) => F(C[k], k === "S" ? z.v : n1, scan ? { tr:K, scan:[g.lo, g.hi] } : { tr:K }), df = z.d, dN = Math.abs(vA(lf, { [L]:n1 }) - vA(C.N, { [L]:n1 })), GP = `<span class="nw eqn">${axH0(AT(lf))} = <span class="gapB"></span></span>`;
    const WY = { A:`Every number makes that true: both sides are always the same.`, N:`No number makes that true. One side is always ${dN} more.`, S:`That is true when ${l} is ${z.v}, but not when ${l} is ${n1}: ${EQA(lf, C.S, { [L]:n1 })}.` }, row = (k, t, tip, qu, yes) => { const O2 = ["A", "N", "S"].filter(y => y !== k); add(k.toLowerCase(), t, tip, { dur:500, st0:G2(n1), ask:Object.assign(askD(qu, [Y(AX(C[k]), yes), ...O2.map(y => [AX(C[y]), WY[y]])]), { ms:2800 }), stV:v => full(v === "a" ? k : v === "b" ? O2[0] : O2[1], 1), fin:() => full(k), w:[LINE(`${EQA(lf, C[k])}&ensp;<small class="un">${{ A:"always true", N:"never true", S:"true once" }[k]}</small>`, { gate:k.toLowerCase() })] }); };
    row("A", "Make it always true", "Choose the other side, and watch the line.", `Finish ${GP} so that <b>every</b> number makes it true.`, "both sides are the same, whatever the number is.");
    row("N", "Make it never true", "Now one that no number can make true.", `Finish ${GP} so that <b>no</b> number makes it true.`, `one side is always ${dN} more.`);
    row("S", "Make it true just once", "Now one that is true for a single number.", `Finish ${GP} so that <b>one</b> number makes it true.`, `one number works, and the others don’t.`);
    add("wn", "Which number?", "Put it in on both sides.", { ask:askD(`Which number makes ${EQA(lf, C.S)} true?`, [Y(vs(z.v), `${EQA(lf, C.S, { [L]:z.v })}.`), ...[z.v + 1, z.v - 1, z.v + 2].map(n => [vs(n), `${EQA(lf, C.S, { [L]:n })}.`])]), w:[LINE(`${WN({ [L]:z.v })} ${EQA(lf, C.S, { [L]:z.v })}`, { gate:"wn", ans:true })] });
    if(set.what){ const [t, r, w1, w2] = z.x, g2 = rgA([lf, X(r), X(w1), X(w2)], L), so = e => wh2(0, 12).find(n => near(vA(lf, { [L]:n }), vA(X(e), { [L]:n }))), F2 = e => Object.assign({ m:"st", L:{ [L]:t }, rows:[lf, X(e)], lo:g2.lo, hi:g2.hi, M:g2.M, tr:wh2(g2.lo, g2.hi) }); add("wh", `Make it work for ${t}`, "Now you choose the number first.", { dur:500, st0:G2(t), ask:Object.assign(askD(`Finish ${GP} so that only ${t} makes it true.`, [Y(AX(X(r)), `${EQA(lf, X(r), { [L]:t })}.`), ...[w1, w2].map(e => [AX(X(e)), `Put ${t} in: ${EQA(lf, X(e), { [L]:t })}.`])]), { ms:900 }), stV:v => F2(v === "a" ? r : v === "b" ? w1 : w2), fin:() => F2(r) }); }
    ALPH(add, set, L); live(add, "Choose two expressions, then slide the letter.");
  }

  /* ---------------- tab 2 ---------------- */
  const D$ = (e, L) => L ? `${usd(vA(e, L))}` : `${AX(e)} dollars`, IT = (GG, L, o) => Object.assign({ m:"it", G:GG, L }, o || {});
  const many = (n, w) => `${n} ${THG[w][n === 1 ? 0 : 1]}`, An = w => up1(an2(THG[w][0])) + " " + THG[w][0];
  function stepsCost(add, q, R, set){
    const { w, n, v, L } = q, l = LX(L), [o1, o2] = THG[w], e = `${n}${L}`, E = AX(e), P = (Lt, o) => IT([{ w, k:n, l:L }], Lt, o), A = { [L]:v }, own = L === THG[w][2], x = L === "x" ? "k" : "x";
    add("wh", `What is ${l}?`, `${An(w)} costs ${l} dollars.`, { dur:900, st0:P(A), ask:askD(`${An(w)} costs ${l} dollars. What does ${l} stand for?`, [Y(`The number of dollars that one ${o1} costs`, `${l} is a number, such as ${v}.`), own ? [up1(o2), `A letter stands for a number, not a thing. ${l} is what one ${o1} costs.`] : ["Dollars", `${l} isn’t short for dollars. It is how many dollars: a number.`], [`The number of ${o2}`, `You can count the ${o2}: there are ${n}. ${l} is what each one costs.`]]) });
    add("tt", "All of them", `${many(n, w)}, and each one costs ${l} dollars.`, { dur:300, st0:P(A), ask:askD(`What do ${many(n, w)} cost, in dollars?`, [Y(E, `${n} groups of ${l}.`), [AX(`${L} + ${n}`), `That is the price of one ${o1}, and ${n} dollars more.`], [AX(L), `That is the price of one ${o1}.`]]), stV:z => P(A, z === "a" ? { st:1, tot:e } : {}), fin:() => P(A, { st:1, tot:e }), w:[LINE(`${n} × ${l} = ${E}`, { gate:"tt" })] });
    add("mn", `What does ${E} stand for?`, "Say it in words.", { ask:askD(`So what does ${E} stand for?`, [Y(`The number of dollars that ${many(n, w)} cost`, `${E} is a number too.`), [many(n, w), `${E} is a number of dollars. The ${o2} are what you buy.`], [`${n} dollars`, `Only if one ${o1} costs 1 dollar.`]]) });
    add("vl", "Put a price in", `${An(w)} costs $${v}.`, { dur:300, ask:askD(`${An(w)} costs $${v}. What is ${E}?`, [Y(vs(n * v), `${n} × ${v} = ${n * v}, so they cost $${n * v}.`), [`${n}${v}`, `That puts ${n} and ${v} side by side. ${E} means ${n} × ${l}.`], [vs(n + v), `That is ${n} + ${v}. ${E} means ${n} × ${l}.`]]), stV:z => P(A, z === "a" ? { st:1, sh:1, tot:e } : { st:1, tot:e }), fin:() => P(A, { st:1, sh:1, tot:e }), w:[LINE(`${WN({ [L]:v })} ${wkA(e, A)}`, { gate:"vl", ans:true })] });
    add("sl", "The price changes", `Slide ${l}, and watch the ${o2}.`, Object.assign({ dur:400, ask:Object.assign(askD(`Slide ${l}. What changes?`, [Y(`${l} and ${E}. There are still ${many(n, w)}`, `when the price of one changes, so does the cost of all ${n}.`), [`Only ${l}`, `When the price of one changes, so does the cost of all ${n}.`], [`The number of ${o2}`, `Count them. There are still ${n}.`]]), { ms:700 }) }, slideD("sl", (Lt, o) => P(Lt, Object.assign({ st:1, sh:1, tot:e, sl:{ lo:1, hi:10 } }, o)), { L:A, all:[], end:{ [L]:v === 9 ? 8 : v + 1 } })));
    if(set.what) add("ot", "Another letter?", `Could you use ${LX(x)} for the price?`, { ask:askD(`Could you use ${LX(x)} for the price, in place of ${l}?`, [Y(`Yes. Then ${many(n, w)} cost ${AX(n + x)} dollars`, "a letter is only a name for the number."), own ? [`No. ${l} has to stand for ${o2}`, `${l} never stood for ${o2}. It stands for a price.`] : [`No. ${l} means dollars`, `${l} never meant dollars. It stands for a number.`], ["Yes, but then the price is different", "The price is the same number, with a different name."]]) });
    if(set.tem) add("bad", "What went wrong?", "Use a number to check.", { ask:askD(`A student says ${E} is short for “${many(n, w)}”. ${An(w)} costs $${v}. What goes wrong?`, [Y(`${E} would be ${n * v}, but there aren’t ${n * v} ${o2}`, `${E} is what they cost, not how many there are.`), ["Nothing goes wrong", `Put ${v} in: ${wkA(e, A)}. Are there ${n * v} ${o2}?`], [`${l} is the wrong letter`, "Any letter would do."]]) });
    live(add, "Change how many there are, and what they cost.");
  }
  function stepsTwo2(add, q, R, set){
    const [w1, n1, v1] = q.A, [w2, n2, v2] = q.B, a = R.L1, b = R.L2, la = LX(a), lb = LX(b), e = `${n1}${a} + ${n2}${b}`, E = AX(e), P = (Lt, o) => IT([{ w:w1, k:n1, l:a }, { w:w2, k:n2, l:b }], Lt, o), A = { [a]:v1, [b]:v2 }, tot = n1 * v1 + n2 * v2, bad = `${n1 + n2}${a}${b}`, vb = (n1 + n2) * v1 * v2, st = `${An(w1)} costs ${la} dollars, and ${an2(w2)} ${THG[w2][0]} costs ${lb} dollars.`;
    add("wh", "What are the letters?", st, { dur:900, st0:P(A), ask:askD(`${st} What do ${la} and ${lb} stand for?`, [Y("Two prices: each one is a number of dollars", `such as ${v1} and ${v2}.`), [`${up1(THG[w1][1])} and ${THG[w2][1]}`, "A letter stands for a number, not a thing."], [`How many ${THG[w1][1]} and how many ${THG[w2][1]}`, `You can count those: ${n1} and ${n2}.`]]) });
    add("tt", "All of them", `${many(n1, w1)} and ${many(n2, w2)}.`, { ask:askD(`What do ${many(n1, w1)} and ${many(n2, w2)} cost, in dollars?`, [Y(E, `${n1} groups of ${la}, and ${n2} groups of ${lb}.`), [AX(`${a} + ${b}`), "That is one of each."], [AX(bad), `That is ${n1 + n2} × ${la} × ${lb}. The prices are added, not multiplied together.`]]), stV:z => P(A, z === "a" ? { st:1, tot:e } : {}), fin:() => P(A, { st:1, tot:e }), w:[LINE(E, { gate:"tt" })] });
    add("mn", `What does it tell you?`, "Say it in words.", { ask:askD(`What does ${E} tell you?`, [Y("What they all cost, in dollars", "it is a number of dollars."), [`${many(n1, w1)} and ${many(n2, w2)}`, `Those are things. ${E} is a number of dollars.`], ["How many things there are", `There are ${n1 + n2} things. ${la} and ${lb} are prices.`]]) });
    add("vl", "Put the prices in", `$${v1} and $${v2}.`, { dur:300, ask:askD(`${la} is ${v1} and ${lb} is ${v2}. What is ${E}?`, [Y(vs(tot), `${n1} × ${v1} + ${n2} × ${v2} = ${n1 * v1} + ${n2 * v2} = ${tot}.`), tot !== n1 + n2 ? [vs(n1 + n2), "That is how many things there are, not what they cost."] : [vs(tot + 1), "Work out each part, then add."], [vs(n1 + v1 + n2 + v2), `${AX(n1 + a)} means ${n1} × ${la}, not ${n1} + ${la}.`], [vs(vb), "That multiplies the two prices together. They are added."]]), stV:z => P(A, z === "a" ? { st:1, sh:1, tot:e } : { st:1, tot:e }), fin:() => P(A, { st:1, sh:1, tot:e }), w:[LINE(`${WN(A)} ${wkA(e, A)}`, { gate:"vl", ans:true })] });
    add("sm", "The same price?", "Each letter has its own knob.", Object.assign({ dur:400, ask:Object.assign(askD(`Slide ${la} and ${lb}. Can they be the same number?`, [Y("Yes. Then the two things cost the same", "different letters can be the same number."), ["No. Different letters are different numbers", "Nothing says so. Two things can have the same price."], [`Yes, but then ${THG[w1][1]} are ${THG[w2][1]}`, "The prices are the same. The things aren’t."]]), { ms:800 }) }, slideD("sm", (Lt, o) => P(Lt, Object.assign({ st:1, sh:1, tot:e, sl:{ lo:0, hi:6 } }, o)), { L:A, all:[], end:{ [a]:3, [b]:3 } })));
    if(set.what) add("on", "One of each?", "Look at the expression, not at the picture.", { st0:P(A, { sh:1 }), ask:askD(`What would ${AX(`${a} + ${b}`)} tell you?`, [Y(`What one ${THG[w1][0]} and one ${THG[w2][0]} cost together`, "one of each price. The 1s aren’t written."), [`${up1(THG[w1][1])} and ${THG[w2][1]}`, "It is a number of dollars, not things."], ["Nothing. There are no numbers in it", `The letters are numbers: ${EQA(`${a} + ${b}`, String(v1 + v2), A)}.`]]) });
    if(set.tem) add("bad", "What went wrong?", "Use numbers to check.", { ask:askD(`A student writes ${AX(`${e} = ${bad}`)}. How can you show that it isn’t always true?`, [Y("Put a price in for each letter", `with ${v1} and ${v2}, ${AX(e)} is ${tot} and ${AX(bad)} is ${vb}.`), ["Count the things", `There are ${n1 + n2} things, and that is where the ${n1 + n2} came from. It doesn’t show what they cost.`], ["You can’t. It is true", `With ${v1} and ${v2}, ${AX(e)} is ${tot} and ${AX(bad)} is ${vb}.`]]) });
    live(add, "Change how many there are, and what they cost.");
  }
  function stepsCnt(add, q, R, set){
    const [o1, o2, i1, i2, m, pre, , sp] = BOX[q.c], { v, L } = q, l = LX(L), e = `${m}${L}`, E = AX(e), A = { [L]:v }, P = (Lt, o) => IT([{ w:q.c, k:L, tg:String(m) }], Lt, Object.assign({ cnt:1 }, o)), st = `There are ${m} ${i2} ${pre} each ${o1}.`, one = `${m} ${i2} ${pre} one ${o1}`;
    add("wh", `What is ${l}?`, `${st} There are ${l} ${o2}.`, { dur:900, st0:P(A), ask:askD(`${st} There are ${l} ${o2}. What does ${l} stand for?`, [Y(`How many ${o2} there are`, `${l} is a number, such as ${v}.`), [`The word “${o1}”`, `${l} isn’t short for a word. It is a number: how many ${o2}.`], [`How many ${i2} are ${pre} a ${o1}`, `That is ${m}.`]]) });
    add("tt", "How many altogether?", `${l} ${o2}, with ${m} ${i2} ${pre} each.`, { ask:askD(`How many ${i2} are there altogether?`, [Y(E, `${l} groups of ${m}, or ${m} × ${l}.`), [AX(`${L} + ${m}`), `That adds the number of ${o2} to the number of ${i2} ${pre} one ${o1}.`], [AX(L), `That is how many ${o2} there are.`]]), stV:z => P(A, z === "a" ? { st:1, tot:e } : {}), fin:() => P(A, { st:1, tot:e }), w:[LINE(`${m} × ${l} = ${E}`, { gate:"tt" })] });
    add("mn", `What does ${E} stand for?`, "Say it in words.", { ask:askD(`So what does ${E} stand for?`, [Y(`How many ${i2} there are altogether`, `a number of ${i2}.`), [`${m} ${o2}`, `There are ${l} ${o2}. ${E} is a number of ${i2}.`], [`${m} ${i2} and some ${o2}`, `${E} is one number: ${m} × ${l}.`]]) });
    add("vl", "Put a number in", `There are ${v} ${o2}.`, { dur:300, ask:askD(`${l} is ${v}. What is ${E}?`, [Y(vs(m * v), `${m} × ${v} = ${m * v}.`), [`${m}${v}`, `That puts ${m} and ${v} side by side. ${E} means ${m} × ${l}.`], [vs(m + v), `That is ${m} + ${v}. ${E} means ${m} × ${l}.`]]), stV:z => P(A, z === "a" ? { st:1, sh:1, tot:e } : { st:1, tot:e }), fin:() => P(A, { st:1, sh:1, tot:e }), w:[LINE(`${WN({ [L]:v })} ${wkA(e, A)}`, { gate:"vl", ans:true })] });
    add("sl", `One more ${o1}`, `Slide ${l}.`, Object.assign({ dur:400, ask:Object.assign(askD(`Slide ${l}. Each time there is one more ${o1}, what happens to ${E}?`, [Y(`It goes up by ${m}`, `each ${o1} has ${m} more ${i2}.`), ["It goes up by 1", `${l} goes up by 1. But that ${o1} has ${m} ${i2}.`], [`It stays the same`, `More ${o2} have more ${i2}.`]]), { ms:900 }) }, slideD("sl", (Lt, o) => P(Lt, Object.assign({ st:1, sh:1, tot:e, sl:{ lo:0, hi:6, st:1 } }, o)), { L:A, all:[], end:{ [L]:v + 1 } })));
    if(set.what) add("pl", "And a few more?", `Now ${AX(`${e} + 2`)}.`, { st0:P(A, { st:1, tot:e }), ask:askD(`What could ${AX(`${e} + 2`)} be?`, [Y(`The ${i2} ${pre} ${l} ${o2}, and 2 ${sp} ${i2}`, `2 more ${i2}, not 2 more ${o2}.`), [`The ${i2} ${pre} 2 more ${o2} than before`, `2 more ${o2} would add ${2 * m} ${i2}.`], [`${m} ${i2}, and 2 ${o2}`, `${E} is all the ${i2} ${pre} ${l} ${o2}.`]]) });
    if(set.tem) add("bad", "What went wrong?", "Use a number to check.", { ask:askD(`A student reads ${E} as “${m} ${o2}”. There are ${v} ${o2}. What goes wrong?`, [Y(`${E} is ${m * v}, and that is how many ${i2} there are`, `the number of ${o2} is ${l}.`), ["Nothing goes wrong", `${E} is ${m * v} here. Are there ${m * v} ${o2}, or ${m} ${o2}?`], [`${l} is the wrong letter`, "Any letter would do."]]) });
    live(add, "Change how many there are, and what they cost.");
  }
  function stepsNp(add, q, R, set){
    const { w, n, v } = q, [o1, o2] = THG[w], p = R.L2, ln = LX("n"), lp = LX(p), e = `n${p}`, E = AX(e), A = { n, [p]:v }, P = (Lt, o) => IT([{ w, k:"n", l:p }], Lt, o), st = `You buy ${ln} ${o2} at ${lp} dollars each.`;
    add("wh", "What are the letters?", st, { dur:900, st0:P(A), ask:askD(`${st} What do ${ln} and ${lp} stand for?`, [Y(`${ln} is how many ${o2}, and ${lp} is what one costs`, `such as ${n} ${o2} at $${v} each.`), [`${ln} is what one costs, and ${lp} is how many`, `Read it again: ${ln} ${o2}, at ${lp} dollars each.`], [`${ln} is a number, and ${lp} is ${o2}`, `Both are numbers. ${lp} is a price.`]]) });
    add("tt", "What do they cost?", `${ln} groups of ${lp}.`, { ask:askD("What do they cost altogether, in dollars?", [Y(E, `${ln} × ${lp}, with the × left out.`), [AX(`n + ${p}`), "That adds how many there are to the price of one."], [AX("n"), `That is how many ${o2} there are.`]]), stV:z => P(A, z === "a" ? { st:1, tot:e } : {}), fin:() => P(A, { st:1, tot:e }), w:[LINE(`${ln} × ${lp} = ${E}`, { gate:"tt" })] });
    add("vl", "Put the numbers in", `${n} ${o2} at $${v} each.`, { dur:300, ask:askD(`${ln} is ${n} and ${lp} is ${v}. What is ${E}?`, [Y(vs(n * v), `${n} × ${v} = ${n * v}.`), [`${n}${v}`, `Two letters side by side are multiplied: ${n} × ${v}.`], [vs(n + v), "Two letters side by side are multiplied, not added."]]), stV:z => P(A, z === "a" ? { st:1, sh:1, tot:e } : { st:1, tot:e }), fin:() => P(A, { st:1, sh:1, tot:e }), w:[LINE(`${WN(A)} ${wkA(e, A)}`, { gate:"vl", ans:true })] });
    add("sl", "The price goes up", `Slide ${lp}.`, Object.assign({ dur:400, ask:Object.assign(askD(`Slide ${lp}. What stays the same?`, [Y(`${ln}. There are as many ${o2} as before`, `${lp} and ${E} both change.`), [E, "When the price of one changes, so does the cost of them all."], [`Both ${ln} and ${E}`, `Watch the strip. ${E} changes with ${lp}.`]]), { ms:700 }) }, slideD("sl", (Lt, o) => P(Lt, Object.assign({ st:1, sh:1, tot:e, sl:{ lo:1, hi:10, only:p } }, o)), { L:A, all:[], end:{ n, [p]:v === 9 ? 8 : v + 1 } })));
    if(set.what) add("bx", "And a $2 bag?", "One bag holds them all.", { st0:P(A, { st:1, tot:e }), ask:askD(`They all go in one bag that costs $2. What does it cost altogether?`, [Y(AX(`${e} + 2`), "2 dollars more, once."), [AX(`2${e}`), "That doubles the cost."], [AX(`n(${p} + 2)`), `That is $2 more for every ${o1}.`]]) });
    if(set.tem) add("bad", "What went wrong?", "Use numbers to check.", { ask:askD(`A student says ${E} is ${n}${v} when ${ln} is ${n} and ${lp} is ${v}. What went wrong?`, [Y("They put the digits side by side", `${E} means ${ln} × ${lp}, so it is ${n} × ${v} = ${n * v}.`), ["Nothing went wrong", `${n} ${o2} at $${v} each cost $${n * v}, not $${n}${v}.`], ["They put the numbers in the wrong order", `${v}${n} would be wrong too. ${E} means ${ln} × ${lp}.`]]) });
    live(add, "Change how many there are, and what they cost.");
  }
  function stepsUnit(add, q, R, set){
    const [u, us, th, lg, sm, sms, k, ms2] = UNIT[q.u], c = q.c, l = LX(u), e = `${k}${u}`, E = AX(e), U = (o) => Object.assign({ m:"un", u, c, v:3, k, p:1 }, o || {}), isL = q.u === "L", said = isL ? `A ${th} holds ${c} L.` : `A ${th} is ${c} ${u} long.`, said2 = isL ? `A ${th} holds ${l} litres.` : `A ${th} is ${l} ${us} long.`, S0 = `<span class="upR">${c} ${u}</span>`;
    add("un", "Is it a number?", "Look at how it is printed.", { dur:900, st0:U(), ask:askD(`${said} What does this <b>${u}</b> stand for?`, [Y(`${up1(us)}. It is a unit`, `it says what the ${isL ? "volume" : u === "h" ? "time" : "length"} is measured in, and there is a space before it.`), ["A number that you don’t know", `You do know it: ${c} ${us}.`], [`How many ${th}s there are`, `There is one ${th}.`]]) });
    add("nu", `Now ${AX(c + u)}`, "Slanted, and with no space.", { dur:500, st0:U({ p:2, hv:1 }), ask:askD(`Now look at ${AX(c + u)}. What does this ${l} stand for?`, [Y("A number", `${AX(c + u)} means ${c} × ${l}.`), [up1(us), `A unit has a space before it, and it isn’t slanted: ${S0}.`], ["Nothing, until someone tells you", "It stands for a number, even when you don’t know which one."]]), stV:z => U(z === "a" ? { p:2 } : { p:2, hv:1 }), fin:() => U({ p:2 }), w:[LINE(`<small class="un">${c} ${us}:</small> ${S0}`, { gate:"nu" }), LINE(`${c} × ${l} = ${AX(c + u)}`, { gate:"nu" })] });
    add("cv", "Change the unit", `There are ${nG(k)} ${sms} in one ${us.slice(0, -1)}.`, { dur:700, st0:U({ p:3 }), ask:askD(`${said2} How many ${sms} is that?`, [Y(E, `${nG(k)} for each of the ${l} ${us}: ${nG(k)} × ${l}.`), [AX(`${u}/${k}`), `That is fewer than ${l}. ${up1(sms)} are smaller, so there are more of them.`], [AX(`${u} + ${k}`), `There are ${nG(k)} for every one of the ${us}, so multiply.`]]), stV:z => U(z === "a" ? { p:3, cv:1 } : { p:3 }), fin:() => U({ p:3, cv:1 }), w:[LINE(`${l} <small class="un">${us}</small> = ${E} <small class="un">${sms}</small>`, { gate:"cv" })] });
    add("vl", "Put a number in", `${l} is 3.`, { dur:300, ask:askD(`${l} is 3. What is ${E}?`, [Y(nG(3 * k), `${nG(k)} × 3 = ${nG(3 * k)}. So 3 ${us} is ${nG(3 * k)} ${sms}.`), [nG(+(String(k) + "3")), `That puts 3 after ${nG(k)}. ${E} means ${nG(k)} × ${l}.`], [nG(k + 3), `${E} means ${nG(k)} × ${l}, not ${nG(k)} + ${l}.`]]), stV:z => U(z === "a" ? { p:3, cv:1, nm:1 } : { p:3, cv:1 }), fin:() => U({ p:3, cv:1, nm:1 }), w:[LINE(`${WN({ [u]:3 })} ${wkA(e, { [u]:3 })}`, { gate:"vl", ans:true })] });
    if(set.what) add("hw", "In your own writing", "On paper, both can look the same.", { ask:askD(`You are writing by hand. Which letter is clearest for a number of ${us}?`, [Y(LX("x"), `nobody will read it as a unit.`), [l, `It could be read as ${us}.`], [LX(isL ? "m" : u === "m" ? "k" : "s"), `It is short for a unit too: ${isL ? "metres" : u === "m" ? "kilo, as in km" : "seconds"}.`]]) });
    if(set.tem) add("bad", "What went wrong?", "Use a number to check.", { ask:askD(`A student writes “1 ${us.slice(0, -1)} is ${nG(k)} ${sms}, so ${AX(`${u} = ${k}`)}”. What went wrong?`, [Y(`${l} is how many ${us}, not one of them`, `if ${l} were ${nG(k)}, the ${th} would ${isL ? "hold" : "be"} ${nG(k)} ${us}${isL ? "" : " long"}.`), ["Nothing went wrong", `Then a ${th} that is ${AX(u)} ${us}${isL ? "" : " long"} would always be ${nG(k)} ${us}.`], [`It should be ${AX(`${u} = 1`)}`, `${l} can be any number of ${us}.`]]) });
    live(add, "Change how many there are, and what they cost.");
  }
  const nG = n => vs(n, 0).replace(/^(\d)(\d{3})$/, "$1$2");
  function stepsChg(add, q, R, set){
    const { w, n, T, L } = q, [o1, o2] = THG[w], l = LX(L), e = `${T} − ${n}${L}`, E = AX(e), hi = Math.floor(T / n), v = clamp(Math.round(hi / 2), 3, 9), F = (Lt, o) => Object.assign({ m:"st", L:Lt, rows:[e], lo:0, hi, M:T, cap:0, marks:0 }, o || {}), A = { [L]:v }, st = `You pay for ${many(n, w)} with $${T}. Each one costs ${l} dollars.`, ch = T - n * v;
    add("tt", "What is your change?", `${many(n, w)} at ${l} dollars each.`, { dur:900, st0:IT([{ w, k:n, l:L }], A, { pay:T }), ask:askD(`${st} What is your change, in dollars?`, [Y(E, `the ${o2} cost ${AX(n + L)}, and that comes off ${T}.`), [AX(`${n}${L} − ${T}`), `That takes ${T} away from the cost. Try ${l} = ${v}.`], [AX(`${T - n}${L}`), `That takes ${n} away from ${T}. It is ${AX(n + L)} that comes off.`]]), stV:z => z === "a" ? F(A, { nv:1 }) : IT([{ w, k:n, l:L }], A, { pay:T }), fin:() => F(A, { nv:1 }), w:[LINE(E, { gate:"tt" })] });
    add("vl", "Put a price in", `${An(w)} costs $${v}.`, { dur:300, st0:F(A, { nv:1 }), ask:askD(`${An(w)} costs $${v}. What is ${E}?`, [Y(vs(ch), `${n} × ${v} = ${n * v}, and ${T} − ${n * v} = ${ch}.`), [vs(T - +`${n}${v}`), `That puts ${n} and ${v} side by side. ${AX(n + L)} is ${n} × ${v} = ${n * v}.`], [vs(T - n - v), `${AX(n + L)} means ${n} × ${l}, not ${n} + ${l}.`]]), stV:z => F(A, z === "a" ? {} : { nv:1 }), fin:() => F(A), w:[LINE(`${WN({ [L]:v })} ${wkA(e, A)}`, { gate:"vl", ans:true })] });
    add("sl", "Can it be any number?", `Slide ${l} as far as it goes.`, Object.assign({ dur:300, ask:Object.assign(askD(`In this story, can ${l} be any number?`, [Y(`No. ${many(n, w)} can’t cost more than $${T}`, `${n} × ${hi} = ${n * hi}, and ${n} × ${hi + 1} = ${n * (hi + 1)}. That is too much.`), ["Yes. A letter can be any number", `The expression has a value for any number. But if ${l} is ${hi + 1}, ${many(n, w)} cost $${n * (hi + 1)}, and you only paid $${T}.`], [`No. It is only ${v}`, `${v} was one price. There are others.`]]), { ms:1100 }), w:[SENT(`In a story, the letter can only be the numbers that make sense there.`, { gate:"sl" })] }, slideD("sl", F, { L:A, all:[], end:{ [L]:hi } })));
    add("mx", "The most it can be", "You can’t pay with money you don’t have.", { ask:askD(`What is the largest whole number of dollars that ${l} can be?`, [Y(vs(hi), `${n} × ${hi} = ${n * hi}.`), [vs(hi + 1), `${n} × ${hi + 1} = ${n * (hi + 1)}. That is more than ${T}.`], [vs(T), `Then one ${o1} would cost all of it, and you want ${n}.`]]) });
    if(set.what) add("ng", "What about −2?", `${wkA(e, { [L]:-2 })}.`, { ask:askD(`You can work it out when ${l} is −2. Does it make sense here?`, [Y("No. A price isn’t less than 0", "the working is right, but it doesn’t fit the story."), ["Yes, because the working is right", `Then the shop would pay you to take ${o2}.`], ["No. You can’t put a negative number in for a letter", "You can. It is the story that stops you here."]]) });
    if(set.tem) add("bad", "What went wrong?", "Use a number to check.", { ask:askD(`A student writes the change as ${AX(`${T - n}${L}`)}. ${An(w)} costs $${v}. How can you tell that it is wrong?`, [Y(`${AX(`${T - n}${L}`)} is ${(T - n) * v}, and that is more than you paid`, `the ${n} goes with the ${l}: ${E}.`), ["You can’t. Both are right", `Put ${v} in: ${(T - n) * v} isn’t ${ch}.`], [`${l} is the wrong letter`, "Any letter would do."]]) });
    live(add, "Change how many there are, and what they cost.");
  }
  function stepsSaid(add, q, R, set){
    const [w1, n1, v1] = q.A, [w2, n2, v2] = q.B, a = R.L1, b = R.L2, la = LX(a), lb = LX(b), e = `${n1}${a} + ${n2}${b}`, E = AX(e), P = (Lt, o) => IT([{ w:w1, k:n1, l:a }, { w:w2, k:n2, l:b }], Lt, o), A = { [a]:v1, [b]:v2 }, tot = n1 * v1 + n2 * v2, ct = n1 + n2, th = `${many(n1, w1)} and ${many(n2, w2)}`;
    add("call", "Is the student right?", `${An(w1)} costs ${la} dollars, and a ${THG[w2][0]} costs ${lb} dollars.`, { dur:900, st0:P(A), ask:callQ(`A student says ${E} means “${th}”. What do you think it stands for?`, ["What they cost, in dollars", th, `${ct} pieces of fruit`]) });
    add("vl", "Put the prices in", `$${v1} and $${v2}.`, { dur:300, ask:askD(`${An(w1)} costs $${v1}, and a ${THG[w2][0]} costs $${v2}. What is ${E}?`, [Y(vs(tot), `${n1} × ${v1} + ${n2} × ${v2} = ${tot}.`), [vs(ct), "That is how many pieces of fruit there are. Put the prices in."], [vs(ct * (v1 + v2)), "That gives every piece of fruit both prices. Each kind has its own."]]), stV:z => P(A, z === "a" ? { st:1, sh:1, tot:e } : {}), fin:() => P(A, { st:1, sh:1, tot:e }), w:[LINE(`${WN(A)} ${wkA(e, A)}`, { gate:"vl" })] });
    add("wt", `What is the ${tot}?`, "Count the fruit.", { back:calledBack("call", { a:"dollars", b:"fruit", c:"pieces of fruit" }, "a"), ask:askD(`There are ${ct} pieces of fruit. So what is the ${tot}?`, [Y("How many dollars they cost", `so ${E} is a number of dollars, not a list of fruit.`), ["How many pieces of fruit there are", `Count them. There are ${ct}.`], [`A mistake. It should be ${ct}`, `The working is right: ${n1 * v1} + ${n2 * v2} = ${tot}.`]]), w:[SENT(`${E} is what the fruit costs, in dollars.`, { gate:"wt" })] });
    add("eq", `When is it ${ct}?`, "Slide the prices.", Object.assign({ dur:400, ask:Object.assign(askD(`When would ${E} be ${ct}?`, [Y("When each piece costs $1, for example", `then the number of dollars happens to match the number of pieces.`), ["Always", `Not with $${v1} and $${v2}. Then it is ${tot}.`], ["Never", `Slide ${la} and ${lb} to 1.`]]), { ms:800 }) }, slideD("eq", (Lt, o) => P(Lt, Object.assign({ st:1, sh:1, tot:e, sl:{ lo:0, hi:5 } }, o)), { L:A, all:[], end:{ [a]:1, [b]:1 } })));
    add("fx", "Help the student", "What should the letters stand for?", { ask:askD("What could the student write first, so that it makes sense?", [Y(`Let ${la} be the price of ${an2(w1)} ${THG[w1][0]}, in dollars`, `and ${lb} the price of a ${THG[w2][0]}. Now each letter is a number.`), [`Let ${la} be ${THG[w1][1]}`, "That is a thing, not a number."], [`Let ${la} be ${n1}`, `${n1} is how many ${THG[w1][1]} there are, and it is already there. ${AX(n1 + a)} would be ${n1} × ${n1}.`]]) });
    if(set.what) add("hf", "More than one?", `Now ${AX(`2${a}`)}.`, { ask:askD(`${An(w1)} costs ${la} dollars, and a mango costs ${AX(`2${a}`)} dollars. What does that tell you?`, [Y(`A mango costs twice as much as ${an2(w1)} ${THG[w1][0]}`, `whatever ${la} is.`), [`A mango is worth 2 ${THG[w1][1]}, so it is 2 ${THG[w1][1]}`, `${AX(`2${a}`)} is a number of dollars.`], ["A mango costs $2", `Only if ${la} is 1.`]]) });
    live(add, "Change how many there are, and what they cost.");
  }
  function stepsFit(add, q, R, set){
    const z = FIT[q.i], BR = o => IT([{ w:z.g, k:z.n, l:z.L, xt:+z.x[0].replace(/[^+−\d]/g, "").slice(1).replace("−", "-") }], { [z.L]:z.v }, o), L = z.L, l = LX(L), E = AX(z.e), A = { [L]:z.v }, w = z.g, [o1, o2] = THG[w], v = vA(z.e, A), ex = z.e.split(" ").slice(1).join(" "), P = o => IT([{ w, k:z.n, l:L }], A, Object.assign({ ex }, o || {})), [x, xr, x1, x2] = z.x, k = +ex.split(" ")[1], sg = ex[0];
    add("fs", "Which story fits?", `${l} is a number of dollars in every one.`, { dur:900, st0:{ m:"ex", s:z.e }, ask:askD(`${E}. Which story does it fit?`, [Y(mt(z.a), "each part has its own meaning."), ...z.w.map(y => [mt(y[0]), mt(y[1])])]), stV:y => y === "a" ? P() : { m:"ex", s:z.e }, fin:() => P() });
    add("wh", `What is ${l}?`, "In the story you chose.", { ask:askD(`What does ${l} stand for in that story?`, [Y(`The number of dollars that one ${o1} costs`, "a price is a number."), [up1(o2), "A letter stands for a number, not a thing."], [`The number of ${o2}`, `There are ${z.n}. ${l} is what each one costs.`]]) });
    add("vl", "Put a price in", `${An(w)} costs $${z.v}.`, { dur:300, ask:askD(`${An(w)} costs $${z.v}. What is ${E}?`, [Y(vs(v), `${z.n} × ${z.v} ${sg} ${k} = ${v}.`), [vs(z.bad[0]), `${AX(z.n + L)} means ${z.n} × ${l}, not ${z.n} and ${l} side by side.`], [vs(z.bad[1]), sg === "+" ? `That adds ${k} first, then multiplies.` : `That takes ${k} from ${z.v} first, then multiplies.`]]), stV:y => P(y === "a" ? { st:1, sh:1, tot:z.e } : {}), fin:() => P({ st:1, sh:1, tot:z.e }), w:[LINE(`${WN({ [L]:z.v })} ${wkA(z.e, A)}`, { gate:"vl", ans:true })] });
    add("br", "Now with brackets", `${AX(x)} means ${AX(x.replace("(", " × ("))}.`, { dur:500, st0:{ m:"ex", s:x }, stV:y => y === "a" ? BR({ tot:x, st:1 }) : { m:"ex", s:x }, fin:() => BR({ tot:x, st:1 }), ask:askD(`Which story does ${AX(x)} fit?`, [Y(xr, `there are ${z.n} groups of ${AX(x.slice(2, -1))}.`), [x1, sg === "+" ? "Then the extra dollars count only once." : "Then the $1 comes off only once."], [x2, sg === "+" ? "Count the people, and what each one pays." : "Nothing is taken off the price of each one there."]]) });
    if(set.what) add("sm", "Which costs more?", `${E}, or ${AX(x)}?`, { st0:BR({ tot:x, st:1 }), stV:() => BR({ tot:x, st:1, sh:1 }), fin:() => BR({ tot:x, st:1, sh:1 }), ask:askD(`${l} is ${z.v}. Which is more?`, (a => [Y(AX(a >= v ? x : z.e), `${wkA(x, A)}, and ${wkA(z.e, A)}.`), [AX(a >= v ? z.e : x), `Work out both: ${wkA(x, A)}, and ${wkA(z.e, A)}.`], ["They are the same", `Work out both: ${wkA(x, A)}, and ${wkA(z.e, A)}.`]])(vA(x, A))) });
    live(add, "Change how many there are, and what they cost.");
  }

  /* ---------------- tab 3 ---------------- */
  const SH = (T, o) => Object.assign({ m:"sh", T }, o || {}), AR1 = (z, L, o) => Object.assign({ m:"ar", S:z, L }, o || {});
  function stepsMul(add, q, R, set){
    const { c, L, v, sw } = q, l = LX(L), F = sw ? `${L} × ${c}` : `${c} × ${L}`, e = `${c}${L}`, E = AX(e), TA = sw ? `${L}:a ×:o ${c}:c` : `${c}:c ×:o ${L}:a`, TB = `${c}:c ${L}:a`, A = { [L]:v }, ar = AR1([{ r:c, c:L }], A, { W:7 }), D = sw ? `${c} × ${L}` : `${L} × ${c}`;
    add("mn", "Say it in full", `${l} is a number.`, { dur:900, st0:SH(TA), ask:askD(`What does ${AX(F)} mean?`, [Y(`${up1(wd(c))} groups of ${l}`, `${Array(c).fill(l).join(" + ")}.`), [`${c} more than ${l}`, `That is ${AX(`${L} + ${c}`)}.`], [`${l} with a ${c} after it`, `${c} and ${l} are multiplied, not put side by side as digits.`]]), stV:z => z === "a" ? SH(TA, { ar }) : SH(TA), fin:() => SH(TA, { ar }), w:[LINE(AX(F), { gate:"mn" })] });
    add("sh", "Now write it short", "The × looks too much like an x, so it is left out.", { dur:300, ask:Object.assign(askD(`How do you write ${AX(F)} the short way?`, [Y(E, "leave out the ×, and put the number first."), [AX(L + c), `It would be the same number, but everyone puts the number first. ${AX(L + c)} is easy to misread as ${AX(`${L}^${c}`)}.`], [AX(`${L}^${c}`), `That is ${AX(Array(c).fill(L).join(" × "))}.`]]), { ms:1700 }), stV:z => SH(z === "a" ? TB : TA, { ar }), fin:() => SH(TB, { ar }), w:[LINE(`= ${E}`, { gate:"sh" })] });
    add("vl", "Put a number in", "The × comes back.", { dur:300, ask:askD(`${l} is ${v}. What is ${E}?`, [Y(vs(c * v), `${c} × ${v} = ${c * v}.`), [`${c}${v}`, `In ${c}${v} the ${c} means ${c} tens. In ${E} there is a × that isn’t written: ${c} × ${v}.`], [vs(c + v), `That is ${c} + ${v}. ${E} means ${c} × ${l}.`]]), stV:z => SH(TB, Object.assign({ ar }, z === "a" ? { sb:e, sL:A, ar:Object.assign({ num:1 }, ar) } : {})), fin:() => SH(TB, { ar:Object.assign({ num:1 }, ar), sb:e, sL:A }), w:[LINE(`${WN({ [L]:v })} ${wkA(e, A)}`, { gate:"vl", ans:true })] });
    if(set.what){ if(hsh(e + v) % 2) add("rv", "The other way round?", "Turn the rows on their side.", { st0:SH(TB, { ar }), ask:askD(`How do you write ${AX(D)} the short way?`, [Y(E, `${AX(D)} is the same number as ${AX(F)}, and the number still goes first.`), [AX(L + c), "The number goes first, whichever way round it was."], ["You can’t. It is a different number", `Put ${v} in: ${wkA(D, A)}, and ${wkA(F, A)}.`]]) }); else add("rv", "Not like a two-digit number", `Compare ${c}${v} and ${E}.`, { ask:askD(`${c}${v} means ${c}0 + ${v}. What does ${E} mean?`, [Y(AX(`${c} × ${L}`), `side by side, a number and a letter are multiplied.`), [AX(`${c}0 + ${L}`), `Then ${E} would be ${c}${v} when ${l} is ${v}. It is ${c * v}.`], [AX(`${c} + ${L}`), `+ is always written.`]]) }); }
    if(set.tem) add("bad", "What went wrong?", "Use a number to check.", { ask:askD(`A student writes ${AX(`10 + ${L} = 10${L}`)}. How can you show that it isn’t always true?`, [Y(`Put 2 in: 12 isn’t 20`, `${AX(`10 + ${L}`)} is 10 and ${l} more. ${AX(`10${L}`)} is 10 groups of ${l}.`), ["You can’t. It is true", `Put 2 in: ${EQA(`10 + ${L}`, `10${L}`, { [L]:2 })}.`], ["The number should go last", `The order isn’t the problem. ${AX(`10${L}`)} means 10 × ${l}.`]]) });
    live(add, "Build an expression, then see it in full and in short.");
  }
  function stepsUn(add, q, R, set){
    const { L, v } = q, l = LX(L), A = { [L]:v }, ar = r => AR1([{ r, c:L }], A, { W:8, H:3 }), T = r => r > 1 ? `${r}:c ${L}:a` : r === 1 ? `${L}:a` : "0:z", P = r => SH(T(r), { ar:ar(r) }), e1 = `1 × ${L}`;
    add("dn", "Take one row away", `${AX(`3${L}`)}, then ${AX(`2${L}`)}, then what?`, { dur:1200, st0:P(2), ask:askD(`${AX(`3${L}`)}, then ${AX(`2${L}`)}. Take one more row away. What is left?`, [Y(l, `one row of ${l}. It is ${AX(e1)}, and the 1 isn’t written.`), ["1", `One row is left. But the row is ${l} long, not 1.`], ["0", "There is still a row."]]), stV:z => P(z === "a" ? 1 : 2), fin:() => P(1), w:[LINE(`${AX(e1)} = ${l}`, { gate:"dn" })] });
    add("wy", "Why isn’t the 1 written?", "Think about what it would tell you.", { ask:askD(`Why do we write ${l}, and not ${AX(`1${L}`)}?`, [Y(`One group of ${l} is just ${l}`, `the 1 isn’t needed. ${AX(`1${L}`)} isn’t wrong, only longer.`), [`${AX(`1${L}`)} would be a different number`, `Put ${v} in: ${wkA(`1${L}`, A)}.`], [`There is no number in front, so there are 0 groups`, "There is a row in the picture. That is one group."]]) });
    add("hm", "What does the 1 tell you?", `${l} is ${v} here.`, { ask:askD(`${l} is ${v} here. So what does the 1 in ${AX(e1)} tell you?`, [Y(`How many groups of ${l} there are`, `one group. It doesn’t say what ${l} is.`), [`What ${l} is worth`, `${l} is ${v} here. The 1 says that there is one group of it.`], ["Nothing at all", `It tells you how many rows there are.`]]), stV:() => SH(T(1), { ar:Object.assign({ num:1 }, ar(1)) }), fin:() => SH(T(1), { ar:Object.assign({ num:1 }, ar(1)) }) });
    add("ze", "Take the last row away", `Now there are 0 groups of ${l}.`, { st0:P(1), ask:askD(`What is ${AX(`0 × ${L}`)}?`, [Y("0", `no rows is nothing, however long a row is.`), [l, `That is one row of ${l}.`], [`It depends on ${l}`, `${l} is how long a row is. There are no rows.`]]), stV:z => P(z === "a" ? 0 : 1), fin:() => P(0), w:[LINE(`${AX(`0 × ${L}`)} = 0`, { gate:"ze", ans:true })] });
    if(set.what) add("dv", "And ÷ 1?", "Share it into one part.", { st0:P(1), ask:askD(`What is ${AX(`${L} ÷ 1`)}?`, [Y(l, "one part is all of it."), ["1", `Put ${v} in: ${v} ÷ 1 = ${v}.`], ["0", `Put ${v} in: ${v} ÷ 1 = ${v}.`]]) });
    if(set.tem) add("bad", "What went wrong?", `Look at ${AX(`${L} + 5`)}.`, { ask:askD(`A student says ${AX(`${L} + 5`)} is 6, “because ${l} with no number is 1”. What went wrong?`, [Y(`The 1 says how many groups of ${l}, not what ${l} is`, `${l} could be any number.`), ["Nothing went wrong", `If ${l} is ${v}, then ${wkA(`${L} + 5`, A)}.`], [`It should be 5, because ${l} is 0`, `${l} isn’t nothing. It is a number.`]]) });
    live(add, "Build an expression, then see it in full and in short.");
  }
  function stepsSq(add, q, R, set){
    const { L, v } = q, l = LX(L), F = `${L} × ${L}`, e = `${L}^2`, E = AX(e), TA = `${L}:a ×:o ${L}:b`, TB = `${L}:a ^2:b`, A = { [L]:v }, sq = AR1([{ r:L, c:L }], A, { W:6, H:6 }), ln = r => AR1([{ r, c:L }], A, { W:6, H:6 }), two = (Lt, o) => AR1([{ r:L, c:L, t:e }, { r:2, c:L, t:`2${L}` }], Lt, Object.assign({ W:5, H:5 }, o || {})), F2 = (Lt, o) => { const { tr, scan, hand } = o || {}; return two(Lt, { hand, sl:{ lo:0, hi:5, st:1, eq:[e, `2${L}`], tr:tr || [], scan } }); };
    add("pi", "Which rows?", `${l} is the same number both times.`, { dur:900, st0:SH(TA), ask:Object.assign(askD(`Which rows show ${AX(F)}?`, [Y(`${l} rows, with ${l} in each row`, "as many rows as there are in a row, so it is a square."), [`2 rows, with ${l} in each row`, `That is ${AX(`2 × ${L}`)}. Here ${l} is multiplied by ${l}, not by 2.`], [`1 row, with ${l} in it`, `That is only ${l}.`]]), { ms:900 }), stV:z => SH(TA, { ar:z === "a" ? sq : z === "b" ? ln(2) : ln(1) }), fin:() => SH(TA, { ar:sq }), w:[LINE(AX(F), { gate:"pi" })] });
    add("sh", "Now write it short", `How many ${l}’s are multiplied?`, { dur:300, ask:Object.assign(askD(`How do you write ${AX(F)} the short way?`, [Y(E, `the small 2 counts how many ${l}’s are multiplied. Say “${l} squared”.`), [AX(`2${L}`), `That is ${AX(`2 × ${L}`)}: 2 rows of ${l}.`], [AX(`${L}2`), "The 2 has to be small and raised, or it looks like a number to multiply by."]]), { ms:1500 }), stV:z => SH(z === "a" ? TB : TA, { ar:sq }), fin:() => SH(TB, { ar:sq }), w:[LINE(`= ${E}`, { gate:"sh" })] });
    add("vl", "Put a number in", `${l} is ${v}.`, { dur:300, ask:askD(`${l} is ${v}. What is ${E}?`, [Y(vs(v * v), `${v} × ${v} = ${v * v}.`), [vs(2 * v), `That is 2 × ${v}. The small 2 says ${v} × ${v}.`], [`${v}2`, `That puts 2 after ${v}. The small 2 says ${v} × ${v}.`]]), stV:z => SH(TB, z === "a" ? { ar:Object.assign({ num:1 }, sq), sb:F, sL:A } : { ar:sq }), fin:() => SH(TB, { ar:Object.assign({ num:1 }, sq), sb:F, sL:A }), w:[LINE(`${WN({ [L]:v })} ${wkA(F, A)}`, { gate:"vl", ans:true })] });
    add("cm", `Beside ${AX(`2${L}`)}`, `Slide ${l}. ✓ means the same number.`, Object.assign({ dur:700, ask:Object.assign(askD(`When are ${E} and ${AX(`2${L}`)} the same number?`, [Y(`When ${l} is 0 or 2`, "0 and 0, or 4 and 4. For every other number they are different."), [`Always. There are two ${l}’s in each`, `Try 3: ${EQA(e, `2${L}`, { [L]:3 })}.`], ["Never", `Try 2: ${EQA(e, `2${L}`, { [L]:2 })}.`]]), { ms:2600 }), w:[LINE(`${AX(`2${L}`)} <small class="un">2 groups of</small> ${l}`, { gate:"cm" }), LINE(`${E} <small class="un"></small>${l} <small class="un">groups of</small> ${l}`, { gate:"cm" })] }, slideD("cm", F2, { L:{ [L]:3 }, all:[0, 1, 2, 3, 4, 5], scan:[0, 5], end:{ [L]:2 } })));
    if(set.what) add("cb", "And three of them?", "Count what is multiplied.", { st0:SH(TB, { ar:sq }), ask:askD(`How do you write ${AX(`${L} × ${L} × ${L}`)}?`, [Y(AX(`${L}^3`), `three ${l}’s multiplied. Say “${l} cubed”.`), [AX(`3${L}`), `That is ${AX(`${L} + ${L} + ${L}`)}.`], [AX(`${L}^2 + ${L}`), `The last ${l} is multiplied, not added.`]]) });
    if(set.tem) add("bad", "What went wrong?", "One number isn’t enough.", { ask:askD(`A student says ${AX(`${L} × ${L} = 2${L}`)}, and tests it with 2: ${EQA("4", "4")}. What would you say?`, [Y("Try another number", `with 3 it is 9 and 6. One number that works isn’t enough.`), ["That shows it is true", `Only for 2. Try 3: ${EQA(F, `2${L}`, { [L]:3 })}.`], ["The test is wrong", "The test is right. But it is only one number."]]) });
    live(add, "Build an expression, then see it in full and in short.");
  }
  function stepsDiv(add, q, R, set){
    const { d, L, v } = q, l = LX(L), F = `${L} ÷ ${d}`, e = `${L}/${d}`, E = AX(e), TA = `${L}:a ÷:bar ${d}:d`, TB = `[${L}:a|${d}:d]:bar`, A = { [L]:v }, ar = o => AR1([Object.assign({ r:1, c:L }, o || {})], A, { big:3.4 }), hf = { 2:"½", 3:"⅓", 4:"¼", 5:"⅕" }[d], pn = { 2:"a half", 3:"a third", 4:"a quarter", 5:"a fifth" }[d], v2 = { 2:7, 3:7, 4:10, 5:12 }[d], w2 = { 2:"3.5", 3:"2⅓", 4:"2.5", 5:"2.4" }[d], ct = ar({ cut:d }), on = ar({ cut:d, on:1, pt:e });
    add("mn", "Say it in full", `${l} is a number.`, { dur:900, st0:SH(TA, { ar:ar() }), ask:askD(`What does ${AX(F)} mean?`, [Y(`${l} shared into ${d} equal parts`, `one part is ${AX(F)}.`), [`${d} shared into ${l} equal parts`, `That is ${AX(`${d} ÷ ${L}`)}.`], [`${d} less than ${l}`, `That is ${AX(`${L} − ${d}`)}.`]]), stV:z => SH(TA, { ar:z === "a" ? ct : ar() }), fin:() => SH(TA, { ar:ct }), w:[LINE(AX(F), { gate:"mn" })] });
    add("sh", "Now write it short", "The ÷ becomes a bar.", { dur:300, ask:Object.assign(askD(`How do you write ${AX(F)} the short way?`, [Y(E, `${l} is on top, and the number you divide by is underneath.`), [AX(`${d}/${L}`), `That is ${AX(`${d} ÷ ${L}`)}.`], [AX(`${d}${L}`), `That is ${AX(`${d} × ${L}`)}.`]]), { ms:1500 }), stV:z => z === "a" ? SH(TB, { ar:on }) : SH(TA, { ar:ct }), fin:() => SH(TB, { ar:on }), w:[LINE(`= ${E}`, { gate:"sh" })] });
    add("vl", "Put a number in", `${l} is ${v}.`, { dur:300, ask:askD(`${l} is ${v}. What is ${E}?`, [Y(vs(v / d), `${v} ÷ ${d} = ${v / d}.`), [vs(v - d), `That is ${v} − ${d}. The bar means ÷.`], [vs(v * d), `That is ${v} × ${d}. The bar means ÷.`]]), stV:z => SH(TB, z === "a" ? { ar:Object.assign({ num:1 }, on), sb:F, sL:A } : { ar:on }), fin:() => SH(TB, { ar:Object.assign({ num:1 }, on), sb:F, sL:A }), w:[LINE(`${WN({ [L]:v })} ${wkA(F, A)}`, { gate:"vl", ans:true })] });
    add("qt", "Another way to write it", `One part out of ${d}.`, { st0:SH(TB, { ar:on }), ask:askD(`Which is the same as ${E}?`, [Y(AX(`${hf}${L}`), `${pn} of ${l}. When ${l} is ${v}, both are ${v / d}.`), [AX(`${d}${L}`), `That is ${d} groups of ${l}. When ${l} is ${v} it is ${d * v}.`], [AX(`${L} − ${hf}`), `That takes ${pn} of 1 away from ${l}, not ${pn} of ${l}.`]]), w:[LINE(`= ${AX(`${hf}${L}`)}`, { gate:"qt" })] });
    if(set.what) add("nw", "What if it doesn’t share evenly?", `${l} is ${v2}.`, { st0:SH(TB, { ar:Object.assign({}, on, { L:{ [L]:v2 } }) }), ask:askD(`${l} is ${v2}. What is ${E}?`, [Y(w2, `${v2} ÷ ${d} = ${w2}. It doesn’t have to be a whole number.`), [`You can’t do it. ${v2} doesn’t share into ${d}`, "It does, if the parts don’t have to be whole numbers."], [vs(Math.floor(v2 / d)), `${d} parts of ${Math.floor(v2 / d)} make only ${d * Math.floor(v2 / d)}.`]]) });
    if(set.tem) add("bad", "What went wrong?", "Use a number to check.", { ask:askD(`A student writes ${AX(F)} as ${AX(`${d}/${L}`)}. When ${l} is ${v}, what goes wrong?`, [Y(`${AX(`${d}/${L}`)} is less than 1`, `${d} ÷ ${v} isn’t ${v} ÷ ${d}.`), ["Nothing. The order doesn’t matter", `It matters for ÷. ${v} ÷ ${d} is ${v / d}, but ${d} ÷ ${v} is less than 1.`], ["You can’t divide by a letter", `You can. ${l} is a number.`]]) });
    live(add, "Build an expression, then see it in full and in short.");
  }
  function stepsLng(add, q, R, set){
    const z = LNG[q.i], F = AX(z.F), E = AX(z.S), A = z.L, v = vA(z.F, A), vb = vA(z.bad, A), ar = AR1(z.ar, A, z.ar[0].cp || z.ar.length > 1 ? {} : { big:3.2 }), wn = when(A), Q1 = z.q1, X = z.x, bd = AX(z.bad), near3 = r6(v + 1);
    add("fs", "Say why first", "Read the signs and the brackets.", { dur:900, st0:SH(z.A), ask:askD(mt(Q1[0]), [Y(mt(Q1[1]), `it is ${mt(z.say)}.`), ...Q1.slice(2).map(y => [mt(y[0]), mt(y[1])])]), stV:y => SH(z.A, y === "a" ? { ar } : {}), fin:() => SH(z.A, { ar }), w:[LINE(F, { gate:"fs" })] });
    add("sh", "Now write it short", "Leave out ×, and use a bar for ÷.", { dur:300, ask:Object.assign(askD(`How do you write ${F} the short way?`, [Y(E, `${mt(z.say)}.`), ...z.w.map(y => [AX(y[0]), mt(y[1])])]), { ms:1900 }), stV:y => SH(y === "a" ? z.B : z.A, { ar }), fin:() => SH(z.B, { ar }), w:[LINE(`= ${E}`, { gate:"sh", ans:true })] });
    add("vl", "Put a number in", `${wn}.`, { dur:300, ask:askD(`${up1(wn)}. What is ${E}?`, [Y(vs(v, 3), `${wkA(z.F, A)}.`), [abV(vb), `That is ${bd}.`], [vs(near3), `Put it in: ${wkA(z.F, A)}.`], [vs(v * 2), `Put it in: ${wkA(z.F, A)}.`]]), stV:y => SH(z.B, y === "a" ? { ar:Object.assign({ num:1 }, ar), sb:z.F, sL:A } : { ar }), fin:() => SH(z.B, { ar:Object.assign({ num:1 }, ar), sb:z.F, sL:A }), w:[LINE(`${WN(A)} ${wkA(z.F, A)}`, { gate:"vl" })] });
    add("ts", "Is this the same?", `Test ${bd} with the same number.`, { ask:askD(`A student writes ${bd}. Is it the same as ${F}?`, [Y(`No. It is ${abV(vb)}, not ${vs(v, 2)}`, `${wkA(z.bad, A, 2)}. One number that gives different answers is enough.`), ["Yes. It is only another way to write it", `Put the same number in: ${wkA(z.bad, A, 2)}, not ${vs(v, 2)}.`], ["You can’t tell from one number", "You can when the answers are different. One is enough to show that they aren’t the same."]]) });
    if(set.what) add("wh", "One more thing", "Think about what each part is for.", { ask:askD(mt(X[0]), [Y(mt(X[1]), mt(X[2])), ...X.slice(3).map(y => [mt(y[0]), mt(y[1])])]) });
    live(add, "Build an expression, then see it in full and in short.");
  }
  const CDS = (C, o) => Object.assign({ m:"cd", C }, o || {});
  function stepsOdd(add, q, R, set){
    const z = ODD[q.i], C = shufBy(q, z.G.concat(z.X), "cd"), ix = C.indexOf(z.X), l = LX("n"), at = n => ({ n }), P = o => CDS(C, o), v0 = vA(z.X, at(z.t0)), vx = vA(z.X, at(z.t1)), vg = vA(z.G[0], at(z.t1)), M = z.m, X = AX(z.X);
    add("call", "Which is different?", "Three of them are always the same number.", { dur:900, st0:P(), ask:{ q:"Three of these are always the same number. Which one isn’t the same as the others?", keep:true, hold:true, ok:"abcd"[ix], why:{}, opts:C.map((e, i) => ["abcd"[i], AX(e)]) } });
    add("t0", `Try ${z.t0}`, `Put ${z.t0} in place of ${l}.`, { dur:500, st0:P({ L:at(z.t0) }), ask:askD(`When ${l} is ${z.t0}, all four are ${vs(v0)}. Does that show that they are all the same?`, [Y("No. Try another number", "one number that works isn’t enough."), ["Yes. The test worked", "It worked for one number. Try another."], ["No, because they don’t look the same", "Two expressions can look different and still be the same number every time."]]), w:[LINE(`${WN({ ["n"]:z.t0 })} ${C.map(() => vs(v0)).join(", ")}`, { gate:"t0" })] });
    add("t1", `Try ${z.t1}`, `Now put ${z.t1} in.`, { dur:500, st0:P({ L:at(z.t1) }), back:lg => { const p = S.votes.call; return lg ? " You said another one." : p == null ? "" : p === "abcd"[ix] ? " You called it." : " You said another one."; }, ask:Object.assign(askD(`Now ${l} is ${z.t1}. Which one is different?`, [Y(X, `it is ${abV(vx)}, and the others are ${vs(vg, 2)}.`), ...shufBy(q, z.G, "w").slice(0, 3).map(e => [AX(e), `${wkA(e, at(z.t1), 2)}, and two others are ${vs(vg, 2)} as well.`])], { n:4 }), { ms:900 }), stV:() => P({ L:at(z.t1), hi:ix }), fin:() => P({ L:at(z.t1), hi:ix }), w:[LINE(`${WN({ ["n"]:z.t1 })} ${wkA(z.X, at(z.t1))}, <small class="un">not ${vs(vg, 2)}</small>`, { gate:"t1", ans:true })] });
    add("wy", "Why is it different?", "Say it in full.", { ask:askD(`What does ${X} mean?`, [Y(mt(M[0]), lowS(mt(z.why))), ...M.slice(1).map(y => [mt(y[0]), mt(y[1])])]), w:[SENT(mt(z.why), { gate:"wy" })] });
    if(set.what) add("hm", "How many tests?", "Same, or not the same?", { ask:askD("How many numbers do you need, to show that two expressions are not always the same?", [Y("One, if it gives different values", "to show that they are always the same, you need a reason."), ["Every number", "To show that they aren’t the same, one is enough."], ["Two or three", `${z.t0} didn’t show it, but ${z.t1} did. One that gives different values is enough.`]]) });
    live(add, "Build an expression, then see it in full and in short.");
  }
  function stepsBk(add, q, R, set){
    const z = BK[q.i], E = AX(z.S), F = AX(z.F), A = z.L, v = vA(z.S, A), wn = when(A);
    add("fl", "Put the signs back", "Say what is multiplied, and what is divided.", { dur:900, st0:SH(z.A), ask:Object.assign(askD(`Write ${E} in full.`, [Y(F, "every sign that was left out is there."), ...z.w.map(y => [AX(y[0]), mt(y[1])])]), { ms:1900 }), stV:y => SH(y === "a" ? z.B : z.A), fin:() => SH(z.B), w:[LINE(`${E} = ${F}`, { gate:"fl" })] });
    add("vl", "Put the numbers in", `${wn}.`, { dur:300, ask:askD(`${up1(wn)}. What is ${E}?`, [Y(vs(v), `${wkA(z.F, A)}.`), ...z.bad.map(y => [vs(y[0], 2), mt(y[1])])]), stV:y => SH(z.B, y === "a" ? { sb:z.F, sL:A } : {}), fin:() => SH(z.B, { sb:z.F, sL:A }), w:[LINE(`${WN(A)} ${wkA(z.F, A)}`, { gate:"vl", ans:true })] });
    add("wy", "Why can they be left out?", "What do the parts beside each other tell you?", { ask:askD("Why can the × be left out, but not the +?", [Y("Everyone has agreed that side by side means multiply", `so ${AX("3n")} can only be ${AX("3 × n")}, and + has to be written.`), ["× is more important than +", "It is only a rule for writing."], ["You can leave out + as well", `Then ${AX("3 + n")} would look like ${AX("3n")}.`]]) });
    add("nn", "But not between two numbers", "Think about 3 × 5.", { ask:askD("Can you write 3 × 5 as 35?", [Y("No. Two digits side by side already mean something else", "35 is 30 + 5. Keep the × between two numbers, or use brackets: 3(5)."), ["Yes. Side by side means multiply", "35 is thirty-five, and 3 × 5 is 15."], ["Yes, but only if you leave a space", "3 5 could be read as thirty-five, or as two numbers."]]) });
    if(set.what) add("sm", "Which one is the same?", `Compare it with ${E}.`, { ask:askD(`Which one is always the same as ${E}?`, { "3ab^2":[Y(AX("3b^2a"), "the parts are multiplied in a different order, and the 2 is still on the `b`.".replace(/`b`/, LX("b"))), [AX("3a^2b"), `Now the 2 is on the ${LX("a")}. With 2 and 5 it is 60, not 150.`], [AX("(3ab)^2"), "That squares the 3 and the letter in front as well."]], "5n^2":[Y(AX("n × 5n"), `${AX("n × 5 × n")}: the same parts in a different order.`), [AX("(5n)^2"), "That squares the 5 as well."], [AX("10n"), "The 2 is a power, not a number to multiply by."]], "ab/3":[Y(AX("ba/3"), "6 × 3 and 3 × 6 are the same."), [AX("3/{ab}"), "That is 3 divided by all of it."], [AX("a/3 + b/3"), "That adds. With 6 and 3 it is 3, not 6."]], "2(a + b)":[Y(AX("(a + b) × 2"), "the brackets still keep them together."), [AX("2a + b"), "Only one of them is doubled there."], [AX("2ab"), "That multiplies them together."]] }[z.S]) });
    live(add, "Build an expression, then see it in full and in short.");
  }

  /* ---------------- tab 4 ---------------- */
  const CA = (T, o) => Object.assign({ m:"ca", T, cut:0 }, o || {}), joinT = T => T.map((s, i) => { const z = tmA(s); return i ? ` ${z.g < 0 ? "−" : "+"} ${z.bd}` : (z.g < 0 ? "−" : "") + z.bd; }).join(""), tmS = s => (tmA(s).g < 0 ? "−" : "") + tmA(s).bd, listA2 = T => { const L = T.map(s => AX(tmS(s))); return `${L.slice(0, -1).join(", ")} and ${L[L.length - 1]}`; };
  function stepsCut(add, q, R, set){
    const { L, a, b, f } = q, l = LX(L), T = f ? [String(b), `+${a}${L}`] : [`${a}${L}`, `+${b}`], e = joinT(T), E = AX(e), g = rgA([e], L, { max:30, hi:5 }), n0 = 1, F = (Lt, o) => Object.assign({ m:"st", L:Lt, rows:[e], lo:0, hi:g.hi, M:g.M, cap:0, marks:0, num:1 }, o || {}), tL = f ? 1 : 0, nmL = { [tL]:"coefficient" }, tA = AX(a + L);
    add("tm", "Cut it into terms", "Cut in front of the + sign.", { dur:900, st0:CA(T), ask:Object.assign(askD(`${E}. How many terms are there?`, [Y("2", `${listA2(T)}. A + or a − starts a new term.`), ["3", `${tA} is one term: ${AX(`${a} × ${L}`)}.`], ["1", `The + joins two terms: ${listA2(T)}.`]]), { ms:1100 }), stV:z => CA(T, z === "a" ? { cut:1, hi:"t" } : {}), fin:() => CA(T, { cut:1, hi:"t" }), w:[LINE(E, { gate:"tm" }), SENT(`Its terms are ${listA2(T)}.`, { gate:"tm" })] });
    add("co", `What is the ${a} for?`, `Look at ${tA}.`, { ask:askD(`What does the ${a} in ${tA} tell you?`, [Y(`There are ${a} groups of ${l}`, `it is called the coefficient of ${l}.`), [`${l} is ${a}`, `${l} can be any number. The ${a} says how many groups of it.`], [`There are ${a} terms`, "There are 2 terms."]]), stV:z => CA(T, z === "a" ? { cut:1, hi:"c", nm:nmL } : { cut:1, hi:"t" }), fin:() => CA(T, { cut:1, hi:"c", nm:nmL }), w:[SENT(`The coefficient of ${l} is ${a}.`, { gate:"co" })] });
    add("sl", "Which one stays the same?", `Slide ${l}, and watch each piece.`, Object.assign({ dur:700, ask:Object.assign(askD(`Slide ${l}. Which term stays the same?`, [Y(vs(b), `it has no letter in it, so ${l} can’t change it. It is called the constant.`), [tA, `It is ${a} groups of ${l}, so it changes when ${l} does.`], ["Neither of them", `Watch the blue piece. It is ${b} every time.`]]), { ms:900 }), w:[SENT(`The constant is ${b}.`, { gate:"sl" })] }, slideD("sl", F, { L:{ [L]:n0 }, all:[], end:{ [L]:Math.min(3, g.hi) } })));
    if(set.what) add("up", "One more each time", `${l} goes up by 1.`, { ask:askD(`${l} goes up by 1. How much does ${E} go up by?`, [Y(vs(a), `one more in each of the ${a} groups of ${l}. The ${b} doesn’t change.`), ["1", `${l} goes up by 1, and there are ${a} groups of it.`], [vs(a + b), `The ${b} is there already. It doesn’t go up.`]]), stV:() => F({ [L]:Math.min(4, g.hi) }), fin:() => F({ [L]:Math.min(4, g.hi) }) });
    add("nm", "And all of it?", "It has a name too.", { dur:600, st0:CA(T, { cut:1, nm:{ [tL]:"coefficient " + a, [1 - tL]:"constant" } }), ask:askD(`What is ${E} called?`, [Y("An expression", "numbers and letters joined by operations. It has no = sign."), ["An equation", "An equation has an = sign."], ["A term", "It has two terms in it."]]), w:[SENT(`${E} is an expression.`, { gate:"nm", ans:true })] });
    if(set.tem) add("bad", "What went wrong?", `Look at ${tA}.`, { ask:askD(`A student says the terms are ${a}, ${l} and ${b}. What went wrong?`, [Y(`${a} and ${l} are multiplied, so they are one term`, "a new term starts at a + or a −."), ["Nothing went wrong", `${tA} is ${AX(`${a} × ${L}`)}. The × keeps them together.`], [`${b} isn’t a term`, "A number on its own is a term too. It is the constant."]]) });
    live(add, "Change the coefficients and the constant.");
  }
  function stepsSgn(add, q, R, set){
    const T = q.T, A = q.L, e = joinT(T), E = AX(e), ks = Object.keys(A), ki = T.findIndex(s => tmA(s).k), neg = T.findIndex(s => tmA(s).g < 0), nT = T[neg], nb = tmA(nT).bd, kv = tmS(T[ki]), kb = tmA(T[ki]).bd, ln = T.findIndex(s => tmA(s).g < 0 && !tmA(s).k), tot = r6(vA(e, A));
    /* the constant goes last, or first when it is last already */
    const ord = ki === 2 ? [2, 0, 1] : [...[0, 1, 2].filter(i => i !== ki), ki], T2 = ord.map(i => T[i]), stay = T2.map((s, i) => (tmA(T[i]).g < 0 ? "−" : "+") + tmA(s).bd), drop = T2.map(s => "+" + tmA(s).bd), tx3 = Z => joinT(Z.map((s, i) => i ? s : s.replace(/^\+/, ""))), where = ki === 2 ? "first" : "last", wn = when(A), bad1 = vA(joinT(stay), A), lets = T.map((s, i) => i).filter(i => i !== ki), small = lets.slice().sort((x, y) => Math.abs(coefA(T[x])) - Math.abs(coefA(T[y])))[0];
    add("tm", "What are the terms?", "Cut in front of each + and each −.", { dur:900, st0:CA(T), ask:Object.assign(askD(`${E}. What are its three terms?`, [Y(listA2(T), `the − in front belongs to the ${AX(nb)}.`), [listA2(T.map(s => tmA(s).bd)), `The − in front belongs to the ${AX(nb)}: it is being taken away.`], [listA2(T.map((s, i) => i === neg ? tmA(s).bd : i === (neg ? neg - 1 : 1) ? "−" + tmA(s).bd : tmA(s).bd)), `The − is in front of the ${AX(nb)}, not after another term.`]]), { ms:1100 }), stV:z => CA(T, z === "a" ? { cut:1, hi:"t" } : {}), fin:() => CA(T, { cut:1, hi:"t" }), w:[LINE(E, { gate:"tm" }), SENT(`Its terms are ${listA2(T)}. Each one keeps the sign in front of it.`, { gate:"tm" })] });
    add("ks", "Which is the constant?", "It has no letter in it.", { ask:askD(`Which term is the constant?`, [Y(AX(kv), "no letter in it, so it never changes."), tmA(T[ki]).g < 0 ? [AX(kb), `The − in front belongs to it: ${AX(kv)}.`] : [AX("−" + kb), `There is no − in front of the ${kb}.`], [AX(tmS(T[lets[0]])), "It has a letter in it, so it changes when the letter does."]]), stV:z => CA(T, z === "a" ? { cut:1, hi:"k", nm:{ [ki]:"constant" } } : { cut:1, hi:"t" }), fin:() => CA(T, { cut:1, hi:"k", nm:{ [ki]:"constant" } }), w:[SENT(`The constant is ${AX(kv)}.`, { gate:"ks" })] });
    if(ln >= 0){ const m = tmA(T[ln]), l0 = letA(m.bd)[0], c = coefA(T[ln]), pr = lets.find(i => i !== ln); add("cf", "Which is the coefficient?", `How many groups of ${LX(l0)}?`, { ask:askD(`What is the coefficient of ${LX(l0)}?`, [Y(vs(c), `${AX(tmS(T[ln]))} is ${vs(c)} groups of ${LX(l0)}. The sign goes with it.`), [vs(-c), `There is a − in front of ${AX(m.bd)}, and it belongs to it.`], pr != null ? [vs(coefA(T[pr])), `That is the coefficient of ${LX(letA(T[pr])[0])}.`] : [vs(c + 1), "Look at the number in front of the letter."]]), stV:z => CA(T, z === "a" ? { cut:1, hi:"c", nm:{ [ln]:"coefficient " + vs(c) } } : { cut:1, hi:"t" }), fin:() => CA(T, { cut:1, hi:"c", nm:{ [ln]:"coefficient " + vs(c) } }), w:[SENT(`The coefficient of ${LX(l0)} is ${vs(c)}.`, { gate:"cf" })] }); }
    add("mv", "Move a term", `Put the constant ${where}.`, { st0:CA(T, { cut:1 }), ask:Object.assign(askD(`Put the constant ${where}. Which one is still the same expression?`, [Y(AX(joinT(T2)), "each term took its own sign with it."), [AX(tx3(stay)), "The signs stayed where they were. Each sign goes with its own term."], [AX(tx3(drop)), "The − was lost on the way."]]), { ms:1700 }), stV:z => z === "a" ? CA(T2, { cut:1, id:ord }) : CA(T, { cut:1 }), fin:() => CA(T2, { cut:1, id:ord }), w:[LINE(`= ${AX(joinT(T2))}`, { gate:"mv", ans:true })] });
    add("ts", "Test it", `${wn}.`, { st0:CA(T2, { cut:1, id:ord }), ask:askD(`${up1(wn)}. What is ${AX(joinT(T2))}?`, [Y(vs(tot), `${wkA(joinT(T2), A)}, the same as ${wkA(e, A)}.`), [vs(bad1), `That is ${AX(tx3(stay))}, with the signs left behind.`], [vs(vA(joinT(drop), A)), `That adds all three. One of them is taken away.`], [vs(tot + 2), "Put the numbers in, one term at a time."]]), stV:z => CA(T2, Object.assign({ cut:1, id:ord }, z === "a" ? { L:A } : {})), fin:() => CA(T2, { cut:1, id:ord, L:A }), w:[LINE(`${WN(A)} ${wkA(e, A)}`, { gate:"ts" })] });
    if(set.tem) add("bad", "What went wrong?", "Look at the sign in front.", { ask:askD(`A student says the coefficient of ${LX(letA(T[small])[0])} is ${vs(Math.max(...T.map(s => Math.abs(tmA(s).k ? +tmA(s).bd : coefA(s)))))}, “because that is the largest number”. What would you say?`, [Y("Look at the number in front of that letter", `it is ${vs(coefA(T[small]))}. Its size has nothing to do with it.`), ["That is right", "A coefficient is the number in front of a letter, whatever its size."], ["The coefficient is the first number you see", "The first term can be a constant."]]) });
    live(add, "Change the coefficients and the constant.");
  }
  /* why a coefficient is what it is, and what it is easy to say instead */
  /* the letters of a term, without its number: n/4 is ¼ of n */
  const letP = s => AX(tmA(s).bd.replace(/^\d*\.?\d+(?=[a-zA-Z])/, "").replace(/\/\d+$/, ""));
  const HW = { x:["1", "`x` is one group of `x`. The 1 isn’t written.", [["0", "0 groups of `x` would be nothing."], ["There isn’t one", "There is, but it is 1, so it isn’t written."]]], m:["1", "`m` is one group of `m`. The 1 isn’t written.", [["0", "0 groups of `m` would be nothing."], ["7", "That could be what `m` is worth. The coefficient says how many groups of it."]]], "−y":["−1", "`−y` is `−1 × y`. The 1 isn’t written, but the sign is.", [["1", "The − in front goes with it."], ["0", "0 groups of `y` would be nothing."]]], "−a":["−1", "`−a` is `−1 × a`. The 1 isn’t written, but the sign is.", [["1", "The − in front goes with it."], ["3", "That is the coefficient of `ab`."]]], "n/4":["¼", "`n ÷ 4` is ¼ of `n`.", [["4", "`n` is divided by 4, so there is only a quarter of it."], ["1", "`n` is divided by 4, so there is less than one `n`."]]], "+x/2":["½", "`x ÷ 2` is ½ of `x`.", [["2", "`x` is divided by 2, so there is only half of it."], ["1", "`x` is divided by 2, so there is less than one `x`."]]], "−n^2":["−1", "`−n^2` is `−1 × n^2`.", [["2", "The small 2 is a power: `n × n`. It doesn’t say how many groups."], ["1", "The − in front goes with it."]]], "−x^2":["−1", "`−x^2` is `−1 × x^2`.", [["2", "The small 2 is a power: `x × x`. It doesn’t say how many groups."], ["1", "The − in front goes with it."]]], "3ab":["3", "`3ab` is 3 groups of `ab`.", [["1", "There is a 3 in front."], ["`3a`", "The coefficient here is the number in front."]]], "−4n^2":["−4", "`−4n^2` is `−4 × n^2`.", [["4", "The − in front goes with it."], ["2", "The small 2 is a power: `n × n`. It doesn’t say how many groups."]]] };
  function stepsHid(add, q, R, set){
    const T = q.T, A = q.L, e = joinT(T), E = AX(e), ki = T.findIndex(s => tmA(s).k), le = T.map((s, i) => i).filter(i => i !== ki), wn = when(A), tot = r6(vA(e, A)), nm = {}, one = i => { const s = T[i], [c, y, w] = HW[s], bd = letP(s), was = Object.assign({}, nm); nm[i] = "coefficient " + c; const N = Object.assign({}, nm); add("c" + i, `How many groups of ${bd}?`, `Look at the term ${AX(tmS(s))}.`, { dur:i === le[0] ? 900 : 300, st0:CA(T, { cut:1, hi:"c", nm:was }), ask:askD(`${E}. What is the coefficient of ${bd}?`, [Y(c, mt(y).replace(/^<span/, "<span")), ...w.map(z => [mt(z[0]), mt(z[1])])]), stV:z => CA(T, { cut:1, hi:"c", nm:z === "a" ? N : was }), fin:() => CA(T, { cut:1, hi:"c", nm:N }), w:[SENT(`The coefficient of ${bd} is ${c}.`, { gate:"c" + i })] }); };
    le.forEach(one); const kv = tmS(T[ki]), kN = Object.assign({}, nm, { [ki]:"constant" });
    add("ks", "Which is the constant?", "It has no letter in it.", { ask:askD("Which term is the constant?", [Y(AX(kv), "no letter in it, so it never changes."), tmA(T[ki]).g < 0 ? [AX(tmA(T[ki]).bd), "The − in front belongs to it."] : [AX("−" + kv), `There is no − in front of the ${kv}.`], ["There isn’t one", `${AX(kv)} has no letter in it.`]]), stV:z => CA(T, { cut:1, nm:z === "a" ? kN : nm }), fin:() => CA(T, { cut:1, nm:kN }), w:[SENT(`The constant is ${AX(kv)}.`, { gate:"ks" })] });
    const lost = r6(T.reduce((s, z) => s + Math.abs(vA(tmA(z).bd, A)), 0));
    add("ts", "Put the numbers in", `${wn}.`, { ask:askD(`${up1(wn)}. What is ${E}?`, [Y(vs(tot), `${wkA(e, A)}.`), [vs(lost), "That adds all three. Look at the signs."], [vs(tot + 1), `Work out each term: ${T.map(s => vs(r6(tmA(s).g * vA(tmA(s).bd, A)))).join(", ")}.`], [vs(tot - 2), `Work out each term: ${T.map(s => vs(r6(tmA(s).g * vA(tmA(s).bd, A)))).join(", ")}.`]]), stV:z => CA(T, z === "a" ? { cut:1, L:A } : { cut:1 }), fin:() => CA(T, { cut:1, L:A }), w:[LINE(`${WN(A)} ${wkA(e, A)}`, { gate:"ts", ans:true })] });
    if(set.what) add("ch", "Which term doesn’t change?", "Think about what has a letter in it.", { ask:askD("The letters change to other numbers. Which term stays the same?", [Y(AX(kv), "that is why it is called the constant."), [AX(tmS(T[le[0]])), "It has a letter in it."], ["All of them", "Only a term with no letter in it stays the same."]]) });
    if(set.tem) add("bad", "What went wrong?", "A term with no number in front.", { ask:askD(`A student says a term with no number in front, such as ${AX("k")}, has a coefficient of 0. What would you say?`, [Y(`0 groups of ${LX("k")} would be nothing. There is one group`, `${AX("k")} is ${AX("1 × k")}.`), ["That is right", `Then ${LX("k")} would always be 0.`], [`It has no coefficient at all`, "It is 1, but it isn’t written."]]) });
    live(add, "Change the coefficients and the constant.");
  }
  function stepsClu(add, q, R, set){
    const z = CLU[q.i], C = shufBy(q, z.C, "cl").map(c => c[0]), id = k => C.indexOf(z.C.find(c => c[1] === k)[0]), out = [], P = o => CDS(C, Object.assign({ out:out.slice() }, o || {})), ex = k => z.C.find(c => c[1] === k)[0]; let left = ["a", "b", "c", "d"];
    z.K.forEach(([clue, k, why], i) => { const b4 = out.slice(), oth = left.filter(y => y !== k).slice(0, 2), yes = mt(why), cl = mt(clue); out.push(id(k)); const af = out.slice(); add("k" + (i + 1), `Clue ${i + 1}`, cl, { dur:i ? 300 : 900, st0:CDS(C, { out:b4, cl }), ask:Object.assign(askD(`${i ? "" : "One of these fits all three clues. "}Clue ${i + 1}: <b>${cl}</b> Which one doesn’t fit?`, [Y(AX(ex(k)), yes.replace(/^([A-Z])/, m => m.toLowerCase())), ...oth.map(y => [AX(ex(y)), "That one does fit this clue."])]), { ms:700 }), stV:v => CDS(C, { out:v === "a" ? af : b4 }), fin:() => CDS(C, { out:af }), w:[SENT(cl, { gate:"k" + (i + 1) })] }); left = left.filter(y => y !== k); });
    const an = ex("a"), [xr, ...xw] = z.x;
    add("lf", "Which one is left?", "Check it against all three clues.", { ask:askD("So which expression fits all three clues?", [Y(AX(an), "three clues, and it fits every one."), [AX(ex(z.K[0][1])), "Clue 1 ruled that one out."], [AX(ex(z.K[2][1])), "Clue 3 ruled that one out."]]), stV:v => CDS(C, { out, hi:v === "a" ? id("a") : null }), fin:() => CDS(C, { out, hi:id("a") }), w:[LINE(AX(an), { gate:"lf", ans:true })] });
    add("mk", "Another one that fits", "Read the three clues again.", { ask:askD(`Which other expression fits all three clues?`, [Y(AX(xr), "the same terms in a different order, each with its own sign."), ...xw.map(y => [AX(y[0]), mt(y[1])])]) });
    live(add, "Change the coefficients and the constant.");
  }

  const STEPS = { var:stepsVar, one:stepsOne, sam:stepsSam, asn:stepsAsn, two:stepsTwo, mk:stepsMk, cost:stepsCost, two2:stepsTwo2, cnt:stepsCnt, np:stepsNp, unit:stepsUnit, chg:stepsChg, said:stepsSaid, fit:stepsFit, mul:stepsMul, un:stepsUn, sq:stepsSq, div:stepsDiv, lng:stepsLng, odd:stepsOdd, bk:stepsBk, cut:stepsCut, sgn:stepsSgn, hid:stepsHid, clu:stepsClu, own1:stepsOwn1, own3:stepsOwn3, own4:stepsOwn4 };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nwS(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); } if(a && o.hands) a.q += `<span class="knR">${(o.ks || Object.keys(o.st0().L).filter(l => { const z = o.st0().sl; return !z || !z.only || z.only === l; })).map(l => `<span class="knB"><button type="button" data-act="kn" data-v="${l},-1" aria-label="${l} less">−</button><span data-dyn="kn${l}"></span><button type="button" data-act="kn" data-v="${l},1" aria-label="${l} more">+</button></span>`).join("")}</span>`; add1(id, t, tip, o); }; STEPS[q.k](add, q, R, set); }

  /* the steps of a typed question */
  /* two sides that someone typed: slide, then say when it is true */
  function stepsOwn1(add, q, R, set){
    const L = q.L, l = LX(L), Q = EQA(q.l1, q.r1), g = { lo:q.lo, hi:q.hi, M:q.M }, F = (Lt, o) => stO(g, L, [q.l1, q.r1])(Lt[L], o), TT = n => EQA(q.l1, q.r1, { [L]:n }), an = q.an, at = q.at, K = wh2(g.lo, g.hi), all = at != null && !isInt(at) && at >= g.lo && at <= g.hi ? K.concat(at) : K, n0 = q.n0, end = { [L]:an === "S" && at >= g.lo && at <= g.hi ? at : n0 };
    const ok = n => near(vA(q.l1, { [L]:n }), vA(q.r1, { [L]:n })), no = K.find(n => !ok(n)), WH = { A:an === "A" ? "the two sides are the same, whatever the number is." : `Not when ${l} is ${vs(no)}: ${TT(no)}.`, S:an === "S" ? `only when ${l} is ${vs(at)}: ${TT(at)}.` : an === "A" ? "Every number works. Can you find one that doesn’t?" : "Not one number works. Can you find one that does?", N:an === "N" ? "the two sides are always as far apart as they are now." : `It is true when ${l} is ${vs(an === "S" ? at : n0)}: ${TT(an === "S" ? at : n0)}.` };
    add("call", "What do you think?", "There is no need to be sure yet.", { dur:700, st0:F({ [L]:n0 }, { cap:0, nv:1, marks:0 }), ask:{ q:`${Q}. Is it always true, sometimes true or never true?`, keep:true, hold:true, ok:an, why:{}, opts:VO.map(z => [z, VD[z][0]]) } });
    add("sl", "Slide it", "✓ means true, and ✗ means not true.", Object.assign({ dur:300, back:lg => { const p = S.votes.call; return lg ? " You said sometimes." : p == null ? "" : ` You said ${VD[p][0].toLowerCase()}.`; }, ask:verdQ(`Slide ${l}. When is ${Q} true?`, an, WH, { ms:2800 }), w:[LINE(`${VD[an][0]} true: ${Q}`, { gate:"sl", ans:true })].concat(an === "S" ? [LINE(`${WN({ [L]:at })} ${TT(at)}`, { gate:"sl" })] : []) }, slideD("sl", F, { L:{ [L]:n0 }, all, scan:[g.lo, g.hi], end })));
    live(add, "Choose two expressions, then slide the letter.");
  }
  function stepsOwn3(add, q, R, set){
    const E = AX(q.S), F = AX(q.F), A = q.L, v = vA(q.F, A), wn = when(A), W = q.w;
    add("sh", "Now write it short", "Leave out ×, and use a bar for ÷.", { dur:900, st0:SH(q.A), ask:Object.assign(askD(`How do you write ${F} the short way?`, [Y(E, "the number first, then the letters, with no × between them."), ...W.map(y => [AX(y[0]), y[1]])]), { ms:1900 }), stV:y => SH(y === "a" ? q.B : q.A), fin:() => SH(q.B), w:[LINE(`${F} = ${E}`, { gate:"sh", ans:true })] });
    add("vl", "Put a number in", `${wn}.`, { dur:300, ask:askD(`${up1(wn)}. What is ${E}?`, [Y(vs(v, 3), `${wkA(q.F, A)}.`), [vs(v + 1, 3), `Put it in: ${wkA(q.F, A)}.`], [vs(v * 2, 3), `Put it in: ${wkA(q.F, A)}.`], [vs(v + 10, 3), `Put it in: ${wkA(q.F, A)}.`]]), stV:y => SH(q.B, y === "a" ? { sb:q.F, sL:A } : {}), fin:() => SH(q.B, { sb:q.F, sL:A }), w:[LINE(`${WN(A)} ${wkA(q.F, A)}`, { gate:"vl" })] });
    live(add, "Build an expression, then see it in full and in short.");
  }
  function stepsOwn4(add, q, R, set){
    const T = q.T, A = q.L, E = AX(joinT(T)), n = T.length, ki = T.findIndex(s => tmA(s).k), le = T.map((s, i) => i).filter(i => !tmA(T[i]).k), nm = {}, cT = i => { const c = coefA(T[i]); return vs(c, 3); };
    add("tm", "Cut it into terms", "Cut in front of each + and each −.", { dur:900, st0:CA(T), ask:Object.assign(askD(`${E}. How many terms are there?`, [Y(String(n), n > 1 ? `${listA2(T)}.` : "there is no + or − between terms."), [String(n + 1), "Parts that are multiplied or divided are one term."], [String(Math.max(1, n - 1) === n ? n + 2 : Math.max(1, n - 1)), "Count again. Each + and each − starts a new term."]]), { ms:1100 }), stV:z => CA(T, z === "a" ? { cut:1, hi:"t" } : {}), fin:() => CA(T, { cut:1, hi:"t" }), w:[LINE(E, { gate:"tm" })] });
    if(le.length){ const i = le[0], c = coefA(T[i]), bd = letP(T[i]); le.forEach(j => { nm[j] = "coefficient " + cT(j); }); add("cf", "The coefficients", "The number in front, with its sign.", { ask:askD(`What is the coefficient of ${bd}?`, [Y(cT(i), "the sign in front goes with it."), [vs(-c, 3), c < 0 ? "There is a − in front, and it goes with the term." : "There is no − in front of that term."], [vs(c + 1, 3), "Look at the number in front. When there isn’t one, it is 1."]]), stV:z => CA(T, z === "a" ? { cut:1, hi:"c", nm } : { cut:1, hi:"t" }), fin:() => CA(T, { cut:1, hi:"c", nm }), w:le.map(j => SENT(`The coefficient of ${letP(T[j])} is ${cT(j)}.`, { gate:"cf" })) }); }
    const kv = ki >= 0 ? AX(tmS(T[ki])) : "", N2 = Object.assign({}, nm, ki >= 0 ? { [ki]:"constant" } : {}); add("ks", "Is there a constant?", "A constant has no letter in it.", { ask:askD("Which term is the constant?", ki >= 0 ? [Y(kv, "no letter in it, so it never changes."), ...le.slice(0, 1).map(j => [AX(tmS(T[j])), "It has a letter in it."]), ["There isn’t one", `${kv} has no letter in it.`]] : [Y("There isn’t one", "every term has a letter in it."), [AX(tmS(T[0])), "It has a letter in it."], ["0, because nothing is written", "Every term here changes when the letters do."]]), stV:() => CA(T, { cut:1, nm:N2 }), fin:() => CA(T, { cut:1, nm:N2 }) });
    live(add, "Change the coefficients and the constant.");
  }

  /* =====================================================================
     THE PICTURES
     ===================================================================== */
  /* one thing, with its middle at (0, 0), about 40 across */
  const IC = {
    pie:`<ellipse cx="0" cy="3" rx="19" ry="13.5" fill="#d97706" stroke="#92400e" stroke-width="1.6"/><ellipse cx="0" cy="1" rx="14.5" ry="9.5" fill="#fbbf24"/><path d="M-10-5L4 9M-3-8L11 5M10-5L-4 9M3-8L-11 5" stroke="#d97706" stroke-width="2.2"/>`,
    ticket:`<path d="M-19-10H19V-4a4 4 0 0 0 0 8V10H-19V4a4 4 0 0 0 0-8z" fill="#fecdd3" stroke="#be123c" stroke-width="1.8"/><path d="M8-9V9" stroke="#be123c" stroke-width="1.4" stroke-dasharray="2.5 2.5"/><path d="M-6-5l1.700 3.500 3.900.5-2.800 2.700.7 3.800-3.500-1.900-3.500 1.900.7-3.800-2.800-2.700 3.900-.5z" fill="#be123c"/>`,
    apple:`<path d="M0-7C-5-12-16-10-16 1-16 11-8 17-4 17-2 17-1 16 0 16 1 16 2 17 4 17 8 17 16 11 16 1 16-10 5-12 0-7z" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/><path d="M0-7C0-12 1-15 3-17" fill="none" stroke="#78350f" stroke-width="2.4" stroke-linecap="round"/><path d="M3-12C6-18 12-17 13-16 11-11 6-10 3-12z" fill="#22c55e" stroke="#166534" stroke-width="1.2"/>`,
    banana:`<path d="M-17-8C-14 10 4 17 17 6 18 5 17 3 15 3 4 6-7-1-12-11-13-13-17-12-17-8z" fill="#fde047" stroke="#a16207" stroke-width="1.7"/><path d="M-16-11l-1-4" stroke="#713f12" stroke-width="3" stroke-linecap="round"/>`,
    muffin:`<path d="M-11 3H11L8 17H-8z" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.6"/><path d="M-5 4l1.500 12M5 4L3.500 16M0 4v12" stroke="#1d4ed8" stroke-width="1.2"/><path d="M-15 4C-18-4-11-13 0-13S18-4 15 4C12 7-12 7-15 4z" fill="#b45309" stroke="#78350f" stroke-width="1.6"/><path d="M-6-5h.1M3-8h.1M6-1h.1M-2 0h.1" stroke="#fef3c7" stroke-width="3.400" stroke-linecap="round"/>`,
    juice:`<path d="M-10-9H10L8 17H-8z" fill="#fff7ed" stroke="#9a3412" stroke-width="1.7"/><path d="M-9.300-2H9.300L8 16H-8z" fill="#fb923c"/><path d="M2-2L7-18" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round"/>`,
    book:`<path d="M-14-15H12a2 2 0 0 1 2 2V15H-12a2 2 0 0 1-2-2z" fill="#a7f3d0" stroke="#047857" stroke-width="1.8"/><path d="M-9-15V15" stroke="#047857" stroke-width="1.8"/><path d="M-3-7H9M-3-2H9" stroke="#047857" stroke-width="2" stroke-linecap="round"/>`,
    own:`<rect x="-15" y="-8" width="30" height="23" rx="2" fill="#fde68a" stroke="#92400e" stroke-width="1.8"/><path d="M-17-13H17V-6H-17z" fill="#fcd34d" stroke="#92400e" stroke-width="1.8"/><path d="M0-13V15M0-13c-3-6-10-5-8 0M0-13c3-6 10-5 8 0" fill="none" stroke="#be123c" stroke-width="2.4"/>`,
    box:`<path d="M-18-9H18V15H-18z" fill="#fde68a" stroke="#92400e" stroke-width="1.8"/><path d="M-18-9L-13-16H13L18-9" fill="#fcd34d" stroke="#92400e" stroke-width="1.8"/>`,
    pack:`<path d="M-15-15H15V15H-15z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.8" rx="3"/><path d="M-9-15v-3M-3-15v-3M3-15v-3M9-15v-3" stroke="#b45309" stroke-width="3.600"/>`,
    bag:`<path d="M-15-7H15L18 16H-18z" fill="#fed7aa" stroke="#c2410c" stroke-width="1.8"/><path d="M-7-7C-7-19 7-19 7-7" fill="none" stroke="#c2410c" stroke-width="2.4"/>`,
    car:`<path d="M-19 8V0L-12-2-7-11H6L12-2 19 0V8z" fill="#fca5a5" stroke="#991b1b" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="-10" cy="9" rx="5" ry="4.95" fill="#1e293b"/><ellipse cx="10" cy="9" rx="5" ry="4.95" fill="#1e293b"/>`
  };
  const kNum = (z, L) => typeof z === "number" ? z : Math.max(0, Math.round(L[z]));
  /* things with a price on each, a strip of all the prices, and a line to slide the price along */
  /* where one state puts everything: sizes glide from one state to the next, and nothing jumps when a step starts */
  function itLay(b, Z, sl){
    const u = G.u, GG = Z.G, cnt = !!Z.cnt, kr = Math.max(u * .72, 9.5), sN = Z.sl && Z.sl.only || cnt ? 1 : Object.keys(Z.L).length, big = GG.some(g => typeof g.k === "string") ? 1 : 0, room = b.h - (Z.st ? u * 5 : 0) - (Z.sl ? u * 2.1 + kr * (2.75 + (sN - 1) * 2.35) : 0) - u * .4;
    const NN = GG.map(g => cnt && Z.sl ? Z.sl.hi : kNum(g.k, Z.L)), totN = NN.reduce((a, c) => a + c, 0) + (Z.ex ? 1 : 0) + (Z.pay ? 1.4 : 0), gapG = GG.length > 1 ? u * 1.4 : 0, sx = (b.w - gapG * (GG.length - 1) - u * .6) / Math.max(1, totN), s = clamp(Math.min(sx, (room - u * (big ? 4.2 : 2.6)) / .95), 16, u * 5.4), W = s * totN + gapG * (GG.length - 1), y = b.y + u * (big ? 2.2 : .5) + s * .45 + Math.max(0, (room - s * .95 - u * (big ? 4.2 : 2.6)) / 2);
    const px0 = b.x + (b.w - W) / 2, X = []; let x = px0 + (Z.pay ? s * 1.4 : 0); GG.forEach((g, i) => { X.push(x); x += s * NN[i] + gapG; }); const O = { room, s, y, px0, xe:x - gapG }; X.forEach((v, i) => { O["g" + i] = v; });
    if(Z.st){ const S0 = (LL, hi) => GG.reduce((a, g) => a + kNum(g.k, LL) * (g.tg != null ? +g.tg : hi != null ? hi : LL[g.l] + (g.xt || 0)), 0), exv = Z.ex && Z.ex[0] === "+" ? +Z.ex.slice(2) : 0, now = S0(Z.L) + exv, mx = Z.sl ? (cnt ? Z.sl.hi * +GG[0].tg : Z.live ? Math.max(24, now) : S0(Z.L, Z.sl.hi)) : Math.max(1, now) * 1.02; O.px = (b.w - u * 1.6) / mx; O.xs = Z.sl ? b.x + u * .8 : b.x + (b.w - now * O.px) / 2; }
    return O;
  }
  function itS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, L = mixL(A.L, B.L, t), GG = B.G, cnt = !!B.cnt, stp = lerp(A.st ? 1 : 0, B.st ? 1 : 0, t), slp = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t), only = B.sl && B.sl.only, sh = B.sh ? (A.sh ? 1 : seg(t, .4, .7)) : 0, vLab = v => cnt ? vs(v, 2) : usd(v);
    const Q0 = itLay(b, A), Q1 = itLay(b, B), Q = {}; Object.keys(Object.assign({}, Q0, Q1)).forEach(k => { Q[k] = Q0[k] == null ? Q1[k] : Q1[k] == null ? Q0[k] : lerp(Q0[k], Q1[k], t); }); const { room, s, y } = Q;
    if(B.pay){ sp.push(rawS("pay", `<rect x="${f1(Q.px0)}" y="${f1(y - s * .28)}" width="${f1(s * 1.2)}" height="${f1(s * .62)}" rx="5" fill="#dcfce7" stroke="${COL.ans}" stroke-width="2"/>`, { z:1, o:op }), txS("payt", Q.px0 + s * .6, y + s * .03 + u * .42, `$${B.pay}`, { fs:Math.min(u * 1.3, s * .42), c:"#14532d", fix:true, own:true, halo:false, z:3, o:op })); }
    GG.forEach((g, gi) => { const k = kNum(g.k, L), n = k, x0 = Q["g" + gi], lab = g.tg != null ? g.tg : null, pr = g.l; for(let i = 0; i < n; i++){ const cx = x0 + s * (i + .5); sp.push(rawS(`ic${gi}_${i}`, `<g transform="translate(${f1(cx)} ${f1(y)}) scale(${(s / 46).toFixed(3)})">${IC[g.w] || IC.own}</g>`, { z:1, o:op }));
        if(lab != null) sp.push(txS(`il${gi}_${i}`, cx, y + s * .17, lab, { fs:Math.min(u * 1.2, s * .36), c:"#0f172a", fix:true, own:true, z:3, o:op }));
        if(pr){ const xt = g.xt ? ` ${g.xt > 0 ? "+" : "\u2212"} ${Math.abs(g.xt)}` : "", ty = y + s * .52 + u * .75, f = Math.min(u * 1.08, s * (xt ? .24 : .3)), a = `$${xt ? "(" : ""}[${lcB(pr)}]~${pr}~[/]${xt}${xt ? ")" : ""}`, c = `$${xt ? "(" : ""}[${lcB(pr)}]${mny(L[pr])}[/]${xt}${xt ? ")" : ""}`, tw = Math.max(txW(a, f), txW("$9.50", f)) + f * .5, col = LTC[ltc(pr)]; sp.push(rawS(`it${gi}_${i}`, `<path d="M${f1(cx)} ${f1(y + s * .36)}V${f1(ty - f * .85)}" stroke="${col[1]}" stroke-width="1.6"/><rect x="${f1(cx - tw / 2)}" y="${f1(ty - f * .86)}" width="${f1(tw)}" height="${f1(f * 1.32)}" rx="${f1(f * .3)}" fill="#fff" stroke="${col[1]}" stroke-width="1.8"/>`, { z:2, o:op })); if(sh < 1) sp.push(txS(`ip${gi}_${i}`, cx, ty + f * .14, a, { fs:f, fix:true, own:true, halo:false, z:3, o:op * (1 - sh) })); if(sh > 0) sp.push(txS(`iq${gi}_${i}`, cx, ty + f * .14, c, { fs:f, fix:true, own:true, halo:false, z:3, o:op * sh })); } }
      if(typeof g.k === "string"){ const xa = x0 + 3, xb = x0 + s * Math.max(k, .3) - 3, yb = y - s * .5 - u * .1, nm = g.w === "own" ? THG.own[1] : BOX[g.w] ? BOX[g.w][k === 1 && sh > .5 ? 0 : 1] : THG[g.w][k === 1 && sh > .5 ? 0 : 1]; if(k > 0) sp.push(rawS(`ib${gi}`, `<path d="M${f1(xa)} ${f1(yb + u * .25)}V${f1(yb)}H${f1(xb)}V${f1(yb + u * .25)}" fill="none" stroke="${COL.soft}" stroke-width="1.7"/>`, { z:1, o:op })); const lt = `[${lcB(g.k)}]${sh > .5 ? k : `~${g.k}~`}[/]`; sp.push(txS(`in${gi}`, clamp((xa + xb) / 2, b.x + u * 3.4, b.x + b.w - u * 3.4), yb - u * .5, `${lt} ${plain(nm)}`, { fs:u * 1.15, fix:true, own:true, o:op })); }
      });
    if(B.ex){ const ex = B.ex.split(" "), t1 = `${ex[0]} $${ex[1]}`; sp.push(txS("iex", Q.xe + s * .5 + u * .3, y + u * .4, t1, { fs:Math.min(u * 1.35, s * .42), c:ex[0] === "+" ? LTC.n[2] : COL.red, fix:true, own:true, o:op })); }
    /* the strip: every price laid end to end */
    if(stp > .02){ const exv = B.ex && B.ex[0] === "+" ? +B.ex.slice(2) : 0, y1 = b.y + room + u * 1.5, h = u * 1.75, px = Q.px, xs = Q.xs; let xx = 0, g = ""; const so = op * seg(stp, .3, 1);
      GG.forEach((z, gi) => { const v = z.tg != null ? +z.tg : L[z.l] + (z.xt || 0), c = z.tg != null ? LTC.n : LTC[ltc(z.l)]; for(let i = 0; i < kNum(z.k, L); i++){ const w = v * px; g += `<rect x="${f1(xs + xx + .8)}" y="${f1(y1)}" width="${f1(Math.max(.3, w - 1.6))}" height="${f1(h)}" rx="${f1(Math.min(4, w * .2))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.9"/>`; const lb = z.tg != null ? z.tg : sh > .5 ? z.xt ? `${vs(L[z.l], 2)} ${z.xt > 0 ? "+" : "\u2212"} ${Math.abs(z.xt)}` : vs(v, 2) : `~${z.l}~${z.xt ? ` ${z.xt > 0 ? "+" : "\u2212"} ${Math.abs(z.xt)}` : ""}`, f = Math.min(u * 1.05, h * .64); if(w > txW(lb, f) + 2) sp.push(txS(`sp${gi}_${i}`, xs + xx + w / 2, y1 + h / 2 + f * .34, lb, { fs:f, c:c[2], fix:true, own:true, halo:false, z:3, o:so })); xx += w; } });
      if(exv){ const w = exv * px, f = u * 1.05; g += `<rect x="${f1(xs + xx + .8)}" y="${f1(y1)}" width="${f1(w - 1.6)}" height="${f1(h)}" rx="3" fill="${LTC.n[0]}" stroke="${LTC.n[1]}" stroke-width="1.9"/>`; if(w > txW(String(exv), f) + 2) sp.push(txS("spx", xs + xx + w / 2, y1 + h / 2 + f * .34, String(exv), { fs:f, c:LTC.n[2], fix:true, own:true, halo:false, z:3, o:so })); xx += w; }
      sp.push(rawS("spg", g, { z:1, o:so })); const yb = y1 + h + u * .3, fs = u * 1.3, T = B.tot, W1 = axW(T, fs), tl = sh > .5 ? ` = ${vLab(vA(T, L))}` : cnt ? "" : " dollars", wT = Z => { const r = Z.sh ? ` = ${vLab(vA(T, Z.L))}` : cnt ? "" : " dollars"; return r ? txW(r.trim(), fs * .92) + fs * .32 : 0; }, tw = W1 + lerp(wT(A), wT(B), t), xm = clamp(xs + xx / 2, b.x + tw / 2 + 2, b.x + b.w - tw / 2 - 2); if(xx > 4) sp.push(rawS("spb", `<path d="M${f1(xs + 1)} ${f1(yb)}v${f1(u * .28)}H${f1(xs + xx - 1)}v${f1(-u * .28)}" fill="none" stroke="${COL.soft}" stroke-width="1.7"/>`, { z:1, o:so })); axS(sp, "spt", xm - tw / 2, yb + u * 1.55, T, fs, { a:"start", o:so }); if(tl) sp.push(txS("spv", xm - tw / 2 + W1 + fs * .32, yb + u * 1.55, tl.trim(), { fs:fs * .92, a:"start", cls:sh > .5 ? "mt" : "ui", c:sh > .5 ? COL.ans : COL.muted, fix:true, own:true, o:so })); }
    if(B.sl && slp > .4){ const F = nlF(b.x + b.w * .14, b.x + b.w * .82, b.y + b.h - u * 1.9, B.sl.lo, B.sl.hi), LL = only ? { [only]:L[only] } : cnt ? { [GG[0].k]:L[GG[0].k] } : L, kn = lineS(sp, "sl", F, { L:LL, tr:[], o:op * seg(slp, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1) G.sl = { F, kn, lo:B.sl.lo, hi:B.sl.hi, st:B.sl.st || .5 }; }
  }
  /* a unit beside a letter: 5 m is 5 metres, and 5m is 5 groups of a number */
  function unS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, { c, v, k } = B, w = b.w * .86, x0 = b.x + b.w * .07, h = Math.min(u * 2.6, b.h * .14), l = B.u, up = `<tspan`, un = UNIT[l], row = (key, y, n, px, f, lab, ol, col) => { let g = ""; for(let i = 0; i < n; i++) g += `<rect x="${f1(x0 + i * px + 1)}" y="${f1(y)}" width="${f1(px - 2)}" height="${f1(h)}" rx="5" fill="${f[0]}" stroke="${f[1]}" stroke-width="2"/>`; sp.push(rawS(key + "g", g, { z:1, o:ol })); for(let i = 0; i < n; i++){ const fs = Math.min(u * 1.2, h * .6); if(lab && px > txW(lab, fs, col ? "ui" : "mt") + 4) sp.push(txS(key + "l" + i, x0 + (i + .5) * px, y + h / 2 + fs * .34, lab, { fs, cls:"mt", c:f[2], fix:true, own:true, halo:false, z:3, o:ol })); } };
    if(B.p < 3){ const two = B.p === 2, tw = lerp(A.p === 2 ? 1 : 0, two ? 1 : 0, t), y1 = b.y + b.h * lerp(.42, .22, tw), y2 = b.y + b.h * .6, pa = w * .55 / c; row("ua", y1, c, pa, LTC.k, `1 ${l}`, op); sp.push(txS("uah", x0, y1 - u * .7, `${c} ${l}`, { fs:u * 1.6, a:"start", c:COL.ink, fix:true, own:true, o:op }), txS("uaw", x0 + txW(`${c} ${l}`, u * 1.6) + u, y1 - u * .7, `${c} ${un[1]}`, { fs:u * 1.02, cls:"ui", a:"start", c:COL.muted, fix:true, own:true, o:op }));
      if(tw > .05){ const pb = w * .92 / c, on = B.hv ? 0 : A.hv ? seg(t, .1, 1) : 1; row("ub", y2, c, pb, LTC.x, on > .5 ? `~${l}~` : "?", op * tw); axS(sp, "ubh", x0, y2 - u * .7, c + l, u * 1.6, { a:"start", o:op * tw }); if(on > .05) sp.push(txS("ubw", x0 + axW(c + l, u * 1.6) + u, y2 - u * .7, `${c} groups of a number`, { fs:u * 1.02, cls:"ui", a:"start", c:COL.muted, fix:true, own:true, o:op * tw * on })); } }
    else { const y = b.y + b.h * .36, on = B.cv ? (A.cv ? 1 : seg(t, .3, 1)) : 0, nm = B.nm ? (A.nm ? 1 : seg(t, .4, .8)) : 0, W = w * .94, lt = `[p]${nm > .5 ? "3" : `~${l}~`}[/]`; let g = `<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(W)}" height="${f1(h)}" rx="6" fill="${LTC.x[0]}" stroke="${LTC.x[1]}" stroke-width="2"/>`; if(on > .02) for(let i = 1; i < 30; i++) g += `<line x1="${f1(x0 + W * i / 30)}" y1="${f1(y + h - h * .34 * on)}" x2="${f1(x0 + W * i / 30)}" y2="${f1(y + h)}" stroke="${LTC.x[1]}" stroke-width="1.2"/>`; sp.push(rawS("ucg", g, { z:1, o:op }));
      sp.push(rawS("ucb", `<path d="M${f1(x0)} ${f1(y - u * .35)}v${f1(-u * .3)}H${f1(x0 + W)}v${f1(u * .3)}" fill="none" stroke="${COL.soft}" stroke-width="1.7"/>`, { z:1, o:op }), txS("uct", x0 + W / 2, y - u * 1.15, `${lt} ${un[1]}`, { fs:u * 1.35, fix:true, own:true, o:op })); if(on > .02){ const yb = y + h + u * .35, e = nm > .5 ? nG(3 * k) : `${k}[p]~${l}~[/]`; sp.push(rawS("ucc", `<path d="M${f1(x0)} ${f1(yb)}v${f1(u * .3)}H${f1(x0 + W)}v${f1(-u * .3)}" fill="none" stroke="${COL.soft}" stroke-width="1.7"/>`, { z:1, o:op * on }), txS("ucu", x0 + W / 2, yb + u * 1.7, `${e} ${un[5]}`, { fs:u * 1.35, fix:true, own:true, o:op * on })); } }
  }
  /* four expressions on cards */
  function cdS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, n = B.C.length, cols = b.w > b.h * 1.05 || n > 4 ? 2 : 1, two = b.w > u * 17 ? 2 : cols, rows = Math.ceil(n / two), top = u * lerp(A.L ? 2 : .3, B.L ? 2 : .3, t), g = u * .8, cw = Math.min((b.w - g * (two - 1)) / two, u * 15), ch = Math.min((b.h - top - g * (rows - 1)) / rows, u * 7.5), x0 = b.x + (b.w - cw * two - g * (two - 1)) / 2, y0 = b.y + top + Math.max(0, (b.h - top - ch * rows - g * (rows - 1)) / 2), vo = B.L ? (A.L ? 1 : seg(t, .3, 1)) : A.L ? 1 - t : 0, L = B.L || A.L;
    if(vo > .02) sp.push(txS("cdh", b.x + b.w / 2, y0 - u * .8, `${Object.keys(L).map(k => `[${lcB(k)}]~${k}~[/] = ${vs(L[k], 2)}`).join(", ")}`, { fs:u * 1.25, c:COL.ink, fix:true, own:true, o:op * vo }));
    const wMx = Math.max(...B.C.map(e => axW(e, 1))), fs = Math.min(u * 2.1, (cw - u * 1.4) / wMx, ch * lerp(.36, .32, vo));
    B.C.forEach((e, i) => { const x = x0 + (i % two) * (cw + g), y = y0 + Math.floor(i / two) * (ch + g), wasO = (A.out || []).includes(i), isO = (B.out || []).includes(i), oo = isO ? (wasO ? 1 : t) : wasO ? 1 - t : 0, hi = B.hi === i ? (A.hi === i ? 1 : t) : 0, yc = y + ch * lerp(.5, .44, vo) + fs * .32; sp.push(rawS("cg" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(ch)}" rx="${f1(u * .6)}" fill="${hi > .5 ? "#dcfce7" : "#fff"}" stroke="${hi > .5 ? COL.ans : "#c4b5fd"}" stroke-width="${hi > .5 ? 3 : 2}"/>${oo > .02 ? `<path d="M${f1(x + cw * .12)} ${f1(y + ch * .82)}L${f1(x + cw * .12 + cw * .76 * oo)} ${f1(y + ch * .82 - ch * .64 * oo)}" stroke="${COL.red}" stroke-width="3.4" stroke-linecap="round"/>` : ""}`, { z:1, o:op })); axS(sp, "ce" + i, x + cw / 2, yc, e, fs, { o:op * (1 - .6 * oo), halo:false }); if(vo > .02){ const v = vA(e, L); sp.push(txS("cv" + i, x + cw / 2, y + ch * .86, eqV(v), { fs:Math.min(u * 1.3, ch * .22), c:hi > .5 ? COL.ans : COL.ink, fix:true, own:true, halo:false, z:3, o:op * vo })); } });
  }
  function exS(sp, b, A, B, t, o){ const op = !o || o.o == null ? 1 : o.o, fs = Math.min(G.u * 3, b.w * .85 / axW(B.s, 1)); axS(sp, "bx", b.x + b.w / 2, b.y + b.h * .5 + fs * .3, B.s, fs, { o:op }); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; let z = s && s.st0 ? f0(s.st0) : { m:"ex", s:"n" }; if(z.hand) z = Object.assign({}, z, { hand:0 }); return S.q.k === "clu" || S.q.k === "odd" ? Object.assign({}, z, { cl:null }) : z; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { st:stS, ar:arS, sh:shS, ca:caS, it:itS, un:unS, cd:cdS, ex:exS };
  const same = (A, B) => A.m === B.m && (A.m === "st" ? A.rows.join("|") === B.rows.join("|") : A.m === "it" ? A.G.map(g => g.w + g.k + g.l).join() === B.G.map(g => g.w + g.k + g.l).join() : A.m === "ex" ? A.s === B.s : A.m === "un" ? (A.p < 3) === (B.p < 3) : A.m === "ca" ? A.T.length === B.T.length : A.m === "cd" ? A.C.join() === B.C.join() : A.m !== "ar" || A.S.length === B.S.length);
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function sceneRaw(k){
    G.sl = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, C.scan || C.sl && C.sl.scan ? t : ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }

  /* ---------------- hands: a knob slides along the line ---------------- */
  const canSl = () => { const s = ST[S.step]; return !!(s && atRest() && !(S.run && S.run.rv) && G.sl && (s.hands || isS(S.step, "live"))); };
  const moved = () => { REST.clear(); topSig = ""; };
  function slTo(l, x){
    const Z = G.sl; if(!Z) return; const st = Z.st || .5, v = clamp(Math.round(x / st) * st, Z.lo, Z.hi), s = ST[S.step];
    if(isS(S.step, "live")){ const L = needLive(); liveTo(L, l, v); moved(); return; }
    const f = fdOf(s.id), sum = s.sl && s.sl.sum; if(!f.L) f0(s.st0); if(f.L[l] === v) return; if(S.votes[s.id] != null) f.mv = 1; f.L[l] = v; if(sum != null) Object.keys(f.L).forEach(k => { if(k !== l) f.L[k] = r6(sum - v); }); if(Object.keys(f.L).length === 1 && !f.tr.includes(v)) f.tr.push(v); moved();
  }
  function handDown(p){ if(!canSl()) return false; const h = slAt(p); if(!h) return false; S.lm = null; S.drag = { l:h.l, off:h.off }; if(h.jump) handMove(p); return true; }
  function handMove(p){ if(!S.drag || !G.sl) return; slTo(S.drag.l, G.sl.F.V(p[0] + S.drag.off)); }
  function handUp(){} function handOver(p){ return canSl() && slAt(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };

  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const k = q.k, l = q.L ? LX(q.L) : ""; switch(k){
      case "var": return `${AX(q.e)}. ${sQ(`What is it worth?`)}`; case "one": return `${EQA(q.lf, q.rt)}. ${sQ(`Which numbers can ${l} be?`)}`; case "sam": return `${EQA(`${q.L} + ${q.L}`, String(q.T))} and ${EQA("a + b", String(q.T))}. ${sQ("Which numbers can the letters be?")}`; case "asn": return `${EQA(R.l, R.r)}. ${sQ("Always, sometimes or never true?")}`; case "two": return `${EQA(TWO[q.i].l, TWO[q.i].r)}. ${sQ("Always, sometimes or never true?")}`; case "mk": return `<span class="nw eqn">${axH0(AT(xx(MK[q.i].l, q.L)))} = <span class="gapB"></span></span>. ${sQ("Make it always, never or once true.")}`;
      case "cost": return `${An(q.w)} costs ${l} dollars. You buy ${q.n}. ${sQ(`What does ${AX(q.n + q.L)} stand for?`)}`; case "two2": case "said": { const [w1, n1] = q.A, [w2, n2] = q.B, e = AX(`${n1}${R.L1} + ${n2}${R.L2}`); return k === "said" ? `A student says ${e} means “${many(n1, w1)} and ${many(n2, w2)}”. ${sQ("Is that right?")}` : `You buy ${many(n1, w1)} at ${LX(R.L1)} dollars each, and ${many(n2, w2)} at ${LX(R.L2)} dollars each. ${sQ(`What does ${e} tell you?`)}`; }
      case "cnt": { const B = BOX[q.c]; return `There are ${B[4]} ${B[3]} ${B[5]} each ${B[0]}, and ${l} ${B[1]}. ${sQ(`What does ${AX(B[4] + q.L)} stand for?`)}`; } case "np": return `You buy ${LX("n")} ${THG[q.w][1]} at ${LX(R.L2)} dollars each. ${sQ("What do they cost?")}`; case "unit": { const U = UNIT[q.u]; return `<span class="upR">${q.c} ${U[0]}</span> and ${AX(q.c + U[0])}. ${sQ(`Is the ${U[0]} a unit or a number?`)}`; } case "chg": return `You pay for ${many(q.n, q.w)} with $${q.T}. Each one costs ${l} dollars. ${sQ("What is your change?")}`; case "fit": return `${AX(FIT[q.i].e)}. ${sQ("What could it be about?")}`;
      case "mul": return `${AX(q.sw ? `${q.L} × ${q.c}` : `${q.c} × ${q.L}`)}. ${sQ("How do you write it the short way?")}`; case "un": return `${AX(`3${q.L}`)}, ${AX(`2${q.L}`)}, … ${sQ("What comes next?")}`; case "sq": return `${AX(`${q.L} × ${q.L}`)}. ${sQ("How do you write it the short way?")}`; case "div": return `${AX(`${q.L} ÷ ${q.d}`)}. ${sQ("How do you write it the short way?")}`; case "lng": return `${AX(LNG[q.i].F)}. ${sQ("How do you write it the short way?")}`; case "odd": return `Four expressions. ${sQ("Which one isn’t the same as the others?")}`; case "bk": return `${AX(BK[q.i].S)}. ${sQ("Which signs have been left out?")}`;
      case "cut": return `${AX(q.f ? `${q.b} + ${q.a}${q.L}` : `${q.a}${q.L} + ${q.b}`)}. ${sQ("What are its parts called?")}`; case "sgn": return `${AX(joinT(q.T))}. ${sQ("Which sign goes with which term?")}`; case "hid": return `${AX(joinT(q.T))}. ${sQ("What are the coefficients?")}`; case "clu": return `Three clues, and four expressions. ${sQ("Which one is it?")}`;
      case "own1": return `${EQA(q.l1, q.r1)}. ${sQ("Always, sometimes or never true?")}`; case "own3": return `${AX(q.F)}. ${sQ("How do you write it the short way?")}`; case "own4": return `${AX(joinT(q.T))}. ${sQ("What are its parts called?")}`;
    } return "";
  }
  const CT = { var:["A letter for a number", "Put numbers in, and see what happens."], one:["Which numbers work?", "Slide the letter until it is true."], sam:["The same letter, or two letters?", "Can they be different numbers?"], asn:["Always, sometimes or never?", "Try a number. Then find the reason."], two:["Two letters", "Try a pair of numbers. Then find the reason."], mk:["Finish the equation", "Choose what goes on the other side."],
    cost:["What does the letter stand for?", "A thing, or a number?"], two2:["Two prices", "What does each letter stand for?"], cnt:["How many boxes?", "What does the letter stand for?"], np:["Two letters", "One is how many. One is a price."], unit:["Two ways to use one letter", "Look at how each one is printed."], chg:["Change from a note", "What can the letter be in this story?"], said:["A student’s reading", "Put some prices in, and see."], fit:["Make up a story", "What could each part stand for?"],
    mul:["Shorter, please", "What does it mean? Then how is it written?"], un:["One row at a time", "What is left each time?"], sq:["A letter times itself", "Think about the rows."], div:["Shorter, please", "What does it mean? Then how is it written?"], lng:["Shorter, please", "Say what happens first."], odd:["Three the same, one different", "Try a number in all four."], bk:["Work backwards", "Say it in full."],
    cut:["The parts of an expression", "How many parts does it have?"], sgn:["Look at the signs", "Cut it into parts first."], hid:["Look at what isn’t written", "How many groups of each letter?"], clu:["Follow the clues", "Rule them out one at a time."], own1:["Always, sometimes or never?", "Try some numbers."], own3:["Shorter, please", "What is multiplied, and what is divided?"], own4:["The parts of an expression", "How many parts does it have?"] };
  const FIGK = new Set(["var", "one", "asn", "two", "sam", "mk", "cost", "two2", "cnt", "np", "unit", "chg", "said", "odd", "clu"]);
  function cardParts(){
    const q = S.q, R = S.R, T = q.k === "cnt" ? [`How many ${BOX[q.c][1]}?`, CT.cnt[1]] : CT[q.k], h = qLine(q, R), m = h.match(/^(.*?)(\.?) (<b class="stQ">.*<\/b>)$/), big = m && /^<span class="nw eqn">/.test(m[1]) && m[1].replace(/<[^>]+>/g, "").length < 26; return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigE">${m[1]}</div><div class="prb">${m[3]}</div>` : `<div class="prb">${h}</div>`, fig:FIGK.has(q.k) ? cardFig(440, q.k === "odd" || q.k === "clu" ? 200 : 165, 10.5) : "", note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  const cN = (c, l) => c === 0 ? "" : c === 1 ? l : c === -1 ? `−${l}` : `${c < 0 ? "−" : ""}${Math.abs(c)}${l}`, exCK = (c, k, l) => c === 0 ? String(k) : k ? `${cN(c, l)} + ${k}` : cN(c, l), PR3 = [["apple", "banana"], ["pie", "juice"], ["muffin", "ticket"]];
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab; if(t === 1){ const l = q.L || "n", lin = e => { const b0 = vA(e, { [l]:0 }), b1 = vA(e, { [l]:1 }); return [r6(b1 - b0), b0]; }, ok = z => z && isInt(z[0]) && isInt(z[1]) && z[0] >= 0 && z[0] <= 4 && z[1] >= 0 && z[1] <= 12; let A = null, B = null; if(q.k === "one"){ A = lin(q.lf); B = lin(q.rt); } else if(q.k === "asn"){ A = lin(R.l); B = lin(R.r); } else if(q.k === "own1"){ A = lin(q.l1); B = lin(q.r1); } if(!ok(A) || !ok(B)){ A = [2, 0]; B = [1, 3]; } return { l, c:[A[0], B[0]], k:[A[1], B[1]], n:1, tr:[1], ch:null }; }
    if(t === 2){ const i = Math.max(0, PR3.findIndex(p => p.includes(q.w || q.A && q.A[0]))); return { p:i, n:[3, 2], v:[2, 1], sh:0, ch:null }; }
    if(t === 3) return { c:q.k === "mul" ? q.c : 3, p:q.k === "sq" ? 2 : 1, d:q.k === "div" ? q.d : 1, f:1, n:3, ch:null };
    return { a:5, b:2, k:-3, o:0, h:"t", v:0, x:2, y:4, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const sd = (L, i) => exCK(L.c[i], L.k[i], L.l), gOf = L => { const r = [sd(L, 0), sd(L, 1)], g = rgA(r, L.l, { max:24, hi:8 }); return Object.assign(g, { r }); };
  /* the letters of each pair on tab 2 */
  const pL = L => PR3[L.p].map(w => THG[w][2]), e2 = L => { const [a, b] = pL(L), P = []; if(L.n[0]) P.push(cN(L.n[0], a)); if(L.n[1]) P.push(cN(L.n[1], b)); return P.join(" + ") || "0"; }, L2v = L => { const [a, b] = pL(L); return { [a]:L.v[0], [b]:L.v[1] }; };
  const e3 = (L, f) => { const l = "n", ns = Array(L.p).fill(l); return f ? `${L.c} × ${ns.join(" × ")}${L.d > 1 ? ` ÷ ${L.d}` : ""}` : (z => L.d > 1 ? `{${z}}/{${L.d}}` : z)(`${L.c === 1 ? "" : L.c}n${L.p > 1 ? "^" + L.p : ""}`); };
  const t3 = L => { const ids = ["a", "b", "e"].slice(0, L.p); if(L.f) return `${L.c}:c ${ids.map((i, j) => `×:o${j} n:${i}`).join(" ")}${L.d > 1 ? ` ÷:bar ${L.d}:d` : ""}`; const top = `${L.c === 1 ? "" : L.c + ":c "}n:a${L.p > 1 ? ` ^${L.p}:b` : ""}`; return L.d > 1 ? `[${top}|${L.d}:d]:bar` : top; };
  const T4 = L => { const M = [[cN(L.a, "x"), 0], [L.k ? (L.k < 0 ? "−" : "") + Math.abs(L.k) : "", 1], [cN(L.b, "y"), 2]].filter(z => z[0]), O2 = [[0, 1, 2], [2, 0, 1], [1, 2, 0]][L.o].map(i => M.find(z => z[1] === i)).filter(Boolean); return O2.map((z, i) => [i && z[0][0] !== "−" ? "+" + z[0] : z[0], z[1]]); };
  function lets2(){ LET2.clear(); const t = S.set.tab, q = S.q; if(isS(S.step, "live")){ if(t === 2) LET2.add(pL(needLive())[1]); if(t === 4) LET2.add("y"); } else if(S.R && S.R.L2) LET2.add(S.R.L2); }
  function liveSt(L){
    const t = S.set.tab; LET2.clear(); if(t === 2) LET2.add(pL(L)[1]); if(t === 4) LET2.add("y");
    if(t === 1){ const g = gOf(L); return { m:"st", L:{ [L.l]:clamp(L.n, g.lo, g.hi) }, rows:g.r, lo:g.lo, hi:g.hi, M:g.M, tr:L.tr.filter(v => v >= g.lo && v <= g.hi), hand:1 }; }
    if(t === 2){ const P = pL(L), w = PR3[L.p], GG = [0, 1].filter(i => L.n[i]).map(i => ({ w:w[i], k:L.n[i], l:P[i] })); return IT(GG, L2v(L), { st:1, live:1, sh:L.sh, tot:e2(L), hand:1, sl:{ lo:0, hi:8 } }); }
    if(t === 3){ const A = { n:L.n }, one = L.p === 1 && (L.d === 1 || L.c === 1), ar = one ? AR1([Object.assign({ r:L.c === 1 || L.d === 1 ? L.c : 1, c:"n" }, L.d > 1 ? { cut:L.d, on:1 } : {})], A, { W:6, num:1 }) : L.p === 2 && L.c < 4 && L.d === 1 ? AR1([{ r:"n", c:"n", cp:L.c }], A, { W:6, H:6, num:1 }) : L.p === 1 ? AR1([{ r:1, c:`${L.c}n`, cut:L.d, on:1 }], A, { num:0 }) : null; return SH(t3(L), Object.assign({ sb:e3(L, 1), sL:A }, ar ? { ar } : {})); }
    const T = T4(L); if(!T.length) return { m:"ex", s:"0" }; return CA(T.map(z => z[0]), Object.assign({ cut:1, id:T.map(z => z[1]), hi:L.h, nm:L.h === "t" ? {} : Object.fromEntries(T.map(([s, i], j) => [i, tmA(s).k ? (L.h === "k" ? "constant" : "") : L.h === "c" ? "coefficient " + vs(coefA(s)) : ""]).filter(z => z[1])) }, L.v ? { L:{ x:L.x, y:L.y } } : {}));
  }
  const L4 = L => ({ x:L.x, y:L.y });
  function liveStory(){ const L = needLive(), t = S.set.tab; lets2(); return t === 1 ? `${EQA(sd(L, 0), sd(L, 1))}. ${sQ(`Which numbers make it true?`)}` : t === 2 ? `${AX(e2(L))}. ${sQ("What does it tell you?")}` : t === 3 ? `${AX(e3(L, 1))}. ${sQ("What is the short way to write it?")}` : `${AX(joinT(T4(L).map(z => z[0])) || "0")}. ${sQ("Terms, coefficients, constant?")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  /* true once, but where the knob can’t go: say so, or a class would think it is never true */
  function offLine(L, g, l){ const d = L.c[0] - L.c[1]; if(!d) return ""; const m = r6((L.k[1] - L.k[0]) / d), on = m >= g.lo && m <= g.hi; if(on && isInt(r6(m * 2))) return ""; const a = Math.abs(L.k[1] - L.k[0]), q = Math.abs(d), v = isInt(r6(m * 100)) ? vs(m, 2) : `${m < 0 ? "\u2212" : ""}${AX(`${a}/${q}`)}`; return vsay(`True once, when ${l} is ${v}: ${on ? "between two stops" : "off this line"}`, "ask"); }
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch; lets2(); const done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const g = gOf(L), n = clamp(L.n, g.lo, g.hi), l = LX(L.l), A = { [L.l]:n }, ok = near(vA(g.r[0], A), vA(g.r[1], A)); h = `<div class="twoS">${[0, 1].map(i => `<div><div class="sdH">${i ? "Right side" : "Left side"}: ${AX(g.r[i])}</div>${stepr("c" + i, `Groups of ${l}`, L.c[i], L.c[i] <= 0, L.c[i] >= 4)}${stepr("k" + i, "Plus", L.k[i], L.k[i] <= 0, L.k[i] >= 12)}</div>`).join("")}</div>${stepr("n", `${l} is`, vs(n), n <= g.lo, n >= g.hi)}${!ok && L.tr.length > 2 && offLine(L, g, l) || vsay(`${EQA(g.r[0], g.r[1], A)}${ok ? " ✓" : " ✗"}`, ok ? "good" : "ask")}`; }
    else if(t === 2){ const w = PR3[L.p], P = pL(L), A = L2v(L), e = e2(L); h = `${seg2("p", PR3.map((z, i) => [i, z.map(y => up1(THG[y][1])).join(", ")]), L.p, "sgB sm3")}<div class="twoS">${[0, 1].map(i => `<div>${stepr("n" + i, up1(THG[w[i]][1]), L.n[i], L.n[i] <= 0, L.n[i] >= 5)}${stepr("v" + i, `Price ${LX(P[i])}`, usd(L.v[i]), L.v[i] <= 0, L.v[i] >= 8)}</div>`).join("")}</div>${seg2("sh", [[0, "Letters"], [1, "Numbers"]], L.sh)}${vsay(`${wkA(e, A)}: they cost ${usd(vA(e, A))}`, "ask")}`; }
    else if(t === 3){ const l = LX("n"), A = { n:L.n }, e = e3(L, 0); h = `${seg2("f", [[1, "In full"], [0, "Short"]], L.f)}${stepr("c", "Number", L.c, L.c <= 1, L.c >= 9)}${stepr("p", `${l}’s in it`, L.p, L.p <= 1, L.p >= 3)}${stepr("d", "Divide by", L.d, L.d <= 1, L.d >= 6)}${stepr("n", `${l} is`, L.n, L.n <= 0, L.n >= 6)}${vsay(EQA(e3(L, 1), e), "ask")}${vsay(wkA(e3(L, 1), A), "good")}`; }
    else { const T = T4(L).map(z => z[0]), A = L4(L), e = joinT(T) || "0"; h = `${seg2("h", [["t", "Terms"], ["c", "Coefficients"], ["k", "Constant"]], L.h, "sgB sm3")}${stepr("a", `Groups of ${LX("x")}`, vs(L.a), L.a <= -6, L.a >= 6)}${stepr("b", `Groups of ${LX("y")}`, vs(L.b), L.b <= -6, L.b >= 6)}${stepr("k", "Constant", vs(L.k), L.k <= -9, L.k >= 9)}<div class="sgB sm3">${chip("o", 1, "Move a term")}${chip("v", 1, "Put numbers in", L.v ? " on" : "")}</div>${L.v ? `<div class="rnd">${stepr("x", LX("x"), vs(L.x), L.x <= -5, L.x >= 9)}${stepr("y", LX("y"), vs(L.y), L.y <= -5, L.y >= 9)}</div>` : ""}${vsay(L.v ? wkA(e, A) : `${T.length === 1 ? "1 term" : `${T.length} terms`}`, "ask")}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const lin1 = L => { const [a, b] = L.c, [k, m] = L.k; return a === b ? k === m ? "A" : "N" : r6((m - k) / (a - b)); }, only1 = (L, v) => lin1(L) === v && L.n === v;
  const CH = {
    1:[() => { const v = rnd(2, 6); return { h:`Make an equation that is true <b>only</b> when the letter is <b>${v}</b>. Slide the letter there.`, chk:L => only1(L, v) }; }, () => ({ h:"Make one that is <b>never</b> true, with a letter on both sides.", chk:L => lin1(L) === "N" && L.c[0] > 0 }), () => ({ h:"Make one that is true only when the letter is <b>2.5</b>.", chk:L => only1(L, 2.5) }), () => { const d = rnd(2, 6); return { h:`Make the left side <b>always ${d} more</b> than the right, with a letter on both sides.`, chk:L => lin1(L) === "N" && L.c[0] > 0 && L.k[0] - L.k[1] === d }; }, () => ({ h:"Make one that is true only when the letter is <b>0</b>.", chk:L => only1(L, 0) }), () => { const c = rnd(2, 4); return { h:`Start with <b>${c}</b> groups of the letter on the left, and make it <b>always</b> true.`, chk:L => L.c[0] === c && lin1(L) === "A" }; }],
    2:[() => { const T = pick([20, 24, 30]); return { h:`Make the cost exactly <b>${usd(T)}</b>, with some of each.`, chk:L => L.n[0] > 0 && L.n[1] > 0 && near(vA(e2(L), L2v(L)), T) }; }, () => ({ h:"Give both things the <b>same price</b>, which isn’t $0.", chk:L => L.n[0] > 0 && L.n[1] > 0 && L.v[0] === L.v[1] && L.v[0] > 0 }), () => ({ h:"Make the number of dollars <b>the same</b> as the number of things.", chk:L => L.n[0] + L.n[1] > 0 && near(vA(e2(L), L2v(L)), L.n[0] + L.n[1]) }), () => ({ h:"Make an expression where one letter has <b>no number in front</b>.", chk:L => L.n[0] === 1 || L.n[1] === 1 }), () => ({ h:"Buy <b>5</b> of one thing and <b>2</b> of the other, and pay less than <b>$10</b>, with nothing free.", chk:L => L.n[0] + L.n[1] === 7 && L.n[0] * L.n[1] === 10 && vA(e2(L), L2v(L)) < 10 && L.v[0] > 0 && L.v[1] > 0 }), () => { const v = pick([2.5, 3.5]); return { h:`Set one price to <b>${usd(v)}</b>, and make the cost a <b>whole number</b> of dollars.`, chk:L => [0, 1].some(i => L.v[i] === v && L.n[i] > 0) && isInt(vA(e2(L), L2v(L))) }; }],
    3:[() => { const v = pick([18, 12, 24]); return { h:`Make something that is worth <b>${v}</b> when the letter is <b>2</b>.`, chk:L => L.n === 2 && near(vA(e3(L, 1), { n:2 }), v) }; }, () => ({ h:"Make a short form with <b>no number in front</b> and a <b>power</b>.", chk:L => !L.f && L.c === 1 && L.p > 1 }), () => ({ h:"Make <b>half</b> of the letter, the short way.", chk:L => !L.f && L.c === 1 && L.p === 1 && L.d === 2 }), () => ({ h:"Find a letter value that makes <b>two n’s multiplied</b> worth the same as <b>2 groups of n</b>, but not 0.", chk:L => L.p === 2 && L.c === 1 && L.d === 1 && L.n === 2 }), () => ({ h:"Make something with a <b>4</b> underneath that is worth a <b>whole number</b>, but not 0.", chk:L => L.d === 4 && isInt(vA(e3(L, 1), { n:L.n })) && L.n > 0 }), () => ({ h:"Make something worth <b>more than 500</b>.", chk:L => vA(e3(L, 1), { n:L.n }) > 500 })],
    4:[() => { const k = -rnd(2, 8), a = rnd(2, 6); return { h:`Make the constant <b>${vs(k)}</b> and the coefficient of ${LX("x")} <b>${a}</b>.`, chk:L => L.k === k && L.a === a }; }, () => ({ h:`Make a term with a coefficient of <b>−1</b>.`, chk:L => L.a === -1 || L.b === -1 }), () => ({ h:"Make an expression with <b>two terms</b> and <b>no constant</b>.", chk:L => L.k === 0 && L.a !== 0 && L.b !== 0 }), () => ({ h:"Make an expression that starts with its <b>constant</b>.", chk:L => { const T = T4(L); return T.length > 1 && T[0][1] === 1; } }), () => ({ h:"Put numbers in, and make it come to exactly <b>0</b>, with <b>three terms</b>.", chk:L => { const T = T4(L); return L.v && T.length === 3 && near(vA(joinT(T.map(z => z[0])), L4(L)), 0); } }), () => ({ h:"Make <b>both</b> coefficients negative, and the constant positive.", chk:L => L.a < 0 && L.b < 0 && L.k > 0 })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function liveTo(L, l, v){ const t = S.set.tab; if(t === 1){ if(L.n === v) return; L.n = v; if(!L.tr.includes(v)) L.tr.push(v); } else if(t === 2){ const i = pL(L).indexOf(l); if(i >= 0) L.v[i] = v; } }

  function onAct(act, v){
    if(act === "kn"){ if(!canSl()) return; const [l, d] = v.split(","), Z = G.sl, now = isS(S.step, "live") ? null : fdOf(ST[S.step].id).L[l]; if(now != null) slTo(l, now + +d * Math.max(.5, Z.st || .5)); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 450;
    const i = +act.slice(1);
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "n"){ const g = gOf(L); liveTo(L, L.l, clamp(r6(L.n + .5 * +v), g.lo, g.hi)); ms = 250; } else if(/^c\d$/.test(act)){ L.c[i] = clamp(L.c[i] + +v, 0, 4); } else if(/^k\d$/.test(act)) L.k[i] = clamp(L.k[i] + +v, 0, 12); if(/^[ck]\d$/.test(act)){ const g = gOf(L); L.n = clamp(L.n, g.lo, g.hi); L.tr = [L.n]; } }
    else if(t === 2){ if(act === "p") L.p = +v; else if(act === "sh") L.sh = +v; else if(/^n\d$/.test(act)) L.n[i] = clamp(L.n[i] + +v, 0, 5); else if(/^v\d$/.test(act)){ L.v[i] = clamp(L.v[i] + .5 * +v, 0, 8); ms = 260; } if(!L.n[0] && !L.n[1]) L.n[1 - (i || 0)] = 1; }
    else if(t === 3){ if(act === "f"){ L.f = +v; ms = 1300; } else if(act === "c") L.c = clamp(L.c + +v, 1, 9); else if(act === "p") L.p = clamp(L.p + +v, 1, 3); else if(act === "d") L.d = clamp(L.d + +v, 1, 6); else if(act === "n") L.n = clamp(L.n + +v, 0, 6); }
    else { if(act === "h") L.h = v; else if(act === "a") L.a = clamp(L.a + +v, -6, 6); else if(act === "b") L.b = clamp(L.b + +v, -6, 6); else if(act === "k") L.k = clamp(L.k + +v, -9, 9); else if(act === "o"){ L.o = (L.o + 1) % 3; ms = 1000; } else if(act === "v") L.v = L.v ? 0 : 1; else if(act === "x") L.x = clamp(L.x + +v, -5, 9); else if(act === "y") L.y = clamp(L.y + +v, -5, 9); }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0)); if(s.onV){ if(!first && v === "a") st = s.stV(w == null ? "b" : w); s.onV(v); }
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); }
  /* the place of a knob, between the − and + under a question */
  function dynText(k){ if(!/^kn/.test(k)) return null; const s = ST[S.step], f = s && s.hands ? fdOf(s.id) : null; if(!f || !f.L){ return ""; } const l = k.slice(2); return `${LX(l)} = ${vs(f.L[l], 2)}`; }

  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get ALPH(){ return ALPH; },
      get AR1(){ return AR1; },
      get ASN(){ return ASN; },
      get AT(){ return AT; },
      get ATC(){ return ATC; },
      get AX(){ return AX; },
      get AXc(){ return AXc; },
      get An(){ return An; },
      get BK(){ return BK; },
      get BOX(){ return BOX; },
      get CA(){ return CA; },
      get CC(){ return CC; },
      get CDS(){ return CDS; },
      get CH(){ return CH; },
      get CLU(){ return CLU; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get D$(){ return D$; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get EQ(){ return EQ; },
      get EQA(){ return EQA; },
      get F1(){ return F1; },
      get FIGK(){ return FIGK; },
      get FIRST(){ return FIRST; },
      get FIT(){ return FIT; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HALF(){ return HALF; },
      get HC(){ return HC; },
      get HID(){ return HID; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get HW(){ return HW; },
      get IC(){ return IC; },
      get IDX(){ return IDX; },
      get IT(){ return IT; },
      get L2v(){ return L2v; },
      get L4(){ return L4; },
      get LASTR(){ return LASTR; },
      get LET2(){ return LET2; },
      get LETS(){ return LETS; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LNG(){ return LNG; },
      get LTC(){ return LTC; },
      get LV(){ return LV; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MK(){ return MK; },
      get MN(){ return MN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ODD(){ return ODD; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PAIR2(){ return PAIR2; },
      get PCN(){ return PCN; },
      get PN(){ return PN; },
      get PR3(){ return PR3; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get RAD(){ return RAD; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get RV(){ return RV; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SGN(){ return SGN; },
      get SH(){ return SH; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get T4(){ return T4; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get THG(){ return THG; },
      get TK(){ return TK; },
      get TKc(){ return TKc; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get UNIT(){ return UNIT; },
      get VD(){ return VD; },
      get VF(){ return VF; },
      get VO(){ return VO; },
      get WL(){ return WL; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get abV(){ return abV; },
      get absR(){ return absR; },
      get alph(){ return alph; },
      get an(){ return an; },
      get an2(){ return an2; },
      get arS(){ return arS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axB(){ return axB; },
      get axB0(){ return axB0; },
      get axH0(){ return axH0; },
      get axPw(){ return axPw; },
      get axR(){ return axR; },
      get axS(){ return axS; },
      get axT(){ return axT; },
      get axT0(){ return axT0; },
      get axW(){ return axW; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get both(){ return both; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get byL(){ return byL; },
      get cN(){ return cN; },
      get caLay(){ return caLay; },
      get caS(){ return caS; },
      get callQ(){ return callQ; },
      get calledBack(){ return calledBack; },
      get canSl(){ return canSl; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get capS(){ return capS; },
      get cardFig(){ return cardFig; },
      get cardParts(){ return cardParts; },
      get cardSt(){ return cardSt; },
      get cardWrap(){ return cardWrap; },
      get cdS(){ return cdS; },
      get chalB(){ return chalB; },
      get chip(){ return chip; },
      get chips(){ return chips; },
      get chipsOf(){ return chipsOf; },
      get chkA(){ return chkA; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get coefA(){ return coefA; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get depthA(){ return depthA; },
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
      get e2(){ return e2; },
      get e3(){ return e3; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endsF(){ return endsF; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqV(){ return eqV; },
      get esc(){ return esc; },
      get exCK(){ return exCK; },
      get exS(){ return exS; },
      get exV(){ return exV; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get gBtn(){ return gBtn; },
      get gOf(){ return gOf; },
      get gcd(){ return gcd; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get idAt(){ return idAt; },
      get inp(){ return inp; },
      get isBin(){ return isBin; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isNumA(){ return isNumA; },
      get isOp(){ return isOp; },
      get isS(){ return isS; },
      get isV(){ return isV; },
      get itLay(){ return itLay; },
      get itS(){ return itS; },
      get joinT(){ return joinT; },
      get kNum(){ return kNum; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layT(){ return layT; },
      get layoutBoard(){ return layoutBoard; },
      get lc(){ return lc; },
      get lcB(){ return lcB; },
      get lcm(){ return lcm; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letA(){ return letA; },
      get letP(){ return letP; },
      get lets2(){ return lets2; },
      get lin1(){ return lin1; },
      get linS(){ return linS; },
      get lineS(){ return lineS; },
      get listA2(){ return listA2; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get liveTo(){ return liveTo; },
      get lnS(){ return lnS; },
      get lotsA(){ return lotsA; },
      get ltc(){ return ltc; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get many(){ return many; },
      get met(){ return met; },
      get minusE(){ return minusE; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixL(){ return mixL; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get mny(){ return mny; },
      get money(){ return money; },
      get moved(){ return moved; },
      get mt(){ return mt; },
      get mxH(){ return mxH; },
      get nG(){ return nG; },
      get nOf(){ return nOf; },
      get near(){ return near; },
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
      get nth(){ return nth; },
      get numV(){ return numV; },
      get nwS(){ return nwS; },
      get offLine(){ return offLine; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get only1(){ return only1; },
      get optsL(){ return optsL; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get pL(){ return pL; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get pcsA(){ return pcsA; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pkL(){ return pkL; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get putA(){ return putA; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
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
      get rgA(){ return rgA; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rodS(){ return rodS; },
      get roomK(){ return roomK; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sQ(){ return sQ; },
      get same(){ return same; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get sd(){ return sd; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setTab(){ return setTab; },
      get shS(){ return shS; },
      get showStory(){ return showStory; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get slAt(){ return slAt; },
      get slTo(){ return slTo; },
      get slideD(){ return slideD; },
      get spW(){ return spW; },
      get stO(){ return stO; },
      get stS(){ return stS; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsAsn(){ return stepsAsn; },
      get stepsBk(){ return stepsBk; },
      get stepsChg(){ return stepsChg; },
      get stepsClu(){ return stepsClu; },
      get stepsCnt(){ return stepsCnt; },
      get stepsCost(){ return stepsCost; },
      get stepsCut(){ return stepsCut; },
      get stepsDiv(){ return stepsDiv; },
      get stepsFit(){ return stepsFit; },
      get stepsFor(){ return stepsFor; },
      get stepsHid(){ return stepsHid; },
      get stepsLng(){ return stepsLng; },
      get stepsMk(){ return stepsMk; },
      get stepsMul(){ return stepsMul; },
      get stepsNp(){ return stepsNp; },
      get stepsOdd(){ return stepsOdd; },
      get stepsOne(){ return stepsOne; },
      get stepsOwn1(){ return stepsOwn1; },
      get stepsOwn3(){ return stepsOwn3; },
      get stepsOwn4(){ return stepsOwn4; },
      get stepsSaid(){ return stepsSaid; },
      get stepsSam(){ return stepsSam; },
      get stepsSgn(){ return stepsSgn; },
      get stepsSq(){ return stepsSq; },
      get stepsTwo(){ return stepsTwo; },
      get stepsTwo2(){ return stepsTwo2; },
      get stepsUn(){ return stepsUn; },
      get stepsUnit(){ return stepsUnit; },
      get stepsVar(){ return stepsVar; },
      get stopLive(){ return stopLive; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get t3(){ return t3; },
      get tabX(){ return tabX; },
      get tidyA(){ return tidyA; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tkM(){ return tkM; },
      get tkW(){ return tkW; },
      get tmA(){ return tmA; },
      get tmS(){ return tmS; },
      get tog(){ return tog; },
      get tokS(){ return tokS; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unS(){ return unS; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get usd(){ return usd; },
      get vA(){ return vA; },
      get verdQ(){ return verdQ; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wd(){ return wd; },
      get wh2(){ return wh2; },
      get when(){ return when; },
      get wholeS(){ return wholeS; },
      get wkA(){ return wkA; },
      get xx(){ return xx; }
  };
})(HOOK);
ENG.hw = (function(HOOK){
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
     HOW WOULD YOU SAY IT?: settings
     ===================================================================== */
  const STORE = "mmt.howSayIt.v1";
  const TABS = [1, 2, 3, 4];
  const TAG = { 1:"Build what you hear", 2:"Which comes first?", 3:"Say it back", 4:"Make a pattern" };
  const SET0 = { tab:1, lev:"mix", what:true, stu:false, tem:false };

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


  /* ================= relate/letters.js: a letter stands for a number (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After stage.js, bits.js, steps.js and parts.js. An expression is a string, as a class writes it: "3n + 2", "2n^2", "n/4", "{n + 3}/{2}", "4(n + 1)", "3 × n".
     Unlike equ.js it knows powers, two letters side by side (ab) and an expression written in full (3 × a × b).
       writing    AX(s) for the page, AX(s, { L:{ n:5 } }) with numbers put in: 3 × 5 + 2 · axT(s) plain words · axB(s) for a board label, axS(sp, key, x, y, s, fs, o) on the board (with fractions), axW its width
                  the first letter of a question is purple; the letters in LET2 are teal
       values     vA(s, { n:5 }) what it is worth · letA(s) its letters · chkA(s) null, or what is wrong with something typed
       pictures   a state is a plain object, drawn on its way from A to B:
         stS   strips on a number line, to scale: { m:"st", L:{ n:5 }, lo, hi, M, rows:["n + 3", "8"], tr:[tried numbers], cmp, vals, scan:[from, to] }. A knob with the letter in it slides along the line; ✓ and ✗ stay under every number tried
         arS   rows of a letter: { m:"ar", S:[{ r:3, c:"n", cp:1, cut:0, t:"3n" }], L, W, H }: 3 rows of n, n rows of n, a bar of n cut into 4, with a line to slide n along when sl:{ lo, hi } is there
         shS   an expression that is written shorter: { m:"sh", T:"3:c ×:o n:a", ar }. Each sign has a name after the colon, so it knows where to go: "3:c n:a". A power is ^2:b, a fraction [n:a|4:d]:bar
         caS   the terms of an expression on cards: { m:"ca", T:["5x", "−3", "+2y"], cut, hi:"t" | "c" | "k", L }
       hands      G.sl = the line and its knobs, set by the picture that has one · slAt(p) the letter and its place under a finger */
  const LET2 = new Set(), ATC = new Map(), HALF = { "½":.5, "¼":.25, "¾":.75, "⅓":1 / 3, "⅕":.2 };
  function AT(src){
    if(Array.isArray(src)) return src; let r = ATC.get(src); if(r) return r;
    const s = String(src).replace(/[\u2013\u2014-]/g, "\u2212").replace(/\*/g, "×"); let i = 0;
    const one = () => { const c = s[i]; if(HALF[c]){ i++; return { k:"n", s:c }; } if(/[\d.]/.test(c)){ const m = /^\d*\.?\d+/.exec(s.slice(i)); i += m ? m[0].length : 1; return { k:"n", s:m ? m[0] : "0" }; } if(/[a-zA-Z]/.test(c)){ i++; return { k:"x", s:c }; } if(c === "^"){ i += 2; return { k:"^", s:s[i - 1] }; } return null; };
    const den = () => { if(s[i] === "{"){ i++; const b = seq("}"); i++; return b; } const b = []; while(i < s.length && /[\d.a-zA-Z^]/.test(s[i])) b.push(one()); return b; };
    function seq(stop){ const O = []; while(i < s.length && s[i] !== stop){ const c = s[i]; if(c === " "){ i++; continue; } const t = one(); if(t){ O.push(t); continue; } i++;
      if(c === "{"){ const a = seq("}"); i++; if(s[i] === "/"){ i++; O.push({ k:"f", a, b:den() }); } else O.push(...a); }
      else if(c === "/"){ const a = []; while(O.length && /[nx^]/.test(O[O.length - 1].k)) a.unshift(O.pop()); O.push({ k:"f", a, b:den() }); }
      else if(c === "(" || c === ")") O.push({ k:c }); else if(c === "?") O.push({ k:"?" }); else O.push({ k:"o", s:c }); } return O; }
    r = seq(""); ATC.set(src, r); return r;
  }
  const isBin = (T, i) => { const p = T[i - 1]; return !!p && p.k !== "o" && p.k !== "("; }, endsF = z => z && /[nxvf^)]/.test(z.k), startsF = z => z && /[xvf(]/.test(z.k);
  /* numbers in place of the letters: the × that wasn’t written comes back */
  function putA(src, L){
    const T = AT(src).map(z => z.k === "x" && L[z.s] != null ? { k:"v", s:vs(L[z.s], 4), n:L[z.s], of:z.s } : z.k === "f" ? { k:"f", a:putA(z.a, L), b:putA(z.b, L) } : z), O = [];
    /* what is written side by side after a ÷ is one number: 6x ÷ 2x is 6 × 5 ÷ (2 × 5) */
    const op1 = {}, cl1 = {}; T.forEach((z, i) => { if(z.k !== "o" || z.s !== "÷") return; let j = i + 1, d = 0, n = 0; for(; j < T.length; j++){ const y = T[j]; if(y.k === ")" && !d || y.k === "o" && !d) break; if(!d && y.k !== "^" && y.k !== ")") n++; if(y.k === "(") d++; if(y.k === ")") d--; } if(n > 1){ op1[i + 1] = 1; cl1[j - 1] = 1; } });
    T.forEach((z, i) => { const p = T[i - 1]; if(op1[i]) O.push({ k:"(" }); if(p && endsF(p) && (startsF(z) || z.k === "n" && p.k !== "n")) O.push({ k:"o", s:"×" }); O.push(z.k === "v" && z.n < 0 && (i || T[1] && T[1].k === "^") ? { k:"v", s:`(${z.s})`, of:z.of } : z); if(cl1[i]) O.push({ k:")" }); }); return O;
  }
  const lc = l => LET2.has(l) ? "yL" : "xL", lcB = l => LET2.has(l) ? "t" : "p";
  const axH0 = T => T.map((z, i) => z.k === "x" ? `<i class="lv ${lc(z.s)}">${z.s}</i>` : z.k === "v" ? `<b class="xV ${lc(z.of)}">${z.s}</b>` : z.k === "^" ? `<sup>\u200b${z.s}</sup>` : z.k === "f" ? FR((z.a.length > 1 ? "\u200b" : "") + axH0(z.a), (z.b.length > 1 ? "\u200b" : "") + axH0(z.b)) : z.k === "?" ? `<span class="gapB"></span>` : z.k === "o" ? isBin(T, i) ? ` ${esc(z.s)} ` : esc(z.s) : z.k === "n" ? z.s : z.k).join("");
  const AXc = new Map(), AX = (s, o) => { if(o && o.L) return `<span class="nw eqn">${axH0(putA(s, o.L))}</span>`; const k = s + "|" + [...LET2].join(""); let h = AXc.get(k); if(!h){ h = `<span class="nw eqn">${axH0(AT(s))}</span>`; AXc.set(k, h); } return h; };
  const axT0 = T => T.map((z, i) => z.k === "^" ? { 2:"²", 3:"³" }[z.s] || "^" + z.s : z.k === "f" ? `${z.a.length > 1 && z.a.some(y => y.k === "o") ? `(${axT0(z.a)})` : axT0(z.a)}/${axT0(z.b)}` : z.k === "?" ? "☐" : z.k === "o" ? isBin(T, i) ? ` ${z.s} ` : z.s : z.s || z.k).join(""), axT = s => axT0(AT(s));
  /* what it is worth */
  function vA(src, L){
    const T = AT(src); let i = 0; L = L || {};
    const atom = () => { const z = T[i++]; if(!z) return NaN; if(z.k === "n") return HALF[z.s] || +z.s; if(z.k === "x") return L[z.s] == null ? NaN : L[z.s]; if(z.k === "f") return vA(z.a, L) / vA(z.b, L); if(z.k === "("){ const v = sum(); i++; return v; } return NaN; };
    const pow = () => { let v = atom(); while(T[i] && T[i].k === "^") v = Math.pow(v, +T[i++].s); return v; };
    const prod = () => { let v = pow(); for(;;){ const z = T[i]; if(!z) break; if(z.k === "o" && z.s === "×"){ i++; v *= pow(); } else if(z.k === "o" && z.s === "÷"){ i++; let d = pow(); while(T[i] && /[xf(n]/.test(T[i].k)) d *= pow(); v /= d; } else if(/[xf(n]/.test(z.k)) v *= pow(); else break; } return v; };
    const sum = () => { let s = 1, v; if(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)) s = T[i++].s === "+" ? 1 : -1; v = s * prod(); while(T[i] && T[i].k === "o" && /[\u2212+]/.test(T[i].s)){ const g = T[i++].s === "+" ? 1 : -1; v += g * prod(); } return v; };
    return r6(sum());
  }
  function letA(src, S1){ S1 = S1 || []; AT(src).forEach(z => { if(z.k === "x" && !S1.includes(z.s)) S1.push(z.s); if(z.k === "f"){ letA(z.a, S1); letA(z.b, S1); } }); return S1; }
  /* something a class typed: null when it can be read */
  function chkA(src){
    const s = String(src).trim(), D = "Something is missing. Check the signs and the brackets."; if(!s) return "Type something first."; const bad = /[^\da-zA-Z\s+\-\u2212\u2013×*÷/().^²³]/.exec(s); if(bad) return `“${bad[0]}” can’t be used here. Use letters, numbers, + − × ÷ and brackets.`; if(/[a-zA-Z]{3,}/.test(s)) return "Use a letter for each number, not a word."; if(/\^(?![2-9])/.test(s) || /\^\d\d/.test(s)) return "Use a power from 2 to 9.";
    let d = 0; for(const c of s){ if(c === "(") d++; if(c === ")" && --d < 0) return "There is a bracket too many."; } if(d) return "A bracket isn’t closed."; if(/\(\s*\)/.test(s)) return D; const T = AT(tidyA(s)), Z = {}; letA(T).forEach(l => { Z[l] = 1.37; });
    for(let i = 0; i < T.length; i++){ const z = T[i], p = T[i - 1], n = T[i + 1]; if(z.k === "o" && (!n || n.k === "o" || n.k === ")")) return D; if(z.k === "o" && !isBin(T, i) && !/[\u2212+]/.test(z.s)) return D; if(z.k === "^" && !endsF(p)) return D; if(z.k === "f" && (!z.a.length || !z.b.length)) return D; if(z.k === "n" && p && p.k === "n") return "Put a sign between the numbers, such as × or +."; } if(!isFinite(vA(T, Z))) return D; return null;
  }
  /* ² and ³ as ^2 and ^3, and / in a sum as a fraction bar */
  const tidyA = s => String(s).trim().replace(/²/g, "^2").replace(/³/g, "^3").replace(/\*/g, "×").replace(/[-\u2013]/g, "\u2212").replace(/\)\s*\/\s*\(/g, ")÷(").replace(/\(([^()]*)\)\s*\/\s*(\d+|[a-zA-Z])/g, "{$1}/{$2}").replace(/\s*\/\s*/g, "/");

  /* ---------------- on the board ---------------- */
  const axB0 = T => T.map((z, i) => z.k === "x" ? `[${lcB(z.s)}]~${z.s}~[/]` : z.k === "v" ? `[${lcB(z.of)}]${z.s}[/]` : z.k === "^" ? `^{${z.s}}` : z.k === "o" ? isBin(T, i) ? ` ${z.s} ` : z.s : z.s || z.k).join(""), axB = s => axB0(AT(s));
  /* runs of words, with the fractions between them */
  const axR = src => { const O = []; let run = []; const T = AT(src), put = () => { if(run.length){ let t = axB0(run); O.push({ t }); run = []; } }; T.forEach((z, i) => { if(z.k === "f"){ put(); O.push({ f:[axB0(z.a), axB0(z.b)] }); } else if(z.k === "o" && isBin(T, i)){ if(T[i - 1].k === "f"){ O.push({ t:` ${z.s} ` }); } else { run.push(z); if(T[i + 1] && T[i + 1].k === "f"){ let t = axB0(run) + (run.length > 1 ? "" : " "); if(run.length === 1) t = ` ${z.s} `; O.push({ t:run.length > 1 ? axB0(run) : t }); run = []; } } } else run.push(z); }); put(); return O; };
  const spW = fs => fs * .25, axPw = (z, fs) => z.f ? fracW(z.f[0], z.f[1], fs * .8) + fs * .1 : txW(z.t.trim(), fs) + (z.t.match(/^ | $/g) || []).length * spW(fs), axW = (s, fs) => axR(s).reduce((w, z) => w + axPw(z, fs), 0);
  /* o = { a:"start" | "middle" | "end", c, o, L (numbers put in), halo } → { x0, x1 } */
  function axS(sp, key, x, y, src, fs, o){
    o = o || {}; const s = o.L ? putA(src, o.L) : src, R = axR(s), W = R.reduce((w, z) => w + axPw(z, fs), 0); let cx = o.a === "start" ? x : o.a === "end" ? x - W : x - W / 2; const x0 = cx, T = { fs, c:o.c || COL.ink, a:"start", fix:true, own:true, halo:o.halo, o:o.o == null ? 1 : o.o, z:o.z == null ? 3 : o.z }; if(T.o < .01) return { x0, x1:x0 + W };
    R.forEach((z, i) => { const w = axPw(z, fs); if(z.f) fracS(sp, key + i, cx + w / 2, y - fs * .32, z.f[0], z.f[1], { fs:fs * .8, c:T.c, o:T.o, halo:o.halo, z:T.z }); else sp.push(txS(key + i, cx + (/^ /.test(z.t) ? spW(fs) : 0), y, z.t.trim(), T)); cx += w; }); return { x0, x1:x0 + W };
  }

  /* colours: the first letter purple, the second teal, numbers blue, the other amount grey, what is taken away red */
  const LTC = { x:["#ede9fe", "#7c3aed", "#5b21b6"], y:["#ccfbf1", "#0d9488", "#115e59"], n:["#dbeafe", "#2563eb", "#1e3a8a"], k:["#e2e8f0", "#64748b", "#0f172a"], g:["#fff5f5", "#dc2626", "#b91c1c"] }, ltc = l => LET2.has(l) ? "y" : "x";
  /* the pieces of a strip: one for each lot of the letter, one for each number. What is taken away lies over the end */
  function pcsA(src, L){
    const T = AT(src), G2 = [[]]; let sg = [1]; T.forEach((z, i) => { if(z.k === "o" && /[\u2212+]/.test(z.s) && !depthA(T, i)){ if(isBin(T, i)){ G2.push([]); sg.push(z.s === "+" ? 1 : -1); } else sg[sg.length - 1] = z.s === "+" ? 1 : -1; } else G2[G2.length - 1].push(z); });
    const P = [], X = []; G2.forEach((g, gi) => { const lots = lotsA(g, L); (sg[gi] > 0 ? P : X).push(...lots); }); const sum = A => A.reduce((a, p) => a + p.v, 0); return { P, X, v:r6(sum(P) - sum(X)), full:sum(P) };
  }
  const depthA = (T, i) => { let d = 0; for(let j = 0; j < i; j++){ if(T[j].k === "(") d++; if(T[j].k === ")") d--; } return d; };
  function lotsA(g, L){
    const g1 = g.filter(z => !(z.k === "o" && z.s === "×")), X = z => ({ t:ltc(z.s), v:L[z.s], lab:`~${z.s}~`, let:z.s }), N = z => ({ t:"n", v:HALF[z.s] || +z.s, lab:z.s }), num = g1.find(z => z.k === "n"), c = num && isInt(+num.s) ? +num.s : 1;
    if(g1.length === 1) return g1[0].k === "x" ? [X(g1[0])] : g1[0].k === "n" ? [N(g1[0])] : [{ t:"x", v:vA(g, L), lab:"" }];
    if(g1.length === 2 && num){ const x = g1.find(z => z.k === "x"); if(x && isInt(c)) return Array.from({ length:c }, (_, i) => Object.assign(X(x), { g:i })); if(!x) return Array.from({ length:c }, () => N(g1.find(z => z !== num))); }
    if(num && g1[1] && g1[1].k === "("){ const inn = pcsA(g1.slice(2, -1), L); if(!inn.X.length) return Array.from({ length:c }, (_, i) => inn.P.map(p => Object.assign({}, p, { g:i }))).flat(); }
    return [{ t:g1.some(z => z.k === "x" && LET2.has(z.s)) ? "y" : "x", v:vA(g, L), lab:g1.length < 3 && g.every(z => z.k !== "f") ? axB0(g) : "" }];
  }
  const isNumA = s => /^\s*[\d.]+\s*$/.test(s), mixL = (A, B, t) => { const L = {}; Object.keys(B).forEach(k => { const v = lerp(A && A[k] != null ? A[k] : B[k], B[k], t); L[k] = t < 1 ? Math.round(v * 10) / 10 : B[k]; }); return L; };

  /* the line a letter slides along: ticks and numbers, a knob for each letter with the letter in it, and a mark under each number tried */
  function lineS(sp, key, F, o){
    const u = G.u, px = (F.x1 - F.x0) / (F.b - F.a), fs = F.b - F.a > 24 ? u * .86 : clamp(px * .62, Math.max(u * .62, 9.6), Math.max(u * .92, 9.6)), step = F.b - F.a > 24 ? 5 : px >= txW("20", fs) + 5 ? 1 : px * 2 >= txW("20", fs) + 5 ? 2 : 5, big = []; for(let v = Math.ceil(F.a); v <= F.b + 1e-9; v++) if(v % step === 0) big.push(v);
    let s = `<line x1="${f1(F.x0 - u * .4)}" y1="${f1(F.y)}" x2="${f1(F.x1 + u * .4)}" y2="${f1(F.y)}" stroke="${COL.line}" stroke-width="2.6" stroke-linecap="round"/>`; for(let v = Math.ceil(F.a); v <= F.b + 1e-9; v++) s += `<line x1="${f1(F.X(v))}" y1="${f1(F.y - u * .22)}" x2="${f1(F.X(v))}" y2="${f1(F.y + u * .26)}" stroke="${v % step ? COL.soft : COL.line}" stroke-width="${v % step ? 1.4 : 2}"/>`;
    const op = o.o == null ? 1 : o.o; sp.push(rawS(key, s, { z:0, o:op })); big.forEach(v => sp.push(txS(key + "b" + v, F.X(v), F.y + u * 1.25, vs(v), { fs, c:COL.muted, fix:true, own:true, halo:false, z:1, o:op })));
    const kn = [], r = Math.max(u * .72, 9.5); Object.keys(o.L).forEach((l, i) => { const x = F.X(o.L[l]), y = F.y - r * (1.55 + i * 2.35), c = LTC[ltc(l)]; kn.push({ k:l, x, y });
      sp.push(rawS(key + "k" + l, `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${f1(F.y)}" stroke="${c[1]}" stroke-width="3"/><ellipse cx="${f1(x)}" cy="${f1(F.y)}" rx="4.6" ry="4.5" fill="${c[1]}"/>${o.hand ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 1.45)}" ry="${f1(r * 1.44)}" fill="${c[1]}" opacity=".16"/>` : ""}<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * .999)}" fill="#fff" stroke="${c[1]}" stroke-width="3"/>`, { z:i ? 3 : 4, o:op }), txS(key + "l" + l, x, y + r * .42, `[${lcB(l)}]~${l}~[/]`, { fs:r * 1.35, fix:true, own:true, halo:false, z:4, o:op }));
      if(!o.hide){ const w = txW("= 10.5", u), e = x + r * 1.7 + w > F.x1 + u * 2.6; sp.push(txS(key + "v" + l, e ? x - r * 1.55 : x + r * 1.55, y + u * .35, e ? `${vs(o.L[l], 2)} =` : `= ${vs(o.L[l], 2)}`, { fs:u * .98, a:e ? "end" : "start", c:c[2], fix:true, own:true, z:4, o:op })); } });
    /* marks: ✓ true, ✗ not true, or the value */
    if(o.tr && o.tr.length){ const mf = clamp(px * .8, 8, u * 1.05), yM = F.y + u * 2.5; o.tr.forEach(v => { const m = o.mark(v); if(m == null) return; const X = F.X(v); if(m === true) sp.push(rawS(key + "m" + v, `<ellipse cx="${f1(X)}" cy="${f1(yM - mf * .1)}" rx="${f1(mf * .62)}" ry="${f1(mf * .619)}" fill="#dcfce7" stroke="${COL.ans}" stroke-width="1.6"/><path d="M${f1(X - mf * .3)} ${f1(yM - mf * .08)}l${f1(mf * .22)} ${f1(mf * .24)}l${f1(mf * .38)} ${f1(-mf * .46)}" fill="none" stroke="${COL.ans}" stroke-width="${f1(Math.max(1.8, mf * .16))}" stroke-linecap="round" stroke-linejoin="round"/>`, { z:2, o:op })); else if(m === false) sp.push(rawS(key + "m" + v, `<path d="M${f1(X - mf * .26)} ${f1(yM - mf * .36)}l${f1(mf * .52)} ${f1(mf * .52)}m0 ${f1(-mf * .52)}l${f1(-mf * .52)} ${f1(mf * .52)}" fill="none" stroke="${COL.red}" stroke-width="${f1(Math.max(1.6, mf * .14))}" stroke-linecap="round"/>`, { z:2, o:op })); else sp.push(txS(key + "m" + v, X, yM + mf * .25, String(m), { fs:clamp(Math.min(mf, px / (String(m).length * .56 + .25)), 7.5, u), c:COL.times, fix:true, own:true, halo:false, z:2, o:op })); }); }
    return kn;
  }
  /* the letter whose knob is under p, or the place on the line that was pressed */
  function slAt(p){ const Z = G.sl; if(!Z) return null; const r = Math.max(30, G.u * 1.9), n = Z.kn.map(k => ({ k, d:dist(p, [k.x, k.y]) })).sort((a, b) => a.d - b.d)[0]; if(n && n.d < r) return { l:n.k.k, off:n.k.x - p[0] }; if(Z.kn.length === 1 && Math.abs(p[1] - Z.F.y) < G.u * 2.4 && p[0] > Z.F.x0 - 14 && p[0] < Z.F.x1 + 14) return { l:Z.kn[0].k, off:0, jump:1 }; return null; }

  /* ---------------- strips on a line ---------------- */
  function stripS(sp, key, F, y, h, src, L, o){
    const Z = pcsA(src, L), op = o.o == null ? 1 : o.o, u = G.u; let x = 0; const kk = o.k; let s = "";
    Z.P.forEach((p, i) => { const c = LTC[o.grey ? "k" : p.t], X = F.X(x), w = p.v * F.s; s += `<rect x="${f1(X + .8)}" y="${f1(y)}" width="${f1(Math.max(.4, w - 1.6))}" height="${f1(h)}" rx="${f1(Math.min(5, h * .16, w * .2))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="2"/>`; const fs = Math.min(h * .62, u * 1.2), t = p.t !== "n" && o.num ? `[${p.t === "y" ? "t" : "p"}]${vs(p.v)}[/]` : p.lab; if(Z.X.length && Z.P.length === 1){ const y1 = y - u * .22, fx = u * .98; s += `<path d="M${f1(X + 2)} ${f1(y1 + u * .1)}V${f1(y1 - u * .14)}H${f1(X + w - 2)}V${f1(y1 + u * .1)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`${kk}t${i}`, X + w / 2, y1 - u * .4, t, { fs:fx, c:c[2], fix:true, own:true, z:2, o:op })); } else if(t && w > txW(t, fs) * .9 + 3 && !(Z.X.length && x + p.v / 2 > Z.v - 1e-9)) sp.push(txS(`${kk}t${i}`, X + w / 2, y + h / 2 + fs * .34, t, { fs, c:c[2], fix:true, own:true, halo:false, z:2, o:op })); x += p.v; });
    let gx = x; Z.X.forEach((p, i) => { const X1 = F.X(gx), w = p.v * F.s, X = X1 - w, id = `h${kk}${i}${qKey}${G.card ? "c" : ""}`; s += `<clipPath id="${id}"><rect x="${f1(X)}" y="${f1(y - 1)}" width="${f1(Math.max(.4, w))}" height="${f1(h + 2)}"/></clipPath><g clip-path="url(#${id})"><rect x="${f1(X)}" y="${f1(y - 1)}" width="${f1(w)}" height="${f1(h + 2)}" fill="#fff" opacity=".86"/>`; for(let q = X - h; q < X + w; q += 9) s += `<line x1="${f1(q)}" y1="${f1(y + h)}" x2="${f1(q + h)}" y2="${f1(y)}" stroke="#fca5a5" stroke-width="1.3"/>`; s += `</g><rect x="${f1(X + .8)}" y="${f1(y)}" width="${f1(Math.max(.4, w - 1.6))}" height="${f1(h)}" rx="4" fill="none" stroke="${COL.red}" stroke-width="1.8" stroke-dasharray="5 3"/>`; const fs = Math.min(h * .58, u * 1.1), t = `${MINUS}${p.t !== "n" && o.num ? vs(p.v) : p.lab}`; if(w > txW(t, fs) + 4) sp.push(txS(`${kk}g${i}`, X + w / 2, y + h / 2 + fs * .34, t, { fs, c:COL.red, fix:true, own:true, z:2, o:op })); gx -= p.v; });
    sp.push(rawS(kk, s, { z:1, o:op })); return Z;
  }
  function stS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o; let L = mixL(A.L, B.L, t), tr = B.tr || []; const l0 = Object.keys(B.L)[0];
    /* a sweep along the whole line leaves its marks behind it */
    if(B.scan && t < 1){ const [f, g] = B.scan, s = seg(t, .08, .8), n = t < .08 ? lerp(A.L[l0], f, t / .08) : t < .8 ? lerp(f, g, s) : lerp(g, B.L[l0], ease(seg(t, .8, 1))); L[l0] = Math.round(n * 10) / 10; tr = tr.filter(v => (A.tr || []).includes(v) || t >= .8 || t >= .08 && v <= L[l0] + 1e-9); }
    const M = lerp(A.M || B.M, B.M, t), nR = B.rows.length, w = b.w, cmp = nR > 1 && B.cmp !== 0, vR = u * 1.2 + txW("= 10.5", u * 1.05), x0 = b.x + u * .8, x1 = b.x + w - vR, s = (x1 - x0) / M, F = Object.assign(nlF(x0, x0 + M * s, 0, 0, M), { s });
    const kns = Object.keys(L).length, kr = Math.max(u * .72, 9.5), below = u * lerp(A.marks === 0 ? 1.7 : 3.2, B.marks === 0 ? 1.7 : 3.2, t), above = kr * (2.75 + (kns - 1) * 2.35), capH = lerp(A.cap === 0 ? 0 : u * 2, B.cap === 0 ? 0 : u * 2, t), room = b.h - below - above - capH, num = B.rows.map(isNumA), cutR = B.rows.map(q => /[^(]\u2212/.test(String(q).replace(/\s/g, ""))), lbH = num.map((z, i) => z ? u * .55 : cutR[i] ? u * 3.2 : u * 1.75), hB = clamp((room - lbH.reduce((a, c) => a + c, 0)) / nR, u * 1.15, u * 2.8), H = capH + hB * nR + lbH.reduce((a, c) => a + c, 0) + above + below; let y = b.y + Math.max(0, (b.h - H) / 2) + capH; const y0 = y;
    const V = [];
    B.rows.forEach((r, i) => { const ys = y + (num[i] ? u * .25 : lbH[i] - u * .3), ro = op * (i && B.hide2 ? lerp(A.hide2 ? 0 : 1, 0, t) : i && A.hide2 ? t : 1); if(ro > .01){ if(!num[i]) axS(sp, "rl" + i, x0, y + u * 1.05, r, u * 1.2, { a:"start", o:ro }); const Z = stripS(sp, "s", F, ys, hB, r, L, { k:"st" + i, o:ro, grey:isNumA(r), num:B.num }); V.push({ v:Z.v, y:ys }); if(B.nv !== 1 && !isNumA(r)) sp.push(txS("rv" + i, F.X(Math.max(Z.full, 0)) + u * .5, ys + hB / 2 + u * .38, `= ${vs(Z.v, 2)}`, { fs:u * 1.08, a:"start", c:COL.ink, fix:true, own:true, o:ro })); } y += hB + lbH[i]; });
    /* the two strips beside each other: how much longer, or the same */
    if(cmp && !B.hide2 && V.length === 2){ const [p, q] = V, d = r6(p.v - q.v); if(Math.abs(d) < 1e-9){ const X = F.X(p.v); sp.push(rawS("eqL", `<line x1="${f1(X)}" y1="${f1(p.y - u * .25)}" x2="${f1(X)}" y2="${f1(q.y + hB + u * .25)}" stroke="${COL.ans}" stroke-width="3" stroke-dasharray="6 4"/>`, { z:2, o:op })); } else { const X = F.X(Math.min(p.v, q.v)); sp.push(rawS("eqL", `<line x1="${f1(X)}" y1="${f1(p.y - u * .1)}" x2="${f1(X)}" y2="${f1(q.y + hB + u * .1)}" stroke="${COL.red}" stroke-width="2" stroke-dasharray="4 4" opacity=".85"/>`, { z:1, o:op })); } }
    if(capH && B.cap !== 0 && nR > 1 && !B.hide2){ const [l, r] = B.rows, a = vA(l, L), c = vA(r, L), ok = Math.abs(a - c) < 1e-9, fs = u * 1.18, T1 = putA(l, L), T2 = putA(r, L), W1 = axW(T1, fs), sg = ok ? " = " : " ≠ ", ws = txW("=", fs) + fs * .6, W2 = axW(T2, fs), vd = ok ? "✓ true" : "✗ not true", wv = txW(vd, u * .92, "ui") + u, tot = W1 + ws + W2 + wv; let cx = b.x + Math.max(u * .8, (w - tot) / 2); const yc = y0 - capH + u * 1.15; axS(sp, "cL", cx, yc, T1, fs, { a:"start", o:op }); cx += W1; sp.push(txS("cE", cx + ws / 2, yc, sg.trim(), { fs, c:ok ? COL.ans : COL.red, fix:true, own:true, o:op })); cx += ws; axS(sp, "cR", cx, yc, T2, fs, { a:"start", o:op }); cx += W2; sp.push(txS("cV", cx + u, yc, vd, { fs:u * .92, a:"start", cls:"ui", c:ok ? COL.ans : COL.red, fix:true, own:true, o:op })); }
    F.y = y + above; const mk = B.vals ? v => vs(vA(B.rows[0], Object.assign({}, L, { [l0]:v })), 2) : v => { const Q = Object.assign({}, L, { [l0]:v }); return Math.abs(vA(B.rows[0], Q) - vA(B.rows[1], Q)) < 1e-9; }, kn = lineS(sp, "ln", F, { L, tr:kns > 1 || B.marks === 0 ? [] : tr, mark:mk, o:op, hand:!G.card && B.hand });
    if(B.vals && tr.length && !G.card){ } if(!G.card && t >= 1) G.sl = { F, kn, lo:B.lo, hi:B.hi, st:B.st || .5 };
  }

  /* ---------------- rows of a letter ---------------- */
  const nOf = (z, L) => typeof z === "number" ? z : vA(z, L);
  function arS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o; let L = mixL(A.L, B.L, t), tr = (B.sl && B.sl.tr) || []; const l0 = B.sl && B.sl.l || Object.keys(B.L)[0];
    if(B.sl && B.sl.scan && t < 1){ const [f, g] = B.sl.scan, n = t < .08 ? lerp(A.L[l0], f, t / .08) : t < .8 ? lerp(f, g, seg(t, .08, .8)) : lerp(g, B.L[l0], ease(seg(t, .8, 1))); L[l0] = Math.round(n * 10) / 10; const was = A.sl && A.sl.tr || []; tr = tr.filter(v => was.includes(v) || t >= .8 || t >= .08 && v <= L[l0] + 1e-9); }
    const N = B.S.length, gap = u * 2.2, cw = (b.w - gap * (N - 1)) / N, top = u * 1.75, lf = u * 1.7;
    /* the sizes of one state; they glide to the sizes of the next */
    const lay = Z => { const bot = Z.sl ? u * 3.2 + Math.max(u * .72, 9.5) * 2.75 : 0, H0 = b.h - bot, tl = Z.S.some(z => z.t) ? u * 2.1 : u * .3, cap2 = Math.max(...Z.S.map(z => z.cp || 1).map(c => typeof c === "number" ? c : 1)), W = Z.W || Math.max(...Z.S.map(z => nOf(z.c, Z.L))), H = Z.H || Math.max(...Z.S.map(z => nOf(z.r, Z.L))); return { H0, tl, H, s:Math.min((cw - lf * cap2 - u * .8 * (cap2 - 1) - u * .4) / (W * cap2), (H0 - top - tl - u * .3) / H, u * (Z.big || 2.7)) }; };
    const q0 = lay(A), q1 = lay(B), [H0, tl, H, s] = ["H0", "tl", "H", "s"].map(k => lerp(q0[k], q1[k], t));
    B.S.forEach((z, k) => { const zA = A.S[k] || z, r = lerp(nOf(zA.r, L), nOf(z.r, L), t), P = pcsA(String(z.c), L).P, cl = P.reduce((a, p) => a + p.v, 0), cp = typeof z.cp === "number" ? z.cp : z.cp ? nOf(z.cp, L) : 1, tw = cp * (cl * s + lf) + (cp - 1) * u * .8, x0 = b.x + k * (cw + gap) + Math.max(0, (cw - tw) / 2) + lf, y0 = b.y + top + Math.max(0, (H0 - top - tl - H * s) / 2); let g = "";
      for(let c = 0; c < cp; c++){ const X0 = x0 + c * (cl * s + lf + u * .8); let x = 0;
        P.forEach((p, i) => { const col = LTC[p.t], w = p.v * s; for(let j = 0; j < Math.ceil(r - 1e-6); j++){ const f = Math.min(1, r - j), y = y0 + j * s, g1 = Math.min(s * .07, 2.4); g += `<rect x="${f1(X0 + x * s + .8)}" y="${f1(y + g1)}" width="${f1(Math.max(.3, w - 1.6))}" height="${f1(Math.max(.3, s * f - 2 * g1))}" rx="${f1(Math.min(4, s * .14))}" fill="${z.cut && z.on ? "#fff" : col[0]}" stroke="${col[1]}" stroke-width="1.8" opacity="${f.toFixed(2)}"/>`; if(s > 9 && !z.cut) for(let q = 1; q < p.v - 1e-6; q++) g += `<line x1="${f1(X0 + (x + q) * s)}" y1="${f1(y + g1)}" x2="${f1(X0 + (x + q) * s)}" y2="${f1(y + s * f - g1)}" stroke="${col[1]}" stroke-width=".9" opacity="${(.38 * f).toFixed(2)}"/>`; } x += p.v; });
        if(z.cut){ const ct = lerp(zA.cut ? 1 : 0, 1, t), on = lerp(zA.on ? 1 : 0, z.on ? 1 : 0, t), pw = cl * s / z.cut; if(on > .01) g += `<rect x="${f1(X0 + 1)}" y="${f1(y0 + s * .07)}" width="${f1(Math.max(0, pw - 2))}" height="${f1(s * .86)}" fill="#bbf7d0" opacity="${on.toFixed(2)}"/>`; for(let q = 1; q < z.cut; q++) g += `<line x1="${f1(X0 + q * pw)}" y1="${f1(y0 - u * .35)}" x2="${f1(X0 + q * pw)}" y2="${f1(y0 - u * .35 + (s * r + u * .7) * ct)}" stroke="${COL.step}" stroke-width="2.4" stroke-dasharray="6 4"/>`; if(on > .3 && z.pt) axS(sp, `ap${k}`, X0 + pw / 2, y0 + s / 2 + u * .4, z.pt, Math.min(u * 1.25, pw * .5), { o:op * on }); }
        let xx = 0; P.forEach((p, i) => { const w = p.v * s, fs = u * 1.15, lab = p.t === "n" ? `[b]${p.lab}[/]` : B.num ? `[${p.t === "y" ? "t" : "p"}]${vs(p.v)}[/]` : `[${p.t === "y" ? "t" : "p"}]${p.lab}[/]`; const y = y0 - u * .5; if(w > 3){ g += `<path d="M${f1(X0 + xx * s + 2)} ${f1(y + u * .12)}V${f1(y - u * .12)}H${f1(X0 + (xx + p.v) * s - 2)}V${f1(y + u * .12)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`at${k}_${c}_${i}`, X0 + (xx + p.v / 2) * s, y - u * .3, lab, { fs, fix:true, own:true, z:3, o:op })); } xx += p.v; });
        if(!z.cut || r > 1){ const rl = typeof z.r === "number" ? vs(z.r) : B.num ? `[${lcB(z.r)}]${vs(nOf(z.r, L))}[/]` : axB(z.r), hh = r * s; if(hh > 4) g += `<path d="M${f1(X0 - u * .35)} ${f1(y0 + 2)}h${f1(-u * .22)}v${f1(hh - 4)}h${f1(u * .22)}" fill="none" stroke="${COL.soft}" stroke-width="1.5"/>`; sp.push(txS(`ar${k}_${c}`, X0 - u * .8, y0 + hh / 2 + u * .4, rl, { fs:u * 1.15, a:"end", fix:true, own:true, z:3, o:op })); }
      }
      sp.push(rawS("ag" + k, g, { z:1, o:op })); if(z.t) axS(sp, "ac" + k, x0 + (tw - lf) / 2, y0 + H * s + u * 1.65, z.t, u * 1.35, { o:op, c:COL.ink }); });
    if(B.sl){ const F = nlF(b.x + b.w * .12, b.x + b.w * .88, b.y + b.h - u * 3, B.sl.lo, B.sl.hi), Z = B.sl.eq, kn = lineS(sp, "sl", F, { L:{ [l0]:L[l0] }, tr, o:op, hand:!G.card && B.hand, mark:v => Z ? Math.abs(vA(Z[0], { [l0]:v }) - vA(Z[1], { [l0]:v })) < 1e-9 : vs(vA(B.sl.f, Object.assign({}, L, { [l0]:v }))) }); if(!G.card && t >= 1) G.sl = { F, kn, lo:B.sl.lo, hi:B.sl.hi, st:1 }; }
  }

  /* ---------------- an expression that gets shorter: every sign knows where to go ---------------- */
  const TKc = new Map();
  function TK(s){ let r = TKc.get(s); if(r) return r; const one = z => { const m = /^(.+):(\w+)$/.exec(z); return { s:m[1], id:m[2] }; }, lst = w => w.trim().split(/\s+/).filter(Boolean).map(one); r = []; let i = 0; while(i < s.length){ if(s[i] === " "){ i++; continue; } if(s[i] === "["){ const j = s.indexOf("]", i), [a, d] = s.slice(i + 1, j).split("|"), m = /^\]:(\w+)/.exec(s.slice(j)); r.push({ f:[lst(a), lst(d)], id:m[1] }); i = j + m[0].length; } else { let j = s.indexOf(" ", i); if(j < 0) j = s.length; r.push(one(s.slice(i, j))); i = j; } } TKc.set(s, r); return r; }
  const isOp = z => /^[+\u2212×÷=]$/.test(z.s || ""), tkM = z => /^[a-zA-Z]$/.test(z.s) ? `[${lcB(z.s)}]~${z.s}~[/]` : z.s.replace("^", "");
  function layT(str, fs){ const O = {}, row = (T, x, y, f) => { T.forEach((z, i) => { if(z.f){ const w = L2 => { let q = 0; L2.forEach((y1, j) => { q += tkW(y1, f * .84, j && isOp(y1) && L2[j - 1] && !isOp(L2[j - 1])); }); return q; }, wa = w(z.f[0]), wb = w(z.f[1]), W = Math.max(wa, wb) + f * .3; row(z.f[0], x + (W - wa) / 2, y - f * .52, f * .84); row(z.f[1], x + (W - wb) / 2, y + f * .62, f * .84); O[z.id] = { bar:1, x:x + W / 2, y:y - f * .3, w:W, fs:f }; x += W; return; } const pw = z.s[0] === "^", bin = isOp(z) && i && !isOp(T[i - 1]) && (T[i - 1].s || "") !== "(", w = tkW(z, f, bin); O[z.id] = { s:z.s, x:x + w / 2, y:pw ? y - f * .46 : y, fs:pw ? f * .66 : f }; x += w; }); return x; }; const W = row(TK(str), 0, 0, fs); return { O, W }; }
  const tkW = (z, f, bin) => z.s[0] === "^" ? txW(z.s.slice(1), f * .66) + f * .12 : txW(tkM(z), f) + (bin ? f * .56 : f * .05);
  function tokS(sp, key, x, y, A, B, t, fs, op){
    const a = layT(A, fs), z = layT(B, fs), ids = new Set([...Object.keys(a.O), ...Object.keys(z.O)]), ax = x - a.W / 2, zx = x - z.W / 2, e = ease(seg(t, .12, .92));
    ids.forEach(id => { const p = a.O[id], q = z.O[id]; let c, o = op; if(p && q){ c = { x:lerp(ax + p.x, zx + q.x, e), y:lerp(p.y, q.y, e) - (A !== B && Math.abs(p.x + ax - q.x - zx) > fs * .9 && p.s === q.s && !p.bar ? Math.sin(Math.PI * e) * fs * .75 * (q.x < p.x ? 1 : -.8) : 0), fs:lerp(p.fs, q.fs, e) }; } else if(p){ c = { x:ax + p.x, y:p.y, fs:p.fs }; o = op * (1 - seg(t, 0, .35)); } else { c = { x:zx + q.x, y:q.y, fs:q.fs }; o = op * seg(t, .7, 1); }
      if(o < .01) return; const w = q || p; if(q && q.bar || !q && p.bar){ const W = p && p.bar && q ? lerp(p.w, q.w, e) : w.w * (p && q ? lerp(.35, 1, e) : 1); if(p && !p.bar) sp.push(txS(key + id + "s", c.x, y + p.y + (c.y - p.y) * 0, p.s, { fs:p.fs, fix:true, own:true, o:o * (1 - seg(t, .1, .5)) })); sp.push(lnS(key + id, [c.x - W / 2, y + (q ? q.y : p.y)], [c.x + W / 2, y + (q ? q.y : p.y)], COL.ink, { sw:Math.max(2, fs * .075), o:p && !p.bar ? o * seg(t, .3, .8) : o, z:3 })); return; }
      const sA = p ? tkM(p) : null, sB = q ? tkM(q) : null; if(sA && sB && sA !== sB){ const m = seg(t, .4, .7); sp.push(txS(key + id + "a", c.x, y + c.y, sA, { fs:c.fs, fix:true, own:true, o:o * (1 - m) }), txS(key + id, c.x, y + c.y, sB, { fs:c.fs, fix:true, own:true, o:o * m })); } else sp.push(txS(key + id, c.x, y + c.y, sB || sA, { fs:c.fs, fix:true, own:true, o })); });
  }
  function shS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, lay = Z => { const F = /\[/.test(Z.T), big = Math.min(u * 2.9, b.w / layT(Z.T, 1).W * .92), tall = Z.ar ? Math.min(big * (F ? 1.25 : 1) * 1.55, b.h * .34) : b.h * .55, fs = Math.min(big, tall / (F ? 2.2 : 1.35)), y = b.y + (F ? fs * 1.5 : fs * 1.12) + (Z.ar ? 0 : b.h * .2), yb = y + (F ? fs * 1.25 : fs * .45); return { fs, y, yb, yc:yb + (Z.rs || Z.sb ? u * (Z.rs || 2.1) : 0) }; }, q0 = lay(A), q1 = lay(B), [fs, y, yb, yc] = ["fs", "y", "yb", "yc"].map(k => lerp(q0[k], q1[k], t));
    tokS(sp, "tk", b.x + b.w / 2, y, A.T, B.T, t, fs, op);
    const vA2 = A.sb && B.sb && A.sb === B.sb && A.sv === B.sv ? 1 : t; if(B.sb || A.sb || B.rs){ const Z = B.sb ? B : A, vo = B.sb ? (A.sb ? 1 : t) : 1 - t; if(Z.sb){ const f2 = u * 1.35, T = putA(Z.sb, Z.sL), W = axW(T, f2), vv = vA(Z.sb, Z.sL), v = isInt(r6(vv * 1000)) ? ` = ${vs(vv, 3)}` : ` ≈ ${vs(vv, 2)}`, tot = W + txW(v.trim(), f2) + f2 * .3, x0 = b.x + (b.w - tot) / 2, ys = yb + f2 * (/f/.test(T.map(q => q.k).join("")) ? 1.4 : 1.05); axS(sp, "sb", x0, ys, T, f2, { a:"start", o:op * vo }); sp.push(txS("sbv", x0 + W + f2 * .3, ys, v.trim(), { fs:f2, a:"start", c:COL.ans, fix:true, own:true, o:op * vo * (Z.sv === 0 ? 0 : 1) })); } }
    if(B.ar){ const bb = { x:b.x, y:yc + u * .2, w:b.w, h:Math.max(u * 5, b.y + b.h - yc - u * .3) }; if(A.ar && A.ar.S.length === B.ar.S.length) arS(sp, bb, A.ar, B.ar, t, { o:op }); else arS(sp, bb, B.ar, B.ar, 1, { o:op * (A.ar ? 1 : seg(t, .4, 1)) }); }
  }

  /* ---------------- the terms of an expression, on cards ---------------- */
  /* a term is a string with its own sign: "5x", "−3", "+2y" */
  const tmA = s => { const g = /^[\u2212-]/.test(s) ? -1 : 1, bd = String(s).replace(/^[+\u2212-]/, ""), T = AT(bd), k = T.every(z => z.k === "n"), c = k ? null : T[0].k === "n" ? T[0].s : T[0].k === "f" ? null : ""; return { g, bd, k, c }; };
  const coefA = s => { const z = tmA(s); if(z.k) return null; const L = {}; letA(z.bd).forEach(l => { L[l] = 1; }); return r6(z.g * vA(z.bd, L)); };
  function caLay(M, u, wMax){
    const id = M.id || M.T.map((_, i) => i); let fs = u * 3.1, r; for(let i = 0; i < 14; i++){ const pad0 = fs * .42 * M.cut, gp = fs * .3 * M.cut; let x = 0; r = M.T.map((s, j) => { const z = tmA(s), lead = j === 0 && z.g > 0 ? 0 : txW(z.g < 0 ? "\u2212" : "+", fs) + fs * (j ? .26 : .05), nw = M.cut && M.nm && M.nm[id[j]] ? txW(M.nm[id[j]], u * .98, "ui") + u * .5 : 0, bw = lead + axW(z.bd, fs), pad = Math.max(pad0, (nw - bw) / 2), w = bw + 2 * pad, a = { x, w, lead, pad, z }; x += w + gp + (j < M.T.length - 1 ? fs * .2 * (1 - M.cut) : 0); return a; }); const W = x - gp; r.W = W; r.fs = fs; if(W <= wMax) break; fs *= Math.max(.8, wMax / W * .985); } return r;
  }
  function caS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, a = caLay(A, u, b.w * .96), z = caLay(B, u, b.w * .96), fs = lerp(a.fs, z.fs, t), cut = lerp(A.cut, B.cut, t), ids = B.id || B.T.map((_, i) => i), idA = A.id || A.T.map((_, i) => i), L = B.L ? mixL(A.L || B.L, B.L, t) : null, vo = B.L ? (A.L ? 1 : seg(t, .3, 1)) : 0, y = b.y + b.h * (B.L ? .4 : .48), hC = fs * 1.62;
    B.T.forEach((s, j) => { const i0 = idA.indexOf(ids[j]), p = i0 < 0 ? z[j] : a[i0], q = z[j], xa = b.x + (b.w - a.W) / 2, xz = b.x + (b.w - z.W) / 2, x = lerp(xa + p.x, xz + q.x, t), w = lerp(p.w, q.w, t), pad = lerp(p.pad, q.pad, t), lead = lerp(p.lead, q.lead, t), up = i0 !== j && i0 >= 0 && t < 1 ? Math.sin(Math.PI * t) * fs * 1.1 * (i0 > j ? -1 : 1) : 0, yy = y + up, m = q.z, hot = B.hi === "k" ? m.k : B.hi === "c" ? !m.k : B.hi === "t", c = m.k ? LTC.n : LET2.has(letA(m.bd)[0]) ? LTC.y : LTC.x;
      if(cut > .01) sp.push(rawS("cb" + ids[j], `<rect x="${f1(x)}" y="${f1(yy - hC * .68)}" width="${f1(w)}" height="${f1(hC)}" rx="${f1(fs * .22)}" fill="${hot || !B.hi ? c[0] : "#f8fafc"}" stroke="${hot || !B.hi ? c[1] : COL.faint}" stroke-width="2.2"/>`, { z:1, o:op * cut }));
      const sg = m.g < 0 ? "\u2212" : "+", so = j === 0 && m.g > 0 ? (i0 > 0 ? 1 - t : 0) : i0 === 0 && m.g > 0 ? t : 1; if(so > .01) sp.push(txS("cs" + ids[j], x + pad + txW(sg, fs) / 2 + fs * .02, yy, sg, { fs, c:B.hi === "c" && !m.k && m.g < 0 && (!B.nm || B.nm[ids[j]]) ? COL.step : COL.ink, fix:true, own:true, halo:false, z:3, o:op * so }));
      const xb = x + pad + lead, ul = B.hi === "c" && !m.k && (!B.nm || B.nm[ids[j]]); if(ul && m.c){ axS(sp, "ct" + ids[j], xb, yy, m.bd, fs, { a:"start", o:op, halo:false }); const cw = txW(m.c, fs); sp.push(rawS("cu" + ids[j], `<rect x="${f1(xb - (m.g < 0 ? txW("\u2212", fs) + fs * .2 : fs * .06))}" y="${f1(yy + fs * .16)}" width="${f1(cw + (m.g < 0 ? txW("\u2212", fs) + fs * .2 : fs * .1))}" height="${f1(Math.max(3, fs * .1))}" rx="1.5" fill="${COL.step}"/>`, { z:3, o:op })); } else { axS(sp, "ct" + ids[j], xb, yy, m.bd, fs, { a:"start", o:op, halo:false }); if(ul && m.c === "") sp.push(rawS("cu" + ids[j], `<rect x="${f1(xb - fs * .06 - (m.g < 0 ? txW("\u2212", fs) + fs * .1 : 0))}" y="${f1(yy + fs * .16)}" width="${f1(fs * .16 + (m.g < 0 ? txW("\u2212", fs) + fs * .1 : 0))}" height="${f1(Math.max(3, fs * .1))}" rx="1.5" fill="${COL.step}"/>`, { z:3, o:op })); }
      const nm = B.nm && B.nm[ids[j]]; if(nm) sp.push(txS("cn" + ids[j], x + w / 2, yy - hC * .68 - u * .5, nm, { fs:u * .98, cls:"ui", c:m.k ? LTC.n[2] : COL.step, fix:true, own:true, o:op * (A.nm && A.nm[ids[j]] === nm ? 1 : seg(t, .4, 1)) }));
      if(L && vo > .01){ const v = r6(m.g * vA(m.bd, L)), yv = y + hC * .55 + u * 1.5; sp.push(lnS("cl" + ids[j], [x + w / 2, y + hC * .36], [x + w / 2, yv - u * 1.05], COL.faint, { sw:2, o:op * vo * cut })); sp.push(txS("cv" + ids[j], x + w / 2, yv, vs(v, 2), { fs:u * 1.35, c:c[2], fix:true, own:true, o:op * vo })); } });
    if(L && vo > .01){ const yv = y + hC * .55 + u * 3.6, tot = r6(B.T.reduce((s, q) => { const m = tmA(q); return s + m.g * vA(m.bd, L); }, 0)); sp.push(txS("cT", b.x + b.w / 2, yv, `${Object.keys(L).map(l => `[${lcB(l)}]~${l}~[/] = ${vs(L[l], 2)}`).join(",  ")}:  altogether ${vs(tot, 2)}`, { fs:u * 1.1, c:COL.ink, fix:true, own:true, o:op * vo })); }
  }


  /* ================= relate/words.js: words that say what happens to a number, and the expression for them (Stage 4 Algebraic Techniques, 29 December 2026) =================
     After letters.js. A sentence is read into a tree; the tree is written as an expression, worked out, or drawn.
       trees      a leaf { v:5 | "n", w:[words] } · a node { o:"+" | "−" | "×" | "÷", a, b, w:[words] }, in the order the maths is written: “5 less than n” is − with a = n and b = 5. w is where it was said
       reading    readW("5 less than n") → { T:[trees that mean different things], K:[words] } or { err }. Two trees: the sentence can be read in two ways
       writing    exW(tree) the short way, for AX: "3(n + 5)" · fuW(tree) in full: "3 × (n + 5)" · tkW2(tree, { full, L }) for the board: each part keeps the name of its word · evW(tree, L) what it is worth
       saying     PH: the ways to say one step · sayW(kind, c, b, l) every clear way to say an + b, a(n + b), n/a + b …, for a letter l
       pictures   a state is a plain object, drawn on its way from A to B:
         wdS   a sentence, the expression under it with a thread from each word to its part, and strips under that: { m:"wd", s:"5 less than n", i:0 (which reading), L:{ n:20 }, nm:1 numbers in place of the letter, x:0 | 1 the expression is there, full:1, rows:[{ e:"n" }, { e:"n − 5", v:1, cut }], M, sl:{ lo, hi } }
         odS   the same two steps in two orders: { m:"od", c:3, b:2, s:"+" | "−", dv, L, nm, up:[0..2, 0..2] how far each chain has come, rw, ex, df, sl }
         scS   sentences on cards: { m:"sc", S:[…], V:[expressions] or null, L, out:[…], hi }
         ptS   an expression as a pattern, a column for each n: { m:"pt", E:["3n + 2"], N:4, up:4, df, far:10, T:1 } */
  const NUMW = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], PARTN = { half:2, third:3, quarter:4, fifth:5, sixth:6, eighth:8, tenth:10 }, MULN = { double:2, twice:2, triple:3 };
  const leafW = (v, i) => ({ v, w:[i] }), nodeW = (o, a, b, ...w) => ({ o, a, b, w }), isLf = e => e.v != null;
  const evW = (e, L) => isLf(e) ? typeof e.v === "number" ? e.v : L[e.v] : ((a, b) => e.o === "+" ? a + b : e.o === "−" ? a - b : e.o === "×" ? a * b : a / b)(evW(e.a, L), evW(e.b, L));
  const numW = e => isLf(e) && typeof e.v === "number", sumW = e => !isLf(e) && /[+−]/.test(e.o), letsW = (e, S1) => { S1 = S1 || []; if(isLf(e)){ if(typeof e.v !== "number" && !S1.includes(e.v)) S1.push(e.v); } else { letsW(e.a, S1); letsW(e.b, S1); } return S1; };
  const opsW = e => isLf(e) ? 0 : 1 + opsW(e.a) + opsW(e.b), hasD = e => !isLf(e) && (e.o === "÷" || hasD(e.a) || hasD(e.b));

  /* ---------------- reading a sentence ---------------- */
  function readW(src){
    const K = String(src).trim().replace(/[.!?]+$/, "").replace(/’/g, "'").split(/\s+|(?=,)/).filter(Boolean), W = K.map(k => k.toLowerCase()), N = W.length, wd = i => W[i];
    if(!N) return { err:"Type a sentence first." };
    const bad = K.find(k => /[^\w.,'%$-]/.test(k)); if(bad) return { err:`Use words here, not “${esc(bad)}”. For example, 5 less than n.` };
    const val = i => { const w = wd(i); if(/^\d+(\.\d+)?$/.test(w)) return +w; const n = NUMW.indexOf(w); return n > 0 ? n : /^[a-z]$/.test(w) && !(w === "a" && /^(half|third|quarter|fifth|sixth|eighth|tenth|number)$/.test(wd(i + 1) || "")) ? w : null; };
    const at = (i, ...w) => w.every((z, j) => wd(i + j) === z), memo = new Map();
    /* the ways to read words i to j as a number. weak: it has a “more than” or a “less than” that isn’t inside anything */
    function ex(i, j){
      if(i >= j) return []; const key = i + "/" + j; if(memo.has(key)) return memo.get(key); const O = []; memo.set(key, O); const put = (t, weak) => O.push({ t, weak:!!weak });
      if(j - i === 1){ const v = val(i); if(v != null) put(leafW(v, i)); return O; }
      if(at(i, "the") || at(i, "a") && !/^(sum|product)$/.test(wd(i + 1)) && PARTN[wd(i + 1)]) ex(i + 1, j).forEach(z => put(z.t, z.weak));
      if(MULN[wd(i)]) ex(at(i + 1, "of") ? i + 2 : i + 1, j).forEach(z => put(nodeW("×", { v:MULN[wd(i)], w:[i] }, z.t, i), 0));
      { const k = at(i, "one") && PARTN[wd(i + 1)] ? i + 1 : i, p = PARTN[wd(k)]; if(p && (at(k + 1, "of") || p === 2 && k === i)) ex(at(k + 1, "of") ? k + 2 : k + 1, j).forEach(z => put(nodeW("÷", z.t, { v:p, w:[k] }, k), 0)); }
      if((at(i, "sum") || at(i, "product")) && at(i + 1, "of")) for(let k = i + 3; k < j - 1; k++) if(wd(k) === "and") ex(i + 2, k).forEach(a => ex(k + 1, j).forEach(b => put(nodeW(at(i, "sum") ? "+" : "×", a.t, b.t, i), 0)));
      const inf = (k, n, f, lw, rw) => { const A = ex(i, k), B = A.length ? ex(k + n, j) : []; A.forEach(a => { if(a.weak && !lw) return; B.forEach(b => put(f(a.t, b.t, k), rw || b.weak)); }); };
      for(let k = i + 1; k < j - 1; k++){
        const w = wd(k), w2 = wd(k + 1);
        if(w === "plus") inf(k, 1, (a, b, q) => nodeW("+", a, b, q)); if(w === "minus") inf(k, 1, (a, b, q) => nodeW("−", a, b, q)); if(w === "times") inf(k, 1, (a, b, q) => nodeW("×", a, b, q));
        if(w === "take" && w2 === "away") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if((w === "lots" || w === "groups") && w2 === "of") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1));
        if(w === "multiplied" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("×", a, b, q, q + 1)); if(w === "divided" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("÷", a, b, q, q + 1));
        if(w === "increased" && w2 === "by") inf(k, 2, (a, b, q) => nodeW("+", a, b, q, q + 1)); if((w === "decreased" || w === "reduced") && w2 === "by") inf(k, 2, (a, b, q) => nodeW("−", a, b, q, q + 1));
        if(w === "more" && w2 === "than") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1), 0, 1); if((w === "less" || w === "fewer") && w2 === "than") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1), 0, 1);
        if(w === "added" && w2 === "to") inf(k, 2, (a, b, q) => nodeW("+", b, a, q, q + 1)); if(w === "subtracted" && w2 === "from") inf(k, 2, (a, b, q) => nodeW("−", b, a, q, q + 1));
      }
      return O;
    }
    const T = z => z.map(y => y.t), pairs = (i, j, sep, f) => { const O = []; for(let k = i + 1; k < j - 1; k++) if(wd(k) === sep) T(ex(i, k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(f(a, b)))); return O; };
    /* an instruction: add 5 to n */
    function imp(i, j){
      if(at(i, "add")) return pairs(i + 1, j, "to", (a, b) => nodeW("+", b, a, i)); if(at(i, "subtract")) return pairs(i + 1, j, "from", (a, b) => nodeW("−", b, a, i));
      if(at(i, "take", "away")) return pairs(i + 2, j, "from", (a, b) => nodeW("−", b, a, i, i + 1));
      if(at(i, "take")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(wd(k) === "from"){ const aw = wd(k - 1) === "away"; T(ex(i + 1, aw ? k - 1 : k)).forEach(a => T(ex(k + 1, j)).forEach(b => O.push(nodeW("−", b, a, i, ...(aw ? [k - 1] : []))))); } return O; }
      if(at(i, "multiply")) return pairs(i + 1, j, "by", (a, b) => nodeW("×", a, b, i)); if(at(i, "divide")) return pairs(i + 1, j, "by", (a, b) => nodeW("÷", a, b, i));
      if(at(i, "increase")) return pairs(i + 1, j, "by", (a, b) => nodeW("+", a, b, i)); if(at(i, "decrease") || at(i, "reduce")) return pairs(i + 1, j, "by", (a, b) => nodeW("−", a, b, i));
      if(at(i, "share")){ const O = []; for(let k = i + 2; k < j - 1; k++) if(/^(between|among)$/.test(wd(k))){ const e = /^(people|friends|students)$/.test(wd(j - 1)) ? j - 1 : j, q = wd(k - 1) === "equally" ? k - 1 : k; T(ex(i + 1, q)).forEach(a => T(ex(k + 1, e)).forEach(b => O.push(nodeW("÷", a, b, i)))); } return O; }
      if(at(i, "halve")) return T(ex(i + 1, j)).map(a => nodeW("÷", a, { v:2, w:[i] }, i)); return [];
    }
    /* what happens next: then add 2 */
    function nxt(i, j, P){
      const X = (a, f) => T(ex(a, j)).flatMap(b => P.map(p => f(p, b))), it = wd(i + 1) === "it" ? 1 : 0;
      if(at(i, "add") || at(i, "plus")) return X(i + 1, (p, b) => nodeW("+", p, b, i)); if(at(i, "subtract") || at(i, "minus")) return X(i + 1, (p, b) => nodeW("−", p, b, i));
      if(at(i, "take", "away")) return X(i + 2, (p, b) => nodeW("−", p, b, i, i + 1)); if(at(i, "take") && wd(j - 1) === "away"){ return T(ex(i + 1, j - 1)).flatMap(b => P.map(p => nodeW("−", p, b, i, j - 1))); }
      if(at(i, "multiply") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("×", p, b, i)); if(at(i, "times")) return X(i + 1, (p, b) => nodeW("×", p, b, i));
      if(at(i, "divide") && wd(i + 1 + it) === "by") return X(i + 2 + it, (p, b) => nodeW("÷", p, b, i)); if(at(i, "divided", "by")) return X(i + 2, (p, b) => nodeW("÷", p, b, i, i + 1));
      if((at(i, "double") || at(i, "triple") || at(i, "halve")) && (j === i + 1 || j === i + 2 && it)) return P.map(p => nodeW(at(i, "halve") ? "÷" : "×", p, { v:at(i, "triple") ? 3 : 2, w:[i] }, i)); return [];
    }
    /* cut at commas and at “then” */
    const S1 = []; let s0 = 0, i = 0; while(i <= N){ if(i === N || wd(i) === "," || wd(i) === "then" || wd(i) === "and" && wd(i + 1) === "then"){ if(i > s0) S1.push([s0, i]); while(i < N && (wd(i) === "," || wd(i) === "then" || wd(i) === "and")) i++; s0 = i; if(i >= N) break; continue; } i++; }
    if(!S1.length) return { err:"Type a sentence first." };
    let P = T(ex(...S1[0])).concat(imp(...S1[0])); for(const [a, b] of S1.slice(1)){ if(!P.length) break; P = nxt(a, b, P); }
    if(!P.length) return { err:null };
    const L1 = {}, L2 = {}, U = []; P.forEach(t => letsW(t).forEach((l, q) => { L1[l] = 7.31 + q * 3.17; L2[l] = 2.93 + q * 1.71; })); const sg = t => [evW(t, L1), evW(t, L2)].map(v => isFinite(v) ? v.toFixed(6) : "x").join(); const seen = new Set(); P.sort((a, b) => opsW(a) - opsW(b)).forEach(t => { const k = sg(t); if(!seen.has(k)){ seen.add(k); U.push(t); } });
    return { T:U, K };
  }

  /* ---------------- writing it ---------------- */
  const lfW = (e, L) => typeof e.v === "number" ? vs(e.v) : L ? vs(L[e.v]) : e.v;
  /* the number in front, then the letter */
  const cxW = e => numW(e.b) && !numW(e.a) ? [e.b, e.a] : [e.a, e.b];
  function exW(e){
    if(isLf(e)) return lfW(e); if(e.o === "+") return `${exW(e.a)} + ${exW(e.b)}`; if(e.o === "−") return `${exW(e.a)} − ${sumW(e.b) ? `(${exW(e.b)})` : exW(e.b)}`;
    if(e.o === "÷"){ const a = exW(e.a), b = exW(e.b); return sumW(e.a) || !isLf(e.b) || a.length > 1 && !/^\d+$/.test(a) ? `{${a}}/{${b}}` : `${a}/${b}`; }
    const [c, x] = cxW(e); if(numW(c) && numW(x)) return `${exW(c)} × ${exW(x)}`; if(sumW(x)) return `${sumW(c) ? `(${exW(c)})` : exW(c)}(${exW(x)})`; if(sumW(c)) return `${exW(x)}(${exW(c)})`; if(isLf(c) && isLf(x)) return c.v === x.v ? `${c.v}^2` : exW(c) + exW(x); return `${exW(c)} × ${exW(x)}`;
  }
  const brW = (e, p) => !isLf(e) && (p === "×" ? sumW(e) || e.o === "÷" : p === "÷1" ? sumW(e) : p === "÷2" ? !isLf(e) : p === "−2" ? sumW(e) : false);
  function fuW(e, L){ if(isLf(e)) return lfW(e, L); const f = (z, p) => brW(z, p) ? `(${fuW(z, L)})` : fuW(z, L); return e.o === "+" || e.o === "−" ? `${fuW(e.a, L)} ${e.o} ${f(e.b, e.o === "−" ? "−2" : "")}` : e.o === "×" ? `${f(e.a, "×")} × ${f(e.b, "×")}` : `${f(e.a, "÷1")} ÷ ${f(e.b, "÷2")}`; }
  /* for the board: every part has the place of its word in its name. full: every sign is written, in the order it was said */
  function tkW2(e, o){
    o = o || {}; const lf = z => `${lfW(z, o.L)}:v${z.w[0]}`, op = z => `o${z.w[0]}`, br = (z, go) => go ? `(:l${op(z)} ${f(z)} ):r${op(z)}` : f(z);
    function f(z){
      if(isLf(z)) return lf(z); if(z.o === "+" || z.o === "−") return `${f(z.a)} ${z.o}:${op(z)} ${br(z.b, z.o === "−" && sumW(z.b))}`;
      if(z.o === "÷") return o.full ? `${br(z.a, brW(z.a, "÷1"))} ÷:${op(z)} ${br(z.b, brW(z.b, "÷2"))}` : `[${f(z.a)}|${f(z.b)}]:${op(z)}`;
      if(o.full) return `${br(z.a, brW(z.a, "×"))} ×:${op(z)} ${br(z.b, brW(z.b, "×"))}`; const [c, x] = cxW(z), s = isLf(c) && isLf(x) && !(numW(c) && numW(x)) || sumW(x) || sumW(c); return sumW(c) ? `${f(x)} ${br(c, 1)}` : s ? `${f(c)} ${br(x, sumW(x))}` : `${f(c)} ×:${op(z)} ${f(x)}`;
    }
    return f(e);
  }

  /* ---------------- the ways to say one step. {c} a number, {n} the letter ---------------- */
  const PH = {
    "+":["{c} more than {n}", "add {c} to {n}", "{n} plus {c}", "the sum of {n} and {c}", "{n} increased by {c}"],
    "−":["{c} less than {n}", "{n} take away {c}", "take {c} away from {n}", "subtract {c} from {n}", "{n} minus {c}", "{n} decreased by {c}"],
    "r−":["{n} less than {c}", "{c} take away {n}", "take {n} away from {c}", "subtract {n} from {c}", "{c} minus {n}"],
    "×":["{c} times {n}", "multiply {n} by {c}", "{c} groups of {n}", "the product of {c} and {n}"],
    "÷":["{n} divided by {c}", "divide {n} by {c}"],
    "r÷":["{c} divided by {n}", "divide {c} by {n}"] }, PARTW2 = { 2:"half", 3:"third", 4:"quarter", 5:"fifth", 10:"tenth" };
  const fillW = (s, c, l) => s.replace(/\{c\}/g, vs(c)).replace(/\{n\}/g, l), ptW = c => PARTW2[c] ? c === 2 ? "half of {n}" : `a ${PARTW2[c]} of {n}` : null;
  const phW = (o, c) => [...(o === "×" && c === 2 ? ["double {n}", "twice {n}"] : o === "×" && c === 3 ? ["triple {n}"] : o === "÷" && PARTW2[c] ? [ptW(c)] : []), ...PH[o]];
  /* every clear way to say it. kind: "ab" an + b · "a(b" a(n + b) · "d+b" n/a + b · "(d" (n + b)/a · "r" b − an. b < 0 takes away */
  function sayW(kind, a, b, l){
    const B = Math.abs(b), pl = b > 0, x = s => fillW(s, a, l), t1 = x(`multiply {n} by {c}`), dv = x("divide {n} by {c}"), an = a === 2 ? `double ${l}` : `${a} times ${l}`, pn = PARTW2[a] ? x(ptW(a)) : null, ad = pl ? `add ${B}` : `take away ${B}`, st = pl ? `add ${B} to ${l}` : `take ${B} away from ${l}`;
    if(kind === "ab") return !b ? phW("×", a).map(x) : a === 1 ? phW(pl ? "+" : "−", B).map(s => fillW(s, B, l)) : [`${t1}, then ${ad}`, `${B} ${pl ? "more" : "less"} than ${an}`, `${an}, ${pl ? "plus" : "minus"} ${B}`, ...(a === 2 ? [`double ${l}, then ${ad}`] : [])];
    if(kind === "a(b") return [`${st}, then multiply by ${a}`, ...(a === 2 ? [`${st}, then double it`] : []), ...(pl ? [`${a === 2 ? "double" : `${a} times`} the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, times ${a}`];
    if(kind === "d+b") return [`${dv}, then ${ad}`, ...(pn ? [`${B} ${pl ? "more" : "less"} than ${pn}`, `${pn}, ${pl ? "plus" : "minus"} ${B}`] : [])];
    if(kind === "(d") return [`${st}, then divide by ${a}`, ...(a === 2 ? [`${st}, then halve it`] : []), ...(pl && pn ? [`${PARTW2[a] === "half" ? "half" : "a " + PARTW2[a]} of the sum of ${l} and ${B}`] : []), `${l} ${pl ? "plus" : "minus"} ${B}, divided by ${a}`];
    return [`take ${an} away from ${B}`, `subtract ${an} from ${B}`, `${B} minus ${an}`].slice(0, 2);   /* "r": b − an */
  }
  /* a sentence at the start of a line, and in a sentence with its letter as a letter */
  const upW = s => /^[a-z] /.test(s) && !/^a (half|third|quarter|fifth|sixth|eighth|tenth)/.test(s) ? s : up1(s), htW = s => String(s).split(/(\b[a-z]\b)/).map((z, i, A) => i % 2 && !(z === "a" && /^ (half|third|quarter|fifth|sixth|eighth|tenth|number|sentence|letter)/.test(A[i + 1] || "")) ? AX(z) : z).join("");
  /*PICS*/

  /* =================== the pictures =================== */
  const ROLE = { x:["#5b21b6", "#7c3aed", "p"], n:["#1e3a8a", "#2563eb", "b"], o:["#9a3412", "#c2410c", "o"] };
  /* what each word does: the letter, a number, or a step */
  function rolW(e, R){ R = R || {}; if(isLf(e)){ e.w.forEach(i => { R[i] = typeof e.v === "number" ? "n" : "x"; }); return R; } e.w.forEach(i => { if(!R[i]) R[i] = "o"; }); rolW(e.a, R); rolW(e.b, R); return R; }
  const RDc = new Map(), rdW = s => { let r = RDc.get(s); if(!r){ r = readW(s); RDc.set(s, r); } return r; };
  /* an expression whose parts glide from A to B, coloured like the words they came from. pur: names that stand for the letter */
  function exK(sp, key, x, y, A, B, t, fs, op, pur){
    const a = layT(A, fs), z = layT(B, fs), ids = new Set([...Object.keys(a.O), ...Object.keys(z.O)]), ax = x - a.W / 2, zx = x - z.W / 2, e = A === B ? 1 : ease(seg(t, .08, .9)), P = {};
    const mk = (s, id) => /^[()]$/.test(s) ? s : /^\^/.test(s) ? s.slice(1) : `[${pur.has(id) ? "p" : /^[+\u2212−×÷]$/.test(s) ? "o" : "b"}]${/^[a-zA-Z]$/.test(s) ? `~${s}~` : s}[/]`;
    ids.forEach(id => { const p = a.O[id], q = z.O[id], w = q || p; let c, o = op; if(p && q){ const far = Math.abs(p.x + ax - q.x - zx) > fs * .9; c = { x:lerp(ax + p.x, zx + q.x, e), y:lerp(p.y, q.y, e) - (far && !q.bar && !p.bar ? Math.sin(Math.PI * e) * fs * .7 * (q.x + zx < p.x + ax ? 1 : -.8) : 0), fs:lerp(p.fs, q.fs, e) }; } else if(p){ c = { x:ax + p.x, y:p.y, fs:p.fs }; o = op * (1 - seg(t, 0, .35)); } else { c = { x:zx + q.x, y:q.y, fs:q.fs }; o = op * seg(t, .5, .95); }
      P[id] = [c.x, y + c.y - (w.bar ? 0 : c.fs * .74), !w.bar && c.y > fs * .3 ? c.fs : 0]; if(o < .01) return;
      if(q && q.bar || !q && p.bar){ const W = p && p.bar && q ? lerp(p.w, q.w, e) : w.w * (p && q ? lerp(.3, 1, e) : 1); if(p && !p.bar) sp.push(txS(key + id + "s", c.x, y + p.y, mk(p.s, id), { fs:p.fs, fix:true, own:true, o:o * (1 - seg(t, .1, .5)) })); sp.push(lnS(key + id, [c.x - W / 2, y + (q ? q.y : p.y)], [c.x + W / 2, y + (q ? q.y : p.y)], ROLE.o[1], { sw:Math.max(1.8, fs * .075), o:o * (p && !p.bar ? seg(t, .3, .8) : 1), z:2 })); return; }
      const sA = p && !p.bar ? mk(p.s, id) : null, sB = q ? mk(q.s, id) : null; if(sA && sB && sA !== sB){ const m = seg(t, .3, .7); if(m < 1) sp.push(txS(key + id + "a", c.x, y + c.y, sA, { fs:c.fs, fix:true, own:true, o:o * (1 - m) })); if(m > 0) sp.push(txS(key + id, c.x, y + c.y, sB, { fs:c.fs, fix:true, own:true, o:o * m })); } else sp.push(txS(key + id, c.x, y + c.y, sB || sA, { fs:c.fs, fix:true, own:true, o })); });
    return P;
  }
  /* the words of a sentence on as many lines as they need: [{ x, y, w }], the middle of each word */
  function linW(T, fs, W){ const sp1 = fs * .3, w = T.map(s => Math.max(txW(s, fs, "ui"), /^[a-z]$/.test(s) ? txW(`~${s}~`, fs) + fs * .2 : 0)), R = [[]]; let x = 0; T.forEach((s, i) => { const g = R[R.length - 1].length && s !== "," ? sp1 : 0; if(s !== "," && x + g + w[i] + (T[i + 1] === "," ? w[i + 1] : 0) > W && R[R.length - 1].length){ R.push([]); x = 0; } R[R.length - 1].push(i); x += (R[R.length - 1].length > 1 && s !== "," ? sp1 : 0) + w[i]; });
    const O = []; let mx = 0; R.forEach((r, k) => { const tot = r.reduce((a, i, j) => a + w[i] + (j && T[i] !== "," ? sp1 : 0), 0); let c = -tot / 2; mx = Math.max(mx, tot); r.forEach((i, j) => { if(j && T[i] !== ",") c += sp1; O[i] = { x:c + w[i] / 2, l:k, w:w[i] }; c += w[i]; }); }); return { O, n:R.length, W:mx }; }
  /* the same number of lines, as even as they can be */
  const balW = (T, fs, W) => { let r = linW(T, fs, W); if(r.n < 2) return r; for(let k = .96; k > .45; k -= .04){ const q = linW(T, fs, W * k); if(q.n > r.n || q.W > W) break; r = q; } return r; };
  /* sentence, threads, expression, strips */
  function wdS(sp, b, A, B, t, o){
    const op = !o || o.o == null ? 1 : o.o, R = rdW(B.s), tr = R.T[B.i || 0], EX = Z => tkW2(tr, { full:Z.full, L:Z.nm ? Z.L : null }), eA = EX(A.x ? A : B), eB = EX(B.x ? B : A), hF = /\[/.test(eA + eB), ro = rolW(tr),
      /* on a low board everything here gets smaller together, and the line to slide along keeps its size */
      u = Math.min(G.u, (b.h - G.u * 3.6 * lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t)) / (hF ? 19 : 14.6)), L = mixL(A.L, B.L, t), l0 = Object.keys(B.L)[0], pur = new Set(Object.keys(ro).filter(i => ro[i] === "x").map(i => "v" + i)), cx = b.x + b.w / 2;
    const txt = Z => R.K.map((k, i) => ro[i] === "x" ? Z.nm ? vs(Z.L[l0], 2) : l0 : k); let fs = Math.min(u * 1.5, b.w / 15), T1 = txt(B), W1 = b.w - u * 2.4, two = f => Math.max(linW(txt(A), f, W1).n, linW(T1, f, W1).n) > 1; if(two(fs)){ let f = fs; while(f > u * 1.16 && two(f)) f *= .97; if(!two(f)) fs = f; } let la = balW(txt(A), fs, W1), lb = balW(T1, fs, W1); while(Math.max(la.n, lb.n) > 2 && fs > u * 1.12){ fs *= .95; la = balW(txt(A), fs, b.w - u * 2.4); lb = balW(T1, fs, b.w - u * 2.4); }
    const nl = Math.max(la.n, lb.n), lh = fs * 1.5, hB = nl * lh + u * .7, y0 = b.y + u * .25, W = lerp(la.W, lb.W, t) + u * 1.8, xo = lerp(A.x ? 1 : 0, B.x ? 1 : 0, t);
    sp.push(rawS("bub", `<path d="M${f1(cx - W / 2 + 10)} ${f1(y0)}H${f1(cx + W / 2 - 10)}q10 0 10 10V${f1(y0 + hB - 10)}q0 10-10 10H${f1(cx - W / 2 + 34)}l-9 8 1-8H${f1(cx - W / 2 + 10)}q-10 0-10-10V${f1(y0 + 10)}q0-10 10-10z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>`, { z:0, o:op }));
    const wy = p => y0 + u * .35 + (p.l + (nl - lerp(la.n, lb.n, t)) / 2) * lh + fs * 1.02, wp = []; let und = "";
    R.K.forEach((k, i) => { const p = la.O[i], q = lb.O[i], x = cx + lerp(p.x, q.x, t), y = lerp(wy(p), wy(q), t), r = ROLE[ro[i]], w = lerp(p.w, q.w, t), a = txt(A)[i], c = T1[i], mk = s => /^[a-z]$/.test(s) && ro[i] === "x" ? `~${s}~` : s, S0 = { fs, cls:ro[i] === "x" && !/\d/.test(c) ? "mt" : "ui", c:r ? r[0] : COL.ink, fix:true, own:true, halo:nl > 1, z:3 }; wp[i] = [x, y];
      if(a !== c && t < 1){ const m = seg(t, .3, .7); if(m < 1) sp.push(txS("wa" + i, x, y, mk(a), Object.assign({}, S0, { cls:/^[a-z]$/.test(a) ? "mt" : "ui", o:op * (1 - m) }))); if(m > 0) sp.push(txS("w" + i, x, y, mk(c), Object.assign({}, S0, { o:op * m }))); } else sp.push(txS("w" + i, x, y, mk(c), Object.assign({}, S0, { o:op })));
      if(r) und += `<line x1="${f1(x - w / 2)}" y1="${f1(y + fs * .26)}" x2="${f1(x + w / 2)}" y2="${f1(y + fs * .26)}" stroke="${r[1]}" stroke-width="2.6" stroke-linecap="round"/>`; });
    sp.push(rawS("und", und, { z:2, o:op }));
    const tg = hF && b.h < u * 23 ? lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t) : 0, gap = u * (b.h < u * 24 ? 1.7 : 2.4) * (1 - .4 * tg), fE = (1 - .18 * tg) * Math.min(u * 2.15, b.w * .92 / Math.max(layT(eA, 1).W, layT(eB, 1).W)), yE = y0 + hB + gap + fE * (hF ? 1.62 : .95);
    if(xo > .01){ const P = exK(sp, "ek", cx, yE, eA, eB, A.x && B.x ? t : 1, fE, op * xo, pur); let g = ""; Object.keys(P).forEach(id => { const i = +id.slice(1); if(!/^[vo]\d/.test(id) || !wp[i]) return; const r = ROLE[ro[i]] || ROLE.o, imp = id[0] === "o" && ro[i] !== "o"; if(imp) return; const [x1, y1] = wp[i], [xq, y2, dn] = P[id], sd = x1 > xq ? 1 : -1, x2 = dn ? xq + sd * dn * .95 : xq, ya = y1 + fs * .36, yb = dn ? y2 : y2 - u * .2; if(yb - ya < 4) return; if(dn){ const xe = xq + sd * dn * .42, ye = y2 + dn * .45; g += `<path d="M${f1(x1)} ${f1(ya)}C${f1(x1)} ${f1(ya + (ye - ya) * .5)} ${f1(x2)} ${f1(ya + (ye - ya) * .45)} ${f1(x2)} ${f1(ye - dn * .5)}Q${f1(x2)} ${f1(ye)} ${f1(xe)} ${f1(ye)}" fill="none" stroke="${r[1]}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; return; } g += `<path d="M${f1(x1)} ${f1(ya)}C${f1(x1)} ${f1(ya + (yb - ya) * .55)} ${f1(x2)} ${f1(yb - (yb - ya) * .55)} ${f1(x2)} ${f1(yb)}" fill="none" stroke="${r[1]}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; }); sp.push(rawS("thr", g, { z:0, o:op * seg(xo, .4, 1) })); }
    const yb = yE + (hF ? fE * 1.15 : fE * .4), bb = { x:b.x, y:yb, w:b.w, h:b.y + b.h - yb }; if(B.rows) brS(sp, bb, A.rows ? A : B, B, t, { o:op * (A.rows ? 1 : t), u });
  }
  /* strips under each other, to scale from the same end. rows:[{ e, v the value beside it, cut into this many parts }], nm: numbers in place of the letter, sl:{ lo, hi } the line to slide along */
  function brS(sp, b, A, B, t, o){
    const u = o && o.u || G.u, op = o && o.o != null ? o.o : 1, L = mixL(A.L, B.L, t), l0 = Object.keys(B.L)[0], N = B.rows.length, same = A.rows.length === N && A.rows.every((r, i) => r.e === B.rows[i].e), so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, same ? t : 1), kr = Math.max(G.u * .72, 9.5), hL = (kr * 2.75 + G.u * 1.6) * so, vR = Math.max(...B.rows.map(r => r.v ? txW("= 10.5", u * 1.05) + u : 0), u * .4), x0 = b.x + u * .8, M = lerp(same ? A.M : B.M, B.M, t), F = Object.assign(nlF(x0, b.x + b.w - vR, 0, 0, M), { s:(b.x + b.w - vR - x0) / M });
    const lb = r => r.lb || r.e, fr = r => /[/{]/.test(lb(r)), lf = r => /^([a-z]|[\d.]+)$/.test(lb(r)), br = r => { const z = pcsA(r.e, L); return z.X.length && z.P.length === 1 ? 1 : 0; }, hl = B.rows.map(r => u * ((lf(r) ? .5 : fr(r) ? 2.75 : 1.85) + br(r) * .95)), upA = A.up == null ? N : A.up, upB = B.up == null ? N : B.up, uN = lerp(upA, upB, t), sum = hl.reduce((a, c) => a + c, 0), sq = clamp((b.h - hL - u * (.4 + 1.1 * N)) / sum, .84, 1); hl.forEach((h, i) => { hl[i] = h * sq; }); const hB = clamp((b.h - hL - sum * sq - u * .4) / N, u * .95, u * 2.3), tot = sum * sq + hB * N + hL; let y = b.y + Math.max(u * .2, (b.h - tot) / 2);
    B.rows.forEach((r, i) => { const rA = same ? A.rows[i] : r, ys = y + hl[i], a1 = clamp(uN - i, 0, 1); if(a1 < .01){ y = ys + hB; return; } const ln = lerp(rA.nl ? 0 : 1, r.nl ? 0 : 1, t); if(!lf(r) && ln > .01) axS(sp, "bl" + i, x0, ys - u * ((fr(r) ? 1.15 : .5) + br(r) * 1.15), B.nm ? putA(lb(r), L) : lb(r), u * 1.15, { a:"start", o:op * a1 * ln });
      const Z = stripS(sp, "s", F, ys, hB, r.e, L, { k:"bs" + i, o:op * a1, num:B.nm }), c = typeof r.cut === "string" ? L[r.cut] : r.cut; if(c){ const w = Z.v * F.s, pw = w / c, k = lerp(rA.cut ? 1 : 0, 1, t) * a1; let g = `<rect x="${f1(x0 + 1)}" y="${f1(ys + 1)}" width="${f1(Math.max(1, pw - 2))}" height="${f1(hB - 2)}" rx="3" fill="#86efac" opacity=".6"/>`; for(let q = 1; q < c - 1e-6; q++){ const xq = f1(x0 + q * pw), mid = Math.abs(q * pw - Z.full * F.s / 2) < u * .7 && Z.P.length === 1 && !Z.X.length, L3 = mid ? [[ys - u * .25, ys + hB * .14], [ys + hB * .86, ys + hB + u * .25]] : [[ys - u * .25, ys + hB + u * .25]]; L3.forEach(z => { g += `<line x1="${xq}" y1="${f1(z[0])}" x2="${xq}" y2="${f1(z[1])}" stroke="${COL.red}" stroke-width="2" stroke-dasharray="4 3"/>`; }); } sp.push(rawS("bc" + i, g, { z:1, o:op * k })); }
      if(r.v){ const x = F.X(Math.max(Z.full, 0)) + u * .5; sp.push(txS("bv" + i, x, ys + hB / 2 + u * .38, `${isInt(r6(Z.v * 100)) ? "=" : "≈"} ${vs(Z.v, 2)}`, { fs:u * 1.08, a:"start", c:COL.ink, fix:true, own:true, o:op * a1 * (rA.v ? 1 : seg(t, .5, 1)) })); } y = ys + hB; });
    if(so > .02){ const S = B.sl || A.sl, FL = Object.assign(nlF(F.X(S.lo), F.X(S.hi), y + kr * 2.75, S.lo, S.hi), {}), kn = lineS(sp, "bsl", FL, { L:{ [l0]:L[l0] }, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F:FL, kn, lo:S.lo, hi:S.hi, st:S.st || 1 }; }
  }

  /* ---------------- two orders ---------------- */
  /* what a chain says at each place: p = { c, b, s, dv }, i = 0 the ± first, 1 the × or ÷ first */
  const odE = (p, i, l) => { const e1 = p.dv ? `${l}/${p.c}` : `${p.c}${l}`, s1 = `${l} ${p.s} ${p.b}`; return i ? [l, e1, `${e1} ${p.s} ${p.b}`] : [l, s1, p.dv ? `{${s1}}/{${p.c}}` : `${p.c}(${s1})`]; }, odO = (p, i) => { const a = `${p.s} ${p.b}`, m = `${p.dv ? "÷" : "×"} ${p.c}`; return i ? [m, a] : [a, m]; };
  function odS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, p = B.p, L = mixL(A.L, B.L, t), l0 = Object.keys(B.L)[0], n = L[l0], hi = B.sl ? B.sl.hi : A.sl ? A.sl.hi : B.hi || B.L[l0], so = lerp(A.sl ? 1 : 0, B.sl ? 1 : 0, t), kr = Math.max(u * .72, 9.5), hL = (kr * 2.75 + u * 1.8) * so, side = b.w > 430, gp = u * 1.4, pw = side ? (b.w - gp) / 2 : b.w, ph = side ? b.h - hL : (b.h - hL - u * .5) / 2, mx = Math.max(hi, B.hi || 0) + (p.s === "+" ? p.b : 0);
    const nm = B.nm ? 1 : 0, rw = lerp(A.rw || 0, B.rw || 0, t), ex = [0, 1].map(i => lerp((A.ex || [0, 0])[i], (B.ex || [0, 0])[i], t)), df = lerp(A.df || 0, B.df || 0, t), up = [0, 1].map(i => lerp(A.up[i], B.up[i], t));
    [0, 1].forEach(i => { const X = b.x + (side ? i * (pw + gp) : 0), Y = b.y + (side ? 0 : i * (ph + u * .5)), E = odE(p, i, l0), O = odO(p, i), hot = B.hot == null || B.hot === i ? 1 : .35, on = op * hot; if(side && i) sp.push(rawS("mid", `<line x1="${f1(X - gp / 2)}" y1="${f1(Y + u * .4)}" x2="${f1(X - gp / 2)}" y2="${f1(Y + ph - u * .4)}" stroke="#cbd5e1" stroke-width="1.6"/>`, { z:0, o:op }));
      /* the chain: where it is after each step */
      const txO = Z => E.map((e, k) => k === 2 && (Z.hd || [])[i] ? "?" : Z.nm ? vs(vA(e, L), 2) : null), aw = f => O.map(z => txW(z, f * .82) + f * 1.1), layO = Z => { const T = txO(Z), wd = f => E.map((e, k) => (T[k] ? txW(T[k], f) : axW(e, f)) + f * .9), tot = f => wd(f).concat(aw(f)).reduce((a, c) => a + c, 0), f = Math.min(u * 1.3, u * 1.3 * (pw - 4) / tot(u * 1.3)); return { T, f, w:wd(f), h:f * (p.dv && !Z.nm && !i ? 2.7 : p.dv && !Z.nm ? 2.5 : 1.85) }; }, zA = layO(A.m === "od" && A.p && A.p.c === p.c && A.p.b === p.b && A.p.s === p.s && A.p.dv === p.dv ? A : B), zB = layO(B), f = lerp(zA.f, zB.f, t), w = zB.w.map((v, k) => lerp(zA.w[k], v, t)), a = aw(f), W = w.concat(a).reduce((s, c) => s + c, 0), h = lerp(zA.h, zB.h, t), mx2 = seg(t, .3, .7), yc = Y + u * .3 + h / 2 + (p.dv ? 0 : 0); let x = X + (pw - W) / 2, g = "";
      E.forEach((e, k) => { const k1 = k === 0 ? 1 : clamp(up[i] - k + 1, 0, 1), last = k === 2; if(k){ const q = O[k - 1], ax = a[k - 1]; if(k1 > .01){ g += `<g opacity="${k1.toFixed(2)}"><line x1="${f1(x + 2)}" y1="${f1(yc)}" x2="${f1(x + ax - 6)}" y2="${f1(yc)}" stroke="${ROLE.o[1]}" stroke-width="2.4"/><path d="M${f1(x + ax - 9)} ${f1(yc - 4.5)}L${f1(x + ax - 2)} ${f1(yc)}L${f1(x + ax - 9)} ${f1(yc + 4.5)}z" fill="${ROLE.o[1]}"/></g>`; sp.push(txS(`oo${i}${k}`, x + ax / 2 - 2, yc - f * .32, q, { fs:f * .82, c:ROLE.o[0], fix:true, own:true, halo:false, z:3, o:on * k1 })); } x += ax; }
        if(k1 > .01){ const o2 = on * seg(k1, .4, 1), hO = z => !z.T[k] && /[/{]/.test(e) ? z.h : z.f * 1.75, hh = lerp(hO(zA), hO(zB), t), one = (z, id, oo) => { if(oo < .01) return; if(z.T[k]) sp.push(txS(`on${id}${i}${k}`, x + w[k] / 2, yc + f * .35, z.T[k], { fs:f, c:z.T[k] === "?" ? COL.red : k ? COL.ink : ROLE.x[0], fix:true, own:true, halo:false, z:4, o:oo })); else axS(sp, `oe${id}${i}${k}`, x + w[k] / 2, yc + f * .33, e, f, { o:oo, halo:false, z:4 }); }; g += `<rect x="${f1(x + 1)}" y="${f1(yc - hh / 2)}" width="${f1(w[k] - 2)}" height="${f1(hh)}" rx="${f1(f * .4)}" fill="${last ? "#fff7ed" : "#fff"}" stroke="${last ? "#c2410c" : "#94a3b8"}" stroke-width="${last ? 2.4 : 1.8}" opacity="${seg(k1, .4, 1).toFixed(2)}"/>`; if(zA.T[k] === zB.T[k]) one(zB, "", o2); else { one(zA, "a", o2 * (1 - mx2)); one(zB, "", o2 * mx2); } } x += w[k]; });
      sp.push(rawS("oc" + i, g, { z:1, o:on }));
      /* the rows */
      const eh = u * (p.dv ? 2.5 : 1.7), yr = Y + u * .5 + h + u * .5, rh = Math.max(u * 2, Y + ph - yr - eh - u * .2), sc = (pw - u * 1.4) / mx, nr = p.dv ? 2 : p.c, bh = Math.min(rh / nr, u * 2.1) * .84, st = bh / .84, y1 = yr + Math.max(0, (rh - nr * st) / 2), x0 = X + u * .5; let r = "";
      const box = (xa, wa, ya, c, ds) => wa < .5 ? "" : `<rect x="${f1(xa + .8)}" y="${f1(ya)}" width="${f1(Math.max(.4, wa - 1.6))}" height="${f1(bh)}" rx="${f1(Math.min(4, wa * .2))}" fill="${ds ? "none" : c[0]}" stroke="${ds ? "#94a3b8" : c[1]}" stroke-width="${ds ? 1.6 : 2}"${ds ? ` stroke-dasharray="4 4"` : ""}/>`, lab = (k, xa, wa, ya, s, c) => { const ff = Math.max(Math.min(9, bh * .8), Math.min(bh * .66, u * 1.1)); if(wa > txW(s, ff) + 2) sp.push(txS(k, xa + wa / 2, ya + bh / 2 + ff * .34, s, { fs:ff, c, fix:true, own:true, halo:false, z:3, o:on * rw })); }, hat = (xa, wa, ya) => { let s = `<rect x="${f1(xa)}" y="${f1(ya)}" width="${f1(wa)}" height="${f1(bh)}" fill="#fff" opacity=".84"/>`; for(let q = 3; q < wa; q += 8) s += `<line x1="${f1(xa + q)}" y1="${f1(ya + bh)}" x2="${f1(xa + Math.min(wa, q + bh * .6))}" y2="${f1(ya + bh - Math.min(bh, (Math.min(wa, q + bh * .6) - q) / .6))}" stroke="#fca5a5" stroke-width="1.3"/>`; return s + `<rect x="${f1(xa + .8)}" y="${f1(ya)}" width="${f1(Math.max(.4, wa - 1.6))}" height="${f1(bh)}" rx="4" fill="none" stroke="${COL.red}" stroke-width="1.8" stroke-dasharray="5 3"/>`; };
      const nx = n * sc, bx = p.b * sc, nl = nm ? `[p]${vs(n, 1)}[/]` : `[p]~${l0}~[/]`, xc = LTC.x, bc = LTC.n, pl = p.s === "+";
      if(!p.dv) for(let q = 0; q < p.c; q++){ const y = y1 + q * st, has = !i || q === 0, extra = !i && q > 0; r += box(x0, nx, y, xc); lab(`rn${i}${q}`, x0, pl || !has ? nx : Math.max(0, nx - bx), y, nl, xc[2]);
        if(pl){ if(has){ r += box(x0 + nx, bx, y, bc); if(extra && df > .02) r += `<rect x="${f1(x0 + nx - 1)}" y="${f1(y - 1.5)}" width="${f1(bx + 2)}" height="${f1(bh + 3)}" rx="5" fill="none" stroke="#ea580c" stroke-width="3.4" opacity="${df.toFixed(2)}"/>`; lab(`rb${i}${q}`, x0 + nx, bx, y, String(p.b), bc[2]); } else r += `<g opacity="${(.35 + .65 * df).toFixed(2)}">${box(x0 + nx, bx, y, bc, 1)}</g>`; }
        else if(has){ r += hat(x0 + nx - bx, bx, y); if(extra && df > .02) r += `<rect x="${f1(x0 + nx - bx - 1)}" y="${f1(y - 1.5)}" width="${f1(bx + 2)}" height="${f1(bh + 3)}" rx="5" fill="none" stroke="#ea580c" stroke-width="3.4" opacity="${df.toFixed(2)}"/>`; lab(`rb${i}${q}`, x0 + nx - bx, bx, y, `−${p.b}`, COL.red); } }
      else { const ya = y1, yb = y1 + st, cut = (x1, w1, y) => { let s = `<rect x="${f1(x1 + 1)}" y="${f1(y + 1)}" width="${f1(Math.max(1, w1 / p.c - 2))}" height="${f1(bh - 2)}" rx="3" fill="#86efac" opacity=".6"/>`; for(let q = 1; q < p.c; q++){ const xq = q * w1 / p.c, ln = (!i && !pl ? nx - bx : nx) / 2; (Math.abs(xq - ln) < u * .7 ? [[y - 3, y + bh * .13], [y + bh * .87, y + bh + 3]] : [[y - 3, y + bh + 3]]).forEach(z => { s += `<line x1="${f1(x1 + xq)}" y1="${f1(z[0])}" x2="${f1(x1 + xq)}" y2="${f1(z[1])}" stroke="${COL.red}" stroke-width="2" stroke-dasharray="4 3"/>`; }); } return s; };
        r += box(x0, nx, ya, xc); lab(`rn${i}0`, x0, !i && !pl ? Math.max(0, nx - bx) : nx, ya, nl, xc[2]); if(!i){ if(pl){ r += box(x0 + nx, bx, ya, bc); lab(`rb${i}0`, x0 + nx, bx, ya, String(p.b), bc[2]); } else { r += hat(x0 + nx - bx, bx, ya); lab(`rb${i}0`, x0 + nx - bx, bx, ya, `−${p.b}`, COL.red); } const w1 = nx + (pl ? bx : -bx); r += cut(x0, w1, ya) + box(x0, w1 / p.c, yb, ["#bbf7d0", "#15803d"]); }
        else { r += cut(x0, nx, ya) + box(x0, nx / p.c, yb, ["#bbf7d0", "#15803d"]); if(pl){ r += box(x0 + nx / p.c, bx, yb, bc); lab(`rb${i}1`, x0 + nx / p.c, bx, yb, String(p.b), bc[2]); } else { r += hat(x0 + nx / p.c - bx, bx, yb); lab(`rb${i}1`, x0 + nx / p.c - bx, bx, yb, `−${p.b}`, COL.red); } } }
      sp.push(rawS("or" + i, r, { z:1, o:on * rw }));
      if(ex[i] > .01){ const f2 = Math.min(u * 1.35, pw * .9 / axW(E[2] + " = 100", 1)), v = vA(E[2], L), vl = lerp(A.nm || A.val ? 1 : 0, nm || B.val ? 1 : 0, t), s2 = `${isInt(r6(v * 100)) ? "=" : "≈"} ${vs(v, 2)}`, w2 = axW(E[2], f2) + (txW(s2, f2) + f2 * .3) * vl, y2 = Y + ph - eh * .28 - (p.dv ? u * .25 : 0), q = axS(sp, "ox" + i, X + (pw - w2) / 2, y2, E[2], f2, { a:"start", o:on * ex[i] }); if(vl > .01) sp.push(txS("ov" + i, q.x1 + f2 * .3, y2, s2, { fs:f2, a:"start", c:COL.ans, fix:true, own:true, o:on * ex[i] * vl })); } });
    if(so > .02){ const S = B.sl || A.sl, w = Math.min(b.w - u * 3, u * 30), FL = nlF(b.x + (b.w - w) / 2, b.x + (b.w + w) / 2, b.y + b.h - u * 1.7, S.lo, S.hi), kn = lineS(sp, "osl", FL, { L:{ [l0]:n }, o:op * seg(so, .4, 1), hand:!G.card && B.hand }); if(!G.card && t >= 1 && B.sl) G.sl = { F:FL, kn, lo:S.lo, hi:S.hi, st:S.st || 1 }; }
  }

  /* ---------------- sentences on cards ---------------- */
  function scS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, N = B.S.length, cols = b.w < 260 ? 1 : 2, R = Math.ceil(N / cols), g = u * .8, cw = Math.min((b.w - g * (cols - 1)) / cols, u * 17), ch = Math.min((b.h - g * (R - 1)) / R, u * 8.6), x0 = b.x + (b.w - cw * cols - g * (cols - 1)) / 2, y0 = b.y + Math.max(0, (b.h - ch * R - g * (R - 1)) / 2), vo = lerp(A.V ? 1 : 0, B.V ? 1 : 0, t), V = B.V || A.V, L = B.V ? B.L : A.L, eo = lerp(A.X ? 1 : 0, B.X ? 1 : 0, t), XE = B.X || A.X, cap = Math.max(V ? 1 : 0, XE ? 1 : 0);
    let fs = Math.min(u * 1.12, cw / 9.5); const W = cw - u * 1.6, words = s => upW(s).split(/\s+|(?=,)/), lay = f => B.S.map(s => balW(words(s), f, W)), room = ch - u * (cap ? 3.5 : 2) ; let Q = lay(fs); for(let i = 0; i < 9 && Math.max(...Q.map(q => q.n)) * fs * 1.32 > room; i++){ fs *= .94; Q = lay(fs); }
    B.S.forEach((s, i) => { const x = x0 + (i % cols) * (cw + g), y = y0 + Math.floor(i / cols) * (ch + g), out = lerp((A.out || []).includes(i) ? 1 : 0, (B.out || []).includes(i) ? 1 : 0, t), hi = lerp(A.hi === i ? 1 : 0, B.hi === i ? 1 : 0, t), on = op * (1 - .62 * out), T = words(s), q = Q[i], hT = q.n * fs * 1.32, yt = y + u * 1.25 + (room - hT) / 2 + fs * .98, lr = s.match(/\b[a-z]\b/g) || [];
      sp.push(rawS("sc" + i, `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(cw)}" height="${f1(ch)}" rx="${f1(u * .6)}" fill="${hi > .5 ? "#fff7ed" : "#fff"}" stroke="${hi > .5 ? "#ea580c" : "#94a3b8"}" stroke-width="${hi > .5 ? 3.2 : 2}"/><rect x="${f1(x + u * .4)}" y="${f1(y + u * .35)}" width="${f1(u * 1.45)}" height="${f1(u * 1.3)}" rx="${f1(u * .35)}" fill="#ede9fe"/>`, { z:1, o:on }), txS("sl" + i, x + u * 1.12, y + u * 1.32, "ABCD"[i], { fs:u * .95, cls:"ui", c:"#5b21b6", fix:true, own:true, halo:false, z:3, o:on }));
      T.forEach((w, j) => { const p = q.O[j], L1 = /^[a-z]$/.test(w) && w !== "a" || w === "a" && !/^(half|third|quarter|fifth|sixth|eighth|tenth)$/.test(T[j + 1] || ""); sp.push(txS(`st${i}_${j}`, x + cw / 2 + p.x, yt + p.l * fs * 1.32, L1 && w.length === 1 && /[a-z]/.test(w) ? `~${w}~` : w, { fs, cls:L1 && /^[a-z]$/.test(w) ? "mt" : "ui", c:L1 && /^[a-z]$/.test(w) ? ROLE.x[0] : COL.ink, fix:true, own:true, halo:false, z:3, o:on })); });
      if(V && vo > .01 && V[i] != null){ const v = vA(V[i], L); sp.push(txS("sv" + i, x + cw / 2, y + ch - u * .75, `${isInt(r6(v * 100)) ? "" : "≈ "}${vs(v, 2)}`, { fs:u * 1.35, c:COL.ans, fix:true, own:true, halo:false, z:3, o:on * vo * (XE ? 1 - eo : 1) })); }
      if(XE && eo > .01) axS(sp, "sx" + i, x + cw / 2, y + ch - u * (hasF2(XE[i]) ? 1.15 : .75), XE[i], u * 1.25, { o:on * eo, halo:false }); });
  }
  const hasF2 = e => /[/{]/.test(e);

  /* ---------------- a pattern: a column for each n ---------------- */
  /* a and b for an + b, or p = 2 for n² */
  const coP = (e, l) => { const f = n => vA(e, { [l]:n }), b0 = f(0), a = f(1) - b0, q = /\^2/.test(e); return { a:q ? 0 : r6(a), b:r6(b0), q, f }; };
  function ptS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, l = B.l || "n", P = B.E.length, gp = u * 1.3, side = P === 1 || b.w > 300, pw = (b.w - gp * (P - 1)) / P, N = B.N, far = B.far || A.far, fo = lerp(A.far ? 1 : 0, B.far ? 1 : 0, t), up = lerp(A.up == null ? A.N : A.up, B.up == null ? N : B.up, t), df = lerp(A.df ? 1 : 0, B.df ? 1 : 0, t), C = B.E.map(e => coP(e, l)), tops = Z => Math.max(...B.E.map((e, i) => Math.max(...Array.from({ length:N }, (_, k) => k + 1).concat(Z.far ? [Z.far] : []).map(n => C[i].a < 0 ? C[i].b : C[i].f(n))))), neg = Math.max(0, ...C.map(c => c.a >= 0 ? -c.b : 0));
    const hT = u * 2, hN = u * 1.5, hD = u * 1.75 * (B.df || A.df ? Math.max(df, B.df && A.df ? 1 : df) : 0), H = b.h - hT - hN - hD - u * 1.5, sc = lerp(H / (tops(A) + neg), H / (tops(B) + neg), t), yb = b.y + hT + u * 1.2 + H - neg * sc;
    B.E.forEach((e, i) => { const X = b.x + i * (pw + gp), c = C[i], slots = N + (far ? 1.7 * fo : 0), lm = u * (P === 1 ? 2.2 : .2), cw = Math.min((pw - lm) / slots, u * 4), W = cw * slots, x1 = X + lm + Math.max(0, (pw - lm - W) / 2), bw = cw * .74, hot = B.hot == null || B.hot === i ? 1 : .4, on = op * hot; let g = `<line x1="${f1(x1 - 3)}" y1="${f1(yb)}" x2="${f1(x1 + W + 3)}" y2="${f1(yb)}" stroke="${COL.line}" stroke-width="2.4" stroke-linecap="round"/>`;
      axS(sp, "pe" + i, P === 1 ? b.x + b.w / 2 : X + pw / 2, b.y + u * 1.5, e, u * (P === 1 ? 1.7 : 1.35), { o:on });
      const nY = yb + neg * sc + u * 1.3, col = (n, x, a, key) => { if(a < .01) return; const v = c.f(n), R = [], h1 = Math.max(1, sc); let y = yb; const rct = (y0, h, f, s, ds, z) => `<rect x="${f1(x + .8)}" y="${f1(y0)}" width="${f1(bw - 1.6)}" height="${f1(Math.max(.6, h - 1.2))}" rx="${f1(Math.min(3, h * .2))}" fill="${f}" stroke="${s}" stroke-width="${h < 5 ? 1 : 1.8}"${ds ? ` stroke-dasharray="4 3"` : ""}/>`; let s = "";
          if(c.q){ for(let k = 0; k < n; k++){ y -= n * sc; s += rct(y, n * sc, LTC.x[0], LTC.x[1]); } }
          else if(c.a < 0){ s += rct(yb - c.b * sc, c.b * sc, LTC.n[0], LTC.n[1]); let q = yb - c.b * sc; for(let k = 0; k < n; k++){ s += rct(q, -c.a * sc, "#fff5f5", "#dc2626", 1); q += -c.a * sc; } y = yb - v * sc; }
          else { if(c.b > 0){ y -= c.b * sc; s += rct(y, c.b * sc, LTC.n[0], LTC.n[1]); } if(c.b < 0){ s += ""; y -= c.b * sc; } const y9 = y; for(let k = 0; k < n; k++){ y -= c.a * sc; s += rct(y, c.a * sc, LTC.x[0], LTC.x[1]); } if(c.b < 0){ s += `<rect x="${f1(x + .8)}" y="${f1(yb)}" width="${f1(bw - 1.6)}" height="${f1(-c.b * sc)}" fill="#fff5f5" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 3"/>`; }
            if(df > .02 && n > 1 && n <= N) s += `<rect x="${f1(x - 1)}" y="${f1(y - 1)}" width="${f1(bw + 2)}" height="${f1(c.a * sc + 1)}" rx="4" fill="none" stroke="#ea580c" stroke-width="3" opacity="${df.toFixed(2)}"/>`; }
          if(c.a < 0 && df > .02 && n > 1 && n <= N) s += `<rect x="${f1(x - 1)}" y="${f1(yb - v * sc + c.a * sc)}" width="${f1(bw + 2)}" height="${f1(-c.a * sc)}" rx="4" fill="none" stroke="#ea580c" stroke-width="3" opacity="${df.toFixed(2)}"/>`;
          sp.push(rawS("pc" + key, s, { z:1, o:on * a })); const bl = (k, y0, h, t, col) => { const ff = Math.min(h * .74, u * .92, bw * .5); if(ff >= 8.8) sp.push(txS(`pb${key}${k}`, x + bw / 2, y0 + h / 2 + ff * .35, t, { fs:ff, c:col, fix:true, own:true, halo:false, z:3, o:on * a * (P === 1 ? 1 : 0) })); };
          if(P === 1){ if(c.q){ for(let k = 0; k < n; k++) bl(k, yb - (k + 1) * n * sc, n * sc, String(n), LTC.x[2]); } else if(c.a < 0){ sp.push(txS("pbt" + key, x + bw / 2, yb - c.b * sc - u * .35, vs(c.b), { fs:Math.min(u * .92, bw * .5), c:LTC.n[1], fix:true, own:true, halo:false, z:3, o:on * a })); for(let k = 0; k < n; k++) bl(k, yb - c.b * sc - c.a * sc * k, -c.a * sc, `−${vs(-c.a)}`, "#b91c1c"); } else { if(c.b > 0) bl("b", yb - c.b * sc, c.b * sc, vs(c.b), LTC.n[2]); if(c.b < 0) bl("b", yb, -c.b * sc, `−${vs(-c.b)}`, "#b91c1c"); if(c.a > 1) for(let k = 0; k < n; k++){ const y0 = yb - (c.b + (k + 1) * c.a) * sc; bl(k, y0, Math.min(c.a * sc, Math.max(1, yb - y0)), vs(c.a), LTC.x[2]); } } } const inB = c.a < 0 && v * sc > u * 1.5, fv = Math.min(u * 1.12, cw * (n > N ? 1.6 : 1) / Math.max(1, String(v).length) * 1.45); const hid = (B.hid || []).includes(n); sp.push(txS("pv" + key, x + bw / 2, c.a < 0 ? inB ? yb - v * sc + fv * 1.05 : yb - v * sc - u * .3 : Math.min(y, yb) - u * .45, hid ? "?" : vs(v, 2), { fs:fv, c:hid ? COL.red : COL.ans, fix:true, own:true, z:4, o:on * a })); };
      for(let n = 1; n <= N; n++){ const x = x1 + (n - 1) * cw + (cw - bw) / 2, a = clamp(up - n + 1, 0, 1); sp.push(txS(`pn${i}_${n}`, x + bw / 2, nY, String(n), { fs:Math.min(u * 1.05, cw * .64), c:B.at === n ? "#c2410c" : COL.muted, fix:true, own:true, halo:false, z:2, o:on })); col(n, x, a, `${i}_${n}`);
        if(df > .02 && n < N && !c.q){ const xa = x + bw / 2, xb = xa + cw, ya = nY + u * .35; sp.push(rawS(`pd${i}_${n}`, `<path d="M${f1(xa + 3)} ${f1(ya)}Q${f1((xa + xb) / 2)} ${f1(ya + u * .9)} ${f1(xb - 3)} ${f1(ya)}" fill="none" stroke="#ea580c" stroke-width="1.8"/>`, { z:1, o:on * df }), txS(`pt${i}_${n}`, (xa + xb) / 2, ya + u * 1.35, `${c.a < 0 ? "−" : "+"}${vs(Math.abs(c.a))}`, { fs:Math.min(u * .95, cw * .5), c:"#c2410c", fix:true, own:true, halo:false, z:2, o:on * df })); }
        if(df > .02 && n < N && c.q){ const xa = x + bw / 2, xb = xa + cw, ya = nY + u * .35; sp.push(rawS(`pd${i}_${n}`, `<path d="M${f1(xa + 3)} ${f1(ya)}Q${f1((xa + xb) / 2)} ${f1(ya + u * .9)} ${f1(xb - 3)} ${f1(ya)}" fill="none" stroke="#ea580c" stroke-width="1.8"/>`, { z:1, o:on * df }), txS(`pt${i}_${n}`, (xa + xb) / 2, ya + u * 1.35, `+${vs(c.f(n + 1) - c.f(n))}`, { fs:Math.min(u * .95, cw * .5), c:"#c2410c", fix:true, own:true, halo:false, z:2, o:on * df })); } }
      if(far && fo > .02){ const x = x1 + (N + .7) * cw + (cw - bw) / 2; sp.push(txS("pf" + i, x1 + (N + .35) * cw, nY, "…", { fs:u * 1.1, c:COL.muted, fix:true, own:true, halo:false, z:2, o:on * fo }), txS("pfn" + i, x + bw / 2, nY, String(far), { fs:Math.min(u * 1.05, cw * .64), c:"#c2410c", fix:true, own:true, halo:false, z:2, o:on * fo })); col(far, x, fo, `f${i}`); }
      if(P === 1) sp.push(txS("pnl", x1 - u * .5, nY, `[p]~${l}~[/] =`, { fs:u, a:"end", c:COL.muted, fix:true, own:true, halo:false, z:2, o:on }));
      sp.push(rawS("pa" + i, g, { z:2, o:on })); });
  }

  /* ---------------- so many of one for each of another ---------------- */
  /* { m:"tt", c:6, L:{ t:2 }, q:1 the number of students isn’t said yet, x:1 the equation } */
  const manS = (x, y, h, c) => `<ellipse cx="${f1(x)}" cy="${f1(y - h * .74)}" rx="${f1(h * .19)}" ry="${f1(h * .189)}" fill="${c[1]}"/><path d="M${f1(x - h * .25)} ${f1(y)}v${f1(-h * .3)}q0-${f1(h * .2)} ${f1(h * .25)}-${f1(h * .2)}t${f1(h * .25)} ${f1(h * .2)}v${f1(h * .3)}z" fill="${c[1]}"/>`;
  function ttS(sp, b, A, B, t, o){
    const u = G.u, op = !o || o.o == null ? 1 : o.o, c = B.c, T = lerp(A.L.t, B.L.t, t), mx = Math.max(A.L.t, B.L.t), hE = u * 5.6, rh = Math.min((b.h - hE) / Math.max(2, mx), u * 4.6), h = Math.min(rh * .78, b.w / (c + 3.2) * .95), stp = h * .98, W = h * 1.5 + c * stp, x0 = b.x + (b.w - W) / 2, y0 = b.y + Math.max(0, (b.h - hE - rh * mx) / 2);
    for(let i = 0; i < mx; i++){ const on = clamp(T - i, 0, 1), y = y0 + rh * i + rh * .86; if(on < .01) continue; let g = `<rect x="${f1(x0 - h * .15)}" y="${f1(y - h * 1.02)}" width="${f1(h * .95)}" height="${f1(h * 1.12)}" rx="8" fill="${LTC.x[0]}"/><rect x="${f1(x0 + h * 1.1)}" y="${f1(y - h * 1.02)}" width="${f1(c * stp + h * .2)}" height="${f1(h * 1.12)}" rx="8" fill="${LTC.y[0]}"/>${manS(x0 + h * .32, y, h * .95, LTC.x)}`; for(let k = 0; k < c; k++) g += manS(x0 + h * 1.2 + (k + .5) * stp, y, h * .8, LTC.y); sp.push(rawS("tt" + i, g, { z:1, o:op * on })); }
    const y1 = y0 + rh * mx + u * 1.7, xo = lerp(A.x ? 1 : 0, B.x ? 1 : 0, t), q = B.q ? "?" : vs(c * B.L.t), f = u * 1.25; sp.push(txS("ttl", b.x + b.w * .3, y1, `teachers: [p]~t~[/] = ${vs(B.L.t)}`, { fs:f, fix:true, own:true, o:op }), txS("tts" + (B.q ? "q" : ""), b.x + b.w * .7, y1, `students: [t]~s~[/] = ${q}`, { fs:f, fix:true, own:true, o:op }));
    if(xo > .01) axS(sp, "ttx", b.x + b.w / 2, y1 + u * 2.9, `s = ${c}t`, u * 2.1, { o:op * xo });
  }


  /* =====================================================================
     WORDS AND SMALL PARTS
     ===================================================================== */
  const until = (f, ok, alt) => { for(let i = 0; i < 600; i++){ const q = f(); if(q && ok(q)) return q; } return alt; };
  const hsh = s => { let h = 7; for(const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, near = (a, b) => Math.abs(a - b) < 1e-9, up1 = z => z.charAt(0).toUpperCase() + z.slice(1);
  /* a short sum stays on one line */
  const nwS = h => String(h).split(/(<[^>]*>)/).map(z => z[0] === "<" ? z : z.replace(/\d[\d\u202F.]*(?: [+\u2212×÷=] \d[\d\u202F.]*)+/g, m => m.length < 21 ? `<span class="nw0">${m}</span>` : m.replace(/ = (?=[^=]*$)/, " =\u00a0"))).join("");
  /* a prediction that is only judged later: the first choice is the right one */
  const callQ = (q, L, o) => ({ q, opts:L.map((z, i) => ["abc"[i], z]), ok:"a", hold:true, why:{}, ...(o || {}) });
  /* an equation, or two sides that aren’t the same; with numbers put in when L is there */
  const EQA = (l, r, L) => { const ok = L ? near(vA(l, L), vA(r, L)) : true; return `<span class="nw eqn eqE"><span class="nw0">${axH0(L ? putA(l, L) : AT(l))} ${ok ? "=" : "≠"}</span> <span class="nw0">${axH0(L ? putA(r, L) : AT(r))}</span></span>`; };
  /* worked out: 3n with 5 in it is 3 × 5 = 15 */
  /* a value that has to be rounded is written with ≈ on its own, and with “about” in a sentence */
  const exV = (v, dp) => isInt(r6(v * Math.pow(10, dp == null ? 2 : dp))), eqV = (v, dp) => exV(v, dp) ? `= ${vs(v, dp)}` : `≈ ${vs(v, dp)}`, abV = (v, dp) => exV(v, dp) ? vs(v, dp) : `about ${vs(v, dp)}`;
  const wkA = (e, L, dp) => `<span class="nw eqn eqE"><span class="nw0">${axH0(putA(e, L))}</span> <span class="nw0">${eqV(vA(e, L), dp == null ? 2 : dp)}</span></span>`, isV = (l, v) => `${AX(l)} is ${vs(v, 2)}`, when = L => Object.keys(L).map(l => isV(l, L[l])).join(" and ");
  const NW = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], wd = n => NW[n] || String(n), LETS = ["n", "x", "k", "t", "y", "w", "m", "h"], alph = l => "abcdefghijklmnopqrstuvwxyz".indexOf(l) + 1, nth = n => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : { 1:"st", 2:"nd", 3:"rd" }[n % 10] || "th"}`;
  const xx = (s, l) => s.replace(/n/g, l);
  /* a sentence with its maths between backticks; l is the letter that stands in for n */
  const mt = (s, l) => String(s).replace(/`([^`]+)`/g, (m, e) => AX(l ? xx(e, l) : e)), LX = l => AX(l), /* the numbers put in, in front of a line of working, and one side of an equation worked out */
    WN = L => `<span class="wnC">${Object.keys(L).map(k => EQA(k, vs(L[k], 2))).join(", ")}</span>`, sdW = (e, L) => /^[a-zA-Z]$/.test(e) ? `${AX(e)} is ${vs(L[e], 2)}` : wkA(e, L), lowS = s => /^[A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

  /* =====================================================================
     THE QUESTIONS. A sentence is always read by readW (relate/words.js), so what it means is never typed in twice
     1  { k:"say", s, L, N } a sentence, and the number to try first · { k:"sty", i } a story · { k:"stt", c } students and teachers
     2  { k:"od", c, b, s:"+" | "−", dv, L, n } the same two steps in two orders · { k:"am", c, b, dv, L, n } words that can be read in two ways · { k:"tr", i } think of a number
     3  { k:"oc", S:[4 sentences], x, L, N } which one is different? · { k:"uc", S, x, L } which one isn’t clear? · { k:"fs", i } which story fits?
     4  { k:"pt", e, L, T } a pattern, and a number that may be in it · { k:"cp", i } three patterns
     ===================================================================== */
  /* a story: t what happens, a what is asked, s the short way to say it, n the first number, w what the letter is (right, then two wrong with reasons), p a part and what it is */
  const STY = [
    { L:"k", N:10, t:"A taxi costs $4 to get in, then $2 for each kilometre. The trip is `k` kilometres.", a:"What does the trip cost, in dollars?", s:"4 more than 2 times k", w:["The number of kilometres", ["Kilometres", "`k` is a number: how many kilometres there are."], ["The cost of one kilometre", "That is $2, and it doesn’t change."]], p:["2k", "The dollars for the distance", ["The first 2 kilometres", "It is $2 for every kilometre, not only the first 2."], ["The cost of getting in", "That is the 4."]], bad:["6k", "Then the $4 would be paid again for every kilometre."] },
    { L:"c", N:20, t:"Jo has `c` cards. Kim has 5 fewer than double that.", a:"How many cards does Kim have?", s:"5 less than double c", w:["The number of cards Jo has", ["Cards", "`c` is a number: how many cards Jo has."], ["The number of cards Kim has", "That is what you are asked for. `c` is Jo’s number."]], p:["2c", "Double the number of cards Jo has", ["2 cards", "`2c` is 2 groups of `c`. When Jo has 20 cards, it is 40."], ["The number of cards Kim has", "Kim has 5 fewer than that."]], bad:["5 − 2c", "That starts with 5 and takes away double. Kim has 5 fewer than double."] },
    { L:"n", N:20, t:"A rope is `n` metres long. 2 metres are cut off, and the rest is cut into 3 equal pieces.", a:"How long is each piece, in metres?", s:"take 2 away from n, then divide by 3", w:["The number of metres in the whole rope", ["The number of pieces", "There are 3 pieces. `n` is how long the rope was."], ["Metres", "`n` is a number: how many metres."]], p:["n − 2", "The length that is left, in metres", ["The 2 metres cut off", "That is the 2. `n − 2` is what stays."], ["The length of one piece, in metres", "It hasn’t been divided by 3 yet."]], bad:["n − 2/3", "Only the 2 is divided there. All of what is left is cut into 3."] },
    { L:"n", N:20, t:"4 friends share `n` strawberries equally. Then each one eats 2.", a:"How many does each friend have left?", s:"divide n by 4, then take away 2", w:["The number of strawberries at the start", ["Strawberries", "`n` is a number: how many strawberries there are."], ["How many each friend gets", "That is `n/4`. `n` is all of them, before they are shared."]], p:["n/4", "How many each friend gets", ["How many are eaten", "Each friend eats 2."], ["How many friends there are", "There are 4 friends."]], alt:"There, 2 are eaten before they are shared. Here each friend eats 2 after.", bad:["4/n − 2", "That shares 4 among `n`. Here it is the `n` strawberries that are shared."] },
    { L:"p", N:5, t:"Tickets cost $8 each. A group of `p` people gets $10 off the total.", a:"What does the group pay, in dollars?", s:"10 less than 8 times p", w:["The number of people", ["People", "`p` is a number: how many people there are."], ["The price of one ticket", "That is $8."]], p:["8p", "The dollars for all the tickets, before the $10 comes off", ["8 people", "There are `p` people, at $8 each."], ["What the group pays", "$10 still has to come off."]], alt:"That takes away 10 people, not $10.", bad:["10 − 8p", "That starts with $10, and takes the tickets off it."] },
    { L:"h", N:4, t:"A candle is 20 cm tall. It burns down 3 cm each hour, for `h` hours.", a:"How tall is it then, in centimetres?", s:"take 3 times h away from 20", w:["The number of hours", ["Hours", "`h` is a number: how many hours it burns."], ["The height of the candle", "That is what you are asked for. It starts at 20."]], p:["3h", "The centimetres that have burned away", ["The height that is left", "That is `20 − 3h`."], ["3 hours", "It is 3 cm for each of `h` hours."]], bad:["17h", "Take 3 from 20 first, and the candle would grow with every hour. Try 4: it would be 68 cm tall."] },
    { L:"n", N:10, t:"Ravi swims `n` laps. Mei swims 4 more than 3 times that many.", a:"How many laps does Mei swim?", s:"4 more than 3 times n", w:["The number of laps Ravi swims", ["Ravi", "`n` is a number: how many laps he swims. It isn’t Ravi."], ["The number of laps Mei swims", "That is what you are asked for. `n` is Ravi’s number."]], p:["3n", "3 times Ravi’s number of laps", ["3 laps", "It is 3 groups of `n`. When Ravi swims 10, it is 30."], ["The number of laps Mei swims", "She swims 4 more than that."]], bad:["7n", "4 laps are added once. When Ravi swims 10, that would make 70 for Mei."] },
    { L:"w", N:5, t:"A rectangle is `w` cm wide. Its length is 3 cm less than 4 times its width.", a:"How long is it, in centimetres?", s:"3 less than 4 times w", w:["The number of centimetres across", ["The rectangle’s length", "That is what you are asked for. `w` is how wide it is."], ["Width", "`w` is a number: how many centimetres wide it is."]], p:["4w", "4 times the width, in centimetres", ["4 centimetres", "It is 4 groups of `w`. When `w` is 5, it is 20."], ["The length", "The length is 3 cm less than that."]], bad:["3 − 4w", "That starts with 3 and takes away 4 widths."] }
  ];
  /* think of a number. o: what to do · e it, written for n · r: the strips, one for each step · z: [what you end with, words] */
  const TRK = [
    { o:["Add 3.", "Double it.", "Take away 6."], e:"2(n + 3) − 6", mid:["n + 3", "2(n + 3)", "2(n + 3) − 6"], r:["n", "n + 3", "n + n + 3 + 3", "n + n + 3 + 3 − 3 − 3"], end:"2n", say:"It ends on double the number you started with", no:[["It always ends on 10", "Only when you start with 5."], ["It ends on 5 more than you started with", "That is true of 5. Look at the other one."]], why:["The 3 is doubled as well, and that 6 comes off again", ["All the steps undo each other", "Then you would end where you started. The doubling isn’t undone."], ["It worked with 2 numbers, so it always will", "Two numbers that work aren’t every number. The strips show why."]], bad:[["2n + 3 − 6", "That doubles only the `n`. The 3 is there before the doubling."], ["n + 3 × 2 − 6", "There, only the 3 is doubled."]], A:[5, 8] },
    { o:["Double it.", "Add 10.", "Halve it.", "Take away the number you started with."], e:"{2n + 10}/{2} − n", mid:["2n", "2n + 10", "{2n + 10}/{2}", "{2n + 10}/{2} − n"], r:["n", "n + n + 10", "n + 5", "5 + n − n"], end:"5", say:"It always ends on 5", no:[["It ends on the number you started with", "You started with two different numbers. Where did each one end?"], ["It ends on 10 less than you started with", "Work out both again. Where does each one end?"]], why:["Halving leaves your number and 5. Then your number is taken away", ["Doubling and adding 10 always makes 5", "Doubling 3 and adding 10 makes 16."], ["It worked with 2 numbers, so it always will", "Two numbers that work aren’t every number. The strips show why."]], bad:[["2n + 10/2 − n", "That halves only the 10. All of it is halved."], ["{2n + 10 − n}/{2}", "The number you started with comes off at the end, after the halving."]], A:[3, 8] },
    { o:["Multiply by 3.", "Add 12.", "Divide by 3.", "Take away 4."], e:"{3n + 12}/{3} − 4", mid:["3n", "3n + 12", "{3n + 12}/{3}", "{3n + 12}/{3} − 4"], r:["n", "n + n + n + 12", "n + 4", "n + 4 − 4"], end:"n", say:"It ends on the number you started with", no:[["It always ends on 5", "Only when you start with 5."], ["It ends on 4 less than you started with", "Work out both again. Where does each one end?"]], why:["Dividing by 3 leaves your number and 4. Then the 4 comes off", ["Multiplying by 3 undoes dividing by 3, so the 12 doesn’t matter", "The 12 is divided too. That is where the 4 comes from."], ["It worked with 2 numbers, so it always will", "Two numbers that work aren’t every number. The strips show why."]], bad:[["3n + 12/3 − 4", "That divides only the 12. All of it is divided."], ["{3n + 12 − 4}/{3}", "The 4 comes off after the dividing."]], A:[5, 2] },
    { o:["Add 4.", "Multiply by 3.", "Take away 12."], e:"3(n + 4) − 12", mid:["n + 4", "3(n + 4)", "3(n + 4) − 12"], r:["n", "n + 4", "n + n + n + 4 + 4 + 4", "n + n + n + 4 + 4 + 4 − 4 − 4 − 4"], end:"3n", say:"It ends on 3 times the number you started with", no:[["It ends on 4 more than you started with", "That is true of 2. Look at the other one."], ["It ends on the number you started with", "2 and 5 don’t end on 2 and 5."]], why:["The 4 is multiplied by 3 as well, and that 12 comes off again", ["Adding 4 and taking away 12 is taking away 8", "The 4 is multiplied by 3 before the 12 comes off."], ["It worked with 2 numbers, so it always will", "Two numbers that work aren’t every number. The strips show why."]], bad:[["3n + 4 − 12", "That multiplies only the `n`. The 4 is there before the multiplying."], ["n + 4 × 3 − 12", "There, only the 4 is multiplied."]], A:[2, 5] }
  ];
  /* which story fits? the first is right; the others say what they really are */
  const FS = [
    { e:"2(n + 3)", L:"n", N:5, S:["2 bags, each with `n` apples and 3 pears. How many pieces of fruit?", ["2 bags of `n` apples, and 3 loose pears. How many pieces of fruit?", "2n + 3", "The 3 pears are there only once."], ["`n` bags, each with 2 apples and 3 pears. How many pieces of fruit?", "5n", "Every bag has 5 pieces of fruit, and there are `n` bags."]], q:"What is `n` here?", a:["The number of apples in one bag", ["Apples", "It is a number: how many apples there are in a bag."], ["The number of bags", "There are 2 bags."]] },
    { e:"4n + 10", L:"n", N:5, S:["A $10 bag, and 4 books at `n` dollars each. What do they cost, in dollars?", ["4 bags at $10 each, and a book for `n` dollars. What do they cost, in dollars?", "n + 40", "Here the 10 is paid 4 times, and `n` only once."], ["4 people each buy a book for `n` dollars and a bag for $10. What do they pay, in dollars?", "4(n + 10)", "Here the $10 is paid 4 times as well."]], q:"What is `n` here?", a:["The price of one book, in dollars", ["Books", "It is a number: what one book costs, in dollars."], ["The number of books", "There are 4 books."]] },
    { e:"{n − 6}/{2}", L:"n", N:20, S:["There are `n` grapes. 6 are eaten, and 2 people share the rest equally. How many each?", ["2 people share `n` grapes equally. Then each one eats 6. How many are left each?", "n/2 − 6", "Here they are shared first, and 6 come off each half."], ["There are `n` grapes. 2 are eaten, and 6 people share the rest equally. How many each?", "{n − 2}/{6}", "The 2 and the 6 have changed places."]], q:"What does `n − 6` tell you?", a:["How many grapes are left to share", ["How many each person gets", "They haven’t been shared yet."], ["How many were eaten", "6 were eaten."]] },
    { e:"30 − 4n", L:"n", N:5, S:["You have $30 and buy 4 drinks at `n` dollars each. What is left, in dollars?", ["You have $30 and spend $4. Then you spend `n` dollars more. What is left, in dollars?", "26 − n", "The 4 is dollars here, not how many things."], ["4 people each have $30 and spend `n` dollars. What is left altogether, in dollars?", "4(30 − n)", "Here there are 4 groups of $30."]], q:"What does `4n` tell you?", a:["What the drinks cost altogether, in dollars", ["The price of one drink, in dollars", "That is `n`."], ["How many drinks there are", "There are 4 drinks."]] }
  ];
  /* three expressions that agree for one number: at m they are all v */
  const CMP = [{ E:["2n", "n + 2", "n^2"], m:2 }, { E:["3n", "n + 6", "n^2"], m:3 }, { E:["4n", "n + 12", "n^2"], m:4 }];

  const pkL = () => Math.random() < .6 ? "n" : pick(LETS), nmL = (s, l, N) => s.replace(new RegExp(`\\b${l}\\b`, "g"), vs(N));
  const PH1 = { "+":["{c} more than {n}", "the sum of {n} and {c}", "add {c} to {n}"], "−":["{n} take away {c}", "{n} minus {c}"], "×":["{c} times {n}", "multiply {n} by {c}"], "÷":["{n} divided by {c}"] };
  function mk1(l){
    const L = pkL(), F = (s, c) => fillW(s, c, L);
    if(l === "sweet"){ const o = pick(["+", "+", "−", "×", "×", "÷", "÷"]); if(o === "+"){ const c = rnd(3, 9); return { k:"say", s:F(pick(PH1["+"]), c), L, N:10 }; } if(o === "−") return { k:"say", s:F(pick(PH1["−"]), rnd(3, 8)), L, N:20 }; if(o === "×"){ const c = rnd(2, 5); return { k:"say", s:F(c === 2 ? "double {n}" : c === 3 && Math.random() < .4 ? "triple {n}" : pick(PH1["×"]), c), L, N:10 }; } const c = pick([2, 3, 4, 5]); return { k:"say", s:F(Math.random() < .7 ? ptW(c) : PH1["÷"][0], c), L, N:c === 3 ? 12 : 20 }; }
    if(l === "mild"){ const r = Math.random(); if(r < .55) return { k:"say", s:F(pick(["{c} less than {n}", "{c} less than {n}", "take {c} away from {n}", "subtract {c} from {n}"]), pick([3, 4, 5, 6, 8, 9])), L, N:20 }; if(r < .82) return { k:"say", s:F(pick(["{n} less than {c}", "take {n} away from {c}", "subtract {n} from {c}"]), pick([12, 15, 18, 20])), L, N:pick([4, 5, 7, 8]) }; const c = pick([12, 20]); return { k:"say", s:F(pick(["{c} divided by {n}", "divide {c} by {n}"]), c), L, N:c === 12 ? 3 : 5 }; }
    if(l === "med"){ const a = rnd(2, 5), b = until(() => rnd(2, 9), x => x !== a, 7), an = a === 2 ? `double ${L}` : `${a} times ${L}`, d = pick([2, 3, 4]), r = rnd(0, 6), N = 10, D = d === 3 ? 12 : 20; return Object.assign({ k:"say", L }, [{ s:`${b} more than ${an}`, N }, { s:`${b} less than ${an}`, N }, { s:`multiply ${L} by ${a}, then take away ${b}`, N }, { s:`multiply ${L} by ${a}, then add ${b}`, N }, { s:`take ${an} away from ${a > 3 ? 50 : 30}`, N:5 }, { s:`${b} more than ${F(ptW(d), d)}`, N:D }, { s:`divide ${L} by ${d}, then add ${b}`, N:D }][r]); }
    return S.set.stu && Math.random() < .5 ? { k:"stt", c:pick([6, 5, 4]) } : { k:"sty", i:rnd(0, STY.length - 1) };
  }
  function mk2(l){
    const L = pkL(); if(l === "sweet"){ const c = pick([2, 3]), b = until(() => rnd(1, 5), x => x !== c, 4); return { k:"od", c, b, s:"+", dv:0, L, n:pick([4, 5, 6]) }; } if(l === "mild"){ const c = rnd(2, 4), b = until(() => rnd(2, 5), x => x !== c, 5); return { k:"od", c, b, s:"−", dv:0, L, n:pick([7, 8, 10]) }; }
    if(l === "med"){ const c = pick([2, 2, 3]), s = pick(["+", "−"]), b = c * rnd(1, 2) + (c === 2 && s === "+" ? 2 : 0); return { k:"od", c, b, s, dv:1, L, n:c === 2 ? s === "+" ? pick([8, 10]) : 20 : s === "+" ? 9 : 24 }; }
    return Math.random() < .5 ? (dv => { const c = dv ? 2 : pick([2, 3]); return { k:"am", c, b:dv ? pick([4, 6]) : until(() => rnd(2, 6), x => x !== c, 5), dv, L, n:dv ? 10 : 5 }; })(Math.random() < .35 ? 1 : 0) : { k:"tr", i:rnd(0, TRK.length - 1) };
  }
  const shuf = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }, some = (A, n) => shuf(A).slice(0, n), setQ = (R3, w, o) => { const x = rnd(0, 3), S1 = R3.slice(); S1.splice(x, 0, w); return Object.assign({ S:S1, x }, o); };
  /* the other way to go wrong: what the different sentence says */
  const SIB = { ab:"a(b", "a(b":"ab", "d+b":"(d", "(d":"d+b" };
  function mk3(l){
    const L = pkL();
    if(l === "sweet"){ const o = pick(["+", "×", "÷", "−"]), c = pick({ "+":[3, 4, 5, 6], "×":[3, 4, 5], "÷":[2, 4, 5], "−":[3, 4, 6] }[o]), P = phW(o, c).filter(s => !/increased|decreased/.test(s)), w = { "+":"×", "×":"+", "÷":"×", "−":"+" }[o]; return setQ(some(P, 3).map(s => fillW(s, c, L)), fillW(pick(PH[w].slice(0, w === "+" ? 2 : 1)), c, L), { k:"oc", L, N:20 }); }
    if(l === "mild"){ const r = Math.random(), c = r < .75 ? pick([4, 5, 6, 8, 12]) : 4, o = r < .4 ? "−" : r < .75 ? "r−" : r < .9 ? "÷" : "r÷", W = { "−":["{n} less than {c}", "{c} take away {n}", "take {n} away from {c}"], "r−":["{c} less than {n}", "{n} take away {c}", "take {c} away from {n}"], "÷":["{c} divided by {n}", "divide {c} by {n}"], "r÷":["{n} divided by {c}", "divide {n} by {c}"] }[o]; if(o === "r÷") return setQ(["{c} divided by {n}", "divide {c} by {n}", "share {c} equally among {n} people"].map(s => fillW(s, 12, L)), fillW(pick(W), 12, L), { k:"oc", L, N:3 }); const C = o === "r−" ? pick([12, 15, 20]) : c; return setQ(some(phW(o, C).filter(s => !/decreased/.test(s)), 3).map(s => fillW(s, C, L)), fillW(pick(W), C, L), { k:"oc", L, N:o === "−" ? 20 : o === "÷" ? 20 : pick([4, 5]) }); }
    if(l === "med"){ const kd = pick(["ab", "a(b", "a(b", "(d", "d+b"]), D = /d/.test(kd), a = D ? 2 : pick([2, 2, 3]), b = D ? pick([4, 6, 8]) : pick([3, 4, 5]), R3 = some(sayW(kd, a, b, L), 3); return setQ(R3, pick(sayW(SIB[kd], a, b, L)), { k:"oc", L, N:10 }); }
    if(Math.random() < .5) return { k:"fs", i:rnd(0, FS.length - 1) }; const a = pick([2, 3]), b = pick([4, 5]), an = a === 2 ? `double ${L}` : `${a} times ${L}`; return setQ(some(sayW("ab", a, b, L).concat(sayW("a(b", a, b, L)), 3), `${an} plus ${b}`, { k:"uc", L, N:10 });
  }
  function mk4(l){
    const L = "n"; if(l === "sweet"){ if(Math.random() < .55){ const a = rnd(2, 5); return { k:"pt", e:`${a}${L}`, L, T:until(() => rnd(a * 7, a * 12 + 2), t => t !== a * 10, a * 8) }; } const b = rnd(2, 7); return { k:"pt", e:`${L} + ${b}`, L, T:pick([50, 100, 3]) }; }
    if(l === "mild"){ const a = rnd(2, 5), b = rnd(1, 6); return { k:"pt", e:`${a}${L} + ${b}`, L, T:a * rnd(12, 16) + (Math.random() < .5 ? b : b + 1) }; }
    if(l === "med"){ if(Math.random() < .6){ const a = rnd(3, 6), b = rnd(1, 2); return { k:"pt", e:`${a}${L} − ${b}`, L, T:a * rnd(12, 16) - (Math.random() < .5 ? b : b + 1) }; } const a = rnd(2, 4); return { k:"pt", e:`${pick([a * 10, a * 10 + 2])} − ${a}${L}`, L, T:0 }; }
    return { k:"cp", i:rnd(0, CMP.length - 1) };
  }
  const LEVS = ["sweet", "mild", "med", "spicy"];
  function makeQ(tab, set){ const l = set.lev === "mix" ? pick(LEVS) : set.lev, q = [mk1, mk2, mk3, mk4][tab - 1](l); q.tab = tab; q.l = l; return q; }
  const FIRST = {
    1:{ sweet:{ k:"say", s:"3 times n", L:"n", N:10 }, mild:{ k:"say", s:"5 less than n", L:"n", N:20 }, med:{ k:"say", s:"5 more than 3 times n", L:"n", N:10 }, spicy:{ k:"sty", i:0 } },
    2:{ sweet:{ k:"od", c:3, b:2, s:"+", dv:0, L:"n", n:4 }, mild:{ k:"od", c:2, b:3, s:"−", dv:0, L:"n", n:8 }, med:{ k:"od", c:2, b:4, s:"+", dv:1, L:"n", n:10 }, spicy:{ k:"am", c:2, b:4, dv:0, L:"n", n:5 } },
    3:{ sweet:{ k:"oc", S:["4 more than n", "add 4 to n", "4 times n", "the sum of n and 4"], x:2, L:"n", N:20 }, mild:{ k:"oc", S:["5 less than n", "5 take away n", "subtract 5 from n", "n take away 5"], x:1, L:"n", N:20 }, med:{ k:"oc", S:["add 3 to n, then double it", "double the sum of n and 3", "n plus 3, times 2", "3 more than double n"], x:3, L:"n", N:10 }, spicy:{ k:"fs", i:0 } },
    4:{ sweet:{ k:"pt", e:"3n", L:"n", T:25 }, mild:{ k:"pt", e:"3n + 2", L:"n", T:50 }, med:{ k:"pt", e:"4n − 1", L:"n", T:50 }, spicy:{ k:"cp", i:0 } } };
  const DEFQ = {}; TABS.forEach(t => { DEFQ[t] = () => { const l = S.set.lev === "mix" ? "sweet" : S.set.lev; return Object.assign(t === 1 && l === "spicy" && S.set.stu ? { k:"stt", c:6 } : JSON.parse(JSON.stringify(FIRST[t][l])), { tab:t, l }); }; });
  const qSig = q => JSON.stringify(Object.assign({}, q, { l:0, own:0 })), okQ = () => ({ ok:true });
  const outcomeOf = () => ["MA4-ALG-C-01", "Generalises number properties to operate with algebraic expressions including expansion and factorisation"];
  /* what a sentence says, in one reading */
  const treeOf = (s, i) => rdW(s).T[i || 0];
  /* two steps to the letter: the letter’s side is written first, whatever the words name first */
  const endW = t => opsW(t) > 1 && numW(t.a) && /[×+]/.test(t.o) ? { o:t.o, a:t.b, b:t.a, w:t.w } : t;
  function derive(q){
    LET2.clear(); const R = {}, k = q.k;
    if(k === "say"){ R.s = q.s; R.L = q.L; R.N = q.N; } if(k === "sty"){ const z = STY[q.i]; Object.assign(R, { s:z.s, L:z.L, N:z.N, z }); } if(R.s){ R.t = endW(treeOf(R.s)); R.e = exW(R.t); }
    if(k === "stt"){ R.L = "t"; R.L2 = "s"; LET2.add("s"); } if(k === "oc" || k === "uc"){ R.L = q.L; R.V = q.S.map(s => exW(treeOf(s))); R.e = R.V[q.x ? 0 : 1]; R.eo = R.V[q.x]; } if(k === "fs"){ const z = FS[q.i]; Object.assign(R, { L:z.L, e:z.e, z }); }
    if(k === "od" || k === "am"){ R.p = { c:q.c, b:q.b, s:q.s || "+", dv:q.dv }; R.E = [odE(R.p, 0, q.L)[2], odE(R.p, 1, q.L)[2]]; R.L = q.L; } if(k === "pt"){ R.L = q.L; R.c = coP(q.e, q.L); }
    return R;
  }

  /* =====================================================================
     THE STEPS. st0: the picture when a step arrives (else as it was) · stV(v): the picture after that choice · fin: the picture when nobody chose
     ===================================================================== */
  const REVEAL = [], fdOf = (id, z) => { if(!S.fd || S.fd.key !== qKey) S.fd = { key:qKey }; return S.fd[id] || (S.fd[id] = Object.assign({}, z || {})); };
  const Y = (words, why) => [words, Yes(why)], both = f => z => { z.stV = f; return z; };
  /* a step where the knob is slid: f keeps where it is and the numbers tried. all: every number on the line; end: where it stops */
  function slideD(id, F, z){
    const f = () => fdOf(id, { L:Object.assign({}, z.L), tr:[] }), S0 = () => F(f().L, { tr:f().tr, hand:1 }), all = z.all || [], sc = z.scan;
    return { st0:S0, hands:true, sl:z.sl || null, stV:v => v !== "a" || f().mv ? F(f().L, { tr:v === "a" ? [...new Set(all.concat(f().tr))] : f().tr, hand:1 }) : F(z.end || z.L, Object.assign({ tr:all, hand:1 }, sc ? { scan:sc } : {})), fin:() => F(z.end || z.L, { tr:all, hand:1 }), onV:v => { f().mv = 0; if(v === "a" && z.end) f().L = Object.assign({}, z.end); } };
  }
  const live = (add, tip) => add("live", "Explore", tip, liveD()), sayQ = s => `“${htW(upW(s))}”`, sayP = s => `“${htW(upW(s))}.”`, sayq = s => `“${htW(s)}”`, inN = (e, l, n) => wkA(e, { [l]:n });
  /* the numbers put in, with every sign written: 3 × 10 + 5 */
  const fuL = (t, l, n) => `<span class="nw eqn">${axH0(AT(fuW(t, { [l]:n })))}</span>`;
  const callS = (add, id, tip, st0, q, opts, ok) => add(id, "What do you think?", tip || "There is no need to be sure yet.", { dur:700, st0, ask:{ q, keep:true, hold:true, ok, why:{}, opts } });

  /* ---------------- tab 1: a sentence ---------------- */
  /* the strips for an expression: the letter by itself, then what the words make */
  function rowsW(t, l){ const e = exW(t), fd = z => isLf(z) ? null : z.o === "÷" && isLf(z.b) ? z : fd(z.a) || fd(z.b), d = fd(t); if(d) return [{ e:exW(d.a), cut:numW(d.b) ? d.b.v : d.b.v }, { e }]; return [{ e:l }, { e }]; }
  /* how far the letter can slide: nothing goes below 0, and the strips stay on the board */
  function rngW(t, l, N, o){ const rows = rowsW(t, l), d = hasD(t), st = d && rows[0].cut && typeof rows[0].cut === "number" && isLf(t.a || t) ? 1 : 1, ok = n => { const a = z => isLf(z) || a(z.a) && a(z.b) && evW(z, { [l]:n }) >= -1e-9; return a(t) && isFinite(evW(t, { [l]:n })); }, fullOf = n => Math.max(...rows.map(r => pcsA(r.e, { [l]:n }).full)), v0 = Math.max(fullOf(N), 8), cap = Math.max(v0 * 1.12, 12); let lo = N, hi = N; while(lo > 0 && ok(lo - 1)) lo--; while(hi < Math.min(40, Math.floor(cap)) && ok(hi + 1) && fullOf(hi + 1) <= cap) hi++; if(hi === lo) hi = lo + 1; let M = hi; for(let n = lo; n <= hi; n++) M = Math.max(M, fullOf(n)); return { lo, hi, M, st }; }
  const wdF = (s, t, l, N, i) => { const g = rngW(t, l, N), rows = rowsW(t, l); return (o, L) => { o = o || {}; const v = o.v, r = rows.map((z, k) => Object.assign({}, z, k === rows.length - 1 && v ? { v:1 } : {}, z.cut && !o.cut ? { cut:0 } : {}, o.x ? {} : { nl:1 })), z = Object.assign({ m:"wd", s, i:i || 0, L:L || { [l]:N }, nm:1, x:0, rows:r, M:g.M, up:v ? rows.length : 1 }, o); delete z.v; delete z.cut; return z; }; };
  const prtN = c => ({ 2:"half", 3:"a third", 4:"a quarter", 5:"a fifth", 6:"a sixth", 7:"a seventh", 8:"an eighth", 9:"a ninth", 10:"a tenth", 12:"a twelfth", 20:"a twentieth", 100:"a hundredth" })[c] || `${/^(8|11|18|8\d)$/.test(c) ? "an" : "a"} ${nth(c)}`;
  const flipT = t => ({ o:t.o, a:t.b, b:t.a, w:t.w }), WO = { "+":"plus", "−":"take away", "×":"times", "÷":"divided by" };
  function stepsSay(add, q, R, set){
    const l = R.L, X = LX(l), N = R.N, t = R.t, s = R.s, A = { [l]:N }, v = evW(t, A), E = AX(R.e), two = opsW(t) > 1, F = wdF(s, t, l, N), g = rngW(t, l, N), sty = R.z, lev = q.l, sN = nmL(s, l, N), nP = z => z.w[0];
    if(two) return stepsTwo(add, q, R, set, { l, X, N, t, s, A, v, E, F, g, sty, lev, sN });
    const o = t.o, c = numW(t.b) ? t.b.v : t.a.v, first = numW(t.b), kd = first || o === "+" || o === "×" ? o : "r" + o, rev = nP(t.a) > nP(t.b), num = fuL(t, l, N), C = c;
    const nq = { "+":[[vs(N * C), `That is ${N} × ${C}. The words ask for ${C} more.`], [vs(Math.abs(N - C)), `That is ${C} less than ${N}.`]], "−":[[vs(N + C), `That is ${C} more than ${N}.`], [`−${v}`, `That is ${C} − ${N}. Start with ${N}, and take ${C} off.`]], "r−":[[vs(N + C), `That is ${N} more than ${C}.`], [`−${v}`, `That is ${N} − ${C}. Start with ${C}, and take ${N} off.`]], "×":[[vs(N + C), `That is ${C} more than ${N}, not ${C} groups of it.`], [`${C}${N}`, "That puts the digits side by side."]], "÷":[[vs(N - C), `That is ${C} less than ${N}.`], [vs(N * C), `That is ${C} times as much.`]], "r÷":[[vs(C - N), `That is ${N} less than ${C}.`], [vs(C * N), `That is ${N} times as much.`]] }[kd];
    const other = { "−":`${c} − ${l}`, "r−":`${l} − ${c}`, "÷":`${c}/${l}`, "r÷":`${l}/${c}` }[kd], third = { "+":[`${c}${l}`, `That is ${c} groups of ${X}. When ${X} is ${N}, it is ${N * c}, not ${v}.`], "−":[`${c}${l}`, `That is ${c} groups of ${X}. When ${X} is ${N}, it is ${N * c}, not ${v}.`], "r−":[`${c}${l}`, `That is ${c} groups of ${X}. When ${X} is ${N}, it is ${N * c}, not ${v}.`], "×":[`${l} + ${c}`, `That is ${c} more than ${X}. When ${X} is ${N}, it is ${N + c}, not ${v}.`], "÷":[`${c}${l}`, `That is ${c} groups of ${X}. When ${X} is ${N}, it is ${N * c}, not ${v}.`], "r÷":[`${c}${l}`, `That is ${c} groups of ${X}. When ${X} is ${N}, it is ${N * c}, not ${v}.`] }[kd], fourth = { "+":[`${l} − ${c}`, `That is ${c} less than ${X}.`], "×":[`${l}^${c}`, `The small ${c} says how many ${X}’s are multiplied. This is ${c} groups of ${X}, added.`] }[kd];
    if(lev === "mild") callS(add, "call", "", Object.assign(F({}), { nm:0 }), `${sayQ(s)}. How do you write it?`, shufBy(q, [["a", E], ["b", AX(other || fourth[0])], ["c", AX(third[0])]], "call"), "a");
    add("num", "Try a number first", `${X} stands for a number. Here it is ${N}.`, { dur:900, st0:F({}), ask:askD(`${sayQ(sN)}. What is that?`, [Y(vs(v), `${num} = ${vs(v)}.`), ...nq]), stV:z => F(z === "a" ? { v:1, cut:1 } : {}), fin:() => F({ v:1, cut:1 }) });
    const did = { "+":[[`${N} × ${C}`, `That would be ${N * C}.`], [`${N} − ${C}`, `That would be ${N - C}.`]], "−":[[`${C} − ${N}`, `Say it: ${C} take away ${N}. It is ${C} that comes off ${N}.`], [`${N} + ${C}`, `That would be ${N + C}.`]], "r−":[[`${N} − ${C}`, `Say it: ${N} take away ${C}. It is ${N} that comes off ${C}.`], [`${C} + ${N}`, `That would be ${N + C}.`]], "×":[[`${C} + ${N}`, `That would be ${N + C}.`], [`${N} ÷ ${C}`, `That shares ${N} into ${C} parts.`]], "÷":[[`${C} ÷ ${N}`, `Say it: ${C} divided by ${N}. It is ${N} that is divided.`], [`${N} × ${C}`, `That would be ${N * C}.`]], "r÷":[[`${N} ÷ ${C}`, `Say it: ${N} divided by ${C}. It is ${C} that is divided.`], [`${C} × ${N}`, `That would be ${N * C}.`]] }[kd];
    add("did", "Write what you did", rev && /[−÷]/.test(o) ? "Look at which number comes first in the words, and in the maths." : "Use the number, and every sign.", { ask:askD(`How do you write what you did to get ${vs(v)}?`, [Y(num, rev && /[−÷]/.test(o) ? `the words say the ${first ? C : N} first, but the maths starts with the ${first ? N : C}.` : { "+":`start with ${N}, and add ${C}.`, "−":`start with ${N}, and take ${C} away.`, "r−":`start with ${C}, and take ${N} away.`, "×":`${C} groups of ${N}.`, "÷":`${N} shared into ${C} equal parts.`, "r÷":`${C} shared into ${N} equal parts.` }[kd]), ...did.map(z => [AX(z[0]), z[1]])]), stV:z => F(z === "a" ? { v:1, cut:1, x:1, full:1 } : { v:1, cut:1 }), fin:() => F({ v:1, cut:1, x:1, full:1 }), w:[LINE(`${num} = ${vs(v)}`, { gate:"did" })] });
    const SW = () => [Y(E, kd === "×" ? `${AX(fuW(t))}, written the short way.` : kd === "÷" || kd === "r÷" ? "a bar is the short way to write ÷." : `the ${N} is now ${X}. Nothing else changes.`), ...(other ? [[AX(other), kd === "−" ? `That is ${c} take away ${X}. With ${N} it would be ${c} − ${N}.` : kd === "r−" ? `That is ${X} take away ${c}. With ${N} it would be ${N} − ${c}.` : kd === "÷" ? `That is ${c} divided by ${X}. Here ${X} is divided.` : `That is ${X} divided by ${c}. Here ${c} is divided.`]] : [[AX(fourth[0]), fourth[1]]]), [AX(third[0]), third[1]]];
    add("sw", `Swap the ${N} for ${X}`, `Now it can be any number.`, { dur:300, back:lev === "mild" ? calledBack("call", { a:E, b:AX(other || fourth[0]), c:AX(third[0]) }, "a") : null, ask:askD(`${sayQ(s)}. How do you write it?`, SW()), stV:z => F(z === "a" ? { v:1, cut:1, x:1, nm:0 } : { v:1, cut:1, x:1, full:1 }), fin:() => F({ v:1, cut:1, x:1, nm:0 }), w:[LINE(`${E}`, { gate:"sw", ans:true })] });
    if(set.tem && (kd === "−" || kd === "r−")) add("tm", "The order of the words", "A student has a reason.", { ask:askD(`A student writes ${AX(other)}, because the ${first ? c : X} comes first in the words. What would you say?`, [Y(`Try it with ${N}`, `${first ? `${c} − ${N}` : `${N} − ${c}`} isn’t ${v}. The words name what comes off before what it comes off.`), ["That is right. Write it in the order you hear it", `With ${N}, that would be ${first ? `${c} − ${N}` : `${N} − ${c}`}. It should be ${v}.`], ["The order doesn’t matter", `It doesn’t for +, but it does for −: ${vs(v)} isn’t −${vs(v)}.`]]) });
    /* it works for every number */
    const G = { "+":[`It is always ${c} longer`, `${c} is added, whatever ${X} is.`, [`It is always ${vs(v)}`, `Only while ${X} is ${N}.`], ["It is always twice as long", `Only when ${X} is ${c}.`]], "−":[`It is always ${c} shorter`, `${c} comes off, whatever ${X} is.`, [`It is always ${vs(v)}`, `Only while ${X} is ${N}.`], ["It is always half as long", `Only when ${X} is ${2 * c}.`]], "r−":[`The longer ${X} is, the less is left`, `${X} comes off ${c}, so ${X} and what is left always add to ${c}.`, [`It is always ${vs(v)}`, `Only while ${X} is ${N}.`], [`It gets longer when ${X} does`, `Slide ${X} up and watch. More comes off.`]], "×":[`It is always ${c} times as long`, `it is ${c} groups of ${X}, whatever ${X} is.`, [`It is always ${N * c - N} longer`, `Only while ${X} is ${N}.`], [`It is always ${vs(v)}`, `Only while ${X} is ${N}.`]], "÷":[`It is always ${prtN(c)} as long`, `${X} is cut into ${c} equal parts, whatever it is.`, [`It is always ${N - N / c} shorter`, `Only while ${X} is ${N}.`], [`It is always ${vs(v)}`, `Only while ${X} is ${N}.`]], "r÷":[`The more parts there are, the shorter each one is`, `${c} is cut into ${X} equal parts.`, [`It is always ${vs(v)}`, `Only while ${X} is ${N}.`], [`It gets longer when ${X} does`, `Slide ${X} up and watch the parts.`]] }[kd];
    add("sl", "Does it work for other numbers?", `Slide ${X}. Watch the second strip.`, Object.assign({ dur:300, ask:Object.assign(askD(kd === "r−" || kd === "r÷" ? `Slide ${X}. What happens to the second strip?` : `Slide ${X}. How does the second strip compare with ${kd === "÷" ? "the whole of" : ""} the first?`.replace("  ", " ").replace("with  the", "with the"), [Y(G[0], G[1]), G[2], G[3]]), { ms:700 }) }, slideD("sl", (Lt, z) => F({ v:1, cut:1, x:1, nm:0, sl:{ lo:kd === "r÷" ? Math.max(1, g.lo) : g.lo, hi:g.hi }, hand:z.hand }, Lt), { L:A, all:[], end:A })));
    if(set.what){ const P = phW(kd, c).map(z => fillW(z, c, l)).filter(z => z !== s && !(kd === "+" && /^the sum/.test(s) && /^the sum/.test(z))), h = hsh(qSig(q)), W = { "+":[["{c} times {n}", "×"], ["{n} less than {c}", "r−"]], "−":[["{n} less than {c}", "r−"], ["{c} more than {n}", "+"]], "r−":[["{c} less than {n}", "−"], ["{n} more than {c}", "+"]], "×":[["{c} more than {n}", "+"], ["{n} divided by {c}", "÷"]], "÷":[["{c} divided by {n}", "r÷"], ["{c} less than {n}", "−"]], "r÷":[["{n} divided by {c}", "÷"], ["{n} less than {c}", "r−"]] }[kd].map(z => { const y = fillW(z[0], c, l); return [htW(upW(y)), `That is ${AX(exW(treeOf(y)))}.`]; });
      add("ot", "Say it another way", `The maths stays as ${E}.`, { st0:F({ v:1, cut:1, x:1, nm:0 }), ask:askD(`Which one says the same as ${sayq(s)}?`, [Y(htW(upW(P[h % P.length])), `that is ${E} too.`), ...W]) });
      if(other){ const oS = fillW(phW(kd[0] === "r" ? kd[1] : "r" + kd, c)[kd === "÷" ? 0 : 0], c, l); add("wr", "What does the other one say?", "It is a different number.", { ask:askD(`What does ${AX(other)} say?`, [Y(htW(upW(oS)), `${first ? c : X} comes first in the maths.`), [htW(upW(s)), `That is ${E}.`], [htW(upW(fillW(o === "−" ? "{c} more than {n}" : "{c} times {n}", c, l))), `That is ${AX(o === "−" ? `${l} + ${c}` : `${c}${l}`)}.`]]) }); } }
    live(add, "Make a sentence, and watch where each word goes.");
  }

  /* ---------------- tab 1: two steps, and stories ---------------- */
  /* the parts of a tree with two steps: what happens to the letter first (A1), then what happens (B1) */
  function partsW(t){ const has = z => letsW(z).length > 0, in1 = !isLf(t.a) && has(t.a) ? t.a : !isLf(t.b) && has(t.b) ? t.b : null, left = in1 === t.a, k = left ? t.b : t.a, c = numW(in1.a) ? in1.a : in1.b; return { in1, left, k:k.v, o2:t.o, o1:in1.o, c:c.v, inR:numW(in1.a) && /[−÷]/.test(in1.o) }; }
  const thW = (o, c, r) => o === "×" ? c === 2 ? "It is doubled" : `It is multiplied by ${c}` : o === "÷" ? c === 2 ? "It is halved" : `It is divided by ${c}` : o === "+" ? `${c} is added` : `${c} is taken away`;
  function stepsTwo(add, q, R, set, Z){
    const { l, X, N, t, s, A, v, E, F, g, sty, lev, sN } = Z, P = partsW(t), { in1, left, k, o1, o2, c } = P, m = evW(in1, A), num = fuL(t, l, N), md = o1 === "×" || o1 === "÷", rB = !left;   /* rB: b − an */
    /* the same two steps in the other order */
    const alt = rB ? { o:o1, a:{ o:"−", a:t.a, b:leafW(l, 0), w:[] }, b:leafW(c, 0), w:[] } : { o:o1, a:{ o:o2, a:leafW(l, 0), b:leafW(k, 0), w:[] }, b:leafW(c, 0), w:[] }, altE = exW(alt), altV = evW(alt, A), I1 = exW(in1);
    if(sty) add("wh", "What does the letter stand for?", "A letter is a number, not a thing.", { dur:700, st0:Object.assign(F({}), { nm:0 }), ask:askD(`What does ${X} stand for here?`, [Y(mt(sty.w[0], null), "it is a number."), ...sty.w.slice(1).map(z => [mt(z[0]), mt(z[1])])]) });
    else if(lev === "med") add("sy", "Say why first", "Think about what the words do to the number.", { dur:700, st0:Object.assign(F({}), { nm:0 }), ask:askD(`${sayQ(s)}. What happens to ${X} first?`, [Y(thW(o1, c), rB ? `then all of that is taken away from ${k}.` : /[×÷]/.test(o2) ? `then all of that is ${thW(o2, k).replace(/^It is /, "")}.` : `then ${k} is ${o2 === "+" ? "added" : "taken away"}.`), [rB ? `It is taken away from ${k}` : thW(o2, k), rB ? `What comes off is ${c} times ${X}, so ${X} is multiplied first.` : `The words say ${k} ${o2 === "+" ? "more" : "less"} than something. What is that something?`.replace(/The words say.*/, /more than|less than/.test(s) ? `It is ${k} ${o2 === "+" ? "more" : "less"} than ${htW(s.split(" than ")[1])}, so work that out first.` : `The words say what to do first, and then what to do next.`)], ["It doesn’t matter which is first", `It does. With ${N}, one way is ${abV(v)} and the other way is ${abV(altV)}.`]]) });
    const fl = o2 === "−" && !rB ? -v : null, W1 = near(altV, v) ? null : [exV(altV) ? vs(altV, 2) : `About ${vs(altV, 2)}`, sty ? `That is ${AX(altE)}. Read again what happens first.` : `That is what you get the other way round. Here, ${md ? thW(o1, c).replace(/^It/, N) : thW(o1, c)} first.`], W2 = [vs(m), rB ? `That is only what comes off. Take it away from ${k}.` : `That is only the first step. ${o2 === "+" ? "Add" : o2 === "−" ? "Take away" : o2 === "×" ? "Multiply by" : "Divide by"} ${k} as well.`], W3 = [vs(evW({ o:o2 === "+" ? "−" : o2 === "−" ? "+" : o2, a:t.a, b:t.b }, A)), o2 === "+" ? `That takes ${k} away. It should be added.` : `That adds. It should be taken away.`];
    add("num", "Try a number first", `${X} stands for a number. Here it is ${N}.`, { dur:900, st0:F({}), ask:askD(sty ? `${X} is ${N}. ${sty.a}` : `${sayQ(sN)}. What is that?`, [Y(vs(v), `${in1.o === "×" || in1.o === "÷" ? `${N} ${in1.o} ${c} = ${m}` : `${N} ${in1.o} ${c} = ${m}`}, and then ${rB ? `${k} − ${m}` : `${m} ${o2} ${k}`} = ${v}.`), W2, W1, /[+−]/.test(o2) ? W3 : null]), stV:z => F(z === "a" ? { v:1, cut:1 } : {}), fin:() => F({ v:1, cut:1 }) });
    /* written down */
    const nf = z => `<span class="nw eqn">${axH0(AT(z))}</span>`, br1 = !md && /[×÷]/.test(o2), D1 = br1 ? [[nf(`${N} ${o1} ${c} ${o2} ${k}`), `Without brackets, ${o2 === "÷" ? `only the ${c} is divided` : `only the ${c} is multiplied`}.`], [nf(`${N} ${o2} ${k} ${o1} ${c}`), `That does the steps in the other order.`]] : rB ? [[nf(`${c} × ${N} − ${k}`), `That takes ${k} away. It is ${m} that comes off ${k}.`], [nf(`(${k} − ${c}) × ${N}`), `That takes ${c} off first, and multiplies what is left.`]] : [[o2 === "−" ? nf(`${k} − ${N} ${o1} ${c}`) : nf(`(${N} ${o2} ${k}) ${o1} ${c}`), o2 === "−" ? `That starts with ${k}. It is ${k} that comes off.` : `That adds ${k} first.`], [o2 === "−" ? nf(`(${N} − ${k}) ${o1} ${c}`) : nf(`${N} + ${k} ${o1} ${c}`), o2 === "−" ? `That takes ${k} away first.` : `There, only the ${k} is ${o1 === "×" ? "multiplied" : "divided"}.`]];
    add("did", "Write what you did", br1 ? "Two steps. Which one has to be done first?" : "Use the number, and every sign.", { ask:askD(`How do you write what you did to get ${vs(v)}?`, [Y(num, br1 ? `the brackets say to do ${N} ${o1} ${c} first.` : md ? `${o1} is worked out before ${o2}, so it needs no brackets.` : ""), ...D1]), stV:z => F(z === "a" ? { v:1, cut:1, x:1, full:1 } : { v:1, cut:1 }), fin:() => F({ v:1, cut:1, x:1, full:1 }), w:[LINE(`${num} = ${vs(v)}`, { gate:"did" })] });
    const wB = sty ? [AX(sty.bad[0]), mt(sty.bad[1])] : rB ? [AX(`${k - c}${l}`), `${k} and ${AX(I1)} can’t be put together like that. With ${N} it would be ${(k - c) * N}, not ${v}.`] : o1 === "×" && o2 === "+" ? [AX(`${c + k}${l}`), `That would add ${k} more groups of ${X}. With ${N} it would be ${(c + k) * N}, not ${v}.`] : o2 === "−" ? [AX(`${k} − ${exW(in1)}`), `That starts with ${k}. It is ${k} that comes off.`] : [AX(`${l}/${c + k}`), `With ${N} it would be ${N} ÷ ${c + k}, not ${v}.`];
    add("sw", `Swap the ${N} for ${X}`, "Now it can be any number.", { dur:300, ask:askD(sty ? `So how do you write it for ${X}?` : `${sayQ(s)}. How do you write it?`, [Y(E, `the ${N} is now ${X}, and × or ÷ is written the short way.`), [AX(altE), sty && sty.alt ? sty.alt : `${br1 ? `That does the steps in the other order.` : `The brackets${/\{/.test(altE) ? " aren’t written, but the bar" : ""} would make ${rB ? `${k} − ${X}` : `${X} ${o2} ${k}`} come first.`}`.replace("brackets aren’t written, but the bar would", "bar would")], wB]), stV:z => F(z === "a" ? { v:1, cut:1, x:1, nm:0 } : { v:1, cut:1, x:1, full:1 }), fin:() => F({ v:1, cut:1, x:1, nm:0 }), w:[LINE(E, { gate:"sw", ans:true })] });
    if(sty) add("pt", "What is each part?", `Look at ${E}.`, { ask:askD(`What does ${AX(sty.p[0])} tell you in this story?`, [Y(mt(sty.p[1]), `when ${X} is ${N}, it is ${vs(vA(sty.p[0], A), 2)}.`), ...sty.p.slice(2).map(z => [mt(z[0]), mt(z[1])])]), w:[SENT(`${AX(sty.p[0])}: ${lowS(mt(sty.p[1]))}.`, { gate:"pt" })] });
    const up = evW(t, { [l]:N + 1 }) - v, sg = up < 0, ua = Math.abs(up), fr = !isInt(r6(ua)), upW1 = fr ? prtN(Math.round(1 / ua)) : vs(ua);
    add("sl", "Does it work for other numbers?", `Slide ${X}. Watch the second strip.`, Object.assign({ dur:300, ask:Object.assign(askD(`Slide ${X} up by 1. What happens to ${E}?`, [Y(`It goes ${sg ? "down" : "up"} by ${upW1}`, fr ? `only ${upW1} of the extra 1 is in it.` : sg ? `${ua} more comes off.` : `each of the ${ua} groups is 1 larger.`), md || rB ? [`It goes ${sg ? "down" : "up"} by ${k}`, `The ${k} is there once, and it doesn’t change.`] : c !== ua ? [`It goes up by ${c}`, `The ${c} stays ${c}. It is ${X} that changes.`] : [`It goes up by ${ua + 1}`, "Slide it, and look at the number."], [ua === 1 ? `It goes up by 2` : `It goes ${sg ? "down" : "up"} by 1`, ua === 1 ? `Slide it and look at the number.` : `${X} goes up by 1, but there ${fr ? "is only part of it" : `are ${c} groups of it`} here.`]]), { ms:700 }) }, slideD("sl", (Lt, z) => F({ v:1, cut:1, x:1, nm:0, sl:{ lo:g.lo, hi:g.hi }, hand:z.hand }, Lt), { L:A, all:[], end:A })));
    if(set.what && !sty){ const kd = rB ? "r" : md ? o1 === "×" ? "ab" : "d+b" : o2 === "×" ? "a(b" : "(d", a0 = md ? c : k, b0 = rB ? k : md ? o2 === "+" ? k : -k : o1 === "+" ? c : -c, same = sayW(kd, a0, b0, l).filter(z => z !== s && exW(treeOf(z)) !== null), oth = rB ? [`take ${k} away from ${a0 === 2 ? "double" : `${a0} times`} ${l}`, `${k} more than ${a0 === 2 ? "double" : `${a0} times`} ${l}`] : [sayW(SIB[kd], a0, b0, l)[0], sayW(kd, a0, -b0, l)[1] || sayW(kd, a0, -b0, l)[0]], h = hsh(qSig(q));
      if(same.length) add("ot", "Say it another way", `The maths stays as ${E}.`, { st0:F({ v:1, cut:1, x:1, nm:0 }), ask:askD(`Which one says the same as ${sayq(s)}?`, [Y(htW(upW(same[h % same.length])), `that is ${E} too.`), ...oth.map(z => [htW(upW(z)), `That is ${AX(exW(treeOf(z)))}.`])]) }); }
    live(add, "Make a sentence, and watch where each word goes.");
  }

  /* ---------------- tab 1: students and teachers ---------------- */
  function stepsStt(add, q, R, set){
    const c = q.c, S1 = LX("s"), T1 = LX("t"), ST0 = (t, o) => Object.assign({ m:"tt", c, L:{ t }, x:0 }, o || {}), r = EQA("s", `${c}t`), w = EQA(`${c}s`, "t"), p = EQA("s", `t + ${c}`);
    callS(add, "call", `${S1} is the number of students. ${T1} is the number of teachers.`, ST0(1, { q:1 }), "Which equation is right?", [["b", w], ["a", r], ["c", p]], "a");
    add("tr", "Try some numbers", "Two teachers this time.", { dur:900, st0:ST0(2, { q:1 }), ask:askD(`There are 2 teachers. How many students are there?`, [Y(vs(2 * c), `${c} for each teacher: 2 × ${c} = ${2 * c}.`), [vs(c), `There are ${c} for each teacher, and there are 2 teachers.`], [vs(c + 2), `That adds. Each teacher has ${c} students.`]]), stV:z => ST0(2, z === "a" ? {} : { q:1 }), fin:() => ST0(2), w:[LINE(`${WN({ t:2, s:2 * c })}`, { gate:"tr" })] });
    add("lg", "Which number is larger?", "Look at the two numbers, not at the words.", { ask:askD(`Which is the larger number, ${S1} or ${T1}?`, [Y(`${S1}, the number of students`, `it is ${2 * c} when ${T1} is 2.`), [`${T1}, the number of teachers`, `There are 2 teachers and ${2 * c} students.`], ["They are the same", `${2 * c} isn’t 2.`]]) });
    add("ts", "Test the tempting one", `Put ${2 * c} students and 2 teachers in.`, { ask:askD(`Is ${w} true for ${2 * c} students and 2 teachers?`, [Y("No", `${c} × ${2 * c} = ${2 * c * c}, and that isn’t 2.`), ["Yes", `Put the numbers in: ${c} × ${2 * c} is ${2 * c * c}.`], ["You can’t tell", `You can. Put ${2 * c} in for ${S1}, and 2 in for ${T1}.`]]), w:[LINE(`${c} × ${2 * c} ≠ 2`, { gate:"ts" })] });
    add("eq", "Write the equation", `The number of students is ${c} times the number of teachers.`, { dur:300, back:calledBack("call", { a:r, b:w, c:p }, "a"), ask:askD(`So which one is right?`, [Y(r, `${2 * c} = ${c} × 2.`), [w, `That says the number of teachers is ${c} times the number of students.`], [p, `With 2 teachers that would be ${c + 2} students.`]]), stV:z => ST0(2, z === "a" ? { x:1 } : {}), fin:() => ST0(2, { x:1 }), w:[LINE(r, { gate:"eq", ans:true })] });
    add("wy", "Why is the other one so tempting?", "Many people write it.", { ask:askD(`Why does ${w} look right?`, [Y("It has the same order as the words", `“${c} students for each teacher” sounds like it. But ${S1} is a number of students, not the word.`), [`${S1} comes before ${T1} in the alphabet`, "That has nothing to do with it."], ["It is right as well, in a different way", `It isn’t true for ${2 * c} students and 2 teachers.`]]), w:[SENT(`${S1} is a number of students, not the word “students”.`, { gate:"wy" })] });
    live(add, "Make a sentence, and watch where each word goes.");
  }

  /* ---------------- tab 2: two orders ---------------- */
  const doW = p => { const m = p.dv ? `divide by ${p.c}` : `multiply by ${p.c}`, a = p.s === "+" ? `add ${p.b}` : `take away ${p.b}`; return i => i ? [m, a] : [a, m]; }, orW = (p, i, l) => { const [x, y] = doW(p)(i), f = z => /^add/.test(z) ? `add ${p.b} to ${l}` : /^take/.test(z) ? `take ${p.b} away from ${l}` : z.replace(" by", ` ${l} by`); return `${f(x)}, then ${y}`; };
  const odR = (p, l, n) => { const need = p.s === "−" ? p.dv ? p.b * p.c : p.b : p.dv ? 0 : 0; return { lo:need, hi:Math.max(n + 2, need + 4, 8) }; };
  const odF = (p, l, n, o0) => (o, L) => Object.assign({ m:"od", p, L:L || { [l]:n }, nm:1, up:[0, 0], rw:0, ex:[0, 0], hi:odR(p, l, n).hi }, o0 || {}, o || {});
  function stepsOd(add, q, R, set){
    const { c, b, s, dv } = q, p = R.p, l = q.L, X = LX(l), n = q.n, A = { [l]:n }, F = odF(p, l, n), [E0, E1] = R.E, [H0, H1] = R.E.map(z => AX(z)), v0 = vA(E0, A), v1 = vA(E1, A), W0 = sayP(orW(p, 0, l)), W1 = sayP(orW(p, 1, l)), N0 = sayP(orW(p, 0, String(n))), N1 = sayP(orW(p, 1, String(n))), pl = s === "+", m0 = pl ? n + b : n - b, m1 = dv ? n / c : n * c, md = dv ? "÷" : "×", lev = q.l, df = r6(Math.abs(v0 - v1)), up0 = v0 > v1, dvW = c === 2 ? "halved" : `divided by ${c}`, muW = c === 2 ? "doubled" : `multiplied by ${c}`, opW = dv ? dvW : muW, exb = pl ? "added" : "taken away";
    if(lev === "mild") callS(add, "call", "", F({}), `${W0} ${W1} Do you end on the same number?`, [["b", "Yes, always"], ["a", "No, never"], ["c", "Only for some numbers"]], "a");
    if(lev === "med") add("sy", "Say why first", "Think about how much of it is " + opW + ".", { dur:700, st0:F({}), ask:askD(`${W0} Or: ${W1} Which one ends on the larger number?`, [Y(up0 ? "The first" : "The second", dv ? pl ? `in the first one, the ${b} is ${opW} as well, so less of it is left.` : `in the first one, the ${b} is ${opW} as well, so less comes off.` : `in the first one, the ${b} is ${opW} as well.`), [up0 ? "The second" : "The first", dv ? `In the first one, the ${b} is ${opW} too. In the second one, all of the ${b} is ${exb}.` : `In the first one, the ${b} is ${opW} too.`], ["They end on the same number", `They would only if it didn’t matter whether the ${b} is ${opW}. It does.`]]) });
    const slip = vA(`${n} ${s} ${b} ${md} ${c}`, {});
    add("a1", "One order", `Start with ${n}.`, { dur:900, st0:F({ hot:0 }), ask:askD(`${N0} Where do you end?`, [Y(vs(v0), `${n} ${s} ${b} = ${m0}, and ${m0} ${md} ${c} = ${vs(v0)}.`), [vs(v1), `That does the ${md} first. Here ${pl ? `add ${b}` : `take away ${b}`} first.`], [exV(slip) ? vs(slip, 2) : `about ${vs(slip, 1)}`, `There, only the ${b} is ${opW}. By then you have ${m0}.`], [vs(m0), `That is only the first step.`]]), stV:z => F(z === "a" ? { up:[2, 0], hot:0 } : { hot:0 }), fin:() => F({ up:[2, 0], hot:0 }) });
    add("b1", "The other order", `Start with ${n} again.`, { dur:500, st0:F({ up:[2, 0], hot:1 }), ask:askD(`${N1} Where do you end now?`, [Y(vs(v1), `${n} ${md} ${c} = ${m1}, and ${m1} ${s} ${b} = ${vs(v1)}.`), [vs(v0), `That is the other order. Here do the ${md} first.`], [vs(m1), "That is only the first step."]]), stV:z => F(z === "a" ? { up:[2, 2], hot:1 } : { up:[2, 0], hot:1 }), fin:() => F({ up:[2, 2], hot:1 }), w:[LINE(`<span class="wnC">${EQA(l, vs(n))}</span> ${vs(v0)} and ${vs(v1)}`, { gate:"b1" })] });
    const df2 = dv ? `In the first one, the ${b} is ${opW} as well` : `In the first one, the ${b} is ${opW} as well`;
    add("wy", "Why are they different?", "The same number, and the same two steps.", { dur:900, back:lev === "mild" ? calledBack("call", { a:"no, never", b:"yes, always", c:"only for some numbers" }, "a") : null, st0:F({ up:[2, 2], rw:1 }), ask:Object.assign(askD(`Why don’t they end on the same number?`, [Y(df2, dv ? `in the second one, all of the ${b} is ${exb}.` : `${b} is ${exb} ${c} times there, and only once in the second one.`), [`In the second one, the ${b} is ${opW} as well`, `There the ${b} comes after the ${md}, so it is ${exb} once.`], [`You should always ${pl ? "add" : "take away"} first`, "You do the steps in the order you are told. Both orders are possible."]]), { ms:1000 }), stV:z => F({ up:[2, 2], rw:1, df:z === "a" ? 1 : 0 }), fin:() => F({ up:[2, 2], rw:1, df:1 }), w:[SENT(`${df2}.`, { gate:"wy" })] });
    const U = { up:[2, 2], rw:1 }, U0 = { up:[2, 2], rw:1, df:1 }, wr1 = dv ? [AX(`${l} ${s} ${b}/${c}`), `There, only the ${b} is ${opW}.`] : [AX(`${l} ${s} ${b} × ${c}`), `× is worked out before ${s}, so there only the ${b} is multiplied.`];
    add("wa", `Now write it for ${X}`, "The first order.", { dur:300, st0:F(Object.assign({}, U0, { nm:0, hot:0, hd:[1, 1] })), ask:askD(`${W0} How do you write it?`, [Y(H0, dv ? `all of ${AX(`${l} ${s} ${b}`)} is ${opW}.` : `${c} groups of all of ${AX(`${l} ${s} ${b}`)}.`), [H1, `There, only the ${X} is ${opW}. That is the other order.`], wr1]), stV:z => F(Object.assign({}, U0, { nm:0, hot:0, ex:z === "a" ? [1, 0] : [0, 0], hd:[z === "a" ? 0 : 1, 1] })), fin:() => F(Object.assign({}, U0, { nm:0, hot:0, ex:[1, 0], hd:[0, 1] })), w:[SENT(W0, { gate:"wa" }), LINE(H0, { gate:"wa", ans:true })] });
    add("br", dv ? "What does the long bar do?" : "What do the brackets do?", `Look at ${H0}.`, { ask:askD(dv ? `What does the bar in ${H0} tell you?` : `What do the brackets in ${H0} tell you?`, dv ? [Y(`Work out ${AX(`${l} ${s} ${b}`)} first, then divide all of it by ${c}`, "the bar keeps the top together, as brackets do."), [`Divide ${X} by ${c}, then ${pl ? "add" : "take away"} ${b}`, `Then the bar would be under the ${X} only: ${H1}.`], [`Divide the ${b} by ${c}`, "Everything above the bar is divided."]] : [Y(`Work out ${AX(`${l} ${s} ${b}`)} first, then there are ${c} groups of all of it`, "the brackets keep it together."), [`Multiply ${X} by ${c}, then ${pl ? "add" : "take away"} ${b}`, `That is what it would say with no brackets: ${H1}.`], [`The ${b} isn’t multiplied`, `It is. The ${b} is inside the brackets.`]]), w:[SENT(dv ? "The bar works like brackets: everything above it is divided." : "Brackets keep the numbers inside them together: work that out first.", { gate:"br" })] });
    add("wb", "And the second order?", "Does this one need anything to keep it together?", { dur:300, st0:F(Object.assign({}, U0, { nm:0, hot:1, ex:[1, 0], hd:[0, 1] })), ask:askD(`${W1} How do you write it?`, [Y(H1, dv ? `only the ${X} is over ${c}.` : `it needs no brackets, because × is worked out before ${s}.`), [H0, `That does the ${pl ? "adding" : "taking away"} first.`], dv ? [AX(`${l} ${s} ${b}/${c}`), `There, only the ${b} is ${opW}.`] : [AX(`${c}(${l})${b}`.replace(/.*/, pl ? `${c + b}${l}` : `${b} − ${c}${l}`)), pl ? `That would be ${b} more groups of ${X}. With ${n} it is ${(c + b) * n}.` : `That starts with ${b}. Here ${b} comes off.`]]), stV:z => F(Object.assign({}, U0, { nm:0, hot:z === "a" ? null : 1, ex:z === "a" ? [1, 1] : [1, 0], hd:[0, z === "a" ? 0 : 1] })), fin:() => F(Object.assign({}, U0, { nm:0, ex:[1, 1] })), w:[SENT(W1, { gate:"wb" }), LINE(H1, { gate:"wb", ans:true })] });
    if(set.tem) add("tm", "Leave the brackets out?", "A student thinks they don’t matter.", { ask:askD(dv ? `A student writes ${wr1[0]} for the first one. What would you say?` : `A student writes ${wr1[0]} for the first one, “because I add first anyway”. What would you say?`.replace("I add", pl ? "I add" : "I take away"), [Y(dv ? `The bar has to be under all of ${AX(`${l} ${s} ${b}`)}` : "Someone reading it will multiply first", dv ? `there, only the ${b} is ${opW}.` : `so for them only the ${b} is ${opW}. The brackets tell them what you did.`), ["It is right, because it is written in the order you did it", `The one who reads it follows the rules, not your order: with ${n} they get ${exV(slip) ? vs(slip, 2) : `about ${vs(slip, 1)}`}, not ${vs(v0)}.`], ["Brackets are only there to make it neat", `They change what it is worth: ${vs(v0)} with them, and ${exV(slip) ? vs(slip, 2) : `about ${vs(slip, 1)}`} without.`]]) });
    if(set.what){ const g = odR(p, l, n), big = up0 ? "first" : "second", W = dv ? `in the first one the ${b} is only ${vs(b / c)}, and in the second one it is all ${b}.` : c === 2 ? `one more ${b} is ${exb} in the first one.` : `${c - 1} more ${b}s are ${exb} in the first one.`; add("df", "How far apart are they?", `Slide ${X}, and compare the two.`, Object.assign({ dur:300, ask:Object.assign(askD(`Slide ${X}. How much ${dv ? "larger" : "larger"} is the ${big} one?`, [Y(`Always ${vs(df)}`, W), [`It depends on ${X}`, `Try a few: they stay ${vs(df)} apart.`], [`Always ${vs(df === b ? b * 2 : b)}`, `Look at the two answers for one number.`]]), { ms:700 }) }, slideD("df", (Lt, z) => F(Object.assign({}, U0, { nm:0, val:1, ex:[1, 1], sl:{ lo:g.lo, hi:g.hi }, hand:z.hand }), Lt), { L:A, all:[], end:A }))); }
    live(add, "Choose two steps, and compare the two orders.");
  }
  /* words that can be read in two ways */
  function stepsAm(add, q, R, set){
    const { c, b, dv } = q, p = R.p, l = q.L, X = LX(l), n = q.n, A = { [l]:n }, F = odF(p, l, n), [H0, H1] = R.E.map(z => AX(z)), v0 = vA(R.E[0], A), v1 = vA(R.E[1], A), an = dv ? `half of ${l}` : c === 2 ? `double ${l}` : `${c} times ${l}`, s = q.sen || `${an} plus ${b}`, kd = dv ? "(d" : "a(b", k2 = dv ? "d+b" : "ab", G0 = sayW(kd, c, b, l), G1 = sayW(k2, c, b, l), h = hsh(qSig(q)), g0 = G0[h % 2 && G0[1] ? 1 : 0], g1 = G1[h % 2 ? 1 : 0], U = { nm:0 };
    add("hr", "Two students hear it", `Mia writes ${H0}. Sam writes ${H1}.`, { dur:900, st0:F({ nm:0, up:[2, 2], ex:[1, 1] }), ask:askD(`${sayQ(s)}. Mia writes ${H0}, and Sam writes ${H1}. Who is right?`, [Y("Either could be. The words fit both", `they don’t say what is ${dv ? "halved" : c === 2 ? "doubled" : `multiplied by ${c}`}: only ${X}, or all of ${AX(`${l} + ${b}`)}.`), ["Only Sam, because you read from left to right", `Mia read it that way too: ${dv ? "half of" : c === 2 ? "double" : `${c} times`} … “${X} plus ${b}”.`], ["Only Mia, because adding comes first", "Nothing in the words says that the adding comes first."]]) });
    add("nu", "Does it matter?", `Put ${n} in both.`, { dur:300, st0:F({ nm:1, up:[0, 0] }), ask:askD(`${X} is ${n}. What do Mia and Sam get?`, [Y(`Mia ${vs(v0)}, and Sam ${vs(v1)}`, "so it matters. They aren’t the same."), [`They both get ${vs(v1)}`, `Mia adds first: ${n} + ${b} = ${n + b}.`], [`They both get ${vs(v0)}`, `Sam does ${dv ? `${n} ÷ ${c}` : `${n} × ${c}`} first.`]]), stV:z => F(z === "a" ? { nm:1, up:[2, 2], ex:[1, 1], rw:1 } : { nm:1, up:[0, 0] }), fin:() => F({ nm:1, up:[2, 2], ex:[1, 1], rw:1 }), w:[LINE(`<span class="wnC">${EQA(l, vs(n))}</span> ${inN(R.E[0], l, n)}, ${inN(R.E[1], l, n)}`, { gate:"nu" })] });
    add("fx", "Say it so that nobody can get it wrong", "It has to say what comes first.", { dur:300, st0:F({ nm:0, up:[2, 2], ex:[1, 1], rw:1, hot:0 }), ask:askD(`Which one can only mean ${H0}?`, [Y(sayQ(g0), "the adding is clearly done first."), [sayQ(g1), `That is ${H1}.`], [sayQ(s), "That is the one with two meanings."]]), w:[SENT(`${H0}: ${htW(upW(g0))}.`, { gate:"fx" })] });
    add("fy", "And the other one?", "Now the adding comes last.", { dur:300, st0:F({ nm:0, up:[2, 2], ex:[1, 1], rw:1, hot:1 }), ask:askD(`Which one can only mean ${H1}?`, [Y(sayQ(G1[h % 2 ? 0 : 1] || G1[0]), "only the letter is " + (dv ? "halved." : c === 2 ? "doubled." : `multiplied by ${c}.`)), [sayQ(G0[h % 2 && G0[1] ? 0 : 1] || G0[0]), `That is ${H0}.`], [sayQ(s), "That is the one with two meanings."]]), w:[SENT(`${H1}: ${htW(upW(G1[h % 2 ? 0 : 1] || G1[0]))}.`, { gate:"fy" })] });
    add("ho", "What makes a sentence clear?", "Look at the clear ones again.", { dur:300, st0:F({ nm:0, up:[2, 2], ex:[1, 1], rw:1 }), ask:askD("What do the clear sentences do?", [Y("They show what comes first", "with “then”, with a pause, or by naming one part, such as “the sum of”."), ["They use fewer words", "Some of them are longer. It is the order that has to be clear."], ["They always put the adding first", "Only when the adding should come first."]]), w:[SENT("Say what comes first: use “then”, a pause, or a name such as “the sum of”.", { gate:"ho" })] });
    live(add, "Choose two steps, and compare the two orders.");
  }
  /* think of a number */
  function stepsTr(add, q, R, set){
    const z = TRK[q.i], [a, b2] = z.A, f = n => vA(z.e, { n }), fa = f(a), fb = f(b2), tl = z.o.join(" "), mids = n => z.mid.map(e => vs(vA(e, { n }), 2)).join(", then "), ST0 = (n, o) => Object.assign({ m:"br", rows:z.r.map((e, i) => ({ e, v:1, lb:i ? z.mid[i - 1] : e })), L:{ n }, nm:1, M:Math.max(...z.r.map(e => pcsA(e, { n:Math.max(a, b2) + 1 }).full)), up:0 }, o || {}), K = z.r.length, X = LX("n"), E = AX(z.e);
    add("t1", `Start with ${a}`, "Do each step in your head.", { dur:900, st0:ST0(a, { up:0 }), ask:Object.assign(askD(`Start with ${a}. ${tl} Where do you end?`, [Y(vs(fa), `${a}, then ${mids(a)}.`), [vs(vA(z.bad[0][0], { n:a }), 2), z.bad[0][1].replace(/`([^`]+)`/g, "number")], [vs(fa + a), `Do them one at a time: ${mids(a)}.`], [vs(Math.max(1, fa - 1) === fa ? fa + 2 : Math.max(1, fa - 1)), `Do them one at a time: ${mids(a)}.`]]), { ms:1800 }), stV:v => ST0(a, { up:v === "a" ? K : 0 }), fin:() => ST0(a, { up:K }), w:[SENT(`Start with ${a}, and end on ${vs(fa)}.`, { gate:"t1" })] });
    add("t2", `Start with ${b2}`, "The same steps.", { dur:600, st0:ST0(b2, { up:0 }), ask:Object.assign(askD(`Now start with ${b2}. Where do you end?`, [Y(vs(fb), `${b2}, then ${mids(b2)}.`), ...(fa !== fb ? [[vs(fa), `That was for ${a}.`]] : [[vs(fb + b2), `Do them one at a time: ${mids(b2)}.`]]), [vs(fb + 3 === fa ? fb + 1 : fb + 3), `Do them one at a time: ${mids(b2)}.`]]), { ms:1800 }), stV:v => ST0(b2, { up:v === "a" ? K : 0 }), fin:() => ST0(b2, { up:K }), w:[SENT(`Start with ${b2}, and end on ${vs(fb)}.`, { gate:"t2" })] });
    add("no", "What do you notice?", `${a} ends on ${vs(fa)}, and ${b2} ends on ${vs(fb)}.`, { ask:askD("What seems to happen every time?", [Y(z.say, "for these two. Is it true for every number?"), ...z.no]) });
    add("wr", `Write it for ${X}`, `${X} is any number you could think of.`, { dur:300, ask:askD(`Start with ${X}. ${tl} How do you write that?`, [Y(E, "every step is done to all of what is there."), ...z.bad.map(y => [AX(y[0]), mt(y[1])])]), stV:v => ST0(b2, { up:K, nm:v === "a" ? 0 : 1 }), fin:() => ST0(b2, { up:K, nm:0 }), w:[LINE(E, { gate:"wr" })] });
    add("wy", "Why does it always happen?", "Follow the strips from the top to the bottom.", { ask:askD(`${z.say}. Why does it work for every number?`, [Y(z.why[0], `so ${E} is always ${AX(z.end)}.`), ...z.why.slice(1).map(y => [y[0], y[1]])]), w:[LINE(`${E} = ${AX(z.end)}`, { gate:"wy", ans:true })] });
    live(add, "Choose two steps, and compare the two orders.");
  }

  /* ---------------- tab 3: say it back ---------------- */
  function stepsOc(add, q, R, set){
    const l = q.L, X = LX(l), N = q.N, A = { [l]:N }, S4 = q.S, x = q.x, V = R.V, vv = V.map(e => vA(e, A)), E = AX(R.e), EO = AX(R.eo), F = o => Object.assign({ m:"sc", S:S4, L:A }, o || {}), CD = "ABCD", y = x === 0 ? 1 : 0, same = [0, 1, 2, 3].filter(i => i !== x), vR = vv[y], vO = vv[x], vT = v => abV(v), tr = treeOf(S4[y]);
    callS(add, "cl", "Read all four. Three of them say the same.", F(), "Three of these say the same thing. Which one is different?", [0, 1, 2, 3].map(i => [CD[i], CD[i]]), CD[x]);
    const nums = [...S4[y].matchAll(/\d+/g)].map(m => +m[0]), c0 = nums[nums.length - 1] || 2, wr = [vO, vR + 1, vR + 10, vR * 2].map(r6).filter((v, i, B) => !near(v, vR) && v > 0 && B.indexOf(v) === i);
    add("ts", "Try a number in all of them", `${X} is ${N}.`, { dur:300, st0:F({ hi:y }), ask:Object.assign(askD(`Start with ${CD[y]}: ${sayq(nmL(S4[y], l, N))}. What is it?`, [Y(vT(vR), `${fuL(tr, l, N)} ${eqV(vR)}.`), ...wr.slice(0, 2).map((v, i) => [vT(v), i === 0 && near(v, vO) ? `That is ${AX(R.eo)}. Read it again, and look at what happens to ${N}.` : `Read it again: ${fuL(tr, l, N)}.`])]), { ms:900 }), stV:z => F(z === "a" ? { V } : { hi:y }), fin:() => F({ V }), w:[LINE(`<span class="wnC">${EQA(l, vs(N))}</span> ${[0, 1, 2, 3].map(i => `${CD[i]} ${vT(vv[i])}`).join(", ")}`, { gate:"ts" })] });
    add("wh", "Which one is different?", "The number under each one shows what it is worth.", { back:() => { const v = S.votes.cl; return v == null ? "" : ` You said ${v}.`; }, ask:{ q:"So which one is different?", ms:900, keep:true, ok:CD[x], opts:[0, 1, 2, 3].map(i => [CD[i], CD[i]]), why:Object.fromEntries([0, 1, 2, 3].map(i => [CD[i], i === x ? Yes(`it is ${vT(vO)}, and the others are ${vT(vR)}.`) : `${CD[i]} is ${vT(vR)}, and so are ${same.filter(j => j !== i).map(j => CD[j]).join(" and ")}.`])) }, stV:z => F(z === CD[x] ? { V, hi:x } : { V }), fin:() => F({ V, hi:x }) });
    const third = R3(R.e, R.eo, l);
    add("mn", `What does ${CD[x]} say?`, "Write it as an expression.", { ask:askD(`${CD[x]} says ${sayq(S4[x])}. How do you write it?`, [Y(EO, `with ${N} it is ${vT(vO)}.`), [E, `That is what the other three say. With ${N} it is ${vT(vR)}.`], third]), w:[LINE(`${CD[x]}: ${EO}`, { gate:"mn" })] });
    add("an", "And the other three?", "They all say the same.", { ask:askD(`${same.map(i => CD[i]).join(", ").replace(/, (\w)$/, " and $1")} all say the same. How do you write it?`, [Y(E, `with ${N} it is ${vT(vR)}.`), [EO, `That is what ${CD[x]} says.`], third]), stV:z => F(z === "a" ? { X:V, hi:x } : { V, hi:x }), fin:() => F({ X:V, hi:x }), w:[LINE(E, { gate:"an", ans:true })] });
    if(set.what){ const mo = moreW(R.e, l).filter(z => !S4.includes(z)), bd = moreW(R.eo, l).filter(z => !S4.includes(z)), h = hsh(qSig(q)); if(mo.length && bd.length) add("nw", "Is there another way to say it?", `It has to say ${E}.`, { ask:askD(`Which one also says ${E}?`, [Y(htW(upW(mo[h % mo.length])), "there is nearly always more than one way."), [htW(upW(bd[h % bd.length])), `That is ${EO}.`], [htW(upW(S4[x])), `That is ${CD[x]}, the different one.`]]) }); }
    live(add, "Change the expression, and see how many ways there are to say it.");
  }
  /* a third expression that is neither of the two */
  function R3(e, eo, l){ const A1 = { [l]:7.3 }, u = [vA(e, A1), vA(eo, A1)], n = [...e.matchAll(/\d+/g)].map(m => +m[0]), c = n[0] || 2, d = n[1], C = d ? [`${c + d}${l}`, `${c}${l} − ${d}`, `${d}${l} + ${c}`] : [`${c}${l}`, `${l} + ${c}`, `${l} − ${c}`], z = C.find(y => !u.some(v => near(v, vA(y, A1)))); return [AX(z), /^\d+[a-z]$/.test(z) ? `That is ${/^\d+/.exec(z)[0]} groups of ${LX(l)}.` : `Say it: ${htW(lowS(moreW(z, l)[0]))}.`]; }
  /* every way in the bank to say an expression of one or two steps */
  function moreW(e, l){
    const m = s => new RegExp("^" + s.replace(/L/g, l) + "$").exec(e.replace(/\s/g, "")); let z;
    if((z = m("L\\+(\\d+)"))) return phW("+", +z[1]).map(s => fillW(s, +z[1], l)); if((z = m("L−(\\d+)"))) return phW("−", +z[1]).map(s => fillW(s, +z[1], l)); if((z = m("(\\d+)−L"))) return phW("r−", +z[1]).map(s => fillW(s, +z[1], l)); if((z = m("(\\d+)L"))) return phW("×", +z[1]).map(s => fillW(s, +z[1], l)); if((z = m("L/(\\d+)"))) return phW("÷", +z[1]).map(s => fillW(s, +z[1], l)); if((z = m("(\\d+)/L"))) return [...phW("r÷", +z[1]), "share {c} equally among {n} people"].map(s => fillW(s, +z[1], l));
    const sg = s => s === "+" ? 1 : -1; if((z = m("(\\d+)L([+−])(\\d+)"))) return sayW("ab", +z[1], sg(z[2]) * z[3], l); if((z = m("(\\d+)\\(L([+−])(\\d+)\\)"))) return sayW("a(b", +z[1], sg(z[2]) * z[3], l); if((z = m("L/(\\d+)([+−])(\\d+)"))) return sayW("d+b", +z[1], sg(z[2]) * z[3], l); if((z = m("\\{L([+−])(\\d+)\\}/\\{(\\d+)\\}"))) return sayW("(d", +z[3], sg(z[1]) * z[2], l); if((z = m("(\\d+)−(\\d+)L"))) return sayW("r", +z[2], +z[1], l); return [];
  }
  /* which one isn’t clear? */
  function stepsUc(add, q, R, set){
    const l = q.L, X = LX(l), N = q.N, A = { [l]:N }, S4 = q.S, x = q.x, CD = "ABCD", T2 = rdW(S4[x]).T.map(exW), v2 = T2.map(e => vA(e, A)), V = q.S.map((s, i) => i === x ? null : exW(treeOf(s))), F = o => Object.assign({ m:"sc", S:S4, L:A }, o || {}), ab = T2.find(e => !/\(/.test(e)), br = T2.find(e => /\(/.test(e)), m = /^(\d+)[a-z] \+ (\d+)/.exec(ab), a = +m[1], b = +m[2], G0 = sayW("a(b", a, b, l), G1 = sayW("ab", a, b, l), HA = AX(ab), HB = AX(br);
    callS(add, "cl", "Try to read each one in two ways.", F(), "One of these can be read in two ways. Which one?", [0, 1, 2, 3].map(i => [CD[i], CD[i]]), CD[x]);
    add("wh", "Which one isn’t clear?", "Say each one out loud.", { dur:300, back:() => { const v = S.votes.cl; return v == null ? "" : ` You said ${v}.`; }, ask:{ q:"Which one could mean two different things?", ms:900, keep:true, ok:CD[x], opts:[0, 1, 2, 3].map(i => [CD[i], CD[i]]), why:Object.fromEntries([0, 1, 2, 3].map(i => [CD[i], i === x ? Yes(`it doesn’t say if the ${b} is ${a === 2 ? "doubled" : `multiplied by ${a}`} too.`) : `${CD[i]} can only be ${AX(V[i])}.`])) }, stV:z => F(z === CD[x] ? { hi:x } : {}), fin:() => F({ hi:x }) });
    add("tw", "What are its two meanings?", `Read it with a pause, in two different places.`, { ask:askD(`What could ${sayq(S4[x])} mean?`, [Y(`${HA} or ${HB}`, `with ${N}, that is ${vs(vA(ab, A))} or ${vs(vA(br, A))}.`), [`${HA} or ${AX(`${b}${l} + ${a}`)}`, `Nothing says ${b} groups of ${X}.`], [`${HB} or ${AX(`${a + b}${l}`)}`, `Nothing puts the ${a} and the ${b} together.`]]), w:[LINE(`${HA} or ${HB}`, { gate:"tw" })] });
    const h = hsh(qSig(q)), g = G0[h % 2 && G0[1] ? 1 : 0]; add("fx", "Mend it", `Make it say ${HB}, and nothing else.`, { ask:askD(`How could you say ${HB} so that nobody gets it wrong?`, [Y(sayQ(g), "the adding clearly comes first."), [sayQ(G1[1]), `That is ${HA}.`], [sayQ(S4[x]), "That still has two meanings."]]), w:[SENT(`${HB}: ${htW(upW(g))}.`, { gate:"fx" })] });
    add("cr", "What do the clear ones say?", "The other three have only one meaning.", { ask:askD(`What does ${CD[x === 0 ? 1 : 0]} say?`, (i => { const e = V[i], o = e === ab ? br : ab; return [Y(AX(e), `${/\(/.test(e) ? "the adding comes first." : "the multiplying comes first."}`), [AX(o), `There, the ${/\(/.test(o) ? "adding" : "multiplying"} comes first.`], [AX(`${a}${l} − ${b}`), "Nothing is taken away."]]; })(x === 0 ? 1 : 0)), stV:() => F({ X:q.S.map((s, i) => i === x ? "?" : V[i]), hi:x }), fin:() => F({ X:q.S.map((s, i) => i === x ? "?" : V[i]), hi:x }) });
    live(add, "Change the expression, and see how many ways there are to say it.");
  }
  /* which story fits? */
  function stepsFs(add, q, R, set){
    const z = FS[q.i], l = z.L, X = LX(l), N = z.N, A = { [l]:N }, E = AX(z.e), v = vA(z.e, A), F = o => Object.assign({ m:"br", rows:rowsE(z.e, l, 1), L:A, nm:0, M:Math.max(...rowsE(z.e, l).map(r => pcsA(r.e, A).full)) * 1.05 }, o || {}), h = hsh(qSig(q)), w = z.S.slice(1), k = h % 2, W = w[k], vw = vA(W[1], A);
    add("wh", "Which story fits?", "Read each one to the end.", { dur:900, st0:F(), ask:askD(`Which story could be ${E}?`, [Y(mt(z.S[0]), `it is ${E}.`), ...w.map(y => [mt(y[0]), mt(y[2])])]), w:[LINE(E, { gate:"wh" })] });
    add("n", "Say what the parts are", "Every part of the maths is something in the story.", { ask:askD(mt(z.q), [Y(mt(z.a[0]), "it is a number."), ...z.a.slice(1).map(y => [mt(y[0]), mt(y[1])])]) });
    add("ck", "Check with a number", `${X} is ${N}.`, { st0:F({ nm:0 }), ask:askD(`${mt(z.S[0])} ${X} is ${N}. What is the answer?`, [Y(vs(v), `${wkA(z.e, A)}.`), [abV(vA(w[0][1], A)), `That is ${AX(w[0][1])}, for one of the other stories.`], [abV(vA(w[1][1], A)), `That is ${AX(w[1][1])}, for one of the other stories.`]]), stV:y => F(y === "a" ? { nm:1, rows:rowsE(z.e, l, 1, 1) } : {}), fin:() => F({ nm:1, rows:rowsE(z.e, l, 1, 1) }), w:[LINE(`${WN(A)} ${wkA(z.e, A)}`, { gate:"ck" })] });
    const other = w[1 - k]; add("ot", "What does another story say?", "It has the same numbers in it.", { ask:askD(`${mt(W[0])} How do you write that?`, [Y(AX(W[1]), `with ${N} it is ${abV(vw)}, not ${vs(v)}.`), [E, `${mt(W[2])}`], [AX(other[1]), `With ${N} that is ${abV(vA(other[1], A))}. Try the story with ${N}.`]]), w:[LINE(AX(W[1]), { gate:"ot" })] });
    live(add, "Change the expression, and see how many ways there are to say it.");
  }
  /* strips for an expression that has no sentence */
  function rowsE(e, l, c, v){ const m = /^\{(.*)\}\/\{(\d+)\}$/.exec(e); return m ? [{ e:m[1], cut:c ? +m[2] : 0 }, Object.assign({ e }, v ? { v:1 } : {})] : [{ e:l }, Object.assign({ e }, v ? { v:1 } : {})]; }

  /* ---------------- tab 4: a pattern ---------------- */
  const nthW = n => ["", "first", "second", "third", "fourth", "fifth", "sixth"][n] || nth(n);
  function stepsPt(add, q, R, set){
    const e = q.e, l = q.L, X = LX(l), E = AX(e), { a, b, f } = R.c, up = a > 0, ua = Math.abs(a), Nc = up ? Math.min(6, ua > 5 ? 5 : 6) : Math.min(6, Math.floor(b / ua)), F = o => Object.assign({ m:"pt", E:[e], l, N:Nc, up:0 }, o || {}), v = [0, 1, 2, 3, 4, 5, 6].map(f), wn = n => EQA(l, String(n)), one = a === 1, bt = b === 0, lots = `${ua} group${ua === 1 ? "" : "s"}`, T = q.T, t10 = f(10);
    if(q.l === "med") add("sy", "Say why first", "Look at the expression, before you put any numbers in.", { dur:700, st0:F(), ask:askD(`Put 1, 2, 3, … into ${E}. What will the numbers do?`, [Y(`Go ${up ? "up" : "down"} by ${ua} each time`, `there is one more group of ${ua} each time, and it is ${up ? "added" : "taken away"}.`), [`Go ${up ? "down" : "up"} by ${up ? Math.abs(b) : ua} each time`, up ? `The ${Math.abs(b)} is taken away once each time. It doesn’t build up.` : `More is taken away each time, so what is left is smaller.`], [`Go ${up ? "up" : "down"} by 1 each time`, `${X} goes up by 1, but there are ${ua} groups of it.`]]) });
    add("in", "Start with 1", `The first number is when ${wn(1)}.`, { dur:900, st0:F(), ask:askD(`What is the first number of ${E}?`, [Y(vs(v[1]), `${inN(e, l, 1)}.`), [bt ? vs(ua + 1) : vs(b), bt ? `${X} is 1: ${inN(e, l, 1)}.` : `That is when ${X} is 0. Start with ${X} = 1.`.replace(/`/g, "")], one ? [vs(1), `That is ${X}. Add ${b} as well.`] : [`${ua}1${b > 0 ? ` + ${b}` : ""}`.replace(/ .*/, ""), `${AX(`${ua}${l}`)} is ${ua} × ${X}, so put ${ua} × 1.`]]), stV:z => F({ up:z === "a" ? 1 : 0 }), fin:() => F({ up:1 }), w:[LINE(`<span class="wnC">${wn(1)}</span> ${inN(e, l, 1)}`, { gate:"in" })] });
    const lst = k => k.map(x => vs(x)).join(", "); add("nx", "Then 2, then 3", `Put ${X} = 2 in, and then ${X} = 3.`, { ask:Object.assign(askD(`What are the next two numbers?`, [Y(lst([v[2], v[3]]), `${inN(e, l, 2)}, and ${inN(e, l, 3)}.`), one ? [lst([v[1] + b, v[1] + 2 * b]), `${X} goes up by 1 each time, and the ${b} stays as it is.`] : [lst([v[1] + (up ? 1 : -1), v[1] + (up ? 2 : -2)]), `${X} goes up by 1 each time, but there are ${ua} groups of it. Put 2 in.`], [lst([v[1] * 2, v[1] * 3]), bt ? "" : `That goes up by the first number each time. Put 2 in: ${inN(e, l, 2)}.`], [lst([v[2], v[2] * 2]), `Put 3 in: ${inN(e, l, 3)}.`]].filter(z => z[1] !== "")), { ms:1200 }), stV:z => F({ up:z === "a" ? 3 : 1 }), fin:() => F({ up:3 }) });
    add("up", "How much does it change?", "Look from each number to the next one.", { dur:900, st0:F({ up:Nc }), ask:Object.assign(askD(`How much does it go ${up ? "up" : "down"} by each time?`, [Y(vs(ua), `each one is ${ua} ${up ? "more" : "less"} than the one before: ${lst(v.slice(1, 5))}.`), one ? [vs(b), `The ${b} is there every time. Look at the difference: ${v[2]} − ${v[1]}.`] : [vs(1), `${X} goes up by 1. Look at the numbers: ${v[2]} and ${v[1]} are ${ua} apart.`], [vs(v[1] === ua || !one && v[1] === 1 ? ua + 1 : v[1]), v[1] === ua || !one && v[1] === 1 ? `Take one from the next: ${Math.max(v[2], v[1])} − ${Math.min(v[2], v[1])}.` : "That is the first number."], ...(!one && ua === 1 ? [[vs(b), "That is what it starts from."]] : [])]), { ms:1000 }), stV:z => F({ up:Nc, df:z === "a" ? 1 : 0 }), fin:() => F({ up:Nc, df:1 }), w:[LINE(lst(v.slice(1, Nc + 1)) + ", …", { gate:"up", ans:true })] });
    add("wy", `Why ${ua}?`, "Look at the piece with the orange edge.", { ask:askD(`Why does it change by ${ua} each time?`, one ? [Y(`${X} goes up by 1, and the ${b} stays as it is`, `only ${X} is changing.`), [`Because the first number is ${v[1]}`, `Another expression can start at ${v[1]} and go up by more.`], [`Because of the + ${b}`, `The ${b} is there once every time, so it changes nothing from one number to the next.`]] : [Y(ua === 1 ? `Each time ${X} goes up by 1, 1 more is taken away` : `Each time ${X} goes up by 1, there is one more group of ${ua}${up ? "" : " to take away"}`, bt ? `${AX(`${ua}${l}`)} is ${X} groups of ${ua}.` : up ? `the ${b < 0 ? `− ${-b}` : `+ ${b}`} is there only once every time.` : `the ${b} at the start stays the same.`), bt ? [`Because ${X} goes up by ${ua}`, `${X} goes up by 1: 1, 2, 3.`] : [up ? `Because of the ${b < 0 ? `− ${-b}` : `+ ${b}`}` : `Because it starts from ${b}`, up ? "That is there once every time, so it changes nothing from one number to the next." : `${b} is where it starts. It is the same every time.`], [`Because the first number is ${v[1]}`, "The first number doesn’t say how the next ones change."]]), w:[SENT(one ? `${X} goes up by 1, so ${E} goes up by 1.` : ua === 1 ? "1 more is taken away each time, so it goes down by 1." : `One more group of ${ua} each time, so it goes ${up ? "up" : "down"} by ${ua}.`, { gate:"wy" })] });
    if(up) add("tn", "Jump to the 10th", "There is no need to write all of them.", { dur:300, st0:F({ up:Nc, df:1 }), ask:Object.assign(askD(`What is the 10th number?`, [Y(vs(t10), `${inN(e, l, 10)}.`), [vs(f(5) * 2), bt ? "" : `Doubling the 5th number doubles the ${Math.abs(b)} as well.`], one ? [vs(10 * b), `That is 10 × ${b}. Put 10 in: ${inN(e, l, 10)}.`] : bt ? [vs(10 + ua), `That adds. ${AX(e)} is ${ua} × ${X}.`] : [vs(10 * ua), `That is ${ua} × 10. ${b < 0 ? `Take away ${-b}` : `Add ${b}`} as well.`], bt ? [vs(9 * ua), `That is the 9th. Put 10 in: ${inN(e, l, 10)}.`] : [vs(v[1] * 10), `That is 10 times the first number, so the ${Math.abs(b)} is there 10 times.`]].filter(z => z[1] !== "")), { ms:1200 }), stV:z => F(z === "a" ? { up:Nc, far:10 } : { up:Nc, df:1 }), fin:() => F({ up:Nc, far:10 }), w:[LINE(`<span class="wnC">${wn(10)}</span> ${inN(e, l, 10)}`, { gate:"tn" })] });
    else { const z0 = r6(b / ua), k = isInt(z0) ? z0 : Math.floor(z0); add("tn", "How far does it go?", `Keep going, until ${E} is as small as it can be without going below 0.`, { dur:300, st0:F({ up:Nc, df:1 }), ask:askD(`What is the last number that isn’t below 0?`, [Y(vs(f(k)), `when ${X} is ${k}: ${inN(e, l, k)}.`), [vs(f(k) + ua), `There is one more after that: ${f(k) + ua} − ${ua} = ${vs(f(k))}.`], [vs(1), f(k) === 1 ? "" : `It goes down by ${ua} each time from ${v[1]}. Does it land on 1?`], [vs(ua), `It goes down by ${ua} each time. Keep going.`], ...(ua === 1 ? [[vs(2), "Keep going. There is more to take away."]] : [])].filter(y => y[1] !== "")), w:[LINE(`<span class="wnC">${wn(k)}</span> ${inN(e, l, k)}`, { gate:"tn" })] }); }
    if(set.what && up && T){ const k = r6((T - b) / a), yes = isInt(k) && k > 0, lo = Math.floor(k), pr = lo > 0 ? `${inN(e, l, lo)}, and the next one is ${f(lo + 1)}` : `The first number is already ${v[1]}`; add("bl", `Is ${T} one of the numbers?`, "It goes on forever.", { dur:300, st0:F({ up:Nc, df:1 }), ask:askD(`Will ${T} ever come up?`, yes ? [Y(`Yes, when ${X} is ${vs(k)}`, `${inN(e, l, k)}.`), ["No, it goes past it", `It lands on it: ${inN(e, l, k)}.`], [`Yes, when ${X} is ${vs(k + 1)}`, `${inN(e, l, k + 1)}.`]] : [Y("No, it goes past it", lo > 0 ? `${pr}.` : lowS(`${pr}.`)), [`Yes, when ${X} is ${vs(Math.max(1, Math.round(k)))}`, `${inN(e, l, Math.max(1, Math.round(k)))}.`], [`Yes, because it goes on forever`, `It does, but it only lands on some numbers. ${pr}.`]]) }); }
    live(add, "Change the expression, and see what the pattern does.");
  }
  /* three patterns that meet once */
  function stepsCp(add, q, R, set){
    const z = CMP[q.i], m = z.m, EE = z.E, H = EE.map(e => AX(e)), X = LX("n"), f = (i, n) => vA(EE[i], { n }), v = f(0, m), F = o => Object.assign({ m:"pt", E:EE, l:"n", N:5, up:0 }, o || {}), n1 = m + 1, tr3 = n => EE.map((e, i) => f(i, n)), li = a => `${a[0]}, ${a[1]} and ${a[2]}`, a0 = f(0, 1), b0 = f(1, 0);
    add("in", `Put ${m} in all three`, `${X} is ${m}.`, { dur:900, st0:F({ at:m }), ask:askD(`${X} is ${m}. What are ${H[0]}, ${H[1]} and ${H[2]}?`, [Y(li(tr3(m)), "all three are the same here."), [li([v, v, 2 * m === v ? v + 1 : 2 * m]), 2 * m === v ? `${H[2]} is ${m} × ${m}.` : `${H[2]} is ${m} × ${m}, not 2 × ${m}.`], [li([a0 + m === v ? v + 2 : a0 + m, v, v]), `${H[0]} is ${a0} × ${m}.`]]), stV:y => F({ up:y === "a" ? m : 0, at:m }), fin:() => F({ up:m, at:m }), w:[LINE(`<span class="wnC">${EQA("n", String(m))}</span> ${li(tr3(m))}`, { gate:"in" })] });
    add("sm", "Are they the same expression?", "They gave the same number.", { ask:Object.assign(askD(`So are ${H[0]}, ${H[1]} and ${H[2]} always the same?`, [Y("No. Another number can split them", `when ${X} is ${n1}, they are ${li(tr3(n1))}.`), ["Yes, they gave the same number", `For ${m}. Try ${n1}: ${li(tr3(n1))}.`], ["Yes, but only for whole numbers", `${n1} is a whole number, and they are ${li(tr3(n1))}.`]]), { ms:1300 }), stV:y => F({ up:y === "a" ? 5 : m, at:y === "a" ? n1 : m }), fin:() => F({ up:5, at:n1 }), w:[LINE(`<span class="wnC">${EQA("n", String(n1))}</span> ${li(tr3(n1))}`, { gate:"sm" })] });
    add("st", "How does each one grow?", "Look from each number to the next one.", { ask:Object.assign(askD("Which one doesn’t go up by the same amount each time?", [Y(H[2], "it goes up by 3, then 5, then 7, then 9."), [H[0], `It goes up by ${a0} every time.`], [H[1], "It goes up by 1 every time."]]), { ms:1000 }), stV:y => F({ up:5, df:y === "a" ? 1 : 0 }), fin:() => F({ up:5, df:1 }), w:[SENT(`${H[0]} goes up by ${a0} each time.`, { gate:"st" }), SENT(`${H[1]} goes up by 1 each time.`, { gate:"st" }), SENT(`${H[2]} goes up by 3, then 5, then 7, and so on.`, { gate:"st" })] });
    add("wy", "Why does that one speed up?", `${H[2]} is ${X} groups of ${X}.`, { ask:askD(`Why does ${H[2]} go up by more each time?`, [Y("There is one more group, and every group is larger too", `${m} groups of ${m}, then ${n1} groups of ${n1}.`), [`${X} goes up by more each time`, `${X} goes up by 1 every time.`], ["It is doubled each time", `1, 4, 9: 4 doubled is 8, not 9.`]]), w:[SENT(`In ${H[0]} every group is the same size. In ${H[2]} the groups grow as well.`, { gate:"wy" })] });
    add("tn", "Far along the pattern", `${X} is 10.`, { dur:300, st0:F({ up:5, df:0 }), ask:Object.assign(askD(`${X} is 10. Which one is the largest?`, [Y(`${H[2]}. It is ${f(2, 10)}`, `the others are ${f(0, 10)} and ${f(1, 10)}.`), [`${H[0]}. It is ${f(0, 10)}`, `${H[2]} is 10 × 10 = 100.`], [`They are the same again`, `They are ${li(tr3(10))}.`]]), { ms:1200 }), stV:y => F(y === "a" ? { up:5, far:10 } : { up:5 }), fin:() => F({ up:5, far:10 }), w:[LINE(`<span class="wnC">${EQA("n", "10")}</span> ${li(tr3(10))}`, { gate:"tn", ans:true })] });
    live(add, "Change the expression, and see what the pattern does.");
  }
  const STEPS = { say:stepsSay, sty:stepsSay, stt:stepsStt, od:stepsOd, am:stepsAm, tr:stepsTr, oc:stepsOc, uc:stepsUc, fs:stepsFs, pt:stepsPt, cp:stepsCp };
  function stepsFor(add0, q, R, set){ const add1 = mixAdd(add0, q), add = (id, t, tip, o) => { const a = o && o.ask; if(a){ a.q = nwS(a.q); if(a.why) Object.keys(a.why).forEach(k => { a.why[k] = nwS(a.why[k]); }); } if(a && o.hands) a.q += `<span class="knR">${(o.ks || Object.keys(o.st0().L).filter(l => { const z = o.st0().sl; return !z || !z.only || z.only === l; })).map(l => `<span class="knB"><button type="button" data-act="kn" data-v="${l},-1" aria-label="${l} less">−</button><span data-dyn="kn${l}"></span><button type="button" data-act="kn" data-v="${l},1" aria-label="${l} more">+</button></span>`).join("")}</span>`; add1(id, t, tip, o); }; STEPS[q.k](add, q, R, set); }

  /* ---------------- which picture, on which step ---------------- */
  const askOf = (s, v) => s.ask && s.stV && v != null ? s.stV(v) : null, f0 = z => typeof z === "function" ? z() : z;
  const cardSt = () => { const s = ST[1]; let z = s && s.st0 ? f0(s.st0) : { m:"pt", E:["n"], l:"n", N:3, up:0 }; if(z.hand) z = Object.assign({}, z, { hand:0 }); return z; };
  const preS = k => k <= 0 ? cardSt() : ST[k].st0 ? f0(ST[k].st0) : finS(k - 1), finS = k => k <= 0 ? cardSt() : ST[k].fin ? ST[k].fin() : askOf(ST[k], ST[k].ask && ST[k].ask.ok) || preS(k), disS = k => k <= 0 ? cardSt() : askOf(ST[k], S.votes[ST[k].id]) || preS(k);
  const M1 = { wd:wdS, br:brS, od:odS, sc:scS, pt:ptS, tt:ttS };
  const same = (A, B) => A.m === B.m && (A.m === "wd" ? A.s === B.s && (A.i || 0) === (B.i || 0) : A.m === "br" ? A.rows.map(r => r.e).join("|") === B.rows.map(r => r.e).join("|") : A.m === "od" ? JSON.stringify(A.p) === JSON.stringify(B.p) : A.m === "sc" ? A.S.join("|") === B.S.join("|") : A.m === "pt" ? A.E.join("|") === B.E.join("|") && A.N === B.N : A.c === B.c);
  function drawS(sp, b, A, B, t, o){
    if(!same(A, B)){ if(A.m === B.m && t < 1){ M1[A.m](sp, b, t < .45 ? A : B, t < .45 ? A : B, 1, { o:t < .45 ? 1 - seg(t, 0, .42) : seg(t, .48, .92) }); return; } if(t < 1) M1[A.m](sp, b, A, A, 1, { o:1 - seg(t, 0, .4) }); M1[B.m](sp, b, B, B, 1, { o:t < 1 ? seg(t, .35, .9) : 1 }); return; }
    M1[B.m](sp, b, A, B, t, o);
  }
  function sceneRaw(k){
    G.sl = null; const sp = [], b = G.card ? { x:G.u * .5, y:G.u * .3, w:G.W - G.u, h:G.H - G.u * .6 } : roomK(k); if(innerHeight < 500 && !G.card) b.h = Math.min(b.h, Math.max(230, innerHeight - 40));
    if(G.card || k === 0){ G.rc = { x0:b.x, x1:b.x + b.w, y0:b.y, y1:b.y + b.h }; const c = cardSt(); drawS(sp, b, c, c, 1); return sp; }
    const L = liveAt(k), s = ST[k]; if(L){ const B = liveSt(L), lm = S.lm && S.run && S.run.lm ? S.lm : null; drawS(sp, b, lm ? lm.A : B, B, lm ? ease(lm.t) : 1); return sp; }
    const A = disS(k - 1), B = preS(k); if(G.e < 1){ drawS(sp, b, A, isS(k, "live") ? liveSt(needLive()) : B, G.e); return sp; }
    const v = S.votes[s.id], C = askOf(s, v); if(!C){ drawS(sp, b, B, B, 1); return sp; }
    const t = RV.id === s.id && RV.key === qKey ? RV.t : 1; if(t < 1) drawS(sp, b, RV.st || (RV.from != null ? askOf(s, RV.from) || B : B), C, C.scan || C.sl && C.sl.scan ? t : ease(t)); else drawS(sp, b, C, C, 1); return sp;
  }


  /* ---------------- hands: a knob slides along the line ---------------- */
  const canSl = () => { const s = ST[S.step]; return !!(s && atRest() && !(S.run && S.run.rv) && G.sl && (s.hands || isS(S.step, "live"))); };
  const moved = () => { REST.clear(); topSig = ""; };
  function slTo(l, x){
    const Z = G.sl; if(!Z) return; const st = Z.st || .5, v = clamp(Math.round(x / st) * st, Z.lo, Z.hi), s = ST[S.step];
    if(isS(S.step, "live")){ const L = needLive(); liveTo(L, l, v); moved(); return; }
    const f = fdOf(s.id), sum = s.sl && s.sl.sum; if(!f.L) f0(s.st0); if(f.L[l] === v) return; if(S.votes[s.id] != null) f.mv = 1; f.L[l] = v; if(sum != null) Object.keys(f.L).forEach(k => { if(k !== l) f.L[k] = r6(sum - v); }); if(Object.keys(f.L).length === 1 && !f.tr.includes(v)) f.tr.push(v); moved();
  }
  function handDown(p){ if(!canSl()) return false; const h = slAt(p); if(!h) return false; S.lm = null; S.drag = { l:h.l, off:h.off }; if(h.jump) handMove(p); return true; }
  function handMove(p){ if(!S.drag || !G.sl) return; slTo(S.drag.l, G.sl.F.V(p[0] + S.drag.off)); }
  function handUp(){} function handOver(p){ return canSl() && slAt(p) ? "grab" : ""; }
  const glide = (A, B, ms) => { moved(); if(!reduceMotion && JSON.stringify(A) !== JSON.stringify(B)){ S.lm = { A, t:0, ms }; S.run = { lm:true }; wake(); } };


  /* ---------------- the question card, and the line across the top ---------------- */
  const sQ = h => `<b class="stQ">${h}</b>`;
  function qLine(q, R){
    const k = q.k, l = R.L ? LX(R.L) : "", E = q.e ? AX(q.e) : ""; switch(k){
      case "say": return `${sayQ(q.s)}. ${sQ("How do you write it?")}`; case "sty": { const z = STY[q.i]; return `${mt(z.t)} ${sQ(z.a)}`; } case "stt": return `There are ${q.c} students for each teacher. ${sQ(`How do you write that, with ${LX("s")} students and ${LX("t")} teachers?`)}`;
      case "od": return `${sayP(orW(R.p, 0, q.L))} Or: ${sayP(orW(R.p, 1, q.L))} ${sQ("Is it the same?")}`; case "am": return `${sayQ(q.sen || `${q.dv ? `half of ${q.L}` : q.c === 2 ? `double ${q.L}` : `${q.c} times ${q.L}`} plus ${q.b}`)}. ${sQ("What does it mean?")}`; case "tr": return `Think of a number. ${TRK[q.i].o.join(" ")} ${sQ("What do you end with?")}`;
      case "oc": return `Four sentences. ${sQ("Which one is different?")}`; case "uc": return `Four sentences. ${sQ("Which one isn’t clear?")}`; case "fs": return `${AX(R.e)}. ${sQ("Which story fits?")}`;
      case "pt": return `Put 1, 2, 3, … into ${E}. ${sQ("What do the numbers do?")}`; case "cp": return `${CMP[q.i].E.map(e => AX(e)).join(", ")}. ${sQ("Are they the same?")}`;
    } return "";
  }
  const CT = { say:["Build what you hear", "Try it with a number first."], sty:["A story", "Try it with a number first."], stt:["Students and teachers", "Try some numbers before you decide."], od:["Two steps, two orders", "Start with a number, and do both."], am:["What did they hear?", "Say it out loud, in two ways."], tr:["Think of a number", "Try two different numbers."], oc:["Three the same, one different", "Read all four."], uc:["Can you read it in two ways?", "Say each one out loud."], fs:["Find the story", "What is each part?"], pt:["A pattern from an expression", "Put 1 in, then 2, then 3."], cp:["Three patterns", "Put a number in all three."] };
  const FIGK = new Set(["say", "stt", "tr", "pt", "cp", "fs"]);
  function cardParts(){
    const q = S.q, R = S.R, T = CT[q.k], h = qLine(q, R), big = q.k === "say"; return { t:T[0], s:TAG[q.tab], slot:big ? `<div class="prb bigS">${sayQ(q.s)}</div><div class="prb">${sQ("How do you write it?")}</div>` : `<div class="prb">${h}</div>`, fig:q.k === "oc" || q.k === "uc" ? cardFig(440, 200, 10.5) : q.k === "stt" ? cardFig(440, 150, 10.5) : "", note:T[1] };
  }
  let stSig = "";
  function showStory(){ const live = isS(S.step, "live"), h = live ? liveStory() : qLine(S.q, S.R); if(h === stSig) return; stSig = h; $("storyBar").innerHTML = `<div class="stV on">${NB(h)}</div>`; }

  /* =====================================================================
     EXPLORE
     ===================================================================== */
  /* 1: one step, and perhaps another. o the step, f turned round, c its number, w which way to say it, t2 and b2 the next step */
  const KD1 = L => (L.f && /[−÷]/.test(L.o) ? "r" : "") + L.o, S1st = L => { const P1 = phW(KD1(L), L.c); return fillW(P1[L.w % P1.length], L.c, "n"); }, sL1 = L => S1st(L) + (L.t2 ? `, then ${L.t2 === "+" ? `add ${L.b2}` : L.t2 === "−" ? `take away ${L.b2}` : `multiply by ${L.b2}`}` : ""), tL1 = L => treeOf(sL1(L)), eL1 = L => exW(tL1(L));
  const rg1 = L => { const k = KD1(L); return k === "−" ? [L.c, 30] : k === "r−" ? [0, L.c] : k === "r÷" ? [1, 12] : k === "÷" ? [0, 30] : [0, k === "×" ? 12 : 20]; }, fix1 = L => { const [a, b] = rg1(L); L.n = clamp(L.n, a, b); };
  /* 3: which first, and the numbers */
  const KD3 = L => L.d ? L.f ? "(d" : "d+b" : L.f ? "a(b" : "ab", W3 = L => sayW(KD3(L), L.a, L.b, "n"), E3 = L => exW(treeOf(W3(L)[0]));
  const e4 = L => { const a = L.a === 1 ? "n" : `${L.a < 0 ? "−" : ""}${Math.abs(L.a)}n`; return L.q ? L.b ? `n^2 + ${L.b}` : "n^2" : L.a < 0 ? `${L.b} − ${Math.abs(L.a) === 1 ? "" : Math.abs(L.a)}n` : L.b ? `${a} ${L.b < 0 ? "−" : "+"} ${Math.abs(L.b)}` : a; }, fix4 = L => { if(L.a === 0) L.a = 1; if(L.q) L.b = Math.max(0, L.b); else if(L.a < 0) L.b = Math.max(L.b, -L.a * 5); else L.b = Math.max(L.b, -L.a); };
  function firstLive(){
    const q = S.q, R = S.R, t = q.tab;
    if(t === 1){ const L = { o:"−", f:0, c:5, w:0, t2:"", b2:3, n:12, nm:0, ch:null }; if(q.k === "say" && opsW(R.t) === 1){ const T = R.t, c = numW(T.b) ? T.b.v : T.a.v; if(isInt(c) && c <= 20){ L.o = T.o; L.f = numW(T.b) || !/[−÷]/.test(T.o) ? 0 : 1; L.c = c; L.n = R.N; const i = phW(KD1(L), c).findIndex(z => fillW(z, c, q.L) === q.s); L.w = Math.max(0, i); } } else if(R.t && opsW(R.t) === 2 && partsOk(R.t)){ const P = partsW(R.t); if(P.left && P.o2 !== "÷" && !P.inR && P.c <= 20 && P.k <= 9 && P.k > 1) Object.assign(L, { o:P.o1, f:0, c:P.c, t2:P.o2, b2:P.k, n:R.N }); } fix1(L); return L; }
    if(t === 2){ const p = R.p || { c:3, b:2, s:"+", dv:0 }; return fix2({ c:p.c, b:p.b, s:p.s, dv:p.dv ? 1 : 0, n:q.n || 4, nm:0, ch:null }); }
    if(t === 3) return { f:0, d:0, a:2, b:3, w:0, n:10, v:0, ch:null };
    const c = R.c; return c ? { a:c.a || 1, b:c.b, q:0, far:0, df:1, ch:null } : { a:2, b:0, q:0, far:0, df:1, ch:null };
  }
  function needLive(){ if(S.live && S.live.key === qKey) return S.live; S.live = Object.assign({ key:qKey }, firstLive()); return S.live; }
  const p2L = L => ({ c:L.c, b:L.b, s:L.s, dv:L.dv }), lo2 = L => L.s === "−" ? L.dv ? L.b * L.c : L.b : 0, hi2 = L => L.dv ? 30 : 15, fix2 = L => { L.b = Math.min(L.b, 9); while(L.s === "−" && lo2(L) > hi2(L) - 4) L.b--; L.n = clamp(L.n, lo2(L), hi2(L)); return L; };
  function liveSt(L){
    const t = S.set.tab; LET2.clear();
    if(t === 1){ const s = sL1(L), T = tL1(L), rows = rowsW(T, "n"), [lo, hi0] = rg1(L), full = n => Math.max(...rows.map(r => pcsA(r.e, { n }).full)), M0 = Math.max(12, full(L.n) * 1.05, ...[lo, Math.min(hi0, 12)].map(full)); let hi = hi0, M = M0; while(hi > lo + 1 && hi > L.n && full(hi) > M * 1.001 || hi > M) hi--; hi = Math.max(hi, L.n, lo + 1); M = Math.max(M, hi); return { m:"wd", s, L:{ n:L.n }, nm:L.nm, x:1, full:L.nm, rows:rows.map((z, i) => Object.assign({}, z, i === rows.length - 1 ? { v:1 } : {})), M, sl:{ lo, hi }, hand:1 }; }
    if(t === 2) return { m:"od", p:p2L(L), L:{ n:L.n }, nm:L.nm, up:[2, 2], rw:1, ex:[1, 1], val:1, df:1, hi:hi2(L), sl:{ lo:lo2(L), hi:hi2(L) }, hand:1 };
    if(t === 3){ const W = W3(L), k = W.length, S4 = Array.from({ length:Math.min(4, k) }, (_, i) => W[(L.w + i) % k]); return Object.assign({ m:"sc", S:S4, L:{ n:L.n } }, L.v ? { V:S4.map(() => E3(L)) } : {}); }
    const e = e4(L), f = coP(e, "n").f; return { m:"pt", E:[e], l:"n", N:5, up:5, df:L.df, far:L.far && f(10) >= 0 ? 10 : 0 };
  }
  function liveStory(){ const L = needLive(), t = S.set.tab; LET2.clear(); return t === 1 ? `${sayQ(sL1(L))}. ${sQ("How do you write it?")}` : t === 2 ? `${sayP(orW(p2L(L), 0, "n"))} Or: ${sayP(orW(p2L(L), 1, "n"))}` : t === 3 ? `${AX(E3(L))}. ${sQ("How many ways can you say it?")}` : `Put 1, 2, 3, … into ${AX(e4(L))}. ${sQ("What do the numbers do?")}`; }
  const seg2 = (act, opts, cur, cls) => `<div class="${cls || "sgB"}">${opts.map(([v, w]) => `<button type="button" class="ovChip${v === cur ? " on" : ""}" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${w}</button>`).join("")}</div>`;
  function liveCard(){
    const L = needLive(), t = S.set.tab, c = L.ch, X = LX("n"); LET2.clear(); const done = !!(c && c.chk(L)); let h = "";
    if(t === 1){ const [lo, hi] = rg1(L), e = eL1(L), v = vA(e, { n:L.n }), tw = /[−÷]/.test(L.o), nW = phW(KD1(L), L.c).length; h = `${seg2("o", [["+", "+"], ["−", "−"], ["×", "×"], ["÷", "÷"]], L.o)}<div class="sgB sm3">${chip("f", 1, "Turn it round", L.f && tw ? " on" : "", !tw)}${chip("w", 1, "Say it another way", "", nW < 2)}</div>${stepr("c", "Number", L.c, L.c <= 2, L.c >= 20)}${stepr("n", `${X} is`, vs(L.n), L.n <= lo, L.n >= hi)}${seg2("t2", [["", "Stop"], ["+", "then +"], ["−", "then −"], ...(/[×÷]/.test(L.o) ? [] : [["×", "then ×"]])], L.t2, "sgB sm3")}${L.t2 ? stepr("b", L.t2 === "+" ? "Add" : L.t2 === "−" ? "Take away" : "Multiply by", L.b2, L.b2 <= 2, L.b2 >= 9) : ""}${seg2("nm", [[0, "Letter"], [1, "Number"]], L.nm, "sgB sm3")}${vsay(`${AX(e)} ${eqV(v)}`, "ask")}`; }
    else if(t === 2){ const [a, b] = [0, 1].map(i => odE(p2L(L), i, "n")[2]), va = vA(a, { n:L.n }), vb = vA(b, { n:L.n }); h = `${seg2("s", [["+", "+"], ["−", "−"]], L.s)}${stepr("b", L.s === "+" ? "Add" : "Take away", L.b, L.b <= 0, L.b >= 9 || L.s === "−" && (L.b + 1) * (L.dv ? L.c : 1) > hi2(L) - 4)}${seg2("dv", [[0, "×"], [1, "÷"]], L.dv)}${stepr("c", L.dv ? "Divide by" : "Multiply by", L.c, L.c <= 2, L.c >= 5 || L.s === "−" && L.dv && L.b * (L.c + 1) > hi2(L) - 4)}${stepr("n", `${X} is`, vs(L.n), L.n <= lo2(L), L.n >= hi2(L))}${seg2("nm", [[0, "Letter"], [1, "Number"]], L.nm, "sgB sm3")}${vsay(near(va, vb) ? `The same: ${abV(va)}` : `${abV(va)} and ${abV(vb)}: ${exV(va - vb) ? "" : "about "}${vs(Math.abs(va - vb), 2)} apart`, near(va, vb) ? "good" : "ask")}`; }
    else if(t === 3){ const e = E3(L), W = W3(L), v = vA(e, { n:L.n }); h = `${seg2("d", [[0, "×"], [1, "÷"]], L.d)}${stepr("a", L.d ? "Divide by" : "Multiply by", L.a, L.a <= 2, L.a >= 5)}${stepr("b", L.b < 0 ? "Take away" : "Add", Math.abs(L.b), L.b <= -9, L.b >= 9)}${seg2("f", [[0, L.d ? "÷ first" : "× first"], [1, L.b < 0 ? "− first" : "+ first"]], L.f)}<div class="sgB sm3">${chip("v", 1, `Put ${L.n} in`, L.v ? " on" : "")}</div>${stepr("n", `${X} is`, L.n, L.n <= 0, L.n >= 30)}${vsay(L.v ? `${wkA(e, { n:L.n })}` : `${W.length} ways here to say ${AX(e)}`, "ask")}`; }
    else { const e = e4(L), f = coP(e, "n").f, d = L.q ? 0 : L.a, z = [1, 2, 3, 4, 5].map(f); h = `${seg2("q", [[0, `Groups of a number`], [1, `${X} groups of ${X}`]], L.q, "sgB sm3")}${L.q ? "" : stepr("a", `Groups of ${X}`, vs(L.a), L.a <= -4, L.a >= 9)}${stepr("b", L.b < 0 ? "Then take away" : L.a < 0 && !L.q ? "Start from" : "Then add", vs(Math.abs(L.b)), L.b <= (L.q ? 0 : L.a < 0 ? -L.a * 5 : -L.a), L.b >= 30)}<div class="sgB sm3">${chip("df", 1, "Show the change", L.df ? " on" : "")}${chip("far", 1, "The 10th", L.far ? " on" : "", f(10) < 0)}</div>${vsay(L.q ? "It goes up by more each time" : `It goes ${d < 0 ? "down" : "up"} by ${Math.abs(d)} each time`, "ask")}${vsay(`The 10th number is ${vs(f(10))}`, "good")}`; }
    return `${h}${chalB(L, c && c.h, done, "")}`;
  }
  /* things to do. Every one can be met: the test plays them all */
  const sameE = (a, b) => [3.7, 11.3, 24.1].every(n => near(vA(a, { n }), vA(b, { n }))), pats = L => { const f = coP(e4(L), "n").f; return [1, 2, 3, 4, 5].map(f); };
  const CH = {
    1:[() => ({ h:"Make a sentence that says a <b>number first</b>, when the maths starts with the <b>letter</b>.", chk:L => /^\d/.test(sL1(L)) && /^n [−+]/.test(eL1(L)) }), () => { const v = pick([12, 15, 18]); return { h:`Make something with <b>−</b> that is worth <b>${v}</b>.`, chk:L => L.o === "−" && near(vA(eL1(L), { n:L.n }), v) }; }, () => ({ h:"Make an expression that needs <b>brackets</b>.", chk:L => /\(/.test(eL1(L)) }), () => ({ h:`Make something that gets <b>smaller</b> when ${LX("n")} gets <b>larger</b>.`, chk:L => vA(eL1(L), { n:3 }) > vA(eL1(L), { n:4 }) }), () => ({ h:`Say <b>half of ${LX("n")}</b>, and then <b>5 more</b>.`, chk:L => sameE(eL1(L), "n/2 + 5") }), () => { const a = rnd(3, 5), b = rnd(2, 6); return { h:`Make <b>${AX(`${a}n + ${b}`)}</b>.`, chk:L => sameE(eL1(L), `${a}n + ${b}`) }; }],
    2:[() => { const d = pick([6, 8, 10, 12]); return { h:`Make the first one <b>${d} more</b> than the second.`, chk:L => { const [a, b] = [0, 1].map(i => vA(odE(p2L(L), i, "n")[2], { n:L.n })); return near(a - b, d); } }; }, () => ({ h:"Make the <b>second</b> one larger.", chk:L => { const [a, b] = [0, 1].map(i => vA(odE(p2L(L), i, "n")[2], { n:L.n })); return b > a + 1e-9; } }), () => ({ h:"Find a number to add that makes <b>both orders the same</b>.", chk:L => L.b === 0 }), () => ({ h:"Divide, and make <b>both</b> answers <b>whole numbers</b>, with something added.", chk:L => L.dv && L.s === "+" && L.b > 0 && [0, 1].every(i => isInt(vA(odE(p2L(L), i, "n")[2], { n:L.n }))) }), () => { const v = pick([20, 24, 30]); return { h:`Make the <b>first</b> one worth exactly <b>${v}</b>, by multiplying.`, chk:L => !L.dv && L.b > 0 && near(vA(odE(p2L(L), 0, "n")[2], { n:L.n }), v) }; }],
    3:[() => { const kd = pick(["ab", "a(b", "d+b", "(d"]), a = /d/.test(kd) ? pick([2, 3, 4]) : pick([2, 3, 4, 5]), b = pick([-6, -4, -1, 1, 4, 5, 6, 7]), W = sayW(kd, a, b, "n"), s = pick(W), e = exW(treeOf(s)); return { h:`Make the expression for ${sayQ(s)}.`, chk:L => sameE(E3(L), e) }; }],
    4:[() => { const d = pick([6, 7, 8]); return { h:`Make a pattern that goes up by <b>${d}</b> each time.`, chk:L => !L.q && L.a === d }; }, () => ({ h:"Make a pattern that goes <b>down</b>, and has a <b>0</b> in it.", chk:L => !L.q && L.a < 0 && L.b % -L.a === 0 }), () => ({ h:"Make a pattern where <b>every</b> number is <b>odd</b>, and it changes.", chk:L => !L.q && L.a % 2 === 0 && Math.abs(L.b) % 2 === 1 }), () => { const v = pick([21, 25, 30]); return { h:`Make a pattern with <b>${v}</b> in its first 5 numbers, and something added or taken away.`, chk:L => L.b !== 0 && pats(L).some(z => near(z, v)) }; }, () => ({ h:"Make the 10th number <b>more than 50</b>, and the first one <b>less than 5</b>.", chk:L => { const f = coP(e4(L), "n").f; return f(10) > 50 && f(1) < 5; } }), () => ({ h:"Make a pattern that <b>doesn’t</b> go up by the same amount each time.", chk:L => !!L.q })]
  };
  function newChal(L){ const P = CH[S.set.tab]; for(let i = 0; i < 60; i++){ const c = pick(P)(L); if(c && c.h && !(L.ch && L.ch.h === c.h) && !c.chk(L)) return c; } return null; }
  function liveTo(L, l, v){ L.n = v; }
  function onAct(act, v){
    if(act === "kn"){ if(!canSl()) return; const [l, d] = v.split(","), Z = G.sl, now = isS(S.step, "live") ? null : fdOf(ST[S.step].id).L[l]; if(now != null) slTo(l, now + +d * (Z.st || 1)); draw(); return; }
    if(!liveOn() || !isS(S.step, "live")) return; const t = S.set.tab, L = needLive(), A = liveSt(L); REST.clear(); S.lm = null; let ms = 450; const st = (k, a, b) => { L[k] = clamp(L[k] + +v, a, b); };
    if(act === "chal") L.ch = newChal(L);
    else if(t === 1){ if(act === "o"){ L.o = v; L.w = 0; if(!/[−÷]/.test(v)) L.f = 0; if(/[×÷]/.test(v) && L.t2 === "×") L.t2 = ""; ms = 700; } else if(act === "f"){ L.f = L.f ? 0 : 1; L.w = 0; ms = 900; } else if(act === "w"){ L.w = (L.w + 1) % phW(KD1(L), L.c).length; ms = 700; } else if(act === "c"){ st("c", 2, 20); L.w = Math.min(L.w, phW(KD1(L), L.c).length - 1); } else if(act === "n"){ const [a, b] = rg1(L); st("n", a, b); ms = 260; } else if(act === "t2"){ L.t2 = v; ms = 700; } else if(act === "b") st("b2", 2, 9); else if(act === "nm") L.nm = +v; fix1(L); }
    else if(t === 2){ if(act === "s") L.s = v; else if(act === "b") st("b", 0, 9); else if(act === "dv") L.dv = +v; else if(act === "c") st("c", 2, 5); else if(act === "n") st("n", lo2(L), hi2(L)); else if(act === "nm") L.nm = +v; fix2(L); }
    else if(t === 3){ if(act === "d"){ L.d = +v; L.w = 0; } else if(act === "f"){ L.f = +v; L.w = 0; } else if(act === "a") st("a", 2, 5); else if(act === "b"){ L.b = clamp(L.b + +v, -9, 9); if(L.b === 0) L.b = +v; } else if(act === "n") st("n", 0, 30); else if(act === "v") L.v = L.v ? 0 : 1; L.w = 0; ms = 600; }
    else { if(act === "q") L.q = +v; else if(act === "a"){ L.a = clamp(L.a + +v, -4, 9); if(L.a === 0) L.a = +v; } else if(act === "b") L.b = L.b + +v; else if(act === "df") L.df = L.df ? 0 : 1; else if(act === "far") L.far = L.far ? 0 : 1; if(L.a < 0 && !L.q) L.b = Math.min(30, Math.max(L.b, -L.a * 5)); else L.b = Math.min(30, L.b); fix4(L); }
    glide(A, liveSt(L), ms); draw();
  }
  let voteWas = {}; const runStep0 = runStep;
  onVote = function(id, v, first){
    const w = voteWas[id + qKey]; workFit = ""; voteWas = { [id + qKey]:v }; const s = ST[IDX[id]]; if(!s) return; topSig = ""; let st = null; if(first && s.st0) st = Object.assign({}, f0(s.st0)); if(s.onV){ if(!first && v === "a") st = s.stV(w == null ? "b" : w); s.onV(v); }
    if(!reduceMotion && s.stV){ RV = { id, key:qKey, t:0, from:first ? null : w, st }; S.run = { rv:true }; wake(); } else RV = { id, key:qKey, t:1 };
  };
  runStep = function(dt){ if(S.run && S.run.lm){ if(!S.lm) return false; S.lm.t = Math.min(1, S.lm.t + dt / S.lm.ms); REST.clear(); if(S.lm.t >= 1){ S.lm = null; return false; } return true; } return runStep0(dt); };
  /* with the calculator open on an iPad or a small laptop there isn't room for the board, the calculator and the working: the working steps aside, and comes back when the calculator is closed (the teacher's own choice of panel is kept) */
  function onDraw(){ showStory(); }
  /* the place of a knob, between the − and + under a question */
  function dynText(k){ if(!/^kn/.test(k)) return null; const s = ST[S.step], f = s && s.hands ? fdOf(s.id) : null; if(!f || !f.L){ return ""; } const l = k.slice(2); return `${LX(l)} = ${vs(f.L[l], 2)}`; }


  /* =====================================================================
     YOUR OWN
     ===================================================================== */
  return {
      reset(){ lastSvg = ""; REST.clear(); HOLD.clear(); },
      get $(){ return $; },
      get AT(){ return AT; },
      get ATC(){ return ATC; },
      get AX(){ return AX; },
      get AXc(){ return AXc; },
      get CC(){ return CC; },
      get CH(){ return CH; },
      get CMP(){ return CMP; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CT(){ return CT; },
      get DEFQ(){ return DEFQ; },
      get DN(){ return DN; },
      get DOT(){ return DOT; },
      get E3(){ return E3; },
      get EQ(){ return EQ; },
      get EQA(){ return EQA; },
      get F1(){ return F1; },
      get FIGK(){ return FIGK; },
      get FIRST(){ return FIRST; },
      get FN(){ return FN; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get FS(){ return FS; },
      get G(){ return G; },
      get GR(){ return GR; },
      get HALF(){ return HALF; },
      get HC(){ return HC; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KD1(){ return KD1; },
      get KD3(){ return KD3; },
      get LASTR(){ return LASTR; },
      get LET2(){ return LET2; },
      get LETS(){ return LETS; },
      get LEVS(){ return LEVS; },
      get LINE(){ return LINE; },
      get LM(){ return LM; },
      get LTC(){ return LTC; },
      get LV(){ return LV; },
      get M1(){ return M1; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get MN(){ return MN; },
      get MULN(){ return MULN; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get NUMW(){ return NUMW; },
      get NW(){ return NW; },
      get N_(){ return N_; },
      get O(){ return O; },
      get ORD(){ return ORD; },
      get OVS(){ return OVS; },
      get PARTN(){ return PARTN; },
      get PCN(){ return PCN; },
      get PH(){ return PH; },
      get PH1(){ return PH1; },
      get PN(){ return PN; },
      get PT(){ return PT; },
      get PU(){ return PU; },
      get R3(){ return R3; },
      get RAD(){ return RAD; },
      get RDc(){ return RDc; },
      get REST(){ return REST; },
      get REVEAL(){ return REVEAL; },
      get RN(){ return RN; },
      get ROLE(){ return ROLE; },
      get RV(){ return RV; },
      get S(){ return S; },
      get S1st(){ return S1st; },
      get SENT(){ return SENT; },
      get SET0(){ return SET0; },
      get SIB(){ return SIB; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get STEPS(){ return STEPS; },
      get STOP(){ return STOP; },
      get STORE(){ return STORE; },
      get STY(){ return STY; },
      get TABS(){ return TABS; },
      get TAG(){ return TAG; },
      get TENS(){ return TENS; },
      get TK(){ return TK; },
      get TKc(){ return TKc; },
      get TRK(){ return TRK; },
      get TW(){ return TW; },
      get VF(){ return VF; },
      get W3(){ return W3; },
      get WL(){ return WL; },
      get WO(){ return WO; },
      get Y(){ return Y; },
      get Yes(){ return Yes; },
      get abV(){ return abV; },
      get absR(){ return absR; },
      get alph(){ return alph; },
      get an(){ return an; },
      get arS(){ return arS; },
      get asDec(){ return asDec; },
      get askD(){ return askD; },
      get askOf(){ return askOf; },
      get atRest(){ return atRest; },
      get atS(){ return atS; },
      get axB(){ return axB; },
      get axB0(){ return axB0; },
      get axH0(){ return axH0; },
      get axPw(){ return axPw; },
      get axR(){ return axR; },
      get axS(){ return axS; },
      get axT(){ return axT; },
      get axT0(){ return axT0; },
      get axW(){ return axW; },
      get balW(){ return balW; },
      get barP(){ return barP; },
      get blend(){ return blend; },
      get both(){ return both; },
      get boxAt(){ return boxAt; },
      get boxOf(){ return boxOf; },
      get brS(){ return brS; },
      get brW(){ return brW; },
      get buildSteps(){ return buildSteps; },
      get caLay(){ return caLay; },
      get caS(){ return caS; },
      get callQ(){ return callQ; },
      get callS(){ return callS; },
      get calledBack(){ return calledBack; },
      get canSl(){ return canSl; },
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
      get chkA(){ return chkA; },
      get clamp(){ return clamp; },
      get cmpQ(){ return cmpQ; },
      get cmpT(){ return cmpT; },
      get coP(){ return coP; },
      get coefA(){ return coefA; },
      get curId(){ return curId; },
      get curveS(){ return curveS; },
      get cxW(){ return cxW; },
      get dSeg(){ return dSeg; },
      get dashA(){ return dashA; },
      get decE(){ return decE; },
      get decOf(){ return decOf; },
      get decS(){ return decS; },
      get decT(){ return decT; },
      get declutter(){ return declutter; },
      get depthA(){ return depthA; },
      get derive(){ return derive; },
      get disS(){ return disS; },
      get dist(){ return dist; },
      get doW(){ return doW; },
      get doneS(){ return doneS; },
      get dotH(){ return dotH; },
      get dotS(){ return dotS; },
      get dots(){ return dots; },
      get draw(){ return draw; },
      get drawS(){ return drawS; },
      get dtS(){ return dtS; },
      get dynText(){ return dynText; },
      get e4(){ return e4; },
      get eL1(){ return eL1; },
      get ease(){ return ease; },
      get easeOf(){ return easeOf; },
      get endW(){ return endW; },
      get endsF(){ return endsF; },
      get eqP(){ return eqP; },
      get eqQ(){ return eqQ; },
      get eqV(){ return eqV; },
      get esc(){ return esc; },
      get evW(){ return evW; },
      get exK(){ return exK; },
      get exV(){ return exV; },
      get exW(){ return exW; },
      get exact(){ return exact; },
      get f0(){ return f0; },
      get f1(){ return f1; },
      get fH(){ return fH; },
      get facs(){ return facs; },
      get fdOf(){ return fdOf; },
      get fillW(){ return fillW; },
      get finS(){ return finS; },
      get firstLive(){ return firstLive; },
      get fix1(){ return fix1; },
      get fix2(){ return fix2; },
      get fix4(){ return fix4; },
      get flipT(){ return flipT; },
      get fracS(){ return fracS; },
      get fracW(){ return fracW; },
      get frame(){ return frame; },
      get fuL(){ return fuL; },
      get fuW(){ return fuW; },
      get gBtn(){ return gBtn; },
      get gcd(){ return gcd; },
      get glide(){ return glide; },
      get grows(){ return grows; },
      get handDown(){ return handDown; },
      get handMove(){ return handMove; },
      get handUp(){ return handUp; },
      get hasD(){ return hasD; },
      get hasF2(){ return hasF2; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hi2(){ return hi2; },
      get hitB(){ return hitB; },
      get hsh(){ return hsh; },
      get htW(){ return htW; },
      get idAt(){ return idAt; },
      get inN(){ return inN; },
      get inp(){ return inp; },
      get isBin(){ return isBin; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isLf(){ return isLf; },
      get isNumA(){ return isNumA; },
      get isOp(){ return isOp; },
      get isS(){ return isS; },
      get isV(){ return isV; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layT(){ return layT; },
      get layoutBoard(){ return layoutBoard; },
      get lc(){ return lc; },
      get lcB(){ return lcB; },
      get lcm(){ return lcm; },
      get leafW(){ return leafW; },
      get leftM(){ return leftM; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letA(){ return letA; },
      get letsW(){ return letsW; },
      get lfW(){ return lfW; },
      get linS(){ return linS; },
      get linW(){ return linW; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get liveAt(){ return liveAt; },
      get liveCard(){ return liveCard; },
      get liveD(){ return liveD; },
      get liveOn(){ return liveOn; },
      get liveSt(){ return liveSt; },
      get liveStory(){ return liveStory; },
      get liveTo(){ return liveTo; },
      get lnS(){ return lnS; },
      get lo2(){ return lo2; },
      get lotsA(){ return lotsA; },
      get ltc(){ return ltc; },
      get lw(){ return lw; },
      get makeQ(){ return makeQ; },
      get manS(){ return manS; },
      get met(){ return met; },
      get mixAdd(){ return mixAdd; },
      get mixC(){ return mixC; },
      get mixL(){ return mixL; },
      get mixV(){ return mixV; },
      get mixW(){ return mixW; },
      get mk1(){ return mk1; },
      get mk2(){ return mk2; },
      get mk3(){ return mk3; },
      get mk4(){ return mk4; },
      get money(){ return money; },
      get moreW(){ return moreW; },
      get moved(){ return moved; },
      get mt(){ return mt; },
      get mxH(){ return mxH; },
      get nOf(){ return nOf; },
      get near(){ return near; },
      get needLive(){ return needLive; },
      get neg(){ return neg; },
      get newChal(){ return newChal; },
      get nlF(){ return nlF; },
      get nlS(){ return nlS; },
      get nmH(){ return nmH; },
      get nmL(){ return nmL; },
      get nmS(){ return nmS; },
      get nmT(){ return nmT; },
      get nmW(){ return nmW; },
      get noDot(){ return noDot; },
      get noOrph(){ return noOrph; },
      get nodeW(){ return nodeW; },
      get nth(){ return nth; },
      get nthW(){ return nthW; },
      get numV(){ return numV; },
      get numW(){ return numW; },
      get nwS(){ return nwS; },
      get odE(){ return odE; },
      get odF(){ return odF; },
      get odO(){ return odO; },
      get odR(){ return odR; },
      get odS(){ return odS; },
      get okQ(){ return okQ; },
      get onAct(){ return onAct; },
      get onDraw(){ return onDraw; },
      get onLine(){ return onLine; },
      get onStepDone(){ return onStepDone; },
      get onVote(){ return onVote; },
      get oneText(){ return oneText; },
      get opsW(){ return opsW; },
      get optsL(){ return optsL; },
      get orW(){ return orW; },
      get outcomeOf(){ return outcomeOf; },
      get ovFor(){ return ovFor; },
      get p2L(){ return p2L; },
      get pN(){ return pN; },
      get partN(){ return partN; },
      get partW(){ return partW; },
      get partsW(){ return partsW; },
      get pats(){ return pats; },
      get pcsA(){ return pcsA; },
      get pctT(){ return pctT; },
      get pg(){ return pg; },
      get pgS(){ return pgS; },
      get phW(){ return phW; },
      get pick(){ return pick; },
      get pkL(){ return pkL; },
      get plS(){ return plS; },
      get plain(){ return plain; },
      get plotAt(){ return plotAt; },
      get preS(){ return preS; },
      get prtN(){ return prtN; },
      get ptS(){ return ptS; },
      get ptW(){ return ptW; },
      get putA(){ return putA; },
      get qLine(){ return qLine; },
      get qSig(){ return qSig; },
      get r6(){ return r6; },
      get rat(){ return rat; },
      get ratH(){ return ratH; },
      get ratT(){ return ratT; },
      get rawS(){ return rawS; },
      get rdW(){ return rdW; },
      get readNum(){ return readNum; },
      get readW(){ return readW; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rg1(){ return rg1; },
      get rightA(){ return rightA; },
      get rnd(){ return rnd; },
      get rngW(){ return rngW; },
      get rodS(){ return rodS; },
      get rolW(){ return rolW; },
      get roomK(){ return roomK; },
      get rowsE(){ return rowsE; },
      get rowsW(){ return rowsW; },
      get runStep(){ return runStep; },
      get rv(){ return rv; },
      get sL1(){ return sL1; },
      get sQ(){ return sQ; },
      get same(){ return same; },
      get sameE(){ return sameE; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayP(){ return sayP; },
      get sayQ(){ return sayQ; },
      get sayW(){ return sayW; },
      get sayq(){ return sayq; },
      get scS(){ return scS; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get seg2(){ return seg2; },
      get setChips(){ return setChips; },
      get setQ(){ return setQ; },
      get setTab(){ return setTab; },
      get shS(){ return shS; },
      get showStory(){ return showStory; },
      get shuf(){ return shuf; },
      get shufBy(){ return shufBy; },
      get shuffle(){ return shuffle; },
      get signed(){ return signed; },
      get slAt(){ return slAt; },
      get slTo(){ return slTo; },
      get slideD(){ return slideD; },
      get some(){ return some; },
      get spW(){ return spW; },
      get stS(){ return stS; },
      get stSig(){ return stSig; },
      get stepr(){ return stepr; },
      get stepsAm(){ return stepsAm; },
      get stepsCp(){ return stepsCp; },
      get stepsFor(){ return stepsFor; },
      get stepsFs(){ return stepsFs; },
      get stepsOc(){ return stepsOc; },
      get stepsOd(){ return stepsOd; },
      get stepsPt(){ return stepsPt; },
      get stepsSay(){ return stepsSay; },
      get stepsStt(){ return stepsStt; },
      get stepsTr(){ return stepsTr; },
      get stepsTwo(){ return stepsTwo; },
      get stepsUc(){ return stepsUc; },
      get stopLive(){ return stopLive; },
      get stripS(){ return stripS; },
      get sumS(){ return sumS; },
      get sumW(){ return sumW; },
      get tL1(){ return tL1; },
      get tabX(){ return tabX; },
      get thW(){ return thW; },
      get tidyA(){ return tidyA; },
      get tile(){ return tile; },
      get tiles(){ return tiles; },
      get tipOf(){ return tipOf; },
      get tkM(){ return tkM; },
      get tkW(){ return tkW; },
      get tkW2(){ return tkW2; },
      get tmA(){ return tmA; },
      get tog(){ return tog; },
      get tokS(){ return tokS; },
      get told(){ return told; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get treeOf(){ return treeOf; },
      get tsp(){ return tsp; },
      get ttS(){ return ttS; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get uni(){ return uni; },
      get unit2(){ return unit2; },
      get until(){ return until; },
      get up1(){ return up1; },
      get upW(){ return upW; },
      get vA(){ return vA; },
      get verdict(){ return verdict; },
      get voteWas(){ return voteWas; },
      get vs(){ return vs; },
      get vsay(){ return vsay; },
      get wN(){ return wN; },
      get wake(){ return wake; },
      get wd(){ return wd; },
      get wdF(){ return wdF; },
      get wdS(){ return wdS; },
      get when(){ return when; },
      get wholeS(){ return wholeS; },
      get wkA(){ return wkA; },
      get xx(){ return xx; }
  };
})(HOOK);

/* @WS@ */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const MINUS = "−";
const WNE = ENG.wn, HWS = ENG.hw, OMD = ENG.om, GWX = ENG.gw, WGX = ENG.wg, AL = ENG.al;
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
  } catch(e){ if(window.__ATQ_DEBUG__) console.error(e); out = ""; }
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
const VIEW = { wn:"What Can n Be?", hw:"How Would You Say It?", om:"Does the Order Matter?", gw:"Groups of What?", wg:"What Goes Into Every Term?" };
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
   EXPRESSIONS AND TERMS, as they are written and as they are read. They
   are strings, as in tools/relate/letters.js: "3n + 2", "{n + 3}/{2}",
   "3ab^2". The second letter of a pair is teal, as it is on the board.
     XE("3a × 2b", "b")     the words on a page
     PUTX("3n + 2", { n:5 }) with the numbers in: 3 × 5 + 2
     WKX(…)                 and worked out: 3 × 5 + 2 = 17
     rdX(text)              what is typed in the maths box → { T terms, L
                            its letters, v(values), M [what each term is
                            worth, as a term] or null } or { err }
     TYQ(o, { … })          an expression to type: any right one is right
   ===================================================================== */
const { axT, upW, htW, fillW, phW, readW, exW, sayW, readT, trV, tmN, tmM, tmD, tmS, tmK, colT, poS, gcdT } = AL;
const XE = (s, two, o) => { AL.LET2.clear(); [...(two || "")].forEach(l => AL.LET2.add(l)); const h = AL.AX(s, o); AL.LET2.clear(); return h; };
const PUTX = (s, L, two) => XE(s, two, { L }), VX = v => `<span class="nw eqn">${vN0(v)}</span>`;
const WKX = (s, L, two) => { const h = PUTX(s, L, two), v = vA(s, L); return plainT(h).trim() === plainT(VX(v)).trim() ? VX(v) : `<span class="nb">${h} = ${VX(v)}</span>`; };
const EQX = (l, r, two) => `<span class="nb">${XE(l, two)} = ${XE(r, two)}</span>`, isX = (l, v, two) => `<span class="nwr">${XE(l, two)} is ${VX(v)}</span>`;
/* words with letters in them: “5 less than n” · the tools write `3n` for maths in a sentence */
const SAY = s => `“${htW(s)}”`, SAYB = s => `<span class="wds">${htW(upW(s))}.</span>`, BT = (s, two) => String(s).replace(/`([^`]+)`/g, (m, e) => XE(e, two)).replace(/`/g, "");
/* an x, a k */
const anX = (l, y) => `${"aefhilmnorsx".includes(l) ? "an" : "a"} ${XE(l, y)}`;
const LTRQ = ["n", "x", "k", "y", "t", "w"], PRSL = [["a", "b"], ["x", "y"], ["m", "n"], ["p", "q"]], another = v => `${v} Another one`;
const wnM = (tab, q, o) => Object.assign({ eng:"wn", view:VIEW.wn, mq:Object.assign({ tab, l:"sweet" }, q) }, o || {}), hwM = (tab, q, o) => Object.assign({ eng:"hw", view:VIEW.hw, mq:Object.assign({ tab, l:"sweet" }, q) }, o || {}), omM = (tab, q, o) => Object.assign({ eng:"om", view:VIEW.om, mq:Object.assign({ tab, l:"sweet" }, q) }, o || {});
/* one maker or another */
const oneOf = (...f) => level => pick(f)(level), kLx = (i, t) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${t}</span>`, sumU = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, numW1 = n => wordN(n);

/* ---------- reading what is typed ---------- */
function rdX(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const S = String(t).replace(/[·*]/g, "×").replace(/[-–]/g, "−").replace(/\s+/g, ""); if(/[=√±π]/.test(S)) return { err:"Type an expression here, with no other signs." };
  let i = 0, bad = ""; const no = m => { bad = bad || m; return { k:"n", v:NaN }; };
  const fac = () => { const c = S[i]; let z; if(c === "("){ i++; const e = sum(); if(S[i] !== ")") return no("A bracket isn’t closed."); i++; z = { k:"(", e }; } else if(/[\d.]/.test(c || "")){ const m = /^(\d+(?:\.\d*)?|\.\d+)/.exec(S.slice(i)); if(!m) return no("Check the decimal point."); i += m[0].length; z = { k:"n", v:+m[0], s:m[0] }; } else if(/[a-zA-Z]/.test(c || "")){ i++; z = { k:"x", l:c }; } else return no(c === ")" ? "There is a bracket too many." : "Something is missing next to a sign."); if(S[i] === "^"){ const m = /^\^\(?(\d+)\)?/.exec(S.slice(i)); if(!m) return no("Check the little number."); i += m[0].length; z.p = +m[1]; } return z; };
  const prod = () => { const F = [{ op:"", z:fac() }]; while(i < S.length && !bad && !/[+−)]/.test(S[i])){ const c = S[i], w = /[×÷\/]/.test(c), last = F[F.length - 1].op, op = w ? c : last === "÷" ? "÷" : ""; if(w) i++; F.push({ op, z:fac() }); } return F; };      // what is side by side after a ÷ is one number: 6x ÷ 2x
  const sum = () => { const T = []; let g = 1; if(/[+−]/.test(S[i] || "")) g = S[i++] === "−" ? -1 : 1; T.push({ g, F:prod() }); while(i < S.length && !bad && /[+−]/.test(S[i])){ g = S[i++] === "−" ? -1 : 1; T.push({ g, F:prod() }); } return T; };
  const T = sum(); if(!bad && i < S.length) no(S[i] === ")" ? "There is a bracket too many." : "I can’t read that. Check the signs."); if(bad) return { err:bad };
  const Ls = new Set(), see = Q => Q.forEach(t1 => t1.F.forEach(f => { if(f.z.k === "x") Ls.add(f.z.l); if(f.z.k === "(") see(f.z.e); })); see(T);
  const vz = (z, L) => { const v = z.k === "n" ? z.v : z.k === "x" ? L[z.l] : vq(z.e, L); return z.p == null ? v : Math.pow(v, z.p); }, vq = (Q, L) => Q.reduce((a, t1) => a + t1.g * t1.F.reduce((b, f) => /[÷\/]/.test(f.op) ? b / vz(f.z, L) : b * vz(f.z, L), 1), 0);
  /* each term as a fraction times its letters, or null when there is a sum in it */
  const rat2 = v => { for(let d = 1; d <= 1000; d++) if(Math.abs(v * d - Math.round(v * d)) < 1e-9) return tmN(Math.round(v * d), d); return null; }, mz = z => { let m = z.k === "n" ? rat2(z.v) : z.k === "x" ? tmN(1, 1, { [z.l]:1 }) : z.e.length === 1 ? mt(z.e[0]) : null; if(!m) return null; if(z.p != null){ let r = tmN(1, 1); for(let k = 0; k < z.p; k++) r = tmM(r, m); m = r; } return m; }, mt = t1 => { let r = tmN(t1.g, 1); for(const f of t1.F){ const m = mz(f.z); if(!m || /[÷\/]/.test(f.op) && !m.p) return null; r = /[÷\/]/.test(f.op) ? tmD(r, m) : tmM(r, m); } return r; };
  return { S, T, L:[...Ls], v:L => vq(T, L), M:T.map(mt) };
}
/* the same number, whatever the letters are */
const TRYL = [2.37, 5.19, 3.41, 7.03, 1.83], valsX = (Ls, k) => Object.fromEntries(Ls.map((l, i) => [l, TRYL[(i * 2 + k) % 5] + k * .61])), sameX = (f, g, Ls) => [0, 1, 2].every(k => { const L = valsX(Ls, k), a = f(L), b = g(L); return isFinite(a) && isFinite(b) && near(a, b); });
const isE = (A, e) => sameX(A.v, L => vAx(e, L), [...new Set([...A.L, ...AL.letA(e)])]);
/* what an expression of ours is worth, not rounded (the kit’s vA stops at 6 places, and 0.333333 isn’t a third) */
function vAx(e, L){ const B = rdX(axText(e)); return B.err ? NaN : B.v(L); }
function vA(e, L){ return r10(vAx(e, L)); }
/* the tools’ writing as the box types it: {n + 3}/{2} → (n+3)/(2) */
const axText = e => { const w = T => T.map(z => z.k === "f" ? `(${w(z.a)})/(${w(z.b)})` : z.k === "^" ? `^(${z.s})` : z.k === "n" ? ({ "½":"(1/2)", "¼":"(1/4)", "¾":"(3/4)", "⅓":"(1/3)", "⅕":"(1/5)" }[z.s] || z.s) : z.s || z.k).join(""); const T = AL.AT(e); return w(T).replace(/ /g, "").replace(/(^|[+−×÷(])\(([^()]+)\)\/\(([^()]+)\)(?=$|[+−×÷)])/g, (m, a, n, d) => `${a}${/^[\d.]*[a-zA-Z]?$/.test(n) ? n : `(${n})`}/${/^([\d.]+|[a-zA-Z])$/.test(d) ? d : `(${d})`}`); };
/* is there anything left to do to it? null, or what to say. A sum may stay in its brackets */
function longX(A){
  const pr = t1 => { const top = [], bot = []; let nB = 0; for(const f of t1.F){ if(f.op === "×") return "Now write it the short way, with no × sign."; if(f.op === "÷") return "Now write it the short way, with a fraction bar in place of ÷."; const d = f.op === "/", z = f.z; if(z.k === "("){ if(z.e.length > 1){ const m = z.e.map(pr).find(Boolean); if(m) return m; nB++; if(z.e.length > 1 && t1.F.length === 1 && z.p == null) return "The brackets aren’t doing anything there. Leave them out."; (d ? bot : top).push(z); continue; } const m = pr(z.e[0]); if(m) return m; const q = []; z.e[0].F.forEach(g => q.push(g)); if(q.some(g => g.op === "/")){ if(t1.F.length === 1 && !(q.length === 2 && q.every(g => g.z.k === "n"))) return "The brackets aren’t needed there."; if(q.length === 2 && q.every(g => g.z.k === "n")){ top.push(q[0].z); bot.push(q[1].z); continue; } return "Write it as one fraction."; } if(!d && !t1.F.some(g => g.op === "/") && (t1.F.length === 1 || z.e[0].g > 0)) return "The brackets aren’t needed there."; q.forEach(g => (d ? bot : top).push(g.z)); continue; } (d ? bot : top).push(z); }
    for(const L of [top, bot]){ const N = L.filter(z => z.k === "n"), X = L.filter(z => z.k === "x"); if(N.length > 1) return "There are still numbers to multiply."; if(N.length && L.indexOf(N[0]) > 0) return "The number goes in front."; if(new Set(X.map(z => z.l)).size < X.length) return `The same letter twice is written with a little 2: ${XE("a^2")} is ${XE("a × a")}.`; if(X.some(z => z.p === 1 || z.p === 0)) return "That little number isn’t needed."; if(N.length && L.length > 1 && N[0].v === 1 && !(L === top && bot.length)) return "The 1 isn’t written."; if(N.length && N[0].p != null) return "Work out the number part."; }
    if(bot.length){ const n = L => { const z = L.find(q => q.k === "n"); return z ? z.v : 1; }, l = L => L.filter(z => z.k === "x").map(z => z.l), nb = [...top, ...bot].some(z => z.k === "("), a = n(top), b = n(bot); if(bot.length === 1 && b === 1 && bot[0].k === "n") return "Dividing by 1 changes nothing. Leave it out."; if(!nb && isInt(a) && isInt(b) && gcdT(a, b) > 1) return `The number on the top and the number on the bottom can both still be divided by ${gcdT(a, b)}.`; const c = !nb && l(top).find(q => l(bot).includes(q)); if(c) return `There is still ${XE(c)} on the top and on the bottom. That pair is 1.`; if(t1.F[0].z.k === "n" && t1.F[0].z.v === 1 && t1.F[1] && !t1.F[1].op) return "The 1 isn’t written."; } return null; };
  const m = A.T.map(pr).find(Boolean); if(m) return m; if(A.M.every(Boolean) && colT(A.M).length < A.M.length) return "There are still like terms to put together."; return null;
}

/* ---------- an expression to type ----------
   noAsk: a number by itself isn’t asked about again, because whether a letter is left is the question
   z: sol a right answer · al · lt the letters that can be typed · no [[a wrong one, why]…] · at numbers to try it with · free: it may be left long. The step keeps solX too, the same answer as the tools write it, for the worksheets · two the teal letters · also(A, text) → true, a message or { nudge } first */
const boxX = (lt, o) => Object.assign({ al:"Your expression", letters:lt, noEq:true, pow:true, rd:rdX, ask:"Type your expression first.", keys:[...lt, "(", ")", "/", "²", "+", "−"], hint:`Type it, or use the keys. ${NW("/")} makes a fraction, and → comes out of it.` }, o || {});
const tellX = (sol, A, at, two, w) => at ? `Test it with numbers: when ${Object.keys(at).map(l => isX(l, at[l], two)).join(" and ")}, ${w || "it"} should be ${VX(vA(sol, at))}, but yours is ${isFinite(A.v(at)) ? VX(r6(A.v(at))) : "not a number"}.` : "";
function chkE(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length && !z.noAsk) return { nudge:z.askL || `Use ${need.map(l => XE(l, z.two)).join(" and ")} in it.` }; if(z.also){ const c = z.also(A); if(c) return c; }
  if(isE(A, z.sol)){ const m = z.free ? null : longX(A); return m ? { nudge:`That is right so far. ${m}` } : true; } const w = (z.no || []).find(q => isE(A, q[0])); return w ? w[1] : tellX(z.sol, A, z.at, z.two, z.w);
}
const TYQ = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkE(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
/* two of them: each is marked by itself */
const TYQ2 = (o, Z, tpl, box) => MBQ(Object.assign({}, o), Z.map(z => boxX(z.lt || AL.letA(z.sol).join(""), Object.assign({ al:z.al, sm:true }, z.box))), tpl, V => { const R = V.map((A, i) => chkE(A, Z[i])), bad = R.map(r => r !== true && !(r && r.nudge)), n = R.find(r => r && r.nudge); if(!bad.some(Boolean)) return n || true; const k = bad.indexOf(true); return { marks:bad.map(b => !b), say:R[k] || "" }; }, { sol:Z.map(z => axText(z.sol)), solX:Z.map(z => z.sol), two:Z[0].two || "" });
/* =====================================================================
   BRACKETS AND FACTORS, as answers. What a bracket expands to, and what
   an expression factorises to, are always worked out by the kit
   (relate/rows.js, relate/takeout.js), never typed in.
     EXB("3(x + 4) + 2x")    "5x + 12"   expanded and collected
     EXR("3(x + 4) + 2x")    "3x + 12 + 2x"   expanded only
     FZ("12x + 18")          "6(2x + 3)"
     TYX(o, { … })           typed with no brackets left · TYF(o, { … }) typed as a factor and brackets
   An answer that is worth the same and isn’t finished gets a nudge, not a
   cross (Jeff, 29 Dec: “right, but not finished”).
   ===================================================================== */
const { readB, exB, fzE, hcT, dvE, tlT, doneF } = AL;
const EXB = e => poS(colT(exB(readB(e)))), EXR = e => poS(exB(readB(e))), FZ = e => fzE(e).s;
const gwM = (tab, q, o) => Object.assign({ eng:"gw", view:another(VIEW.gw), mq:Object.assign({ tab, l:"sweet" }, q) }, o || {}), wgM = (tab, q, o) => Object.assign({ eng:"wg", view:another(VIEW.wg), mq:Object.assign({ tab, l:"sweet" }, q) }, o || {});
const nwX = s => `<span class="nw eqn">${s}</span>`, sgT = (a, t) => a < 0 ? `− ${-a}${t || ""}` : `+ ${a}${t || ""}`, cfT = (n, l) => (n === 1 && l ? "" : String(n)) + l;
/* a letter to use, and one of two letters */
const LTB = ["x", "n", "a", "y", "k", "m"];
/* is there a sum in brackets in it? */
const hasBr = A => A.T.some(t => t.F.some(f => f.z.k === "(" && f.z.e.length > 1)), innr = A => [...A.S.replace(/\^\((\d+)\)/g, "^$1").matchAll(/\(([^()]*)\)/g)].map(m => m[1]).filter(s => /.[+−]/.test(s));
function chkX(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length) return { nudge:`Use ${listAnd(need.map(l => XE(l, z.two)))} in it.` };
  if(isE(A, z.sol)){ if(hasBr(A)) return { nudge:"That is worth the same, but it still has brackets. Multiply everything inside them." }; const m = longX(A); return m ? { nudge:`That is right so far. ${m}` } : true; }
  const w = (z.no || []).filter(Boolean).find(q => isE(A, q[0])); return w ? w[1] : tellX(z.sol, A, z.at, z.two, z.w);
}
function chkF(A, z){
  const need = AL.letA(z.sol); if(need.length && !A.L.length) return { nudge:`Use ${listAnd(need.map(l => XE(l, z.two)))} in it.` };
  if(!isE(A, z.sol)){ const w = (z.no || []).filter(Boolean).find(q => isE(A, q[0])); if(w) return w[1]; const t = tellX(z.sol, A, z.at, z.two, "it"); return hasBr(A) ? `Expand yours to check it. ${t}` : t; }
  if(A.T.length > 1 || !hasBr(A)) return { nudge:"That is worth the same, but it isn’t factorised yet. Write what goes into every term once, in front of brackets." };
  const I = innr(A); if(I.length !== 1 || A.T[0].F.some(f => /[÷\/]/.test(f.op) || f.z.k === "(" && f.z.e.length > 1 && f.z.p != null)) return { nudge:"That is worth the same. Write it with one pair of brackets, and what you took out in front." };
  const B = rdX(I[0]), m = longX(A); if(m) return { nudge:`That is right so far. ${m}` }; if(A.T[0].g < 0) return { nudge:"That works. Now take out a positive factor instead." };
  if(B.err || !B.M.every(Boolean) || B.M.some(t => t.q !== 1)) return { nudge:"That is worth the same, but keep whole numbers in the brackets. Take out only what goes into every term exactly." };
  const h = hcT(B.M.map(t => tmN(Math.abs(t.p), 1, t.v))); return h.p === 1 && !Object.keys(h.v).length ? true : { nudge:"That is right, but it isn’t finished. Something still goes into every term in the brackets." };
}
const TYX = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkX(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
const TYF = (o, z) => MBQ(Object.assign({}, o), [boxX(z.lt || AL.letA(z.sol).join(""), z.box)], z.tpl || "@0@", ([A]) => chkF(A, z), { sol:axText(z.sol), solX:[z.sol], two:z.two || "" });
/* =====================================================================
   PRONUMERALS, WORDS AND PATTERNS (pn) — a letter stands for a number.
   From What Can n Be? and How Would You Say It? NESA dot points 1, 2, 3,
   4, 6 and 12. A pattern goes from the expression to its numbers only.
   ===================================================================== */
const THGX = { pie:["pies", "p"], ticket:["tickets", "t"], muffin:["muffins", "m"], juice:["juices", "j"], book:["books", "b"], wrap:["wraps", "w"], hat:["hats", "h"] }, FRU = [["apple", "banana", "a", "b"], ["pie", "juice", "p", "j"], ["muffin", "wrap", "m", "w"], ["ticket", "hat", "t", "h"]], BOXX = [["box", "boxes", "egg", "eggs", 6, "b", "in"], ["pack", "packs", "pencil", "pencils", 10, "p", "in"], ["bag", "bags", "orange", "oranges", 8, "b", "in"], ["car", "cars", "wheel", "wheels", 4, "c", "on"], ["packet", "packets", "seed", "seeds", 12, "p", "in"]];
const anW = w => `${/^[aeiou]/.test(w) ? "An" : "A"} ${w}`, anL = w => lc(anW(w)), NOTH = "A letter stands for a number, not for a thing.";

/* ---------- what does the letter stand for? ---------- */
function pnStand(level){
  if(level === "sweet"){ const k = rnd(0, 2);
    if(k === 1){ const [c1, cs, , es, r, , wo] = pick(BOXX), L = pick(["n", "b", "k"]); return CH(wnM(2, { k:"cnt", c:pick(["box", "pack", "bag", "car"].filter(z => z !== c1)), v:4, L:"n" }, { cat:"pn-stand", key:"stand", view:another(VIEW.wn), start:"wh", stop:"wh", land:"mn", q:`There are ${r} ${es} ${wo} each ${c1}, and there are ${XE(L)} ${cs}. What does ${XE(L)} stand for?`, sig:"c" + c1 + L, why:() => `${XE(L)} is a number: how many ${cs} there are. Then ${XE(r + L)} is how many ${es}.` }), [[`How many ${cs} there are`], [cap(cs), NOTH], [`How many ${es} are ${wo} a ${c1}`, `That number is known. It is ${r}.`]], 3); }
    const w = pick(Object.keys(THGX)), [ws, L] = THGX[w], n = rnd(3, 6), o = pick(["pie", "ticket", "muffin", "book"].filter(z => z !== w)), M = wnM(2, { k:"cost", w:o, n:n === 3 ? 4 : 3, v:4, L:THGX[o][1] }, { cat:"pn-stand", key:"stand", view:another(VIEW.wn), sig:"p" + w + k + n });
    if(k === 0) return CH(Object.assign(M, { start:"wh", stop:"wh", land:"tt", q:`${anW(w)} costs ${XE(L)} dollars. What does ${XE(L)} stand for?`, why:() => `${XE(L)} is a number: how many dollars one ${w} costs. When ${anL(w)} costs $4, ${isX(L, 4)}.` }), [[`How many dollars one ${w} costs`], [cap(ws), NOTH], [`How many ${ws} there are`, `Nothing is said about how many. ${XE(L)} is the number of dollars.`]], 3);
    return CH(Object.assign(M, { start:"wh", stop:"tt", help:["wh"], land:"vl", q:`${anW(w)} costs ${XE(L)} dollars. What does ${XE(n + L)} stand for?`, why:() => `${XE(L)} is what one ${w} costs, so ${XE(n + L)} is ${numW1(n)} of those: what ${n} ${ws} cost. When ${anL(w)} costs $4, that is $${4 * n}.` }), [[`How many dollars ${n} ${ws} cost`], [`${n} ${ws}`, `${XE(L)} is a number of dollars, so ${XE(n + L)} is a number of dollars too.`], [`${anW(w)} that costs $${n}`, `The price is ${XE(L)}. There are ${n} groups of it.`]], 3); }
  /* Mild: two prices, and one of each */
  const [A, B, a, b] = pick(FRU), p = rnd(2, 5), q = until(() => rnd(2, 5), z => z !== p), e = `${p}${a} + ${q}${b}`, one = half(.3), O = pick(FRU.filter(z => z[0] !== A && z[0] !== "ticket" && z[0] !== "muffin" || z[0] === "apple" && A !== "apple")), AS = A + "s", BS = B + "s";
  const M = wnM(2, { k:"two2", A:[A === "apple" ? "muffin" : "apple", 3, 2], B:[A === "apple" ? "juice" : "banana", 2, 1] }, { cat:"pn-stand", key:"stand", view:another(VIEW.wn), start:"wh", stop:"tt", help:["wh"], land:one ? "on" : "mn", tips:{ wh:`Each letter is a number of dollars, such as 2 and 1.` }, sig:"t" + A + one + p + q }); void O;
  if(one) return CH(Object.assign(M, { q:`${anW(A)} costs ${XE(a, b)} dollars, and ${anL(B)} costs ${XE(b, b)} dollars. What does ${XE(`${a} + ${b}`, b)} tell you?`, why:() => `${XE(a, b)} and ${XE(b, b)} are two numbers of dollars. Add them, and you have what one ${A} and one ${B} cost together.` }), [[`What one ${A} and one ${B} cost together, in dollars`], [`${anW(A)} and ${anL(B)}`, NOTH], ["How many things there are", `${XE(a, b)} and ${XE(b, b)} are prices. They don’t say how many.`]], 3);
  return CH(Object.assign(M, { q:`${anW(A)} costs ${XE(a, b)} dollars, and ${anL(B)} costs ${XE(b, b)} dollars. What does ${XE(e, b)} tell you?`, why:() => `${XE(p + a, b)} is what ${p} ${AS} cost, and ${XE(q + b, b)} is what ${q} ${BS} cost. Together they are a number of dollars. When ${anL(A)} is $3 and ${anL(B)} is $2, it is $${3 * p + 2 * q}.` }), [[`What ${p} ${AS} and ${q} ${BS} cost, in dollars`], [`${p} ${AS} and ${q} ${BS}`, `Each letter is a price. So this is a number of dollars, not a bag of things.`], [`There are ${p + q} things`, `${p + q} is how many things there are. ${XE(e, b)} is what they cost.`]], 3);
}
/* Medium: write it */
function pnStandT(level){
  const k = rnd(0, 3);
  if(k === 0){ const w = pick(["pie", "muffin", "ticket", "book", "wrap"]), [ws] = THGX[w], c = rnd(2, 5), o = pick(["pie", "muffin", "ticket"].filter(z => z !== w)); return TYQ(wnM(2, { k:"np", w:o, n:3, v:4 }, { cat:"pn-stand", key:"standT", view:another(VIEW.wn), start:"wh", stop:"sl", help:["wh", "tt", "vl"], land:"bx", q:`You buy ${XE("n", "p")} ${ws} at ${XE("p", "p")} dollars each. They all go in one bag, and the bag costs $${c}. What does it cost altogether, in dollars?`, sig:"n" + w + c, why:() => `${XE("n", "p")} groups of ${XE("p", "p")} is ${XE("np", "p")}. The bag is paid for once, so add ${c}: ${XE(`np + ${c}`, "p")}.` }), { sol:`np + ${c}`, lt:"np", two:"p", at:{ n:3, p:4 }, no:[[`n(p + ${c})`, `That pays for a bag with every one. There is only one bag.`], [`${c}np`, `That multiplies by ${c}. The $${c} is added.`], [`n + p + ${c}`, `${XE("n", "p")} is how many, and ${XE("p", "p")} is what one costs. Multiply them.`], ["np", `The $${c} bag is still to be added.`]] }); }
  if(k === 1){ const w = pick(["pie", "muffin", "ticket", "book"]), [ws, L] = THGX[w], n = rnd(2, 5), T = pick([20, 30, 50]), o = pick(["pie", "muffin", "ticket"].filter(z => z !== w)), v = Math.min(5, Math.floor(T / n)); return TYQ(wnM(2, { k:"chg", w:o, n:n === 3 ? 4 : 3, T:T === 50 ? 20 : 50, L:THGX[o][1] }, { cat:"pn-stand", key:"standT", view:another(VIEW.wn), after:true, q:`${cap(ws)} cost ${XE(L)} dollars each. You pay for ${n} of them with $${T}. What is your change, in dollars?`, sig:"g" + w + n + T, why:() => `${n} ${ws} cost ${XE(n + L)} dollars. Take that from ${T}: ${XE(`${T} − ${n}${L}`)}. When one costs $${v}, the change is $${T - n * v}.` }), { sol:`${T} − ${n}${L}`, lt:L, at:{ [L]:v }, no:[[`${n}${L} − ${T}`, `That starts with the price and takes the $${T} away. Start with the $${T}.`], [`${T - n}${L}`, `${T} isn’t a number of ${XE(L)}. Only the price is taken away.`], [`${T} − ${L}`, `That pays for one of them. There are ${n}.`], [n + L, `That is what the ${ws} cost. What is left from $${T}?`]] }); }
  if(k === 2){ const [c1, cs, , es, r, , wo] = pick(BOXX), x = rnd(2, 9), L = "n"; if(x === r) return null; return TYQ(wnM(2, { k:"cnt", c:pick(["box", "pack", "bag", "car"].filter(z => z !== c1)), v:4, L:"n" }, { cat:"pn-stand", key:"standT", view:another(VIEW.wn), start:"wh", stop:"sl", help:["wh", "tt", "mn", "vl"], land:"pl", q:`There are ${r} ${es} ${wo} each ${c1}. There are ${XE(L)} ${cs}, and ${x} more ${es} on the shelf. How many ${es} are there altogether?`, sig:"b" + c1 + x, why:() => `${XE(L)} groups of ${r} is ${XE(r + L)}. The ${x} on the shelf are added once: ${XE(`${r}${L} + ${x}`)}.` }), { sol:`${r}${L} + ${x}`, lt:L, at:{ n:10 }, no:[[`${r + x}${L}`, `That puts ${x} more ${wo} every ${c1}. They are on the shelf, once.`], [`${L} + ${r} + ${x}`, `There are ${r} ${wo} <b>each</b> ${c1}, so multiply.`], [r + L, `The ${x} on the shelf are still to be added.`]] }); }
  const [u, U, r, a1, L] = pick([["metres", "centimetres", 100, "rope", "m"], ["hours", "minutes", 60, "film", "h"], ["days", "hours", 24, "trip", "d"], ["weeks", "days", 7, "holiday", "w"], ["kilograms", "grams", 1000, "parcel", "k"]]); return TYQ(wnM(2, { k:"unit", u:L === "m" ? "h" : "m", c:4 }, { cat:"pn-stand", key:"standT", view:another(VIEW.wn), after:true, q:`${cap(anL(a1))} ${u === "kilograms" ? "weighs" : u === "metres" ? "is" : "lasts"} ${XE(L)} ${u}${u === "metres" ? " long" : ""}. How many ${U} is that?`, sig:"u" + L, why:() => `There are ${nS0(r)} ${U} in every ${u.slice(0, -1)}, so ${XE(L)} of them is ${XE(r + L)} ${U}. Try 2 ${u}: that is ${nS0(2 * r)} ${U}.` }), { sol:r + L, lt:L, at:{ [L]:2 }, no:[[`${L}/${r}`, `That divides. ${cap(U)} are smaller than ${u}, so there are more of them.`], [`${L} + ${r}`, `There are ${nS0(r)} for <b>each</b> ${u.slice(0, -1)}, so multiply.`]] });
}
const nS0 = v => vs(v);

/* ---------- write it short ---------- */
function pnShort(level){
  if(level === "sweet"){ const L = pick(LTRQ.slice(0, 4)), c = rnd(3, 9), k = rnd(0, 3), m = c === 3 ? 4 : 3, M = (o, q) => wnM(3, q || { k:"mul", c:m, L:"n", v:5, sw:k === 1 }, Object.assign({ cat:"pn-short", key:"short", view:another(VIEW.wn), start:q ? "dn" : "mn", stop:q ? "dn" : "mn", land:q ? "wy" : "sh", sig:"s" + k + c + L }, o)), P = [`${L}^${c}`, `The little number counts how many ${XE(L)}’s are multiplied together.`];
    if(k < 2){ const f = k ? `${L} × ${c}` : `${c} × ${L}`; return CH(M({ q:`How do you write ${XE(f)} the short way?`, why:() => `Leave out the × sign, and put the number first: ${XE(c + L)}. It means ${c} groups of ${XE(L)}.${k ? " Multiplying can be done in either order, so it is the same number." : ""}` }), [[XE(c + L)], [XE(L + c), "The number is written first."], P, [XE(`${L} + ${c}`), "That adds. The sign is ×."]], 4); }
    if(k === 2){ const n = rnd(3, 4); return CH(M({ q:`Which is the short way to write ${XE(Array(n).fill(L).join(" + "))}?`, sig:"sa" + n + L, why:() => `There are ${numW1(n)} ${XE(L)}’s, added. That is ${n} groups of ${XE(L)}, so ${XE(n + L)}.` }), [[XE(n + L)], [XE(`${L}^${n}`), `That is ${n} of them <b>multiplied</b>. These are added.`], [XE(`${L} + ${n}`), `That is one ${XE(L)} and the number ${n}.`]], 3); }
    return CH(M({ q:`How do you write ${XE(half() ? `1 × ${L}` : `${L} × 1`)} the short way?`, sig:"s1" + L, why:() => `One group of ${XE(L)} is just ${XE(L)}. The 1 isn’t written.` }, { k:"un", L:"n", v:6 }), [[XE(L)], ["1", `That would be true only when ${isX(L, 1)}.`], [XE(`${L} + 1`), "That adds 1. The sign is ×."]], 3); }
  const L = pick(LTRQ.slice(0, 5)), d = rnd(3, 9), k = rnd(0, 2), W = wnM(3, { k:"sq", L:"n", v:5 }, { cat:"pn-short", key:"short", view:another(VIEW.wn), start:"pi", stop:"pi", land:"sh" });
  const R = [["sq", `${L} × ${L}`, `${L}^2`, [[`2${L}`, `${XE(`2${L}`)} is ${XE(`2 × ${L}`)}. Here ${XE(L)} is multiplied by itself.`], [`${L} + 2`, "Nothing is added here."]], `${XE(`${L} × ${L}`)} has two ${XE(L)}’s multiplied, so it is ${XE(`${L}^2`)}`], ["dv", `${L} ÷ ${d}`, `${L}/${d}`, [[`${d}/${L}`, `That is ${XE(`${d} ÷ ${L}`)}. The number you divide by goes underneath.`], [`${d}${L}`, `That multiplies by ${d}.`]], `${XE(`${L} ÷ ${d}`)} is written with a bar, ${XE(`${L}/${d}`)}`], ["cu", `${L} × ${L} × ${L}`, `${L}^3`, [[`3${L}`, `${XE(`3${L}`)} is three ${XE(L)}’s added. These are multiplied.`], [`${L}^2 + ${L}`, "The last sign is × too."]], `Three ${XE(L)}’s multiplied are ${XE(`${L}^3`)}`], ["mu", `${L} × ${d} × ${L}`, `${d}${L}^2`, [[`(${d}${L})^2`, `That squares the ${d} as well: ${XE(`${d}${L} × ${d}${L}`)}.`], [`2 × ${d}${L}`, `The two ${XE(L)}’s are multiplied, not added.`]], `Put the number first, then the two ${XE(L)}’s: ${XE(`${d}${L}^2`)}`]];
  const S = k === 0 ? [R[0], R[1]] : k === 1 ? [R[2], R[1]] : [R[1], R[3]]; return FORMQ(Object.assign(W, { q:"Choose the short way to write each one.", sig:"m" + k + L + d, why:() => `${S.map(z => z[4]).join(". ")}.` }), S.map(z => rowPick(`${XE(z[1])} is`, [[XE(z[2])], ...z[3].map(q => [XE(q[0]), q[1]])])));
}
/* Medium: type it. f: in full · s: short · i: the tool’s own like it */
const FULLS = [
  () => { const c = rnd(2, 9), [a, b] = pick(PRSL); return { f:`${a} × ${c} × ${b}`, s:`${c}${a}${b}`, two:b, at:{ [a]:2, [b]:3 }, i:0, no:[[`${c}(${a} + ${b})`, `That adds ${XE(a, b)} and ${XE(b, b)}. Every sign here is ×.`]], w:`Everything is multiplied, so the signs can all be left out. The number goes first` }; },
  () => { const c = rnd(3, 9), L = pick(LTRQ); return { f:`${c} × ${L} × ${L}`, s:`${c}${L}^2`, at:{ [L]:3 }, i:1, no:[[`(${c}${L})^2`, `That squares the ${c} as well.`], [`${2 * c}${L}`, `${XE(`${L} × ${L}`)} is ${XE(`${L}^2`)}, not ${XE(`2${L}`)}.`]], w:`${XE(`${L} × ${L}`)} is ${XE(`${L}^2`)}, and the ${c} is there once` }; },
  () => { const c = rnd(2, 9), d = pick([2, 3, 4, 5]), L = pick(LTRQ); return { f:`(${L} + ${c}) ÷ ${d}`, s:`{${L} + ${c}}/{${d}}`, at:{ [L]:10 }, i:2, no:[[`${L} + ${c}/${d}`, `There only the ${c} is divided. The brackets keep ${XE(`${L} + ${c}`)} together, so all of it goes on top.`], [`${L}/${d} + ${c}`, `There only ${XE(L)} is divided. All of ${XE(`${L} + ${c}`)} goes on top.`], [`{${d}}/{${L} + ${c}}`, "That is upside down. The number you divide by goes underneath."]], w:`All of ${XE(`${L} + ${c}`)} is divided, so all of it goes on top. The bar does the brackets’ job` }; },
  () => { const c = rnd(3, 9), b = rnd(1, 9), L = pick(LTRQ); return { f:`${c} × (${L} + ${b})`, s:`${c}(${L} + ${b})`, at:{ [L]:3 }, i:3, no:[[`${c}${L} + ${b}`, `Then only ${XE(L)} is multiplied by ${c}. Keep the brackets.`]], w:`Leave out the × sign, but keep the brackets, because there are ${c} groups of <b>all</b> of ${XE(`${L} + ${b}`)}` }; },
  () => { const d = pick([2, 3, 4, 5]), b = rnd(2, 9), L = pick(LTRQ); return { f:`${L} ÷ ${d} + ${b}`, s:`${L}/${d} + ${b}`, at:{ [L]:d * 4 }, i:4, no:[[`{${L} + ${b}}/{${d}}`, `Then the ${b} is divided as well. There are no brackets, so only ${XE(L)} is.`], [`{${L}}/{${d + b}}`, `The ${b} is added after the dividing. It isn’t under the bar.`]], w:`÷ comes before +, so only ${XE(L)} is over the ${d}` }; },
  () => { const c = pick([3, 5, 7]), d = pick([2, 4]), L = pick(LTRQ); return { f:`${c} × ${L} ÷ ${d}`, s:`{${c}${L}}/{${d}}`, at:{ [L]:4 }, i:6, no:[[`{${d}}/{${c}${L}}`, "That is upside down. The number you divide by goes underneath."], [`${c}${L} − ${d}`, "The last sign is ÷, not −."]], w:`${XE(`${c} × ${L}`)} is ${XE(c + L)}, and all of it is over ${d}` }; }
];
function pnShortT(level){
  const Z = pick(FULLS)(); return TYQ(wnM(3, { k:"lng", i:Z.i }, { cat:"pn-short", key:"shortT", view:another(VIEW.wn), start:"fs", stop:"sh", help:["fs"], land:"wh", q:`Write ${XE(Z.f, Z.two)} the short way.`, sig:Z.f, why:() => `${Z.w}: ${XE(Z.s, Z.two)}.` }), { sol:Z.s, two:Z.two, at:Z.at, no:Z.no });
}
/* Medium: put the signs back */
function pnFull(level){
  const k = rnd(0, 3), [a, b] = pick(PRSL), c = rnd(3, 9), L = pick(LTRQ), M = i => wnM(3, { k:"bk", i }, { cat:"pn-short", key:"full", view:another(VIEW.wn), after:true, sig:"f" + k + a + c + L });
  if(k === 0) return CH(Object.assign(M(1), { q:`Which one is ${XE(`${c}${a}${b}^2`, b)}, with all its signs put back?`, why:() => `The little 2 belongs to ${XE(b, b)} only, so ${XE(b, b)} is there twice: ${XE(`${c} × ${a} × ${b} × ${b}`, b)}.` }), [[XE(`${c} × ${a} × ${b} × ${b}`, b)], [XE(`${c} × ${a} × ${b} × 2`, b), `The little 2 counts the ${XE(b, b)}’s. It isn’t a number to multiply by.`], [XE(`${c} × ${a} × ${b} × ${a} × ${b}`, b), `The 2 is only on ${XE(b, b)}, so only ${XE(b, b)} is there twice.`]], 3);
  if(k === 1) return CH(Object.assign(M(0), { q:`Which one is ${XE(`(${c}${L})^2`)}, with all its signs put back?`, why:() => `The brackets are squared, so all of ${XE(c + L)} is there twice: ${XE(`${c} × ${L} × ${c} × ${L}`)}.` }), [[XE(`${c} × ${L} × ${c} × ${L}`)], [XE(`${c} × ${L} × ${L}`), `That is ${XE(`${c}${L}^2`)}. The brackets put the ${c} in there twice as well.`], [XE(`${c} × ${L} × 2`), "The little 2 says how many are multiplied. It isn’t a number to multiply by."]], 3);
  if(k === 2) return CH(Object.assign(M(3), { q:`Which one is ${XE(`{${a}${b}}/{${c}}`, b)}, with all its signs put back?`, why:() => `Side by side means ×, and the bar means ÷: ${XE(`${a} × ${b} ÷ ${c}`, b)}.` }), [[XE(`${a} × ${b} ÷ ${c}`, b)], [XE(`${a} + ${b} ÷ ${c}`, b), `${XE(a, b)} and ${XE(b, b)} are side by side, so they are multiplied.`], [XE(`${c} ÷ (${a} × ${b})`, b), `The ${c} is underneath, so it is what you divide by.`]], 3);
  return CH(Object.assign(M(2), { q:`Which one is ${XE(`${c}(${a} + ${b})`, b)}, with all its signs put back?`, why:() => `There is a × between the ${c} and the brackets. The brackets stay, because all of ${XE(`${a} + ${b}`, b)} is multiplied.` }), [[XE(`${c} × (${a} + ${b})`, b)], [XE(`${c} × ${a} + ${b}`, b), `Then only ${XE(a, b)} is multiplied by ${c}.`], [XE(`${c} + (${a} + ${b})`, b), `Nothing is written between the ${c} and the brackets, so it is ×.`]], 3);
}
/* what it is worth, which is where a × that isn’t written matters */
function pnVal(level){
  const L = pick(LTRQ.slice(0, 5)); if(level === "sweet"){ const c = rnd(2, 6), v = until(() => rnd(3, 9), z => z !== c), m = c === 3 ? 4 : 3; return NUMQ(wnM(3, { k:"mul", c:m, L:"n", v:v === 5 ? 6 : 5, sw:false }, { cat:"pn-val", key:"val", view:another(VIEW.wn), start:"mn", stop:"sh", help:["mn"], land:"vl", calc:false, q:`${cap(isX(L, v))}. What is ${XE(c + L)}?`, sig:"v" + c + v, why:() => `${XE(c + L)} is ${XE(`${c} × ${L}`)}, so it is ${nbH(`${c} × ${v} = ${c * v}`)}.` }), [Fr_(c * v, [[+`${c}${v}`, `A letter beside a number is multiplied: ${XE(c + L)} is ${XE(`${c} × ${L}`)}. The digits don’t go side by side.`], [c + v, `That adds. ${XE(c + L)} is ${c} groups of ${v}.`]])]); }
  const k = rnd(0, 2), v = pick(k === 1 ? [4, 6, 8, 10] : [3, 4, 5, 10]), c = rnd(2, 5), b = pick([2, 4, 6].filter(z => z !== v)); if(c === v) return null; const E = [`${c}${L}^2`, `{${L} + ${b}}/{2}`, `${c}(${L} + ${b})`][k], ans = vA(E, { [L]:v }), S = [[[(c * v) ** 2, `The ${c} isn’t squared. The little 2 is only on ${XE(L)}.`], [c * v * 2, `${XE(`${L}^2`)} is ${XE(`${L} × ${L}`)}, not ${XE(`${L} × 2`)}.`], [v * v, `Then multiply by the ${c}.`]], [[v + b / 2, `That halves only the ${b}. All of the top is divided by 2.`], [v / 2 + b, `That halves only ${XE(L)}. All of the top is divided by 2.`], [v + b, "Now divide it all by 2."]], [[c * v + b, `The brackets keep ${XE(`${L} + ${b}`)} together. All of it is multiplied by ${c}.`], [+`${c}${v + b}`, `There is a × between the ${c} and the brackets.`], [v + b, `Then multiply it by ${c}.`]]][k];
  return NUMQ(wnM(3, { k:"lng", i:[1, 2, 3][k] }, { cat:"pn-val", key:"val", view:another(VIEW.wn), start:"fs", stop:"sh", help:["fs"], land:"vl", calc:false, q:`${cap(isX(L, v))}. What is ${XE(E)}?`, sig:"w" + E + v, why:() => `Put ${v} in: ${WKX(E, { [L]:v })}.` }), [Fr_(ans, S)]);
}

/* ---------- one, some or any? ---------- */
const asW = z => [`${EQX(z.l, z.r)}`, { A:"a", S:"s", N:"n" }[z.an], `${BT(z.why)}${z.an === "S" ? `, so only when ${isX("n", z.at)}` : ""}.`];
function pnMany(level){
  if(level === "sweet"){ const L = pick(["n", "x", "k"]), a = rnd(2, 9), v = rnd(2, 9), b = rnd(2, 6), G = shuffle([[`${XE(`${L} + ${a}`)}`, "a", `There is no = sign, so there is nothing to make true. ${XE(L)} can be any number.`], [EQX(`${L} + ${a}`, String(a + v)), "1", `Only ${v} makes it true: ${nbH(`${v} + ${a} = ${a + v}`)}.`], half() ? [XE(b + L), "a", `Nothing has to be true, so ${XE(L)} can be any number.`] : [EQX(b + L, String(b * v)), "1", `Only ${v} makes it true: ${nbH(`${b} × ${v} = ${b * v}`)}.`]]); return SORTQ(wnM(1, { k:"one", L:"n", lf:a === 3 ? "n + 4" : "n + 3", rt:a === 3 ? "9" : "8", v:5 }, { cat:"pn-any", key:"many", view:another(VIEW.wn), start:"in", stop:"wy", help:["in"], land:"rb", keep:true, q:`How many numbers can ${XE(L)} be in each one?`, sig:"o" + a + v + b, nudge:"Is there something that has to be true?", why:() => G.map((z, i) => kLx(i, z[2])).join("") }), G.map((z, i) => [`<b class="nR">${i + 1}.</b> ${z[0]}`, z[1]]), [["1", "Just one"], ["a", "Any number"]]); }
  if(level === "mild"){ const L = pick(["n", "x", "k"]), c = rnd(3, 9), d = until(() => rnd(1, 8), z => z < c && z !== c - z), v = rnd(2, 8), w = rnd(2, 6), E = (l, r, k, y) => [EQX(l, r), k, `${y}.`];
    return asnQ(wnM(1, { k:"asn", L:"n", i:pick([0, 3, 5]) }, { cat:"pn-any", key:"many", view:another(VIEW.wn), start:"in", stop:"in", help:["in"], land:"wy", q:`Is each one always true, sometimes true or never true? Try some numbers for ${XE(L)}.` }), [E(`${L} + ${c}`, `${c} + ${L}`, "a", "The same two pieces are in a different order"), E(`${L} + ${c}`, `${L} + ${d} + ${c - d}`, "a", `Each side is ${XE(L)} and ${c} more`), E(`${L} + ${L} + ${L}`, `3${L}`, "a", `Each side is three groups of ${XE(L)}`), E(`2${L} + ${L}`, `3${L}`, "a", `Two groups of ${XE(L)} and one more make three groups`),
      E(`2${L}`, `${L} + ${v}`, "s", `The other ${XE(L)} has to be the same as the ${v}, so only when ${isX(L, v)}`), E(`3${L}`, `${L} + ${2 * w}`, "s", `The other two ${XE(L)}’s have to make ${2 * w}, so only when ${isX(L, w)}`), E(`${L} + ${L}`, String(2 * v), "s", `The two ${XE(L)}’s have to make ${2 * v}, so only when ${isX(L, v)}`), E(`${2 * w} − ${L}`, L, "s", `${XE(L)} has to be half of ${2 * w}, so only when ${isX(L, w)}`),
      E(`${L} + ${c}`, L, "n", `One side is always ${c} more`), E(`${L} + ${c}`, `${L} + ${d}`, "n", `One side is always ${c - d} more`), E(`${L} − ${d}`, L, "n", `One side is always ${d} less`), E(`2${L} + ${d}`, `2${L}`, "n", `One side is always ${d} more`)], 3); }
  const Z = pick(WNE.TWO), an = { A:0, S:1, N:2 }[Z.an], W = [["Always", Z.an === "S" ? `Try ${Object.keys(Z.from).map(l => isX(l, Z.from[l], "b")).join(" and ")}. Is it true then?` : `One side is always 1 more. Try any two numbers.`], ["Sometimes", Z.an === "A" ? "Try as many pairs as you like. It is true every time." : "One side is always 1 more, whatever the numbers are."], ["Never", Z.an === "S" ? Z.l === "a" && Z.r === "b" || Z.l === "a + b" && Z.r === "2a" ? `Two different letters can be the same number. Try 5 for both.` : `Try ${Object.keys(Z.ev).map(l => isX(l, Z.ev[l], "b")).join(" and ")}.` : "Try any two numbers. It is true."]];
  return MC({ cat:"pn-any", key:"two", keep:true, right:an, opts:W.map(z => z[0]), whys:W.map((z, i) => i === an ? null : z[1]), q:`${XE("a", "b")} and ${XE("b", "b")} can be any numbers. Is ${EQX(Z.l, Z.r, "b")} always, sometimes or never true?`, sig:"t" + Z.l + Z.r, why:() => `${["Always", "Sometimes", "Never"][an]}. ${Z.an === "S" ? `It is true ${lc(BT(Z.right, "b"))}. ` : ""}${BT(Z.why, "b")}` });
}
/* Spicy: finish it, so that it is never, once or always true */
function polyL(A, l){ const O = [0, 0, 0]; if(!A.M.every(Boolean)) return null; for(const m of A.M){ const k = Object.keys(m.v), p = k.length ? m.v[k[0]] : 0; if(k.length > 1 || k.length && k[0] !== l || p < 0 || p > 2) return null; O[p] += m.p / m.q; } return O; }
function pnMk(level){
  const L = pick(["n", "x"]), a = rnd(2, 5), b = pick([0, rnd(1, 5)]), l = b ? `${a}${L} + ${b}` : a + L, want = pick(["N", "1", "A"]), v = rnd(2, 5), W = { N:`no number makes it true`, A:"every number makes it true", 1:`it is true only when ${isX(L, v)}` }[want], sol = { N:`${a}${L} + ${b + 1}`, A:b ? `${b} + ${a}${L}` : Array(a).fill(L).join(" + "), 1:`${a - 1 === 1 ? "" : a - 1}${L} + ${b + v}` }[want];
  return MBQ({ cat:"pn-any", key:"mk", q:`Finish it, so that <b>${W}</b>.${want === "A" ? ` Don’t write ${XE(l)} again.` : ` Use ${XE(L)} on your side too.`}`, sig:"k" + l + want + v, why:() => want === "N" ? `Keep the same number of ${XE(L)}’s and change what is added. Then one side is always more: ${EQX(l, sol)}.` : want === "A" ? `Write the same amount in a different way: ${EQX(l, sol)}.` : `Work backwards from ${v}. The left side is ${VX(a * v + b)} then, so your side has to be ${VX(a * v + b)} as well, but not for other numbers: ${EQX(l, sol)}.` }, [boxX(L, { al:"The other side", ask:"Type the other side first." })], `<span class="ansW">${XE(l)} =</span> @0@`, ([A], [t]) => {
    if(!A.L.length) return { nudge:`Use ${XE(L)} on your side as well.` }; const P = polyL(A, L); if(!P) return { nudge:"Try something simpler, with no letter underneath and no brackets to multiply out." }; const D = [b - P[0], a - P[1], -P[2]], T1 = D.every(d => near(d, 0)), T0 = near(D[1], 0) && near(D[2], 0) && !near(D[0], 0), qd = !near(D[2], 0), ds = D[1] * D[1] - 4 * D[2] * D[0], none = T0 || qd && ds < -1e-9, rt = qd ? ds < -1e-9 ? [] : near(ds, 0) ? [-D[1] / (2 * D[2])] : [(-D[1] - Math.sqrt(ds)) / (2 * D[2]), (-D[1] + Math.sqrt(ds)) / (2 * D[2])] : near(D[1], 0) ? [] : [-D[0] / D[1]], RT = rt.map(r6), at = RT.map(z => isX(L, z)).join(" and when ");
    if(want === "A") return T1 ? t.replace(/[^\w+]/g, "") === axText(l) ? { nudge:"That is the same side again. Write it in a different way." } : true : `Try ${isX(L, 10)}: the left side is ${VX(vA(l, { [L]:10 }))}, and yours is ${VX(r6(A.v({ [L]:10 })))}.`;
    if(T1) return `Those are the same expression, so every number makes it true.`; if(want === "N") return none ? true : `It is true when ${at}.`; if(none) return "No number makes that true."; if(rt.length === 1 && near(rt[0], v)) return true; return rt.some(z => near(z, v)) ? `It is true when ${isX(L, v)}, but it is true when ${RT.filter(z => !near(z, v)).map(z => isX(L, z)).join("")} as well.` : `It is true when ${at}, not ${v}.`; }, { sol:axText(sol), solX:[sol] });
}
function pnAsn(level){
  const B = WNE.ASN.filter(z => z.lv === "spicy" || z.lv === "med").map(asW).concat(WNE.TWO.map(z => [EQX(z.l, z.r, "b"), { A:"a", S:"s", N:"n" }[z.an], `${z.an === "S" ? cap(BT(z.right, "b").replace(/^When/, "Only when")) + ". " : ""}${BT(z.why, "b")}`])); return asnQ({ cat:"pn-any", key:"asn", q:"Is each one always true, sometimes true or never true?" }, B, 4);
}

/* ---------- words to an expression ---------- */
const nEx = o => o === "÷" ? c => c * 6 : () => 20;
function pnWords(level){
  if(level === "sweet"){ const o = pick(["+", "−", "×", "÷", "+", "×"]), c = pick({ "+":[4, 5, 6, 7, 8, 9], "−":[3, 4, 5, 6, 7], "×":[2, 3, 4, 5, 6], "÷":[2, 3, 4, 5] }[o]), L = pick(LTRQ.slice(0, 4)), F = { "+":["{c} more than {n}", "the sum of {n} and {c}", "add {c} to {n}"], "−":["{n} take away {c}", "{n} minus {c}"], "×":phW("×", c).filter(z => !/groups/.test(z)), "÷":["{n} divided by {c}", ...phW("÷", c).slice(0, 1).filter(z => /of/.test(z))] }[o], s = pick(F), S = fillW(s, c, L), E = { "+":`${L} + ${c}`, "−":`${L} − ${c}`, "×":c + L, "÷":`${L}/${c}` }, N = o === "÷" ? c * 6 : 20, wy = { "+":`That is ${c} more than ${XE(L)}.`, "−":`That is ${c} less than ${XE(L)}.`, "×":`That is ${c} groups of ${XE(L)}.`, "÷":`That shares ${XE(L)} into ${c} equal parts.` };
    const no = shuffle(Object.keys(E).filter(k => k !== o)).slice(0, 2).map(k => [XE(E[k]), wy[k]]); if(o === "÷") no[0] = [XE(`${c}/${L}`), `That is ${c} divided by ${XE(L)}.`];
    return CH(hwM(1, { k:"say", s:S, L, N }, { cat:"pn-words", key:"words", start:"num", stop:"num", land:"sw", q:`${SAYB(S)}How do you write it?`, sig:"w" + S, why:() => `Try ${N} first: ${SAY(S.replace(new RegExp(`\\b${L}\\b`), String(N)))} is ${WKX(E[o], { [L]:N })}. So with ${XE(L)} it is ${XE(E[o])}.` }), [[XE(E[o])], ...no], 3); }
  const o = pick(["−", "−", "r−", "r−", "r÷"]), c = o === "r÷" ? 12 : o === "r−" ? pick([12, 15, 18, 20]) : rnd(3, 9), L = pick(LTRQ.slice(0, 4)), N = o === "r÷" ? pick([3, 4]) : o === "r−" ? pick([4, 5, 7]) : 20, s = pick({ "−":["{c} less than {n}", "take {c} away from {n}", "subtract {c} from {n}"], "r−":["{n} less than {c}", "take {n} away from {c}", "subtract {n} from {c}"], "r÷":["{c} divided by {n}", "divide {c} by {n}"] }[o]), S = fillW(s, c, L), Sn = S.replace(new RegExp(`\\b${L}\\b`), String(N)), e = { "−":`${L} − ${c}`, "r−":`${c} − ${L}`, "r÷":`${c}/${L}` }[o], fl = { "−":`${c} − ${L}`, "r−":`${L} − ${c}`, "r÷":`${L}/${c}` }[o], v = vA(e, { [L]:N }), f = vA(fl, { [L]:N });
  return FORMQ(hwM(1, { k:"say", s:S, L, N }, { cat:"pn-words", key:"words", start:"num", stop:"num", land:"wr", q:"Try it with a number first. Then use the letter.", sig:"w" + S, why:() => `${cap(SAY(Sn).slice(1)).replace(/^/, "“")} is ${WKX(e, { [L]:N })}. The ${o === "−" ? `${c} is what comes off` : o === "r−" ? `${XE(L)} is what comes off` : `${c} is what is shared`}, so it is ${XE(e)}, not ${XE(fl)}.` }), [rowF(`${SAY(upW(Sn))} is`, Fr_(v, [[f, o === "r÷" ? "That is the other way round." : `That takes ${o === "−" ? N : c} away from ${o === "−" ? c : N}. It is the other way round.`], [N + c, "That adds them."]], { w:"sm" })), rowPick(`${SAY(upW(S))} is`, [[XE(e)], [XE(fl), `Look at what you did with ${N}. Which number came first?`], [XE(o === "r÷" ? c + L : `${L} + ${c}`), o === "r÷" ? "That multiplies." : "That adds."]])]);
}
/* two steps, said in one sentence: [the sentence, the expression, a number to try, wrong ones with reasons] */
function two2(L, lev){
  const a = rnd(2, 5), b = until(() => rnd(2, 9), x => x !== a, 7), d = pick([2, 3, 4, 5]), k = rnd(0, lev === "spicy" ? 5 : 4), an = a === 2 ? `double ${L}` : `${a} times ${L}`, T = pick([20, 30, 50]), e1 = `${a}${L} + ${b}`, e2 = `${a}${L} − ${b}`;
  if(k === 0) return { s:pick(sayW("ab", a, b, L)), e:e1, N:10, no:[[`${a}(${L} + ${b})`, `That adds ${b} first, so the ${b} is multiplied by ${a} as well.`], [`${a + b}${L}`, `The ${b} isn’t a number of ${XE(L)}.`]] };
  if(k === 1) return { s:pick(sayW("ab", a, -b, L)), e:e2, N:10, no:[[`${b} − ${a}${L}`, `That starts with ${b}. Here ${b} is what comes off.`], [`${a}(${L} − ${b})`, `That takes ${b} away before multiplying.`]] };
  if(k === 2) return { s:pick([`take ${an} away from ${T}`, `subtract ${an} from ${T}`, `${an} less than ${T}`]), e:`${T} − ${a}${L}`, N:4, no:[[`${a}${L} − ${T}`, `That starts with ${XE(a + L)}. Here ${XE(a + L)} is what comes off.`], [`${T - a}${L}`, `${T} isn’t a number of ${XE(L)}.`]] };
  if(k === 3) return { s:pick(sayW("d+b", d, b, L)), e:`${L}/${d} + ${b}`, N:d * 6, no:[[`{${L} + ${b}}/{${d}}`, `That adds ${b} first, so the ${b} is divided as well.`], [`${d}${L} + ${b}`, `That multiplies by ${d}.`]] };
  if(k === 4) return { s:pick(sayW("d+b", d, -b, L)), e:`${L}/${d} − ${b}`, N:d * 10, no:[[`{${L} − ${b}}/{${d}}`, `That takes ${b} away first, so the ${b} is divided as well.`], [`${b} − ${L}/${d}`, `That starts with ${b}. Here ${b} is what comes off.`]] };
  return { s:pick(sayW("a(b", a, b, L)), e:`${a}(${L} + ${b})`, N:10, no:[[e1, `That multiplies only ${XE(L)}. The ${b} is added first, so use brackets.`], [`${L} + ${a * b}`, `That multiplies only the ${b}.`]] };
}
function pnWordsT(level){
  const L = pick(LTRQ), Z = two2(L, "medium"), g = [["5 more than 3 times n", 10], ["4 less than double n", 10], ["take 2 times n away from 20", 5], ["4 more than half of n", 20]].find(z => !Z.s.includes(z[0].slice(0, 12))) || ["5 more than 3 times n", 10];
  return TYQ(hwM(1, { k:"say", s:/away from/.test(Z.s) || /subtract/.test(Z.s) || /less than \d/.test(Z.s) ? "take 2 times n away from 20" : /half|third|quarter|fifth|divide/.test(Z.s) ? "4 more than half of n" : g[0], L:"n", N:/away from|subtract|less than \d/.test(Z.s) ? 5 : /half|third|quarter|fifth|divide/.test(Z.s) ? 20 : g[1], l:"med" }, { cat:"pn-words", key:"wordsT", view:another(VIEW.hw), start:"num", stop:"sw", help:["num", "did"], land:"ot", q:`Write this as an expression. ${SAYB(Z.s)}`, sig:"W" + Z.s, why:() => `Try ${Z.N} first: ${WKX(Z.e, { [L]:Z.N })}. So with ${XE(L)} it is ${XE(Z.e)}.` }), { sol:Z.e, at:{ [L]:Z.N }, no:Z.no, w:"it" });
}
/* ---------- say it back ---------- */
const sayC = s => `<span class="sayC">${htW(upW(s))}</span>`;
function pnBack(level){
  const L = pick(["n", "n", "x", "k"]); let R, W, e, T = {};
  if(level === "sweet"){ const o = pick(["+", "×", "−"]), c = rnd(3, 8); e = { "+":`${L} + ${c}`, "×":c + L, "−":`${L} − ${c}` }[o]; R = phW(o, c).filter(s => !/groups|creased/.test(s)); W = (o === "+" ? [[phW("×", c).filter(s => !/groups/.test(s)), c + L], [phW("−", c).slice(0, 2), `${L} − ${c}`]] : o === "×" ? [[phW("+", c).slice(0, 4), `${L} + ${c}`], [phW("÷", c).slice(-2), `${L}/${c}`]] : [[phW("r−", c).slice(0, 4), `${c} − ${L}`], [phW("+", c).slice(0, 2), `${L} + ${c}`]]); T = { c }; }
  else if(level === "mild"){ const o = pick(["−", "r−"]), c = o === "−" ? rnd(3, 9) : pick([12, 15, 20]); e = o === "−" ? `${L} − ${c}` : `${c} − ${L}`; R = phW(o, c).filter(s => !/creased/.test(s)); W = [[phW(o === "−" ? "r−" : "−", c).filter(s => !/creased/.test(s)), o === "−" ? `${c} − ${L}` : `${L} − ${c}`]]; T = { c }; }
  else { const kd = pick(["ab", "a(b", "(d", "d+b"]), D = /d/.test(kd), a = D ? pick([2, 3, 5]) : pick([2, 3, 4]), b = until(() => rnd(2, 9), z => z !== a), sib = { ab:"a(b", "a(b":"ab", "(d":"d+b", "d+b":"(d" }[kd], ex = k => ({ ab:`${a}${L} + ${b}`, "a(b":`${a}(${L} + ${b})`, "(d":`{${L} + ${b}}/{${a}}`, "d+b":`${L}/${a} + ${b}` }[k]); e = ex(kd); R = sayW(kd, a, b, L); W = [[sayW(sib, a, b, L), ex(sib)]]; T = { c:a }; }
  const nR = level === "sweet" ? 2 : level === "mild" ? 3 : 2, fl = s => fillW(s, T.c, L), G = shuffle([...new Set(R.map(fl))]).slice(0, nR).map(s => ({ h:sayC(s), ok:true })), X = shuffle(W.flatMap(([A, x]) => shuffle(A).slice(0, W.length > 1 ? 1 : 2).map(s => ({ h:sayC(fl(s)), ok:false, why:`${SAY(upW(fl(s)))} is ${XE(x)}.` })))), C = shuffle(G.concat(X)), N = e[0] === "{" ? T.c * 5 - +e.match(/\+ (\d+)/)[1] > 0 ? T.c * 5 - +e.match(/\+ (\d+)/)[1] : T.c * 5 - +e.match(/\+ (\d+)/)[1] + T.c * 3 : /\//.test(e) ? T.c * 6 : 20, m = level === "sweet" ? { S:["4 more than n", "add 4 to n", "4 times n", "the sum of n and 4"], x:2 } : level === "mild" ? { S:["6 less than n", "6 take away n", "subtract 6 from n", "n take away 6"], x:1 } : { S:["add 3 to n, then double it", "double the sum of n and 3", "n plus 3, times 2", "3 more than double n"], x:3 };
  return BDQ(hwM(3, Object.assign({ k:"oc", L:"n", N:level === "medium" ? 10 : 20 }, m), { cat:"pn-back", key:"back", view:another(VIEW.hw), start:"ts", stop:"ts", land:"mn", q:`Choose every card that says ${XE(e)}.`, sig:"b" + e + C.map(z => z.h).join(""), why:() => `Try ${N} in place of ${XE(L)}: ${WKX(e, { [L]:N })}. The cards that fit all come to ${VX(vA(e, { [L]:N }))}, and the others don’t.` }), { mode:"many", L:C });
}

/* ---------- terms, coefficients and constants ---------- */
function pnParts(level){
  if(level === "sweet"){ const L = pick(["n", "x", "k"]), a = rnd(2, 9), b = until(() => rnd(2, 12), z => z !== a), rv = half(.35), e = rv ? `${b} + ${a}${L}` : `${a}${L} + ${b}`; return FORMQ(wnM(4, { k:"cut", L:"n", a:a === 4 ? 5 : 4, b:7, f:0, v:2 }, { cat:"pn-parts", key:"parts", view:another(VIEW.wn), start:"tm", stop:"co", help:["tm"], land:"sl", q:`Look at ${XE(e)}.`, sig:"p" + e, why:() => `Its two terms are ${XE(rv ? String(b) : a + L)} and ${XE(rv ? a + L : String(b))}. There are ${a} groups of ${XE(L)}, so the coefficient is ${a}. The ${b} has no letter, so it never changes: it is the constant.` }), [rowF("How many terms?", Fr_(2, [[3, "A term is a whole piece between the + and − signs. The number and its letter are one term."], [1, "Cut it at the + sign. How many pieces are there?"]], { w:"sm" })), rowF(`The coefficient of ${XE(L)}`, Fr_(a, [[b, `That is the constant. The coefficient is the number of ${XE(L)}’s.`]], { w:"sm" })), rowF("The constant", Fr_(b, [[a, `That goes with ${XE(L)}. The constant has no letter.`]], { w:"sm" }))]); }
  const [x, y] = pick(PRSL), md = level === "medium", a = rnd(2, 9), b = rnd(2, 9), c = rnd(1, 9); if(!md && new Set([a, b, c]).size < 3) return null; const T = md ? shuffle([pick([x, `−${x}`]), pick([`−${y}`, y, `${b}${y}`, `−${b}${y}`]), String(pick([c, -c])).replace("-", "−")]) : shuffle([`${a}${x}`, half(.6) ? `−${b}${y}` : `${b}${y}`, `−${c}`]), e = T.map((t, i) => i ? /^−/.test(t) ? ` − ${t.slice(1)}` : ` + ${t}` : t).join(""), cf = l => { const t = T.find(z => z.includes(l)), n = t.replace(l, ""); return n === "" ? 1 : n === "−" ? -1 : +n.replace("−", "-"); }, k = +T.find(z => /^−?\d+$/.test(z)).replace("−", "-"), cx = cf(x), cy = cf(y), sl = (v, l) => [[-v, `The sign in front of a term belongs to it. Look at the sign before ${l ? XE((Math.abs(v) === 1 ? "" : Math.abs(v)) + l, y) : Math.abs(v)}.`], Math.abs(v) === 1 && l ? [0, `${XE(l, y)} is one group of ${XE(l, y)}. The 1 isn’t written.`] : null].filter(Boolean);
  if(!/−/.test(e)) return null;
  return FORMQ(wnM(4, md ? { k:"hid", T:["x", "−y", "+6"], L:{ x:5, y:2 } } : { k:"sgn", T:["5x", "−3", "+2y"], L:{ x:2, y:4 } }, { cat:"pn-parts", key:"parts", view:another(VIEW.wn), start:md ? "c0" : "tm", stop:md ? "c1" : "tm", help:[], land:"ks", q:`Look at ${XE(e, y)}. Keep the signs.`, sig:"q" + e, why:() => `Its terms are ${listAnd(T.map(t => XE(t, y)))}. Each one keeps the sign in front of it.${Math.abs(cx) === 1 || Math.abs(cy) === 1 ? ` When no number is written, there is one group: the coefficient is 1 or ${VX(-1)}.` : ""}` }), [rowF(`The coefficient of ${XE(x, y)}`, Fr_(cx, sl(cx, x), { w:"sm" })), rowF(`The coefficient of ${XE(y, y)}`, Fr_(cy, sl(cy, y), { w:"sm" })), rowF("The constant", Fr_(k, sl(k), { w:"sm" }))]);
}
/* Spicy: make one that fits */
function pnMake(level){
  const [x, y] = pick(PRSL), a = rnd(2, 9), k = -rnd(1, 9), one = half(), c = one ? pick([1, -1]) : rnd(2, 6), sol = `${a}${x} ${c < 0 ? "−" : "+"} ${Math.abs(c) === 1 ? "" : Math.abs(c)}${y} − ${-k}`; if(!one && a === c) return null;
  return MBQ({ cat:"pn-parts", key:"make", q:`Write an expression with three terms. The coefficient of ${XE(x, y)} is ${a}, the coefficient of ${XE(y, y)} is ${VX(c)}, and the constant is ${VX(k)}.`, sig:"m" + sol, why:() => `One that fits is ${XE(sol, y)}. The terms can be in any order, but each one keeps its sign.${one ? ` A coefficient of ${VX(c)} is written as just ${XE(c < 0 ? `−${y}` : y, y)}.` : ""}` }, [boxX(x + y)], "@0@", ([A]) => {
    if(!A.M.every(Boolean)) return { nudge:"Write three separate terms, with no brackets." }; const G = l => A.M.filter(m => Object.keys(m.v).join() === l && (!l || m.v[l] === 1)).reduce((s, m) => s + m.p / m.q, 0), o = A.M.find(m => Object.keys(m.v).length > 1 || Object.values(m.v).some(p => p !== 1)); if(o) return `${XE(tmS(o), y)} has more than one letter multiplied. Each letter needs a term of its own.`;
    const L3 = [[x, a], [y, c], ["", k]], bad = L3.find(([l, v]) => !near(G(l), v)); if(bad){ const [l, v] = bad, g = G(l); return l ? near(g, 0) ? `There is no term with ${XE(l, y)} yet.` : `The coefficient of ${XE(l, y)} is ${VX(g)} in yours.` : near(g, 0) ? "There is no constant yet." : `The constant is ${VX(g)} in yours. Its sign counts.`; } const m = longX(A); return A.M.length > 3 || m ? { nudge:`That fits. ${m || "Now write it with only three terms."}` } : true; }, { sol:axText(sol), solX:[sol], two:y });
}

/* ---------- which step comes first? ---------- */
function pnOrder(level){
  const L = pick(["n", "x", "k"]);
  if(level === "sweet"){ const c = rnd(2, 5), b = until(() => rnd(2, 6), z => z !== c), n = until(() => rnd(3, 6), z => z !== c && z !== b), a1 = half(.6), S = a1 ? `Start with ${n}. Add ${b}, then multiply by ${c}.` : `Start with ${n}. Multiply by ${c}, then add ${b}.`, e1 = `${c}(${L} + ${b})`, e2 = `${c}${L} + ${b}`, v1 = c * (n + b), v2 = c * n + b; return FORMQ(hwM(2, { k:"od", c:c === 3 ? 2 : 3, b:c === 3 ? 3 : 2, s:"+", dv:0, L:"n", n:4 }, { cat:"pn-order", key:"order", view:another(VIEW.hw), start:"a1", stop:"wy", help:["a1", "b1"], land:"wb", q:S, sig:"o" + S, why:() => a1 ? `${nbH(`${n} + ${b} = ${n + b}`)}, and ${nbH(`${n + b} × ${c} = ${v1}`)}. The ${b} is multiplied as well, so the brackets keep it with ${XE(L)}: ${XE(e1)}.` : `${nbH(`${n} × ${c} = ${c * n}`)}, and ${nbH(`${c * n} + ${b} = ${v2}`)}. The ${b} is added at the end, once: ${XE(e2)}.` }), [rowF("Where do you end?", Fr_(a1 ? v1 : v2, [[a1 ? v2 : v1, `The ${a1 ? "adding" : "multiplying"} is first.`]], { w:"sm" })), rowPick(`Start with ${XE(L)} instead. It is`, [[XE(a1 ? e1 : e2)], [XE(a1 ? e2 : e1), a1 ? `There the ${b} isn’t multiplied. It was added first, so it is.` : `There the ${b} is multiplied by ${c}. It was added at the end.`]])]); }
  const c = rnd(2, 5), b = until(() => rnd(2, 6), z => z !== c), pl = half(), B = pl ? `add ${b}` : `take away ${b}`, s1 = pl ? `Add ${b} to ${L}, then multiply by ${c}` : `Take ${b} away from ${L}, then multiply by ${c}`, s2 = `Multiply ${L} by ${c}, then ${B}`, g = pl ? "+" : "−", e1 = `${c}(${L} ${g} ${b})`, e2 = `${c}${L} ${g} ${b}`, e3 = `${L} ${g} ${b} × ${c}`, fl = half();
  const R1 = rowPick(SAY(s1), [[XE(e1)], [XE(e2), `There only ${XE(L)} is multiplied. The ${b} ${pl ? "was added" : "came off"} first.`], [XE(e3), `× is done before ${g}, so that multiplies only the ${b}. Use brackets.`]]), R2 = rowPick(SAY(s2), [[XE(e2)], [XE(e1), `There the ${b} is multiplied as well.`], [XE(e3), `That multiplies the ${b}, not ${XE(L)}.`]]);
  return FORMQ(hwM(2, { k:"od", c:c === 2 ? 3 : 2, b:3, s:"−", dv:0, L:"n", n:8 }, { cat:"pn-order", key:"order", view:another(VIEW.hw), start:"a1", stop:"wy", help:["a1", "b1"], land:"wb", q:"The same two steps, in two orders. Choose the expression for each.", sig:"r" + e1 + fl, why:() => `When the ${b} ${pl ? "is added" : "comes off"} first, it is multiplied as well. The brackets say so: ${XE(e1)}. When it ${pl ? "is added" : "comes off"} last, there is only one ${b}: ${XE(e2)}. When ${isX(L, 10)}, they are ${VX(vA(e1, { [L]:10 }))} and ${VX(vA(e2, { [L]:10 }))}.` }), fl ? [R2, R1] : [R1, R2]);
}
function pnOrderT(level){
  const L = pick(LTRQ), dv = half(), c = dv ? pick([2, 3, 4, 5]) : rnd(2, 6), b = until(() => rnd(2, 9), z => z !== c), pl = half(.6), S = pl ? `add ${b} to ${L}` : `take ${b} away from ${L}`, s = `${S}, then ${dv ? `divide by ${c}` : `multiply by ${c}`}`, g = pl ? "+" : "−", e = dv ? `{${L} ${g} ${b}}/{${c}}` : `${c}(${L} ${g} ${b})`, x = dv ? c * 4 + (pl ? -b : b) : 10, N = x > 0 ? x : x + c * 4;
  return TYQ(hwM(2, dv ? { k:"od", c:2, b:4, s:"+", dv:1, L:"n", n:10, l:"med" } : { k:"od", c:3, b:2, s:"+", dv:0, L:"n", n:4 }, { cat:"pn-order", key:"orderT", view:another(VIEW.hw), start:"a1", stop:"wy", help:["a1", "b1"], land:"br", q:`Write this as an expression. ${SAYB(s)}`, sig:"T" + s, why:() => `${XE(`${L} ${g} ${b}`)} comes first, and then <b>all</b> of it is ${dv ? `divided by ${c}, so it all goes on top` : `multiplied by ${c}, so it needs brackets`}: ${XE(e)}. Try ${VX(N)}: ${WKX(e, { [L]:N })}.` }), { sol:e, at:{ [L]:N }, no:dv ? [[`${L}/${c} ${g} ${b}`, `That divides only ${XE(L)}. The ${b} ${pl ? "was added" : "came off"} first, so it is divided too.`], [`${L} ${g} ${b}/${c}`, `That divides only the ${b}. Put all of ${XE(`${L} ${g} ${b}`)} on top.`]] : [[`${c}${L} ${g} ${b}`, `That multiplies only ${XE(L)}. The ${b} ${pl ? "was added" : "came off"} first, so it is multiplied too.`], [`${L} ${g} ${b * c}`, `That multiplies only the ${b}. Use brackets round ${XE(`${L} ${g} ${b}`)}.`]] });
}
/* Spicy: think of a number */
const TRX = [
  (a, b) => ({ o:[`Add ${b}.`, `Multiply by ${a}.`, `Take away ${a * b}.`], e:`${a}(n + ${b}) − ${a * b}`, end:`${a}n`, no:[[`${a}n + ${b} − ${a * b}`, `That multiplies only ${XE("n")}. The ${b} is there before the multiplying.`]], say:`${a} times the number you started with` }),
  (a, b) => ({ o:[`Multiply by ${a}.`, `Add ${a * b}.`, `Divide by ${a}.`, `Take away ${b}.`], e:`{${a}n + ${a * b}}/{${a}} − ${b}`, end:"n", no:[[`${a}n + ${a * b}/${a} − ${b}`, `That divides only the ${a * b}. All of it is divided.`], [`{${a}n + ${a * b} − ${b}}/{${a}}`, `The ${b} comes off after the dividing.`]], say:"the number you started with" }),
  (a, b) => ({ o:[`Add ${a * b}.`, `Divide by ${a}.`, `Take away ${b}.`], e:`{n + ${a * b}}/{${a}} − ${b}`, end:`n/${a}`, no:[[`n + ${a * b}/${a} − ${b}`, `That divides only the ${a * b}. All of it is divided.`]], say:a === 2 ? "half of the number you started with" : a === 3 ? "a third of the number you started with" : a === 4 ? "a quarter of the number you started with" : "a fifth of the number you started with" })
];
function pnTrick(level){
  const k = rnd(0, 2), a = k === 2 ? pick([2, 3, 4, 5]) : rnd(2, 5), b = until(() => rnd(2, 6), z => z !== a), Z = TRX[k](a, b), N = k === 2 ? a * 4 : 5; return TYQ(hwM(2, { k:"tr", i:k === 1 ? 2 : a === 3 && b === 4 ? 0 : 3 }, { cat:"pn-order", key:"trick", view:another(VIEW.hw), after:true, q:`Think of a number, ${XE("n")}. <span class="wds">${Z.o.join(" ")}</span>Write it all as one expression. You don’t have to make it shorter.`, sig:"K" + Z.o.join(), why:() => `Do one step at a time to all of what is there: ${XE(Z.e)}. Start with ${N} and you end on ${VX(vA(Z.e, { n:N }))}. It always ends on ${Z.say}.` }), { sol:Z.e, lt:"n", at:{ n:N }, free:true, no:Z.no, also:A => isE(A, Z.end) && A.T.length === 1 && !A.T[0].F.some(f => f.z.k === "(") ? { nudge:"That is what it is always worth. Now write the steps themselves." } : null });
}
/* Spicy: one sentence, two meanings */
function pnAmb(level){
  const L = pick(["n", "x"]), a = pick([2, 3, 4]), b = until(() => rnd(3, 9), z => z !== a), an = a === 2 ? `double ${L}` : `${a} times ${L}`, U = `${an} plus ${b}`, C = shuffle([sayW("ab", a, b, L)[1], sayW("a(b", a, b, L)[0], pick([`multiply ${L} by ${a}, then add ${b}`, `${a} times the sum of ${L} and ${b}`])]).slice(0, 3), W = { [`${b} more than ${an}`]:`${a}${L} + ${b}`, [`multiply ${L} by ${a}, then add ${b}`]:`${a}${L} + ${b}` };
  return CH(hwM(2, { k:"am", c:a === 2 ? 3 : 2, b:4, dv:0, L:"n", n:5 }, { cat:"pn-order", key:"amb", view:another(VIEW.hw), after:true, q:"One of these can be read in two ways. Which one?", sig:"A" + U, why:() => `${SAY(cap(U))} could be ${XE(`${a}${L} + ${b}`)} or ${XE(`${a}(${L} + ${b})`)}. Nothing says which step comes first. When ${isX(L, 10)}, that is ${VX(10 * a + b)} or ${VX(a * (10 + b))}.` }), [[SAY(upW(U))], ...C.map(s => { const e = W[s] || `${a}(${L} + ${b})`; return [SAY(upW(s)), `That can only mean ${XE(e)}.`]; })], 4);
}

const TIPSTY = { wh:"A letter is a number, not a thing." };
/* ---------- stories. s the story, e what it says, no: wrong ones · br: it needs brackets or a bar ---------- */
const STO = [
  () => { const a = rnd(2, 4), b = until(() => rnd(3, 9), z => z !== a); return { L:"k", t:`A taxi costs $${b} to get in, then $${a} for each kilometre. The trip is <k> kilometres. What does it cost, in dollars?`, e:`${a}k + ${b}`, N:10, no:[[`${b}k + ${a}`, `The $${a} is paid for every kilometre, and the $${b} only once.`], [`${a + b}k`, `Then the $${b} would be paid again for every kilometre.`], [`${a}(k + ${b})`, `That charges for ${b} more kilometres.`]] }; },
  () => { const a = rnd(2, 5), b = until(() => rnd(2, 9), z => z !== a); return { L:"c", t:`Jo has <c> cards. Kim has ${b} fewer than ${a === 2 ? "double" : a + " times"} that many. How many cards does Kim have?`, e:`${a}c − ${b}`, N:10, no:[[`${b} − ${a}c`, `That starts with ${b}. Kim has ${b} fewer, so the ${b} comes off.`], [`${a}(c − ${b})`, `That takes ${b} off before multiplying.`], [`${a}c + ${b}`, "Fewer means that some come off."]] }; },
  () => { const a = pick([8, 12, 15]), b = pick([5, 10, 20]); return { L:"p", t:`Tickets cost $${a} each. A group of <p> people gets $${b} off the total. What does the group pay, in dollars?`, e:`${a}p − ${b}`, N:10, no:[[`${a}(p − ${b})`, `That takes away ${b} people, not $${b}.`], [`${b} − ${a}p`, `That starts with $${b}. The $${b} comes off the total.`], [`${a - b > 0 ? a - b : a + b}p`, `The $${b} comes off once, not for every person.`]] }; },
  () => { const a = rnd(2, 4), b = pick([20, 24, 30]); return { L:"h", t:`A candle is ${b} cm tall. It burns down ${a} cm each hour, for <h> hours. How tall is it then, in centimetres?`, e:`${b} − ${a}h`, N:4, no:[[`${b - a}h`, "Then the candle would grow with every hour."], [`${a}h − ${b}`, `It starts at ${b}, and the rest comes off.`], [`${b} − ${a} + h`, `It burns ${a} cm for every hour, so that is ${XE(a + "h")}.`]] }; },
  () => { const a = rnd(2, 5), b = until(() => rnd(2, 9), z => z !== a); return { L:"n", t:`Ravi swims <n> laps. Mei swims ${b} more than ${a} times that many. How many laps does Mei swim?`, e:`${a}n + ${b}`, N:10, no:[[`${a}(n + ${b})`, `Then the ${b} laps are multiplied as well. They are added once.`], [`${a + b}n`, `The ${b} laps are added once.`], [`n + ${a + b}`, `${a} <b>times</b> that many is ${XE(a + "n")}.`]] }; },
  () => { const a = rnd(3, 5), b = rnd(2, 6); if(a === b) return null; return { L:"w", t:`A rectangle is <w> cm wide. Its length is ${b} cm less than ${a} times its width. How long is it, in centimetres?`, e:`${a}w − ${b}`, N:5, no:[[`${b} − ${a}w`, `That starts with ${b}. The ${b} comes off.`], [`${a}(w − ${b})`, `That makes the width ${b} cm less first.`]] }; },
  () => { const a = pick([3, 4, 5]), b = rnd(2, 6); if(a === b) return null; return { br:1, L:"n", t:`A rope is <n> metres long. ${b} metres are cut off, and the rest is cut into ${a} equal pieces. How long is each piece, in metres?`, e:`{n − ${b}}/{${a}}`, N:4 * a + b, no:[[`n/${a} − ${b}`, `That cuts the rope up first, and then takes ${b} m off a piece.`], [`n − ${b}/${a}`, `That divides only the ${b}. All of what is left is cut up.`]] }; },
  () => { const a = pick([3, 4, 5]), b = rnd(2, 4); if(a === b) return null; return { br:1, L:"n", t:`${a} friends share <n> strawberries equally. Then each one eats ${b}. How many does each friend have left?`, e:`n/${a} − ${b}`, N:5 * a, no:[[`{n − ${b}}/{${a}}`, `That eats only ${b} altogether, before they are shared. Each friend eats ${b}.`], [`${a}/n − ${b}`, `That shares ${a} things among ${XE("n")}.`]] }; },
  () => { const a = rnd(3, 6), b = pick([8, 9, 12]); return { br:1, L:"t", t:`${a} friends go to a show. Each one buys a ticket for <t> dollars and a $${b} lunch. What do they pay altogether, in dollars?`, e:`${a}(t + ${b})`, N:20, no:[[`${a}t + ${b}`, `That pays for only one lunch. Every friend buys one.`], [`t + ${a * b}`, `That pays for only one ticket.`]] }; },
  () => { const a = pick([3, 4, 5]), b = pick([6, 9, 10]); return { br:1, L:"p", t:`${a} friends buy a pizza for <p> dollars and drinks for $${b}. They share the cost equally. What does each one pay, in dollars?`, e:`{p + ${b}}/{${a}}`, N:until(() => rnd(12, 30), z => (z + b) % a === 0), no:[[`p/${a} + ${b}`, `Then everyone pays the whole $${b}. The drinks are shared too.`], [`p + ${b}/${a}`, "Then everyone pays for a whole pizza."]] }; }
];
const stT = Z => Z.t.replace(/<([a-z])>/g, (m, l) => XE(l));
function pnStory(level){
  const Z = until(() => pick(STO.slice(0, 6))()), i = { k:1, c:0, p:6, h:4, n:7, w:0 }[Z.L]; return CH(hwM(1, { k:"sty", i }, { cat:"pn-story", key:"story", view:another(VIEW.hw), start:"num", stop:"sw", help:["num", "did"], land:"pt", tips:TIPSTY, q:`${stT(Z)} Which one fits?`, sig:"S" + Z.t, why:() => `Try ${Z.N} for ${XE(Z.L)}: ${WKX(Z.e, { [Z.L]:Z.N })}. So it is ${XE(Z.e)}.` }), [[XE(Z.e)], ...shuffle(Z.no).slice(0, 2).map(z => [XE(z[0]), z[1]])], 3);
}
function pnStoryT(level){
  const Z = until(() => pick(STO.slice(6))()), i = { n:Z.e[0] === "{" ? 3 : 2, t:4, p:2 }[Z.L]; return TYQ(hwM(1, { k:"sty", i }, { cat:"pn-story", key:"story", view:another(VIEW.hw), after:true, tips:TIPSTY, q:stT(Z), sig:"S" + Z.t, why:() => `Try ${Z.N} for ${XE(Z.L)}: ${WKX(Z.e, { [Z.L]:Z.N })}. So it is ${XE(Z.e)}.` }), { sol:Z.e, lt:Z.L, at:{ [Z.L]:Z.N }, no:Z.no });
}
/* which story fits? */
const FITS = [
  (a, b) => ({ e:`${a}(n + ${b})`, L:"n", N:5, y:`${a} bags, each with <n> apples and ${b} pears. How many pieces of fruit?`, no:[[`${a} bags of <n> apples, and ${b} loose pears. How many pieces of fruit?`, `${a}n + ${b}`], [`<n> bags, each with ${a} apples and ${b} pears. How many pieces of fruit?`, `${a + b}n`]] }),
  (a, b) => ({ e:`${a}n + ${b}`, L:"n", N:5, y:`${a} books at <n> dollars each, and a bag for $${b}. What do they cost, in dollars?`, no:[[`${a} people each buy a book for <n> dollars and a bag for $${b}. What do they pay, in dollars?`, `${a}(n + ${b})`], [`${a} bags at $${b} each, and a book for <n> dollars. What do they cost, in dollars?`, `n + ${a * b}`]] }),
  (a, b) => ({ e:`{n − ${b}}/{${a}}`, L:"n", N:5 * a + b, y:`There are <n> grapes. ${b} are eaten, and ${a} people share the rest equally. How many each?`, no:[[`${a} people share <n> grapes equally. Then each one eats ${b}. How many are left each?`, `n/${a} − ${b}`], [`There are <n> grapes. ${a} are eaten, and ${b} people share the rest equally. How many each?`, `{n − ${a}}/{${b}}`]] }),
  (a, b) => ({ e:`${10 * b} − ${a}n`, L:"n", N:5, y:`You have $${10 * b} and buy ${a} drinks at <n> dollars each. What is left, in dollars?`, no:[[`You have $${10 * b} and spend $${a}. Then you spend <n> dollars more. What is left, in dollars?`, `${10 * b - a} − n`], [`${a} people each have $${10 * b} and spend <n> dollars. What is left altogether, in dollars?`, `${a}(${10 * b} − n)`]] })
];
function pnFit(level){
  const k = rnd(0, 3), a = rnd(2, 5), b = until(() => rnd(3, 6), z => z !== a), Z = FITS[k](a, b), T = s => s.replace(/<([a-z])>/g, (m, l) => XE(l)); return MC(Object.assign(hwM(3, { k:"fs", i:(k + 1) % 4 }, { cat:"pn-story", key:"fit", two:false, view:another(VIEW.hw), after:true, q:`Which story fits ${XE(Z.e)}?`, sig:"F" + Z.e, why:() => `When ${isX(Z.L, Z.N)}, ${XE(Z.e)} is ${VX(vA(Z.e, { [Z.L]:Z.N }))}. The other two say ${XE(Z.no[0][1])} and ${XE(Z.no[1][1])}.` }), optsD([[T(Z.y)], ...Z.no.map(z => [T(z[0]), `That one says ${XE(z[1])}.`])], 3)));
}
/* Spicy: students and teachers */
const RATS = [["students", "teacher", "S", "T", [6, 8, 9, 10], "At a camp, there are"], ["wheels", "truck", "W", "T", [6, 8, 10], "In a yard, there are"], ["pages", "chapter", "P", "C", [9, 12, 15], "In a book, there are"], ["seats", "table", "S", "T", [4, 5, 6], "In a café, there are"], ["legs", "ant", "L", "A", [6], "In a jar, there are"], ["players", "team", "P", "T", [5, 7, 11], "In a competition, there are"]];
function pnStu(level){
  const [bs, s, B, T, K, st] = pick(RATS), k = pick(K), n = pick([2, 3, 5]), num = V => { const t = V.split("="); if(t.length < 2) return { err:"An equation needs an = sign." }; if(t.length > 2) return { err:"Use one = sign." }; const l = rdX(t[0]), r = rdX(t[1]); if(l.err || r.err) return { err:(l.err === "empty" || r.err === "empty") ? "Something is missing on one side of the = sign." : l.err || r.err }; return { l, r, L:[...new Set([...l.L, ...r.L])], d:L => l.v(L) - r.v(L) }; };
  return MBQ(hwM(1, { k:"stt", c:k === 6 ? 5 : 6, l:"spicy" }, { cat:"pn-story", key:"stu", view:another(VIEW.hw), after:true, q:`${st} ${k} ${bs} for each ${s}. Let ${XE(B, T)} be the number of ${bs} and ${XE(T, T)} the number of ${s}s. Write an equation that links ${XE(B, T)} and ${XE(T, T)}.`, sig:"R" + bs + k, why:() => `Try ${n} ${s}s: there are ${nbH(`${n} × ${k} = ${n * k}`)} ${bs}. So it is the number of ${s}s that is multiplied: ${EQX(B, k + T, T)}.` }), [{ al:"Your equation", letters:B + T, rd:num, ask:"Type your equation first.", keys:[B, T, "(", ")", "/", "+", "−", "="], hint:"Type it, or use the keys. Use capital letters or small ones." }], "@0@", ([z]) => {
    if(z.L.length < 2) return { nudge:`Use both letters, ${XE(B, T)} and ${XE(T, T)}.` }; const ok = [1, 2.5, 7].every(t => near(z.d({ [B]:k * t, [T]:t }), 0)), triv = near(z.d({ [B]:k * 2 + 1, [T]:2 }), 0); if(ok && !triv) return true; if(ok) return { nudge:"That is true for any two numbers. Say how they are linked." };
    if([1, 2.5, 7].every(t => near(z.d({ [B]:t, [T]:k * t }), 0))) return `Test it with ${n} ${s}s. Yours would need ${n * k} ${s}s for ${n} ${bs}. There are more ${bs}, not fewer.`; return `Test it with ${n} ${s}s and ${n * k} ${bs}: the two sides come to ${VX(r6(z.l.v({ [B]:n * k, [T]:n })))} and ${VX(r6(z.r.v({ [B]:n * k, [T]:n })))}.`; }, { sol:`${B}=${k}${T}`, solX:[`${B} = ${k}${T}`], two:T });
}

/* ---------- a pattern from an expression ---------- */
function pnPat(level){
  const M = (e, T, o) => hwM(4, { k:"pt", e, L:"n", T, l:level === "medium" ? "med" : level }, Object.assign({ cat:"pn-pat", key:"pat", view:another(VIEW.hw) }, o)), at = (e, n) => vA(e, { n });
  if(level === "sweet"){ const a = rnd(2, 6), b = pick([0, 0, rnd(1, 9)]), ad = b && half(.4), e = ad ? `n + ${b}` : b && b !== a ? `${a}n` : `${a}n`, A = ad ? 1 : a, V = [1, 2, 3].map(n => at(e, n)); return FORMQ(M(a === 3 ? "4n" : "3n", 25, { start:"in", stop:"nx", help:["in"], land:"wy", q:`Put 1, then 2, then 3 in place of ${XE("n")} in ${XE(e)}. What numbers do you get?`, sig:"P" + e, why:() => `${[1, 2, 3].map(n => WKX(e, { n })).join(", ")}. Each time ${XE("n")} goes up by 1, ${ad ? "it goes up by 1 as well" : `there is one more group of ${a}`}.` }), [rowF("First", Fr_(V[0], ad ? [[+`1${b}`, "Add them."]] : [[+`${a}1`, `${XE(e)} is ${XE(`${a} × n`)}, not the digits side by side.`], [a + 1, "Multiply, don’t add."]], { w:"sm" })), rowF("Second", Fr_(V[1], ad ? [[2 * b, `${XE("n")} is added to ${b}, not multiplied.`]] : [[+`${a}2`, `${XE(e)} is ${XE(`${a} × n`)}, not the digits side by side.`], [a + 2, "Multiply, don’t add."]], { w:"sm" })), rowF("Third", Fr_(V[2], [[V[1] + 1 === V[2] ? null : V[1] + 1, "Put 3 in, and work it out."]], { w:"sm" })), rowF("Each time it goes up by", Fr_(A, [[ad ? b : 1, ad ? `The ${b} never changes. Look at the numbers.` : `${XE("n")} goes up by 1. How much does ${XE(e)} go up by?`]], { w:"sm" }))]); }
  if(level === "mild"){ const a = rnd(2, 6), b = until(() => rnd(1, 9), z => z !== a), e = `${a}n + ${b}`; return FORMQ(M(a === 3 ? "4n + 1" : "3n + 2", 50, { start:"in", stop:"wy", help:["in", "nx", "up"], land:"tn", q:`Put 1, 2, 3, … in place of ${XE("n")} in ${XE(e)}.`, sig:"P" + e, why:() => `The first number is ${WKX(e, { n:1 })}. One more ${XE("n")} is one more group of ${a}, so it goes up by ${a}. The 10th number is ${WKX(e, { n:10 })}.` }), [rowF("The first number is", Fr_(a + b, [[b, `${XE("n")} is 1 there, not 0.`], [+`${a}1` + b, `${XE(a + "n")} is ${XE(`${a} × n`)}, not the digits side by side.`]], { w:"sm" })), rowF("Each time it goes up by", Fr_(a, [[b, `The ${b} is added once each time, so it doesn’t change the step.`], [a + b, "That is the first number."], [1, `${XE("n")} goes up by 1. How much does the whole thing go up by?`]], { w:"sm" })), rowF("The 10th number is", Fr_(10 * a + b, [[10 * (a + b), `That is 10 times the first number. Put 10 in place of ${XE("n")}.`], [a + b + 10 * a, `From the 1st to the 10th there are 9 steps, not 10.`], [10 * a, `Now add the ${b}.`]], { w:"sm" }))]); }
  if(level === "medium"){ const dn = half(.45), a = rnd(3, 7), b = dn ? pick([50, 60, 100]) : rnd(1, a - 1), e = dn ? `${b} − ${a}n` : `${a}n − ${b}`, N = dn ? pick([5, 8, 10]) : pick([20, 25, 30]); if(dn && b - a * N <= 0) return null; return FORMQ(M(dn ? "30 − 2n" : "4n − 1", dn ? 0 : 50, { start:"in", stop:"wy", help:["in", "nx", "up"], land:"tn", q:`Put 1, 2, 3, … in place of ${XE("n")} in ${XE(e)}.`, sig:"P" + e + N, why:() => `One more ${XE("n")} is one more group of ${a}, and ${dn ? `all of ${XE(a + "n")} is taken away, so the numbers go down by ${a}` : `the ${b} never changes, so the numbers go up by ${a}`}. The ${N}th number is ${WKX(e, { n:N })}.` }), [rowPick("Each time the numbers go", shuffle([[`${dn ? "down" : "up"} by ${a}`]]).concat([[`${dn ? "up" : "down"} by ${dn ? a : b}`, dn ? `${XE(a + "n")} is taken away, so more ${XE("n")} leaves less.` : `The ${b} is the same every time. ${XE(a + "n")} grows.`], [`${dn ? "down" : "up"} by ${dn ? b : a - b}`, dn ? `The ${b} is where it starts. It doesn’t change.` : "That is the first number."]])), rowF(`The ${N}th number is`, Fr_(vA(e, { n:N }), [[dn ? a * N : a * N + b, dn ? `Take that from ${b}.` : `The ${b} is taken away.`], [dn ? (b - a) * N : (a - b) * N, `Multiply first: ${XE(a + "n")} is ${a * N}.`]], { w:"sm" }))]); }
  /* three expressions that agree for one number only */
  const m = rnd(2, 5), E = [`${m}n`, `n + ${m * (m - 1)}`, "n^2"], t = m === 5 ? 8 : pick([6, 8, 10]), V = E.map(e => at(e, t)); if(t === m) return null; return FORMQ(hwM(4, { k:"cp", i:m === 2 ? 1 : 0 }, { cat:"pn-pat", key:"pat", view:another(VIEW.hw), after:true, q:`Look at ${XE(E[0])}, ${XE(E[1])} and ${XE(E[2])}.`, sig:"C" + m + t, why:() => `When ${isX("n", m)} they are all ${m * m}. When ${isX("n", t)} they are ${listAnd(V.map(v => vs(v)))}. ${XE("n^2")} is ${XE("n")} groups of ${XE("n")}, so every step adds more than the last one. The other two go up by the same amount every time.` }), [rowF(`They are all the same number when ${XE("n")} is`, Fr_(m, [[0, `${XE(E[1])} isn’t 0 then.`], [m * m, `That is what they are worth. What is ${XE("n")}?`]], { w:"sm" })), rowPick(`When ${isX("n", t)}, the largest is`, [[XE("n^2")], [XE(E[0]), `Work out all three.`], [XE(E[1]), "Work out all three."]]), rowPick("The one that doesn’t go up by the same amount each time is", [[XE("n^2")], [XE(E[0]), `That goes up by ${m} every time.`], [XE(E[1]), "That goes up by 1 every time."]])]);
}
/* is it one of the numbers? */
function pnIn(level){
  const sp = level === "spicy", a = rnd(3, sp ? 9 : 6), mi = half(.45), b = until(() => rnd(1, 9), z => z % a), e = mi ? `${a}n − ${b}` : `${a}n + ${b}`, s = mi ? -b : b, at = n => a * n + s, ns = shuffle([rnd(6, 10), rnd(11, 16), rnd(17, 24)]).slice(0, 2), G = ns.map(n => ({ h:vs(at(n)), ok:true })), used = new Set(ns.map(at)), bad = []; for(let i = 0; i < 60 && bad.length < (sp ? 3 : 2); i++){ const v = pick([a * rnd(6, 24), at(rnd(6, 24)) + pick([-2, -1, 1, 2])]); if(v > 0 && !used.has(v) && (v - s) % a){ used.add(v); bad.push({ h:vs(v), ok:false, why:`${XE(e)} is ${v} only when ${XE(a + "n")} is ${v - s}, and ${v - s} isn’t in the ${a} times table.` }); } }
  const C = shuffle(G.concat(bad)); return BDQ(hwM(4, { k:"pt", e:a === 3 ? "4n + 1" : "3n + 2", L:"n", T:50, l:"mild" }, { cat:"pn-in", key:"in", view:another(VIEW.hw), start:"in", stop:"tn", help:["in", "nx", "up", "wy"], land:"bl", after:sp, q:`Put 1, 2, 3, … in place of ${XE("n")} in ${XE(e)}, and never stop. Choose every number that will come up.`, sig:"I" + e + C.map(z => z.h).join(), why:() => `${mi ? "Add" : "Take away"} the ${b}, and see whether what is left is in the ${a} times table. ${ns.map(n => `${at(n)} comes up when ${isX("n", n)}`).join(", and ")}.` }), { mode:"many", L:C });
}

/* ---------- which one isn’t the same? ---------- */
const ODX = [
  L => { const d = pick([2, 4, 5]), g = { 2:"½", 4:"¼", 5:"⅕" }[d]; return { G:[`${L}/${d}`, `${L} ÷ ${d}`, `${g}${L}`], X:`${d}/${L}`, t:d, w:`${XE(`${d}/${L}`)} is ${XE(`${d} ÷ ${L}`)}. The others are all ${XE(L)} shared into ${d} equal parts` }; },
  L => { const c = rnd(2, 5); return { G:[`${c}${L}^2`, `${c} × ${L} × ${L}`, `${L}^2 × ${c}`], X:`(${c}${L})^2`, t:1, w:`${XE(`(${c}${L})^2`)} is ${XE(`${c}${L} × ${c}${L}`)}, so the ${c} is in there twice. In the others it is there once` }; },
  L => { const b = pick([4, 6, 8]); return { G:[`{${L} + ${b}}/{2}`, `(${L} + ${b}) ÷ 2`, `½(${L} + ${b})`], X:`${L} + ${b}/2`, t:0, w:`In ${XE(`${L} + ${b}/2`)} only the ${b} is halved. In the others all of ${XE(`${L} + ${b}`)} is` }; },
  L => { const c = pick([3, 4]); return { G:[c + L, `${L} × ${c}`, Array(c).fill(L).join(" + ")], X:`${L}^${c}`, t:0, w:`${XE(`${L}^${c}`)} is ${XE(Array(c).fill(L).join(" × "))}. The others are all ${c} groups of ${XE(L)}` }; }
];
function pnOdd(level){
  const L = pick(["n", "x", "k"]), Z = pick(ODX)(L), v = 10, h = vA(Z.X, { [L]:v }), g = vA(Z.G[0], { [L]:v }), i = Z.X[0] === "(" ? 0 : Z.X.includes("^") ? 1 : Z.X.includes("+") ? 0 : 1; return CH(wnM(3, { k:"odd", i:i }, { cat:"pn-short", key:"odd", view:another(VIEW.wn), after:true, q:"Three of these are always the same number. Which one isn’t?", sig:"O" + Z.X, why:() => `${Z.w}. When ${isX(L, v)}, it is ${VX(h)} and the others are ${VX(g)}.${Z.t ? ` They do all agree when ${isX(L, Z.t)}, so one test isn’t always enough.` : ""}` }), [[XE(Z.X)], ...Z.G.map(e => [XE(e), `When ${isX(L, v)}, that is ${VX(g)}. So are two of the others.`])], 4);
}

/* ---------- somebody says something that isn’t right ---------- */
const PM = {
  thing(){ const w = pick(Object.keys(THGX)), [ws, L] = THGX[w], n = rnd(2, 5); return { pre:`${anW(w)} costs ${XE(L)} dollars.`, q:`${XE(n + L)} means ${n} ${ws}.`, L:[[`${XE(L)} is the price, so ${XE(n + L)} is what ${n} of them cost`], [`It means ${n + 1} ${ws}`, `${XE(L)} is a number of dollars, not a thing to count.`], [`${XE(n + L)} means ${n} + ${XE(L)}`, "Side by side means multiply."]], w:`When ${anL(w)} costs $4, ${XE(n + L)} is ${4 * n}: a number of dollars. It isn’t ${n} ${ws}.` }; },
  dig(){ const L = pick(["n", "x", "k"]), c = rnd(2, 6), v = until(() => rnd(3, 9), z => z !== c); return { q:`${cap(isX(L, v))}, so ${XE(c + L)} is ${c}${v}.`, L:[[`${XE(c + L)} means ${c} × ${XE(L)}, so it is ${c * v}`], [`${XE(c + L)} means ${c} + ${XE(L)}, so it is ${c + v}`, "Side by side means multiply, not add."], [`You can’t put a number in for ${XE(L)}`, "You can. That is what a letter is for."]], w:`${XE(c + L)} is ${c} groups of ${v}, and ${nbH(`${c} × ${v} = ${c * v}`)}.` }; },
  coef(){ const L = pick(["n", "x", "y"]), b = rnd(2, 9); return { q:`In ${XE(`${L} + ${b}`)} there is no number in front of ${XE(L)}, so its coefficient is 0.`, L:[[`${XE(L)} is one group of ${XE(L)}, so its coefficient is 1`], [`The coefficient is ${b}`, `${b} is the constant. It has no letter.`], [`It hasn’t got a coefficient`, "Every letter term has one. This one isn’t written."]], w:`0 groups of ${XE(L)} would be nothing at all. There is one, and we don’t write the 1.` }; },
  sq(){ const L = pick(["n", "x", "k"]); return { q:`${EQX(`${L} × ${L}`, `2${L}`)}, because there are two ${XE(L)}’s.`, L:[[`They are multiplied, so it is ${XE(`${L}^2`)}`], [`It should be ${XE(L + "2")}`, `A number after a letter isn’t how it is written, and it would mean ${XE(`2${L}`)}.`], [`It should be ${XE(`${L} + 2`)}`, "Nothing is added here."]], w:`Try 5: ${nbH("5 × 5 = 25")}, but ${nbH("2 × 5 = 10")}. Two ${XE(L)}’s <b>added</b> are ${XE(`2${L}`)}.` }; },
  diff(){ const T = pick([10, 12, 20]), [a, b] = pick(PRSL); return { q:`${EQX(`${a} + ${b}`, String(T), b)}. ${XE(a, b)} can’t be ${T / 2}, because ${XE(b, b)} would be ${T / 2} too.`, L:[["Two different letters can be the same number"], [`${XE(a, b)} has to be 1, because it comes first`, "A letter’s place in the alphabet has nothing to do with it."], [`${XE(a, b)} and ${XE(b, b)} always have to be the same`, `They can be, but they don’t have to be: ${T - 1} and 1 works too.`]], w:`Two letters are two numbers that <b>may</b> be different. ${T / 2} and ${T / 2} make ${T}, so it is true.` }; },
  same(){ const T = pick([10, 12, 16]), L = pick(["n", "t"]); return { q:`${EQX(`${L} + ${L}`, String(T))}, so one ${XE(L)} can be 3 and the other ${T - 3}.`, L:[["The same letter is the same number each time"], [`${XE(L)} can’t be 3, because it is odd`, "Any number can go in for a letter. It has to be the same one both times."], [`There are three ${XE(L)}’s`, "There are two."]], w:`Both of them have to be ${T / 2}. For two different numbers, use two letters, such as ${EQX("a + b", String(T), "b")}.` }; },
  less(){ const L = pick(["n", "x"]), c = rnd(3, 9); return { q:`${SAY(`${c} less than ${L}`)} is ${XE(`${c} − ${L}`)}.`, L:[[`The ${c} is what comes off, so it is ${XE(`${L} − ${c}`)}`], [`It should be ${XE(`${L} + ${c}`)}`, "Less than means that some comes off."], [`It should be ${XE(c + L)}`, "Nothing is multiplied here."]], w:`Try 20: ${c} less than 20 is ${20 - c}. That is ${nbH(`20 − ${c}`)}, so with a letter it is ${XE(`${L} − ${c}`)}.` }; },
  put(){ const L = pick(["h", "n", "x"]), v = rnd(2, 9); return { q:`${EQX(`10 + ${L}`, `10${L}`)}, because you put them together.`, L:[[`${XE(`10${L}`)} means 10 × ${XE(L)}, not 10 + ${XE(L)}`], [`It should be ${XE(`11${L}`)}`, `10 isn’t a number of ${XE(L)}, so they can’t be joined.`], [`It should be ${XE(L + "10")}`, "The number is written first, and it would still mean multiply."]], w:`Try ${v}: ${nbH(`10 + ${v} = ${10 + v}`)}, but ${nbH(`10 × ${v} = ${10 * v}`)}. There is no shorter way to write ${XE(`10 + ${L}`)}.` }; },
  brk(){ const L = pick(["n", "x"]), c = rnd(2, 5), b = until(() => rnd(2, 9), z => z !== c); return { q:`${SAY(`Add ${b} to ${L}, then multiply by ${c}`)} is ${XE(`${L} + ${b} × ${c}`)}.`, L:[[`× is done first, so that multiplies only the ${b}. It needs brackets`], ["It is right, because you read from left to right", "× is done before +, wherever it is."], [`It should be ${XE(`${c}${L} + ${b}`)}`, `That multiplies only ${XE(L)}.`]], w:`Try 10: ${nbH(`10 + ${b} = ${10 + b}`)}, and ${nbH(`${10 + b} × ${c} = ${c * (10 + b)}`)}. With brackets, ${XE(`${c}(${L} + ${b})`)} gives ${c * (10 + b)} as well.` }; },
  neg(){ const [x, y] = pick(PRSL), a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); return { q:`In ${XE(`${a}${x} − ${b} + ${c}${y}`, y)} the constant is ${b}.`, L:[[`The minus sign belongs to it, so the constant is ${VX(-b)}`], [`The constant is ${a}`, `${a} goes with ${XE(x, y)}.`], ["There are three constants", "Only one term has no letter."]], w:`Each term keeps the sign in front of it. The terms are ${listAnd([XE(a + x, y), XE(`−${b}`), XE(c + y, y)])}.` }; },
  step(){ const a = rnd(3, 6), b = until(() => rnd(2, 9), z => z !== a); return { q:`Put 1, 2, 3, … into ${XE(`${a}n + ${b}`)}. The first number is ${a + b}, so it goes up by ${a + b} each time.`, L:[[`One more ${XE("n")} is one more group of ${a}, so it goes up by ${a}`], [`It goes up by ${b}, because of the + ${b}`, `The ${b} is there every time, so it doesn’t change anything.`], ["It goes up by 1, because the numbers do", `${XE("n")} goes up by 1. ${XE(a + "n")} goes up by ${a}.`]], w:`The numbers are ${a + b}, ${2 * a + b}, ${3 * a + b}, … They go up by ${a}.` }; },
  bar(){ const L = pick(["n", "x"]), b = pick([4, 6, 8]); return { q:`${EQX(`{${L} + ${b}}/{2}`, `${L} + ${b / 2}`)}, because half of ${b} is ${b / 2}.`, L:[[`All of the top is halved, so ${XE(L)} has to be halved too`], [`It should be ${XE(`${b + 1}${L}/2`)}`, `${b} isn’t a number of ${XE(L)}.`], ["You can’t halve a letter", `You can: half of ${XE(L)} is ${XE(L + "/2")}.`]], w:`Try 10: ${WKX(`{${L} + ${b}}/{2}`, { [L]:10 })}, but ${WKX(`${L} + ${b / 2}`, { [L]:10 })}.` }; },
  tested(){ const L = "n"; return { q:`When ${isX(L, 2)}, ${XE("2n")} and ${XE("n^2")} are both 4. So they are the same expression.`, L:[["One number that works isn’t enough. Try another one"], [`${XE("n^2")} is 2 when ${isX(L, 2)}`, `${nbH("2 × 2 = 4")}, so it is 4.`], [`${XE("2n")} is 22 when ${isX(L, 2)}`, "Side by side means multiply: 2 × 2."]], w:`Try 5: ${XE("2n")} is 10, and ${XE("n^2")} is 25. One number that doesn’t work shows that they aren’t always the same.` }; }
};
const pnMis = misQ("pn-mis", PM, { sweet:["thing", "dig", "coef", "same", "put"], mild:["sq", "less", "diff", "neg", "put", "step"], medium:["brk", "bar", "tested", "neg", "step", "sq"], spicy:["brk", "bar", "tested"] });
/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, with numbers beside it.
   Mild: test it with a number. Medium: say why first, and write it.
   Spicy: make one, or explain one.
   ===================================================================== */
const PLANS_Q = {
  pn:typeof pnStand === "undefined" ? null : {
    sweet:[pnStand, pnShort, pnVal, pnMany, pnWords, pnBack, pnParts, pnOrder, pnPat, pnMis],
    mild:[pnStand, pnShort, pnMany, pnWords, pnBack, pnParts, pnOrder, pnStory, pnPat, pnMis],
    medium:[pnStandT, pnShortT, oneOf(pnFull, pnVal), pnMany, pnWordsT, oneOf(pnBack, pnIn), pnOrderT, pnParts, pnPat, pnMis],
    spicy:[pnStu, pnAmb, pnStoryT, pnFit, pnTrick, pnOdd, pnMk, pnMake, oneOf(pnPat, pnIn), pnAsn] },
  md:typeof mdSwap === "undefined" ? null : {
    sweet:[mdSwap, mdTurn, mdEasy, mdTimes, mdMul, mdShare, mdFit, mdGroups, mdFirst, mdMis],
    mild:[mdSame, mdGroupQ, mdEasy, mdMany, mdMul, mdSq, mdSF, mdMixN, mdCards, mdMis],
    medium:[mdMove, mdMulT, mdSq, mdThree, mdSF, mdFrac, mdMixT, mdTest, oneOf(mdSign, mdCards), mdMis],
    spicy:[mdSame, mdMissT, mdMissD, mdThree, mdFrac, mdMixS, mdNj, mdMake, mdLine, mdAsn] },
  br:typeof brNum === "undefined" ? null : {
    sweet:[brNum, brGrp, brRows, brExp, brDif, brWhat, brLike, brCol, brQuick, brMis],
    mild:[brTest, brExp, brDif, brMany, brMissN, brJoin, brLike, brColN, brQuick, brMis],
    medium:[brExpT, brLet, brLet2, brThree, brFirstT, brColT, brMissT, brJoin, brMany, brMis],
    spicy:[brTwo, brNeg, oneOf(brStory, brExpT), brQk, brAt, brMake, brColT, brLine, brAsn, brMis] },
  fz:typeof fzMade === "undefined" ? null : {
    sweet:[fzMade, fzIs, fzPair, fzHcf, fzRows, fzWr, fzShare, fzNum, fzCheck, fzMis],
    mild:[fzAll, fzIs, fzMost, fzCh, fzLeft, fzBoth, fzTi, fzFin, fzOne, fzMis],
    medium:[fzT, fzSq, fzAb, fzHcfT, fzOneT, fzWhy, fzPairT, fzFin, fzMissT, fzMis],
    spicy:[fz3, fzColl, fzLcm, fzMake, fzSide, fzCalc, oneOf(fzOneT, fzSq), fzLine, fzAsn, fzMis] },
  mx:typeof mxLike === "undefined" ? null : { sweet:[mxLike, mxSub], mild:[mxLike, mxSub], medium:[mxLike, mxSub], spicy:[mxLike, mxSub] }
};
/* the mixed quiz: two from each of the four, one on like terms and one on putting numbers in (Jeff, 29 Dec) */
const MIXPAT = { sweet:["pn", "md", "mx", "br", "fz", "pn", "mx", "md", "br", "fz"], mild:["md", "pn", "br", "mx", "fz", "md", "pn", "mx", "br", "fz"], medium:["pn", "mx", "md", "br", "fz", "md", "mx", "pn", "br", "fz"], spicy:["md", "pn", "mx", "br", "fz", "pn", "br", "mx", "md", "fz"] };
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
  const tryMake = f => { let last = null; for(let t = 0; t < 14; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 10 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__ATQ_DEBUG__) console.error(e); } } return last; };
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
function joinTip(a, b){ const t = plainT(a).trim(); const u = plainT(b).trim(); return !t ? b : !u ? a : /\d\.$/.test(t) && /^[−(]?\d/.test(u) ? `${String(a).trim().replace(/\.(<\/\w+>)*$/, '$1;')} ${b}` : /[.?!…]$/.test(t) ? `${a} ${b}` : /^\d+\.\s/.test(u) ? `${a}, which is ${b}` : /^\d/.test(u) ? `${a}, then ${b}` : `${a}. ${b}`; }
/* the line under a model step: the reason, with the right choice in front of it when the reason carries on from that choice */
function sayOk(a, tip){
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
  return [s.t, gapN(tip.replace(/ ?(Click|Drag|Slide) [^.?!]*[.?!]/g, ""))];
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
if(window.__ATQ_DEBUG__) window.__ATQ_WORDS__ = () => E ? E.ST.map((s, i) => i ? plainT(stepHTML(i, limitStep(), true)) : "").filter(Boolean) : [];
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
  "pn-stand":"What a letter stands for", "pn-any":"One number, some or any number", "pn-short":"Writing it the short way", "pn-val":"Putting a number in for a letter", "pn-parts":"Terms, coefficients and constants", "pn-words":"Words as an expression", "pn-back":"Saying an expression in words", "pn-order":"Which step comes first", "pn-story":"Stories as expressions", "pn-pat":"A pattern from an expression", "pn-in":"Is it in the pattern?", "pn-mis":"Letters and words: explaining what went wrong",
  "md-swap":"What can be swapped", "md-group":"Grouping numbers in a different way", "md-mul":"Multiplying terms", "md-sq":"3a × 2a beside 3a + 2a", "md-div":"Dividing terms", "md-frac":"Simple algebraic fractions", "md-mix":"Mixed operations", "md-test":"Testing with a number", "md-sign":"Which sign goes in?", "md-miss":"What is missing?", "md-asn":"Swapping and grouping: always, sometimes or never", "md-mis":"Multiplying and dividing terms: explaining what went wrong",
  "br-num":"Groups of a number in two parts", "br-grp":"What brackets mean", "br-exp":"Expanding brackets", "br-let":"A letter in front of the brackets", "br-col":"Expanding, then collecting", "br-like":"Like terms", "br-test":"Testing with a number", "br-miss":"Brackets: what is missing?", "br-neg":"A minus sign in front of the brackets", "br-same":"Using whichever form is quicker", "br-asn":"Brackets: always, sometimes or never", "br-mis":"Brackets: explaining what went wrong",
  "fz-fac":"Factors of a term", "fz-hcf":"The highest common factor", "fz-rows":"Taking out a number", "fz-let":"Taking out a letter", "fz-chk":"Is it right? Is it finished?", "fz-asn":"Factors: always, sometimes or never", "fz-mis":"Factorising: explaining what went wrong",
  "mx-like":"Collecting like terms", "mx-sub":"Putting numbers in for letters"
};
const SUB = {
  pn:"Ten questions about letters. A letter stands for a number, so when you aren’t sure, put a number in and see.",
  md:"Ten questions about multiplying and dividing with letters. A letter stands for a number, so whatever is true for every number is true for the letter.",
  br:"Ten questions about brackets. 3(x + 4) is 3 groups of x + 4, so everything in the brackets is there 3 times.",
  fz:"Ten questions about factorising. Find what goes into every term, and write it once, in front. Then expand it to check.",
  mix:"Ten questions from the whole topic. When you aren’t sure, put a number in and see."
};
const DESC = {
  pn:{ sweet:"One step at a time, with bars and numbers beside you.", mild:"Two steps, two letters, and words that go the other way round.", medium:"Type the expression yourself. Brackets, powers and the fraction bar.", spicy:"Stories, sentences with two meanings, make one that fits, and always, sometimes or never." },
  md:{ sweet:"Whole numbers first, then one letter. The model sits beside you.", mild:"Two letters, × beside +, and grouping that matters.", medium:"Type each answer. Squares, simple fractions, and × or ÷ before + and −.", spicy:"What is missing, terms that won’t join, find the wrong line, and always, sometimes or never." },
  br:{ sweet:"Numbers first, then one letter. Rows of bars beside you.", mild:"Test it with a number, find what is missing, and collect like terms.", medium:"Type each answer. A letter in front, three terms, and which part comes first.", spicy:"Two pairs of brackets, a minus sign in front, make one, and always, sometimes or never." },
  fz:{ sweet:"What is it made of? Equal groups, with tiles and rows beside you.", mild:"The highest number that goes into both. Is it right, and is it finished?", medium:"Type each answer. A letter in every term, and the 1 that is left.", spicy:"Three terms, collect first, make two terms that fit, and always, sometimes or never." },
  mix:{ sweet:"One step at a time, from every part of the topic.", mild:"Two steps, two letters, and a number to test with.", medium:"Type each answer.", spicy:"Make one, find the slip, and explain it." }
};
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg", "√":"sqrt", "π":"pi", "²":"sq", "^":"pow" };
const keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([\d)])-/g, "$1 − ").replace(/\+/g, " + ").replace(/\^/g, " xʸ ").replace(/=/g, " =");
const CALC_KEY = "mmt.algebraQuiz.calc";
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
window.__ATQ__ = { tidyS, readX, readQ, wkRead, solveFor:e => true ? null : ({ v:vOf(e), best:bestW(e), min:pathK(e).length, q:"Solve " + EQ(e) + ".", why:() => chkS(e, vOf(e)), whyW:() => SOLVE(e) + chkS(e, vOf(e)), slip:(b, z) => slipOf(b.l + " = " + b.r, z) }), MMT_MATHBOX, scPcs:() => typeof scPcs === "undefined" ? null : scPcs, dimS:() => [SCW, SCH], Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, hasHelp, modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, pickOpt, gated, wordsOf, planeGeo, lastStepM,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
