
/* =====================================================================
   MARKING
   ===================================================================== */
const notExact = v => { let d = v.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d !== 1; };
function markNum(f, raw){
  if(empty(raw)) return { invalid:f.est ? "Type both numbers." : NUM_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:NUM_MSG[r.err] || NUM_MSG.read };
  if(f.tol != null){
    if(Math.abs(qv(r.v) - qv(f.ans)) <= f.tol + 1e-9) return { ok:true };
    return { ok:false };
  }
  if(qeq(r.v, f.ans)){
    if(r.frac && !r.simp) return { nudge:`That's equal, but write the fraction in simplest form.` };
    return { ok:true };
  }
  if(r.dec && notExact(f.ans) && Math.abs(qv(r.v) - qv(f.ans)) < .05) return { nudge:`Close, but that decimal isn't exact. Give it as a fraction, like ${numT(f.ans)}.` };
  if(f.int && !isInt(r.v)) return { ok:false };
  const sl = (f.slips || []).find(o => o.v && qeq(o.v, r.v));
  if(sl) return { ok:false, why:sl.msg, v:r.v };
  return { ok:false, v:r.v };
}
/* a point clicked on the plane in the card */
function markCp(f, raw){
  if(!raw) return { invalid:"Click a point on the grid." };
  if(f.test(raw.x, raw.y)) return { ok:true };
  const h = f.hint ? f.hint(raw.x, raw.y) : "";
  return { ok:false, why:h };
}
/* an equation in x and y, typed: right when it is the same line (any form); a letter's subject form asked for is a nudge */
function markEq2(f, raw){
  if(empty(raw)) return { invalid:"Type the equation, with = in it." };
  const r = readEq2(raw);
  if(r.err) return { invalid:EQ2_MSG[r.err] || EQ2_MSG.read };
  if(qz(r.a) && qz(r.b)) return { invalid:"The equation needs an x or a y in it." };
  const targets = f.either || [f.target];
  const hit = targets.findIndex(e => sameLine(r, e));
  if(hit < 0){
    if(f.other && sameLine(r, f.other)) return { ok:false, why:"That's the other fact." };
    return { ok:false };
  }
  if(f.form){
    const s = f.form, o = other(s);
    const lone = side => side.n_t === 1 && qeq(side[s], ONE) && qz(side[o]) && qz(side.n);
    const L = r.L, R = r.R;
    const subjL = lone(L) && qz(R[s]), subjR = lone(R) && qz(L[s]);
    if(!subjL && !subjR) return { nudge:`That's equal, but ${s} isn't on its own yet: make ${s} the subject (${s} = …).` };
    const rest = subjL ? R : L;
    if(!rest.collected) return { nudge:"That's right, now tidy the other side: one term of each kind." };
  }
  return { ok:true, hit };
}
function markField(f, s){
  const raw = s.vals[f.base];
  if(f.t === "num") return markNum(f, raw);
  if(f.t === "yn") return raw == null ? { invalid:"Choose Yes or No." } : { ok:raw === f.ans };
  if(f.t === "cp") return markCp(f, raw);
  if(f.t === "eq2") return markEq2(f, raw);
  return { ok:false };
}
/* a pair: the usual slips named (swapped round, one letter right, on one line but not the other) */
function pairWhy(it, res, s){
  const p = it.pair; if(!p) return "";
  const vx = res[0].v, vy = res[1].v;
  const lx = p.lx || LV("x"), ly = p.ly || LV("y");
  if(vx && vy && qeq(vx, p.Y) && qeq(vy, p.X) && !qeq(p.X, p.Y)) return `The two numbers are the right ones but swapped round: ${lx} is ${numH(p.X)}.`;
  if(res[0].ok && !res[1].ok) return `${lx} is right. Put it into one of the equations to find ${ly}.`;
  if(res[1].ok && !res[0].ok) return `${ly} is right. Put it into one of the equations to find ${lx}.`;
  if(vx && vy && p.e1 && p.e2){
    const a = at2(p.e1, vx, vy), b = at2(p.e2, vx, vy);
    if(a && !b) return `That pair makes ${TAG[1]} true but not ${TAG[2]}: it is on line ${TAG[1]}, not where the lines cross.`;
    if(b && !a) return `That pair makes ${TAG[2]} true but not ${TAG[1]}: it is on line ${TAG[2]}, not where the lines cross.`;
  }
  return "";
}
function markStep(it, s){
  if(s.t === "fields"){
    const res = s.fields.map(f => markField(f, s));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    if(it.both && res.every(r => r.ok) && res[0].hit === res[1].hit){ res[1] = { ok:false, why:"That's the same fact twice: write one equation for each fact." }; }
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = pairWhy(it, res, s) || res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}
