#!/usr/bin/env python3
"""Build the four Expanding Brackets student quizzes.

    python3 tools/expanding-brackets-quiz/build.py          (from the repo root, or anywhere)

ebq/quiz.js  = quiz-src.js with the teaching tool's maths, steps and board put in at /*@ENGINE@*/.
               They are cut from tools/tool-shell/src/expanding-brackets.html by their section comments,
               so a fix in the tool reaches the quizzes the next time this runs. The tool passes everything
               that could show the answer through HIDE(kind, s); in the tool HIDE changes nothing, in the
               quiz it masks the answer until the question is checked. Each hook is asserted here.
ebq/quiz.css = base.css (the Algebraic Fractions quiz's look) + quiz-extra.css.
The four pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "expanding-brackets.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "expanding-brackets")
ENG = os.path.join(OUT, "ebq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]

eng = "\n".join([
    cut("     TERMS.", "     STATE"),
    cut("     THE STEPS", "     THE WORKING, built"),
    cut("     THE BOARD (", "     THE PANEL: test"),
])
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1), ('HIDE("pc"', 1), ('HIDE("lane"', 1), ('HIDE("ans"', 2),
                ('HIDE("ax:" + md.k + ":G"', 1), ('HIDE("ax:" + md.k + ":F"', 2), ('HIDE("area:"', 1), ('HIDE("row:"', 1), ('HIDE("brace:"', 2)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")

src = open(os.path.join(HERE, "quiz-src.js"), encoding="utf-8").read()
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("one-bracket", "one", "One Bracket", "One bracket", 1,
   "Ten questions on expanding one bracket, Sweet to Spicy: a number or a pronumeral in front, negatives inside and in front, filling the area model and the working, a value to check, a worded question, spot the mistake; Spicy adds missing numbers, two pronumerals and three-term brackets."),
  ("expand-and-simplify", "simplify", "Expand and Simplify", "Expand and simplify", 2,
   "Ten questions on expanding and simplifying, Sweet to Spicy: two brackets added, a term and a bracket, subtracting a bracket, the order of operations, filling the working, a value to check, a worded question, spot the mistake; Spicy adds missing numbers, two pronumerals and three-term brackets."),
  ("two-brackets", "two", "Binomial Products", "Two brackets", 3,
   "Ten questions on binomial products, Sweet to Spicy: the area model, negatives, coefficients, the difference of two squares, filling the working, a value to check, a worded question, spot the mistake; Spicy adds squares of binomials, missing numbers, two pronumerals and a three-term bracket."),
  ("mixed", "mix", "Mixed", "Mixed", 1,
   "Ten questions mixing all three, Sweet to Spicy: one bracket, expand and simplify, and binomial products, with the area model beside or on request."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, tab, desc in PAGES:
    others = "".join(f'<a class="toolLink" href="/online-quizzes/stage-5/algebra/expanding-brackets/{s}.html">{ti} quiz<small>Expanding Brackets: {sh.lower()}</small></a>'
                     for s, sc, ti, sh, tb, d in PAGES if s != slug)
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@TAB@", str(tab)).replace("@DESC@", desc).replace("@OTHERS@", others)
         .replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    import re
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 4 pages")
