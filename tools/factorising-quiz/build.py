#!/usr/bin/env python3
"""Build the four Factorising student quizzes.

    python3 tools/factorising-quiz/build.py          (from the repo root, or anywhere)

fq/quiz.js  = quiz-src.js with the teaching tool's maths, steps, algebra tiles and board put in at /*@ENGINE@*/.
              They are cut from tools/tool-shell/src/factorising.html by their section comments, so a fix in the
              tool reaches the quizzes the next time this runs. The tool passes what could show the answer through
              HIDE(kind, s); in the tool HIDE changes nothing, in the quiz it masks the answer until the question is
              checked (the step words, and the tiles' own Check, which would say the sides). Each hook is asserted here.
fq/quiz.css = base.css (the Expanding Brackets quiz's look) + the tool's own CSS for the tiles panel, the workspace bar
              and the card's diagram (cut from the tool too) + quiz-extra.css.
The four pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "factorising.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "factorising")
ENG = os.path.join(OUT, "fq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s = BAR + start
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s)
    if t.find(end, i + len(s)) < 0: sys.exit(f"build.py: no {end!r} after {start!r} in the tool")
    return t[i:t.index(end, i + len(s))]

eng = "\n".join([
    cut("     TEXT.", BAR + "     STATE"),
    cut("     WHAT FOLLOWS FROM THE QUESTION", BAR + "     THE WORKING, built"),
    cut("     THE THING ITSELF", "  /* ---------------- the question card"),
    cut("     ALGEBRA TILES (Monic", BAR + "     THE PANEL: test"),
])
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1), ('HIDE("lock:"', 1)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")
for name in ["function renderBoard", "function checkT", "function lockT", "function solveT", "function makeArea", "function paintBar",
             "function palStart", "function palTake", "function tDown", "function paintDia", "function cfQ", "function quadQ", "function nmQ",
             "function factorQuad", "function stepIds", "function derive", "function mistakeOf"]:
    if name not in eng: sys.exit(f"build.py: the quiz needs the tool's {name}, which wasn't in the cut")

def cssCut(a, b):
    i = t.index(a); j = t.index(b, i)
    return t[i:j]
toolCss = "/* ---- cut from the teaching tool by build.py: the tiles panel, the workspace bar, the card's diagram ---- */\n" + \
    cssCut("    /* the diagram on the card, and the copy that flies to the board */", "    .qSw{") + \
    cssCut("    /* ===== the build steps: the panel of tiles, the white workspace, and its bar ===== */", "    label.sw.sub")

src = open(os.path.join(HERE, "quiz-src.js"), encoding="utf-8").read()
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = (open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + toolCss + "\n"
       + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read())
os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("common-factor", "cf", "Common Factor", "Common factor", 1,
   "Ten questions on factorising by taking out the highest common factor, Sweet to Spicy: the HCF of terms, numbers and pronumerals in common, negatives, three terms, indices and two pronumerals, the area model to read, the working to fill, a value to test, one side given, spot the mistake; Spicy adds a bracket in common and grouping in pairs."),
  ("monic", "mon", "Monic Quadratics", "Monic quadratics", 2,
   "Ten questions on factorising monic quadratics, Sweet to Spicy: two numbers that multiply and add, the algebra tiles, negatives, perfect squares, the difference of two squares, a common factor first, ones that don't factorise, one side given, spot the mistake; Spicy adds two pronumerals and quadratics in x²."),
  ("non-monic", "nm", "Non-monic Quadratics", "Non-monic quadratics", 3,
   "Ten questions on factorising non-monic quadratics and special products, Sweet to Spicy: the product a × c, split the middle and group, the algebra tiles, perfect squares, the difference of two squares, a common factor first, ones that don't factorise; Spicy adds two pronumerals, cubics and quartics."),
  ("mixed", "mix", "Mixed", "Mixed", 1,
   "Ten questions mixing all three, Sweet to Spicy: a common factor, monic quadratics and non-monic quadratics, with the teaching tool beside or on request."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, tab, desc in PAGES:
    others = "".join(f'<a class="toolLink" href="/online-quizzes/stage-5/algebra/factorising/{s}.html">{ti} quiz<small>Factorising: {sh.lower()}</small></a>'
                     for s, sc, ti, sh, tb, d in PAGES if s != slug)
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@TAB@", str(tab)).replace("@DESC@", desc).replace("@OTHERS@", others)
         .replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 4 pages")
