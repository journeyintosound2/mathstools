/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   the one in the teaching tools: Sweet, the usual diagram and one step;
   Mild, turned and flipped, two steps; Medium, the diagrams students
   misread (the reflex angle, crossed chords, the centre outside the
   angle, extra lines) and several steps; Spicy, algebra in the angles, a
   line to draw in, lengths that aren't whole, several theorems.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof hHalf === "function") PLANS_Q.chord = {
  sweet:[hPart, L_(hHalf, "AM"), hPart, L_(hEqual, "ang"), hTan1, L_(hHalf, "AB"), hTrue, L_(hEqual, "dist"), hCen, L_(hHalf, "AM")],
  mild:[hPart, hHalf, L_(hPyth, "dist"), L_(hChain, "ang"), L_(hHalf, "mid"), L_(hEqual, "ch"), hTan1, hCen, L_(hPyth, "radius"), hMis],
  medium:[L_(hPyth, "chord"), L_(hChain, "base"), L_(hTan, "len"), hMis, L_(hChain, "poly"), L_(hCtx, "pipe"), hTrue, L_(hPyth, "radius"), hCen, L_(hTan, "tang")],
  spicy:[L_(hPyth, "chord"), L_(hCtx, "arch"), L_(hTan, "tcho"), hMis, L_(hChain, "dist"), L_(hCtx, "par"), hTrue, L_(hTan, "len"), L_(hCtx, "pipe"), L_(hPyth, "dist")]
};
if(typeof aAsk === "function") PLANS_Q.arc = {
  sweet:[L_(aAsk, "arc"), L_(aAsk, "kind"), L_(aCC, "C"), L_(aAsk, "arc"), aSame, aSemi1, L_(aCC, "O"), L_(aAsk, "twin"), aTrue, L_(aUse, "semi")],
  mild:[L_(aAsk, "twin"), aCC, L_(aUse, "bow", "two"), L_(aAsk, "thru"), L_(aUse, "semi"), L_(aAsk, "cen"), aCC, L_(aUse, "iso"), aMis, L_(aUse, "bow", "two")],
  medium:[L_(aAsk, "cen"), L_(aUse, "refl"), L_(aUse, "bow", "one"), aMis, L_(aUse, "semiD"), aCC, L_(aUse, "arrow", "O"), aTrue, L_(aUse, "semiL"), L_(aUse, "iso")],
  spicy:[L_(aAlg, "cc"), L_(aUse, "refl", "O"), L_(aUse, "arrow", "B"), aMis, L_(aAlg, "same"), L_(aUse, "par"), aTrue, L_(aAlg, "semi"), L_(aUse, "semiL"), L_(aUse, "semiD")]
};
if(typeof yIs === "function") PLANS_Q.cyc = {
  sweet:[yIs, yOpp1, yTrue, yExt1, L_(yUse, "opp"), yIs, yOpp1, yTest, yExt1, L_(yUse, "opp")],
  mild:[yIs, L_(yUse, "opp"), L_(yUse, "ext", "E"), yTest, L_(yUse, "cenq", "AC"), yMis, L_(yUse, "ext", "B"), yTrue, L_(yUse, "cenq", "AC"), yOpp1],
  medium:[L_(yUse, "cenq", "O"), yTest, L_(yUse, "isoq"), yMis, L_(yUse, "ext"), L_(yUse, "diaq"), yTrue, L_(yUse, "cenq", "AC"), yAlg, yMis],
  spicy:[yAlg, L_(yUse, "diaq"), yMis, L_(yUse, "cenq", "O"), yTrue, yAlg, L_(yUse, "isoq"), yTest, L_(yUse, "diaq"), yAlg]
};
/* no two of a kind in a row, if it can be helped; the first kind of the plan stays first */
function spread(items){
  const out = [], left = items.slice();
  if(left.length) out.push(left.shift());
  while(left.length){
    const prev = out[out.length - 1].cat;
    let i = left.findIndex(x => x.cat !== prev);
    /* the kind there is most of, if it would be left over at the end */
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    const big = Object.keys(cnt).find(k => k !== prev && cnt[k] > Math.ceil(left.length / 2)); if(big) i = left.findIndex(x => x.cat === big);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 160) : "") + "|" + (it.key || "");
const MIXPAT = ["chord", "arc", "cyc", "chord", "arc", "cyc", "arc", "chord", "cyc", "arc"];
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 12; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 8 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__CAQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    /* three or four from each of the three papers: a different kind each time where it can */
    const left = {}; ["chord", "arc", "cyc"].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.cat)); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (used.has(got.cat) && !used.has(it.cat))) got = Object.assign(it, { _j:j }); if(!used.has(it.cat)) break; }
      if(got){ left[k].splice(got._j, 1); take(got); }
    });
  } else {
    const makers = PLANS_Q[CFG.scope][level];
    makers.forEach((f, i) => { let it = tryMake(f); for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]); take(it); });
  }
  const out = CFG.scope === "mix" ? items : spread(items);
  return out;
}
