/* =====================================================================
   QUESTIONS — the figures come from the teaching tools' own makers (or
   are built in the same format, for a single step), with a chain of
   reasoning: each link has a value, a reason and the arc it uses. So the
   question, the answer, the working and the model can't disagree.

   An item: { cat, eng ("ftc", "fta" or null), mq (the tool's question), R
   (its figure and chain), stop (the last model step before checking),
   start (the step it opens on), maskV (values hidden until checked), q,
   pic, steps:[one] }. A step is
     chain  a value and a reason for every row (the usual question),
     mc     a choice (words, or small pictures, or arcs to click).
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, maskV:o.maskV || null, q:o.q, pic:o.pic || "", lines, steps:[step],
    view:o.view || "", key:o.key || "", same:!!o.same, after:!!o.after, tap:o.tap || null, hint0:o.hint0 || "", chainR:o.chainR || null, figW:o.figW || null, n0T:o.n0T || "", givenT:o.givenT || "", stepT:o.stepT || null };
}
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null, id:(o.ids || [])[i] }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcPics = !!o.pics; it.sideBy = !!o.sideBy; it.mcRow = !!o.row && longest <= 24; it.mcTwo = !it.mcPics && (!!o.two || (!!o.row && longest > 24));
  return it;
}

/* ---------------- the reasons ---------------- */
const A_RS = {}, QCONF = {};
Object.keys(ENG).forEach(k => { Object.assign(A_RS, ENG[k].RS); Object.assign(QCONF, ENG[k].CONF); });
/* wrong reasons for a step both tools leave out; and none that would also be true beside the right one */
Object.assign(QCONF, { midB:["tanR", "eqAng", "iso"], perpB:["eqDist", "tanR", "pyth"], pyth:["tri", "perpB", "iso"], eqAng:["iso", "eqDist", "tri"], eqDist:["perpB", "eqAng", "tanR"], distEq:["perpB", "eqAng", "tanR"] });
if(!ENG.ftc) QCONF.pyth = ["tri", "cc", "same"];
/* short names, for a list to choose from beside several steps (the full wording is on the buttons and in the working) */
const RSHORT = { cc:"angle at the centre is twice", same:"angles standing on the same arc", semi:"angle in a semicircle", cyc:"opposite angles, cyclic quad", cycE:"exterior angle, cyclic quad",
  perpB:"perpendicular from the centre", midB:"centre to midpoint of chord", eqAng:"equal chords, equal angles", eqDist:"equal chords, equal distances", distEq:"equal distances, equal chords",
  tanR:"tangent ⊥ radius", alt:"alternate angles, parallel lines" };
const RSN = k => A_RS[k] ? A_RS[k].t : k;
const RSS = k => RSHORT[k] || RSN(k);
/* what each reason is for: said when it is chosen and doesn't fit */
const USEIT = {
  cc:"it is for an angle at the centre and an angle at the circumference standing on the same arc",
  same:"it is for two angles at the circumference standing on the same arc",
  semi:"it is for an angle at the circumference standing on a diameter",
  cyc:"it is for two opposite corners of a quadrilateral with all four corners on the circle",
  cycE:"it is for a cyclic quadrilateral with one side extended",
  iso:"it is for the two base angles of a triangle with two equal sides",
  tri:"it is for the three angles of one triangle",
  triE:"it is for a triangle with one side extended",
  point:"it is for all the angles round one point",
  line:"it is for angles side by side on a straight line",
  alt:"it needs a pair of parallel lines",
  pyth:"it is for the three sides of a right-angled triangle",
  perpB:"it is for a line from the centre at right angles to a chord",
  midB:"it is for a line from the centre to the midpoint of a chord",
  bisO:"it is for finding the centre",
  eqAng:"it compares the angles at the centre that equal chords make",
  eqDist:"it starts with equal chords and gives equal distances from the centre",
  distEq:"it starts with equal distances from the centre and gives equal chords",
  tanR:"it is for a tangent and the radius to the point where it touches",
  rad:"it is for two radii of the same circle"
};
/* the reasons fall into these groups in the results */
const RCAT = { cc:"cr-cc", same:"cr-same", semi:"cr-semi", cyc:"cr-cyc", cycE:"cr-cyce", perpB:"cr-perp", midB:"cr-perp", bisO:"cr-perp", eqAng:"cr-equal", eqDist:"cr-equal", distEq:"cr-equal", tanR:"cr-tan", draw:"cr-draw" };
const rcat = k => RCAT[k] || "cr-gen";

/* ---------------- words ---------------- */
/* a pronumeral in a sentence is italic */
const itX = s => String(s).replace(/(^|[^A-Za-z&;#<\/])([xyr])(?![A-Za-z;>])/g, '$1<i class="mv">$2</i>').replace(/(\d)([xy])(?![A-Za-z])/g, '$1<i class="mv">$2</i>');
const nbW = s => String(s).replace(/∠([A-Z]+) = /g, "∠$1\u00a0=\u00a0").replace(/([A-Z]{2}) ([=⊥∥]) /g, "$1\u00a0$2\u00a0").replace(/(\d) (cm|m|km)\b/g, "$1\u00a0$2");
const wq = s => itX(nbW(s));
/* the working, one line for each step, as it is written: the reason in brackets */
function solHTML(R, from){
  if(!R.chain.length) return "";
  return `<div class="sol">` + R.chain.slice(from || 0).filter(c => !c.draw).map(c => c.lines.map(h => `<div class="solL">${typeof h === "string" ? h : h.sent != null ? h.sent : h.h}</div>`).join("")).join("") + `</div>`;
}

/* ---------------- slips: a wrong value that comes from a known mistake ---------------- */
/* a family of quizzes can add its own: f(c, R, u, v, add), u = the values the step uses. They come first */
const SLIPX = [];
const given = (R, k) => { const a = R.fig.ang[k], l = R.fig.len[k], c = R.chain.find(x => x.key === k); return a ? a.val : l ? l.val : c ? c.val : null; };
function slipsFor(c, R){
  const u = (c.uses || []).map(k => given(R, k)).filter(v => v != null), v = c.val, out = [], add = (x, msg) => { if(x != null && isFinite(x) && x > 0) out.push({ x, msg }); };
  const len = c.u !== "°" && c.u !== "";
  if(R.alg && c.key === "alg"){ (R.algSlips || []).forEach(s => add(s.x, s.msg)); return out; }
  SLIPX.forEach(f => f(c, R, u, v, add));
  if(c.r === "cc" && u.length){
    const atO = /^(O|AOB|BOD|BOC|R)$/.test(c.key) && R.fig.ang[c.key] && R.fig.ang[c.key].v === "O";
    if(u.length === 1){
      if(atO){ add(u[0] / 2, "You halved it. The angle at the centre is the bigger one: twice the angle at the circumference."); add(u[0], "Those two aren’t equal: one is at the centre, so it is twice the other."); add(360 - 2 * u[0], "That is the other angle at the centre. Follow the arms to see which arc the angle at the circumference stands on."); }
      else { add(u[0] * 2, "You doubled it. The angle at the circumference is the smaller one: half of the angle at the centre."); add(u[0], "Those two aren’t equal: one is at the centre, so it is twice the other."); add((360 - u[0]) / 2, "That is half of the reflex angle. Follow the arms to see which arc this angle stands on."); }
      add(180 - u[0], "Those angles don’t add to 180°: one is twice the other.");
    }
  }
  if(c.r === "same" && u.length === 1){ add(u[0] * 2, "Both angles are at the circumference, so neither is twice the other: they are equal."); add(u[0] / 2, "Both angles are at the circumference, so neither is twice the other: they are equal."); add(180 - u[0], "Angles standing on the same arc are equal. They don’t add to 180°."); }
  if(c.r === "cyc" && u.length === 1){ add(u[0], "Opposite angles of a cyclic quadrilateral add to 180°. They aren’t equal."); add(360 - u[0], "Opposite angles add to 180°, not 360°."); add(90 - u[0], "Opposite angles add to 180°, not 90°."); add(u[0] / 2, "Opposite angles of a cyclic quadrilateral add to 180°."); }
  if(c.r === "cycE" && u.length === 1){ add(180 - u[0], "That would be the angle beside it. The exterior angle is equal to the interior angle at the opposite corner."); add(2 * u[0], "They are equal: there is no angle at the centre here."); }
  if(c.r === "iso" && u.length === 1){
    if(Math.abs(u[0] - v) < 1e-6){ add(180 - 2 * u[0], "That is the angle between the two equal sides. The base angles are equal to each other."); add(180 - u[0], "That is the other two angles of the triangle together. The base angles are equal to each other."); add((180 - u[0]) / 2, "The angle you know is a base angle already. The other base angle is equal to it."); }
    else { add(180 - u[0], "That is both base angles together: share it equally between them."); add(u[0], "The equal angles are the base angles, opposite the equal sides. The angle you know is the one between those sides."); add(180 - 2 * u[0], "The angle you know is between the equal sides, so it isn’t one of the base angles."); }
  }
  if(c.r === "tri"){ u.forEach(x => { add(180 - x, "Take away all of the other angles in the triangle, not just one."); }); add(u.reduce((a, b) => a + b, 0), "That is the other angles added. Take that away from 180°."); if(u.length === 1) add(360 - 90 - u[0], "The angles of a triangle add to 180°, not 360°."); }
  if(c.r === "point" && u.length === 1){ add(180 - u[0], "Angles at a point add to 360°. (180° is for a straight line.)"); add(u[0] / 2, "Angles at a point add to 360°."); }
  if(c.r === "eqAng" && u.length === 1 && c.u === "°") add((180 - u[0]) / 2, "That is a base angle of the triangle. The angles at the centre are equal.");
  if(c.r === "perpB" && u.length === 1){ add(u[0], "Compare the whole chord with half of it: the perpendicular from the centre cuts the chord in half."); add(v > u[0] ? u[0] / 2 : u[0] * 2, v > u[0] ? "That halves it again: the whole chord is twice as long." : "That doubles it: AM is only half of the chord."); }
  if(c.r === "pyth"){
    const HYP = R.hypN && R.hypN[c.key] || "The radius";
    const H = Math.max(v, ...u), legs = u.filter(x => x !== H);
    if(u.length === 2){ if(v < H){ add(Math.sqrt(u[0] * u[0] + u[1] * u[1]), `You added the squares. ${HYP} is the hypotenuse here, so take one square from the other.`); add(Math.abs(u[0] - u[1]), "Square the lengths first: Pythagoras’ theorem uses the squares."); add(Math.abs(u[0] * u[0] - u[1] * u[1]), "That is the square of the length: take the square root."); }
      else { add(u[0] + u[1], "Square the lengths first: Pythagoras’ theorem uses the squares."); add(u[0] * u[0] + u[1] * u[1], "That is the square of the length: take the square root."); add(Math.sqrt(Math.abs(u[0] * u[0] - u[1] * u[1])), "You took one square from the other. This side is the hypotenuse, so add the squares."); } }
    (R.wholeOf && R.wholeOf[c.key] || []).forEach(x => add(x, "It looks as if you used the whole chord. The right-angled triangle has only half of it."));
  }
  if(len && c.key === "ME"){ const o = given(R, "OM"), r = given(R, "OA"); add(o, "That is how far the surface is from the centre. The depth goes right down to the bottom of the pipe."); add(v < r ? r + o : r - o, v < r ? "The water is below the centre here, so take OM away from the radius." : "The water is above the centre here, so add OM to the radius."); add(r, "That is the radius. Is the surface level with the centre?"); }
  return out;
}

/* ---------- a question to think about at each step ----------
   The model says it before checking; it is also the hint for a value that is wrong and isn’t a known slip. */
const triOf = c => c.p && c.p.tri ? `△${c.p.tri}` : "the triangle";
const HINTS = {
  cc:(c, R) => R.alg ? "Follow the arms of both angles. One is at the centre and one is on the circle. How is the size of one related to the other? Write that as an equation." : "Follow the arms of both angles: they stand on the same arc, the one lit up. One is at the centre and one is on the circle. How are their sizes related?",
  same:(c, R) => R.alg ? "Follow the arms of both angles to the arc. What do you know about two angles like that? Write it as an equation." : "Follow the arms to the arc that is lit up. Which angle that you know stands on that arc too?",
  semi:() => "AB goes through the centre. Which arc does the angle at C stand on, and how big is the angle at the centre on that arc?",
  cyc:(c, R) => R.alg ? "All four corners are on the circle, and these two are opposite each other. What do they add to? Write it as an equation." : "All four corners are on the circle. Which corner is opposite this one, and what do the two angles add to?",
  cycE:() => "One side of the quadrilateral has been extended. Which interior angle is at the opposite corner?",
  iso:c => { const e = (c.p && c.p.eq || "").split(" = "); return e.length === 2 ? `${c.p.eq}${e.every(x => x.includes("O")) ? ": they are both radii" : ""}. What does that tell you about the angles of △${c.p.tri}?` : "Two sides are equal. What does that tell you about the angles?"; },
  tri:(c, R) => R.alg ? "The angle at C is known now. What do the three angles of △ABC add to? Write it as an equation." : `Look at the three angles of ${triOf(c)}. Which ones do you know?`,
  point:() => "This angle and the one beside it make a full turn about O. How many degrees is that?",
  alt:c => `${c.p && c.p.par || "Two lines are parallel"}, and another line crosses both of them. Look for a Z shape.`,
  pyth:() => "This triangle has a right angle. Which side is the hypotenuse, and which two lengths do you know?",
  perpB:() => "The line from the centre is at right angles to the chord. What does it do to the chord?",
  midB:() => "M is the midpoint of the chord, and O is the centre. What angle does OM make with the chord?",
  eqAng:(c, R) => R.fam === "poly" ? "The sides of the polygon are equal chords. How many equal angles do they make at the centre, and what do those add to?" : "The two chords are the same length. Compare the angles they make at the centre.",
  eqDist:() => "The two chords are the same length. Compare how far they are from the centre.",
  distEq:() => "The two chords are the same distance from the centre. What does that tell you about them?",
  tanR:() => "PT only touches the circle, at T. What angle does it make with the radius OT?",
  rad:() => "E is the lowest point of the pipe, so OE is a radius. What do you do with OM to get the depth?"
};
/* a step without a reason of its own has its hint by its name */
const HINTK = { MN:() => "O is between the two chords. Use OM and ON.", MN2:() => "Both chords are on the same side of O now. Use OM and ON again." };
/* questions whose model steps are there at Medium without asking for them */
const FREE_CATS = new Set();
/* the tools' settings while their model is in the panel */
const MODELSET = { pred:false, why:false, conv:true };
const hintFor = (c, R) => HINTK[c.key] && !(c.r && HINTS[c.r]) ? HINTK[c.key](c, R) : (HINTS[c.r] ? HINTS[c.r](c, R) : "What do you know now?");
/* ---------------- a value and a reason for every step ----------------
   o: { cat, eng, mq, R, level, q (or words + ask from R), names:{key:[lead words]}, pre:{key:html},
        only:[keys] = the steps that are asked (the others only show in the working),
        eq:{ key, opts:[[id, html, x, why]], ok, ask } = choose the equation first: it goes with the reason of the step "key", and
          the value (its own mark) comes after. x = the value that equation would give,
        slips:{key:[{x, msg}]}, all:true = nothing the figure finds is shown before checking, tail:words after the question }
   A step with no value (PA = PB) asks only for its reason. */
/* the wrong reasons for a step: never one that would be right as well (the tool's own check) */
const wrongFor = (c, R, rk, eng) => { const ok = k => k !== rk && A_RS[k] && !(ENG[eng].clashR && ENG[eng].clashR(Object.assign({}, c, { r:rk }), R, k)); return distinct(QCONF[rk].filter(ok).concat(["point", "tanR", "line", "same", "perpB"].filter(ok))); };
const NOPT = { sweet:2, mild:3, medium:4, spicy:4 };
const isWhole = v => Math.abs(v * 10 - Math.round(v * 10)) < 1e-7;
function FIND(o){
  const R = o.R, ch = R.chain, level = o.level, spicy = level === "spicy", drawAt = ch.findIndex(c => c.draw), askDraw = drawAt >= 0 && spicy && !o.predraw;
  const rows = [], maskV = {};
  ch.forEach((c, i) => {
    if(c.draw){ if(askDraw) rows.push({ draw:true, key:"draw", name:"Draw in", opts:shuffle(c.opts.slice()), r:c.ok, why:c.sayT }); return; }
    if(o.only ? !o.only.includes(c.key) : c.noAsk && !(o.askToo || []).includes(c.key)) return;
    const rk = c.r && !(o.noReason || []).includes(c.key) ? c.r : null, optsR = r0 => shuffle([r0].concat(wrongFor(c, R, r0, o.eng)).slice(0, NOPT[level]));
    if(o.eq && !rows.some(r => r.eq)){
      const e = ch.find(x => x.key === o.eq.key), er = e.r;
      rows.push({ eq:true, key:"eq", name:"the equation", ask:o.eq.ask || "Which equation is right?", eopts:shuffle(o.eq.opts.slice()), eok:o.eq.ok, r:er, opts:shuffle([er].concat(wrongFor(e, R, er, o.eng)).slice(0, NOPT[level])) });
    }
    if(c.val == null){ rows.push({ st:true, key:c.key, name:(o.names || {})[c.key] || c.name, r:rk, opts:optsR(rk), why:c.tip, pre:(o.pre || {})[c.key] || "" }); return; }
    const whole = isWhole(c.val);
    rows.push({ key:c.key, name:(o.names || {})[c.key] || c.name, unit:c.u, ans:whole ? r10(c.val) : rd(c.val, 2), dp:whole ? null : 2, tolX:whole ? null : .021, r:rk, p:c.p,
      opts:rk && !o.eq ? optsR(rk) : null, slips:((o.slips || {})[c.key] || []).concat(slipsFor(c, R)).filter(s => Math.abs(s.x - c.val) > .03), hint:hintFor(c, R), pre:(o.pre || {})[c.key] || "" });
    if(o.eq) rows[rows.length - 1].r = null;
    const A = R.fig.ang[c.key], L = R.fig.len[c.key];
    if(A) maskV[c.key] = A.show === "x" ? A.name : "?";
    if(L) maskV[c.key] = L.whole ? `${L.a}${L.b} = ${L.show === "x" ? L.name : "?"}` : L.show === "x" ? L.name : "?";
  });
  if(o.all){ [R.fig.ang, R.fig.len].forEach(G0 => Object.keys(G0).forEach(k => { const A = G0[k]; if(maskV[k] == null && A.show !== "given") maskV[k] = A.show === "x" ? A.name : "?"; })); }
  const nV = rows.filter(r => !r.draw).length, dec = rows.some(r => r.dp != null);
  const tail = o.tail != null ? o.tail : nV > 1 ? " Work one step at a time, with a reason for each." : askDraw ? "" : " Give the reason too.";
  const q = o.q != null ? o.q : `${wq(R.words)} ${wq(R.ask)}${tail}${dec ? " Give lengths to 2 decimal places where you need to." : ""}`;
  const last = ch.reduce((m, c, i) => (o.only ? !o.only.includes(c.key) : c.noAsk && !(o.askToo || []).includes(c.key)) ? m : i, 0), pre = drawAt >= 0 && !askDraw;
  const start = pre ? "s" + drawAt : "given";
  const it = itemOf({ cat:o.cat, eng:o.eng, mq:o.mq, R, q, stop:"s" + last, start, same:true, maskV, view:o.view || "", key:o.key || "", pic:ePic(o.eng, o.mq, o.all ? safeR(R, true) : R, start, { maskV, u:o.u, H:o.H }), givenT:o.givenT, stepT:o.stepT }, [], stepOf(o.cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), esel:rows.map(() => null), emarks:null, efirst:null, vmarks:null, rmarks:null, rfirst:null, level, why:() => solHTML(R) }));
  it.chainR = R; it.R0 = safeR(R, o.all);
  return it;
}
/* before checking, a right angle the student is asked for isn't drawn as one. all: nor is any mark that a step brings in */
const safeR = (R, all) => {
  const ang = {}, hid = [];
  Object.keys(R.fig.ang).forEach(k => { const A = R.fig.ang[k]; ang[k] = Object.assign({}, A, { raOnly:false }); if(A.show !== "given" && Math.abs(A.val - 90) < 1e-6) hid.push(A.v); });
  return Object.assign({}, R, { fig:Object.assign({}, R.fig, { ang, ra:(R.fig.ra || []).filter(x => !hid.includes(x[0]) && !(all && x[3] != null)), tick:(R.fig.tick || []).filter(x => !(all && x[3] != null)) }) });
};
/* a picture question, or a claim to judge, with the same figure as a model after checking */
const picOf = (eng, mq, R, step, o) => ePic(eng, mq, R, step || "given", o);
/* a figure of our own in the tool's format */
const ownR = (o, fam) => Object.assign({ tab:o.tab || 2, kind:"use", fam:fam || "own", chain:[], words:"", ask:"", find:[] }, o, { fig:Object.assign({ r:1, segs:[], ra:[], tick:[], ang:{}, len:{} }, o.fig) });
const ownQ = tab => ({ tab, kind:"use", fam:"own" });
/* ---------------- always, sometimes or never ---------------- */
const ASN = ["always true", "sometimes true", "never true"];
function trueItem(cat, eng, bank, level){
  const li = LVN[level], F = ENG[eng], x = pick(bank.filter(b => b.l <= li && b.l >= li - 2)), mq = x.tab ? (x.tab === 5 && eng === "ftc" ? F.make5("points") : x.mq ? x.mq(F) : F.proveQ(x.tab)) : null;
  return MC({ cat, eng, mq, R:mq ? (x.R ? x.R(F, mq) : F.derive(mq)) : null, after:!!mq, q:`Is this always, sometimes or never true?<span class="claim">${x.t}</span>`, opts:ASN, right:x.a, keep:true, key:x.t, view:x.view || "Why?", why:() => `It is <b>${ASN[x.a]}</b>. ${wq(x.y)}` });
}
/* ---------------- spot the mistake ---------------- */
const NOWRONG = "Nothing is wrong: the answer is right";
/* m: { q, R, eng, lines, right (a key), pool:{key:text}, why, step } */
function misItem(cat, m, level){
  const who = pick(NAMESP), keys = Object.keys(m.pool).filter(k => k !== m.right && !(m.not || []).includes(k)), others = shuffle(keys).slice(0, m.right === "ok" ? 3 : 2);
  const opts = [m.right === "ok" ? NOWRONG : m.pool[m.right]].concat(others.map(k => m.pool[k]), m.right === "ok" ? [] : [NOWRONG]);
  return MC({ cat, eng:m.eng, mq:m.mq, R:m.R, same:true, stop:"given", start:"given", q:`${wq(m.words)} ${who} writes:<span class="claim work">${m.lines.map(l => `<span class="cl">${wq(l)}</span>`).join("")}</span>Is ${who} right? If not, what went wrong?`,
    pic:picOf(m.eng, m.mq, m.R, m.step || "given", { skip:m.skip }), opts, key:cat + m.right, view:"The question", why:() => (m.right === "ok" ? "The working is right. " : "") + wq(m.why) + solHTML(m.R) });
}
