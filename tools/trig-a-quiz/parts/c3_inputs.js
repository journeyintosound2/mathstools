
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
  const unit = (s.match(/[a-zA-Zµ°%²³\/]+$/) || [""])[0];
  if(unit) s = s.slice(0, -unit.length);
  if(/^-?\d+\/\d+$/.test(s)){ const [a, b] = s.split("/").map(Number); if(b) return { x:a / b, dpW:9, str:s, frac:true }; }
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12 or 4.5.", two:"Fill in both boxes." };
/* an angle typed into the degrees box all at once: 38°41′, 38° 41, 38 41 */
function splitDMS(raw){
  const m = String(raw || "").replace(/[\s ]+/g, " ").trim().match(/^(\d{1,2})\s*(?:°|\s)\s*(\d{1,2}(?:\.\d+)?)\s*[′'’]?$/);
  return m ? { d:+m[1], m:+m[2] } : null;
}

