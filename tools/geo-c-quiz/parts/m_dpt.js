/* =====================================================================
   DEFINITIONS, PROPERTIES AND TESTS — shared by the Properties and the
   Tests papers (the tool's shapes, family tree, proofs, tests and
   problems). The definitions are the tool's (inclusive): a square is a
   rectangle and a rhombus, a rhombus is a kite and a parallelogram, a
   parallelogram is a trapezium.
   ===================================================================== */
const DPT = () => ENG.dpt;
const RS_DPT = k => DPT().RSN[k] ? DPT().RSN[k].t : k;
const dSrc = (mq, o) => Object.assign({ eng:"dpt", mq }, o || {});
const QUADS = ["trapezium", "parallelogram", "rectangle", "rhombus", "square", "kite"];
const anD = nm => DPT().aN(DPT().NAME[nm]);
/* a shape as the tool draws it on its question card: the corners, the marks its definition makes */
const shapePic = nm => ePic("dpt", { mq:{ tab:1, shape:nm } }, "card", { aria:`${cap(anD(nm))}, with the marks its definition makes` });
/* the tool's steps for a question, read without showing them (the choices it offers, the steps' names) */
function stepsOf(src, set){
  engineQ("dpt", Object.assign({}, src, { set:Object.assign({}, src.set || {}, set || {}) }));
  picDirty = true;
  return DPT().ST.slice();
}
const descOf = nm => QUADS.concat(["isosceles", "equilateral"]).filter(d => d !== nm && DPT().ancestors(d).has(nm));
/* shapes of one kind, dragged at random with the tool's own solver (every condition of the definition kept) */
const SAMPLES = {};
function samplesOf(nm){
  if(SAMPLES[nm]) return SAMPLES[nm];
  const D = DPT(), sh = D.SH[nm], out = [sh.pts.map(p => p.slice())];
  let pts = sh.pts.map(p => p.slice());
  for(let t = 0; out.length < 36 && t < 500; t++){
    const i = rnd(0, pts.length - 1), T = [pts[i][0] + (Math.random() - .5) * 3.2, pts[i][1] + (Math.random() - .5) * 3.2];
    const nx = D.dragShape(pts, i, T, sh.def);
    if(nx && D.shapeOK(nx) && D.consErr(nx, sh.def) < 1e-4){ pts = nx; out.push(nx); }
  }
  return SAMPLES[nm] = out;
}
/* is a property true of every one, of some, or of none? (measured on the dragged shapes and the special ones below it) */
function propTruth(nm, key){
  const D = DPT(), f = D.PROP[key].f, holds = p => { try{ return !!f(D.Qof(p)); } catch(e){ return false; } };
  const ss = samplesOf(nm);
  if(ss.every(holds)) return "always";
  if(ss.some(holds) || descOf(nm).some(d => holds(D.SH[d].pts) || samplesOf(d).some(holds))) return "sometimes";
  return "never";
}
/* a property's words as a sentence about a shape */
const propSent = (nm, key) => `In ${anD(nm)}, ${DPT().PROP[key].t}.`;
/* a reason's choices: the right one and three it is confused with (never "from the lines above", never another step's reason in the same chain).
   The reasons for a line of a congruence proof come from Prove It's chips; the rest from the tool's groups. */
const BASIC_R = ["given", "com", "comA", "vert", "alt", "corr", "iso", "tri", "cons"];
function rsChoices(r, avoid){
  const D = DPT(), seen = new Set([r]), out = [r], bad = x => x === "above" || x === "looks" && out.includes("looks") || (avoid || []).includes(x);
  const addAll = list => list.forEach(x => { if(out.length < 4 && !seen.has(x) && !bad(x) && D.RSN[x]){ seen.add(x); out.push(x); } });
  if(BASIC_R.includes(r)){ addAll(D.RCONF[r] || []); addAll(shuffle(D.R_CHIPS.filter(x => x !== "comA" || r === "com"))); }
  for(let t = 0; t < 12 && out.length < 4; t++) addAll(D.reasonChoices(r));
  return out;
}
/* the most general shape below nm that is also y (a rhombus before a square) */
const mostGeneral = list => list.slice().sort((a, b) => DPT().ancestors(a).size - DPT().ancestors(b).size)[0];
/* the steps of a chain of reasoning as answer rows: each quantity found (an angle or a length) with its reason */
const plainOf = h => String(h || "").replace(/<[^>]+>/g, "").replace(/\{([A-Z]+)\}/g, "$1").trim();
/* each value found (an angle or a length) becomes a row: the value and its reason. A step with no value of its own
   (∠ABC = ∠ACB) is printed above the row it leads to, with its reason, unless its reason IS that row's reason. */
function chainRows(chain){
  const D = DPT(), rows = [], all = chain.map(c => c.r).filter(Boolean);
  let pend = [], lastR = null;
  const rT = c => c.r ? D.B(D.RSN[c.r].w(c.p || {})) : c.rr ? c.rr.join("; ") : "";
  chain.forEach(c => {
    if(c.sent) return;
    const t = plainOf(c.h), i = t.indexOf(" = ");
    const nm = c.lab || (i > 0 ? t.slice(0, i).trim() : "");
    const vm = c.v ? plainOf(c.v).match(/(-?\d+(?:\.\d+)?)\s*(°)?/) : t.match(/=\s*(-?\d+(?:\.\d+)?)\s*(°)?\s*$/);
    const okName = /^[a-z]$/.test(nm) || /^∠?[A-Z]{2,3}$/.test(nm);
    if(!okName || !vm || (i > 0 && /[+−×÷]/.test(t.slice(0, i)))){ pend.push(c); return; }
    const carrier = c.r ? null : [...pend].reverse().find(p => p.r);
    const r = c.r || (carrier && carrier.r) || lastR;
    if(!r) return;
    const pre = pend.filter(p => p !== carrier).map(p => `${D.B(p.h)}${rT(p) ? ` (${rT(p)})` : ""}`).join("<br>");
    rows.push({ name:nm, ans:+vm[1], unit:vm[2] ? "°" : "", r, opts:shuffle(rsChoices(r, all.filter(x => x !== r))), pre:pre || null });
    lastR = r; pend = [];
  });
  return rows;
}
/* the reason for one step of a proof (a property's or a test's): a line of the congruence part, or a step after it */
function proofReason(level, src, pf, P, head, view){
  const D = DPT();
  /* a line of the congruence proof (not a given) or a step that follows from it */
  const opts = [];
  P.facts.forEach((L, i) => { if(L.r && L.r !== "given") opts.push({ kind:"l", i, L }); });
  pf.chain.forEach((c, i) => { if(c.r && !c.sent) opts.push({ kind:"c", i, c }); });
  if(!opts.length) return null;
  const o = level === "sweet" ? (opts.find(x => x.kind === "c") && Math.random() < .5 ? pick(opts.filter(x => x.kind === "c")) : pick(opts)) : pick(opts);
  const all = P.facts.map(L => L.r).concat(pf.chain.map(c => c.r)).filter(Boolean);
  if(o.kind === "l"){
    const r = o.L.r;
    return MC(Object.assign(src, { cat:src.cat, view, stop:o.i ? "l" + (o.i - 1) : "in", start:"given",
      q:`${head}${D.inHTML(P)}: ${o.L.k === "com" || o.L.k === "comA" ? `why can we write “${D.stmtHTML(P, o.L)}”` : `why is ${D.stmtHTML(P, o.L)}`}?`, pic:src.pic, same:true,
      opts:rsChoices(r, all.filter(x => x !== r && x !== "given")).map(k => cap(D.B(RS_DPT(k)))),
      why:() => `${D.stmtHTML(P, o.L)}: ${D.B(D.RSN[r].w(o.L))}.` }));
  }
  const r = o.c.r, step = D.B(o.c.h).replace(/^∴\s*/, "");
  return MC(Object.assign(src, { cat:src.cat, view, stop:o.i ? "c" + (o.i - 1) : "concl", start:"given",
    q:`${head}We have proved ${D.nameHTML(P.T1s, P.T2s, "≡")} (${P.test}). So ${step}. Why?`, pic:src.pic, same:true,
    opts:rsChoices(r, all.filter(x => x !== r && x !== "given")).map(k => cap(D.B(RS_DPT(k)))),
    why:() => `${step}: ${D.B(D.RSN[r].w(o.c.p || {}))}.` }));
}
function proofRowsD(P){
  const D = DPT();
  let h = `<div class="wl inL">${D.inHTML(P)}</div>`;
  P.facts.forEach(L => { h += `<div class="wl">${D.lineHTML(P, L)}</div>`; });
  h += `<div class="wl">${D.conclHTML({ t1:P.T1s, t2:P.T2s, sym:"≡", test:P.test })}</div>`;
  return `<div class="pfBox">${h}</div>`;
}

