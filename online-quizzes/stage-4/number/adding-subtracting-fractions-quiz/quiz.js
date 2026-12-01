/* =====================================================================
   ADDING AND SUBTRACTING FRACTIONS — STUDENT QUIZ (rebuilt 2026-12-01, shared quiz frame)
   English, Arabic and Farsi (the chosen language on top, English beneath; maths
   and numerals stay Western and left to right). The teaching tool's model:
   ESTIMATE on the number line first (never marked), then the two bars in their
   own units, then Show me renames the pieces into a common unit and drops them
   onto one bar — the student counts. The answer is "?" until settled.
   The ladder raises the RENAMING demand while the model stays, then takes it away:
     Sweet   same denominators: count like parts.
     Mild    related denominators: one bar re-splits. Rename before you add.
     Medium  unrelated denominators: both re-split; past one whole; a mistake.
     Spicy   Medium's questions, no model, take-aways that pass zero.
     Extra Hot  nothing shared (3/8 + 4/7): the new unit is the bottoms multiplied.
   Any equivalent answer counts (10/12 = 5/6 = a mixed number).
   ===================================================================== */
(() => {
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
const lcm = (a, b) => a / (gcd(a, b) || 1) * b;
function derived(q){
  const D = lcm(q.b, q.d), A = q.a * D / q.b, C = q.c * D / q.d, S = q.op === "add" ? A + C : A - C, g = gcd(S, D) || 1;
  return { D, A, C, S, g, sn:S / g, sd:D / g, va:q.a / q.b, vc:q.c / q.d, value:S / D };
}
const fr = (n, d) => n < 0 ? "−" + fr(-n, d) : d === 1 ? String(n) : `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
const opS = q => q.op === "add" ? "+" : "−";
const sent = q => `${fr(q.a, q.b)} ${opS(q)} ${fr(q.c, q.d)}`;
const eq = s => `<span class="eq">${s}</span>`;
function simplest(q){ const v = derived(q); let s = fr(v.S, v.D); if(v.g > 1) s += " = " + fr(v.sn, v.sd); if(Math.abs(v.sn) > v.sd && v.sd > 1){ const w = Math.floor(Math.abs(v.sn) / v.sd), r = Math.abs(v.sn) - w * v.sd; s += " = " + (v.sn < 0 ? "−" : "") + w + (r ? " " + fr(r, v.sd) : ""); } return s; }

/* ---------------------------------------------------------- the banks (the old quiz's pools) */
const RELATED_PAIRS = [[2, 4], [2, 6], [2, 8], [2, 10], [2, 12], [3, 6], [3, 9], [3, 12], [4, 8], [4, 12], [5, 10], [6, 12]];
const UNREL_MODEL = [[2, 3], [2, 5], [2, 7], [2, 9], [3, 4], [3, 5], [4, 5], [4, 6], [4, 10], [6, 9]];
const UNREL_PLAIN = UNREL_MODEL.concat([[3, 7], [3, 8], [6, 8], [8, 12]]);
const COPRIME_PAIRS = [[2, 9], [3, 7], [3, 8], [3, 10], [4, 5], [4, 7], [4, 9], [5, 6], [5, 7], [5, 8], [5, 9], [6, 7], [7, 8], [7, 9], [7, 10], [8, 9], [9, 10]];
const slots = spec => { const out = []; spec.forEach(([kind, op, den, count, impFrom, negFrom]) => { for(let i = 0; i < count; i++) out.push({ kind, op, den, improper:impFrom != null && i >= impFrom, negative:negFrom != null && i >= negFrom }); }); return out; };
const PLANS = {
  sweet:   slots([["calc", "add", "same", 6, 4], ["calc", "sub", "same", 4]]),
  mild:    slots([["rename", "add", "related", 1], ["calc", "add", "related", 4, 2], ["rename", "sub", "related", 1], ["calc", "sub", "related", 4]]),
  medium:  slots([["calc", "add", "related", 1], ["rename", "add", "unrelated", 1], ["calc", "add", "unrelated", 3, 1], ["mistake", "add", "unrelated", 1], ["calc", "sub", "related", 1], ["calc", "sub", "unrelated", 3]]),
  spicy:   slots([["calc", "add", "related", 1], ["calc", "add", "unrelated", 4, 2], ["mistake", "add", "unrelated", 1], ["calc", "sub", "related", 1], ["calc", "sub", "unrelated", 3, null, 1]]),
  hot:     slots([["calc", "add", "coprime", 5, 3], ["mistake", "add", "coprime", 1], ["calc", "sub", "coprime", 4, null, 2]])
};
const MODEL = { sweet:true, mild:true, medium:true, spicy:false, hot:false };
function makeQ(slot, useModel, seen){
  for(let t = 0; t < 900; t++){
    let b, d;
    if(slot.den === "same"){ b = d = R(3, 12); }
    else { let pr = pick(slot.den === "related" ? RELATED_PAIRS : slot.den === "coprime" ? COPRIME_PAIRS : useModel ? UNREL_MODEL : UNREL_PLAIN); if(Math.random() < .5) pr = [pr[1], pr[0]]; [b, d] = pr; }
    const D = lcm(b, d), a = R(1, b - 1), c = R(1, d - 1);
    if(slot.den === "coprime" && (gcd(a, b) !== 1 || gcd(c, d) !== 1)) continue;
    const A = a * D / b, C = c * D / d, S = slot.op === "add" ? A + C : A - C;
    if(slot.op === "add"){ if(slot.improper ? S <= D : S > D) continue; if(slot.improper && useModel && D > 12) continue; }
    else if(slot.negative ? S >= 0 : S <= 0) continue;
    const key = a + "/" + b + slot.op + c + "/" + d; if(seen.has(key)) continue; seen.add(key);
    return { a, b, c, d, op:slot.op, den:slot.den, improper:slot.improper, negative:slot.negative };
  }
  return slot.op === "add" ? { a:1, b:4, c:2, d:4, op:"add", den:"same" } : { a:3, b:4, c:1, d:4, op:"sub", den:"same" };
}

/* ---------------------------------------------------------- words (EN / AR / FA) */
const T = {
  work:{ en:"Work it out.", ar:"احسب.", fa:"حساب کن." },
  rename:{ en:"Rename both fractions so their pieces match.", ar:"أعد تسمية الكسرين حتى تتطابق الأجزاء.", fa:"هر دو کسر را هم‌ارز کن تا تکه‌ها هم‌اندازه شوند." },
  estHint:{ en:"Estimate first: drag the orange marker to where the answer lands. This one is not marked.", ar:"قدّر أولاً: اسحب المؤشر البرتقالي إلى حيث يقع الجواب. هذا لا يُحتسب في العلامة.", fa:"اول تخمین بزن: نشانگر نارنجی را تا جایی که پاسخ می‌افتد بکش. این نمره ندارد." },
  lock:{ en:"Lock in my estimate", ar:"ثبّت تقديري", fa:"ثبت تخمین من" },
  estFb:[
    { en:"Your estimate lands at about <b>{v}</b> — spot on.", ar:"تقديرك يقع عند حوالي <b>{v}</b> — في الصميم.", fa:"تخمین تو حدود <b>{v}</b> است — دقیقاً درست." },
    { en:"Your estimate lands at about <b>{v}</b> — very close.", ar:"تقديرك يقع عند حوالي <b>{v}</b> — قريب جداً.", fa:"تخمین تو حدود <b>{v}</b> است — خیلی نزدیک." },
    { en:"Your estimate lands at about <b>{v}</b> — in the right area.", ar:"تقديرك يقع عند حوالي <b>{v}</b> — في المنطقة الصحيحة.", fa:"تخمین تو حدود <b>{v}</b> است — در محدوده درست." },
    { en:"Your estimate lands at about <b>{v}</b> — worth a rethink.", ar:"تقديرك يقع عند حوالي <b>{v}</b> — يحتاج إعادة تفكير.", fa:"تخمین تو حدود <b>{v}</b> است — بهتر است دوباره فکر کنی." }
  ],
  hint:{ en:"Type the top and the bottom. A whole number in the first box makes a mixed number.", ar:"اكتب البسط والمقام. عدد صحيح في المربع الأول يجعله عدداً كسرياً.", fa:"صورت و مخرج را بنویس. یک عدد صحیح در خانهٔ اول آن را عدد مخلوط می‌کند." },
  hintNeg:{ en:"The take-away is bigger than the start, so the answer is negative: put a − in front of the top number.", ar:"المطروح أكبر من البداية، فالإجابة سالبة: ضع − قبل البسط.", fa:"مقدار کم‌شده بزرگ‌تر است، پس پاسخ منفی است: یک − جلوی صورت بگذار." },
  named:{ en:"{name} worked it out like this:", ar:"حلّها {name} هكذا:", fa:"{name} این‌طور حل کرد:" },
  wrong:{ en:"What went wrong?", ar:"ما الخطأ؟", fa:"چه اشتباهی شد؟" },
  mkTops:{ en:"Added the tops and added the bottoms", ar:"جمع البسطين وجمع المقامين", fa:"صورت‌ها را با هم و مخرج‌ها را با هم جمع کرد" },
  mkBottoms:{ en:"Changed the bottoms but not the tops", ar:"غيّر المقامين ولم يغيّر البسطين", fa:"مخرج‌ها را عوض کرد ولی صورت‌ها را نه" },
  mkSimplify:{ en:"Forgot to simplify the answer", ar:"نسي تبسيط الإجابة", fa:"فراموش کرد پاسخ را ساده کند" },
  mkNothing:{ en:"Nothing — it is right", ar:"لا شيء — الإجابة صحيحة", fa:"هیچ — درست است" },
  answer:{ en:"Answer", ar:"الإجابة", fa:"پاسخ" }
};
const fillT = (o, v) => { const r = {}; for(const k in o) r[k] = o[k].replace(/\{(\w+)\}/g, (m, x) => v[x]); return r; };
const why = q => { const v = derived(q);
  return { en:`The common unit is ${eq(fr(1, v.D))}: ${eq(fr(q.a, q.b) + " = " + fr(v.A, v.D))} and ${eq(fr(q.c, q.d) + " = " + fr(v.C, v.D))}. ${v.A} ${opS(q)} ${v.C} = ${v.S} pieces: ${eq(simplest(q))}.`,
    ar:`الوحدة المشتركة ${eq(fr(1, v.D))}: ${eq(fr(q.a, q.b) + " = " + fr(v.A, v.D))} و ${eq(fr(q.c, q.d) + " = " + fr(v.C, v.D))}. ${eq(v.A + " " + opS(q) + " " + v.C + " = " + v.S)} جزءاً: ${eq(simplest(q))}.`,
    fa:`واحد مشترک ${eq(fr(1, v.D))} است: ${eq(fr(q.a, q.b) + " = " + fr(v.A, v.D))} و ${eq(fr(q.c, q.d) + " = " + fr(v.C, v.D))}. ${eq(v.A + " " + opS(q) + " " + v.C + " = " + v.S)} تکه: ${eq(simplest(q))}.` }; };
const NAMES = ["Mia", "Sam", "Noah", "Zara", "Kai", "Lily", "Jai", "Ava", "Leo", "Ruby", "Omar", "Tia"];

function buildPaper(level){
  const seen = new Set(), used = { mk:shuffle(["tops", "bottoms"]) };
  return PLANS[level].map(sl => {
    const q = makeQ(sl, MODEL[level], seen), v = derived(q);
    const it = { level, fq:q, model:MODEL[level] && sl.kind === "calc" };
    if(sl.kind === "calc"){
      it.q = T.work;
      it.step = { t:"num", cat:"asf-" + q.den, fields:[{ lab:eq(sent(q) + " ="), ans:v.value, kind:"frac", mixed:true, neg:v.value < 0, big:true, right:[v.S, v.D] }], why:() => why(q) };
      if(it.model) it.gate = {
        btn:T.lock, hint:T.estHint, ready:x => x.est != null, advance:true,
        done:x => { const off = Math.abs(x.est - v.value), band = off < .04 ? 0 : off < .1 ? 1 : off < .2 ? 2 : 3; x.estOff = off; x.gateMsg = fillT(T.estFb[band], { v:Math.round(x.est * 100) / 100 }); }
      };
    } else if(sl.kind === "rename"){
      it.q = { en:`${T.rename.en} ${eq(sent(q))}`, ar:`${T.rename.ar} ${eq(sent(q))}`, fa:`${T.rename.fa} ${eq(sent(q))}` };
      it.step = { t:"num", cat:"asf-rename", fields:[
        { lab:eq(fr(q.a, q.b) + " ="), ans:v.A, unit:eq("/ " + v.D), right:String(v.A) },
        { lab:eq(fr(q.c, q.d) + " ="), ans:v.C, unit:eq("/ " + v.D), right:String(v.C) }],
        why:() => ({ en:`One ${eq(fr(1, q.b))} is ${v.D / q.b} pieces of ${eq(fr(1, v.D))}, so ${eq(fr(q.a, q.b) + " = " + fr(v.A, v.D))}. One ${eq(fr(1, q.d))} is ${v.D / q.d} pieces, so ${eq(fr(q.c, q.d) + " = " + fr(v.C, v.D))}.`,
          ar:`${eq(fr(1, q.b) + " = " + fr(v.D / q.b, v.D))}، إذن ${eq(fr(q.a, q.b) + " = " + fr(v.A, v.D))}. و ${eq(fr(1, q.d) + " = " + fr(v.D / q.d, v.D))}، إذن ${eq(fr(q.c, q.d) + " = " + fr(v.C, v.D))}.`,
          fa:`${eq(fr(1, q.b) + " = " + fr(v.D / q.b, v.D))}، پس ${eq(fr(q.a, q.b) + " = " + fr(v.A, v.D))}. و ${eq(fr(1, q.d) + " = " + fr(v.D / q.d, v.D))}، پس ${eq(fr(q.c, q.d) + " = " + fr(v.C, v.D))}.` }) };
      it.model = false;
    } else {
      const mk = used.mk.pop() || "tops", name = pick(NAMES);
      const wrong = mk === "tops" ? fr(q.a + q.c, q.b + q.d) : fr(q.a + q.c, v.D);
      it.q = fillT(T.named, { name });
      it.working = `${sent(q)} = ${wrong}`;
      it.ask = T.wrong;
      it.step = { t:"mc", cat:"asf-mistake", opts:shuffle([{ h:T.mkTops, ok:mk === "tops" }, { h:T.mkBottoms, ok:mk === "bottoms" }, { h:T.mkSimplify, ok:false }]).concat([{ h:T.mkNothing, ok:false }]), why:() => why(q) };
      it.model = false;
    }
    return it;
  });
}

const LEVELS = {
  sweet:{ name:{ en:"Sweet", ar:"حلو", fa:"شیرین" }, ico:"\u{1F36C}", d:{ en:"Same denominators — the pieces already match, so count them. Estimate first, then the bars show the pieces.", ar:"مقامات متساوية — الأجزاء متطابقة أصلاً، فقط عُدَّها. قدّر أولاً، ثم تُظهر الأشرطة الأجزاء.", fa:"مخرج‌های یکسان — تکه‌ها از قبل هم‌اندازه‌اند، فقط بشمارشان. اول تخمین بزن، بعد نوارها تکه‌ها را نشان می‌دهند." } },
  mild:{ name:{ en:"Mild", ar:"معتدل", fa:"ملایم" }, ico:"\u{1F343}", d:{ en:"Related denominators, like 1/2 + 3/8 — only one fraction needs renaming. Rename first, then add and take away.", ar:"مقامات مترابطة، مثل ‎1/2 + 3/8‎ — كسر واحد فقط يحتاج إلى إعادة تسمية.", fa:"مخرج‌های مرتبط، مثل ‎1/2 + 3/8‎ — فقط یک کسر باید هم‌ارز شود." } },
  medium:{ name:{ en:"Medium", ar:"متوسط", fa:"متوسط" }, ico:"\u{1F336}️", d:{ en:"Unrelated denominators, like 3/4 + 2/5 — both fractions rename into a new unit. Some answers pass one whole. Spot a mistake.", ar:"مقامات غير مترابطة، مثل ‎3/4 + 2/5‎ — الكسران معاً يُعاد تسميتهما بوحدة جديدة.", fa:"مخرج‌های نامرتبط، مثل ‎3/4 + 2/5‎ — هر دو کسر به واحد تازه‌ای تبدیل می‌شوند." } },
  spicy:{ name:{ en:"Spicy", ar:"حار", fa:"تند" }, ico:"\u{1F525}", d:{ en:"Medium's questions with no bars and no number line — and some take-aways pass zero.", ar:"أسئلة المستوى المتوسط بلا أشرطة ولا خط أعداد — وبعض عمليات الطرح تتجاوز الصفر.", fa:"همان سؤال‌های متوسط بدون نوار و خط اعداد — و بعضی تفریق‌ها از صفر می‌گذرند." } },
  hot:{ name:{ en:"Extra Hot", ar:"حار جداً", fa:"خیلی تند" }, ico:"\u{1F30B}", d:{ en:"Nothing shared, like 3/8 + 4/7 — the new unit is the two bottoms multiplied. No model, negatives possible.", ar:"لا شيء مشترك، مثل ‎3/8 + 4/7‎ — الوحدة الجديدة هي حاصل ضرب المقامين.", fa:"هیچ عامل مشترکی نیست، مثل ‎3/8 + 4/7‎ — واحد جدید حاصل‌ضرب دو مخرج است." } }
};

/* ---------------------------------------------------------- the model: bars, then one bar, then the line */
const C = { a:"#7c3aed", b:"#2563eb", take:"#db2777", frame:"#e2e8f0", faint:"#cbd5e1", line:"#1e293b", muted:"#64748b", target:"#db2777", est:"#f97316" };
function draw(ctx, it, k, t){
  const { w, h, el, txt, svg } = ctx, q = it.fq, v = derived(q), add = q.op === "add", settled = it.settled, gated = ctx.gated;
  if(!gated && k >= 2 && !settled) it.usedReveal = true;
  const amin = v.value < 0 ? -1 : 0, amax = v.value > 1 ? 2 : 1;
  const L0 = Math.max(110, w * .13), R0 = w - 40, X = u => L0 + (u - amin) / (amax - amin) * (R0 - L0);
  const u = Math.max(.85, Math.min(1.5, h / 330)), top = Math.max(16, (h - 300 * u) / 2);
  const BH = 24 * u, YA = top, YB = top + 34 * u, YS = top + 82 * u, EQY = top + 134 * u, LY = top + 214 * u, fs = Math.max(15, Math.min(23, 19 * u));
  const x0 = X(0), x1 = X(1), xva = X(v.va), xval = X(v.value);
  const fracSVG = (cx, cy, n, d, size, col, g) => { const gg = el("g", {}, g); txt(cx, cy - size * .55, String(n), size, col, gg, { "font-weight":800 }); el("line", { x1:cx - size * .5 * Math.max(1, String(Math.max(Math.abs(n), d)).length * .6), y1:cy, x2:cx + size * .5 * Math.max(1, String(Math.max(Math.abs(n), d)).length * .6), y2:cy, stroke:col, "stroke-width":2.2 }, gg); txt(cx, cy + size * .6, String(d), size, col, gg, { "font-weight":800 }); return gg; };
  const showBars = !gated && (k >= 1 || settled), opB = settled || k > 1 ? 1 : k === 1 ? t : 0;
  const bar = (y, den, count, col, op) => {
    const g = el("g", { opacity:op });
    el("rect", { x:x0, y, width:x1 - x0, height:BH, rx:6, fill:"#fff", stroke:C.frame, "stroke-width":2 }, g);
    for(let i = 1; i < den; i++){ const x = x0 + (x1 - x0) * i / den; el("line", { x1:x, y1:y + 2, x2:x, y2:y + BH - 2, stroke:C.faint, "stroke-width":2 }, g); }
    el("rect", { x:x0, y, width:(x1 - x0) * count / den, height:BH, rx:6, fill:col, "fill-opacity":.8 }, g);
    for(let i = 1; i < count; i++){ const x = x0 + (x1 - x0) * i / den; el("line", { x1:x, y1:y + 3, x2:x, y2:y + BH - 3, stroke:"#fff", "stroke-width":2.4 }, g); }
    return g;
  };
  if(showBars){
    bar(YA, q.b, q.a, C.a, opB); bar(YB, q.d, q.c, add ? C.b : C.take, opB);
    const g = el("g", { opacity:opB });
    fracSVG(L0 - 34, YA + BH / 2, q.a, q.b, fs * .7, C.a, g); fracSVG(L0 - 34, YB + BH / 2 + 4, q.c, q.d, fs * .7, add ? C.b : C.take, g);
    txt(L0 - 76, (YA + YB + BH) / 2, add ? "+" : "−", fs * 1.2, C.line, g, { "font-weight":800 });
  }
  /* the renamed pieces drop onto one bar */
  const showJoin = !gated && (k >= 2 || settled), uj = settled || k > 2 ? 1 : k === 2 ? t : 0;
  if(showJoin){
    el("rect", { x:x0, y:YS, width:x1 - x0, height:BH, rx:6, fill:"none", stroke:C.frame, "stroke-width":2, opacity:uj });
    if(amax === 2) el("rect", { x:x1, y:YS, width:X(2) - x1, height:BH, rx:6, fill:"none", stroke:C.frame, "stroke-width":2, "stroke-dasharray":"3 5", opacity:uj });
    if(amin === -1) el("rect", { x:X(-1), y:YS, width:x0 - X(-1), height:BH, rx:6, fill:"none", stroke:C.frame, "stroke-width":2, "stroke-dasharray":"3 5", opacity:uj });
    const seg = (xa, xb, y, col, parts) => { const g = el("g", {}); el("rect", { x:xa, y, width:Math.max(0, xb - xa), height:BH, rx:6, fill:col, "fill-opacity":.8 }, g); for(let i = 1; i < parts; i++){ const x = xa + (xb - xa) * i / parts; el("line", { x1:x, y1:y + 3, x2:x, y2:y + BH - 3, stroke:"#fff", "stroke-width":2.4 }, g); } return g; };
    const e = uj * uj * (3 - 2 * uj);
    seg(x0, xva, YA + (YS - YA) * e, C.a, v.A);
    if(add){ const dx = (xva - x0) * e; seg(x0 + dx, x0 + dx + (xval - xva), YB + (YS - YB) * e, C.b, v.C); }
    else { const xs = xval + (x0 - xval) * (1 - e), ys = YB + (YS - YB) * e; const g = seg(xs, xs + (xva - xval), ys, C.take, v.C); g.setAttribute("opacity", .55); }
    const ge = el("g", { opacity:Math.max(0, uj * 2 - 1) });
    if(v.A > 0) fracSVG(x0 + (xva - x0) / 2, EQY, v.A, v.D, fs * .9, C.a, ge);
    if(v.C > 0){ const cx = add ? (xva + xval) / 2 : (xva + xval) / 2; if(Math.abs(xval - xva) > 40) fracSVG(cx, EQY, v.C, v.D, fs * .9, add ? C.b : C.take, ge); }
    /* the common partition on the line */
    const gT = el("g", { opacity:uj });
    for(let i = Math.round(amin * v.D) + 1; i < Math.round(amax * v.D); i++){ if(i % v.D === 0) continue; const x = X(i / v.D); el("line", { x1:x, y1:LY - 11, x2:x, y2:LY + 11, stroke:C.faint, "stroke-width":2 }, gT); }
  }
  /* the number line */
  el("line", { x1:L0, y1:LY, x2:R0, y2:LY, stroke:C.line, "stroke-width":4, "stroke-linecap":"round" });
  const endT = x => el("line", { x1:x, y1:LY - 20, x2:x, y2:LY + 20, stroke:C.line, "stroke-width":5, "stroke-linecap":"round" });
  endT(L0); endT(x1);
  if(amin === -1){ endT(x0); txt(L0, LY + 40, "−1", fs, C.line, null, { "font-weight":800 }); txt(x0, LY + 40, "0", fs, C.line, null, { "font-weight":800 }); }
  else txt(L0, LY + 40, "0", fs, C.line, null, { "font-weight":800 });
  txt(x1, LY + 40, "1", fs, C.line, null, { "font-weight":800 });
  if(amax === 2){ endT(X(2)); txt(X(2), LY + 40, "2", fs, C.line, null, { "font-weight":800 }); }
  if(showBars){
    el("line", { x1:xval, y1:LY - 18, x2:xval, y2:LY + 12, stroke:C.target, "stroke-width":4.5, "stroke-linecap":"round", opacity:opB });
    const near = [L0, x0, x1, X(2)].some(p => Math.abs(p - xval) < 40), ly = LY + (near ? 82 : 52);
    if(settled){ el("circle", { cx:xval, cy:LY, r:9, fill:"#fff", stroke:C.target, "stroke-width":4.5 }); fracSVG(xval, ly, v.S, v.D, fs, C.target); }
    else txt(xval, ly, "?", fs * 1.3, C.target, null, { "font-weight":900, opacity:opB });
  }
  /* the estimate */
  if(it.est != null || gated){
    const ev = it.est == null ? (amin + amax) / 2 : it.est, px = X(ev), g = el("g", { opacity:gated ? 1 : .45 });
    el("line", { x1:px, y1:LY - 16, x2:px, y2:LY + 16, stroke:C.est, "stroke-width":3.5, "stroke-linecap":"round" }, g);
    el("path", { d:`M ${px} ${LY + 8} l -11 20 l 22 0 Z`, fill:C.est, stroke:"#fff", "stroke-width":2 }, g);
  }
  if(gated){
    const hit = el("rect", { x:L0 - 20, y:LY - 90, width:R0 - L0 + 40, height:170, fill:"transparent", style:"cursor:ew-resize" });
    const toV = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * w; return Math.max(amin, Math.min(amax, amin + (x - L0) / (R0 - L0) * (amax - amin))); };
    const set = e => { it.est = toV(e); ctx.gateReady(); ctx.redraw(); };
    hit.addEventListener("pointerdown", e => { e.preventDefault(); set(e); const mv = ev => set(ev), up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); }; window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); });
  }
}

QuizFrame({
  tool:"adding-subtracting-fractions-student-quiz", title:"Adding and Subtracting Fractions", mastery:"adding-subtracting-fractions", topic:"fdp",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy", "hot"],
  lang:{ key:"mmt-asf-lang", codes:["en", "ar", "fa"] },
  levelSub:{ en:"Ten questions. Rename the pieces so they match, then add or take away. On Sweet, Mild and Medium you estimate first, then the bars on the right are a model — press <b>Show me</b>. It never gives you the answer.",
    ar:"عشرة أسئلة. أعد تسمية الأجزاء حتى تتطابق، ثم اجمع أو اطرح. في المستويات الأولى تقدّر أولاً، ثم الأشرطة نموذج — اضغط «أرني».",
    fa:"ده سؤال. تکه‌ها را هم‌ارز کن تا هم‌اندازه شوند، بعد جمع یا تفریق کن. در سطح‌های اول اول تخمین می‌زنی، بعد نوارها یک مدل‌اند — «نشانم بده» را بزن." },
  buildPaper,
  cats:{ "asf-same":{ en:"Same denominators", ar:"مقامات متساوية", fa:"مخرج‌های یکسان" }, "asf-related":{ en:"Related denominators", ar:"مقامات مترابطة", fa:"مخرج‌های مرتبط" }, "asf-unrelated":{ en:"Unrelated denominators", ar:"مقامات غير مترابطة", fa:"مخرج‌های نامرتبط" }, "asf-coprime":{ en:"Nothing shared", ar:"لا شيء مشترك", fa:"بدون عامل مشترک" }, "asf-rename":{ en:"Renaming", ar:"إعادة التسمية", fa:"هم‌ارزسازی" }, "asf-mistake":{ en:"Spot the mistake", ar:"اكتشف الخطأ", fa:"اشتباه را پیدا کن" } },
  board:{
    show:it => !!it.model,
    tag:() => ({ en:"Bars and number line", ar:"أشرطة وخط أعداد", fa:"نوار و خط اعداد" }),
    steps:() => [{ en:"Your estimate", ar:"تقديرك", fa:"تخمین تو" }, { en:"The bars", ar:"الأشرطة", fa:"نوارها" }, { en:"Rename the pieces", ar:"أعد تسمية الأجزاء", fa:"هم‌ارزسازی تکه‌ها" }],
    dur:(it, k) => k === 2 ? 1300 : 800, draw
  },
  hint:it => it.step.cat === "asf-mistake" || it.step.cat === "asf-rename" ? null : derived(it.fq).value < 0 ? T.hintNeg : T.hint,
  facets:S => { const out = []; S.items.forEach(it => { if(it.estOff != null) out.push("estimate:" + (it.estOff < .1 ? "close" : it.estOff < .2 ? "near" : "far")); if(it.usedReveal) out.push("usedRenameReveal"); out.push("op:" + it.fq.op); if(it.fq.improper) out.push("improper"); if(it.fq.negative) out.push("negative"); }); return [...new Set(out)]; }
});
})();
