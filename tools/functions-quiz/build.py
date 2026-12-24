#!/usr/bin/env python3
"""Build the four Functions student quizzes and the banks of the two worksheet creators (Stage 5 Path, MA5-FNC-P-01).

    python3 tools/functions-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . functions-domain-and-range
    python3 tools/worksheet-frame/rebuild.py . moving-graphs-and-regions        (FROM THE REPO ROOT, one at a time)
    node tools/build-links.mjs --page <each page>

The teaching tools One In, One Out, Move the Graph and Which Side? give the pictures, the graphs, many of the wrong answers and the model
beside the question: engines.py cuts them from their tool-shell sources (and tools/relate, and the grapher's maths). A fix in a tool reaches
the quizzes and the worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), and the form (a choice and its reason) is the
non-linear family's: this file reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: graphs and
regions on a grid (g1), three kinds of answer (g2: something to move on a grid, arrows between two sets, a rule or an inequality to type),
the questions (q_*), the papers and the words (z_*).

Each page loads fnq/quiz-<scope>.js (io, mg, rs, mix) and the shared fnq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_fdr_core.js and _mgr_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from engines import engines
LQ = os.path.join(ROOT, "tools", "linear-quiz")
NQ = os.path.join(ROOT, "tools", "nonlinear-quiz")
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("FNQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "functions")
ENGD = os.path.join(OUT, "fnq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const IO = ENG.io, MG = ENG.mg, WD = ENG.wd;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__FNQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation, like y = 2x + 1.", pad:"Move something on the grid first."')],
  "c4_items.js": [("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});")],
  "c6_paper.js": [("window.__LRQ_DEBUG__", "window.__FNQ_DEBUG__")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', 'const DROPS = new Set(["pred", "live", "mine", "sum"]);'),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "pad") return markPad(it, s);\n  if(s.t === "arr") return markArr(it, s);\n  if(s.t === "eqn") return markEqn(it, s);\n  if(false){\n'),
  ],
  "c9_card.js": [
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .845 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "pad") return padHTML(s);\n  if(s.t === "arr") return arrHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n'),
    ('return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, {', 'return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, {'),
    ('Use the arrow keys and Enter to place a point." }), `<g id="plotG">', 'Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">'),
    ('<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>', '${eqnKeys(s)}'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(s.t === "pad" && !isDone(s)) bindPad(s);\n  if(s.t === "arr" && !isDone(s)) bindArr(s);\n  if(s.t === "eqn" && !isDone(s)) bindEqn(s);\n'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "pad" || s.t === "arr" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    ('inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });', 'inp.addEventListener("input", () => { if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });'),
  ],
  "c10_end.js": [("mmt.linearQuiz.calc", "mmt.functionsQuiz.calc"), ("window.__LRQ__ = {", "window.__FNQ__ = {"), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "RU, sameFn, readRuleQ, regQ, cmpQ, ")],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "g2_answers.js":             # the form comes from the non-linear family
            f = open(os.path.join(NQ, "parts", "f2_answers.js"), encoding="utf-8").read()
            a, b = "/* a form. rows:", "/* ---------- a graph to make ----------"
            if f.count(a) != 1 or f.count(b) != 1: sys.exit("build.py: the form in tools/nonlinear-quiz/parts/f2_answers.js has moved")
            f = f[f.index(a):f.index(b)]; w = '" long" : ""'
            if f.count(w) != 1: sys.exit("build.py: the form's long rows have changed")
            s += "\n" + f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""')     # inequalities side by side: a little smaller on a narrow card
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["g0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "g1_base.js", "g2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"io": (["io"], ["q_io.js"]), "mg": (["mg"], ["q_mg.js"]), "rs": (["wd"], ["q_rs.js"]), "mix": (["io", "mg", "wd"], ["q_io.js", "q_mg.js", "q_rs.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("FNQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("one-in-one-out", "io", "functions-one-in-one-out", "Functions: One In, One Out", "One In, One Out",
   "Ten questions on functions, Sweet to Spicy: draw the arrows from one set to another, use the vertical line test, find f(3) from a rule, a table or a graph, work backwards, set the domain and the range on a graph, and say what can go in when there is a story."),
  ("moving-graphs", "mg", "functions-moving-graphs", "Functions: Moving Graphs", "Moving Graphs",
   "Ten questions on moving graphs, Sweet to Spicy: y = f(x) + c, y = f(x - b), y = kf(x) and y = f(ax). Drag a graph to its new place, plot where its corners go, find the missing number, write the rule, and say what happens to the domain and the range."),
  ("regions", "rs", "functions-regions", "Functions: Regions", "Regions",
   "Ten questions on graphing linear inequalities, Sweet to Spicy: test a point, choose a solid or a dashed edge, shade the side that is true, write the inequality for a story or a picture, and see why more than does not always mean above."),
  ("mixed", "mix", "functions-mixed", "Functions: Mixed", "Functions, Mixed",
   "Ten questions mixing functions, moving graphs and regions, with earlier topics joined in: gradients, parabolas, index laws, area and simple interest, Sweet to Spicy."),
]
only = [s for s in os.environ.get("FNQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "fnq/quiz.css"), ("lrq/quiz-", "fnq/quiz-"), ("window.LRQ", "window.FNQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M14 38C24 38 24 14 33 14S42 38 52 38" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4"/><path d="M14 28C24 28 24 6 33 6S42 28 52 28" fill="none" stroke="#6d28d9" stroke-width="3" stroke-linecap="round"/>')]:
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
