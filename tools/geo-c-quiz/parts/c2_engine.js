/* @WS@ (the worksheets' banks start here) */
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
/* a name in a question: x, y, a, b in italics (pink), ∠ABC upright */
const NAMEQ = nm => /^[a-z]$/.test(nm) ? LT(nm, "cUnk") : nm.startsWith("∠") ? ANGN(nm.slice(1)) : nm;
/* a scale factor as written: a whole number, a terminating decimal (1.5), or a fraction (4/3); a reduction as a fraction (½) */
const terminD = d => { d = Math.round(d); while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
const kHTML = k => k.d === 1 ? String(k.n) : terminD(k.d) && k.v > 1 ? vsN(k.v) : FRH(k.n, k.d);
const kPlain = k => k.d === 1 ? String(k.n) : terminD(k.d) && k.v > 1 ? vsN(k.v) : `${k.n}/${k.d}`;
const KS = k => `<span class="cK">${kHTML(k)}</span>`;
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* =====================================================================
   THE TOOLS' STATE FOR ONE QUESTION, AND THEIR PICTURES DRAWN SMALL
   engineQ puts a question on an engine (its question, its problem, its
   settings, the student's proof or drag so far) and builds its steps.
   ePic draws an engine's board for a question at one step into a
   trimmed svg (as its question card does), then puts the engine back:
   every picture is drawn when a paper is made, before any model loads.
   ===================================================================== */
const DEFSET = {};
function engineQ(key, src){
  const E0 = ENG[key], S = E0.S;
  if(!DEFSET[key]) DEFSET[key] = Object.assign({}, S.set);
  Object.keys(S.set).forEach(k => delete S.set[k]);
  Object.assign(S.set, DEFSET[key], { pred:false }, src.set || {});
  S.q = src.mq; S.P = src.P || null; S.vote = {}; S.tw = null; S.bld = src.bld || null;
  if(key === "prv"){ S.flaw = src.flaw || null; S.who = src.who || "Sam"; }
  else { S.pf = src.pf || null; S.drag = src.drag || {}; }
  E0.bumpQ();
  E0.buildSteps();
}
let picDirty = false;
function ePic(key, src, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  const keepMQ = MQ; MQ = Object.assign({ settled:false }, o.hide || {});
  const W = o.W || 520, H = o.H || 330;
  let out = "";
  try{
    engineQ(key, Object.assign({}, src, { bld:null, drag:o.drag || {} }));
    const k = stepId == null ? 0 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 0);
    Object.assign(G, { W, H, fz:o.fz || 1, narrow:false, bldPanel:true, ovH:0, bldH:0, bldW:0, key:"pic" });
    G.cp = S.P ? E0.placeCopies(S.P) : null;
    S.step = k; S.pr = 1;
    E0.renderBoard();
    out = E0.lastSvg || "";
  } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG);
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  try{ E0.bumpQ(); if(S.q) E0.buildSteps(); } catch(e){}
  picDirty = true;
  if(!out) return "";
  /* trimmed to its ink: the tool lays the figure out for the whole board, and a card shows only the figure */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 10 : o.pad; vb = [bb.x - m, bb.y - m, bb.width + 2 * m, bb.height + 2 * m].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic e${key}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The figure for this question")}">${out}</svg>`;
}
