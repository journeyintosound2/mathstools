#!/usr/bin/env python3
"""Build the three Special Products student quizzes.

    python3 tools/special-products-quiz/build.py          (from the repo root, or anywhere)

spq/quiz.js  = quiz-src.js with the teaching tool's maths, steps, scenes and board put in at /*@ENGINE@*/.
               They are cut from tools/tool-shell/src/special-products.html by their section comments, so a fix
               in the tool reaches the quizzes the next time this runs. The tool passes what could show the
               answer through HIDE(kind, s); in the tool HIDE changes nothing, in the quiz it hides the answer
               until the question is checked (the step words, and the side labels a and b when factorising).
               Each hook is asserted here.
spq/quiz.css = base.css (the Expanding Brackets and Factorising quizzes' look) + quiz-extra.css.
The three pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "special-products.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "special-products")
ENG = os.path.join(OUT, "spq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s = BAR + start
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s)
    if t.find(end, i + len(s)) < 0: sys.exit(f"build.py: no {end!r} after {start!r} in the tool")
    return t[i:t.index(end, i + len(s))]

eng = "\n".join([
    cut("     TYPE.", BAR + "     YOUR OWN: (2x + 3)²"),
    cut("     THE STEPS.", BAR + "     THE WORKING, line by line"),
    cut("     LENGTHS.", BAR + "     THE PAGE AROUND THE BOARD"),
    cut("     SPRITES and the scenes.", BAR + "     THE STATEMENT, THE a AND b CHIPS"),
])
for hook, n in [('HIDE("t:" + sid', 1), ('HIDE("tip:" + sid', 1), ('HIDE("lab:a"', 1), ('HIDE("lab:b"', 1)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")
for name in ["function expandId", "function factorStr", "function subStr", "function patText", "function mistakeOf", "function finishQ",
             "function classify", "function spotFromP", "function stepIds", "function stepText", "function matchTip", "function buildSteps",
             "function okLens", "function seedLens", "function lensNow", "function rangeOf", "function scaleFor", "function placeFig",
             "function buildTL", "function frameSprites", "function renderBoard", "function handlesNow"]:
    if name not in eng: sys.exit(f"build.py: the quiz needs the tool's {name}, which wasn't in the cut")
for name in ["function layout(", "const STORE", "function renderStmt", "function draw("]:
    if name in eng: sys.exit(f"build.py: {name} belongs to the tool's page, not the quiz: the cut has moved")

src = open(os.path.join(HERE, "quiz-src.js"), encoding="utf-8").read()
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = (open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read())
os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("perfect-squares", "ps", "Perfect Squares", "Perfect squares", "?tab=1&use=1",
   "Ten questions on perfect squares (a + b)² and (a − b)², Sweet to Spicy: find a and b, expand with the pronumerals printed, 103² and 98² without a calculator, test a tempting mistake with a number, factorise x² + 8x + 16 and 4x² − 12x + 9, the missing term, two pronumerals, a common factor first, a square garden; Spicy adds (x² + 3)², (x + 3)² − (x − 3)², working backwards and a² + b² from ab."),
  ("difference-of-two-squares", "dos", "Difference of Two Squares", "The difference of two squares", "?tab=3&use=1",
   "Ten questions on the difference of two squares (a + b)(a − b) = a² − b², Sweet to Spicy: find a and b, expand, 49 × 51 and 61² − 39² without a calculator, test a tempting mistake, factorise x² − 25, 9x² − 16 and 49 − x², the missing term, a common factor first, a square cut from a square; Spicy adds x⁴ − 16 fully, (x + 1)² − 9 and 2026² − 2024²."),
  ("mixed", "mix", "Mixed", "Mixed", "?tab=4",
   "Ten questions mixing all three special products, Sweet to Spicy: expand, factorise, which pattern is it, numbers without a calculator, the missing term, spot the mistake, with the teaching tool beside or on request."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, tab, desc in PAGES:
    others = "".join(f'<a class="toolLink" href="/online-quizzes/stage-5/algebra/special-products/{s}.html">{ti} quiz<small>Special products: {sh[0].lower() + sh[1:]}</small></a>'
                     for s, sc, ti, sh, tb, d in PAGES if s != slug)
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@TAB@", tab).replace("@DESC@", desc).replace("@OTHERS@", others)
         .replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 3 pages")
