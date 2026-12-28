/* =====================================================================
   POWERS, as they are written and as they are read. A base is purple and
   an index is orange, everywhere.
     Hq("2^3 × 5")     the words on a page (the tools' own writer)
     rdT(text)         → { v what it is worth, T [[base, index]…] as typed }
                         for 2^3×3^2×5, or { err }
     IXB(o)            a maths box for powers and × only
   ===================================================================== */
const PXE = LND || MOF || HLD || ILD, { pwV, timesS, nS } = PXE, Hq = s => PXE.H(s), pwQ = (b, n) => Hq(`${b}^{${n}}`), xs = L => Hq(L.map(nS).join(" × ")), SG = s => `<span class="nw">${s}</span>`;
const pF = n => { const L = []; let m = n; for(let d = 2; d * d <= m; d++) while(m % d === 0){ L.push(d); m /= d; } if(m > 1) L.push(m); return L; }, isPr = n => n > 1 && pF(n).length === 1, xpo = n => { const O = []; pF(n).forEach(p => { const z = O[O.length - 1]; if(z && z[0] === p) z[1]++; else O.push([p, 1]); }); return O; };
const sumL = L => L.reduce((a, v) => a + v, 0), prdL = L => L.reduce((a, v) => a * v, 1), facsQ = n => { const L = []; for(let a = 1; a <= n; a++) if(n % a === 0) L.push(a); return L; }, prsQ = n => { const L = []; for(let a = 2; a * a <= n; a++) if(n % a === 0) L.push([a, n / a]); return L; }, digS = n => sumL([...String(n)].map(Number));
/* 72 → "2^3 × 3^2", and the same for the page */
const ixS = E => E.map(([p, e]) => e === 1 ? nS(p) : `${nS(p)}^${e > 9 ? `{${e}}` : e}`).join(" × "), IXH = n => Hq(ixS(typeof n === "number" ? xpo(n) : n)), IXT = n => xpo(n).map(([p, e]) => e === 1 ? String(p) : `${p}^(${e})`).join("×");
const NTH = ["", "", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times", "nine times", "ten times"], tmsW = n => NTH[n] || `${n} times`, manyOf = (n, b) => n === 1 ? `one ${b}` : `${wordN(n)} ${b}s`, unitP = (b, n) => n === 1 ? nS(b) : `${nS(b)}^{${n}}`, whV = (b, n) => n > 6 ? `${Array(n).fill(0).map((z, i) => `<span class="nw eqn">${nS(b)}${i < n - 1 ? " ×" : ` = ${nS(pwV(b, n))}`}</span>`).join(" ")}` : `${Hq(timesS(b, n))} = ${nS(pwV(b, n))}`; /* a long one may break after a × */
/* the usual slips for b^n */
const slipP = (b, n) => { const v = pwV(b, n); return [[b * n, `That is ${b} × ${n}. But ${pwQ(b, n)} is ${manyOf(n, b)} <b>multiplied</b>: ${Hq(timesS(b, Math.min(n, 6)))}${n > 6 ? " and so on" : ""}.`], [b + n, `That is ${b} + ${n}. But ${pwQ(b, n)} is ${manyOf(n, b)} multiplied.`], n > 1 ? [v / b, `That is ${pwQ(b, n - 1)}. There is one more ${b} to multiply by.`] : null, [v * b, `That is ${pwQ(b, n + 1)}, one ${b} too many.`], b !== n ? [pwV(n, b), `That is ${pwQ(n, b)}. In ${pwQ(b, n)}, the ${b} is the number that is multiplied.`] : null].filter(z => z && z[0] !== v && isInt(z[0]) && Math.abs(z[0]) < 1e12); };
/* what the student typed: powers of whole numbers, multiplied */
function rdT(t){
  if(empty(t)) return { err:"empty" }; if(/☐/.test(t)) return { err:HOLE }; const S = String(t).replace(/[×·*]/g, "*").replace(/\s+/g, ""); if(/[+\-−=÷/.]/.test(S)) return { err:`Use numbers, × and powers only, such as ${Hq("7^2 × 11")}.` };
  const P = S.split("*"); if(P.some(z => !z)) return { err:"Something is missing next to a ×." }; const T = P.map(z => { const m = /^\(?(\d+)\)?(?:\^\(?(\d+)\)?)?$/.exec(z); return m ? [+m[1], m[2] == null ? 1 : +m[2]] : null; });
  if(T.some(z => !z)) return { err:"I can’t read that. Check the powers and the × signs." }; const v = prdL(T.map(([b, n]) => pwV(b, n))); return { v, T, own:P.length };
}
const IXB = o => Object.assign({ al:"In index form", letters:"", pow:true, also:"×", noEq:true, rd:rdT, keys:["^", "²", "×"], ask:"Type your answer first.", hint:"Type it, or use the keys. <b>^</b> goes up to the index, and → comes back down." }, o || {});
/* is it the product of its prime factors, in index form? */
const ixOK = N => ([A]) => {
  const { v, T } = A, W = nS(N); if(T.length === 1 && T[0][1] === 1 && v === N) return { nudge:`That is ${W} itself. Write it with prime numbers multiplied.` };
  const bad = T.find(([b]) => b > 1 && !isPr(b)); if(T.some(([b]) => b === 1)) return v === N ? { nudge:"Leave the 1 out. It isn’t prime, and it changes nothing." } : "1 isn’t a prime number, so it isn’t in the answer.";
  if(v !== N) return `That is worth ${nS(v)}, not ${W}.`; if(bad) return `${nS(bad[0])} isn’t prime: ${nS(bad[0])} = ${xs(pF(bad[0]))}.`;
  const B = T.map(z => z[0]); if(new Set(B).size < B.length) return { nudge:`That is ${W}. Now write each prime number once, with an index.` }; return true;
};
const lnM = (q, o) => Object.assign({ eng:"ln", view:VIEW.ln, mq:Object.assign({ l:"sweet" }, q) }, o || {}), moM = (q, o) => Object.assign({ eng:"mo", view:VIEW.mo, mq:Object.assign({ l:"sweet" }, q) }, o || {});
/* a power with a box for the base and a box for the index */
const PWBOX = (i, j) => `<span class="pwB">@${i}@<sup>@${j}@</sup></span>`;
/* numbers as cards */
const kLn = (i, t) => `<span class="kL"><b>${i + 1}.</b>&nbsp;${t}</span>`;
