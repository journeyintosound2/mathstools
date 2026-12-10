#!/usr/bin/env python3
"""Build the five Index Laws student quizzes.

    python3 tools/index-laws-quiz/build.py          (from the repo root, or anywhere)

ilq/quiz.js  = quiz-src.js with the teaching tool's maths, laws, steps and board put in at /*@ENGINE@*/.
               They are cut from tools/tool-shell/src/index-laws.html by their section comments, so a fix
               in the tool reaches the quizzes the next time this runs. The tool passes its step words
               through HIDE(kind, s); in the tool HIDE changes nothing. Each hook is asserted here.
ilq/quiz.css = base.css (the Algebraic Fractions quiz's look) + quiz-extra.css.
The five pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("ILQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "index-laws.html")
OUT = os.environ.get("ILQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "number", "index-laws")
ENG = os.path.join(OUT, "ilq")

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
  ("multiply", "mul", "Multiplying", "Multiplying", 1,
   "Ten questions on multiplying powers, Sweet to Spicy: numbers first, then one and two pronumerals and numbers in front, writing a row of factors as a power, prime factors in index form, the missing index, checking with numbers, filling in the working, a worded question and spot the mistake; Spicy adds changing the base."),
  ("divide", "div", "Dividing", "Dividing", 2,
   "Ten questions on dividing powers, Sweet to Spicy: numbers first, then pronumerals and numbers in front, answers with pronumerals underneath, the zero index and where it comes from, the missing index, filling in the working, a worded question and spot the mistake; Spicy adds changing the base."),
  ("powers", "pow", "Powers", "Powers", 3,
   "Ten questions on powers, Sweet to Spicy: a power of a power, a power of a product and a power of a fraction, the power 0, putting it all together, the missing index, checking with numbers, filling in the working, a square's area or a cube's volume and spot the mistake."),
  ("negative-indices", "neg", "Negative Indices", "Negative indices", 4,
   "Ten questions on negative indices (Path), Sweet to Spicy: where negative indices come from, writing with positive or negative indices, multiplying and dividing, a fraction to a negative power, 2⁻³ as a fraction, filling in the working and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed", 1,
   "Ten questions mixing multiplying, dividing and powers, Sweet to Spicy, with the factor tiles beside or on request."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, tab, desc in PAGES:
    others = "".join(f'<a class="toolLink" href="/online-quizzes/stage-5/number/index-laws/{s}.html">{ti} quiz<small>Index laws: {sh.lower()}</small></a>'
                     for s, sc, ti, sh, tb, d in PAGES if s != slug)
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@TAB@", str(tab)).replace("@DESC@", desc).replace("@OTHERS@", others)
         .replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"')
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+ 5 pages")
