/* =====================================================================
   FRACTIONS ON THE NUMBER LINE — STUDENT QUIZ (rebuilt 2026-12-01, shared quiz frame)
   Replaces the 8-stage "Fractions Number Line Quiz" guided activity and folds in
   the Fraction Thinking Explorer. Same ideas — a fraction is a number with a
   place on the line; equivalent fractions share a point; there is always room
   for another fraction; a fraction is a division; some decimals stop and some
   recur — now as ten marked questions a level, with the number line as a model.
   English, Arabic and Farsi (the chosen language on top, English beneath; maths
   and numerals stay Western and left to right).

   The model never says the answer. Show me cuts the whole into equal parts and
   names ONE part; the student counts. A wrong first answer plays it to the end.
     Sweet   halves to eighths, every part marked: place a fraction, name a point,
             rename (1/2 = ?/4), unit fractions, sharing pizzas.
     Mild    to twelfths, the line cut finer than the fraction: place 2/3 on sixths,
             name 9/12 (3/4 counts too), squeeze one in between, past one whole.
     Medium  no marks on the line: estimate where it sits; mixed numbers to 3;
             between 0.3 and 0.4; order three; does the decimal stop?
     Spicy   no line at all: rename backwards, compare 5/8 and 7/12, which decimal
             stops, how many fractions fit between two.
   The tool name and registry id are the old quiz's, so old results keep their name.
   ===================================================================== */
(() => {
"use strict";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
const lcm = (a, b) => a / (gcd(a, b) || 1) * b;
const eq = s => `<span class="eq">${s}</span>`;
const fr = (n, d) => d === 1 ? String(n) : `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
const mixed = (n, d) => { const w = Math.floor(n / d), r = n - w * d; return r === 0 ? String(w) : (w ? w + " " : "") + fr(r, d); };
const simp = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const fillT = (o, v) => { const r = {}; for(const k in o) r[k] = String(o[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] != null ? v[x] : m); return r; };
const join3 = (a, b) => ({ en:a.en + " " + b.en, ar:a.ar + " " + b.ar, fa:a.fa + " " + b.fa });
function primeFactors(n){ const out = []; for(let p = 2; n > 1; p++) while(n % p === 0){ out.push(p); n /= p; } return out; }
function stops(n, d){ const [, dd] = simp(n, d); return primeFactors(dd).every(p => p === 2 || p === 5); }
/* the decimal, with a recurring tail shown as … */
function decStr(n, d){
  const [a, b] = simp(n, d); let w = Math.floor(a / b), r = a - w * b, out = "", seen = new Map();
  while(r && out.length < 12){ if(seen.has(r)) break; seen.set(r, out.length); r *= 10; out += Math.floor(r / b); r %= b; }
  if(!r) return w + (out ? "." + out : "");
  const start = seen.get(r), rep = out.slice(start);
  let digits = out; while(digits.length < Math.max(5, start + 2 * rep.length)) digits += rep[(digits.length - start) % rep.length];
  return w + "." + digits.slice(0, Math.max(5, start + 2 * rep.length)) + "…";
}

/* ---------------------------------------------------------- words (EN / AR / FA) */
const T = {
  place:{ en:"Click where {f} sits on the number line.", ar:"انقر حيث يقع {f} على خط الأعداد.", fa:"جای {f} را روی خط اعداد کلیک کن." },
  placeEst:{ en:"There are no marks to count. Estimate: click where {f} sits.", ar:"لا توجد علامات للعدّ. قدّر: انقر حيث يقع {f}.", fa:"علامتی برای شمردن نیست. تخمین بزن: جای {f} را کلیک کن." },
  name:{ en:"What fraction is marked on the number line?", ar:"ما الكسر المحدَّد على خط الأعداد؟", fa:"چه کسری روی خط اعداد مشخص شده است؟" },
  nameAny:{ en:"What fraction is marked? Any equivalent fraction counts.", ar:"ما الكسر المحدَّد؟ أي كسر مكافئ مقبول.", fa:"چه کسری مشخص شده؟ هر کسر هم‌ارز قبول است." },
  nameMix:{ en:"What number is marked? Write it as a mixed number or a fraction.", ar:"ما العدد المحدَّد؟ اكتبه عدداً كسرياً أو كسراً.", fa:"چه عددی مشخص شده؟ آن را به‌صورت عدد مخلوط یا کسر بنویس." },
  equiv:{ en:"The point stays where it is. Rename it with {D} on the bottom.", ar:"النقطة تبقى في مكانها. أعد تسميتها بمقام {D}.", fa:"نقطه سر جایش می‌ماند. آن را با مخرج {D} نام‌گذاری کن." },
  equivPlain:{ en:"Fill the gap so the two fractions are equal.", ar:"املأ الفراغ ليصبح الكسران متساويين.", fa:"جای خالی را پر کن تا دو کسر برابر شوند." },
  between:{ en:"Write a fraction between {lo} and {hi}.", ar:"اكتب كسراً يقع بين {lo} و {hi}.", fa:"کسری بین {lo} و {hi} بنویس." },
  bigger:{ en:"Which is larger?", ar:"أيهما أكبر؟", fa:"کدام بزرگ‌تر است؟" },
  equal:{ en:"They are equal", ar:"متساويان", fa:"برابرند" },
  order:{ en:"Which list goes from smallest to largest?", ar:"أي قائمة مرتبة من الأصغر إلى الأكبر؟", fa:"کدام فهرست از کوچک به بزرگ مرتب است؟" },
  share:{ en:"{a} pizzas are shared equally among {b} people. What fraction of a pizza does each person get?", ar:"تُقسَم {a} بيتزا بالتساوي على {b} أشخاص. ما الكسر من البيتزا الذي يحصل عليه كل شخص؟", fa:"{a} پیتزا به‌طور مساوی بین {b} نفر تقسیم می‌شود. هر نفر چه کسری از یک پیتزا می‌گیرد؟" },
  divide:{ en:"Write {s} as a fraction or a mixed number.", ar:"اكتب {s} في صورة كسر أو عدد كسري.", fa:"{s} را به‌صورت کسر یا عدد مخلوط بنویس." },
  recur:{ en:"Written as a decimal, does {f} stop, or go on forever?", ar:"عند كتابة {f} كعدد عشري، هل ينتهي أم يستمر إلى الأبد؟", fa:"وقتی {f} را اعشاری بنویسی، تمام می‌شود یا تا بی‌نهایت ادامه دارد؟" },
  stopsO:{ en:"It stops", ar:"ينتهي", fa:"تمام می‌شود" },
  foreverO:{ en:"It goes on forever (it recurs)", ar:"يستمر إلى الأبد (دوري)", fa:"تا بی‌نهایت ادامه دارد (متناوب است)" },
  recurWhich:{ en:"Which fraction has a decimal that stops?", ar:"أي كسر عدده العشري ينتهي؟", fa:"اعشارِ کدام کسر تمام می‌شود؟" },
  density:{ en:"How many fractions are there between {lo} and {hi}?", ar:"كم كسراً يوجد بين {lo} و {hi}؟", fa:"بین {lo} و {hi} چند کسر وجود دارد؟" },
  dNone:{ en:"None", ar:"لا يوجد", fa:"هیچ" }, dOne:{ en:"Exactly one", ar:"واحد فقط", fa:"دقیقاً یکی" },
  dFew:{ en:"A few", ar:"عدد قليل", fa:"چند تا" }, dInf:{ en:"Infinitely many", ar:"عدد لا نهائي", fa:"بی‌نهایت" },
  /* why lines */
  wPlace:{ en:"Cut the whole into {d} equal parts. Count {n} parts from 0: that is {f}.", ar:"قسّم الواحد إلى {d} أجزاء متساوية. عُدّ {n} أجزاء من 0: هذا هو {f}.", fa:"یک کامل را {d} بخش مساوی کن. از 0، {n} بخش بشمار: این {f} است." },
  wPlaceFine:{ en:"The line is cut into {D} parts. {f} = {g}, so count {m} of them from 0.", ar:"الخط مقسوم إلى {D} أجزاء. {f} = {g}، فعُدّ {m} منها من 0.", fa:"خط به {D} بخش تقسیم شده. {f} = {g}، پس از 0، {m} تا از آن‌ها بشمار." },
  wName:{ en:"Each whole has {D} equal parts and the point is {n} parts from 0: {f}.", ar:"في كل واحد {D} أجزاء متساوية، والنقطة على بُعد {n} أجزاء من 0: {f}.", fa:"هر کامل {D} بخش مساوی دارد و نقطه {n} بخش از 0 فاصله دارد: {f}." },
  wEquiv:{ en:"Each {u} is cut into {k}, so {a} parts become {a} × {k} = {m} parts: {f}.", ar:"كل {u} يُقسَم إلى {k}، فتصبح {a} أجزاء {a} × {k} = {m} جزءاً: {f}.", fa:"هر {u} به {k} قسمت می‌شود، پس {a} بخش می‌شود {a} × {k} = {m} بخش: {f}." },
  wEquivBack:{ en:"{D} ÷ {d} = {k}, and {N} ÷ {k} = {n}: {f}.", ar:"{D} ÷ {d} = {k}، و {N} ÷ {k} = {n}: {f}.", fa:"{D} ÷ {d} = {k}، و {N} ÷ {k} = {n}: {f}." },
  wBetween:{ en:"With the same bottom, {lo} = {loR} and {hi} = {hiR}. {ex} is in between — and so are many others.", ar:"بالمقام نفسه، {lo} = {loR} و {hi} = {hiR}. الكسر {ex} يقع بينهما — وكسور كثيرة أخرى.", fa:"با یک مخرج، {lo} = {loR} و {hi} = {hiR}. {ex} بین آن‌هاست — و کسرهای زیاد دیگری هم." },
  wCompare:{ en:"With the same bottom, {f1} = {r1} and {f2} = {r2}, so {big} is larger.", ar:"بالمقام نفسه، {f1} = {r1} و {f2} = {r2}، إذن {big} أكبر.", fa:"با یک مخرج، {f1} = {r1} و {f2} = {r2}، پس {big} بزرگ‌تر است." },
  wUnit:{ en:"Cut a whole into {d1} parts and each part is bigger than when it is cut into {d2}. So {big} is larger.", ar:"إذا قُسِّم الواحد إلى {d1} أجزاء يكون كل جزء أكبر منه عند تقسيمه إلى {d2}. إذن {big} أكبر.", fa:"اگر یک کامل را {d1} بخش کنی، هر بخش بزرگ‌تر از وقتی است که آن را {d2} بخش کنی. پس {big} بزرگ‌تر است." },
  wShare:{ en:"Cut every pizza into {b} pieces. Each person takes one piece from each pizza: {a} pieces of {u} = {f}. So {a} ÷ {b} = {f}.", ar:"قسّم كل بيتزا إلى {b} قطع. يأخذ كل شخص قطعة من كل بيتزا: {a} قطع من {u} = {f}. إذن {a} ÷ {b} = {f}.", fa:"هر پیتزا را {b} تکه کن. هر نفر از هر پیتزا یک تکه برمی‌دارد: {a} تکهٔ {u} = {f}. پس {a} ÷ {b} = {f}." },
  wDivide:{ en:"{a} ÷ {b} = {f}. {b} goes into {a} {w} times with {r} left over, so it is {m}.", ar:"{a} ÷ {b} = {f}. يدخل {b} في {a} {w} مرات والباقي {r}، إذن هو {m}.", fa:"{a} ÷ {b} = {f}. {b} در {a}، {w} بار می‌رود و {r} باقی می‌ماند، پس می‌شود {m}." },
  wRecur:{ en:"{f} = {dec}. In simplest form the bottom is {d} = {pf}. A decimal stops only when the bottom has no prime factors except 2 and 5.", ar:"{f} = {dec}. في أبسط صورة المقام {d} = {pf}. ينتهي العدد العشري فقط عندما لا يكون للمقام عوامل أولية غير 2 و 5.", fa:"{f} = {dec}. در ساده‌ترین شکل، مخرج {d} = {pf} است. اعشار فقط وقتی تمام می‌شود که مخرج عامل اولی جز 2 و 5 نداشته باشد." },
  wDensity:{ en:"You can always cut into smaller parts and fit another fraction in: between {lo} and {hi} there are infinitely many.", ar:"يمكنك دائماً التقسيم إلى أجزاء أصغر ووضع كسر آخر بينهما: بين {lo} و {hi} يوجد عدد لا نهائي.", fa:"همیشه می‌توانی به بخش‌های کوچک‌تر تقسیم کنی و کسر دیگری میانشان جا دهی: بین {lo} و {hi} بی‌نهایت کسر هست." },
  wOrder:{ en:"As decimals: {list}.", ar:"كأعداد عشرية: {list}.", fa:"به‌صورت اعشاری: {list}." },
  /* nudges and hints */
  nNotD:{ en:"That is equal — now write it with {D} on the bottom.", ar:"هذا مساوٍ — اكتبه الآن بمقام {D}.", fa:"برابر است — حالا با مخرج {D} بنویس." },
  nEnds:{ en:"That is one of the ends. Find one strictly in between.", ar:"هذا أحد الطرفين. أوجد كسراً بينهما تماماً.", fa:"این یکی از دو سر است. کسری دقیقاً بینشان پیدا کن." },
  hPick:{ en:"Click the number line to put your point. <b>Show me</b> cuts the whole into equal parts.", ar:"انقر على خط الأعداد لتضع نقطتك. <b>أرني</b> يقسّم الواحد إلى أجزاء متساوية.", fa:"روی خط اعداد کلیک کن تا نقطه‌ات را بگذاری. <b>نشانم بده</b> یک کامل را به بخش‌های مساوی تقسیم می‌کند." },
  hFrac:{ en:"Type the top and the bottom. Any equivalent fraction counts.", ar:"اكتب البسط والمقام. أي كسر مكافئ مقبول.", fa:"صورت و مخرج را بنویس. هر کسر هم‌ارز قبول است." },
  hMixed:{ en:"A whole number in the first box makes a mixed number. Any equivalent counts.", ar:"عدد صحيح في المربع الأول يجعله عدداً كسرياً. أي كسر مكافئ مقبول.", fa:"یک عدد صحیح در خانهٔ اول آن را عدد مخلوط می‌کند. هر هم‌ارزی قبول است." },
  hBetween:{ en:"Stuck? Rename both with the same bottom — then make the bottom bigger still.", ar:"عالق؟ أعد تسمية الكسرين بالمقام نفسه — ثم كبّر المقام أكثر.", fa:"گیر کردی؟ هر دو را با یک مخرج بنویس — بعد مخرج را بزرگ‌تر کن." },
  /* model captions */
  cWhole:{ en:"The whole", ar:"الواحد الكامل", fa:"یک کامل" },
  cWholes:{ en:"The wholes", ar:"الواحدات", fa:"کامل‌ها" },
  cParts:{ en:"{d} equal parts", ar:"{d} أجزاء متساوية", fa:"{d} بخش مساوی" },
  cPartsEach:{ en:"{d} equal parts in each whole", ar:"{d} أجزاء متساوية في كل واحد", fa:"{d} بخش مساوی در هر کامل" },
  cOne:{ en:"One part", ar:"جزء واحد", fa:"یک بخش" },
  cPoint:{ en:"The point", ar:"النقطة", fa:"نقطه" },
  cCut:{ en:"Cut each part into {k}", ar:"قسّم كل جزء إلى {k}", fa:"هر بخش را {k} قسمت کن" },
  cSmall:{ en:"One small part", ar:"جزء صغير واحد", fa:"یک بخش کوچک" },
  cTwo:{ en:"The two numbers", ar:"العددان", fa:"دو عدد" },
  cSame:{ en:"Same bottom", ar:"المقام نفسه", fa:"مخرج یکسان" },
  cFiner:{ en:"Cut finer", ar:"قسّم أصغر", fa:"ریزتر تقسیم کن" },
  cTwoWholes:{ en:"Two equal wholes", ar:"واحدان متساويان", fa:"دو کامل هم‌اندازه" },
  cCutInto:{ en:"Cut into {d}", ar:"قسّم إلى {d}", fa:"به {d} بخش" },
  cPizzas:{ en:"The pizzas", ar:"البيتزا", fa:"پیتزاها" },
  cCutEach:{ en:"Cut each into {b}", ar:"قسّم كل واحدة إلى {b}", fa:"هر کدام را {b} قسمت کن" },
  cFromEach:{ en:"One piece from each", ar:"قطعة من كل واحدة", fa:"یک تکه از هر کدام" },
  tag:{ en:"Number line", ar:"خط الأعداد", fa:"خط اعداد" },
  tagBars:{ en:"Fraction bars", ar:"أشرطة الكسور", fa:"نوارهای کسری" },
  tagShare:{ en:"Sharing", ar:"التوزيع", fa:"تقسیم کردن" },
  answer:{ en:"Answer", ar:"الإجابة", fa:"پاسخ" },
  yourPoint:{ en:"Your point", ar:"نقطتك", fa:"نقطهٔ تو" }
};
const F = (n, d) => eq(fr(n, d));
const Fm = (n, d) => eq(mixed(n, d));

/* ---------------------------------------------------------- the question makers */
const PROPER = d => { const n = R(1, d - 1); return [n, d]; };
function seenKey(seen, k){ if(seen.has(k)) return true; seen.add(k); return false; }

function qPlace(level, seen){
  if(level === "sweet"){
    for(let t = 0; t < 200; t++){ const d = pick([2, 3, 4, 5, 6, 8]), n = R(1, d - 1); if(seenKey(seen, "p" + n + "/" + d)) continue;
      return placeItem(level, n, d, { a:0, b:1, ticks:d, snap:d }); }
  }
  if(level === "mild"){
    for(let t = 0; t < 200; t++){ const [d, m] = pick([[3, 6], [3, 9], [4, 8], [4, 12], [5, 10], [3, 12], [6, 12], [2, 8]]), n = R(1, d - 1); if(gcd(n, d) !== 1 || seenKey(seen, "p" + n + "/" + d)) continue;
      return placeItem(level, n, d, { a:0, b:1, ticks:m, snap:m }); }
  }
  /* medium: no marks; an estimate within a small band. One in three goes past the whole. */
  seen.placeN = (seen.placeN || 0) + 1;
  const past = seen.placeN === 2;
  for(let t = 0; t < 200; t++){
    if(past){ const d = pick([3, 4, 5]), n = R(d + 1, 3 * d - 1); if(n % d === 0 || seenKey(seen, "p" + n + "/" + d)) continue;
      return placeItem(level, n, d, { a:0, b:3, ticks:0, snap:0, tol:.1 }); }
    const d = pick([3, 4, 5, 6, 8, 10]), n = R(1, d - 1); if(gcd(n, d) !== 1 || seenKey(seen, "p" + n + "/" + d)) continue;
    return placeItem(level, n, d, { a:0, b:1, ticks:0, snap:0, tol:.04 });
  }
}
function placeItem(level, n, d, sc){
  const D = sc.snap || d, m = n * D / d;
  const fmt = v => { if(!sc.snap) return "✓"; const k = Math.round(v * sc.snap); const [a, b] = [k, sc.snap]; return k === 0 ? "0" : k % sc.snap === 0 ? String(k / sc.snap) : a + "/" + b; };
  const it = { kind:"place", level, model:true, q:fillT(sc.snap ? T.place : T.placeEst, { f:n > d ? Fm(n, d) + " (" + F(n, d) + ")" : F(n, d) }),
    sc:Object.assign({ type:"line", n, d, val:n / d, parts:d, one:d }, sc),
    step:{ t:"pick", cat:"fl-place", lab:T.yourPoint, ans:n / d, tol:sc.tol || 1e-6, fmt,
      why:() => sc.snap && sc.snap !== d ? fillT(T.wPlaceFine, { D:sc.snap, f:F(n, d), g:F(m, D), m }) : fillT(T.wPlace, { d, n, f:F(n, d) }) } };
  return it;
}

function qName(level, seen, opts){
  opts = opts || {};
  for(let t = 0; t < 300; t++){
    let D, N, W = 1;
    if(level === "sweet"){ D = pick([3, 4, 5, 6, 8]); N = R(1, D - 1); }
    else if(opts.past){ D = pick([2, 3, 4, 5]); W = level === "mild" ? 2 : 3; N = R(D + 1, W * D - 1); if(N % D === 0) continue; }
    else { D = pick([6, 8, 9, 10, 12]); N = R(2, D - 1); if(gcd(N, D) === 1) continue; }
    if(seenKey(seen, "n" + N + "/" + D)) continue;
    const [sn, sd] = simp(N, D), past = N > D;
    return { kind:"name", level, model:true, q:past ? T.nameMix : level === "sweet" ? T.name : T.nameAny,
      sc:{ type:"line", a:0, b:W, ticks:D, parts:D, one:D, point:N / D, pointN:N, pointD:D },
      step:{ t:"num", cat:"fl-name", fields:[{ lab:eq("?" + " ="), ans:N / D, kind:"frac", mixed:past, big:true, right:[sn, sd] }],
        why:() => { const w = fillT(T.wName, { D, n:N, f:F(N, D) }); if(sn !== N || past){ const extra = past ? Fm(N, D) : F(sn, sd); return { en:w.en.replace(/\.$/, "") + " = " + extra + ".", ar:w.ar.replace(/\.$/, "") + " = " + extra + ".", fa:w.fa.replace(/\.$/, "") + " = " + extra + "." }; } return w; } } };
  }
}

function qEquiv(level, seen, back){
  for(let t = 0; t < 300; t++){
    let a, b, k;
    if(level === "sweet"){ [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]); k = R(2, 3); }
    else if(level === "mild"){ [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]]); k = R(2, 4); if(b * k > 20) continue; }
    else { [a, b] = pick([[2, 7], [3, 7], [4, 9], [5, 8], [3, 8], [7, 9], [5, 6], [4, 11], [5, 12]]); k = R(3, 6); }
    if(seenKey(seen, "e" + a + "/" + b)) continue;
    const D = b * k, m = a * k;
    if(back){
      return { kind:"equiv", level, model:false, q:T.equivPlain,
        step:{ t:"num", cat:"fl-equiv", fields:[{ lab:eq(fr(m, D) + " ="), ans:a, unit:eq("/ " + b), right:String(a), big:true }],
          why:() => fillT(T.wEquivBack, { D, d:b, k, N:m, n:a, f:eq(fr(m, D) + " = " + fr(a, b)) }) } };
    }
    return { kind:"equiv", level, model:true, q:fillT(T.equiv, { D }),
      sc:{ type:"line", a:0, b:1, ticks:b, parts:b, finer:D, one:D, point:a / b, pointN:a, pointD:b, labelPoint:true },
      step:{ t:"num", cat:"fl-equiv", fields:[{ lab:eq(fr(a, b) + " ="), ans:m, unit:eq("/ " + D), right:String(m), big:true }],
        why:() => fillT(T.wEquiv, { u:F(1, b), k, a, m, f:eq(fr(a, b) + " = " + fr(m, D)) }) } };
  }
}

function qBetween(level, seen, flavour){
  for(let t = 0; t < 300; t++){
    let lo, hi, W = 1, tick = 0, finer = 0, loS, hiS;
    if(flavour === "easy"){ const d = pick([4, 5, 6, 8]), n = R(1, d - 3); lo = [n, d]; hi = [n + 2, d]; tick = d; finer = 2 * d; }
    else if(flavour === "adjacent"){ const d = pick([3, 4, 5, 6]), n = R(1, d - 2); lo = [n, d]; hi = [n + 1, d]; tick = d; finer = 2 * d; }
    else if(flavour === "decimal"){ const n = R(1, 8); lo = [n, 10]; hi = [n + 1, 10]; loS = "0." + n; hiS = "0." + (n + 1); tick = 10; finer = 20; }
    else if(flavour === "unlike"){ [lo, hi] = pick([[[1, 3], [1, 2]], [[1, 4], [1, 3]], [[2, 5], [1, 2]], [[1, 2], [2, 3]], [[2, 3], [3, 4]], [[3, 5], [2, 3]]]); tick = 0; finer = 2 * lcm(lo[1], hi[1]); }
    else { [lo, hi] = pick([[[2, 7], [1, 3]], [[3, 8], [2, 5]], [[4, 9], [1, 2]], [[5, 7], [3, 4]], [[2, 9], [1, 4]], [[5, 11], [1, 2]]]); }
    if(seenKey(seen, "b" + lo + hi)) continue;
    const lv = lo[0] / lo[1], hv = hi[0] / hi[1], C = lcm(lo[1], hi[1]);
    let E = C, ln = lo[0] * C / lo[1], hn = hi[0] * C / hi[1]; while(hn - ln < 2){ E *= 2; ln *= 2; hn *= 2; }
    const ex = simp(ln + 1, E);
    const loH = loS ? eq(loS) : F(lo[0], lo[1]), hiH = hiS ? eq(hiS) : F(hi[0], hi[1]);
    const it = { kind:"between", level, model:level !== "spicy", q:fillT(T.between, { lo:loH, hi:hiH }),
      step:{ t:"num", cat:"fl-between", fields:[{ lab:eq("?" + " ="), ans:(lv + hv) / 2, kind:"frac", mixed:false, big:true, right:ex,
        check:r => { if(Math.abs(r.value - lv) < 1e-9 || Math.abs(r.value - hv) < 1e-9) return { nudge:T.nEnds }; return r.value > lv + 1e-9 && r.value < hv - 1e-9; } }],
        why:() => fillT(T.wBetween, { lo:loH, hi:hiH, loR:F(lo[0] * E / lo[1], E), hiR:F(hi[0] * E / hi[1], E), ex:F(ex[0], ex[1]) }) } };
    if(it.model) it.sc = { type:"line", a:0, b:W, ticks:tick, parts:0, finer, lo:lv, hi:hv, loLab:loS || null, hiLab:hiS || null, loF:lo, hiF:hi };
    return it;
  }
}

function qCompare(level, seen, flavour){
  for(let t = 0; t < 300; t++){
    let A, B;
    if(flavour === "unit"){ const [x, y] = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 2); A = [1, x]; B = [1, y]; }
    else if(flavour === "sameTop"){ const n = R(2, 4), x = R(n + 1, 9); let y = R(n + 1, 9); if(y === x || gcd(n, x) !== 1 || gcd(n, y) !== 1) continue; A = [n, x]; B = [n, y]; }
    else { [A, B] = shuffle(pick([[[5, 8], [7, 12]], [[4, 9], [5, 11]], [[3, 4], [5, 7]], [[2, 3], [5, 8]], [[7, 10], [2, 3]], [[5, 6], [7, 9]], [[3, 5], [4, 7]]])); }
    if(A[0] * B[1] === B[0] * A[1]) continue;
    if(seenKey(seen, "c" + A + B)) continue;
    const av = A[0] / A[1], bv = B[0] / B[1], big = av > bv ? A : B, small = av > bv ? B : A, C = lcm(A[1], B[1]);
    const opts = [{ h:F(A[0], A[1]), ok:av > bv }, { h:F(B[0], B[1]), ok:bv > av }, { h:T.equal, ok:false }];
    const it = { kind:"compare", level, model:level !== "spicy" && level !== "medium", q:T.bigger,
      step:{ t:"mc", cat:"fl-compare", opts, two:false,
        why:() => flavour === "unit" ? fillT(T.wUnit, { d1:big[1], d2:small[1], big:F(big[0], big[1]) }) :
          fillT(T.wCompare, { f1:F(A[0], A[1]), r1:F(A[0] * C / A[1], C), f2:F(B[0], B[1]), r2:F(B[0] * C / B[1], C), big:F(big[0], big[1]) }) } };
    it.ask = { en:eq(fr(A[0], A[1])) + " or " + eq(fr(B[0], B[1])), ar:eq(fr(A[0], A[1])) + " أم " + eq(fr(B[0], B[1])), fa:eq(fr(A[0], A[1])) + " یا " + eq(fr(B[0], B[1])) };
    if(it.model) it.sc = { type:"bars", A, B };
    return it;
  }
}

function qOrder(level, seen, count){
  const pools = count === 3 ? [[[3, 8], [1, 2], [3, 5]], [[2, 7], [1, 2], [2, 3]], [[3, 10], [1, 3], [2, 5]], [[2, 9], [1, 4], [1, 3]], [[3, 7], [1, 2], [4, 7]], [[5, 12], [1, 2], [3, 5]]]
    : [[[3, 4], [2, 3], [5, 8], [7, 4]], [[1, 2], [4, 9], [5, 9], [6, 5]], [[3, 5], [5, 8], [2, 3], [9, 8]], [[7, 10], [2, 3], [3, 4], [5, 4]], [[2, 5], [3, 8], [1, 3], [4, 3]]];
  for(let t = 0; t < 50; t++){
    const set = pick(pools); if(seenKey(seen, "o" + set)) continue;
    const sorted = set.slice().sort((x, y) => x[0] / x[1] - y[0] / y[1]);
    const txt = l => l.map(f => fr(f[0], f[1])).join(",&ensp;");
    const wrongs = [sorted.slice().reverse(), set.slice().sort((x, y) => x[1] - y[1]), set.slice().sort((x, y) => y[1] - x[1]), set.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1])];
    const opts = [{ h:eq(txt(sorted)), ok:true }]; const keys = new Set([txt(sorted)]);
    for(const w of wrongs){ const k = txt(w); if(!keys.has(k)){ keys.add(k); opts.push({ h:eq(k), ok:false }); } if(opts.length === 4) break; }
    while(opts.length < 4){ const w = shuffle(set), k = txt(w); if(!keys.has(k)){ keys.add(k); opts.push({ h:eq(k), ok:false }); } }
    return { kind:"order", level, model:false, q:T.order,
      step:{ t:"mc", cat:"fl-compare", opts:shuffle(opts),
        why:() => fillT(T.wOrder, { list:sorted.map(f => eq(fr(f[0], f[1]) + " = " + decStr(f[0], f[1]))).join(", ") }) } };
  }
}

function qShare(level, seen, plain){
  for(let t = 0; t < 300; t++){
    let a, b;
    if(level === "sweet"){ b = R(3, 5); a = R(1, b - 1); if(a === 1) continue; }
    else if(level === "mild"){ b = R(4, 8); a = R(2, Math.min(5, b - 1)); }
    else if(level === "medium"){ b = R(3, 5); a = R(b + 1, 3 * b - 1); if(a % b === 0) continue; }
    else { b = R(4, 9); a = R(b + 1, 4 * b - 1); if(a % b === 0) continue; }
    if(seenKey(seen, "s" + a + "/" + b)) continue;
    const past = a > b, [sn, sd] = simp(a, b), w = Math.floor(a / b), r = a % b;
    const it = { kind:"share", level, model:!plain && !past && level !== "spicy",
      q:plain || past ? fillT(T.divide, { s:eq(a + " ÷ " + b) }) : fillT(T.share, { a, b }),
      step:{ t:"num", cat:"fl-divide", fields:[{ lab:eq((plain || past ? a + " ÷ " + b : "?") + " ="), ans:a / b, kind:"frac", mixed:past, big:true, right:[sn, sd] }],
        why:() => past ? fillT(T.wDivide, { a, b, f:F(a, b), w, r, m:Fm(a, b) }) : fillT(T.wShare, { a, b, u:F(1, b), f:F(a, b) }) } };
    if(it.model) it.sc = { type:"share", a, b };
    return it;
  }
}

function qRecur(level, seen, which){
  if(which){
    for(let t = 0; t < 100; t++){
      const good = pick([[3, 8], [7, 20], [9, 40], [3, 16], [11, 25], [7, 50], [13, 40], [5, 32]]);
      const bads = shuffle([[2, 3], [5, 6], [7, 12], [4, 9], [3, 7], [7, 15], [5, 11], [11, 30], [3, 14]]).slice(0, 3);
      if(seenKey(seen, "rw" + good)) continue;
      const opts = shuffle([{ h:F(good[0], good[1]), ok:true }].concat(bads.map(f => ({ h:F(f[0], f[1]), ok:false }))));
      return { kind:"recur", level, model:false, q:T.recurWhich,
        step:{ t:"mc", cat:"fl-decimal", opts, why:() => fillT(T.wRecur, { f:F(good[0], good[1]), dec:eq(decStr(good[0], good[1])), d:good[1], pf:eq(primeFactors(good[1]).join(" × ")) }) } };
    }
  }
  for(let t = 0; t < 300; t++){
    const d = pick(level === "spicy" ? [12, 15, 16, 20, 24, 25, 30, 40, 18, 35] : [3, 4, 5, 6, 8, 9, 10, 12, 15, 20]), n = R(1, d - 1);
    if(gcd(n, d) !== 1 || seenKey(seen, "r" + n + "/" + d)) continue;
    const st = stops(n, d);
    if(seen.has("rLast" + st) && Math.random() < .7) continue;
    seen.add("rLast" + st);
    return { kind:"recur", level, model:false, q:fillT(T.recur, { f:F(n, d) }),
      step:{ t:"mc", cat:"fl-decimal", two:true, opts:[{ h:T.stopsO, ok:st }, { h:T.foreverO, ok:!st }],
        why:() => fillT(T.wRecur, { f:F(n, d), dec:eq(decStr(n, d)), d, pf:eq(primeFactors(d).join(" × ")) }) } };
  }
}

function qDensity(level, seen){
  const [lo, hi] = pick([[[1, 3], [1, 2]], [[2, 5], [3, 5]], [[3, 7], [4, 7]], [[5, 9], [2, 3]]]);
  const loH = F(lo[0], lo[1]), hiH = F(hi[0], hi[1]);
  return { kind:"density", level, model:false, q:fillT(T.density, { lo:loH, hi:hiH }),
    step:{ t:"mc", cat:"fl-between", opts:[{ h:T.dNone, ok:false }, { h:T.dOne, ok:false }, { h:T.dFew, ok:false }, { h:T.dInf, ok:true }],
      why:() => fillT(T.wDensity, { lo:loH, hi:hiH }) } };
}

/* ---------------------------------------------------------- the papers */
const PLANS = {
  sweet: [["place"], ["name"], ["place"], ["equiv"], ["compare", "unit"], ["name"], ["place"], ["equiv"], ["share"], ["between", "easy"]],
  mild:  [["place"], ["name"], ["equiv"], ["compare", "sameTop"], ["place"], ["between", "adjacent"], ["name"], ["equiv"], ["name", "past"], ["share"]],
  medium:[["place"], ["name", "past"], ["between", "decimal"], ["place"], ["recur"], ["order", 3], ["between", "unlike"], ["place"], ["recur"], ["share"]],
  spicy: [["equiv", "back"], ["between", "close"], ["compare", "unlike"], ["recur", "which"], ["share", "plain"], ["order", 4], ["between", "close"], ["recur"], ["compare", "unlike"], ["density"]]
};
function buildPaper(level){
  const seen = new Set();
  return PLANS[level].map(([kind, x]) => {
    switch(kind){
      case "place": return qPlace(level, seen);
      case "name": return qName(level, seen, { past:x === "past" });
      case "equiv": return qEquiv(level, seen, x === "back");
      case "between": return qBetween(level, seen, x);
      case "compare": return qCompare(level, seen, x);
      case "order": return qOrder(level, seen, x);
      case "share": return qShare(level, seen, x === "plain");
      case "recur": return qRecur(level, seen, x === "which");
      case "density": return qDensity(level, seen);
    }
  });
}

const LEVELS = {
  sweet:{ name:{ en:"Sweet", ar:"حلو", fa:"شیرین" }, ico:"\u{1F36C}", d:{ en:"Halves to eighths, with every part marked on the line. Place a fraction, name a point, rename it (1/2 = ?/4), compare unit fractions, share pizzas.", ar:"من الأنصاف إلى الأثمان، وكل جزء محدَّد على الخط. ضع كسراً، سمِّ نقطة، أعد تسميتها (‎1/2 = ?/4‎)، قارن كسور الوحدة، وزّع البيتزا.", fa:"از نصف تا هشتم، با همهٔ بخش‌ها روی خط. کسری بگذار، نقطه‌ای را نام ببر، آن را هم‌ارز کن (‎1/2 = ?/4‎)، کسرهای واحد را مقایسه کن، پیتزا تقسیم کن." } },
  mild:{ name:{ en:"Mild", ar:"معتدل", fa:"ملایم" }, ico:"\u{1F343}", d:{ en:"To twelfths, with the line cut finer than the fraction: place 2/3 on a line of sixths, name 9/12 (3/4 counts too), squeeze a fraction in between, go past one whole.", ar:"حتى الأجزاء من اثني عشر، والخط مقسوم أدقّ من الكسر: ضع ‎2/3‎ على خط من الأسداس، سمِّ ‎9/12‎ (و ‎3/4‎ مقبول)، أدخل كسراً بين كسرين، تجاوز الواحد.", fa:"تا دوازدهم، با خطی ریزتر از کسر: ‎2/3‎ را روی خطی از ششم‌ها بگذار، ‎9/12‎ را نام ببر (‎3/4‎ هم قبول است)، کسری میان دو کسر جا بده، از یک کامل بگذر." } },
  medium:{ name:{ en:"Medium", ar:"متوسط", fa:"متوسط" }, ico:"\u{1F336}️", d:{ en:"No marks on the line — estimate where it sits. Mixed numbers to 3, a fraction between 0.3 and 0.4, order three fractions, and does the decimal stop?", ar:"لا علامات على الخط — قدّر موقعه. أعداد كسرية حتى 3، كسر بين 0.3 و 0.4، رتّب ثلاثة كسور، وهل ينتهي العدد العشري؟", fa:"خط علامتی ندارد — جایش را تخمین بزن. عدد مخلوط تا 3، کسری بین 0.3 و 0.4، مرتب کردن سه کسر، و آیا اعشار تمام می‌شود؟" } },
  spicy:{ name:{ en:"Spicy", ar:"حار", fa:"تند" }, ico:"\u{1F525}", d:{ en:"No number line at all. Rename backwards, squeeze between close fractions, compare 5/8 and 7/12, decide which decimal stops, and how many fractions fit in a gap.", ar:"بلا خط أعداد. أعد التسمية عكسياً، أدخل كسراً بين كسرين متقاربين، قارن ‎5/8‎ و ‎7/12‎، حدّد أي عدد عشري ينتهي، وكم كسراً يتسع في الفجوة.", fa:"بدون خط اعداد. هم‌ارزسازی وارونه، کسری میان دو کسر نزدیک، مقایسهٔ ‎5/8‎ و ‎7/12‎، کدام اعشار تمام می‌شود، و چند کسر در یک فاصله جا می‌شود." } }
};

/* ---------------------------------------------------------- the model */
const C = { line:"#1e293b", tick:"#475569", faint:"#cbd5e1", fine:"#94a3b8", part:"#7c3aed", partFill:"rgba(124,58,237,.16)", point:"#db2777", pick:"#2563eb", ok:"#15803d", gap:"rgba(34,197,94,.16)", bar:"#e2e8f0", a:"#7c3aed", b:"#2563eb", pizza:"#f59e0b" };
function steps(it){
  const sc = it.sc;
  if(sc.type === "bars") return [T.cTwoWholes, fillT(T.cCutInto, { d:sc.A[1] }), fillT(T.cCutInto, { d:sc.B[1] })];
  if(sc.type === "share") return [T.cPizzas, fillT(T.cCutEach, { b:sc.b }), T.cFromEach];
  if(it.kind === "equiv") return [T.cPoint, fillT(T.cCut, { k:sc.finer / sc.parts }), T.cSmall];
  if(it.kind === "between") return [T.cTwo, sc.ticks ? T.cFiner : T.cSame];
  const many = sc.b > 1;
  return [many ? T.cWholes : T.cWhole, fillT(many ? T.cPartsEach : T.cParts, { d:sc.parts }), T.cOne];
}
function draw(ctx, it, k, t){
  const sc = it.sc, settled = it.settled, { w, h, el, txt, svg } = ctx;
  const fs = Math.max(15, Math.min(24, w / 34));
  const fracSVG = (cx, cy, n, d, size, col, g, op) => { const gg = el("g", { opacity:op == null ? 1 : op }, g), wd = size * .32 * Math.max(2, String(Math.max(n, d)).length + .6);
    el("rect", { x:cx - wd - 3, y:cy - size * 1.15, width:2 * wd + 6, height:size * 2.3, rx:6, fill:"#fff", opacity:.92 }, gg);
    txt(cx, cy - size * .55, String(n), size, col, gg, { "font-weight":800 }); el("line", { x1:cx - wd, y1:cy, x2:cx + wd, y2:cy, stroke:col, "stroke-width":2.4 }, gg); txt(cx, cy + size * .62, String(d), size, col, gg, { "font-weight":800 }); return gg; };
  const ease = u => u * u * (3 - 2 * u);
  const reach = (s) => settled || k > s ? 1 : k === s ? ease(t) : 0;

  if(sc.type === "line"){
    const L0 = Math.max(46, w * .07), R0 = w - Math.max(46, w * .07), yL = h * .56;
    const X = v => L0 + (v - sc.a) / (sc.b - sc.a) * (R0 - L0);
    /* the bar above the line: one rectangle per whole */
    const barY = yL - 74, barH = 30;
    for(let i = sc.a; i < sc.b; i++) el("rect", { x:X(i), y:barY, width:X(i + 1) - X(i), height:barH, rx:6, fill:"#fff", stroke:C.bar, "stroke-width":2 });
    /* the equal parts (given, or revealed at step 1) */
    const partsShown = sc.ticks ? 1 : reach(1), partsD = sc.ticks || sc.parts;
    if(partsD){
      const tint = sc.ticks ? reach(1) : partsShown;
      if(tint > 0) for(let i = Math.round(sc.a * partsD); i < Math.round(sc.b * partsD); i++) if(i % 2 === 0)
        el("rect", { x:X(i / partsD) + 1, y:barY + 2, width:X((i + 1) / partsD) - X(i / partsD) - 2, height:barH - 4, rx:4, fill:"rgba(37,99,235,.10)", opacity:tint });
      for(let i = Math.round(sc.a * partsD) + 1; i < Math.round(sc.b * partsD); i++){ if(i % partsD === 0) continue; const x = X(i / partsD);
        el("line", { x1:x, y1:yL - 14, x2:x, y2:yL + 14, stroke:C.tick, "stroke-width":2.6, "stroke-linecap":"round", opacity:partsShown });
        el("line", { x1:x, y1:barY + 3, x2:x, y2:barY + barH - 3, stroke:C.faint, "stroke-width":2, opacity:partsShown }); }
    }
    /* a finer cut: equivalence and between */
    if(sc.finer && sc.finer !== partsD){
      const u = reach(1);
      for(let i = Math.round(sc.a * sc.finer) + 1; i < Math.round(sc.b * sc.finer); i++){ if((i * partsD) % sc.finer === 0 && partsD) continue; if(i % sc.finer === 0) continue; const x = X(i / sc.finer);
        el("line", { x1:x, y1:yL - 9, x2:x, y2:yL + 9, stroke:C.fine, "stroke-width":2, opacity:u });
        el("line", { x1:x, y1:barY + 6, x2:x, y2:barY + barH - 6, stroke:C.faint, "stroke-width":1.6, opacity:u }); }
    }
    /* the gap for between questions */
    if(it.kind === "between"){
      el("rect", { x:X(sc.lo), y:yL - 22, width:X(sc.hi) - X(sc.lo), height:44, rx:8, fill:C.gap });
    }
    /* one part, named (step 2): never the answer itself */
    if(sc.one && (it.kind !== "between")){
      const u = reach(2), x1 = X(1 / sc.one);
      if(u > 0){
        el("rect", { x:X(0), y:barY, width:(x1 - X(0)) * u, height:barH, rx:6, fill:C.part, "fill-opacity":.75 });
        fracSVG((X(0) + x1) / 2, barY - 34, 1, sc.one, fs * .72, C.part, null, u);
      }
    }
    /* the line */
    el("line", { x1:L0 - 14, y1:yL, x2:R0 + 14, y2:yL, stroke:C.line, "stroke-width":4, "stroke-linecap":"round" });
    for(let i = sc.a; i <= sc.b; i++){ const x = X(i); el("line", { x1:x, y1:yL - 22, x2:x, y2:yL + 22, stroke:C.line, "stroke-width":5, "stroke-linecap":"round" }); txt(x, yL + 44, String(i), fs, C.line, null, { "font-weight":800 }); }
    /* between: the two ends, labelled */
    if(it.kind === "between"){
      const lab = (v, s, f, up) => { const x = X(v); el("circle", { cx:x, cy:yL, r:8, fill:"#fff", stroke:C.ok, "stroke-width":4 });
        if(s) txt(x, yL + (up ? -42 : 76), s, fs * .9, C.ok, null, { "font-weight":800 }); else fracSVG(x, yL + (up ? -50 : 82), f[0], f[1], fs * .78, C.ok); };
      const close = X(sc.hi) - X(sc.lo) < fs * 3;
      lab(sc.lo, sc.loLab, sc.loF, false); lab(sc.hi, sc.hiLab, sc.hiF, close);
    }
    /* a given point (name, equivalence) */
    if(sc.point != null){
      const x = X(sc.point);
      el("line", { x1:x, y1:yL - 26, x2:x, y2:yL + 4, stroke:C.point, "stroke-width":4.5, "stroke-linecap":"round" });
      el("circle", { cx:x, cy:yL, r:10, fill:C.point, stroke:"#fff", "stroke-width":3 });
      const yLab = yL + 92;
      if(sc.labelPoint) fracSVG(x, yLab, sc.pointN, sc.pointD, fs * .85, C.point);
      else if(settled){ if(sc.pointN > sc.pointD) txt(x, yLab, (Math.floor(sc.pointN / sc.pointD)) + " " + (sc.pointN % sc.pointD) + "/" + sc.pointD, fs * .9, C.point, null, { "font-weight":800 }); else fracSVG(x, yLab, sc.pointN, sc.pointD, fs * .85, C.point); }
      else txt(x, yLab, "?", fs * 1.3, C.point, null, { "font-weight":900 });
    }
    /* place: the student's point and, once settled, the right one */
    if(it.kind === "place"){
      const s = it.step;
      if(s.val != null){ const x = X(s.val); el("path", { d:`M ${x} ${yL - 6} l -11 -22 l 22 0 Z`, fill:C.pick, stroke:"#fff", "stroke-width":2 }); el("circle", { cx:x, cy:yL, r:7, fill:C.pick }); }
      if(settled){ const x = X(sc.val); el("circle", { cx:x, cy:yL, r:11, fill:"none", stroke:C.ok, "stroke-width":4 });
        if(sc.n > sc.d) txt(x, yL + 92, Math.floor(sc.n / sc.d) + " " + (sc.n % sc.d) + "/" + sc.d, fs * .9, C.ok, null, { "font-weight":800 }); else fracSVG(x, yL + 92, sc.n, sc.d, fs * .85, C.ok); }
      if(!(s.last || s.skipped)){
        const hit = el("rect", { x:L0 - 18, y:yL - 90, width:R0 - L0 + 36, height:150, fill:"transparent", style:"cursor:crosshair" });
        hit.addEventListener("click", e => { const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * w;
          let v = sc.a + (px - L0) / (R0 - L0) * (sc.b - sc.a); v = Math.max(sc.a, Math.min(sc.b, v));
          if(sc.snap) v = Math.round(v * sc.snap) / sc.snap; else v = Math.round(v * 1000) / 1000;
          ctx.pick(v); });
      }
    }
    return;
  }

  if(sc.type === "bars"){
    const L0 = Math.max(60, w * .12), R0 = w - Math.max(60, w * .12), BH = Math.min(54, h * .16), gap = BH * 1.3, y1 = h * .5 - gap / 2 - BH, y2 = h * .5 + gap / 2;
    const bar = (y, f, s, col) => {
      el("rect", { x:L0, y, width:R0 - L0, height:BH, rx:8, fill:"#fff", stroke:C.bar, "stroke-width":2.4 });
      const u = reach(s);
      for(let i = 1; i < f[1]; i++){ const x = L0 + (R0 - L0) * i / f[1]; el("line", { x1:x, y1:y + 4, x2:x, y2:y + BH - 4, stroke:col, "stroke-width":2.4, opacity:u }); }
      if(settled) el("rect", { x:L0, y, width:(R0 - L0) * f[0] / f[1], height:BH, rx:8, fill:col, "fill-opacity":.35 });
      fracSVG(L0 - 34, y + BH / 2, f[0], f[1], fs * .72, col, null, u > 0 || settled ? 1 : .35);
    };
    bar(y1, sc.A, 1, C.a); bar(y2, sc.B, 2, C.b);
    return;
  }

  if(sc.type === "share"){
    const n = sc.a, gapY = 12, BH = Math.min(46, (h - 60 - gapY * (n - 1)) / n), L0 = Math.max(60, w * .14), R0 = w - Math.max(40, w * .08);
    const top = (h - (n * BH + (n - 1) * gapY)) / 2, u1 = reach(1), u2 = reach(2);
    for(let i = 0; i < n; i++){
      const y = top + i * (BH + gapY);
      el("rect", { x:L0, y, width:R0 - L0, height:BH, rx:10, fill:"#fff7ed", stroke:C.pizza, "stroke-width":2.4 });
      for(let j = 1; j < sc.b; j++){ const x = L0 + (R0 - L0) * j / sc.b; el("line", { x1:x, y1:y + 3, x2:x, y2:y + BH - 3, stroke:"#b45309", "stroke-width":2.2, opacity:u1 }); }
      if(u2 > 0) el("rect", { x:L0, y, width:(R0 - L0) / sc.b, height:BH, rx:10, fill:C.part, "fill-opacity":.55 * u2 });
      txt(L0 - 26, y + BH / 2, "🍕", Math.min(26, BH * .62), "#000");
    }
  }
}

QuizFrame({
  tool:"Fractions Number Line Quiz — Student", title:"Fractions on the Number Line", mastery:"fractions-number-line", topic:"fdp",
  levels:LEVELS, order:["sweet", "mild", "medium", "spicy"],
  lang:{ key:"mmt-fnl-lang", codes:["en", "ar", "fa"] },
  levelSub:{ en:"Ten questions. Every fraction is a number with a place on the line. On Sweet, Mild and Medium the line on the right is a model — <b>Show me</b> cuts the whole into equal parts and names one part. It never gives you the answer.",
    ar:"عشرة أسئلة. كل كسر عدد له مكان على الخط. في المستويات الأولى الخط نموذج — «أرني» يقسّم الواحد إلى أجزاء متساوية ويسمّي جزءاً واحداً. لا يعطيك الإجابة أبداً.",
    fa:"ده سؤال. هر کسر عددی است که جایی روی خط دارد. در سطح‌های اول خط یک مدل است — «نشانم بده» یک کامل را به بخش‌های مساوی تقسیم می‌کند و یک بخش را نام می‌برد. هرگز پاسخ را نمی‌دهد." },
  buildPaper,
  cats:{ "fl-place":{ en:"Place a fraction", ar:"ضع كسراً", fa:"جای کسر" }, "fl-name":{ en:"Name a point", ar:"سمِّ نقطة", fa:"نام نقطه" }, "fl-equiv":{ en:"Equivalent fractions", ar:"الكسور المتكافئة", fa:"کسرهای هم‌ارز" }, "fl-between":{ en:"In between", ar:"بين كسرين", fa:"میان دو کسر" }, "fl-compare":{ en:"Compare and order", ar:"المقارنة والترتيب", fa:"مقایسه و مرتب کردن" }, "fl-divide":{ en:"Fractions as division", ar:"الكسر كقسمة", fa:"کسر به‌عنوان تقسیم" }, "fl-decimal":{ en:"Decimals that stop or recur", ar:"عشري منتهٍ أو دوري", fa:"اعشار پایان‌دار یا متناوب" } },
  board:{
    show:it => !!it.model,
    tag:it => it.sc.type === "bars" ? T.tagBars : it.sc.type === "share" ? T.tagShare : T.tag,
    steps, dur:() => 800, draw
  },
  hint:it => it.step.t === "pick" ? T.hPick : it.kind === "between" ? T.hBetween : it.step.t === "num" && it.step.fields[0].kind === "frac" ? (it.step.fields[0].mixed ? T.hMixed : T.hFrac) : null,
  facets:S => { const out = []; S.items.forEach(it => { if(it.kind === "place" && it.sc && !it.sc.snap) out.push("estimate"); if(it.sc && it.sc.b > 1) out.push("past-one"); }); return [...new Set(out)]; }
});
})();
