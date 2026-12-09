#!/usr/bin/env python3
"""Build the four Simplifying Algebraic Fractions student quizzes.

    python3 tools/simplifying-algebraic-fractions-quiz/build.py          (from the repo root, or anywhere)

safq/quiz.js  = quiz-src.js with the teaching tool's maths, steps and board put in at /*@ENGINE@*/.
                They are cut from tools/tool-shell/src/simplifying-algebraic-fractions.html by their section
                comments, so a fix in the tool reaches the quizzes the next time this runs. The tool passes its
                step words through HIDE(kind, s); in the tool HIDE changes nothing. Each hook is asserted here.
safq/quiz.css = base.css (the Algebraic Fractions quiz's look) + quiz-extra.css.
The four pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "simplifying-algebraic-fractions.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "simplifying-algebraic-fractions")
ENG = os.path.join(OUT, "safq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]

eng = "\n".join([
    cut("     MATHS (", "     STATE"),
    cut("     THE STEPS", "     THE WORKING, built"),
    cut("     THE BOARD (", "     TEST IT WITH NUMBERS"),
])
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1)]:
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
  ("simplify", "simp", "Simplify", "Simplify", 1,
   "Ten questions on simplifying algebraic fractions with indices, Sweet to Spicy: one and two pronumerals, leftovers on top and underneath, the missing index, the highest common factor, filling in the working, checking with numbers, a worded question and spot the mistake; Spicy adds where a fraction has no value and negative indices."),
  ("multiply-and-divide", "md", "Multiply and Divide", "Multiply and divide", 2,
   "Ten questions on multiplying and dividing algebraic fractions with pronumerals in the denominator, Sweet to Spicy: one fraction from two, turning the second over to divide, filling in the working, a missing fraction, a worded question and spot the mistake; Spicy adds three fractions at once."),
  ("add-and-subtract", "as", "Add and Subtract", "Add and subtract", 3,
   "Ten questions on adding and subtracting algebraic fractions with pronumerals in the denominator, Sweet to Spicy: the lowest common denominator, renaming, different numbers, powers and pronumerals underneath, filling in the working, a missing fraction, a worded question and spot the mistake; Spicy adds three fractions at once."),
  ("mixed", "mix", "Mixed", "Mixed", 1,
   "Ten questions mixing all three, Sweet to Spicy: simplifying, multiplying and dividing, and adding and subtracting algebraic fractions, with the factor tiles beside or on request."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, tab, desc in PAGES:
    others = "".join(f'<a class="toolLink" href="/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/{s}.html">{ti} quiz<small>Algebraic fractions: {sh.lower()}</small></a>'
                     for s, sc, ti, sh, tb, d in PAGES if s != slug)
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@TAB@", str(tab)).replace("@DESC@", desc).replace("@OTHERS@", others)
         .replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 4 pages")
