#!/usr/bin/env python3
"""Build the student quizzes and the worksheet bank for multiplying and dividing algebraic fractions (Stage 5, MA5-ALG-C-01).

    python3 tools/algebraic-fractions-md-quiz/build.py                    (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . multiplying-and-dividing-algebraic-fractions        (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tool Where Did the x Go? gives the model beside each question. engines.py cuts it from its source. A fix in the tool
reaches the quizzes and the worksheet the next time this runs.

THE CARD, THE MARKING AND THE PAGE are the Stage 4 algebra family's (tools/algebra-quiz), which are the equations family's, which are the
linear family's with a few lines changed. This file reads them and changes the few lines in PATCH3, each checked. What is new here is in
parts/: an amount as so many parts of x, and an answer that has to be in simplest form (p5_frac), the end of x to drag (x_drag), the
questions (q_ml multiplying, q_dv dividing, q_af all four), the papers and the words (z_*).

THE MATHS BOX is shared: tools/quiz-frame/mathbox (README there). The calculator is the site's MMT-100AU, docked, from Medium, on the few
questions that need it.

Each page loads wxq/quiz-<scope>.js (ml, dv, all) and the shared wxq/quiz.css. The worksheet bank is tools/worksheet-frame/src/_mda_core.js.
WXQ_ONLY=ml,dv builds only those; WXQ_NOWS=1 leaves the worksheet.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
ATQ, LQ, NQ, FQ, DQA, PYQ, FRQ, EQQ = T_("algebra-quiz"), T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("equations-quiz")
OUT = os.environ.get("WXQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "multiplying-and-dividing-algebraic-fractions")
ENGD = os.path.join(OUT, "wxq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
def swap(name, s, L):
    for a, b in L:
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

# the algebra family's changes to the card, and its way of putting the parts together
_ab = open(os.path.join(ATQ, "build.py"), encoding="utf-8").read(); _a, _z = "# the equations family's changes to the linear family's card", "\nCOMMON = ["
if _ab.count(_a) != 1 or _ab.count(_z) != 1: sys.exit("build.py: tools/algebra-quiz/build.py has changed")
_ag = {"os": os, "re": re, "sys": sys, "HERE": ATQ, "ROOT": ROOT, "T_": T_, "LQ": LQ, "NQ": NQ, "EQQ": EQQ, "swap": swap}
exec(compile(_ab[_ab.index(_a):_ab.index(_z)], "tools/algebra-quiz/build.py", "exec"), _ag)
PATCH3 = {
  "c2_engine.js": [("const WNE = ENG.wn, HWS = ENG.hw, OMD = ENG.om, GWX = ENG.gw, WGX = ENG.wg, AL = ENG.al;", "const AL = ENG.al;"), ("window.__ATQ_DEBUG__", "window.__WXQ_DEBUG__")],
  "c6_paper.js": [("window.__ATQ_DEBUG__", "window.__WXQ_DEBUG__")],
  "c7_model.js": [("window.__ATQ_DEBUG__", "window.__WXQ_DEBUG__"), ("window.__ATQ_WORDS__", "window.__WXQ_WORDS__"),
    # the end of x can be dragged here too, so the tool's words about it stay. Every question starts with x as it was
    ("tip.replace(/ ?(Click|Drag|Slide) [^.?!]*[.?!]/g, \"\")", "tip.replace(/ ?(Click|Slide) [^.?!]*[.?!]/g, \"\")"),
    ("  dropSteps(it); E.reset();", "  if(E.xs_){ const X = E.xs_(); X.x = X.y = 1; }\n  dropSteps(it); E.reset();")],
  "c10_end.js": [("mmt.algebraQuiz.calc", "mmt.algebraicFractionsMdQuiz.calc"), ("window.__ATQ__ = {", "window.__WXQ__ = {")],
  # a letter can go underneath, where the question needs one there (low: tools/quiz-frame/mathbox/README.md)
  "p2_answers.js": [('letters:f.letters || "x", noEq:!!f.noEq,', 'letters:f.letters || "x", low:!!f.low, noEq:!!f.noEq,'), ('a.E.R = MMT_MATHBOX.row([].concat(s.sol)[i], { letters:f.letters || "x",', 'a.E.R = MMT_MATHBOX.row([].concat(s.sol)[i], { letters:f.letters || "x", low:!!f.low,')],
  # brackets round a stacked fraction are as tall as it is
  "p3_terms.js": [("AL.LET2.clear(); return h; };\nconst PUTX", "AL.LET2.clear(); return tallP(h); };\nconst PUTX"), ("const XE = (s, two, o)", "const tallP = h => h.replace(/\\((?=<span class=\"fr\">)/g, '<span class=\"bP\">(</span>').replace(/(<\\/span><\\/span>)\\)/g, '$1<span class=\"bP\">)</span>');\nconst XE = (s, two, o)")],
  "p1_base.js": [('const VIEW = { wn:"What Can n Be?", hw:"How Would You Say It?", om:"Does the Order Matter?", gw:"Groups of What?", wg:"What Goes Into Every Term?" };', 'const VIEW = { wx:"Where Did the x Go?" };')],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    return swap(name, _ag["part"](name), PATCH3.get(name, []))

COMMON = ["p0_head.js", "x_mathbox.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_terms.js", "p5_frac.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "x_drag.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"ml": ["q_ml.js"], "dv": ["q_ml.js", "q_dv.js"], "all": ["q_ml.js", "q_dv.js", "q_af.js"]}

def bundle(scope):
    src = "".join(part(p) for p in COMMON + SCOPES[scope] + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(["eq", "al", "wx"]))

# ---------- the worksheet: its bank, then its page ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("WXQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(FRQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(T_("quiz-frame"), "mathbox", "mathbox.css"), encoding="utf-8").read(), open(os.path.join(EQQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(ATQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("multiplying-algebraic-fractions", "ml", "multiplying-algebraic-fractions", "Multiplying Algebraic Fractions", "× Algebraic Fractions",
   "Ten questions, Sweet to Spicy: a part of a part of x, lots of a part, x times x as an area, x times y, simplest form, simplifying first, testing an answer with a number, what is missing, and what will be on top."),
  ("dividing-algebraic-fractions", "dv", "dividing-algebraic-fractions", "Dividing Algebraic Fractions", "÷ Algebraic Fractions",
   "Ten questions, Sweet to Spicy: how many fit, the bit left over, sharing a length, finding the whole from a part, turning it over, an area and one side, multiplying back to check, and why the x sometimes goes."),
  ("algebraic-fractions-all-four", "all", "algebraic-fractions-all-four", "Algebraic Fractions: All Four Operations", "All Four",
   "Ten questions, Sweet to Spicy: the same two algebraic fractions added, taken away, multiplied and divided, which ones need the same denominator, which sign it is, two operations, brackets, stories, and what will be on top."),
]
only = [s for s in os.environ.get("WXQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<rect x="4" y="6" width="42" height="38" fill="#fff" stroke="#334155" stroke-width="2.600"/><rect x="4" y="6" width="14" height="19" fill="#5eead4"/><path d="M18 6V44M32 6V44M4 25H46" stroke="#334155" stroke-width="2.200"/><path d="M52 18l8 14M60 18l-8 14" stroke="#6d28d9" stroke-width="3.200" stroke-linecap="round"/>'
for a, b in [("lrq/quiz.css", "wxq/quiz.css"), ("lrq/quiz-", "wxq/quiz-"), ("window.LRQ", "window.WXQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ""), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICON)]:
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
