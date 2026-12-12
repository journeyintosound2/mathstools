#!/usr/bin/env python3
"""Build the three Complete the Square student quizzes.

    python3 tools/complete-the-square-quiz/build.py          (from the repo root, or anywhere)

ctq/quiz.js  = quiz-src.js with the teaching tool's maths, question makers, steps, scenes and board put in at
               /*@ENGINE@*/. They are cut from tools/tool-shell/src/complete-the-square.html by their section
               comments, so a fix in the tool reaches the quizzes the next time this runs. The quiz stops the
               tool's story before the step that would show the answer (and plays it on once the question is
               checked), so the tool needs no hiding hooks of its own.
               The tool's layout() reads the page around its board (the statement, the try-a-number popover);
               the quiz has none of that, so it is renamed toolLayout() here and the quiz lays the board out
               itself (modelLayout, the same margins).
ctq/quiz.css = base.css (the Special Products quizzes' look) + quiz-extra.css.
The three pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "complete-the-square.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "complete-the-square")
ENG = os.path.join(OUT, "ctq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s = BAR + start
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s)
    if t.find(end, i + len(s)) < 0: sys.exit(f"build.py: no {end!r} after {start!r} in the tool")
    return t[i:t.index(end, i + len(s))]

eng = "\n".join([
    cut("     TYPE.", BAR + "     STATE"),
    cut("     NAMES used in", BAR + "     THE WORKING, line by line"),
    cut("     LENGTHS.", BAR + "     THE STATEMENT AND ITS CHIPS"),
])
if eng.count("function layout(){") != 1: sys.exit("build.py: expected one function layout(){ in the tool's LAYOUT section")
eng = eng.replace("function layout(){", "function toolLayout(){")
for name in ["function derive", "function sols", "function classify", "const classify", "function makeForm", "function makeSolve", "const makeProof",
             "function parseOwn", "function names", "function stepIds", "function stepText", "function proofText", "function buildSteps",
             "const ansStepId", "function pinX", "function seedX", "function xNow", "function xRange", "function scaleFor", "function measureAt",
             "function buildScenes", "function buildTL", "function frameSprites", "function renderBoard", "function handlesNow", "function drawSprite"]:
    if name not in eng and name.replace("function ", "const ") not in eng:
        sys.exit(f"build.py: the quiz needs the tool's {name}, which wasn't in the cut")
for name in ["const STORE", "function renderStmt", "function draw(", "function buildWork", "function setQuestion", "function stmtReserve"]:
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
  ("completed-square-form", "form", "Completed Square Form", "Completed square form",
   "Ten questions on writing a quadratic in completed square form, Sweet to Spicy: halve the x term, the corner that completes the square, x² + 6x + 9 = (x + 3)², the corner filled from the ones, expanding to check, spot the mistake, the smallest value; Medium adds negative x terms, too few ones and halves; Spicy adds a ≠ 1, the turning point and why it is always positive."),
  ("solve", "solve", "Solve by Completing the Square", "Solving equations",
   "Ten questions on solving quadratic equations by completing the square, Sweet to Spicy: add the corner to both sides, (x + 3)² = 25, x + 3 = ±5, both answers, move the number first, spot the mistake; Medium adds negative x terms, exact surd answers and how many solutions; Spicy adds a ≠ 1, a rectangle's area and a square that is negative."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing completed square form and solving by completing the square, Sweet to Spicy, with the teaching tool beside the question or on request; Spicy adds the proof of the quadratic formula and the discriminant."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 3 pages")
