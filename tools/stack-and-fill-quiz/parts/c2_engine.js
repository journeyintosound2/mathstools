
/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
/*@ENGINES@*/
/*@PICS@*/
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
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const SQT = v => `${vsN(v)}²`;
/* ---------------- exact areas, a + bπ ---------------- */
const PIN = Math.PI;
const SF = ENG.saf, SH = SF, XE = SF;           /* a + bπ, as the tool writes it */
const EXq = (a, b) => ({ a:r10(a || 0), b:r10(b || 0) });
const exV = e => e.a + e.b * PIN;
const hasPi = e => Math.abs(e.b) > 1e-9;
const exT = e => XE ? XE.exTxt(e) : vsN(e.a);
/* a sum never breaks in the middle, and a number stays with its unit */
const NBQ = t => String(t).replace(/ ([×−+÷=≈]) (?=[\d(½¼¾π⅓⅔$])/g, "\u00a0$1\u00a0").replace(/([\dπ)]) (m³|cm³|mm³|m²|cm²|mm²|m|cm|mm|mL|L|kL)(?![a-zA-Z²³])/g, "$1\u00a0$2");
const PIH = `<b class="piS">π</b>`;

/* =====================================================================
   THE TOOL'S OWN PICTURES, DRAWN SMALL: the tool's board for a question
   at one step (as its question card does), so the picture on the card
   is the picture the model starts from. The engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   ===================================================================== */
let picDirty = false, picNo = 0;
/* the engine with nothing done yet: no votes, no slider moved, no face chosen */
const FRESH = { vote:null, live:null, drag:null, tw:null, fvs:() => ({}), fvT:null, fu:null, f0:null, hv:null, pick:null, looks:() => ({}), look:null, lk:null };
function freshen(S){ Object.keys(FRESH).forEach(k => { S[k] = typeof FRESH[k] === "function" ? FRESH[k]() : FRESH[k]; }); }
/* o: v: changes to the step's picture; set: the tool's settings; hide: masks; scn: see sceneFor; W, H, u: the size it is drawn at; fix: labels moved; mbox: the room the solid gets */
function ePic(mq, stepId, o){
  o = o || {};
  const E0 = SF, S = E0.S, G = E0.G, view0 = E0.VIEW;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, mis:false, alt:false, ans:"dec", dp:1 }, o.set || {});
  S.q = mq; S.R = o.R || E0.derive(mq); freshen(S);
  const W = o.W || 460, H = o.H || (mq.tab === 1 ? 260 : 250), wide = o.wide !== false;
  const keepMQ = MQ, keepSC = SCN; MQ = o.hide ? Object.assign({ settled:false, mq }, o.hide) : null; SCN = o.scn || null;
  let out = "";
  try{
    E0.buildSteps();
    const k = stepId == null ? 1 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 1);
    if(o.v) E0.ST[k] = Object.assign({}, E0.ST[k], { v:Object.assign({}, E0.ST[k].v, o.v) });
    if(o.fold != null) S.fvs[E0.ST[k].id] = o.fold;
    Object.assign(G, { W, H, u:o.u || 16, wide, iw:Math.round(W * .3), ih:Math.round(H * .36), cw:150, card:true, e:1 });
    if(o.mbox !== null) G.mbox = o.mbox || (mq.tab === 1 ? { x:20, y:12, w:W - 40, h:H - 26 } : { x:64, y:26, w:W - 148, h:H - 66 }); else delete G.mbox;
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k).filter(s => s.t !== "hdl" && !(o.skip && o.skip(s)));
    if(o.fix) o.fix(sp, E0);
    out = E0.paint(sp);
  } catch(e){ if(window.__SFQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ; SCN = keepSC; E0.setView(view0);
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  if(E0.HATCH && out.includes("url(#hatch")) out = E0.HATCH + out;
  /* a clipping shape or a pattern belongs to its own picture: two pictures on a page never share one */
  if(out.includes("url(#")){ const n = "e" + (++picNo); [...new Set([...out.matchAll(/<(?:clipPath|radialGradient|linearGradient|pattern) id="([^"]+)"/g)].map(m => m[1]))].forEach(id => { out = out.split(`id="${id}"`).join(`id="${id}${n}"`).split(`url(#${id})`).join(`url(#${id}${n})`); }); }
  /* trimmed to its ink */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 8 : o.pad; vb = [bb.x - m, bb.y - m, bb.width + 2 * m, bb.height + 2 * m].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return svgOf(out, vb, o.aria || "The solid for this question", o.mw || 1.45);
}
const svgOf = (inner, vb, aria, mw, cls) => `<svg class="pcPic ePic esaf${cls ? " " + cls : ""}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" style="--mw:${Math.round(vb[2] * (mw || 1.45))}px" role="img" aria-label="${esc(aria)}">${inner}</svg>`;
/* two pictures in one, side by side: they grow and shrink together. gap: the room between them; k2: how big the second one is */
function besidePic(a, b, gap, k2, aria){
  const rd1 = s => { const m = /viewBox="([^"]+)"/.exec(s); return m ? m[1].split(" ").map(Number) : null; }, A = rd1(a), B = rd1(b); if(!A || !B) return a || b;
  const w2 = B[2] * (k2 || 1), h2 = B[3] * (k2 || 1), H = Math.max(A[3], h2), W = A[2] + (gap || 24) + w2, put = (s, V, x, w, h) => s.replace(/^<svg [^>]*>/, `<svg x="${x.toFixed(1)}" y="${((H - h) / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${V.join(" ")}">`);
  return svgOf(put(a, A, 0, A[2], A[3]) + put(b, B, A[2] + (gap || 24), w2, h2), [0, 0, Math.round(W), Math.round(H)], aria || "The solid and a drawing", 1.35);
}
