const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const vsN = x => { const r = Math.round(x * 100) / 100; return String(r).replace("-", "−"); };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b){ [a, b] = [b, a % b]; } return a || 1; };
/* maths as HTML: letters in italics, a fraction stacked */
const XV = `<i class="mv cUnk">x</i>`;
const KV = `<i class="mv cK">k</i>`;
const LT = (l, cls) => `<i class="mv${cls ? " " + cls : ""}">${l}</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const PTN = s => `<span class="ptN">${s}</span>`;               /* a point's name: upright capitals, as on the board */
const TRI = s => `<span class="nw">△${PTN(s)}</span>`;
const ANGN = s => `<span class="nw">∠${PTN(s)}</span>`;
const SIDEN = s => `<span class="nw">${PTN(s)}</span>`;
const DEG = v => `${vsN(v)}°`;
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const SQT = v => `${vsN(v)}²`;
/* ---------------- exact areas, a + bπ ---------------- */
const PIN = Math.PI;
const SH = DR;
const EXq = (a, b) => ({ a:r10(a || 0), b:r10(b || 0) });
const exV = e => e.a + e.b * PIN;
const hasPi = e => Math.abs(e.b) > 1e-9;
/* a sum never breaks in the middle, and a number stays with its unit */
const NBQ = t => String(t).replace(/ ([×−+÷]) (?=[\d(½¼¾π⅓⅔$r])/g, "\u00a0$1\u00a0").replace(/ ([=≈]) (?=[\d(½¼¾π⅓⅔$r])/g, " $1\u00a0").replace(/([\dπ)]) (km²|m³|cm³|mm³|m²|cm²|mm²|m|cm|mm|mL|L|kL|ML|kg|mg|km|ha|g|t)(?![a-zA-Z²³])/g, "$1\u00a0$2");
const PIH = `<b class="piS">π</b>`;

/* =====================================================================
   A PICTURE ON THE CARD: the model's own first frame for this question,
   drawn small, so the card and the model never disagree. The engine has
   one state; it is put back afterwards.
   ===================================================================== */
let picDirty = false;
function ePic(eng, mq, o){
  o = o || {};
  const E0 = ENG[eng], S = E0.S, G = E0.G, kS = Object.assign({}, S), kSet = Object.assign({}, S.set), kG = Object.assign({}, G), kMQ = MQ;
  const W = o.W || 440, H = o.H || 260;
  Object.assign(S.set, { ans:"dec", dp:1 }); MQ = { settled:false, mq, show:null, mask:null, tips:null };
  S.q = mq; S.R = E0.derive(mq); S.live = null; E0.buildSteps(); S.step = 1; S.pr = 1; Object.assign(G, { W, H, u:o.u || 17, card:true });
  const h = E0.scene();
  Object.assign(S, kS); S.set = kSet; Object.keys(G).forEach(k => { if(!(k in kG)) delete G[k]; }); Object.assign(G, kG); MQ = kMQ;
  picDirty = true;
  let vb = [0, 0, W, H];
  try{
    const host = document.createElement("div"); host.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none";
    host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${h}</svg>`; document.body.appendChild(host);
    const bb = host.firstChild.getBBox(); host.remove(); if(bb && bb.width > 20 && bb.height > 20) vb = [bb.x - 8, bb.y - 8, bb.width + 16, bb.height + 16].map(v => Math.round(v * 10) / 10);
  } catch(e){}
  return `<svg class="pcPic ePic" viewBox="${vb.join(" ")}" style="--mw:${Math.round(vb[2] * (o.mw || 1.35))}px" role="img" aria-label="${esc(o.aria || "The picture for this question")}">${h}</svg>`;
}
