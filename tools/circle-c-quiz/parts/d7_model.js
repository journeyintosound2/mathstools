/* =====================================================================
   THE MODEL'S STEPS FOR THIS FAMILY: every item makes its own list, one
   before checking (where to look) and one after (the working, or the
   proof line by line). And LIT: the line that was tapped, shown on the
   figure. It is read from the line itself (its angles, its lengths, its
   triangles), so it never says whether the line is right.
   ===================================================================== */
function ownSteps(it, small){
  const L = it.model ? it.model(!small && it.settled) : [{ id:"card" }, { id:"given", t:"", tip:"" }], st = K4.ST;
  st.length = 0; L.forEach(s => st.push(Object.assign({ w:[] }, s)));
  Object.keys(K4.IDX).forEach(k => delete K4.IDX[k]); st.forEach((s, i) => { K4.IDX[s.id] = i; });
  if(small && it.lit) st.forEach((s, i) => { if(i) s.lit = it.lit; });
  if(small && it.trying != null) K4.S.tryI = it.trying;
  if(small && it.look) K4.S.look = it.look;
}
/* what a line is about, as marks for the figure */
function litOf(s){
  const out = [], seen = new Set(), add = t => { if(!seen.has(t)){ seen.add(t); out.push(t); } };
  const T = s.replace(/\{[^}]*\}/g, "");
  const tr = (T.match(/△[A-Z]{3}/g) || []).map(x => x.slice(1)); if(tr.length) add("f:" + tr.join(","));
  (T.match(/reflex ∠[A-Z]{3}|∠[A-Z]{3}/g) || []).forEach(x => { const a = x.slice(-3); add(/^reflex/.test(x) ? `a:${a}=~C` : `a:${a}=`); });
  if(!tr.length) (T.replace(/∠[A-Z]{3}|△[A-Z]{3}/g, " ").match(/\b[A-Z]{2,3}\b/g) || []).forEach(x => add("s:" + (x.length === 3 ? x[0] + x[2] : x)));
  return out.join(" ");
}
function applyLit(){
  const it = MQ, st = E && E.ST[MS.step]; if(!it || !st) return;
  const s = it.steps[0], S = E.S;
  if(it.trying != null && !it.settled) S.tryI = it.trying;
  if(s.flaw){ S.look = s.lit0 || null; return; }
  if(s.litable){ if(st.lit0 === undefined) st.lit0 = st.lit || ""; st.lit = s.lit0 ? s.lit0 : st.lit0; }
}
/* tap a line: it lights up on the figure (beside the card, and on the card's own figure on a phone) */
function setLit(it, v){ const s = it.steps[0]; s.lit0 = v || null; if(MQ === it && it.mq) paintModel(); repic(it); }
function repic(it){
  const h = document.querySelector("#qCard .qPic"); if(!h || !it.pic || h.getClientRects().length === 0) return;
  const s = it.steps[0]; it.look = s.flaw ? s.lit0 : null;
  h.innerHTML = picFor(it, s.flaw ? null : s.lit0);
  if(MQ === it) loadModel(it, true);
}
/* a proof: before checking, each step points at what its line is about; after, the lines and their reasons */
function proofSteps(it, set){
  const X = it.X, w = X.w, s = it.steps[0], L = X.ids.map(id => w.by[id]), asked = s.dopts && !s.dset && !set;
  const st = [{ id:"card" }, { id:"given", t:"What we know", tip:"What do we know, and what do we want to prove?", dur:700, d:asked ? 0 : 1, dm:asked ? 0 : 1, on:s.have || [] }];
  if(set && s.dopts){ st[1].d = st[1].dm = 0; st.push({ id:"draw", t:"Draw it in", tip:T1(K4.PLN(w.say)), dur:1200, d:1, dm:1, on:[] }); }
  if(asked) return st;
  const from = s.have ? s.have.length : 0;
  L.forEach((l, i) => {
    if(i < from) return;
    const r = l.by[0].r, tip = set ? `<b>${S1(l.s)}</b> ${r ? `(${RT(r, l.by[0].p)})` : `(${rowNote(l)})`}` : LOOKQ[r] || LOOKQ[""];
    if(set) st.push({ id:"l" + i, t:l.id === w.goal ? "So it is proved" : `Line ${i + 1}`, tip, dur:1000, d:1, dm:1, on:X.ids.slice(0, i + 1), cur:l.id });
    else if(!s.have || i === from) st.push({ id:"l" + i, t:s.t === "build" ? "One of the lines" : `Line ${i + 1}`, tip, dur:900, d:1, dm:1, on:s.t === "gap" ? X.ids.slice(0, i).filter((q, a) => !s.slots.some(z => z.i === a && z.k === "S")) : s.have || [], lit:hintMk(l) });
  });
  return st;
}
const hintMk = l => (l.mk || "").split(/\s+/).filter(Boolean).filter(t => t[0] !== "-").map(t => t[0] === "a" ? t.replace(/=[^*~]*/, "=") : t[0] === "r" ? `a:${t.slice(2)}=` : t[0] === "t" ? t.slice(t.indexOf(":") + 1).split(",").map(x => "s:" + x).join(" ") : t[0] === "p" ? t.slice(2).split(",").map(x => "s:" + x).join(" ") : t).join(" ");
