#!/usr/bin/env python3
"""Build the four Real Numbers student quizzes.

    python3 tools/real-numbers-quiz/build.py          (from the repo root, or anywhere)

rnq/quiz.js  = quiz-src.js with the teaching tool's maths, steps and board put in at /*@ENGINE@*/.
               They are cut from tools/tool-shell/src/real-numbers.html by their section comments, so a
               fix in the tool reaches the quizzes the next time this runs. The tool passes its step words
               through HIDE(kind, s); in the tool HIDE changes nothing. Each hook is asserted here.
rnq/quiz.css = base.css (the shared quiz look) + quiz-extra.css.
The four pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("RNQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "real-numbers.html")
OUT = os.environ.get("RNQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "number", "real-numbers")
ENG = os.path.join(OUT, "rnq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]
def cut_from(marker, end):
    if t.count(marker) != 1: sys.exit(f"build.py: the tool should have one {marker!r} (did it change?)")
    i = t.index(marker); j = t.index(BAR + end, i)
    return t[i:j]

eng = "\n".join([
    cut("     MATHS (", "     STATE AND SETTINGS"),
    "  " + cut_from("/* ---------------- maths as HTML", "     THE WORKING (").lstrip(),
    cut("     THE BOARD (", "     MOTION, QUESTIONS"),
])
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")
for name in ["function longDiv", "function fracOfDec", "function squeeze", "function derive", "function buildSteps", "function renderBoard", "const SORTPOOL"]:
    if name not in eng: sys.exit(f"build.py: the engine has lost {name!r}")

src = open(os.path.join(HERE, "quiz-src.js"), encoding="utf-8").read()
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("fraction-to-decimal", "f2d", "Fraction to Decimal", "Fraction to decimal", 1,
   "Ten questions on writing a fraction as a decimal, Sweet to Spicy: decimals that stop, decimals that repeat with dot notation, stops or loops, percentages, comparing a fraction with a decimal, why a denominator of 2s and 5s stops, the longest a repeating block can be, a numerator that makes it stop, and spot the mistake."),
  ("decimal-to-fraction", "d2f", "Decimal to Fraction", "Decimal to fraction", 2,
   "Ten questions on writing a decimal as a fraction, Sweet to Spicy: place value for decimals that stop, simplest form, percentages, then (Path) recurring decimals by shifting and subtracting, filling in the working, 0.999… = 1 and spot the mistake."),
  ("rational-or-irrational", "irr", "Rational or Irrational?", "Rational or irrational", 3,
   "Ten questions on rational and irrational numbers, Sweet to Spicy: square roots between whole numbers, squeezing a root between decimals, π and 22/7, sorting numbers, exact lengths as square roots, a rational number between two roots, why √2 can't be a fraction, and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed", 1,
   "Ten questions mixing all three: fractions to decimals, decimals to fractions and rational or irrational, Sweet to Spicy, with the teaching tool's model beside the question or on request."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, tab, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@TAB@", str(tab)).replace("@DESC@", desc)
         .replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"')
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 4 pages")
