#!/usr/bin/env python3
"""Build the five Surds student quizzes.

    python3 tools/surds-quiz/build.py          (from the repo root, or anywhere)

suq/quiz.js  = parts/q1_head.js … q7_end.js joined, with the teaching tool's maths, steps and board put in at
               /*@ENGINE@*/. They are cut from tools/tool-shell/src/surds.html by their section comments, so a fix
               in the tool reaches the quizzes the next time this runs. The tool passes its step words through
               HIDE(kind, s); in the tool HIDE changes nothing. Each hook is asserted here.
suq/quiz.css = base.css (the shared quiz look) + quiz-extra.css.
The five pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("SUQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "surds.html")
OUT = os.environ.get("SUQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "number", "surds")
ENG = os.path.join(OUT, "suq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]
def cut_to(start, end_text):
    s = BAR + start
    if t.count(s) != 1 or t.count(end_text) != 1: sys.exit(f"build.py: the tool should have one {start!r} section ending at {end_text!r}")
    i = t.index(s); j = t.index(end_text, i)
    return t[i:j]
def cut_from(marker, end):
    if t.count(marker) != 1: sys.exit(f"build.py: the tool should have one {marker!r} (did it change?)")
    i = t.index(marker); j = t.index(BAR + end, i)
    return t[i:j]

eng = "\n".join([
    cut("     MATHS (", "     STATE AND SETTINGS"),
    "  " + cut_from("/* ---------------- maths as HTML", "     THE WORKING (").lstrip(),
    cut_to("     TABS 4 AND 5", '  let workFit = "";'),
    cut("     THE BOARD (", "     MOTION, QUESTIONS"),
])
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")
for name in ["function makeQ", "function makeQ4", "function makeQ5", "function okQ", "function derive", "function derive4", "function derive5",
             "function buildSteps", "function stepText", "function stepText4", "function stepText5", "function misOf5", "function renderBoard",
             "function qH", "function ansH", "const cellRawH", "function sqPart"]:
    if name not in eng: sys.exit(f"build.py: the engine has lost {name!r}")

PARTS = ["q1_head.js", "q2_values.js", "q3_questions.js", "q4_model.js", "q5_marking.js", "q6_card.js", "q7_end.js"]
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("roots-and-simplify", "roots", "Roots and Simplify", "Roots and simplify",
   "Ten questions on square roots and simplifying surds, Sweet to Spicy: square roots between whole numbers, surd or not, squaring a surd, simplifying √72 as 6√2, one square root (3√5 = √45), comparing surds, exact lengths, working backwards and spot the mistake."),
  ("add-and-subtract", "add", "Add and Subtract", "Add and subtract",
   "Ten questions on adding and subtracting surds, Sweet to Spicy: like surds, simplify first, some like and some not, √2 + √3 isn't √5, whole numbers in the mix, perimeters, the missing surd and spot the mistake."),
  ("multiply-and-divide", "mul", "Multiply, Divide and Rationalise", "Multiply, divide and rationalise",
   "Ten questions on multiplying and dividing surds and rationalising the denominator, Sweet to Spicy: √a × √b, 2√3 × 4√5, dividing, 1/√2 = √2/2, a√b/(c√d), areas, working backwards and spot the mistake."),
  ("expand", "exp", "Expand", "Expand",
   "Ten questions on expanding brackets with surds, Sweet to Spicy: one bracket, two brackets, perfect squares, the difference of two squares, areas, working backwards and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing all four: roots and simplifying, adding and subtracting, multiplying, dividing and rationalising, and expanding, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"')
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        # keep the generated menu (build-links writes it; a rebuild must not wipe it)
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 5 pages")
