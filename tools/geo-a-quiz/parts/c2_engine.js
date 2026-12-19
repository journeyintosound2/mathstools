const SS = ENG.ss;
const { makeQ, makeQ1, makeQ2, makeQ3, makeQ4, makeQ5, ctxQ, derive, derive4, okQ, DEFQ, ORIG, RAT, KSETS, K4, LAT, LATI, latShape, placeOnGrid, enlarge,
  anglesOf, sidesOf, triFromAngles, triFromSides, quadFromAngles, orient, randOri, FAMS, FAMI, famShape, famPair, picture, PLANS, realText, ratioText,
  CTX4, CTXN, termin, kText, lenText, vs, fx, isInt, gcd, r1, r2, rx, clash, mulText, stepsText, qSig } = SS;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: letters in italics, a fraction stacked */
const XV = `<i class="mv cUnk">x</i>`;
const KV = `<i class="mv cK">k</i>`;
const LT = (l, cls) => `<i class="mv${cls ? " " + cls : ""}">${l}</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const PTN = s => `<span class="ptN">${s}</span>`;               /* a point's name: upright capitals, as on the board */
const TRI = s => `<span class="nw">△${PTN(s)}</span>`;
const ANGN = s => `<span class="nw">∠${PTN(s)}</span>`;
/* a scale factor as written: a whole number, a terminating decimal (1.5), or a fraction (4/3) */
/* a reduction is written as a fraction (½, ¾); an enlargement as a whole number or a decimal (1.5) unless it recurs (4/3) */
const kHTML = k => k.d === 1 ? String(k.n) : termin(k.d) && k.v > 1 ? vs(k.v) : FRH(k.n, k.d);
const kPlain = k => k.d === 1 ? String(k.n) : termin(k.d) && k.v > 1 ? vs(k.v) : `${k.n}/${k.d}`;
const KS = k => `<span class="cK">${kHTML(k)}</span>`;
/* a length, as the tool writes it: a whole number, 1 or 2 decimal places, or a fraction if it recurs */
const LEN = (v, u) => `${vs(v)}${u ? " " + u : ""}`;

/* =====================================================================
   THE TOOL'S OWN PICTURES, DRAWN SMALL: the tool's board for a question
   at one step (as its question card does), so the picture on the card
   is the picture the model starts from. The engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   ===================================================================== */
let picDirty = false;
function ePic(mq, setO, stepId, o){
  o = o || {};
  const E0 = SS, S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = { q:S.q, R:S.R, step:S.step, pr:S.pr, vote:S.vote, live:S.live, fam:S.fam, turn:S.turn, meas:S.meas };
  Object.assign(S.set, { pred:false, mis:false }, setO || {});
  S.q = mq; S.R = E0.derive(mq);
  Object.assign(S, { vote:null, live:null, drag:null, fam:null, turn:null, meas:null, tw:null, sweepA:null });
  const W = o.W || 460, H = o.H || 250;
  let out = "";
  try{
    E0.buildSteps();
    const k = stepId == null ? 1 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 1);
    Object.assign(G, { W, H, u:o.u || 12.5, wide:false, card:true, e:1 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k), L = [[], [], [], [], []];
    sp.forEach(s => { if(s.t === "hdl") return; if(o.skip && o.skip(s)) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__GFQ_DEBUG__) console.error(e); out = ""; }
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  /* trimmed to its ink: the tool lays a figure out for every step of its story, and a card shows one step */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ssaPic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 8 : o.pad; vb = [Math.max(0, bb.x - m), Math.max(0, bb.y - m), Math.min(W, bb.x + bb.width + m) - Math.max(0, bb.x - m), Math.min(H, bb.y + bb.height + m) - Math.max(0, bb.y - m)].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ssaPic" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The figures for this question")}">${out}</svg>`;
}
