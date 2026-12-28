#!/usr/bin/env python3
"""Build the Stage 4 Equations student quizzes and the worksheet bank (MA4-EQU-C-01).

    python3 tools/equations-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . equations-scales-to-working     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tools Is It True?, Keep It Level, What's the Equation? and Two Ways Back give the model beside the question: engines.py cuts them from their sources. A fix in a
tool reaches the quizzes and the worksheet the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), and the form (several answers to one question) is the
non-linear family's: this file reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: equations as
they are written and read (p1), scales to work with, cards, and the maths box, for one equation or for lines of working (p2), the
questions (q_*), the papers and the words (z_*).

THE MATHS BOX is shared: tools/quiz-frame/mathbox (README there). The calculator is the site's MMT-100AU (calculator/index.html?embed=1), docked, from Medium, on the few questions that need it (formulas, and rounded answers of x² = c).

Each page loads eqq/quiz-<scope>.js (ec, sc, sf, sq, mix) and the shared eqq/quiz.css. The worksheet bank is tools/worksheet-frame/src/_esw_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz")
OUT = os.environ.get("EQQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "algebra", "solving-equations")
ENGD = os.path.join(OUT, "eqq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [("const REAL = { board:1,", "/* the colours of the tiles, if a teacher has chosen them on this computer */\nconst tilesOf = () => { try { return JSON.parse(localStorage.getItem(\"mmt.tileColours.v1\") || \"null\"); } catch(e){ return null; } };\nconst REAL = { board:1,"), ("on:() => {},", "on:() => {}, tiles:tilesOf,")],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const IT = ENG.it, KL = ENG.kl, WE = ENG.we, TWB = ENG.tw;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__EQQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation."'), ("°\\s*[CF]|%", "°\\s*[CF]?|degrees?|%")],
  "c4_items.js": [("(m, a, c) => c.toUpperCase()).replace(", "(m, a, c) => upX(c)).replace("), ("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});"), ("start:o.start || null,", "start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, keys:o.keys || null, sig:o.sig || \"\","), ("Object.assign({}, o), stepOf(o.cat, \"cf\"", "Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, \"cf\"")],
  "c6_paper.js": [('+ "|" + (it.key || "");', '+ "|" + (it.key || "") + "|" + (it.sig || "") + "|" + (it.pic || "").length;'), ("window.__LRQ_DEBUG__", "window.__EQQ_DEBUG__"),
    # Mixed: not two of a kind, and not the same sort of question from two papers
    ("const used = new Set(items.map(x => x.cat)); let got = null;", "const cats = new Set(items.map(x => x.cat)), dup = x => cats.has(x.cat) || !!x.key && items.some(y => y.key === x.key); let got = null;"),
    ("if(!got || (used.has(got.cat) && !used.has(it.cat))) got", "if(!got || (dup(got) && !dup(it))) got"), ("if(!used.has(it.cat)) break;", "if(!dup(it)) break;"),
    ('k === "mx" ? PLANS_Q.mx[level].slice() : ', "")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', '/* what only makes sense with a class in front of the board: something to put in place by hand, a guess that is held until later */\nconst DROPS = new Set(["live", "tem"]), heldS = s => !!(s.ask && s.ask.hold) || !!s.hands;'),
    ("st.filter(s => !DROPS.has(s.id) || s.id === it.start || s.id === it.stop)", "st.filter(s => !(DROPS.has(s.id) || heldS(s)) || s.id === it.start || s.id === it.stop)"),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), all = E.ST.slice(), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it (and what it says about itself, such as how far something slides) */\n  let at = 0, n = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else { const j = at + .5 + ++n * .001; E.IDX[id] = j; E.ST[j] = all.find(s => s.id === id); } });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    ("  if(it.settled) E.ST.forEach(s => { if(s.ask", '  if(!it.settled && it.help) it.help.forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });\n  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask'),
    ('replace(/^(Yes|Right)[:.]\\s*(.)/', 'replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/'),
    ("const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;", "const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number\nconst startIdx = it => it && it.start && atIx(it.start) || 1;"),
    ("const i = E.IDX[MQ.stop]; return i == null", "const i = atIx(MQ.stop); return i == null"),
    ("const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };", 'const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };'),
    ("(m, a, c) => c.toUpperCase())", "(m, a, c) => upX(c))"),
    ('return [s.t, tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, "")];', 'return [s.t, gapN(tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, ""))];'),
    ("i >= lim && !MQ.settled && lastStepM() > 1", 'i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1'),
    ("const locked = k >= lim && !MQ.settled && !MS.tw;", 'const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";'),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "bd") return markBd(it, s);\n  if(s.t === "mb") return markMb(it, s);\n  if(s.t === "wk") return markWk(it, s);\n  if(false){\n'),
    ('  if(s.t === "num"){\n    const n = s.fields.length;', '  if(s.t === "num" && s.chk) return markMake(it, s);\n  if(s.t === "num"){\n    const n = s.fields.length;'),
  ],
  "c9_card.js": [
    ("  const it = cur(); if(!it) return;\n  loadModel(it);\n", "  const it = cur(); if(!it) return;\n  Calc.sync(it); loadModel(it);\n"),
    ('(it.calc && !isDone(s) && Calc.allowed ? `<button class="calcInline"', '(it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline"'),
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n  if(s.t === "bd") return bdHTML(it, s);\n  if(s.t === "mb") return mbHTML(it, s);\n  if(s.t === "wk") return wkHTML(it, s);\n'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(!isDone(s)){ if(s.t === "bd") bindBd(it, s); }\n  if(s.t === "mb" || s.t === "wk" || card.querySelector("input[data-mb]")) bindMb(it, s);\n  card.querySelectorAll("[data-keys]").forEach(b => b.addEventListener("click", () => Calc.play(b.dataset.keys.split(","))));\n'),
    ('const el = $("qCard").querySelector("input[data-v]:not([readonly])"); if(el && !', 'const el = $("qCard").querySelector("input[data-v]:not([readonly]), input[data-mb]:not([readonly])"); if(el && !'),
    # once it is settled, the picture may show the answer on it
    ('<div class="qPic">${it.pic}</div>', '<div class="qPic">${it.settled && it.pic2 || it.pic}</div>'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${["bd"].includes(s.t) ? " isPlot" : ""}${s.t === "mb" || s.t === "wk" ? " isMb is-" + s.t : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); /* the first choice of some forms decides what the other lines ask for */ if(s.alt && i === "0" && s.rows[0].ans !== v){ swapAlt(cur(), s, v); paint(); const n = $("qCard").querySelector(`[data-cf="0|${v}"]`); if(n) n.focus({ preventScroll:true }); return; } if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    # once it is checked: the keys of this question, pressed on the MMT-100AU
    ('<span>Calculator</span></button>` : "") + `</div>`;', '<span>Calculator</span></button>` : "") + (it.keys && it.calc && isDone(s) && Calc.atLevel() ? `<button class="calcInline keysB" type="button" data-keys="${keyList(it.keys)}" title="Watch the MMT-100AU press these keys">${CALC_ICO}<span>Press <b>${keyShow(it.keys)}</b></span></button>` : "") + `</div>`;'),
    # after a wrong answer the model stops on the step that has the answer, not on the extra ones after it
    ('f.innerHTML = msg; }', "f.innerHTML = gapN(msg); }\n/* a sentence that ends in a number, then one that starts with a number, would read as a decimal: 5. 2 is */\nfunction gapN(h){ return String(h).replace(/(\\d[°Cm%]*(?:<\\/[a-z]+>|<!--e-->)*(?:<b class=\"pu\">)?\\.(?:<\\/[a-z]+>)*) (?=(?:<\\/?[a-z][^>]*>|<!--e-->|[−(\\[])*\\d)/g, (m, a) => /^\\d[^\\d]*<b>/.test(a) ? m : a + '<br>'); }"),
    ("function settle(it, ok){\n", '/* a message that the explanation says again is said once */\nfunction once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\\.$/, ""); return m && w.includes(m) ? w : t; }\nconst EXTRA = new Set(["oth", "rule", "live", "same", "batch", "rest", "who", "chk", "again", "free", "read", "back", "small", "what"]);\nfunction landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }\nfunction settle(it, ok){\n  { const z = it.steps[0]; if(z.alt && z.rows.length === 1) swapAlt(it, z, z.def); }\n'),
    ("  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }", "  if(it.after){ MS.step = landM(it); MS.pr = 1; }"),
    ("  else { MS.step = lastStepM(); MS.pr = reduceMotion", "  else { MS.step = landM(it); MS.pr = reduceMotion"),
    ('  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");', '  setPrompt(`<b>Not quite.</b> ${NB(once(s.fixText, s.why()))}`, "bad");'),
  ],
  "c10_end.js": [
    ("mmt.linearQuiz.calc", "mmt.equationsQuiz.calc"), ("window.__LRQ__ = {", "window.__EQQ__ = {"), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "tidyS, readX, readQ, wkRead, solveFor:e => typeof bestW === \"undefined\" ? null : ({ v:vOf(e), best:bestW(e), min:pathK(e).length, q:\"Solve \" + EQ(e) + \".\", why:() => chkS(e, vOf(e)), whyW:() => SOLVE(e) + chkS(e, vOf(e)), slip:(b, z) => slipOf(b.l + \" = \" + b.r, z) }), MMT_MATHBOX, scPcs:() => typeof scPcs === \"undefined\" ? null : scPcs, dimS:() => [SCW, SCH], "),
    ("const CALC_KEY =", 'const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg", "√":"sqrt", "π":"pi", "²":"sq" };\nconst keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\\*/g, " × ").replace(/\\//g, " ÷ ").replace(/([\\d)])-/g, "$1 − ").replace(/\\+/g, " + ").replace(/=/g, " =");\nconst CALC_KEY ='),
    ("  function putInAnswer(){\n", "  /* a question's keys, pressed on this calculator */\n  function play(keys){ if(!allowed || !may) return; if(!open) toggle(true); let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true, gap:380, deg:false }); return; } if(++n < 60) setTimeout(go, 100); }; go(); }\n  function putInAnswer(){\n"),
    # the calculator: from Medium, and only on the questions that allow it
    ("  let open = false, pos = null;\n", "  let open = false, pos = null, may = false;\n"),
    ("  function toggle(on, quiet){\n    if(!allowed) return;\n", "  /* is there a calculator at this level, and on this question? */\n  const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);\n  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $(\"calcBtn\"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle(\"off\", !may); b.setAttribute(\"aria-disabled\", String(!may)); b.title = may ? \"Calculator on or off (C)\" : \"No calculator for this one\"; if(open && !may) toggle(false, true); }\n  function toggle(on, quiet){\n    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt(\"No calculator for this one. The numbers are chosen so that you can do it without.\", \"warn\"); return; }\n"),
    ('    if(saved === "1") toggle(true, true);\n', '    void saved; $("calcBtn").hidden = true;\n'),
    ("  return { build, toggle, paint, allowed,", "  return { build, toggle, paint, play, allowed, sync, atLevel,"),
    ('"calc:" + (!Calc.allowed ? "off"', '"calc:" + (!Calc.allowed || lowL(Q.levelKey) || !Q.items.some(z => z.calc) ? "off"'),
  ],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if name == "x_mathbox.js": return open(os.path.join(T_("quiz-frame"), "mathbox", "mathbox.js"), encoding="utf-8").read()
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "p2_answers.js":             # the form comes from the non-linear family
            f = open(os.path.join(NQ, "parts", "f2_answers.js"), encoding="utf-8").read()
            a, b = "/* a form. rows:", "/* ---------- a graph to make ----------"
            if f.count(a) != 1 or f.count(b) != 1: sys.exit("build.py: the form in tools/nonlinear-quiz/parts/f2_answers.js has moved")
            f = f[f.index(a):f.index(b)]
            for w, z in [('" long" : ""', '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""'), ("? 18 : 26);", "? 15 : 26);"), ("!!(r && r.field) &&", "!!(r && r.field) && !r.full &&")]:
                if f.count(w) != 1: sys.exit(f"build.py: the form has changed: {w!r}")
                f = f.replace(w, z)
            s += "\n" + f
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["p0_head.js", "x_mathbox.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"ec": (["it"], ["q_ec.js"]), "sc": (["kl"], ["p3_scales.js", "q_sc.js"]), "sf": (["we"], ["p4_bars.js", "q_sf.js"]), "sq": (["eq", "tw"], ["p5_roots.js", "q_sq.js"]),
          "mix": (["it", "kl", "we", "tw"], ["p3_scales.js", "p4_bars.js", "p5_roots.js", "q_ec.js", "q_sc.js", "q_sf.js", "q_sq.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("EQQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(FRQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(T_("quiz-frame"), "mathbox", "mathbox.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("expressions-equations-and-checking", "ec", "expressions-equations-and-checking", "Expressions, Equations and Checking", "Expressions and Equations",
   "Ten questions, Sweet to Spicy: what a letter stands for, writing a story or words as an equation, expression or equation, what = means, checking a number by putting it in, equations that are true for one number, every number or none, and making your own."),
  ("solving-on-the-scales", "sc", "solving-on-the-scales", "Solving on the Scales", "Solving on the Scales",
   "Ten questions, Sweet to Spicy: solve equations by making the moves on a pair of scales, with zero pairs, then write each line of working in the maths box. One move, two moves, x on both sides, choosing a move, checking, and finding a mistake."),
  ("stories-and-formulas", "sf", "stories-and-formulas", "Stories and Formulas", "Stories and Formulas",
   "Ten questions, Sweet to Spicy: what x stands for in a story, bar models chosen and then built by hand, writing and solving an equation, answering what was asked, putting numbers into a formula, and whether the answer fits the story."),
  ("solving-x-squared-equals-c", "sq", "solving-x-squared-equals-c", "Solving x² = c", "Solving x² = c",
   "Ten questions, Sweet to Spicy: x² as the area of a square on the number line, why there are two answers, one or none, exact answers with √ and rounded ones with a calculator, ax² = c, and squares in formulas."),
  ("equations-mixed", "mix", "equations-mixed", "Equations: Mixed", "Equations: Mixed",
   "Ten questions, Sweet to Spicy, from all four equations quizzes: three on what an equation says, three on solving, two on stories and formulas, and two on x² = c."),
]
only = [s for s in os.environ.get("EQQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "eqq/quiz.css"), ("lrq/quiz-", "eqq/quiz-"), ("window.LRQ", "window.EQQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ''), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M32 12V42M20 44H44" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/><path d="M10 14L54 14" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/><path d="M4 30H20M44 30H60M12 14V30M52 14V30" fill="none" stroke="#94a3b8" stroke-width="2.600" stroke-linecap="round"/><path d="M7 29L9 20H15L17 29Z" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.800"/><rect x="45" y="22" width="7" height="7" rx="1.500" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.500"/><rect x="53" y="22" width="7" height="7" rx="1.500" fill="#93c5fd" stroke="#1d4ed8" stroke-width="1.500"/>')]:
    if shell.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {shell.count(a)}")
    shell = shell.replace(a, b)
for slug, scope, tool, title, short, desc in PAGES:
    if only and scope not in only: continue
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@TOOL@", tool).replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h); assert not left, left
    p = os.path.join(OUT, slug + ".html"); old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css))
