/* =====================================================================
   THE PIECES OF A QUESTION
   t: mc   one choice                         two  a choice, then the reason or the evidence for it
      cf   things to sort                     num  numbers to type
      dz   something to do on a number line, or a tower to drag (c5_pics.js)
      tap  parts of a graph to tap            gp   a sentence built from choices
   m0: the model before checking (never the answer: the question's own data before anything is worked out, or a WORKED EXAMPLE
       with other data)
   m1: the model after checking: the tool's own steps for this question
   ===================================================================== */
const own = f => typeof f === "function" ? f : () => f;
function item(cat, q, s, o){ return Object.assign({ cat, q, steps:[Object.assign({ cat, first:null, last:false, tries:0, nudges:0 }, s, { why:own(s.why || "") })] }, o || {}); }
const opt = (h, ok, why) => ({ h, ok:!!ok, why:why || "" });
/* the options once each, the right one kept, in a new order */
function optsOf(L, n){ const seen = new Set(), out = []; L.filter(o => o.ok).concat(shuffle(L.filter(o => !o.ok))).forEach(o => { const k = String(o.h).replace(/<[^>]+>/g, ""); if(!seen.has(k)){ seen.add(k); out.push(o); } }); return out.slice(0, n || 9); }
const mcS = (L, why, o) => Object.assign({ t:"mc", opts:(o && o.keep) ? L : shuffle(L), sel:null, why }, o || {});
/* a choice (A) and what goes with it: B(i) is what is asked once choice i is made. B's options are kept, so they never move */
const twoS = (A, B, why, o) => Object.assign({ t:"two", opts:A, sel:null, B, bs:{}, bsel:null, btap:[], why }, o || {});
const bOf = s => s.sel == null ? null : s.bs[s.sel] || (s.bs[s.sel] = s.B(s.sel));
const numS = (rows, why) => ({ t:"num", rows, vals:rows.map(() => ""), why });
const cfS = (rows, labs, why, o) => Object.assign({ t:"cf", rows, labs, picks:{}, why }, o || {});
/* a sentence in parts: rows of { pre, opts:[opt(...)], post }; every part has to be right */
const gpS = (rows, why, o) => Object.assign({ t:"gp", rows, picks:{}, why }, o || {});
const dzS = (d, why, o) => Object.assign({ t:"dz", dz:d, a:dzNew(d), touched:false, why }, o || {});
/* m: how many parts to tap (one, unless it says so) */
const tapS = (right, why, o) => Object.assign({ t:"tap", right, m:right.length, btap:[], why }, o || {});

/* ---------------- data on the card ---------------- */
const SRC = c => c ? `<span class="srcL">Source: ${c} (made-up data)</span>` : "";
const freqT = (h1, L, h2, F, o) => `<div class="tabW"><table class="dTab"><tr><th>${h1}</th>${L.map(x => `<td>${x}</td>`).join("")}</tr><tr><th>${h2}</th>${F.map(x => `<td class="v">${x}</td>`).join("")}</tr></table></div>`;
const listT = L => `<div class="lst">${L.map(x => `<span>${x}</span>`).join("")}</div>`;
const sayN = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;

/* ---------------- a part of a graph to tap: on the card and on the board ---------------- */
/* E.g the engine that drew it, with its parts in G.els */
function tapSVG(els, on, mk, labs){
  return (els || []).map(e => {
    const c = `tapP${on.includes(e.id) ? " on" : ""}${mk && mk[e.id] ? " " + mk[e.id] : ""}`, a = `data-tap="${e.id}" tabindex="0" role="button" aria-pressed="${on.includes(e.id)}" aria-label="${esc(labs && labs[e.id] || "part " + (e.id + 1))}"`;
    if(e.sec){ const [p, q] = e.sec.map(x => x * 2 * Math.PI), P = t => `${n1(e.cx + e.r * Math.sin(t))} ${n1(e.cy - e.r * Math.cos(t))}`; return `<path class="${c}" ${a} d="M${n1(e.cx)} ${n1(e.cy)}L${P(p)}A${n1(e.r)} ${n1(e.r)} 0 ${q - p > Math.PI ? 1 : 0} 1 ${P(q)}Z"/>`; }
    return `<rect class="${c}" ${a} x="${n1(e.x + 1)}" y="${n1(e.y)}" width="${n1(e.w - 2)}" height="${n1(e.h)}" rx="7"/>`;
  }).join("");
}

/* ---------------- the models ---------------- */
/* the question's own graph, alone at first (tab: the tool's tab; only: the steps that follow) */
const model = (eng, mq, only, o) => Object.assign({ eng, mq, only }, o || {});

/* ---------------- one of the tool's datasets, tried until it fits ---------------- */
function trying(f, ok, n){ for(let t = 0; t < (n || 60); t++){ const x = f(); if(x && (!ok || ok(x))) return x; } return null; }
/* the statistics, from whichever tool is here */
const STE = ENG.wt || ENG.wm || ENG.wc, statsOf = v => STE.statsOf(v), nsV = x => STE.ns(x), andN = L => STE.andJ(L.map(x => V(x)));
const MNAME = { mean:"mean", med:"median", mode:"mode", range:"range" }, valOf = (s, k) => k === "mode" ? (s.modes.length === 1 ? s.modes[0] : null) : s[k];
/* what each measure is, for the wrong choices */
const ISA = { mean:"That is the mean: the total, shared out equally.", med:"That is the median: the middle value, in order.", mode:"That is the mode: the value that turns up the most.", range:"That is the range: how far it is from one end to the other." };
/* slips: a wrong answer that comes from a known mistake, and what to say about it */
const slipsOf = L => L.filter(x => x[0] != null && isFinite(x[0])).map(([x, msg]) => ({ x:r10(x), msg }));
const rd1 = x => Math.round(x * 10) / 10;
const ordK = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
const LV = ["sweet", "mild", "medium", "spicy"], lvN = l => LV.indexOf(l);
const lc1K = s => /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
