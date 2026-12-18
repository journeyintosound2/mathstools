
/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma for thousands, an ≈ in front,
   a unit after and a real minus are all fine
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^≈/, "").replace(/^=/, "").replace(/^about/i, "").replace(/^\$/, "");
  if(!s) return { err:"empty" };
  s = s.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  const unit = (s.match(/(?:cm²|m²|mm²|km²|cm|mm|km|m|units?|squares?|°)$/i) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/√|sqrt|root/i.test(s)) return { err:"surd" };
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
/* an exact square root as typed: √41, sqrt(41), sqrt 41, root 41, 2√10, 2 sqrt(10), or a plain number.
   Returns { x (its value), n (the number under the root, after any whole number in front is squared in), k, m, plain } */
function readSurd(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").replace(/[\s   ]+/g, "").replace(/^[x=]+=?/i, "").replace(/^≈/, "").toLowerCase();
  if(!s) return { err:"empty" };
  s = s.replace(/(?:cm|mm|km|m|units?)$/, "");
  s = s.replace(/squareroot|sqrt|root|rt/g, "√").replace(/×|\*/g, "");
  let m = s.match(/^(\d+(?:\.\d+)?)?√\(?(\d+(?:\.\d+)?)\)?$/);
  if(m){ const k = m[1] == null ? 1 : parseFloat(m[1]), r = parseFloat(m[2]); return { x:k * Math.sqrt(r), n:k * k * r, k, m:r, plain:false }; }
  const r = readNum(raw);
  if(r.err) return { err:r.err === "surd" ? "num" : r.err };
  return { x:r.x, n:r.x * r.x, plain:true, dpW:r.dpW };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes.", surd:"Give a decimal here: the calculator's √ key works it out." };
