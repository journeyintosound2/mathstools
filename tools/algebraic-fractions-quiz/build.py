#!/usr/bin/env python3
"""Build the Adding and Subtracting Algebraic Fractions student quiz.

    python3 tools/algebraic-fractions-quiz/build.py          (from the repo root, or anywhere)

quiz.js  = quiz-src.js with the teaching tool's engine put in at /*@ENGINE@*/.
           The engine (exact numbers, the maths in HTML, the questions, the steps, the working,
           the board, Vary and dragging) is cut from tools/tool-shell/src/algebraic-fractions.html
           by its section comments, so a fix in the tool reaches the quiz the next time this runs.
           The tool passes everything that could show the answer through HIDE(kind, s); in the tool
           HIDE changes nothing, in the quiz it masks the answer until the question is checked.
           Each HIDE call the quiz relies on is asserted here.
quiz.css = base.css (the Earning Money quiz's look) + quiz-extra.css (the tool's maths, bars and working).
The shell page gets ?v= stamps (first 8 of the md5) for both.
"""
import hashlib, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "algebraic-fractions.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "algebra")
ENG = os.path.join(OUT, "algebraic-fractions-quiz")

t = open(TOOL, encoding="utf-8").read()

def cut(start, end):
    if t.count(start) != 1:
        sys.exit(f"build.py: the tool should have one {start!r} (did it change?)")
    i = t.index(start); j = t.index(end, i)
    return t[i:j]

parts = [
    cut("  /* exact numbers for the table", "  /* ---------------- state ----------------"),
    cut("  /* ---------------- questions ----------------", "  /* ---------------- the question card ----------------"),
    cut("  /* ---------------- the board ----------------", "  /* ---------------- the panel: test it with numbers"),
    cut("  /* ---------------- vary:", "  /* ---------------- one frame of everything"),
]
eng = "\n".join(parts)

# the hooks the quiz relies on to hide the answer
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1), ('HIDE("w:" + x.s', 1), ('HIDE("cnt"', 1),
                ('HIDE("term"', 1), ('HIDE("ans"', 1), ('HIDE("val"', 1), ('HIDE("ruler"', 1), ("S.noDrag", 2)]:
    c = eng.count(hook)
    if c != n:
        sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")

src = open(os.path.join(HERE, "quiz-src.js"), encoding="utf-8").read()
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()

os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
shell = shell.replace("@CSSV@", v(css)).replace("@JSV@", v(js))
open(os.path.join(OUT, "algebraic-fractions.html"), "w", encoding="utf-8").write(shell)
print("built quiz.js", len(js), "quiz.css", len(css), "algebraic-fractions.html", len(shell))
