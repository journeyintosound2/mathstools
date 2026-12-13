#!/usr/bin/env python3
"""Build the three Powers Ladder student quizzes.

    python3 tools/powers-ladder-quiz/build.py          (from the repo root, or anywhere)

plq/quiz.js  = parts/q1_head.js … q7_end.js joined, with the teaching tool's maths, steps and board put in at
               /*@ENGINE@*/. They are cut from tools/tool-shell/src/powers-ladder.html by their section comments,
               so a fix in the tool reaches the quizzes the next time this runs. The tool passes its step words
               through HIDE(kind, s); in the tool HIDE changes nothing. Each hook is asserted here.
plq/quiz.css = base.css (the shared quiz look) + quiz-extra.css.
The three pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("PLQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "powers-ladder.html")
OUT = os.environ.get("PLQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "number", "powers-ladder")
ENG = os.path.join(OUT, "plq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]

eng = "\n".join([
    cut("     MATHS (", "     STATE"),
    cut("     THE LAWS (", "     THE WORKING, built"),
    cut("     THE BOARD (", "     TRY NUMBERS"),
])
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")
for name in ["function makeQ", "function makeQ4", "function okQ", "function okQ4", "function derive", "function derive4", "function buildSteps",
             "function stepText", "function stepText4", "function frameSprites", "function drawSprite", "function geom", "function qText", "function qH",
             "const valOfRung", "function iroot", "const RADH", "const pow4H", "const powH", "function valH"]:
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
  ("index-form", "form", "Index Form", "Index form",
   "Ten questions on index form and the zero and negative indices, Sweet to Spicy: the ground rung (2⁰ = 1), values below the ground (2⁻³ = 1/8), a number as a power (1/32 = 2⁻⁵), one number with many bases (64 = 2⁶ = 4³ = 8²), changing the base, which is bigger, up and down the ladder, working backwards and spot the mistake."),
  ("fractional-indices", "frac", "Fractional Indices", "Fractional indices",
   "Ten questions on fractional indices (Path), Sweet to Spicy: a root as an index (8 to the power ⅓ = 2), m over n (8 to the power ⅔ = 4), below the ground (16 to the power −¾ = 1/8), surd form and index form (∛25 = 5 to the power ⅔), between two whole numbers, working backwards and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing index form and the zero and negative indices with fractional indices, Sweet to Spicy."),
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
print("built quiz.js", len(js), "quiz.css", len(css), "+ 3 pages")
