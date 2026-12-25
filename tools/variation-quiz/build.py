#!/usr/bin/env python3
"""Build the three Direct and Inverse Variation student quizzes and the bank of the worksheet creator (Stage 5 Path, MA5-RAT-P-01).

    python3 tools/variation-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . direct-and-inverse-variation        (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tool Same Graph, Different Story (its Variation tab) gives the stories, their numbers and the model beside the question:
engines.py cuts it from its tool-shell source. One Line, Two Units gives the pairs of units, their scales and the model for Conversion
Graphs. A new story or pair in a tool reaches the quizzes and the worksheet the next time this runs.

THE CARD, THE MARKING, THE PAGE, THE FORM AND THE MOVING GRID ARE THE NON-LINEAR PATH FAMILY'S: this file runs the first half of
tools/nonlinear-path-quiz/build.py (its list of changes to the linear family's files, and how the parts are put together) with this
folder's own parts/, and changes the few names below. What is new here is in parts/: stories, tables and graphs with their own scales (p1),
an equation typed any way round (p2), the questions (q_*), the papers and the words (z_*).

Each page loads vrq/quiz-<scope>.js (kd, fk, cg) and the shared vrq/quiz.css. The worksheet's bank is tools/worksheet-frame/src/_div_core.js.
Environment: VRQ_OUT (another folder), VRQ_ONLY (kd, fk or cg), VRQ_NOWS (leave the worksheet alone).
"""
import os, sys
_me = os.path.abspath(__file__)
_nlp = os.path.join(os.path.dirname(_me), "..", "nonlinear-path-quiz", "build.py")
_src = open(_nlp, encoding="utf-8").read(); _cut = '\nCOMMON = ["p0_head.js"'
if _src.count(_cut) != 1: sys.exit("variation-quiz/build.py: the Non-linear Path family's build.py has changed")
exec(compile(_src[:_src.index(_cut)], _nlp, "exec"))        # HERE is this folder, because __file__ is this file
NPQ = os.path.join(ROOT, "tools", "nonlinear-path-quiz")
OUT = os.environ.get("VRQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "ratios-rates", "direct-and-inverse-variation")
ENGD = os.path.join(OUT, "vrq")
def repatch(name, a, b):
    L = PATCH[name]; n = sum(y.count(a) for _, y in L)
    if n != 1: sys.exit(f"variation-quiz/build.py: PATCH[{name!r}]: expected one of {a!r}, found {n}")
    PATCH[name] = [(x, y.replace(a, b)) for x, y in L]
repatch("c2_engine.js", "const RS = ENG.rs, DF = ENG.df;", "const SG = ENG.sg, OL = ENG.ol;")
repatch("c2_engine.js", "window.__NLP_DEBUG__", "window.__VRQ_DEBUG__")
repatch("c6_paper.js", "window.__NLP_DEBUG__", "window.__VRQ_DEBUG__")
PATCH["c10_end.js"].append(('topic:"algebra"', 'topic:"ratios-rates"'))
repatch("c10_end.js", "mmt.nonlinearPathQuiz.calc", "mmt.variationQuiz.calc")
repatch("c10_end.js", "window.__NLQ__ = {", "window.__VRQ__ = {")
repatch("c10_end.js", "readRoot, sameCv, ", "readRoot, readV, sameV, ")

from engines import data
# a unit typed after a number is read, not refused
PATCH.setdefault("c3_inputs.js", []).append(("|units?|squares?|", "|units?|miles?|inch(?:es)?|feet|foot|pounds?|lb|hectares?|ha|acres?|cups?|hands?|tablespoons?|(?:US )?gallons?|psi|kPa|knots?|kelvins?|(?:New Zealand |Singapore |Fijian |US |Australian )?dollars?|euros?|(?:British )?pounds?|(?:Japanese )?yen|(?:Chinese )?yuan|(?:Thai )?baht|(?:Indian )?rupees?|squares?|"))
COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_stories.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"kd": (["sg"], ["q_kd.js"]), "fk": (["sg"], ["q_fk.js"]), "cg": (["ol"], ["p4_conv.js", "p5_guide.js", "q_cg.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheet: its bank, then its page ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("VRQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]; fx = open(os.path.join(FQ, "extra.css"), encoding="utf-8").read()
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, fx, open(os.path.join(LPQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(NPQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("direct-inverse-or-neither", "kd", "variation-direct-inverse-or-neither", "Direct, Inverse or Neither?", "Direct, Inverse, Neither",
   "Ten questions on telling direct and inverse variation apart, Sweet to Spicy: double one and see what happens to the other, test every pair in a table, read the graph, and say what stays the same."),
  ("find-k-then-use-it", "fk", "variation-find-k-then-use-it", "Find k, Then Use It", "Find k, Then Use It",
   "Ten questions on solving problems with direct and inverse variation, Sweet to Spicy: find k from one pair of values, write the equation, find a missing value either way round, and make the graph."),
  ("conversion-graphs", "cg", "variation-conversion-graphs", "Conversion Graphs", "Conversion Graphs",
   "Ten questions on linear conversion graphs, Sweet to Spicy: read them both ways, draw one from a single fact, choose a scale, go past the edge, write the equation, change money, and tell a direct variation from a line that doesn't start at zero."),
]
only = [s for s in os.environ.get("VRQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "vrq/quiz.css"), ("lrq/quiz-", "vrq/quiz-"), ("window.LRQ", "window.VRQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M12 48L52 12" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/><path d="M15 9C17 34 28 42 54 44" fill="none" stroke="#0369a1" stroke-width="3" stroke-linecap="round"/>')]:
    if shell.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {shell.count(a)}")
    shell = shell.replace(a, b)
for slug, scope, tool, title, short, desc in PAGES:
    if only and scope not in only: continue
    if not os.path.exists(os.path.join(HERE, "parts", SCOPES[scope][1][0])): continue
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
