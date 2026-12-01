/* =====================================================================
   SUBSTITUTION IN ALGEBRA — STUDENT QUIZ (rebuilt 2026-12-01, shared quiz frame)
   English, Farsi and Arabic. The teaching tool's model: a rule is a tree, and the
   FUNCTION MACHINE and the WRITTEN WORKING are both drawn from it, so they agree.
   Show me: the machine with its letters → the numbers go in → each round of the
   machine puts its value on the wire, while the working writes the same line.
   What comes out is "?" until the question is settled.
     Sweet   one operation, values 1 to 12; read a machine.
     Mild    two operations (order matters); a table of outputs; a mistake.
     Medium  two letters, the letter twice, squares; run a machine backwards.
     Spicy   negative values, no machine.   Extra Hot  three letters, negatives.
   Rules, values and mistakes are the worksheet generator's.
   ===================================================================== */
(() => {
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const MINUS = "−", X = "×", DV = "÷";
const fmt = v => { const r = Math.round(v * 10000) / 10000; return (r < 0 ? MINUS : "") + String(Math.abs(r)); };
const eq = s => `<span class="eq">${s}</span>`;

/* ---------------------------------------------------------- the rule as a tree (the teaching tool's) */
function tokenize(s){
  s = s.replace(/−|–/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/³/g, "^3").replace(/\s+/g, "");
  const out = []; let i = 0;
  while(i < s.length){
    const c = s[i];
    if(/[0-9.]/.test(c)){ let j = i; while(j < s.length && /[0-9.]/.test(s[j])) j++; out.push({ k:"n", v:parseFloat(s.slice(i, j)) }); i = j; continue; }
    if(/[a-zA-Z]/.test(c)){ out.push({ k:"v", v:c }); i++; continue; }
    if("+-*/^()".includes(c)){ out.push({ k:c }); i++; continue; }
    throw "bad character " + c;
  }
  const t2 = [];
  out.forEach(t => { const p = t2[t2.length - 1]; if(p && (p.k === "n" || p.k === "v" || p.k === ")") && (t.k === "v" || t.k === "(" || (t.k === "n" && p.k !== "n"))) t2.push({ k:"*", imp:true }); t2.push(t); });
  return t2;
}
function parse(s){
  const T = tokenize(s); let i = 0;
  const peek = () => T[i], eat = k => { if(!T[i] || T[i].k !== k) throw "syntax"; return T[i++]; };
  function expr(){ let a = term(); while(peek() && (peek().k === "+" || peek().k === "-")){ const op = T[i++].k; a = { t:"bin", op, a, b:term() }; } return a; }
  function term(){ let a = unary(); while(peek() && (peek().k === "*" || peek().k === "/")){ const tk = T[i++]; a = { t:"bin", op:tk.k, a, b:unary(), imp:!!tk.imp }; } return a; }
  function unary(){ if(peek() && peek().k === "-"){ i++; const a = unary(); return a.t === "num" ? { t:"num", v:-a.v } : { t:"neg", a }; } if(peek() && peek().k === "+"){ i++; return unary(); } return power(); }
  function power(){ const b = atom(); if(peek() && peek().k === "^"){ i++; return { t:"bin", op:"^", a:b, b:unary() }; } return b; }
  function atom(){ const t = peek(); if(!t) throw "end"; if(t.k === "n"){ i++; return { t:"num", v:t.v }; } if(t.k === "v"){ i++; return { t:"var", n:t.v }; } if(t.k === "("){ i++; const e = expr(); eat(")"); return e; } throw "syntax"; }
  const r = expr(); if(i < T.length) throw "syntax"; return r;
}
function prep(root){
  const all = [];
  (function walk(n, par){ n.par = par; if(n.a) walk(n.a, n); if(n.b) walk(n.b, n); n.id = all.length; all.push(n); n.cst = n.t === "num" || (n.t !== "var" && (!n.a || n.a.cst) && (!n.b || n.b.cst)); })(root, null);
  return all;
}
const letters = root => { const s = []; (function w(n){ if(n.t === "var" && !s.includes(n.n)) s.push(n.n); if(n.a) w(n.a); if(n.b) w(n.b); })(root); return s.sort(); };
function evalN(n, env){
  switch(n.t){ case "num": return n.v; case "var": return env[n.n]; case "neg": return -evalN(n.a, env);
    default: { const a = evalN(n.a, env), b = evalN(n.b, env); return n.op === "+" ? a + b : n.op === "-" ? a - b : n.op === "*" ? a * b : n.op === "/" ? a / b : Math.pow(a, b); } }
}
function rounds(Rl){
  const done = new Set(), out = [], ops = Rl.all.filter(n => n.t !== "var" && n.t !== "num");
  let g = 0;
  while(done.size < ops.length && g++ < 40){
    const ready = ops.filter(n => !done.has(n.id) && [n.a, n.b].every(c => !c || c.t === "var" || c.t === "num" || done.has(c.id)));
    out.push(ready); ready.forEach(n => done.add(n.id));
  }
  return out;
}
function mkRule(src, env){ const root = parse(src), all = prep(root); const r = { src, root, all, env }; r.rounds = rounds(r); return r; }
function rnode(n, o, first){
  const done = o.done && o.done.has(n.id);
  if(done || n.t === "num" || (n.t === "var" && o.sub)){
    const v = done ? o.vals[n.id] : n.t === "num" ? n.v : o.env[n.n];
    const isVal = n.t === "var" && !done;
    const needB = (isVal && v < 0) || (v < 0 && !first);
    let h = fmt(v);
    if(needB) h = "(" + h + ")";
    if(isVal) h = `<span class="val">${h}</span>`;
    return { h, p:needB || !(v < 0) ? 5 : 1.5, neg:v < 0 && !needB, letter:false, num:true };
  }
  if(n.t === "var") return { h:`<i class="mv">${n.n}</i>`, p:5, letter:true };
  if(n.t === "neg"){ const a = rnode(n.a, o, false); return { h:MINUS + (a.p < 3 || a.neg ? "(" + a.h + ")" : a.h), p:3 }; }
  const op = n.op;
  if(op === "^"){ const a = rnode(n.a, o, first), b = rnode(n.b, o, false); const base = a.p < 5 || a.neg ? "(" + a.h + ")" : a.h; return { h:base + "<sup>" + b.h.replace(/<[^>]+>/g, "") + "</sup>", p:4, letter:a.letter }; }
  if(op === "/"){ const a = rnode(n.a, o, true), b = rnode(n.b, o, true); return { h:`<span class="fr"><span>${a.h}</span><span>${b.h}</span></span>`, p:4.5 }; }
  const a = rnode(n.a, o, first), b = rnode(n.b, o, false);
  if(op === "+" || op === "-"){ const bh = (op === "-" && b.p <= 1) || b.p < 1 ? "(" + b.h + ")" : b.h; return { h:`${a.h} ${op === "+" ? "+" : MINUS} ${bh}`, p:1 }; }
  const ah = a.p < 2 ? "(" + a.h + ")" : a.h;
  const bNeedsB = b.p < 2 || b.neg, bh = bNeedsB ? "(" + b.h + ")" : b.h;
  const startsNum = !bNeedsB && hasSubVal(n.b, o);
  if(n.imp && (b.letter || bNeedsB) && !startsNum) return { h:ah + bh, p:2, letter:a.letter };
  return { h:`${ah} <span class="${n.imp ? "hid" : "op"}">${X}</span> ${bh}`, p:2 };
}
function hasSubVal(n, o){
  if(o.done && o.done.has(n.id)) return true;
  if(n.t === "var") return !!o.sub;
  if(n.t === "num") return false;
  if(n.t === "bin" && (n.op === "+" || n.op === "-")) return false;
  if(n.t === "bin" && n.op === "^") return hasSubVal(n.a, o);
  return !!(n.a && hasSubVal(n.a, o));
}
const symHTML = r => rnode(r.root, { sub:false }, true).h;
function valsOf(r){ const v = {}; r.all.forEach(n => { v[n.id] = evalN(n, r.env); }); return v; }
function lineHTML(r, k){ const vals = valsOf(r), done = new Set(); for(let j = 0; j < k; j++) r.rounds[j].forEach(n => done.add(n.id)); return rnode(r.root, { sub:true, env:r.env, done, vals }, true).h; }
const envHTML = r => letters(r.root).map(l => `<i class="mv">${l}</i> = ${fmt(r.env[l])}`).join(", ");
const answer = r => evalN(r.root, r.env);

/* ---------------------------------------------------------- rules for each level (the worksheet's) */
const POOL = {
  sweet:["x + B", "x - B", "Ax", "x / A", "B + x", "C - x"],
  mild:["Ax + B", "Ax - B", "A(x + B)", "(x + B) / A", "x / A + B", "C - Ax", "A(x - B)", "x^2 + B"],
  medium:["Ax + By", "xy", "Ax - y", "x(y + B)", "(x + y) / A", "x^2 + y", "x^2 + Ax", "Ax^2", "(Ax)^2", "x(x + B)", "xy + B", "Ax + x"],
  spicy:["Ax + B", "x^2", "x^2 + B", "Ax^2", "B - x", "Ax - B", "x^2 - Ax", "A(x - B)", "xy", "Ax + y", "x - y", "-x + B"],
  hot:["xy + z", "Ax + By - z", "x(y + z)", "(x + y) / z", "x^2 - yz", "xyz", "A(x - y) + z", "xy - Az"]
};
const LS = { one:["n", "m", "k", "p", "t", "a", "b", "c", "d", "h", "r", "w"], two:[["a", "b"], ["m", "n"], ["p", "q"], ["s", "t"], ["c", "d"]], three:[["a", "b", "c"], ["p", "q", "r"], ["u", "v", "w"]] };
function fill(tpl){
  const ys = /y/.test(tpl), zs = /z/.test(tpl); let map;
  if(zs){ const s = pick(LS.three); map = { x:s[0], y:s[1], z:s[2] }; } else if(ys){ const s = pick(LS.two); map = { x:s[0], y:s[1] }; } else map = { x:pick(LS.one) };
  return [...tpl].map(c => c === "A" ? R(2, 9) : c === "B" ? R(1, 12) : c === "C" ? R(20, 40) : map[c] || c).join("");
}
function okEnv(all, env, neg, cap){ for(const n of all){ const v = evalN(n, env); if(!isFinite(v) || Math.abs(v - Math.round(v)) > 1e-9 || Math.abs(v) > cap) return false; if(!neg && v < 0) return false; } return true; }
function sampleEnv(root, all, level, avoid){
  const L = letters(root), neg = level === "spicy" || level === "hot";
  for(let t = 0; t < 500; t++){
    const env = {}; L.forEach(l => { env[l] = neg ? (Math.random() < .6 ? -R(1, 9) : R(1, 9)) : level === "sweet" ? R(1, 12) : R(1, 10); });
    if(neg && !L.some(l => env[l] < 0)) continue;
    const key = L.map(l => env[l]).join(","); if(avoid && avoid.has(key)) continue;
    if(okEnv(all, env, neg, level === "hot" ? 300 : 200)) return env;
  }
  return null;
}
function makeRule(level, used){
  const key = "tp:" + level;
  if(!used[key] || !used[key].length) used[key] = shuffle(POOL[level]);
  const tpls = used[key];
  for(let t = 0; t < 300; t++){
    const tpl = t < 60 ? tpls[tpls.length - 1] : pick(POOL[level]), src = fill(tpl);
    if(used.has("r:" + src) && t < 200) continue;
    let r; try { r = mkRule(src, {}); } catch(e){ continue; }
    const env = sampleEnv(r.root, r.all, level); if(!env) continue;
    used.add("r:" + src); r.env = env; if(tpls[tpls.length - 1] === tpl) tpls.pop();
    return r;
  }
  return mkRule("3x + 5", { x:4 });
}

/* ---------------------------------------------------------- words (EN / FA / AR) */
const W = {
  evaluate:{ en:"Evaluate {e} when {v}.", ar:"أوجد قيمة {e} عندما {v}.", fa:"مقدار {e} را وقتی {v} است پیدا کن." },
  read:{ en:"Which rule does this function machine follow?", ar:"ما القاعدة التي تتبعها آلة الدالة هذه؟", fa:"این ماشین تابع از کدام قانون پیروی می‌کند؟" },
  table:{ en:"Same rule, new inputs. Complete the table for {e}.", ar:"القاعدة نفسها، مدخلات جديدة. أكمل الجدول لـ {e}.", fa:"همان قانون، ورودی‌های تازه. جدول را برای {e} کامل کن." },
  back:{ en:"The machine {e} gave out {o}. What number went in?", ar:"أعطت الآلة {e} الناتج {o}. ما العدد الذي دخل؟", fa:"ماشین {e} عدد {o} را بیرون داد. چه عددی وارد شد؟" },
  worked:{ en:"{n} worked out {e} when {v}:", ar:"حسب {n} قيمة {e} عندما {v}:", fa:"{n} مقدار {e} را وقتی {v} است حساب کرد:" },
  wrong:{ en:"What went wrong?", ar:"ما الخطأ؟", fa:"چه اشتباهی شد؟" },
  ans:{ en:"Answer:", ar:"الإجابة:", fa:"پاسخ:" },
  goesIn:{ en:"In:", ar:"المدخل:", fa:"ورودی:" },
  out:{ en:"Out", ar:"الناتج", fa:"خروجی" }
};
const fillW = (o, vars) => { const r = {}; for(const k in o) r[k] = o[k].replace(/\{(\w+)\}/g, (m, x) => vars[x]); return r; };
const MK = {
  glue:{ en:"Put the number next to the value instead of multiplying", ar:"وضع العدد بجانب القيمة بدلاً من الضرب", fa:"عدد را کنار مقدار گذاشت به جای ضرب کردن" },
  plus:{ en:"Added instead of multiplying", ar:"جمع بدلاً من الضرب", fa:"به جای ضرب، جمع کرد" },
  order:{ en:"Added before multiplying", ar:"جمع قبل الضرب", fa:"قبل از ضرب، جمع کرد" },
  power:{ en:"Squared the whole product, not just the letter", ar:"ربّع حاصل الضرب كله، لا الحرف وحده", fa:"کل حاصل‌ضرب را به توان دو رساند، نه فقط حرف را" },
  negsq:{ en:"Lost the sign when squaring a negative", ar:"فقد الإشارة عند تربيع عدد سالب", fa:"هنگام به توان دو رساندن عدد منفی، علامت را گم کرد" },
  sign:{ en:"Dropped the minus sign of the value", ar:"أسقط إشارة السالب من القيمة", fa:"علامت منفی مقدار را جا انداخت" },
  none:{ en:"Nothing — it is right", ar:"لا شيء — الإجابة صحيحة", fa:"هیچ — درست است" }
};
const NAMES = ["Mia", "Sam", "Noah", "Zara", "Kai", "Lily", "Jai", "Ava", "Leo", "Ruby", "Omar", "Tia"];

/* ---------------------------------------------------------- questions */
const workWhy = r => { const k = r.rounds.length, lines = []; for(let j = 0; j <= k; j++) lines.push(lineHTML(r, j)); return `${eq(symHTML(r))} = ${lines.map(eq).join(" = ")}`; };
function qEval(level, used){
  const r = makeRule(level, used), e = eq(symHTML(r)), v = eq(envHTML(r));
  return { level, kind:"eval", r, model:level === "sweet" || level === "mild" || level === "medium", q:fillW(W.evaluate, { e, v }),
    step:{ t:"num", cat:"sub-" + (letters(r.root).length === 1 ? "one" : letters(r.root).length === 2 ? "two" : "three"), fields:[{ lab:eq(symHTML(r) + " ="), ans:answer(r), neg:true, big:true }], why:() => workWhy(r) } };
}
const READ = {
  sweet:[["x + B", ["Bx", "x - B", "x / B"]], ["x - B", ["x + B", "B - x", "Bx"]], ["Ax", ["x + A", "x / A", "x - A"]], ["x / A", ["Ax", "A / x", "x - A"]]],
  mild:[["Ax + B", ["A(x + B)", "Bx + A", "x + A + B"]], ["A(x + B)", ["Ax + B", "x + AB", "Bx + A"]], ["(x + B) / A", ["x / A + B", "A / (x + B)", "(x + A) / B"]], ["x / A + B", ["(x + B) / A", "x / (A + B)", "Ax + B"]], ["Ax - B", ["A(x - B)", "B - Ax", "Bx - A"]], ["A(x - B)", ["Ax - B", "A - Bx", "B(x - A)"]]]
};
function qRead(level, used){
  const lv = READ[level] ? level : "mild";
  if(!used.rd || !used.rd.length) used.rd = shuffle(READ[lv]);
  const [tpl, alts] = used.rd.pop(), A = R(2, 9), B = R(2, 12), L = pick(LS.one);
  const fillT = t => t.replace(/AB/g, String(A * B)).replace(/A/g, A).replace(/B/g, B).replace(/x/g, L);
  const r = mkRule(fillT(tpl), { [L]:1 }), opts = [{ h:eq(symHTML(r)), ok:true }];
  alts.forEach(a => { try{ const rr = mkRule(fillT(a), { [L]:1 }); const h = eq(symHTML(rr)); if(!opts.some(o => o.h === h)) opts.push({ h, ok:false }); }catch(e){} });
  return { level, kind:"read", r, model:true, readOnly:true, q:W.read, step:{ t:"mc", cat:"sub-read", opts:shuffle(opts),
    why:() => `The boxes work left to right: ${eq(symHTML(r))}. ${/\(/.test(tpl) ? "Brackets show the first box works on the letter and the number together." : ""}` } };
}
function qTable(level, used){
  const lv = level === "medium" ? "mild" : level;
  let r, l, ins = [];
  for(let t = 0; t < 60; t++){
    r = makeRule(lv, used); if(letters(r.root).length !== 1) continue;
    l = letters(r.root)[0]; const cand = []; for(let v = 0; v <= 12; v++) if(okEnv(r.all, { [l]:v }, false, 300)) cand.push(v);
    if(cand.length >= 3){ ins = shuffle(cand).slice(0, 3).sort((a, b) => a - b); break; }
  }
  const outs = ins.map(v => evalN(r.root, { [l]:v }));
  const tbl = `<table class="tblQ"><tr><th><i class="mv">${l}</i></th>${ins.map(v => `<td>${fmt(v)}</td>`).join("")}</tr><tr><th>${symHTML(r)}</th>${ins.map((v, j) => `<td>${String.fromCharCode(65 + j)}</td>`).join("")}</tr></table>`;
  return { level, kind:"table", r, model:false, q:fillW(W.table, { e:eq(symHTML(r)) }), pic:tbl,
    step:{ t:"num", cat:"sub-table", fields:ins.map((v, j) => ({ lab:`${String.fromCharCode(65 + j)}:`, ans:outs[j], neg:true })),
      why:() => ins.map((v, j) => `${eq(`${l} = ${fmt(v)}`)}: ${eq(rnode(r.root, { sub:true, env:{ [l]:v } }, true).h + " = " + fmt(outs[j]))}`).join("<br>") } };
}
function qBack(level, used){
  for(let t = 0; t < 80; t++){
    const r = makeRule(level === "hot" ? "spicy" : level, used); const ls = letters(r.root);
    let once = 0; r.all.forEach(n => { if(n.t === "var") once++; });
    if(ls.length !== 1 || once !== 1 || /\^/.test(r.src)) continue;
    const l = ls[0], v = r.env[l], o = answer(r);
    return { level, kind:"back", r, model:false, q:fillW(W.back, { e:eq(symHTML(r)), o:eq(fmt(o)) }),
      step:{ t:"num", cat:"sub-back", fields:[{ lab:eq(`<i class="mv">${l}</i> =`), ans:v, neg:true }], why:() => `Run the machine backwards from ${eq(fmt(o))}, undoing each box. Check: ${eq(lineHTML(r, 0) + " = " + fmt(o))}.` } };
  }
  return qEval(level, used);
}
function qMistake(level, used){
  const neg = level === "spicy" || level === "hot";
  const kinds = ["glue", "plus", "order"].concat(level !== "sweet" && level !== "mild" ? ["power"] : []).concat(neg ? ["negsq", "sign"] : []);
  if(!used.mk || !used.mk.length) used.mk = shuffle(neg ? ["negsq", "sign", pick(["glue", "order", "power"])] : kinds);
  const mk = used.mk.pop(), L = pick(LS.one);
  let src, env, wrong;
  if(mk === "glue"){ const A = R(2, 9), B = R(1, 12), v = R(2, 9); src = `${A}${L} + ${B}`; env = { [L]:v }; wrong = `${A}${v} + ${B} = ${A * 10 + v + B}`; }
  else if(mk === "plus"){ const A = R(3, 9), B = R(1, 12), v = R(2, 9); src = `${A}${L} + ${B}`; env = { [L]:v }; wrong = `${A} + ${v} + ${B} = ${A + v + B}`; }
  else if(mk === "order"){ const A = R(2, 9), B = R(2, 9), v = R(2, 6); src = `${B} + ${A}${L}`; env = { [L]:v }; wrong = `${B} + ${A} = ${A + B}, &nbsp; ${A + B} ${X} ${v} = ${(A + B) * v}`; }
  else if(mk === "power"){ const A = R(2, 5), v = R(2, 5); src = `${A}${L}^2`; env = { [L]:v }; wrong = `(${A} ${X} ${v})² = ${(A * v) * (A * v)}`; }
  else if(mk === "negsq"){ const v = -R(2, 9), B = R(1, 9); src = `${L}^2 + ${B}`; env = { [L]:v }; wrong = `${MINUS}${-v}² + ${B} = ${fmt(-(v * v) + B)}`; }
  else { const v = -R(2, 9), B = R(5, 15); src = `${B} - ${L}`; env = { [L]:v }; wrong = `${B} ${MINUS} ${-v} = ${fmt(B + v)}`; }
  const r = mkRule(src, env), name = pick(NAMES);
  const pool = Object.keys(MK).filter(k => k !== mk && k !== "none" && (neg || (k !== "negsq" && k !== "sign")));
  const opts = shuffle([{ h:MK[mk], ok:true }].concat(shuffle(pool).slice(0, 2).map(k => ({ h:MK[k], ok:false })))).concat([{ h:MK.none, ok:false }]);
  return { level, kind:"mk", r, model:false, q:fillW(W.worked, { n:name, e:eq(symHTML(r)), v:eq(envHTML(r)) }), working:wrong, ask:W.wrong,
    step:{ t:"mc", cat:"sub-mistake", opts, why:() => `${workWhy(r)}.` } };
}
/* stories: write the rule in your head, then use it */
const CTX = [
  { lv:["sweet", "mild", "medium"], a:[2, 4], b:[3, 8], v:[5, 15], src:(a, b) => `${a}k + ${b}`, L:"k", pre:"$",
    t:(a, b, v) => ({ en:`A taxi charges $${b} to start, plus $${a} for every kilometre. How much does a ${v} km trip cost?`, ar:`تتقاضى سيارة أجرة ${b}$ للبدء، و${a}$ لكل كيلومتر. كم تكلّف رحلة طولها ${v} كم؟`, fa:`یک تاکسی ${b} دلار ورودی و برای هر کیلومتر ${a} دلار می‌گیرد. سفر ${v} کیلومتری چقدر می‌شود؟` }) },
  { lv:["sweet", "mild", "medium"], a:[5, 20], b:[10, 60], v:[4, 12], src:(a, b) => `${b} + ${a}w`, L:"w", pre:"$",
    t:(a, b, v) => ({ en:`Ari has $${b} saved and saves $${a} each week. How much has he saved after ${v} weeks?`, ar:`لدى آري ${b}$ مدّخرة ويدّخر ${a}$ كل أسبوع. كم سيكون قد ادّخر بعد ${v} أسابيع؟`, fa:`آری ${b} دلار پس‌انداز دارد و هر هفته ${a} دلار پس‌انداز می‌کند. بعد از ${v} هفته چقدر پس‌انداز کرده است؟` }) },
  { lv:["mild", "medium", "spicy", "hot"], a:[4, 9], b:[20, 50], v:[6, 20], src:(a, b) => `${a}n + ${b}`, L:"n", pre:"$",
    t:(a, b, v) => ({ en:`A gym charges a $${b} joining fee and $${a} per visit. What do ${v} visits cost?`, ar:`تتقاضى صالة رياضية رسم اشتراك ${b}$ و${a}$ لكل زيارة. كم تكلّف ${v} زيارة؟`, fa:`یک باشگاه ${b} دلار حق عضویت و برای هر بار ${a} دلار می‌گیرد. ${v} بار رفتن چقدر می‌شود؟` }) },
  { lv:["spicy", "hot"], a:[2, 4], b:[-6, 4], v:[2, 6], src:(a, b) => `${b < 0 ? MINUS + (-b) : b} - ${a}h`, L:"h", pre:"", unit:"°C",
    t:(a, b, v) => ({ en:`At midnight it is ${fmt(b)} °C. The temperature falls ${a} °C every hour. What is it after ${v} hours?`, ar:`عند منتصف الليل تكون الحرارة ${fmt(b)} °C، وتنخفض ${a} °C كل ساعة. كم تصبح بعد ${v} ساعات؟`, fa:`نیمه‌شب دما ${fmt(b)} درجه است و هر ساعت ${a} درجه پایین می‌آید. بعد از ${v} ساعت دما چند است؟` }) }
];
function qWords(level, used){
  const pool = CTX.filter(c => c.lv.includes(level)); let c = pick(pool);
  for(let t = 0; t < 6 && used.has("c:" + CTX.indexOf(c)); t++) c = pick(pool);
  used.add("c:" + CTX.indexOf(c));
  const a = R(c.a[0], c.a[1]), b = R(c.b[0], c.b[1]) || 2, v = R(c.v[0], c.v[1]);
  const r = mkRule(c.src(a, b).replace(MINUS, "-"), { [c.L]:v }), ans = answer(r);
  return { level, kind:"words", r, model:false, q:c.t(a, b, v),
    step:{ t:"num", cat:"sub-words", fields:[{ lab:W.ans, pre:c.pre, ans, neg:true, unit:c.unit || "" }], why:() => `The rule is ${eq(symHTML(r))}, with ${eq(`<i class="mv">${c.L}</i> = ${v}`)}: ${eq(lineHTML(r, 0) + " = " + c.pre + fmt(ans))}${c.unit ? " " + c.unit : ""}.` } };
}

const LEVELS = {
  sweet:{ name:{ en:"Sweet", ar:"سهل", fa:"آسان" }, ico:"\u{1F36C}", d:{ en:"One operation, values 1 to 12. The function machine on the right shows what happens to the number.", ar:"عملية واحدة، القيم من 1 إلى 12. تُظهر آلة الدالة ما يحدث للعدد.", fa:"یک عمل، مقدارها از ۱ تا ۱۲. ماشین تابع نشان می‌دهد چه بر سر عدد می‌آید." } },
  mild:{ name:{ en:"Mild", ar:"متوسط سهل", fa:"متوسط آسان" }, ico:"\u{1F343}", d:{ en:"Two operations — the order matters. Tables of outputs and a mistake to spot.", ar:"عمليتان — الترتيب مهم. جداول ومخرجات وخطأ لاكتشافه.", fa:"دو عمل — ترتیب مهم است. جدول خروجی‌ها و یک اشتباه برای پیدا کردن." } },
  medium:{ name:{ en:"Medium", ar:"متوسط", fa:"متوسط" }, ico:"\u{1F336}️", d:{ en:"Two letters, the same letter twice, squares. Run a machine backwards.", ar:"حرفان، الحرف نفسه مرتين، مربعات. شغّل الآلة إلى الخلف.", fa:"دو حرف، یک حرف دو بار، توان دو. ماشین را برعکس اجرا کن." } },
  spicy:{ name:{ en:"Spicy", ar:"صعب", fa:"چالشی" }, ico:"\u{1F525}", d:{ en:"Negative values — brackets matter. No machine.", ar:"قيم سالبة — الأقواس مهمة. بلا آلة.", fa:"مقدارهای منفی — پرانتزها مهم‌اند. بدون ماشین." } },
  hot:{ name:{ en:"Extra Hot", ar:"صعب جدًا", fa:"خیلی چالشی" }, ico:"\u{1F30B}", d:{ en:"Three letters and negatives. No machine.", ar:"ثلاثة حروف وقيم سالبة. بلا آلة.", fa:"سه حرف و مقدارهای منفی. بدون ماشین." } }
};
const PAPERS = {
  sweet:  [qEval, qRead, qEval, qEval, qRead, qEval, qWords, qEval, qRead, qEval],
  mild:   [qEval, qRead, qTable, qEval, qMistake, qEval, qRead, qWords, qEval, qTable],
  medium: [qEval, qTable, qEval, qMistake, qEval, qWords, qEval, qBack, qMistake, qEval],
  spicy:  [qEval, qEval, qMistake, qEval, qBack, qEval, qWords, qMistake, qEval, qEval],
  hot:    [qEval, qEval, qMistake, qEval, qWords, qEval, qBack, qEval, qMistake, qEval]
};
function buildPaper(level){ const used = new Set(); return PAPERS[level].map(f => f(level, used)); }

/* ---------------------------------------------------------- the function machine (px) */
function boxLabel(n){
  if(n.t === "neg") return MINUS + "( )";
  const one = [n.a, n.b].filter(c => c && !c.cst).length === 1;
  const sym = { "+":"+", "-":MINUS, "*":X, "/":DV, "^":"^" }[n.op];
  if(!one) return sym;
  const c = n.a.cst ? "a" : "b", k = evalN(c === "a" ? n.a : n.b, {}), ks = k < 0 ? "(" + fmt(k) + ")" : fmt(k);
  if(n.op === "^") return c === "a" ? ks + "^□" : k === 2 ? "( )²" : k === 3 ? "( )³" : "( )^" + ks;
  if(c === "a" && (n.op === "-" || n.op === "/")) return ks + " " + sym + " □";
  return sym + " " + ks;
}
function machineLayout(r){
  const nodes = [], leaves = [];
  (function w(n){ if(n.cst) return; if(n.t === "var"){ n.row = leaves.length; leaves.push(n); n.col = 0; n.kids = []; nodes.push(n); return; }
    [n.a, n.b].forEach(c => c && w(c)); n.kids = [n.a, n.b].filter(c => c && !c.cst);
    n.col = Math.max(...n.kids.map(c => c.col)) + 1; n.row = n.kids.reduce((s, c) => s + c.row, 0) / n.kids.length; nodes.push(n); })(r.root);
  /* one input box per letter: a letter used twice feeds two wires from the same box */
  return { nodes, leaves, maxCol:r.root.col };
}
const stepsOf = it => it.readOnly ? ["The machine"] : ["The machine", "Put the numbers in"].concat(it.r.rounds.slice(0, -1).map((x, i) => "Round " + (i + 1)));
function draw(ctx, it, k, t){
  const { w, h, el, txt } = ctx, r = it.r, Ly = machineLayout(r), settled = it.settled;
  const cols = Ly.maxCol + 2, rows = Ly.leaves.length;
  const fs = Math.max(15, Math.min(26, Math.min(w / (cols * 4.4), h / (rows * 4.2 + 3)))), rowH = fs * 4.4, colW = Math.min(w / cols, fs * 9);
  const x0 = (w - colW * cols) / 2, top = (h - rows * rowH) / 2 + fs * .6;
  const bw = Math.min(colW * .64, fs * 6.4), bh = fs * 2.5;
  const Xc = c => x0 + colW * (c + .5), Yr = rr => top + rowH * rr + rowH * .5;
  const vals = valsOf(r), roundOf = {}; r.rounds.forEach((rd, i) => rd.forEach(n => { roundOf[n.id] = i; }));
  const right = n => n.t === "var" ? Xc(0) + bw * .4 : Xc(n.col) + bw / 2;
  Ly.nodes.forEach(n => n.kids.forEach(c => {
    const sx = right(c), sy = Yr(c.row), px = Xc(n.col) - bw / 2, py = Yr(n.row), ex = px - Math.min(fs * 1.4, colW * .14);
    el("path", { d:Math.abs(sy - py) > .1 ? `M${sx} ${sy} H${ex} V${py} H${px}` : `M${sx} ${sy} H${px}`, fill:"none", stroke:"#94a3b8", "stroke-width":2.4 });
    el("polygon", { points:`${px},${py} ${px - 10},${py - 6} ${px - 10},${py + 6}`, fill:"#94a3b8" });
  }));
  const ry = Yr(r.root.row), ox = Xc(Ly.maxCol + 1), ow = bw * .84;
  el("path", { d:`M${right(r.root)} ${ry} H${ox - ow / 2}`, fill:"none", stroke:"#94a3b8", "stroke-width":2.4 });
  el("polygon", { points:`${ox - ow / 2},${ry} ${ox - ow / 2 - 10},${ry - 6} ${ox - ow / 2 - 10},${ry + 6}`, fill:"#94a3b8" });
  const numsIn = !it.readOnly && (k >= 1 || settled);
  Ly.leaves.forEach(v => {
    const x = Xc(0), y = Yr(v.row), ww = bw * .8;
    el("rect", { x:x - ww / 2, y:y - bh / 2, width:ww, height:bh, rx:bh * .3, fill:"#eff6ff", stroke:"#2563eb", "stroke-width":2, "stroke-dasharray":"7 5" });
    if(numsIn){ const u = k === 1 && !settled ? t : 1; txt(x, y, fmt(r.env[v.n]), fs * 1.1, "#1d4ed8", null, { "font-weight":800, opacity:u }); if(u < 1) txt(x, y, v.n, fs * 1.2, "#2563eb", null, { "font-style":"italic", opacity:1 - u }); }
    else txt(x, y, v.n, fs * 1.2, "#2563eb", null, { "font-style":"italic", "font-weight":600 });
  });
  Ly.nodes.forEach(n => {
    if(n.t === "var") return;
    const x = Xc(n.col), y = Yr(n.row), rd = roundOf[n.id], live = !it.readOnly && !settled && k >= 2 && rd === k - 2;
    el("rect", { x:x - bw / 2, y:y - bh / 2, width:bw, height:bh, rx:fs * .5, fill:live ? "#fef3c7" : "#f8fafc", stroke:live ? "#d97706" : "#475569", "stroke-width":2.4 });
    const lab = boxLabel(n); txt(x, y, lab, lab.length > 5 ? fs * .9 : fs * 1.1, "#0f172a", null, { "font-weight":700 });
    if(n !== r.root && !it.readOnly && (settled || k >= rd + 2)){
      const wx = (x + bw / 2 + Xc(n.col + 1) - bw / 2) / 2, wy = y - bh / 2 - fs * .8, u = settled || k > rd + 2 ? 1 : t;
      txt(wx, wy, fmt(vals[n.id]), fs * .95, "#15803d", null, { "font-weight":800, opacity:u });
    }
  });
  el("rect", { x:ox - ow / 2, y:ry - bh / 2, width:ow, height:bh, rx:bh * .3, fill:"#f0fdf4", stroke:"#16a34a", "stroke-width":2, "stroke-dasharray":"7 5" });
  txt(ox, ry, settled && !it.readOnly ? fmt(answer(r)) : "?", fs * 1.1, settled && !it.readOnly ? "#15803d" : "#6b7280", null, { "font-weight":800 });
  txt(Xc(0), Yr(0) - bh / 2 - fs * .75, "IN", fs * .6, "#94a3b8", null, { "font-weight":900, "font-family":"var(--uiFont)" });
  txt(ox, ry - bh / 2 - fs * .75, "OUT", fs * .6, "#94a3b8", null, { "font-weight":900, "font-family":"var(--uiFont)" });
}
/* the written working, under the machine: one line per round, the last one (the answer) only when settled */
function note(it, k){
  if(it.readOnly) return "";
  const r = it.r, n = r.rounds.length, settled = it.settled;
  /* every line is laid out from the start (hidden until reached), so the board never changes height */
  let h = `<span class="wl">${symHTML(r)}</span>`;
  const upto = settled ? n : Math.min(k - 1, n - 1);
  for(let j = 0; j <= n; j++){
    const shown = j <= upto, ans = j === n && !settled;
    h += `<span class="wl" style="visibility:${shown || (ans && k >= 1) ? "visible" : "hidden"}"><b>=</b>${ans ? "?" : lineHTML(r, j)}</span>`;
  }
  return `<span class="wk">${h}</span>`;
}

QuizFrame({
  tool:"substitution-in-algebra-student-quiz", title:"Substitution in Algebra", mastery:"substitution", topic:"Substitution in Algebra",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy", "hot"],
  lang:{ key:"mmt-sub-lang", codes:["en", "fa", "ar"] },
  levelSub:{ en:"Ten questions. Put each number in where its letter was, then follow the order of operations. On Sweet, Mild and Medium the function machine on the right is a model — press <b>Show me</b>. It never gives you the answer.",
    ar:"عشرة أسئلة. ضع كل عدد مكان حرفه، ثم اتبع ترتيب العمليات. في المستويات الأولى آلة الدالة نموذج — اضغط «أرني».",
    fa:"ده سؤال. هر عدد را جای حرفش بگذار، بعد ترتیب عملیات را دنبال کن. در سطح‌های اول ماشین تابع یک مدل است — «نشانم بده» را بزن." },
  buildPaper,
  cats:{ "sub-one":{ en:"One letter", ar:"حرف واحد", fa:"یک حرف" }, "sub-two":{ en:"Two letters", ar:"حرفان", fa:"دو حرف" }, "sub-three":{ en:"Three letters", ar:"ثلاثة حروف", fa:"سه حرف" },
    "sub-read":{ en:"Read the machine", ar:"اقرأ الآلة", fa:"ماشین را بخوان" }, "sub-table":{ en:"Same rule, new inputs", ar:"القاعدة نفسها، مدخلات جديدة", fa:"همان قانون، ورودی تازه" },
    "sub-back":{ en:"Run it backwards", ar:"شغّلها إلى الخلف", fa:"برعکس اجرا کن" }, "sub-mistake":{ en:"Spot the mistake", ar:"اكتشف الخطأ", fa:"اشتباه را پیدا کن" }, "sub-words":{ en:"In a story", ar:"في قصة", fa:"در یک داستان" } },
  board:{
    show:it => !!it.model,
    tag:() => ({ en:"Function machine", ar:"آلة الدالة", fa:"ماشین تابع" }),
    steps:stepsOf, dur:() => 900, draw, note
  },
  hint:it => it.kind === "eval" && letters(it.r.root).some(l => it.r.env[l] < 0) ? { en:"A negative value goes in with brackets: (−3).", ar:"القيمة السالبة تدخل بين قوسين: (−3).", fa:"مقدار منفی با پرانتز وارد می‌شود: (−3)." } : null
});
})();
