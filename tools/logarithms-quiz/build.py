#!/usr/bin/env python3
"""Build the four Logarithms student quizzes and the banks of the two worksheet creators (Stage 5 Path, MA5-LOG-P-01).

    python3 tools/logarithms-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . logarithms-meaning-graphs-and-scales logarithms-laws-and-equations     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tools What Power? and Add the Steps give the pictures and the model beside the question: engines.py cuts them from their
tool-shell sources (and tools/relate, and the grapher's maths). A fix in a tool reaches the quizzes and the worksheets the next time this
runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), and the form (a choice and its reason) is the
non-linear family's: this file reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: rulers and
logarithm graphs on a card (p1), three kinds of answer (p2: a sentence to put numbers into, an expression with logarithms to type, a mark to
drag along a ruler), the questions (q_*), the papers and the words (z_*).

Each page loads lgq/quiz-<scope>.js (wp, lw, ge, mix) and the shared lgq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_lmg_core.js and _lle_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from engines import engines
LQ = os.path.join(ROOT, "tools", "linear-quiz")
NQ = os.path.join(ROOT, "tools", "nonlinear-quiz")
FQ = os.path.join(ROOT, "tools", "functions-quiz")
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("LGQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "logarithms")
ENGD = os.path.join(OUT, "lgq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const WP = ENG.wp, AT = ENG.at;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__LGQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation."')],
  "c4_items.js": [("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});"), ("start:o.start || null,", "start:o.start || null, land:o.land || null,"), ('tpl:tpl || "@0@"', 'tpl:partsT(tpl || "@0@")')],
  "c6_paper.js": [("window.__LRQ_DEBUG__", "window.__LGQ_DEBUG__"), ('k === "mx" ? PLANS_Q.mx[level].slice() : ', "")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', 'const DROPS = new Set(["live"]);'),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    ("  if(it.settled) E.ST.forEach(s => { if(s.ask", '  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask'),
    ('replace(/^(Yes|Right)[:.]\\s*(.)/', 'replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/'),
    ("const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;", "const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number\nconst startIdx = it => it && it.start && atIx(it.start) || 1;"),
    ("const i = E.IDX[MQ.stop]; return i == null", "const i = atIx(MQ.stop); return i == null"),
    # another one (stop:"last") plays to its end: every step of it is there before the check
    ("const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };", 'const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };'),
    ("i >= lim && !MQ.settled && lastStepM() > 1", 'i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1'),
    ("const locked = k >= lim && !MQ.settled && !MS.tw;", 'const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";'),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "lexp") return markLexp(it, s);\n  if(s.t === "slot") return markSlot(it, s);\n  if(s.t === "pin") return markPin(it, s);\n  if(false){\n'),
  ],
  "c9_card.js": [
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n  if(s.t === "slot") return slotHTML(it, s);\n  if(s.t === "pin") return pinHTML(it, s);\n'),
    ('return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, {', 'return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, {'),
    ('Use the arrow keys and Enter to place a point." }), `<g id="plotG">', 'Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">'),
    ('  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);\n', '  if(isTyped(s)) return typedHTML(s, box);\n'),
    ('  const box = i => { const f = s.t === "eqn" ? { w:"eqnI" }', '  const box = i => { const f = isTyped(s) ? { w:"eqnI" }'),
    ('${s.t === "eqn" ? \'inputmode="text" autocapitalize="none"\'', '${isTyped(s) ? \'inputmode="text" autocapitalize="none"\''),
    ('aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}"', 'aria-label="${s.t === "lexp" ? "Your answer, with logarithms" : esc(f.al || "Your answer")}"'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(isTyped(s) && !isDone(s)) bindKeys(s);\n  if(s.t === "slot" && !isDone(s)) bindSlot(s);\n  if(s.t === "pin" && !isDone(s)) bindPin(s);\n'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}${s.t === "pin" ? " isPin" : ""}${s.t === "slot" ? " isSlot" : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    ('inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });', 'inp.addEventListener("input", () => { if(isTyped(s)) tidyIn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });'),
    # after a wrong answer the model stops on the step that has the answer, not on the extra ones after it
    ("function settle(it, ok){\n", '/* a message that the explanation says again is said once */\nfunction once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\\.$/, ""); return m && w.includes(m) ? w : t; }\nconst EXTRA = new Set(["nx", "zero", "sign", "self", "oth", "rule", "bases", "dbl", "slow", "all", "log", "trap", "use", "two", "chk", "true", "why", "hide", "cmp"]);\nfunction landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }\nfunction settle(it, ok){\n'),
    ("  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }", "  if(it.after){ MS.step = landM(it); MS.pr = 1; }"),
    ("  else { MS.step = lastStepM(); MS.pr = reduceMotion", "  else { MS.step = landM(it); MS.pr = reduceMotion"),
    ('  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");', '  setPrompt(`<b>Not quite.</b> ${NB(once(s.fixText, s.why()))}`, "bad");'),
  ],
  "c10_end.js": [
    ("mmt.linearQuiz.calc", "mmt.logarithmsQuiz.calc"), ("window.__LRQ__ = {", "window.__LGQ__ = {"), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "GRM, readLog, evL, markLexpF, "),
  ],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "p2_answers.js":             # the form comes from the non-linear family
            f = open(os.path.join(NQ, "parts", "f2_answers.js"), encoding="utf-8").read()
            a, b = "/* a form. rows:", "/* ---------- a graph to make ----------"
            if f.count(a) != 1 or f.count(b) != 1: sys.exit("build.py: the form in tools/nonlinear-quiz/parts/f2_answers.js has moved")
            f = f[f.index(a):f.index(b)]; w = '" long" : ""'
            if f.count(w) != 1: sys.exit("build.py: the form's long rows have changed")
            s += "\n" + f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""')     # long choices side by side: a little smaller on a narrow card
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"wp": (["wp"], ["q_wp.js"]), "lw": (["at"], ["q_lw.js"]), "ge": (["wp", "at"], ["q_ge.js"]), "mix": (["wp", "at"], ["q_wp.js", "q_lw.js", "q_ge.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("LGQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("what-power", "wp", "logarithms-what-power", "Logarithms: What Power?", "What Power?",
   "Ten questions on what a logarithm is, Sweet to Spicy: count the steps from 1, say it as a power and as a logarithm, find x, logarithms of 1 and of fractions, and estimate a logarithm between two whole numbers."),
  ("laws", "lw", "logarithms-laws", "Logarithms: Laws", "Log Laws",
   "Ten questions on the laws of logarithms, Sweet to Spicy: make one logarithm, pull one apart, work out log 4 + log 9 without a calculator, use p and q, and spot what isn't a law."),
  ("graphs-equations-and-scales", "ge", "logarithms-graphs-equations-and-scales", "Logarithms: Graphs, Equations and Scales", "Graphs, Equations and Scales",
   "Ten questions on logarithm graphs, equations and scales, Sweet to Spicy: swap x and y, find the base from a point, solve log and exponential equations, and compare earthquakes, sounds and acids."),
  ("mixed", "mix", "logarithms-mixed", "Logarithms: Mixed", "Logarithms, Mixed",
   "Ten questions mixing the meaning, the laws, graphs, equations and scales, with index laws, scientific notation, compound interest and surds joined in, Sweet to Spicy."),
]
only = [s for s in os.environ.get("LGQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "lgq/quiz.css"), ("lrq/quiz-", "lgq/quiz-"), ("window.LRQ", "window.LGQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M5 24H59" fill="none" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/><path d="M8 24v9M24 24v9M40 24v9M56 24v9" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/><path d="M8 20Q16 4 24 20M24 20Q32 4 40 20M40 20Q48 4 56 20" fill="none" stroke="#c2410c" stroke-width="2.6" stroke-linecap="round"/><circle cx="56" cy="24" r="4" fill="#1d4ed8"/>')]:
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
