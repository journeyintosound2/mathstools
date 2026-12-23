#!/usr/bin/env python3
"""Build the five Linear Relationships student quizzes and the banks of the two worksheet creators (Stage 5, MA5-LIN-C-01, MA5-LIN-C-02 …).

    python3 tools/linear-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . intervals-on-the-plane linear-relationships        (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

The teaching tools Walk the Graph, One Triangle, Three Questions and Start and Step give the pictures, the numbers, many of the
questions' wrong answers and the model beside the question: engines.py cuts them from their tool-shell sources (and tools/relate).
A fix in a tool reaches the quizzes and the worksheets the next time this runs.

Each page loads lrq/quiz-<scope>.js (rg, ip, ss, pp, mix) and the shared lrq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_iop_core.js and _lrs_core.js; their page sources come from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from engines import engines
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("LRQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "linear-relationships")
ENGD = os.path.join(OUT, "lrq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

COMMON = ["c1_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js"]
TAIL = ["c6_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_names.js", "c10_end.js"]
SCOPES = {"rg": (["wt"], ["m_rg.js"]), "ip": (["ot"], ["m_ip.js"]), "ss": (["ss"], ["m_ln.js", "m_ss.js"]), "pp": (["ss"], ["m_ln.js", "m_pp.js"]), "mix": (["wt", "ot", "ss"], ["m_ln.js", "m_rg.js", "m_ip.js", "m_ss.js", "m_pp.js", "m_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(rd("parts", p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^function ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: two functions called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("LRQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read() + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("reading-graphs", "rg", "linear-reading-graphs", "Linear Relationships: Reading Graphs", "Reading Graphs",
   "Ten questions on reading graphs that tell a story, Sweet to Spicy: which graph matches a walk, finish a distance-time graph, read a trip, speed as a gradient, two people on one graph, what a gradient means in science, music, sport and at work, glasses that fill, graphs nobody could walk, tax, and spot the mistake."),
  ("intervals-on-the-plane", "ip", "linear-intervals", "Linear Relationships: Intervals on the Plane", "Intervals on the Plane",
   "Ten questions on the gradient, midpoint and length of an interval, Sweet to Spicy: rise over run on the plane, positive, negative, zero and undefined gradients, which ramp is steeper, halfway between two points, the other end from the midpoint, distance by Pythagoras' theorem, ramps, roofs and hills, the formulas, and spot the mistake."),
  ("start-and-step", "ss", "linear-start-and-step", "Linear Relationships: Start and Step", "Start and Step",
   "Ten questions on straight lines, Sweet to Spicy: what stays the same, tables, y = mx + c from a story, a graph or a table, what each number means, draw a line, is the point on the line, horizontal and vertical lines, double x and what happens to y, where a model stops making sense, and spot the mistake."),
  ("parallel-and-perpendicular", "pp", "linear-parallel-perpendicular", "Linear Relationships: Parallel and Perpendicular", "Parallel and Perpendicular",
   "Ten questions on parallel and perpendicular lines, Sweet to Spicy: the same gradient and the gap between two lines, gradients that multiply to -1, horizontal and vertical lines, parallel, perpendicular or neither, the equation of a line through a point, right angles and parallelograms on the plane, and spot the mistake."),
  ("mixed", "mix", "linear-mixed", "Linear Relationships: Mixed", "Linear Relationships, Mixed",
   "Ten questions mixing graphs, intervals, straight lines and parallel and perpendicular lines, with two relationships to compare: taxis, phone plans, wages, simple interest and scale, Sweet to Spicy."),
]
only = [s for s in os.environ.get("LRQ_ONLY", "").split(",") if s]
shell = rd("shell.html"); JS = {}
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
