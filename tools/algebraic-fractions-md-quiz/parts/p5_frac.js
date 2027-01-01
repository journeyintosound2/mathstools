/* =====================================================================
   ALGEBRAIC FRACTIONS — an amount is n/d of v, written the way the tools
   write it: fx(2, 5, "x") is "{2x}/{5}". v is "" (a number), "x", "y",
   "xx" (x²) or "xy". What an answer is worth is worked out with whole
   numbers over whole numbers, never with decimals.
     frQ(o, …)      an answer to type: any right one is right. One that is
                    right but not in simplest form gets a nudge
     wxM(tab, q, o) one of the tool’s own questions as the model
     sqP, brP       a strip or a square cut up, and two bars, drawn small
   ===================================================================== */
const WXE = ENG.wx, { gcd:gcF, lcm:lcF, rF, rM, rD, rAdd, rSub, rat:rtF } = WXE;
const VSX = { "":"", x:"x", y:"y", xx:"x^2", xy:"xy" }, LTX = { "":"x", x:"x", y:"xy", xx:"x", xy:"xy" };
const tpX = (n, v) => v ? (n === 1 ? "" : n) + VSX[v] : String(n), fx = (n, d, v) => d === 1 ? tpX(n, v) : `{${tpX(n, v)}}/{${d}}`, fS = (r, v) => fx(r.n, r.d, v), fA = (z, v) => fx(z[0], z[1], v);
/* 1½ for the page */
const mxS = r => r.n > r.d && r.d > 1 ? `${Math.floor(r.n / r.d)}{${r.n % r.d}}/{${r.d}}` : fS(r, ""), CX = r => XE(mxS(r));
const T2 = (p, s, q) => `${p} ${s} ${q}`, X3 = (p, s, q) => XE(T2(p, s, q));
/* a right answer, then the wrong ones that aren’t worth the same as it or as each other, as the slip leaves them (2x/8, not x/4). W = [[n, d, v, why], …] */
const VTRY = { "":1, x:7.3, y:5.1, xx:53.29, xy:37.23 }, wV = z => z[0] / z[1] * VTRY[z[2] || ""];
const optF = (r, v, W) => { const seen = [r.v * VTRY[v || ""]]; return [[CXs(r, v)]].concat(W.filter(Boolean).filter(z => { if(typeof z[0] === "string") return true; if(!(z[0] > 0 && z[1] > 0)) return false; const w = wV(z); if(seen.some(s => near(s, w))) return false; seen.push(w); return true; }).map(z => typeof z[0] === "string" ? [XE(z[0]), z[1]] : [XE(fx(z[0], z[1], z[2])), z[3]])); };
const CXs = (r, v) => v ? XE(fS(r, v)) : CX(r);
const wxM = (tab, q, o) => Object.assign({ eng:"wx", view:"Where Did the x Go?", mq:Object.assign({ tab, l:"own" }, q) }, o || {}), VWX = "Where Did the x Go?";
const wxA = (tab, l, ok) => levR(WXE, tab, l, ok);
const listQ = L => L.map((z, i) => kLx(i, z)).join(""), cw = n => cap(wordN(n));

/* ---------- typed in the maths box ---------- */
/* is it one fraction in simplest form? A mixed number is fine for a number */
function tidyF(A, t){
  const s = String(t || "").replace(/\s/g, ""), m = /^\(?(\d+)\+(\d+)\/(\d+)\)?$/.exec(s); if(m) return +m[2] >= +m[3] ? "The fraction part should be less than 1." : gcF(+m[2], +m[3]) > 1 ? `${m[2]} and ${m[3]} can both still be divided by ${gcF(+m[2], +m[3])}.` : null;
  if(/\d\.\d|^\.\d/.test(s)) return "Write it as a fraction, not a decimal."; return longX(A);
}
/* r = the right amount, v what is on top. no = [[n, d, v, why] or [text, why], …], at = numbers to try it with */
function chkF(A, t, z){
  const L = LTX[z.v || ""], all = [...L], F0 = P => K => P[0] / P[1] * ({ "":1, x:K.x, y:K.y, xx:K.x * K.x, xy:K.x * K.y })[P[2] || ""], S0 = [...new Set([...A.L, ...all])], is = P => sameX(A.v, F0(P), S0);
  if(is([z.r.n, z.r.d, z.v])){ const m = tidyF(A, t); return m ? { nudge:`That is right so far. ${m}` } : true; }
  const w = (z.no || []).filter(Boolean).find(q => typeof q[0] === "string" ? isE(A, q[0]) : is(q)); if(w) return w[w.length - 1];
  const at = z.at || (z.v ? Object.fromEntries((z.v === "xy" ? ["x", "y"] : z.v === "y" ? ["y"] : ["x"]).map((l, i) => [l, z.r.d < 4 ? z.r.d * 2 : z.r.d])) : null); if(!z.v) return A.L.length ? `There is no ${XE(A.L[0])} in the answer.` : "";
  if(!A.L.length) return `There is no ${XE("x")} in yours.`; const V = F0([z.r.n, z.r.d, z.v])(at), Y = A.v(Object.assign({ x:1, y:1 }, at)); return `Test it with ${listAnd(Object.keys(at).map(l => EQX(l, String(at[l]))))}: it should be ${VX(V)}, but yours is ${isFinite(Y) ? VX(r6(Y)) : "not a number"}.`;
}
const bxF = (z, o) => Object.assign({ al:"Your answer", letters:LTX[z.v || ""], noEq:true, pow:true, rd:rdX, ask:"Type your answer first.", keys:[...LTX[z.v || ""], "/", "²", "(", ")", "×", "+", "−"], hint:`Type it, or use the keys. ${NW("/")} makes a fraction, and → comes out of it.` }, o || {});
const frQ = (o, z, tpl) => MBQ(Object.assign({}, o), [bxF(z, z.box)], tpl || "@0@", ([A], [t]) => chkF(A, t, z), { sol:axText(fS(z.r, z.v)), solX:[z.r.n > z.r.d && !z.v && z.r.d > 1 ? mxS(z.r) : fS(z.r, z.v)] });
/* more than one box: each is marked by itself */
const frQ2 = (o, Z, tpl) => MBQ(Object.assign({}, o), Z.map(z => bxF(z, Object.assign({ al:z.al, sm:true, letters:"x", keys:["x", "/", "²", "(", ")", "+", "−"] }, z.box))), tpl, (V, T) => { const R = V.map((A, i) => chkF(A, T[i], Z[i])), bad = R.map(r => r !== true && !(r && r.nudge)), n = R.find(r => r && r.nudge); if(!bad.some(Boolean)) return n || true; const k = bad.indexOf(true); return { marks:bad.map(b => !b), say:R[k] || "" }; }, { sol:Z.map(z => axText(fS(z.r, z.v))), solX:Z.map(z => z.r.n > z.r.d && !z.v && z.r.d > 1 ? mxS(z.r) : fS(z.r, z.v)) });

/* ---------- pictures on a card ---------- */
const PCX = { a:"#bfdbfe", aS:"#1d4ed8", t:"#5eead4", tS:"#0f766e", x:"#6d28d9", ln:"#334155", sf:"#94a3b8" };
const itX = s => `<tspan font-style="italic">${s}</tspan>`;
/* x across (cut into a[1], a[0] of them) and x or y down, or just rows (cut into f[1], f[0] of them). o.y: "x" or "y" when it is a rectangle · o.w, o.h */
function sqP(a, f, o){
  o = o || {}; const W = o.w || (o.y ? 190 : 250), H = o.h || (o.y ? 150 : 104), l = o.y ? 12 : 8, t = 30, r = o.y ? 34 : 8, cw2 = W / a[1], rh = H / f[1], X = i => l + i * cw2, Y = j => t + j * rh; let h = `<rect x="${l}" y="${t}" width="${W}" height="${H}" fill="#fff"/>`;
  h += `<rect x="${l}" y="${t}" width="${f1n(a[0] * cw2)}" height="${f1n(o.y ? f[0] * rh : H)}" fill="${PCX.a}"/>`; if(!o.y) h += `<rect x="${l}" y="${t}" width="${f1n(a[0] * cw2)}" height="${f1n(f[0] * rh)}" fill="${PCX.t}"/>`; else h += `<rect x="${l}" y="${t}" width="${f1n(a[0] * cw2)}" height="${f1n(f[0] * rh)}" fill="${PCX.t}"/>`;
  for(let i = 1; i < a[1]; i++) h += `<path d="M${f1n(X(i))} ${t}V${t + H}" stroke="${PCX.ln}" stroke-width="1.6"/>`; for(let j = 1; j < f[1]; j++) h += `<path d="M${l} ${f1n(Y(j))}H${l + W}" stroke="${PCX.ln}" stroke-width="1.6"/>`;
  h += `<rect x="${l}" y="${t}" width="${W}" height="${H}" fill="none" stroke="${PCX.ln}" stroke-width="2.4"/><path d="M${l + 1} ${t - 5}V${t - 10}H${l + W - 1}V${t - 5}" fill="none" stroke="${PCX.x}" stroke-width="2"/><text x="${l + W / 2}" y="${t - 15}" font-size="19" text-anchor="middle" fill="${PCX.x}">${itX("x")}</text>`;
  if(o.y) h += `<path d="M${l + W + 5} ${t + 1}H${l + W + 10}V${t + H - 1}H${l + W + 5}" fill="none" stroke="${PCX.x}" stroke-width="2"/><text x="${l + W + 23}" y="${t + H / 2 + 6}" font-size="19" text-anchor="middle" fill="${PCX.x}">${itX(o.y)}</text>`;
  return `<svg class="pcPic wxP" viewBox="0 0 ${l + W + r} ${t + H + 8}" role="img" aria-label="${o.y ? "A square" : "A strip"} cut into ${a[1]} across and ${f[1]} down. ${a[0]} by ${f[0]} of the pieces are green.">${h}</svg>`;
}
/* lines of working, one under the other, each with its number */
const WLN = L => `<span class="lnQ">${L.map((z, i) => `<span class="lnQn">Line ${i + 1}</span><span class="lnQe">${z}</span>`).join("")}</span>`;
