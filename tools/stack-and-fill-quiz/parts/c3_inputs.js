
/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma or a narrow space for
   thousands, an ≈ or = or $ in front, a unit after and a real minus are
   all fine. An exact area in terms of π can be typed 36π, 36 pi, 9π/2,
   4.5π, 48 + 33π or 33π + 48, with × or without: any order, and terms
   that aren't collected yet are read too.
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const VULG = { "½":[1, 2], "⅓":[1, 3], "⅔":[2, 3], "¼":[1, 4], "¾":[3, 4], "⅕":[1, 5], "⅖":[2, 5], "⅗":[3, 5], "⅘":[4, 5], "⅙":[1, 6], "⅚":[5, 6], "⅛":[1, 8], "⅜":[3, 8], "⅝":[5, 8], "⅞":[7, 8] };
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const UNIT_RE = /(?:cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|triangles?|cubes?|glasses|cups|trips?|bottles|doses|hours?|hrs?|h|min|minutes?|ML|°|degrees?|times)$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^(?:≈|=|about|[a-z]\s*=|∠?[A-Z]{2,3}\s*=)\s*/i, "").replace(/^\$/, "").replace(/^×\s*/, "");
  if(!s) return { err:"empty" };
  /* a unit after it, then thousands separators */
  let unit = "";
  const um = s.match(UNIT_RE); if(um){ unit = um[0]; s = s.slice(0, -unit.length).trim(); }
  s = s.replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1");
  /* a vulgar fraction, alone or after a whole number: 1½ */
  const vm = s.match(/^(-?\d*)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if(vm){ const [n, d] = VULG[vm[2]], w = vm[1] === "" || vm[1] === "-" ? 0 : Math.abs(parseInt(vm[1], 10)), sg = vm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; }
  /* a mixed number: 1 1/2 */
  const mm = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mm){ const w = Math.abs(parseInt(mm[1], 10)), n = +mm[2], d = +mm[3]; if(d){ const sg = mm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; } }
  /* a fraction: 3/2 */
  const fm = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if(fm){ const a = parseFloat(fm[1]), b = parseFloat(fm[2]); if(b) return { x:a / b, frac:true, fn:a, fd:b, dpW:9, str:s, unit }; return { err:"num" }; }
  s = s.replace(/\s+/g, "");
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
/* one exact answer as typed: { a, b (a + bπ), pi (π was typed), terms } */
function readPi(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim();
  if(!s) return { err:"empty" };
  s = s.replace(/^(?:≈|=|about|(?:S?A|V|[a-z])\s*=)\s*/i, "").replace(/pi/gi, "π").replace(/\s*(?:cm|mm|km|m)(?:²|³|\^?[23])?\s*$/i, "").replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1").replace(/[\s\u00a0\u2009\u202f]+/g, "").replace(/[*·x×]/gi, "×");
  s = s.replace(/^\((.*)\)$/, (m, t) => /[()]/.test(t) ? m : t);
  Object.keys(VULG).forEach(k => { s = s.replace(new RegExp("(\\d*)" + k, "g"), (m, w) => "(" + ((+w || 0) * VULG[k][1] + VULG[k][0]) + "/" + VULG[k][1] + ")"); });
  if(!s) return { err:"empty" };
  const T = s.match(/[+-]?[^+-]+/g); if(!T || T.join("") !== s) return { err:"num" };
  let a = 0, b = 0, pi = false;
  for(const t0 of T){
    const sg = t0[0] === "-" ? -1 : 1, t = t0.replace(/^[+-]/, ""), hp = (t.match(/π/g) || []).length; if(hp > 1) return { err:"num" };
    /* a product and a quotient of numbers, with π somewhere in it */
    let v = 1, any = false; const F = t.replace(/[()]/g, "").replace(/π/g, "×π×").split(/(×|÷|\/)/).filter(x => x !== ""); let op = "×";
    for(const f of F){ if(f === "×"){ if(op !== "÷") op = "×"; continue; } if(f === "÷" || f === "/"){ op = "÷"; continue; }
      if(f === "π"){ if(op === "÷") return { err:"num" }; any = true; continue; }
      if(!/^(\d+\.?\d*|\.\d+)$/.test(f)) return { err:"num" }; const n = parseFloat(f); if(op === "÷"){ if(!n) return { err:"num" }; v /= n; } else v *= n; op = "×"; any = true; }
    if(!any) return { err:"num" };
    if(hp){ pi = true; b += sg * v; } else a += sg * v;
  }
  return { a:r10(a), b:r10(b), pi, terms:T.length, x:a + b * Math.PI };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in every box.", pi:"Type the exact answer with π in it, like 36π or 48 + 9π. Use the π key, or type pi.",
  grid:"Click the squares to draw the view, then check.", build:"Click the mat to add some cubes, then check.", cf:"Choose for every one, then check." };
