#!/usr/bin/env python3
"""Build the five Non-linear Relationships student quizzes and the banks of the two worksheet creators (Stage 5, MA5-NLI-C-01, MA5-NLI-C-02).

    python3 tools/nonlinear-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . which-relationship
    python3 tools/worksheet-frame/rebuild.py . parabolas-and-exponentials        (FROM THE REPO ROOT, one at a time)
    node tools/build-links.mjs --page <each page>

The teaching tools Add or Multiply?, Growing Steps and Outbreak give the pictures, the numbers, many of the wrong answers and the model
beside the question: engines.py cuts them from their tool-shell sources (and tools/relate). A fix in a tool reaches the quizzes and the
worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts): this file reads them and changes the few lines in
PATCH, each checked. What is new here is in parts/: relationships as equations (f1), two kinds of answer (f2: a form with a reason, and a
graph to make by dragging), the questions (q_*), the papers and the words (z_*).

Each page loads nlq/quiz-<scope>.js (wr, eg, pb, om, mix) and the shared nlq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_wrs_core.js and _pae_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from engines import engines
LQ = os.path.join(ROOT, "tools", "linear-quiz")
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("NLQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "non-linear-relationships")
ENGD = os.path.join(OUT, "nlq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const AM = ENG.am, GS = ENG.gs, OB = ENG.ob;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;", "const { miniGraph } = AM || GS || OB;"),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__NLQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation, like y = 3x² + 1 or y = 2ˣ.", make:"Drag the points first, to make your graph."')],
  "c4_items.js": [("pic:o.pic || \"\", steps:[step],", "pic:o.pic || \"\", live:o.live || null, steps:[step],"), ("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});")],
  "c6_paper.js": [("window.__LRQ_DEBUG__", "window.__NLQ_DEBUG__")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', 'const DROPS = new Set(["pred", "guess", "vote", "vote2", "live", "riddle", "gone", "same", "shape", "what", "half"]);'),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    ("Object.assign(S, TRANSIENT, { votes:{} });", "Object.assign(S, TRANSIENT, { votes:{} }, it.live ? { live:Object.assign({}, it.live) } : {});"),
    # a step that is dragged in the tool stands still here, where the question put it
    ("  dropSteps(it); E.reset(); hintKey", "  if(it.live) E.ST.forEach(s => { s.hands = false; });\n  dropSteps(it); E.reset(); hintKey"),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "make") return markMake(it, s);\n  if(s.t === "eqn") return markEqn(it, s);\n  if(false){\n'),
  ],
  "c9_card.js": [
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .845 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "make") return makeHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n'),
    ('<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>', '${eqnKeys(s)}'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(s.t === "make" && !isDone(s)) bindMake(s);\n  if(s.t === "eqn" && !isDone(s)) bindEqn(s);\n'),
    ('  if(s.join === "path"){', '  if(s.join === "curve"){ const P = from.concat(s.pts).sort((a, b) => a[0] - b[0]); if(P.length > 1) h += line(smooth(P), c); }\n  if(s.join === "path"){'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "make" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    ('inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });', 'inp.addEventListener("input", () => { if(s.t === "eqn") tidyEqn(inp); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });'),
  ],
  "c10_end.js": [("mmt.linearQuiz.calc", "mmt.nonlinearQuiz.calc"), ("window.__LRQ__ = {", "window.__NLQ__ = {"), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "R_:REL, ")],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["f0_head.js", "c1_hook.js", "c2_engine.js", "f1_relations.js", "c3_inputs.js", "c4_items.js", "f2_answers.js", "f3_common.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"wr": (["am", "gs"], ["q_wr.js"]), "eg": (["am"], ["q_eg.js"]), "pb": (["gs"], ["q_pb.js"]), "om": (["ob"], ["q_om.js"]), "mix": (["am", "gs", "ob"], ["q_wr.js", "q_eg.js", "q_pb.js", "q_om.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("NLQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
css = "\n".join(open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css"), os.path.join(HERE, "extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("which-relationship", "wr", "nonlinear-which-relationship", "Non-Linear Relationships: Which Relationship?", "Which Relationship?",
   "Ten questions on telling linear, quadratic and exponential relationships apart, Sweet to Spicy, from stories, tables, graphs and equations. Every answer needs its reason: the same step, the same change in the step, or the same multiplier."),
  ("exponential-graphs", "eg", "nonlinear-exponential-graphs", "Non-Linear Relationships: Exponential Graphs", "Exponential Graphs",
   "Ten questions on exponential graphs, Sweet to Spicy: go up by multiplying, why every graph goes through (0, 1), negative indices, the asymptote, bases less than 1, read, plot and make a graph, the time to double, half-lives, and where a model stops making sense."),
  ("parabolas", "pb", "nonlinear-parabolas", "Non-Linear Relationships: Parabolas", "Parabolas",
   "Ten questions on parabolas, Sweet to Spicy: squares that grow, both sides of the axis of symmetry, y = kx² and y = kx² + c, the vertex, intercepts and concavity, make a graph by dragging it, braking distances, falling balls and bridges."),
  ("outbreak-missions", "om", "nonlinear-outbreak-missions", "Non-Linear Relationships: Outbreak Missions", "Outbreak Missions",
   "Ten missions in made-up towns, Sweet to Spicy, with zombies and a viral video: which way of spreading is ahead on day 5 and day 10, find the rule, when a line of doses meets the doubling curve, slow it down, and why the model has to bend."),
  ("mixed", "mix", "nonlinear-mixed", "Non-Linear Relationships: Mixed", "Non-Linear Relationships, Mixed",
   "Ten questions mixing parabolas, exponential graphs, outbreaks and telling relationships apart, with earlier topics joined in: simple and compound interest, areas, volumes, chance, and where a line meets a curve, Sweet to Spicy."),
]
only = [s for s in os.environ.get("NLQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "nlq/quiz.css"), ("lrq/quiz-", "nlq/quiz-"), ("window.LRQ", "window.NLQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M12 43C30 42 42 34 48 8" fill="none" stroke="#6d28d9" stroke-width="3" stroke-linecap="round"/>')]:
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
