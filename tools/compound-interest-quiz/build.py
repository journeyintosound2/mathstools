#!/usr/bin/env python3
"""Build the Compound Interest and Depreciation student quiz.

    python3 tools/compound-interest-quiz/build.py          (from the repo root, or anywhere)

quiz.js  = quiz-src.js with the teaching tool's bar engine put in at /*@ENGINE@*/.
           The engine is cut from tools/tool-shell/src/compound-interest.html by its section
           comments and given a few small hooks (each asserted), so a fix in the tool reaches
           the quiz the next time this runs.
quiz.css = base.css (the Circumference quiz's look, as the other finance quizzes) + quiz-extra.css.
The shell page gets ?v= stamps (first 8 of the md5) for both.
"""
import hashlib, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "compound-interest.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "number")
ENG = os.path.join(OUT, "compound-interest-quiz")

t = open(TOOL, encoding="utf-8").read()

def cut(start, end):
    i = t.index(start); j = t.index(end, i)
    return t[i:j]

parts = [
    cut("  /* ---------------- money in CENTS", "  /* ---------------- state ----------------"),
    cut("  function series(P, m, upTo)", "  function who(){"),
    cut("  /* the tip for year 1", "  /* ---------------- drawing: the board is one SVG string"),
    cut("  /* ---------------- drawing: the board is one SVG string", "  /* ---------------- the table of values"),
]
eng = "\n".join(parts)

def sub(old, new, n=1):
    global eng
    c = eng.count(old)
    if c != n:
        sys.exit(f"build.py: expected {n} of {old[:70]!r}, found {c} (did the tool change?)")
    eng = eng.replace(old, new)

# every string drawn on the board passes through MASK
sub('${oa(o)}>${s}</text>`);', '${oa(o)}>${MASK(s)}</text>`);')
sub("    const w = tw(plain || s, size, font) + size * .9, h = size * 1.5;", "    s = MASK(s); if(plain) plain = MASK(plain); const w = tw(plain || s, size, font) + size * .9, h = size * 1.5;")
# the quiz has no text-size setting
sub('fz = { s:1, m:1.14, l:1.3 }[$("app").dataset.fsz || "s"] || 1;', 'fz = 1;')

src = open(os.path.join(HERE, "quiz-src.js"), encoding="utf-8").read()
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
js = calc.js(js)
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
css = calc.css(css)

os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
shell = calc.html(shell)
shell = shell.replace("@CSSV@", v(css)).replace("@JSV@", v(js))
open(os.path.join(OUT, "compound-interest.html"), "w", encoding="utf-8").write(shell)
print("built quiz.js", len(js), "quiz.css", len(css), "compound-interest.html", len(shell))
